/**
 * The Studio's AI Copilot: the tools Claude can use, the shapes passed between the Copilot
 * panel and its server route (POST /api/studio/copilot/), and the checks on tool inputs.
 * Plain data and checks only, so the browser and the server can both import it.
 *
 * The server holds the API key and asks Claude for one turn at a time. The tools run in the
 * browser, which owns the build: the panel runs each tool Claude asks for against the Studio
 * and sends the results back with the next turn.
 */

export const COPILOT_ENDPOINT = '/api/studio/copilot/';

/**
 * A request body bigger than this is refused; the panel asks for a new chat before then.
 * Reference images make up most of it. It stays under the ~6 MB request limit of the
 * serverless hosts the app runs on.
 */
export const COPILOT_MAX_BODY_BYTES = 5_000_000;

/* ---------------------------- Reference images ---------------------------- */

/** The image types Claude reads. */
export const COPILOT_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] as const;
export type CopilotImageType = (typeof COPILOT_IMAGE_TYPES)[number];
export const isCopilotImageType = (type: string): type is CopilotImageType =>
  (COPILOT_IMAGE_TYPES as readonly string[]).includes(type);
/** Reference images one message may carry. */
export const COPILOT_MAX_IMAGES_PER_MESSAGE = 4;
/** Reference images one chat may carry (every turn sends the whole chat). */
export const COPILOT_MAX_IMAGES = 8;
/** The biggest image the route takes, as base64 characters (the panel shrinks images well below it). */
export const COPILOT_MAX_IMAGE_CHARS = 1_200_000;

/* -------------------------------- Messages -------------------------------- */

/** The conversation as the panel keeps it and the route reads it (the Messages API's shapes). */
export type CopilotTextBlock = { type: 'text'; text: string };
export type CopilotThinkingBlock = { type: 'thinking'; thinking: string; signature: string };
export type CopilotRedactedThinkingBlock = { type: 'redacted_thinking'; data: string };
export type CopilotToolUseBlock = { type: 'tool_use'; id: string; name: string; input: unknown };
export type CopilotToolResultBlock = { type: 'tool_result'; tool_use_id: string; content: string; is_error?: boolean };
/** A reference image the user attached, as base64. */
export type CopilotImageBlock = { type: 'image'; source: { type: 'base64'; media_type: CopilotImageType; data: string } };

export type CopilotAssistantBlock = CopilotTextBlock | CopilotThinkingBlock | CopilotRedactedThinkingBlock | CopilotToolUseBlock;
export type CopilotUserBlock = CopilotTextBlock | CopilotImageBlock | CopilotToolResultBlock;

export type CopilotMessage =
  | { role: 'user'; content: CopilotUserBlock[] }
  | { role: 'assistant'; content: CopilotAssistantBlock[] };

export type CopilotErrorCode =
  | 'bad_request' | 'not_configured' | 'rate_limited' | 'bad_key' | 'billing' | 'overloaded'
  | 'too_long' | 'upstream';

export type CopilotStopReason = 'end_turn' | 'tool_use' | 'max_tokens' | 'refusal' | 'other';

/** One line of the route's response stream. */
export type CopilotEvent =
  | { type: 'status'; stage: 'thinking' | 'writing' }
  | { type: 'text'; text: string }
  | { type: 'tool'; name: string }
  /** The turn is being asked for again: drop the text streamed for it so far. */
  | { type: 'retry' }
  | { type: 'done'; content: CopilotAssistantBlock[]; stopReason: CopilotStopReason }
  | { type: 'error'; code: CopilotErrorCode; message: string };

/* ---------------------------------- Tools --------------------------------- */

export const COPILOT_TOOL_NAMES = [
  'get_screen', 'create_layers', 'update_layers', 'remove_items',
  'list_components', 'add_component', 'edit_component', 'open_screen',
] as const;
export type CopilotToolName = (typeof COPILOT_TOOL_NAMES)[number];
export const isCopilotToolName = (name: string): name is CopilotToolName =>
  (COPILOT_TOOL_NAMES as readonly string[]).includes(name);

export const LAYER_TYPES = ['frame', 'text', 'rectangle', 'ellipse', 'icon'] as const;
export type CopilotLayerType = (typeof LAYER_TYPES)[number];

const COLOR_HINT = '"#RRGGBB" or "#RRGGBBAA"';

/** The look of a layer, shared by create_layers and update_layers. */
const STYLE_PROPERTIES = {
  name: { type: 'string', description: 'Layer name, shown in the Layers list (frames also show it above them).' },
  x: { type: 'number', description: 'Left edge in px, from the left of the parent frame (or of the screen when the layer has no parent).' },
  y: { type: 'number', description: 'Top edge in px, from the top of the parent frame (or of the screen when the layer has no parent).' },
  width: { type: 'number', description: 'Width in px. For text it is a minimum: the layer grows with its text.' },
  height: { type: 'number', description: 'Height in px. For text it is a minimum.' },
  fill: { type: 'string', description: `Background colour, ${COLOR_HINT}, or "none".` },
  gradient: {
    type: 'object',
    description: 'Linear gradient background (replaces fill).',
    properties: {
      from: { type: 'string', description: `Start colour, ${COLOR_HINT}.` },
      to: { type: 'string', description: `End colour, ${COLOR_HINT}.` },
      angle: { type: 'number', description: 'CSS angle in degrees: 90 runs left to right, 180 top to bottom, 135 diagonally.' },
    },
    required: ['from', 'to'],
    additionalProperties: false,
  },
  radius: { type: 'number', description: 'Corner radius in px, all corners. 999 makes a pill.' },
  stroke: { type: 'string', description: `Border colour, ${COLOR_HINT}, or "none".` },
  strokeWidth: { type: 'number', description: 'Border width in px (default 1 when stroke is set).' },
  strokeStyle: { type: 'string', enum: ['solid', 'dashed', 'dotted'] },
  opacity: { type: 'number', description: 'Opacity from 0 to 100.' },
  rotation: { type: 'number', description: 'Rotation in degrees.' },
  effect: {
    type: 'object',
    description: 'One effect: a drop shadow, a frosted-glass background blur, a layer blur, or none.',
    properties: {
      type: { type: 'string', enum: ['shadow', 'glass', 'blur', 'none'] },
      x: { type: 'number', description: 'Shadow offset x in px.' },
      y: { type: 'number', description: 'Shadow offset y in px.' },
      blur: { type: 'number', description: 'Shadow or blur radius in px.' },
      color: { type: 'string', description: `Shadow colour, ${COLOR_HINT}; use a translucent one such as "#0F172A1F".` },
    },
    required: ['type'],
    additionalProperties: false,
  },
  text: { type: 'string', description: 'Text layers: the text. Use \\n for line breaks.' },
  fontSize: { type: 'number', description: 'Text layers: font size in px.' },
  fontWeight: { type: 'number', description: 'Text layers: 400 regular, 500 medium, 600 semibold, 700 bold.' },
  color: { type: 'string', description: `Text colour for text layers, icon colour for icons, ${COLOR_HINT}.` },
  align: { type: 'string', enum: ['left', 'center', 'right'], description: 'Text layers: alignment within the layer\'s width.' },
  lineHeight: { type: 'number', description: 'Text layers: line height as a multiple of the font size, e.g. 1.4.' },
  letterSpacing: { type: 'number', description: 'Text layers: letter spacing in px.' },
  uppercase: { type: 'boolean', description: 'Text layers: show the text in capitals.' },
  italic: { type: 'boolean', description: 'Text layers: italic.' },
  icon: { type: 'string', description: 'Icon layers: an Iconify icon id such as "lucide:wallet".' },
} as const;

type ToolDefinition = {
  name: CopilotToolName;
  description: string;
  input_schema: { type: 'object'; properties: Record<string, unknown>; required?: string[]; additionalProperties: false };
};

export const COPILOT_TOOLS: ToolDefinition[] = [
  {
    name: 'get_screen',
    description: 'Returns the screen being edited, as it is now: its size, the theme, the library components on it '
      + 'and every layer (frames, text, shapes, icons) with ids, positions, sizes and styles. The user\'s message '
      + 'already includes a copy from when they sent it, and create_layers reports the size of what it draws; call '
      + 'this when you need fresh positions or sizes after other changes.',
    input_schema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'create_layers',
    description: 'Draws new layers on the screen, in order, with the Studio\'s own tools: frames, text, rectangles, '
      + 'ellipses and Iconify icons. One call can draw a whole card or section (up to 80 layers): list parents before '
      + 'their children and point children at their frame with parent. Returns the id, position and rendered size of '
      + 'every new layer.',
    input_schema: {
      type: 'object',
      properties: {
        layers: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              type: { type: 'string', enum: [...LAYER_TYPES] },
              ref: { type: 'string', description: 'A name for this layer within this call, so later layers can use it as their parent.' },
              parent: { type: 'string', description: 'The frame this layer sits in: a ref from this call, or the id of a frame already on the screen.' },
              ...STYLE_PROPERTIES,
            },
            required: ['type'],
            additionalProperties: false,
          },
        },
      },
      required: ['layers'],
      additionalProperties: false,
    },
  },
  {
    name: 'update_layers',
    description: 'Changes layers already on the screen: position, size, fill, radius, border, effects, text and its '
      + 'formatting, or an icon. Only the properties given change. x and y stay relative to the layer\'s parent '
      + 'frame, and moving a frame moves the layers inside it.',
    input_schema: {
      type: 'object',
      properties: {
        updates: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'The layer\'s id.' },
              ...STYLE_PROPERTIES,
            },
            required: ['id'],
            additionalProperties: false,
          },
        },
      },
      required: ['updates'],
      additionalProperties: false,
    },
  },
  {
    name: 'remove_items',
    description: 'Removes layers or library components from the screen. Removing a frame removes the layers inside it.',
    input_schema: {
      type: 'object',
      properties: { ids: { type: 'array', items: { type: 'string' }, description: 'Layer or component ids.' } },
      required: ['ids'],
      additionalProperties: false,
    },
  },
  {
    name: 'list_components',
    description: 'Lists the ready-made library components that add_component can place (balance cards, transaction '
      + 'lists, quick actions, sign-in forms and more), optionally filtered by words.',
    input_schema: {
      type: 'object',
      properties: { query: { type: 'string', description: 'Words to look for in the component names, e.g. "balance card".' } },
      additionalProperties: false,
    },
  },
  {
    name: 'add_component',
    description: 'Adds a library component to the screen. Components stack from the top of the screen, full width, '
      + 'in order. Returns where it landed and its editable text and colour slots.',
    input_schema: {
      type: 'object',
      properties: {
        componentId: { type: 'string' },
        position: { type: 'integer', description: 'Where it goes among the screen\'s components, from 0 (top). Leave out to add it at the end.' },
      },
      required: ['componentId'],
      additionalProperties: false,
    },
  },
  {
    name: 'edit_component',
    description: 'Edits a library component on this screen: its text and colour slots (from the screen state or '
      + 'add_component), and its card styling (fill, gradient, radius, border, opacity, effect).',
    input_schema: {
      type: 'object',
      properties: {
        componentId: { type: 'string' },
        text: {
          type: 'array',
          items: {
            type: 'object',
            properties: { slot: { type: 'string' }, value: { type: 'string' } },
            required: ['slot', 'value'],
            additionalProperties: false,
          },
        },
        colors: {
          type: 'array',
          items: {
            type: 'object',
            properties: { slot: { type: 'string' }, value: { type: 'string', description: `${COLOR_HINT}.` } },
            required: ['slot', 'value'],
            additionalProperties: false,
          },
        },
        fill: STYLE_PROPERTIES.fill,
        gradient: STYLE_PROPERTIES.gradient,
        radius: STYLE_PROPERTIES.radius,
        stroke: STYLE_PROPERTIES.stroke,
        strokeWidth: STYLE_PROPERTIES.strokeWidth,
        opacity: STYLE_PROPERTIES.opacity,
        effect: STYLE_PROPERTIES.effect,
      },
      required: ['componentId'],
      additionalProperties: false,
    },
  },
  {
    name: 'open_screen',
    description: 'Switches the Studio to another screen of the app, which becomes the screen the other tools work on. '
      + 'Returns that screen\'s state.',
    input_schema: {
      type: 'object',
      properties: { pageId: { type: 'string', description: 'A pageId from the screen state\'s screens list.' } },
      required: ['pageId'],
      additionalProperties: false,
    },
  },
];

/* ------------------------------ Input checks ------------------------------ */

/** A checked tool input, or what was wrong with it (sent back to Claude as an error). */
export type Checked<T> = { ok: true; value: T } | { ok: false; error: string };

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const ICON_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*:[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const MAX_LAYERS_PER_CALL = 80;
const MAX_TEXT = 600;

const isObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

class InputError extends Error {}

function num(raw: Record<string, unknown>, key: string, min: number, max: number): number | undefined {
  const value = raw[key];
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new InputError(`${key} must be a number`);
  return Math.round(Math.min(max, Math.max(min, value)) * 100) / 100;
}

function str(raw: Record<string, unknown>, key: string, max: number): string | undefined {
  const value = raw[key];
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string') throw new InputError(`${key} must be a string`);
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').slice(0, max);
}

function color(value: unknown, key: string): string {
  if (typeof value !== 'string' || !HEX_COLOR.test(value.trim())) throw new InputError(`${key} must be a hex colour such as "#0F172A"`);
  return value.trim().toUpperCase();
}

/** A colour, or null for "none". */
function colorOrNone(raw: Record<string, unknown>, key: string): string | null | undefined {
  const value = raw[key];
  if (value === undefined || value === null) return undefined;
  if (typeof value === 'string' && ['none', 'transparent'].includes(value.trim().toLowerCase())) return null;
  return color(value, key);
}

function oneOf<T extends string>(raw: Record<string, unknown>, key: string, options: readonly T[]): T | undefined {
  const value = raw[key];
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string' || !options.includes(value as T)) throw new InputError(`${key} must be one of ${options.join(', ')}`);
  return value as T;
}

function bool(raw: Record<string, unknown>, key: string): boolean | undefined {
  const value = raw[key];
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'boolean') throw new InputError(`${key} must be true or false`);
  return value;
}

export type CopilotEffect =
  | { type: 'shadow'; x: number; y: number; blur: number; color: string }
  | { type: 'glass'; blur: number }
  | { type: 'blur'; blur: number }
  | { type: 'none' };

/** Every look property a layer can be given; undefined = leave as is, null = remove. */
export type CopilotStyle = {
  name?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  fill?: string | null;
  gradient?: { from: string; to: string; angle: number };
  radius?: number;
  stroke?: string | null;
  strokeWidth?: number;
  strokeStyle?: 'solid' | 'dashed' | 'dotted';
  opacity?: number;
  rotation?: number;
  effect?: CopilotEffect;
  text?: string;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  align?: 'left' | 'center' | 'right';
  lineHeight?: number;
  letterSpacing?: number;
  uppercase?: boolean;
  italic?: boolean;
  icon?: string;
};

function readStyle(raw: Record<string, unknown>): CopilotStyle {
  const style: CopilotStyle = {
    name: str(raw, 'name', 60),
    x: num(raw, 'x', -2000, 6000),
    y: num(raw, 'y', -2000, 6000),
    width: num(raw, 'width', 1, 3000),
    height: num(raw, 'height', 1, 6000),
    fill: colorOrNone(raw, 'fill'),
    radius: num(raw, 'radius', 0, 999),
    stroke: colorOrNone(raw, 'stroke'),
    strokeWidth: num(raw, 'strokeWidth', 0, 40),
    strokeStyle: oneOf(raw, 'strokeStyle', ['solid', 'dashed', 'dotted'] as const),
    opacity: num(raw, 'opacity', 0, 100),
    rotation: num(raw, 'rotation', -360, 360),
    text: str(raw, 'text', MAX_TEXT),
    fontSize: num(raw, 'fontSize', 4, 160),
    fontWeight: num(raw, 'fontWeight', 100, 900),
    color: raw.color === undefined || raw.color === null ? undefined : color(raw.color, 'color'),
    align: oneOf(raw, 'align', ['left', 'center', 'right'] as const),
    lineHeight: num(raw, 'lineHeight', 0.6, 4),
    letterSpacing: num(raw, 'letterSpacing', -10, 40),
    uppercase: bool(raw, 'uppercase'),
    italic: bool(raw, 'italic'),
  };
  if (style.fontWeight !== undefined) style.fontWeight = Math.round(style.fontWeight / 100) * 100;
  if (raw.gradient !== undefined && raw.gradient !== null) {
    if (!isObject(raw.gradient)) throw new InputError('gradient must be an object with from and to');
    style.gradient = {
      from: color(raw.gradient.from, 'gradient.from'),
      to: color(raw.gradient.to, 'gradient.to'),
      angle: num(raw.gradient, 'angle', -360, 360) ?? 135,
    };
  }
  if (raw.effect !== undefined && raw.effect !== null) {
    if (!isObject(raw.effect)) throw new InputError('effect must be an object with a type');
    const type = oneOf(raw.effect, 'type', ['shadow', 'glass', 'blur', 'none'] as const);
    if (!type) throw new InputError('effect.type is required');
    const blur = num(raw.effect, 'blur', 0, 100);
    style.effect = type === 'shadow'
      ? {
          type,
          x: num(raw.effect, 'x', -100, 100) ?? 0,
          y: num(raw.effect, 'y', -100, 100) ?? 4,
          blur: blur ?? 12,
          color: raw.effect.color === undefined ? '#0F172A1F' : color(raw.effect.color, 'effect.color'),
        }
      : type === 'none' ? { type } : { type, blur: blur ?? (type === 'glass' ? 12 : 4) };
  }
  if (raw.icon !== undefined && raw.icon !== null) {
    const icon = typeof raw.icon === 'string' ? raw.icon.trim().toLowerCase() : '';
    if (!ICON_ID.test(icon)) throw new InputError('icon must be an Iconify id such as "lucide:wallet"');
    style.icon = icon;
  }
  // Leave out what wasn't given, so updates only touch what Claude asked to change.
  for (const key of Object.keys(style) as (keyof CopilotStyle)[]) {
    if (style[key] === undefined) delete style[key];
  }
  return style;
}

const STYLE_KEYS = new Set(Object.keys(STYLE_PROPERTIES));

function unknownKeys(raw: Record<string, unknown>, allowed: Set<string>): string[] {
  return Object.keys(raw).filter((key) => !allowed.has(key));
}

function checked<T>(read: () => T): Checked<T> {
  try {
    return { ok: true, value: read() };
  } catch (error) {
    if (error instanceof InputError) return { ok: false, error: error.message };
    throw error;
  }
}

export type CopilotNewLayer = CopilotStyle & { type: CopilotLayerType; ref?: string; parent?: string };

export function readCreateLayers(input: unknown): Checked<CopilotNewLayer[]> {
  return checked(() => {
    if (!isObject(input) || !Array.isArray(input.layers)) throw new InputError('layers must be a list');
    if (input.layers.length === 0) throw new InputError('layers is empty');
    if (input.layers.length > MAX_LAYERS_PER_CALL) throw new InputError(`at most ${MAX_LAYERS_PER_CALL} layers per call`);
    const allowed = new Set([...STYLE_KEYS, 'type', 'ref', 'parent']);
    return input.layers.map((item, index) => {
      try {
        if (!isObject(item)) throw new InputError('each layer must be an object');
        const extra = unknownKeys(item, allowed);
        if (extra.length) throw new InputError(`unknown properties: ${extra.join(', ')}`);
        const type = oneOf(item, 'type', LAYER_TYPES);
        if (!type) throw new InputError('type is required');
        const layer: CopilotNewLayer = { ...readStyle(item), type };
        const ref = str(item, 'ref', 64)?.trim();
        const parent = str(item, 'parent', 120)?.trim();
        if (ref) layer.ref = ref;
        if (parent) layer.parent = parent;
        if (type === 'text' && !layer.text?.trim()) throw new InputError('text layers need text');
        if (type === 'icon' && !layer.icon) throw new InputError('icon layers need an icon id');
        return layer;
      } catch (error) {
        if (error instanceof InputError) throw new InputError(`layers[${index}]: ${error.message}`);
        throw error;
      }
    });
  });
}

export type CopilotLayerUpdate = CopilotStyle & { id: string };

export function readUpdateLayers(input: unknown): Checked<CopilotLayerUpdate[]> {
  return checked(() => {
    if (!isObject(input) || !Array.isArray(input.updates)) throw new InputError('updates must be a list');
    if (input.updates.length === 0) throw new InputError('updates is empty');
    if (input.updates.length > MAX_LAYERS_PER_CALL) throw new InputError(`at most ${MAX_LAYERS_PER_CALL} updates per call`);
    const allowed = new Set([...STYLE_KEYS, 'id']);
    return input.updates.map((item, index) => {
      try {
        if (!isObject(item)) throw new InputError('each update must be an object');
        const extra = unknownKeys(item, allowed);
        if (extra.length) throw new InputError(`unknown properties: ${extra.join(', ')}`);
        const id = str(item, 'id', 120)?.trim();
        if (!id) throw new InputError('id is required');
        return { ...readStyle(item), id };
      } catch (error) {
        if (error instanceof InputError) throw new InputError(`updates[${index}]: ${error.message}`);
        throw error;
      }
    });
  });
}

export function readIds(input: unknown): Checked<string[]> {
  return checked(() => {
    if (!isObject(input) || !Array.isArray(input.ids)) throw new InputError('ids must be a list');
    const ids = input.ids.filter((id): id is string => typeof id === 'string' && !!id.trim()).map((id) => id.trim());
    if (ids.length === 0) throw new InputError('ids is empty');
    return [...new Set(ids)].slice(0, 200);
  });
}

export function readQuery(input: unknown): Checked<string> {
  return checked(() => (isObject(input) ? str(input, 'query', 120)?.trim() ?? '' : ''));
}

export function readAddComponent(input: unknown): Checked<{ componentId: string; position?: number }> {
  return checked(() => {
    if (!isObject(input)) throw new InputError('componentId is required');
    const componentId = str(input, 'componentId', 120)?.trim();
    if (!componentId) throw new InputError('componentId is required');
    const position = num(input, 'position', 0, 100);
    return position === undefined ? { componentId } : { componentId, position: Math.floor(position) };
  });
}

export type CopilotComponentEdit = {
  componentId: string;
  text: { slot: string; value: string }[];
  colors: { slot: string; value: string }[];
  style: CopilotStyle;
};

export function readEditComponent(input: unknown): Checked<CopilotComponentEdit> {
  return checked(() => {
    if (!isObject(input)) throw new InputError('componentId is required');
    const componentId = str(input, 'componentId', 120)?.trim();
    if (!componentId) throw new InputError('componentId is required');
    const slots = (key: 'text' | 'colors') => {
      const value = input[key];
      if (value === undefined || value === null) return [];
      if (!Array.isArray(value)) throw new InputError(`${key} must be a list`);
      return value.slice(0, 60).map((item, index) => {
        if (!isObject(item)) throw new InputError(`${key}[${index}] must be an object with slot and value`);
        const slot = str(item, 'slot', 80)?.trim();
        if (!slot) throw new InputError(`${key}[${index}].slot is required`);
        const raw = str(item, 'value', MAX_TEXT);
        if (raw === undefined) throw new InputError(`${key}[${index}].value is required`);
        return { slot, value: key === 'colors' ? color(raw, `${key}[${index}].value`) : raw };
      });
    };
    const styleKeys = ['fill', 'gradient', 'radius', 'stroke', 'strokeWidth', 'opacity', 'effect'];
    const style = readStyle(Object.fromEntries(styleKeys.filter((key) => key in input).map((key) => [key, input[key]])));
    return { componentId, text: slots('text'), colors: slots('colors'), style };
  });
}

export function readPageId(input: unknown): Checked<string> {
  return checked(() => {
    const pageId = isObject(input) ? str(input, 'pageId', 64)?.trim() : undefined;
    if (!pageId) throw new InputError('pageId is required');
    return pageId;
  });
}
