import { NextResponse } from 'next/server';
import { CopilotError, readConversation, runCopilotTurn } from '@/lib/studio-copilot';
import { COPILOT_MAX_BODY_BYTES, type CopilotEvent } from '@/lib/studio-copilot-shared';

/**
 * The Studio's AI Copilot. The panel posts the conversation so far,
 *
 *   { messages: CopilotMessage[] }
 *
 * and gets back Claude's next turn as a stream of CopilotEvent objects, one JSON object per
 * line: text as Claude writes it, the tools it calls, then { type: "done", content, stopReason }
 * or { type: "error" }. The panel runs the tools in the Studio and posts again with their
 * results. The Claude API key stays here (STUDIO_ANTHROPIC_API_KEY in client/.env).
 *
 * POST, like the other routes here: with `output: 'export'`, a GET handler can't read the request.
 */

/** Each turn is a paid Claude request; one Copilot request usually takes a few turns. */
const TURNS_PER_HOUR = 240;
const HOUR_MS = 60 * 60 * 1000;
/** A blank line now and then keeps proxies from closing the stream while Claude thinks. */
const HEARTBEAT_MS = 15_000;

const recentTurns = new Map<string, number[]>();

function takeTurn(client: string): boolean {
  const now = Date.now();
  const turns = (recentTurns.get(client) ?? []).filter((at) => now - at < HOUR_MS);
  if (turns.length >= TURNS_PER_HOUR) {
    recentTurns.set(client, turns);
    return false;
  }
  recentTurns.set(client, [...turns, now]);
  return true;
}

function fail(code: string, message: string, status: number) {
  return NextResponse.json({ code, message }, { status });
}

export async function POST(request: Request) {
  if (Number(request.headers.get('content-length') ?? 0) > COPILOT_MAX_BODY_BYTES) {
    return fail('too_long', 'This chat is too long.', 413);
  }
  let body: { messages?: unknown };
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== 'object') throw new Error();
    body = parsed as typeof body;
  } catch {
    return fail('bad_request', 'Send a JSON body.', 400);
  }

  const messages = readConversation(body.messages);
  if (!messages) return fail('bad_request', 'Send the conversation as a list of messages ending with the user\'s turn.', 400);
  if (!process.env.STUDIO_ANTHROPIC_API_KEY?.trim()) {
    return fail('not_configured', 'The AI Copilot isn\'t set up: STUDIO_ANTHROPIC_API_KEY is missing.', 503);
  }
  const client = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  if (!takeTurn(client)) return fail('rate_limited', 'Too many Copilot requests this hour. Try again later.', 429);

  // Stopping in the panel (or leaving the page) stops the request to Claude.
  const abort = new AbortController();
  request.signal.addEventListener('abort', () => abort.abort());
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const write = (chunk: string) => {
        try { controller.enqueue(encoder.encode(chunk)); } catch { /* the browser has gone */ }
      };
      const send = (event: CopilotEvent) => write(`${JSON.stringify(event)}\n`);
      const heartbeat = setInterval(() => write('\n'), HEARTBEAT_MS);
      try {
        const { content, stopReason, usage } = await runCopilotTurn(messages, send, abort.signal);
        // Sizes and timing only: the conversation itself is never logged.
        console.info(
          `Copilot turn: ${usage.model}, ${usage.inputTokens} input + ${usage.cacheReadTokens} cached`
          + ` + ${usage.cacheWriteTokens} cache-write tokens, ${usage.outputTokens} output tokens, ${usage.seconds}s, ${stopReason}`,
        );
        send({ type: 'done', content, stopReason });
      } catch (error) {
        const failure = error instanceof CopilotError
          ? error
          : new CopilotError('upstream', 'Something went wrong in the AI Copilot.', 500);
        if (!abort.signal.aborted && failure.code === 'upstream') {
          console.error('Copilot turn failed:', error instanceof Error ? error.message : failure.message);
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
