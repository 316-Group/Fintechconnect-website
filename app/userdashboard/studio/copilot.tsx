'use client';

/**
 * The Studio's AI Copilot panel (left panel, from the icon rail). The user asks for something
 * and Claude builds it on the open screen with the Studio's own tools: frames, text, shapes,
 * icons, Design tab styling and library components.
 *
 * Each request is a short loop. The panel sends the conversation to the Copilot route, which
 * asks Claude for one turn; the panel runs the tools Claude asked for against the Studio (the
 * `CopilotHost` StudioClient provides) and sends the results back, until Claude is done.
 *
 * The conversation lives in a CopilotSession owned by StudioClient, so it carries on (and
 * keeps running) while the left panel shows something else.
 */

import React, { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  AlertTriangle, ArrowUp, Check, ChevronRight, Loader2, MousePointer2, PanelLeftClose, Plus, Sparkles, Square, SquarePen, Undo2, X,
} from 'lucide-react';
import { getPath, keySetupHint } from '@/utils/helper';
import {
  COPILOT_ENDPOINT, COPILOT_IMAGE_TYPES, COPILOT_MAX_BODY_BYTES, COPILOT_MAX_IMAGE_CHARS, COPILOT_MAX_IMAGES,
  COPILOT_MAX_IMAGES_PER_MESSAGE,
  type CopilotAssistantBlock, type CopilotImageBlock, type CopilotImageType, type CopilotErrorCode, type CopilotEvent, type CopilotMessage,
  type CopilotStopReason, type CopilotToolResultBlock, type CopilotToolUseBlock, type CopilotUserBlock,
} from '@/lib/studio-copilot-shared';

/* ---------------------------------- Host ---------------------------------- */

/** What running one tool did: the result Claude gets, and a line for the chat. */
export type CopilotToolOutcome = {
  result: unknown;
  isError?: boolean;
  /** Shown in the chat, e.g. "Drew 12 layers". */
  label: string;
};

/** The Studio, as the Copilot sees it (provided by StudioClient). */
export type CopilotHost = {
  /** The open screen's state, as get_screen returns it. */
  screenState: () => Promise<unknown>;
  runTool: (name: string, input: unknown) => Promise<CopilotToolOutcome>;
  /** The build's design, to tell whether a request changed it and to undo it. */
  designSnapshot: () => string;
  restoreDesign: (snapshot: string) => void;
};

/* --------------------------------- Request -------------------------------- */

export type CopilotFailureCode = CopilotErrorCode | 'no_server' | 'offline' | 'cancelled' | 'refused' | 'incomplete';

class CopilotRequestError extends Error {
  constructor(public code: CopilotFailureCode, message: string = code) {
    super(message);
  }
}

/** Asks the route for Claude's next turn, reporting it as it streams in. */
async function requestTurn(
  messages: CopilotMessage[],
  onEvent: (event: CopilotEvent) => void,
  signal: AbortSignal,
): Promise<{ content: CopilotAssistantBlock[]; stopReason: CopilotStopReason }> {
  const body = JSON.stringify({ messages });
  // Leave room for the route's own limit (it counts bytes, this counts characters).
  if (body.length > COPILOT_MAX_BODY_BYTES * 0.9) throw new CopilotRequestError('too_long');
  let response: Response;
  try {
    response = await fetch(getPath(COPILOT_ENDPOINT), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      signal,
    });
  } catch (caught) {
    if ((caught as Error).name === 'AbortError') throw new CopilotRequestError('cancelled');
    throw new CopilotRequestError('offline');
  }
  // The static site has no API routes, so these come back as 404/405 pages, not JSON.
  if (response.status === 404 || response.status === 405) throw new CopilotRequestError('no_server');
  if (!response.ok || !response.body) {
    const data = (await response.json().catch(() => null)) as { code?: CopilotErrorCode; message?: string } | null;
    throw new CopilotRequestError(data?.code ?? 'upstream', data?.message);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffered = '';
  const outcome: { turn: { content: CopilotAssistantBlock[]; stopReason: CopilotStopReason } | null } = { turn: null };
  const handle = (line: string) => {
    if (!line.trim()) return;
    let event: CopilotEvent;
    try {
      event = JSON.parse(line) as CopilotEvent;
    } catch {
      return;
    }
    if (event.type === 'error') throw new CopilotRequestError(event.code, event.message);
    if (event.type === 'done') {
      outcome.turn = { content: Array.isArray(event.content) ? event.content : [], stopReason: event.stopReason };
    } else onEvent(event);
  };
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffered += decoder.decode(value, { stream: true });
      const lines = buffered.split('\n');
      buffered = lines.pop() ?? '';
      lines.forEach(handle);
    }
    handle(buffered + decoder.decode());
  } catch (caught) {
    if (caught instanceof CopilotRequestError) throw caught;
    if ((caught as Error).name === 'AbortError') throw new CopilotRequestError('cancelled');
    throw new CopilotRequestError('offline');
  }
  if (!outcome.turn) throw new CopilotRequestError('upstream', 'The reply stopped before it finished.');
  return outcome.turn;
}

/** What to tell the user when a request fails. */
function failureMessage(code: CopilotFailureCode): string {
  const dev = process.env.NODE_ENV === 'development';
  switch (code) {
    case 'not_configured':
      return `The AI Copilot isn't connected yet. ${keySetupHint('STUDIO_ANTHROPIC_API_KEY')}`;
    case 'bad_key':
      return `Claude refused the API key. ${keySetupHint('STUDIO_ANTHROPIC_API_KEY', 'Check')}`;
    case 'billing':
      return 'The Claude account behind STUDIO_ANTHROPIC_API_KEY has run out of credit. Add credit in the Claude Console and try again.';
    case 'rate_limited':
      return 'Too many requests in a short time. Wait a few minutes and try again.';
    case 'overloaded':
      return 'Claude is busy right now. Try again in a minute.';
    case 'too_long':
      return 'This chat has grown too long. Start a new chat (the pencil at the top) to keep going.';
    case 'refused':
      return 'Claude declined this request. Try rewording it.';
    case 'incomplete':
      return 'The reply was cut off before the Copilot could make the change. Try asking for a smaller piece at a time.';
    case 'no_server':
      return dev
        ? 'The dev server didn\'t load the Copilot route. Stop npm run dev and start it again.'
        : 'The AI Copilot runs on the app server, which isn\'t part of this static site.';
    case 'offline':
      return 'Couldn\'t reach the app server. Check your connection and try again.';
    default:
      return 'Something went wrong. Try again.';
  }
}

/* ---------------------------- Reference images ---------------------------- */

/** An image the user attached to the prompt, ready to send. */
export type CopilotAttachment = {
  id: string;
  name: string;
  mediaType: CopilotImageType;
  /** Base64, without the data: prefix. */
  data: string;
  /** The same image as a data URL, for thumbnails. */
  url: string;
};

/** Claude reads images up to about this size without scaling them down itself. */
const IMAGE_MAX_SIDE = 1568;
const IMAGE_MAX_PIXELS = 1_150_000;
/** Files bigger than this aren't opened at all. */
const IMAGE_MAX_FILE_BYTES = 25 * 1024 * 1024;

export class CopilotImageError extends Error {}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new CopilotImageError(`${file.name} couldn't be opened as an image.`)); };
    image.src = url;
  });
}

/**
 * Shrinks an image to the size Claude works at and re-encodes it as JPEG, so a chat with
 * several references stays well inside the request limit. Transparent areas turn white.
 */
export async function prepareCopilotImage(file: File): Promise<CopilotAttachment> {
  if (!(COPILOT_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    throw new CopilotImageError(`${file.name} isn't a PNG, JPEG, WebP or GIF image.`);
  }
  if (file.size > IMAGE_MAX_FILE_BYTES) throw new CopilotImageError(`${file.name} is over 25 MB.`);
  const image = await loadImage(file);
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  if (!width || !height) throw new CopilotImageError(`${file.name} couldn't be opened as an image.`);

  // Smaller and more compressed on each try, until it fits comfortably.
  for (const [shrink, quality] of [[1, 0.86], [0.75, 0.78], [0.5, 0.72]] as const) {
    const scale = Math.min(1, IMAGE_MAX_SIDE / Math.max(width, height), Math.sqrt(IMAGE_MAX_PIXELS / (width * height))) * shrink;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new CopilotImageError("This browser couldn't prepare the image.");
    context.fillStyle = '#FFFFFF';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL('image/jpeg', quality);
    const data = url.slice(url.indexOf(',') + 1);
    if (data.length <= COPILOT_MAX_IMAGE_CHARS * 0.6) {
      return { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name: file.name, mediaType: 'image/jpeg', data, url };
    }
  }
  throw new CopilotImageError(`${file.name} is too detailed to send. Try a smaller image or a crop.`);
}

/* --------------------------------- Session -------------------------------- */

export type CopilotItem =
  | { id: number; kind: 'user'; text: string; images?: string[] }
  | { id: number; kind: 'assistant'; text: string }
  | { id: number; kind: 'action'; label: string; failed: boolean }
  | { id: number; kind: 'notice'; text: string; tone: 'error' | 'info' }
  /** A request changed the design: `snapshot` is the design from before it, for Undo. */
  | { id: number; kind: 'changes'; snapshot: string; undone: boolean };

export type CopilotState = {
  items: CopilotItem[];
  running: boolean;
  status: string | null;
  /** Reference images sent in this chat so far. */
  images: number;
};

/** A chat item before it has an id. */
type NewItem = { [K in CopilotItem['kind']]: Omit<Extract<CopilotItem, { kind: K }>, 'id'> }[CopilotItem['kind']];

/** The most turns one request may take before the Copilot stops and says so. */
const MAX_TURNS = 24;

const TOOL_STATUS: Record<string, string> = {
  get_screen: 'Reading the screen…',
  create_layers: 'Drawing layers…',
  update_layers: 'Updating layers…',
  remove_items: 'Removing items…',
  list_components: 'Browsing components…',
  add_component: 'Adding a component…',
  edit_component: 'Editing a component…',
  open_screen: 'Opening a screen…',
};

/** Adds text to the user's turn (merging it into the turn already waiting, if there is one). */
function withUserBlocks(messages: CopilotMessage[], blocks: CopilotUserBlock[]): CopilotMessage[] {
  const last = messages[messages.length - 1];
  if (last?.role === 'user') return [...messages.slice(0, -1), { role: 'user', content: [...last.content, ...blocks] }];
  return [...messages, { role: 'user', content: blocks }];
}

/** One Copilot conversation: its messages for Claude, what the panel shows, and the running request. */
export class CopilotSession {
  private state: CopilotState = { items: [], running: false, status: null, images: 0 };
  private listeners = new Set<() => void>();
  private messages: CopilotMessage[] = [];
  private abort: AbortController | null = null;
  private nextId = 1;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  getState = () => this.state;

  private update(patch: Partial<CopilotState>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((listener) => listener());
  }

  private add(item: NewItem): number {
    const id = this.nextId++;
    this.update({ items: [...this.state.items, { ...item, id } as CopilotItem] });
    return id;
  }

  private edit(id: number, change: (item: CopilotItem) => CopilotItem | null) {
    this.update({
      items: this.state.items.flatMap((item) => {
        if (item.id !== id) return [item];
        const next = change(item);
        return next ? [next] : [];
      }),
    });
  }

  stop() {
    this.abort?.abort();
  }

  /** Starts a new chat (stopping the request that's running, if any). */
  reset() {
    this.abort?.abort();
    this.messages = [];
    this.update({ items: [], status: null, images: 0 });
  }

  /** Puts the design back as it was before a request, and marks the request undone. */
  undo(itemId: number, host: CopilotHost) {
    const item = this.state.items.find((entry) => entry.id === itemId);
    if (item?.kind !== 'changes' || item.undone || this.state.running) return;
    host.restoreDesign(item.snapshot);
    this.edit(itemId, (entry) => ({ ...entry, undone: true }) as CopilotItem);
  }

  async send(prompt: string, host: CopilotHost, attachments: CopilotAttachment[] = []) {
    const text = prompt.trim();
    const images = attachments.slice(0, COPILOT_MAX_IMAGES_PER_MESSAGE);
    if ((!text && images.length === 0) || this.state.running) return;
    if (this.state.images + images.length > COPILOT_MAX_IMAGES) return;
    const abort = new AbortController();
    this.abort = abort;
    this.add({ kind: 'user', text, ...(images.length ? { images: images.map((image) => image.url) } : {}) });
    this.update({ images: this.state.images + images.length });
    this.update({ running: true, status: 'Reading the screen…' });
    const before = host.designSnapshot();

    let screen: unknown = null;
    try {
      screen = await host.screenState();
    } catch {
      // Claude can still call get_screen itself.
    }
    this.messages = withUserBlocks(this.messages, [
      ...(screen ? [{ type: 'text' as const, text: `<screen_state>\n${JSON.stringify(screen)}\n</screen_state>` }] : []),
      // Images before the request, numbered when there are several so the request can refer to them.
      ...images.flatMap((image, index): CopilotUserBlock[] => {
        const block: CopilotImageBlock = { type: 'image', source: { type: 'base64', media_type: image.mediaType, data: image.data } };
        return images.length > 1 ? [{ type: 'text', text: `Reference image ${index + 1}:` }, block] : [block];
      }),
      {
        type: 'text',
        text: text || (images.length > 1 ? 'Use these reference images for this screen.' : 'Use this reference image for this screen.'),
      },
    ]);

    try {
      for (let turn = 0; ; turn += 1) {
        if (turn >= MAX_TURNS) {
          this.add({ kind: 'notice', tone: 'info', text: 'The Copilot paused after a long run of steps. Ask it to continue if there\'s more to do.' });
          break;
        }
        this.update({ status: 'Thinking…' });
        let textItem: number | null = null;
        const result = await requestTurn(this.messages, (event) => {
          if (event.type === 'status') this.update({ status: event.stage === 'thinking' ? 'Thinking…' : 'Writing…' });
          else if (event.type === 'tool') this.update({ status: TOOL_STATUS[event.name] ?? 'Working…' });
          else if (event.type === 'retry' && textItem !== null) {
            this.edit(textItem, () => null);
            textItem = null;
          } else if (event.type === 'text' && event.text) {
            if (textItem === null) textItem = this.add({ kind: 'assistant', text: event.text });
            else this.edit(textItem, (item) => (item.kind === 'assistant' ? { ...item, text: item.text + event.text } : item));
          }
        }, abort.signal);

        // A cut-off or refused turn may hold half-written tool calls: never run them, and keep
        // the turn out of the conversation so the next request starts clean.
        if (result.stopReason === 'max_tokens' || result.stopReason === 'refusal') {
          throw new CopilotRequestError(result.stopReason === 'refusal' ? 'refused' : 'incomplete');
        }
        if (result.content.length) this.messages = [...this.messages, { role: 'assistant', content: result.content }];
        const uses = result.content.filter((block): block is CopilotToolUseBlock => block.type === 'tool_use');
        if (uses.length === 0) break;

        const results: CopilotToolResultBlock[] = [];
        for (const use of uses) {
          if (abort.signal.aborted) {
            results.push({ type: 'tool_result', tool_use_id: use.id, content: 'Stopped by the user before this ran.', is_error: true });
            continue;
          }
          this.update({ status: TOOL_STATUS[use.name] ?? 'Working…' });
          let outcome: CopilotToolOutcome;
          try {
            outcome = await host.runTool(use.name, use.input);
          } catch {
            outcome = { result: { error: 'The Studio couldn\'t run this tool.' }, isError: true, label: 'A step failed' };
          }
          results.push({
            type: 'tool_result',
            tool_use_id: use.id,
            content: JSON.stringify(outcome.result),
            ...(outcome.isError ? { is_error: true } : {}),
          });
          if (use.name !== 'get_screen' || outcome.isError) this.add({ kind: 'action', label: outcome.label, failed: !!outcome.isError });
        }
        this.messages = [...this.messages, { role: 'user', content: results }];
        if (abort.signal.aborted) throw new CopilotRequestError('cancelled');
      }
    } catch (caught) {
      const code: CopilotFailureCode = caught instanceof CopilotRequestError ? caught.code : 'upstream';
      if (code === 'cancelled') this.add({ kind: 'notice', tone: 'info', text: 'Stopped.' });
      else this.add({ kind: 'notice', tone: 'error', text: failureMessage(code) });
    } finally {
      if (this.abort === abort) this.abort = null;
      if (host.designSnapshot() !== before) this.add({ kind: 'changes', snapshot: before, undone: false });
      this.update({ running: false, status: null });
    }
  }
}

/* ---------------------------------- Panel --------------------------------- */

const BULLET = /^\s*(?:[-*•]|\d+[.)])\s+/;

/** **bold** and `code` inside a line of a reply. */
function inlineText(text: string): React.ReactNode[] {
  return text.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/g).map((part, index) => {
    if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index} className="font-semibold text-slate-900">{part.slice(2, -2)}</strong>;
    }
    if (part.length > 2 && part.startsWith('`') && part.endsWith('`')) {
      return <code key={index} className="rounded bg-white px-1 text-[11px]">{part.slice(1, -1)}</code>;
    }
    return part;
  });
}

/** A reply from Claude, with the light formatting it sometimes uses: paragraphs, bullet lists, bold. */
function ReplyText({ text }: { text: string }) {
  const blocks: React.ReactNode[] = [];
  text.trim().split(/\n{2,}/).forEach((paragraph, paragraphIndex) => {
    let bullets: string[] = [];
    let lines: string[] = [];
    const flush = () => {
      if (lines.length) blocks.push(<p key={`${paragraphIndex}-p${blocks.length}`}>{inlineText(lines.join('\n'))}</p>);
      if (bullets.length) {
        blocks.push(
          <ul key={`${paragraphIndex}-l${blocks.length}`} className="list-disc space-y-0.5 pl-4">
            {bullets.map((bullet, index) => <li key={index}>{inlineText(bullet)}</li>)}
          </ul>,
        );
      }
      bullets = [];
      lines = [];
    };
    paragraph.split('\n').forEach((line) => {
      const clean = line.replace(/^#{1,6}\s+/, '');
      if (BULLET.test(clean)) {
        if (lines.length) flush();
        bullets.push(clean.replace(BULLET, ''));
      } else {
        if (bullets.length) flush();
        lines.push(clean);
      }
    });
    flush();
  });
  return <div className="min-w-0 flex-1 space-y-1.5 whitespace-pre-wrap break-words text-[12px] leading-relaxed text-slate-800">{blocks}</div>;
}

const SUGGESTIONS = [
  'Add a balance card with a blue gradient, the balance and Send / Receive buttons',
  'Build a sign-in screen with a logo, email and password fields and a big Sign in button',
  'Add a recent transactions list with five payments below everything else',
  'Give every card on this screen rounder corners and a soft shadow',
];

export function CopilotPanel({
  session, host, screenName, selection, selectionPart, onSelectWhole, onClearSelection, onCollapse,
}: {
  session: CopilotSession;
  host: CopilotHost;
  /** The open screen's name, for the empty state. */
  screenName: string;
  /** The name of the component or layer picked on the phone, which a request like "make it blue" acts on. */
  selection?: string | null;
  /** A part clicked inside the selected component ("Total balance"), shown after its name. */
  selectionPart?: string | null;
  /** Goes from the part back up to the whole component. */
  onSelectWhole?: () => void;
  onClearSelection?: () => void;
  onCollapse: () => void;
}) {
  const state = useSyncExternalStore(session.subscribe, session.getState, session.getState);
  /** What requests act on: the clicked part when there is one, else the component. */
  const target = selectionPart ? `${selectionPart} in ${selection}` : selection;
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  /** Follow new messages only while the list is scrolled to the bottom. */
  const stickRef = useRef(true);

  useLayoutEffect(() => {
    const list = scrollRef.current;
    if (list && stickRef.current) list.scrollTop = list.scrollHeight;
  }, [state.items, state.status]);

  // Grow the prompt box with its text, up to a limit.
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.style.height = 'auto';
    input.style.height = `${Math.min(160, input.scrollHeight)}px`;
  }, [draft]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const lastChanges = [...state.items].reverse().find((item) => item.kind === 'changes')?.id ?? null;

  /* ── Reference images: the attach button, pasting and dropping onto the prompt ── */
  const [attachments, setAttachments] = useState<CopilotAttachment[]>([]);
  const [preparing, setPreparing] = useState(0);
  const [imageNotice, setImageNotice] = useState<string | null>(null);
  const [dropping, setDropping] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  // How many more this message may take: the per-message cap and what the chat has left.
  const imageRoom = Math.max(0, Math.min(
    COPILOT_MAX_IMAGES_PER_MESSAGE - attachments.length - preparing,
    COPILOT_MAX_IMAGES - state.images - attachments.length - preparing,
  ));
  const chatFull = state.images >= COPILOT_MAX_IMAGES;

  const addImages = async (files: File[]) => {
    const images = files.filter((file) => file.type.startsWith('image/'));
    if (images.length === 0) return;
    setImageNotice(null);
    const taken = images.slice(0, imageRoom);
    if (taken.length < images.length) {
      setImageNotice(chatFull || COPILOT_MAX_IMAGES - state.images - attachments.length - preparing <= 0
        ? `This chat already has ${COPILOT_MAX_IMAGES} images. Start a new chat to add more.`
        : `Up to ${COPILOT_MAX_IMAGES_PER_MESSAGE} images per message.`);
    }
    if (taken.length === 0) return;
    setPreparing((count) => count + taken.length);
    await Promise.all(taken.map(async (file) => {
      try {
        const attachment = await prepareCopilotImage(file);
        setAttachments((current) => [...current, attachment]);
      } catch (caught) {
        setImageNotice(caught instanceof CopilotImageError ? caught.message : `${file.name} couldn't be added.`);
      } finally {
        setPreparing((count) => count - 1);
      }
    }));
    inputRef.current?.focus();
  };

  const canSend = !state.running && preparing === 0 && (draft.trim().length > 0 || attachments.length > 0);

  const submit = () => {
    if (!canSend) return;
    stickRef.current = true;
    void session.send(draft, host, attachments);
    setDraft('');
    setAttachments([]);
    setImageNotice(null);
  };

  const iconButton = 'grid h-7 w-7 shrink-0 place-items-center rounded-md text-slate-500 hover:bg-white hover:text-[#0040DF] disabled:pointer-events-none disabled:opacity-40';

  return (
    <aside className="relative flex h-full w-full min-w-0 flex-col border-r border-slate-200 bg-[#EDEFFC]">
      <div className="flex items-center gap-2 border-b border-slate-200 px-3 py-2">
        <Sparkles className="h-3.5 w-3.5 text-[#0040DF]" />
        <span className="flex-1 text-[12px] font-bold uppercase tracking-wider text-[#0040DF]">AI Copilot</span>
        <button
          type="button"
          title="New chat"
          aria-label="New chat"
          disabled={state.items.length === 0}
          onClick={() => { session.reset(); inputRef.current?.focus(); }}
          className={iconButton}
        >
          <SquarePen className="h-3.5 w-3.5" />
        </button>
        <button type="button" title="Collapse left panel" aria-label="Collapse left panel" onClick={onCollapse} className={iconButton}>
          <PanelLeftClose className="h-4 w-4" />
        </button>
      </div>

      <div
        ref={scrollRef}
        onScroll={(event) => {
          const list = event.currentTarget;
          stickRef.current = list.scrollHeight - list.scrollTop - list.clientHeight < 40;
        }}
        className="scrollbar-thin-blue min-h-0 flex-1 space-y-2.5 overflow-y-auto px-3 py-3"
        aria-live="polite"
      >
        {state.items.length === 0 ? (
          <div className="flex flex-col items-center px-2 pt-6 text-center">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-[#0040DF] shadow-sm ring-1 ring-slate-200">
              <Sparkles className="h-5 w-5" />
            </span>
            <h3 className="mt-3 text-[13px] font-bold text-slate-900">What should we build?</h3>
            <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">
              Describe a screen, a component or a change. The Copilot builds it on{' '}
              <span className="font-semibold text-slate-700">{screenName}</span> with frames, text, shapes and icons,
              and everything it makes stays editable.
            </p>
            <div className="mt-4 flex w-full flex-col gap-1.5">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => { setDraft(suggestion); inputRef.current?.focus(); }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-[11.5px] leading-snug text-slate-600 transition hover:border-[#0040DF] hover:text-slate-900"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : state.items.map((item) => {
          switch (item.kind) {
            case 'user':
              return (
                <div key={item.id} className="flex flex-col items-end gap-1.5">
                  {item.images && (
                    <div className="flex max-w-[88%] flex-wrap justify-end gap-1.5">
                      {item.images.map((url, index) => (
                        // eslint-disable-next-line @next/next/no-img-element -- a data URL the user attached
                        <img
                          key={index}
                          src={url}
                          alt={`Reference image ${index + 1}`}
                          className="h-16 w-16 rounded-lg object-cover ring-1 ring-slate-200"
                        />
                      ))}
                    </div>
                  )}
                  {item.text && (
                    <p className="max-w-[88%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-[#0040DF] px-3 py-2 text-[12px] leading-relaxed text-white">
                      {item.text}
                    </p>
                  )}
                </div>
              );
            case 'assistant':
              return (
                <div key={item.id} className="flex gap-2">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white text-[#0040DF] ring-1 ring-slate-200">
                    <Sparkles className="h-3 w-3" />
                  </span>
                  <ReplyText text={item.text} />
                </div>
              );
            case 'action':
              return (
                <div key={item.id} className="pl-7">
                  <span className={`inline-flex max-w-full items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] ${
                    item.failed ? 'border-amber-200 bg-amber-50 text-amber-800' : 'border-slate-200 bg-white text-slate-600'
                  }`}>
                    {item.failed
                      ? <AlertTriangle className="h-3 w-3 shrink-0" />
                      : <Check className="h-3 w-3 shrink-0 text-emerald-600" />}
                    <span className="truncate">{item.label}</span>
                  </span>
                </div>
              );
            case 'notice':
              return item.tone === 'error' ? (
                <p key={item.id} role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11.5px] leading-relaxed text-rose-700">
                  {item.text}
                </p>
              ) : (
                <p key={item.id} className="pl-7 text-[11px] text-slate-500">{item.text}</p>
              );
            case 'changes':
              // Only the latest request can be undone (undoing an older one would undo the newer too).
              if (!item.undone && item.id !== lastChanges) return null;
              return (
                <div key={item.id} className="flex items-center gap-2 pl-7 text-[11px] text-slate-500">
                  {item.undone ? (
                    <span>Changes undone</span>
                  ) : (
                    <button
                      type="button"
                      disabled={state.running}
                      onClick={() => session.undo(item.id, host)}
                      className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-semibold text-[#0040DF] hover:bg-white disabled:opacity-40"
                    >
                      <Undo2 className="h-3 w-3" /> Undo these changes
                    </button>
                  )}
                </div>
              );
            default:
              return null;
          }
        })}
        {state.running && (
          <div className="flex items-center gap-2 pl-7 text-[11px] font-medium text-slate-500">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0040DF]" />
            {state.status ?? 'Working…'}
          </div>
        )}
      </div>

      <form
        className="border-t border-slate-200 p-3"
        onSubmit={(event) => { event.preventDefault(); submit(); }}
        onDragOver={(event) => {
          if (!event.dataTransfer.types.includes('Files')) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = 'copy';
          setDropping(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDropping(false);
        }}
        onDrop={(event) => {
          if (!event.dataTransfer.files.length) return;
          event.preventDefault();
          setDropping(false);
          void addImages([...event.dataTransfer.files]);
        }}
      >
        <input
          ref={fileRef}
          type="file"
          accept={COPILOT_IMAGE_TYPES.join(',')}
          multiple
          hidden
          onChange={(event) => {
            const files = [...(event.target.files ?? [])];
            event.target.value = '';
            void addImages(files);
          }}
        />
        {imageNotice && (
          <p role="alert" className="mb-2 flex items-start gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] leading-snug text-amber-800">
            <AlertTriangle className="mt-px h-3 w-3 shrink-0" />
            <span className="flex-1">{imageNotice}</span>
            <button type="button" aria-label="Dismiss" onClick={() => setImageNotice(null)} className="shrink-0 text-amber-700 hover:text-amber-900">
              <X className="h-3 w-3" />
            </button>
          </p>
        )}
        <div className={`rounded-xl border bg-white shadow-sm transition focus-within:border-[#0040DF] ${
          dropping ? 'border-dashed border-[#0040DF] ring-2 ring-[#0040DF]/15' : 'border-slate-200'
        }`}>
          {selection && (
            <div className="px-2 pt-2">
              <span
                title={`Requests apply to ${target} unless you name something else`}
                className="inline-flex h-6 max-w-full items-center gap-1.5 rounded-md bg-[#E3E8FA] pl-2 pr-1 text-[11px] font-medium text-[#0040DF]"
              >
                <MousePointer2 className="h-3 w-3 shrink-0" aria-hidden />
                <span className="sr-only">Selected:</span>
                {selectionPart ? (
                  <>
                    {onSelectWhole ? (
                      <button
                        type="button"
                        title={`Select all of ${selection}`}
                        onClick={() => { onSelectWhole(); inputRef.current?.focus(); }}
                        className="min-w-0 max-w-[45%] shrink truncate rounded font-normal text-[#0040DF]/70 hover:text-[#0040DF] hover:underline"
                      >
                        {selection}
                      </button>
                    ) : (
                      <span className="min-w-0 max-w-[45%] shrink truncate font-normal text-[#0040DF]/70">{selection}</span>
                    )}
                    <ChevronRight className="h-3 w-3 shrink-0 text-[#0040DF]/50" aria-hidden />
                    <span className="sr-only">, part:</span>
                    <span className="min-w-0 truncate">{selectionPart}</span>
                  </>
                ) : (
                  <span className="truncate">{selection}</span>
                )}
                {onClearSelection && (
                  <button
                    type="button"
                    aria-label={`Deselect ${target}`}
                    title="Deselect"
                    onClick={() => { onClearSelection(); inputRef.current?.focus(); }}
                    className="grid h-4 w-4 shrink-0 place-items-center rounded text-[#0040DF]/70 hover:bg-white hover:text-[#0040DF]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </span>
            </div>
          )}
          {(attachments.length > 0 || preparing > 0) && (
            <div className="flex flex-wrap gap-2 px-3 pt-2.5">
              {attachments.map((attachment) => (
                <div key={attachment.id} className="group relative">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a data URL the user attached */}
                  <img
                    src={attachment.url}
                    alt={attachment.name}
                    title={attachment.name}
                    className="h-12 w-12 rounded-lg object-cover ring-1 ring-slate-200"
                  />
                  <button
                    type="button"
                    aria-label={`Remove ${attachment.name}`}
                    title="Remove"
                    onClick={() => setAttachments((current) => current.filter((item) => item.id !== attachment.id))}
                    className="absolute -right-1.5 -top-1.5 grid h-4 w-4 place-items-center rounded-full bg-slate-900 text-white shadow ring-2 ring-white hover:bg-[#0040DF]"
                  >
                    <X className="h-2.5 w-2.5" strokeWidth={3} />
                  </button>
                </div>
              ))}
              {Array.from({ length: preparing }, (_, index) => (
                <span key={`preparing-${index}`} className="grid h-12 w-12 place-items-center rounded-lg bg-slate-50 ring-1 ring-slate-200">
                  <Loader2 className="h-4 w-4 animate-spin text-[#0040DF]" />
                </span>
              ))}
            </div>
          )}
          <textarea
            ref={inputRef}
            value={draft}
            rows={2}
            onChange={(event) => setDraft(event.target.value)}
            onPaste={(event) => {
              const files = [...event.clipboardData.files].filter((file) => file.type.startsWith('image/'));
              if (files.length === 0) return;
              event.preventDefault();
              void addImages(files);
            }}
            onKeyDown={(event) => {
              // Keep the Studio's shortcuts (Delete, arrows…) out of the prompt box.
              if (!event.ctrlKey && !event.metaKey) event.stopPropagation();
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                submit();
              }
            }}
            placeholder={attachments.length
              ? 'What should the Copilot take from the image?'
              : selection
                ? `What should change about ${target}?`
                : 'Ask the Copilot to build or change something…'}
            aria-label="Prompt for the AI Copilot"
            className="block max-h-40 w-full resize-none bg-transparent px-3 pt-2.5 text-[12px] leading-relaxed text-slate-800 outline-none placeholder:text-slate-400"
          />
          <div className="flex items-center justify-between gap-2 px-2 pb-2 pt-1">
            <div className="flex min-w-0 items-center gap-1">
              <button
                type="button"
                title={chatFull
                  ? `This chat has ${COPILOT_MAX_IMAGES} images. Start a new chat to add more.`
                  : 'Add reference images (or paste or drop them here)'}
                aria-label="Add reference images"
                disabled={imageRoom === 0}
                onClick={() => fileRef.current?.click()}
                className={iconButton}
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            {state.running ? (
              <button
                type="button"
                title="Stop"
                aria-label="Stop"
                onClick={() => session.stop()}
                className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#0040DF] text-white"
              >
                <Square className="h-3 w-3 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                title="Send"
                aria-label="Send"
                disabled={!canSend}
                className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#0040DF] text-white transition hover:bg-[#0036bd] disabled:opacity-40"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </form>
    </aside>
  );
}
