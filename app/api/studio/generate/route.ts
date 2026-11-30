import { NextResponse } from 'next/server';
import { GenerationError, generateScreens, readBrief, readCatalogue } from '@/lib/screen-generation';
import type { GenerationEvent } from '@/lib/screen-generation-shared';

/**
 * "Generate Project with AI" (Product Builder → Studio). The browser posts
 *
 *   { brief: ProjectBrief, catalogue: GenerationCatalogue }
 *
 * and gets back a stream of GenerationEvent objects, one JSON object per line: progress while
 * Claude designs the screens, then { type: "done", app } or { type: "error" }. The Claude API
 * key stays here (STUDIO_ANTHROPIC_API_KEY in client/.env).
 *
 * POST, like the other routes here: with `output: 'export'`, a GET handler can't read the request.
 */

const MAX_BODY_BYTES = 400_000;
/** Each generation is a paid Claude request, so each visitor gets a few per hour. */
const RUNS_PER_HOUR = 10;
const HOUR_MS = 60 * 60 * 1000;
/** A blank line now and then keeps proxies from closing the stream while Claude thinks. */
const HEARTBEAT_MS = 15_000;

const recentRuns = new Map<string, number[]>();

function takeRun(client: string): boolean {
  const now = Date.now();
  const runs = (recentRuns.get(client) ?? []).filter((at) => now - at < HOUR_MS);
  if (runs.length >= RUNS_PER_HOUR) {
    recentRuns.set(client, runs);
    return false;
  }
  recentRuns.set(client, [...runs, now]);
  return true;
}

function fail(code: string, message: string, status: number) {
  return NextResponse.json({ code, message }, { status });
}

export async function POST(request: Request) {
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) {
    return fail('bad_request', 'The request is too large.', 413);
  }
  let body: { brief?: unknown; catalogue?: unknown };
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== 'object') throw new Error();
    body = parsed as typeof body;
  } catch {
    return fail('bad_request', 'Send a JSON body.', 400);
  }

  const brief = readBrief(body.brief);
  const catalogue = readCatalogue(body.catalogue);
  if (!brief || !catalogue) return fail('bad_request', 'Send a project brief with a name, and the component catalogue.', 400);
  if (!process.env.STUDIO_ANTHROPIC_API_KEY?.trim()) {
    return fail('not_configured', 'AI generation isn\'t set up: STUDIO_ANTHROPIC_API_KEY is missing.', 503);
  }
  const client = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  if (!takeRun(client)) return fail('rate_limited', 'Too many generations this hour. Try again later.', 429);

  // Leaving the page stops the request to Claude, so it isn't billed for output nobody reads.
  const abort = new AbortController();
  request.signal.addEventListener('abort', () => abort.abort());
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const write = (chunk: string) => {
        try { controller.enqueue(encoder.encode(chunk)); } catch { /* the browser has gone */ }
      };
      const send = (event: GenerationEvent) => write(`${JSON.stringify(event)}\n`);
      const heartbeat = setInterval(() => write('\n'), HEARTBEAT_MS);
      send({ type: 'status', stage: 'started' });
      try {
        const { app, usage } = await generateScreens(brief, catalogue, send, abort.signal);
        // Sizes and timing only: the brief itself is never logged.
        console.info(
          `Screen generation: ${usage.model}, ${usage.inputTokens} input + ${usage.cacheReadTokens} cached`
          + ` + ${usage.cacheWriteTokens} cache-write tokens, ${usage.outputTokens} output tokens, ${usage.seconds}s`,
        );
        send({ type: 'done', app, usage });
      } catch (error) {
        const failure = error instanceof GenerationError
          ? error
          : new GenerationError('upstream', 'Something went wrong generating the app.', 500);
        if (!abort.signal.aborted && (failure.code === 'upstream' || failure.code === 'invalid_output')) {
          console.error(`Screen generation failed (${failure.code}):`, failure.message);
        }
        send({ type: 'error', code: failure.code, message: failure.message });
      } finally {
        clearInterval(heartbeat);
        try { controller.close(); } catch { /* already closed */ }
      }
    },
    cancel() {
      abort.abort();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Accel-Buffering': 'no',
    },
  });
}
