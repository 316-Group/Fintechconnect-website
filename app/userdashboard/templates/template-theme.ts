/**
 * Fills a template's tokens from the user's look: colours (with light/dark values and shades
 * worked out from the brand colours), the font, the text size and the button shape.
 */

import { fontFor } from '../builder/builder-data';
import type { ColorRef, Fill, RadiusRef, TemplateDoc } from './template-types';

export type TemplateShape = 'sharp' | 'rounded' | 'pill';

/** The user's choices that a template follows. */
export type TemplateLook = {
  primary: string;
  accent: string;
  /** Font name as picked in the builder (e.g. "Jakarta Sans"). */
  font: string;
  shape: TemplateShape;
  dark: boolean;
  textSize: 'standard' | 'large';
};

export type ResolvedTheme = {
  colors: Record<string, string>;
  shape: TemplateShape;
  dark: boolean;
  fontStack: string;
  /** The Google Fonts family to load for the font, or null for system fonts. */
  webFont: string | null;
  textScale: number;
  /** Values for {{brand}}, {{cur}} and {{code}} in template text. */
  vars: Record<string, string>;
};

/* ───────────────────────────── colour helpers ───────────────────────────── */

const HEX = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i;

function rgbOf(hex: string): [number, number, number] | null {
  const match = HEX.exec(hex.trim());
  if (!match) return null;
  const value = parseInt(match[1], 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function hexOf([r, g, b]: [number, number, number]): string {
  return `#${[r, g, b].map((channel) => Math.round(Math.min(255, Math.max(0, channel))).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

/** `a` blended towards `b` by `amount` (0 = a, 1 = b). */
export function mix(a: string, b: string, amount: number): string {
  const from = rgbOf(a);
  const to = rgbOf(b);
  if (!from || !to) return a;
  return hexOf([0, 1, 2].map((i) => from[i] + (to[i] - from[i]) * amount) as [number, number, number]);
}

function luminance(hex: string): number {
  const rgb = rgbOf(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/**
 * White or near-black text for `background`. White is kept while it has 3:1 contrast (the
 * large-text level), as designers use it on mid-tone brand colours; near-black otherwise.
 */
export function readableOn(background: string): string {
  const ink = '#141416';
  if (contrast(background, '#FFFFFF') >= 3) return '#FFFFFF';
  return contrast(background, '#FFFFFF') >= contrast(background, ink) ? '#FFFFFF' : ink;
}

function withAlpha(color: string, alpha: number): string {
  const rgb = rgbOf(color);
  if (!rgb) return color;
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${Math.min(1, Math.max(0, alpha))})`;
}

const isHex = (value: unknown): value is string => typeof value === 'string' && HEX.test(value);

/* ───────────────────────────── fonts ───────────────────────────── */

const SYSTEM_FAMILIES = /^(sf pro|-apple-system|system-ui|ui-sans-serif|blinkmacsystemfont)/i;

function webFontFor(stack: string): string | null {
  const family = stack.split(',')[0]?.replace(/['"]/g, '').trim() ?? '';
  if (!family || SYSTEM_FAMILIES.test(family) || !/^[A-Za-z0-9 ]{2,40}$/.test(family)) return null;
  return family;
}

/** Adds the Google Fonts stylesheet for `family` to the page once. */
export function ensureWebFont(family: string | null) {
  if (!family || typeof document === 'undefined') return;
  const id = `template-font-${family.replace(/\s+/g, '-').toLowerCase()}`;
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, '+')}:wght@400;500;600;700;800&display=swap`;
  document.head.appendChild(link);
}

/* ───────────────────────────── the theme ───────────────────────────── */

/** The look a template was designed with. */
export function defaultLookOf(doc: TemplateDoc): TemplateLook {
  return {
    primary: doc.look.primary,
    accent: doc.look.accent,
    font: doc.look.font,
    shape: doc.look.shape,
    dark: doc.look.appearance === 'dark',
    textSize: doc.look.textSize,
  };
}

export function resolveTheme(doc: TemplateDoc, look: TemplateLook, vars: Record<string, string> = {}): ResolvedTheme {
  const dark = look.dark;
  const colors: Record<string, string> = {};
  for (const [name, value] of Object.entries(doc.tokens)) {
    const picked = typeof value === 'string' ? value : dark ? value.dark : value.light;
    if (typeof picked === 'string') colors[name] = picked;
  }
  const primary = isHex(look.primary) ? look.primary : doc.look.primary;
  const accent = isHex(look.accent) ? look.accent : doc.look.accent;
  const bg = isHex(colors.bg) ? colors.bg : dark ? '#101014' : '#F5F6FA';
  colors.primary = primary;
  colors.accent = accent;
  colors.onPrimary = readableOn(primary);
  colors.onAccent = readableOn(accent);
  colors.primaryLight = mix(primary, '#FFFFFF', 0.3);
  colors.primaryDark = mix(primary, '#000000', 0.22);
  colors.primarySoft = dark ? mix(primary, bg, 0.75) : mix(primary, '#FFFFFF', 0.88);
  colors.accentSoft = dark ? mix(accent, bg, 0.75) : mix(accent, '#FFFFFF', 0.7);
  // Brand-coloured text must stay readable on the screen background (e.g. a pale accent).
  colors.primaryText = contrast(primary, bg) >= 3 ? primary : readableOn(bg);
  colors.accentText = contrast(accent, bg) >= 3 ? accent : mix(accent, readableOn(bg), 0.55);

  const stack = fontFor(look.font || doc.look.font).stack;
  return {
    colors,
    shape: look.shape,
    dark,
    fontStack: stack,
    webFont: webFontFor(stack),
    textScale: look.textSize === 'large' ? 1.12 : 1,
    vars: { brand: 'Pulse', cur: '$', code: 'USD', ...vars },
  };
}

/** A colour reference as CSS. Unknown tokens draw nothing. */
export function colorOf(ref: ColorRef | undefined, theme: ResolvedTheme): string | undefined {
  if (ref === undefined) return undefined;
  if (ref.startsWith('$')) {
    const [name, alpha] = ref.slice(1).split('@');
    const color = theme.colors[name];
    if (!color) return 'transparent';
    return alpha === undefined ? color : withAlpha(color, Number(alpha));
  }
  return ref;
}

export function fillOf(fill: Fill | undefined, theme: ResolvedTheme): string | undefined {
  if (fill === undefined) return undefined;
  if (typeof fill === 'string') return colorOf(fill, theme);
  const stops = fill.stops.map((stop) => colorOf(stop, theme)).filter(Boolean);
  if (stops.length < 2) return stops[0];
  return `linear-gradient(${fill.angle}deg, ${stops.join(', ')})`;
}

const RADII: Record<'button' | 'chip' | 'tile' | 'field' | 'card', Record<TemplateShape, number>> = {
  button: { sharp: 6, rounded: 12, pill: 999 },
  chip: { sharp: 4, rounded: 8, pill: 999 },
  tile: { sharp: 6, rounded: 12, pill: 999 },
  field: { sharp: 6, rounded: 12, pill: 14 },
  card: { sharp: 6, rounded: 16, pill: 20 },
};

export function radiusOf(radius: RadiusRef | undefined, theme: ResolvedTheme): string | undefined {
  if (radius === undefined) return undefined;
  if (typeof radius === 'number') return `${radius}px`;
  if (Array.isArray(radius)) return radius.map((corner) => `${corner}px`).join(' ');
  if (radius === 'full') return '9999px';
  const px = RADII[radius]?.[theme.shape];
  return px === undefined ? undefined : `${px}px`;
}

/** Fills {{brand}}, {{cur}} and {{code}} in template text. */
export function fillVars(text: string, theme: ResolvedTheme): string {
  return text.replace(/\{\{(\w+)\}\}/g, (match, name: string) => theme.vars[name] ?? match);
}
