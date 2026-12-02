/**
 * Design-tab styling for one layer of a template component (a frame, icon or picture picked
 * on the phone or in the Navigator). The style is saved with the layer's other part edits
 * (its `ElementBox`), uses the same field names as a canvas object's box so the Design tab's
 * controls work on it unchanged, and is drawn by the template renderer over the template's
 * own styling.
 *
 * No imports apart from types, so the template renderer can use it cheaply.
 */

import type React from 'react';
import type { TemplateLayerKind } from './template-layers';

export type PartGradient = { type: 'Linear' | 'Radial'; startColor: string; endColor: string; angle: number };
export type PartImageFill = {
  url: string;
  name: string;
  fit: 'fill' | 'fit' | 'crop' | 'tile';
  opacity: number;
  visible: boolean;
};
export type PartCornerRadii = { topLeft: number; topRight: number; bottomRight: number; bottomLeft: number };
export type PartInsets = { top: number; right: number; bottom: number; left: number };

export type PartStyle = {
  rotation?: number;
  /** 0–100. */
  opacity?: number;
  padding?: PartInsets;
  cornerRadius?: PartCornerRadii;
  cornerRadiusLinked?: boolean;
  shapeType?: 'rounded' | 'sharp' | 'pill' | 'squircle';
  strokeWidth?: number;
  strokeColor?: string;
  strokeAlign?: 'inside' | 'center' | 'outside';
  strokeStyle?: 'solid' | 'dashed' | 'dotted';
  fillType?: 'none' | 'color' | 'image';
  fillColor?: string;
  fillGradient?: PartGradient;
  imageFill?: PartImageFill;
  /** Icons only: the icon's colour. */
  iconColor?: string;
  effectType?: 'none' | 'glassmorphism' | 'shadow' | 'blur';
  glassBlur?: number;
  glassSaturation?: number;
  shadowX?: number;
  shadowY?: number;
  shadowBlur?: number;
  shadowColor?: string;
  layerBlur?: number;
};

/**
 * Fields edited together: changing one of them keeps the others as they were shown (e.g. a
 * new stroke colour keeps the template's stroke width), since the template's values aren't
 * saved until something in the group changes.
 */
const GROUPS: (keyof PartStyle)[][] = [
  ['fillType', 'fillColor', 'fillGradient', 'imageFill'],
  ['strokeWidth', 'strokeColor', 'strokeAlign', 'strokeStyle'],
  ['cornerRadius', 'cornerRadiusLinked', 'shapeType'],
  ['effectType', 'glassBlur', 'glassSaturation', 'shadowX', 'shadowY', 'shadowBlur', 'shadowColor', 'layerBlur'],
  ['rotation'],
  ['opacity'],
  ['padding'],
  ['iconColor'],
];
const GROUP_OF = new Map(GROUPS.flatMap((group) => group.map((key) => [key, group] as const)));

export const isPartStyleKey = (key: string): key is keyof PartStyle => GROUP_OF.has(key as keyof PartStyle);

/**
 * The saved style after a Design-tab change. `shown` is what the tab displayed (the template's
 * look with the saved style over it). Undefined values in `patch` remove that field; the
 * result is undefined when nothing is left.
 */
export function patchPartStyle(
  saved: PartStyle | undefined,
  shown: PartStyle,
  patch: Partial<Record<keyof PartStyle, unknown>>,
): PartStyle | undefined {
  const next: Record<string, unknown> = { ...saved };
  for (const [key, value] of Object.entries(patch)) {
    if (!isPartStyleKey(key)) continue;
    for (const member of GROUP_OF.get(key) ?? []) {
      if (!(member in next) && shown[member] !== undefined) next[member] = shown[member];
    }
    if (value === undefined) delete next[key];
    else next[key] = value;
  }
  return Object.keys(next).length ? next as PartStyle : undefined;
}

function radiusCss(style: PartStyle): string | undefined {
  if (style.shapeType === 'rounded') return '16px';
  if (style.shapeType === 'sharp') return '0px';
  if (style.shapeType === 'pill') return '9999px';
  if (style.shapeType === 'squircle') return '28%';
  if (style.cornerRadius) {
    const { topLeft, topRight, bottomRight, bottomLeft } = style.cornerRadius;
    return `${topLeft}px ${topRight}px ${bottomRight}px ${bottomLeft}px`;
  }
  return undefined;
}

const IMAGE_SIZE = { fill: 'cover', crop: 'cover', fit: 'contain', tile: 'auto' } as const;

export function gradientCss(gradient: PartGradient): string {
  return gradient.type === 'Radial'
    ? `radial-gradient(circle, ${gradient.startColor}, ${gradient.endColor})`
    : `linear-gradient(${gradient.angle}deg, ${gradient.startColor}, ${gradient.endColor})`;
}

/** The CSS a layer's saved style adds over the template's own (only the fields it sets). */
export function partStyleCss(style: PartStyle | undefined, kind: TemplateLayerKind): React.CSSProperties | undefined {
  if (!style) return undefined;
  const css: React.CSSProperties = {};

  if (kind === 'icon') {
    // An icon is its colour shown through the icon's shape.
    if (style.iconColor) css.background = style.iconColor;
  } else if (style.fillType === 'none') {
    css.background = 'transparent';
  } else if (style.fillType === 'image' && style.imageFill) {
    if (style.imageFill.visible !== false) {
      const fill = style.imageFill;
      css.background = `url("${fill.url.replace(/"/g, '%22')}") center / ${IMAGE_SIZE[fill.fit]} ${fill.fit === 'tile' ? 'repeat' : 'no-repeat'}`;
    }
  } else if (style.fillType === 'color') {
    if (style.fillGradient) css.background = gradientCss(style.fillGradient);
    else if (style.fillColor) css.background = style.fillColor;
  }

  if (style.opacity !== undefined) css.opacity = Math.max(0, Math.min(100, style.opacity)) / 100;
  if (style.rotation) css.rotate = `${style.rotation}deg`;
  if (style.padding) {
    const { top, right, bottom, left } = style.padding;
    css.padding = `${top}px ${right}px ${bottom}px ${left}px`;
  }
  const radius = radiusCss(style);
  if (radius) css.borderRadius = radius;

  // An outside stroke is a ring drawn with the shadow, so the Studio's hover outline can't
  // hide it; it joins the layer's shadow below.
  let ring: string | null = null;
  if (style.strokeWidth !== undefined || style.strokeColor !== undefined || style.strokeStyle !== undefined) {
    const width = style.strokeWidth ?? 0;
    // The Design tab shows this colour until one is picked.
    const color = style.strokeColor ?? '#6941C6';
    if (width <= 0) {
      css.border = 'none';
    } else if (style.strokeAlign === 'outside') {
      css.border = 'none';
      ring = `0 0 0 ${width}px ${color}`;
    } else {
      css.border = `${width}px ${style.strokeStyle ?? 'solid'} ${color}`;
    }
  }

  switch (style.effectType) {
    case 'shadow':
      css.boxShadow = `${style.shadowX ?? 0}px ${style.shadowY ?? 4}px ${style.shadowBlur ?? 8}px ${style.shadowColor ?? 'rgba(0,0,0,0.2)'}`;
      break;
    case 'glassmorphism': {
      const glass = `blur(${style.glassBlur ?? 10}px) saturate(${style.glassSaturation ?? 150}%)`;
      css.backdropFilter = glass;
      css.WebkitBackdropFilter = glass;
      if (style.fillType === undefined) css.background = 'rgba(255, 255, 255, 0.2)';
      break;
    }
    case 'blur':
      css.filter = `blur(${style.layerBlur ?? 4}px)`;
      break;
    case 'none':
      css.boxShadow = 'none';
      css.backdropFilter = 'none';
      css.WebkitBackdropFilter = 'none';
      css.filter = 'none';
      break;
    default:
      break;
  }
  if (ring) css.boxShadow = css.boxShadow && css.boxShadow !== 'none' ? `${ring}, ${css.boxShadow}` : ring;
  return css;
}

/* ───────────────────────── reading a layer's current look ───────────────────────── */

const RGB = /rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/;

/** `rgb(…)` / `rgba(…)` → `#RRGGBB` (or `#RRGGBBAA` when see-through); null when fully transparent. */
export function cssColorToHex(value: string): string | null {
  const match = RGB.exec(value);
  if (!match) return null;
  const alphaText = match[4];
  const alpha = alphaText === undefined ? 1
    : alphaText.endsWith('%') ? Number.parseFloat(alphaText) / 100 : Number.parseFloat(alphaText);
  if (!(alpha > 0)) return null;
  const hex = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0');
  const rgb = `#${hex(+match[1])}${hex(+match[2])}${hex(+match[3])}`.toUpperCase();
  return alpha >= 1 ? rgb : `${rgb}${hex(alpha * 255).toUpperCase()}`;
}

const DIRECTIONS: Record<string, number> = {
  'to top': 0, 'to right': 90, 'to bottom': 180, 'to left': 270,
  'to top right': 45, 'to right top': 45, 'to bottom right': 135, 'to right bottom': 135,
  'to bottom left': 225, 'to left bottom': 225, 'to top left': 315, 'to left top': 315,
};

/** The first and last colours of a computed CSS gradient, as a two-stop gradient. */
function readGradient(image: string): PartGradient | null {
  const kind = /^(linear|radial)-gradient\((.*)\)$/.exec(image.trim());
  if (!kind) return null;
  const colors = [...kind[2].matchAll(new RegExp(RGB.source, 'g'))]
    .map((match) => cssColorToHex(match[0]) ?? '#FFFFFF00');
  if (colors.length < 2) return null;
  let angle = 180;
  const deg = /^\s*(-?[\d.]+)deg/.exec(kind[2]);
  if (deg) angle = Math.round(Number.parseFloat(deg[1]));
  else {
    const direction = /^\s*(to [a-z ]+?)\s*,/.exec(kind[2]);
    if (direction && DIRECTIONS[direction[1]] !== undefined) angle = DIRECTIONS[direction[1]];
  }
  return { type: kind[1] === 'radial' ? 'Radial' : 'Linear', startColor: colors[0], endColor: colors[colors.length - 1], angle };
}

const px = (value: string) => Math.round((Number.parseFloat(value) || 0) * 10) / 10;

/**
 * How a layer looks on the phone right now, in Design-tab fields, plus its size. The Design
 * tab shows this under the saved style, so it starts from the template's look.
 */
export function readPartStyle(el: HTMLElement, kind: TemplateLayerKind): { style: PartStyle; size: { w: number; h: number } } {
  const cs = window.getComputedStyle(el);
  const style: PartStyle = {};
  const w = el.offsetWidth;
  const h = el.offsetHeight;

  style.opacity = Math.round((Number.parseFloat(cs.opacity) || 0) * 100);
  const rotate = /(-?[\d.]+)deg/.exec(cs.rotate);
  if (rotate) style.rotation = Math.round(Number.parseFloat(rotate[1]));

  if (kind === 'frame') {
    const padding = { top: px(cs.paddingTop), right: px(cs.paddingRight), bottom: px(cs.paddingBottom), left: px(cs.paddingLeft) };
    if (padding.top || padding.right || padding.bottom || padding.left) style.padding = padding;
  }

  const corner = (value: string) => (value.trim().endsWith('%') ? Math.round((Number.parseFloat(value) / 100) * Math.min(w, h)) : px(value));
  const cornerRadius = {
    topLeft: corner(cs.borderTopLeftRadius),
    topRight: corner(cs.borderTopRightRadius),
    bottomRight: corner(cs.borderBottomRightRadius),
    bottomLeft: corner(cs.borderBottomLeftRadius),
  };
  // Pill shapes are drawn with huge radii; show them at the size they look.
  const half = Math.round(Math.min(w, h) / 2);
  for (const key of Object.keys(cornerRadius) as (keyof PartCornerRadii)[]) {
    if (half > 0 && cornerRadius[key] > half) cornerRadius[key] = half;
  }
  if (cornerRadius.topLeft || cornerRadius.topRight || cornerRadius.bottomRight || cornerRadius.bottomLeft) {
    style.cornerRadius = cornerRadius;
    style.cornerRadiusLinked = cornerRadius.topLeft === cornerRadius.topRight
      && cornerRadius.topLeft === cornerRadius.bottomRight && cornerRadius.topLeft === cornerRadius.bottomLeft;
  }

  const borderWidth = px(cs.borderTopWidth);
  if (borderWidth > 0 && cs.borderTopStyle !== 'none') {
    style.strokeWidth = borderWidth;
    style.strokeColor = cssColorToHex(cs.borderTopColor) ?? '#000000';
    style.strokeStyle = cs.borderTopStyle === 'dashed' || cs.borderTopStyle === 'dotted' ? cs.borderTopStyle : 'solid';
    style.strokeAlign = 'inside';
  }
  // (Outlines aren't read: on the phone they are the Studio's hover and selection marks.)

  const background = cssColorToHex(cs.backgroundColor);
  if (kind === 'icon') {
    style.iconColor = background ?? '#000000';
  } else if (kind !== 'image') {
    const gradient = cs.backgroundImage && cs.backgroundImage !== 'none' ? readGradient(cs.backgroundImage) : null;
    if (gradient) {
      style.fillType = 'color';
      style.fillGradient = gradient;
      style.fillColor = gradient.startColor;
    } else if (background) {
      style.fillType = 'color';
      style.fillColor = background;
    }
  }

  // Computed shadows read "<colour> <x> <y> <blur> <spread>, …"; the first real shadow is
  // shown (rings with no offset or blur are outside strokes).
  const shadow = (cs.boxShadow && cs.boxShadow !== 'none' ? cs.boxShadow.split(/,(?![^(]*\))/) : [])
    .map((part) => {
      const color = RGB.exec(part);
      const numbers = (color ? part.replace(color[0], '') : part).match(/-?[\d.]+px/g) ?? [];
      return { color: color ? cssColorToHex(color[0]) ?? '#00000033' : '#00000033', x: px(numbers[0] ?? '0'), y: px(numbers[1] ?? '0'), blur: px(numbers[2] ?? '0') };
    })
    .find((item) => item.x || item.y || item.blur);
  const backdrop = /blur\(([\d.]+)px\)/.exec(cs.backdropFilter || '');
  const blur = /blur\(([\d.]+)px\)/.exec(cs.filter || '');
  if (shadow) {
    style.effectType = 'shadow';
    style.shadowColor = shadow.color;
    style.shadowX = shadow.x;
    style.shadowY = shadow.y;
    style.shadowBlur = shadow.blur;
  } else if (backdrop) {
    style.effectType = 'glassmorphism';
    style.glassBlur = px(backdrop[1]);
  } else if (blur) {
    style.effectType = 'blur';
    style.layerBlur = px(blur[1]);
  }

  return { style, size: { w, h } };
}
