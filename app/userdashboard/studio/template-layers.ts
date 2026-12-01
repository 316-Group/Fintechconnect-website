/**
 * The layers of a template component, for the Studio's Navigator.
 *
 * Every node a template component draws is marked with `data-template-layer="<id>"`. The id
 * is the node's position in the component's tree: the root is `layer`, its children
 * `layer-0`, `layer-1`… and their children `layer-0-0`… Ids stay the same as long as the
 * template doesn't change, and a build keeps the template it was made from, so part edits
 * (moves, sizes, hidden layers, logic) saved under these ids keep pointing at the same node.
 * Text layers are picked by their text slot instead, like library components' text.
 *
 * No imports apart from types, so the builder's template previews can use it cheaply.
 */

import type { TemplateComponent, TemplateNode } from '../templates/template-types';

export const TEMPLATE_LAYER_ATTR = 'data-template-layer';
export const TEMPLATE_LAYER_ROOT = 'layer';

export const childLayerId = (parent: string, index: number) => `${parent}-${index}`;
export const isTemplateLayerId = (id: string | null | undefined): id is string => !!id && /^layer(-\d+)*$/.test(id);

export type TemplateLayerKind = TemplateNode['type'];

export type TemplateLayer = {
  /** The node's layer id (also its key in the tree). */
  layerId: string;
  /**
   * What selecting the layer picks in the Studio: the text slot for text, else the layer id.
   * Parts edits are saved under it.
   */
  elementId: string;
  kind: TemplateLayerKind;
  /** Display name; for text, the template's text (the Navigator shows the edited text). */
  name: string;
  /** Text only: the slot and its label from the template. */
  slot?: string;
  label?: string;
  /** Frames whose fill is editable in the Design tab. */
  colorSlot?: string;
  children: TemplateLayer[];
};

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const words = (text: string) => text.replace(/[-_]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\s+/g, ' ').trim();
const clip = (text: string, max = 28) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

/** `hugeicons:arrow-up-right-01` → "Arrow up right"; `simple-icons:uber` → "Uber". */
export function iconDisplayName(icon: string): string {
  const name = icon.slice(icon.lastIndexOf(':') + 1).replace(/-\d+$/, '');
  return capital(words(name)) || 'Icon';
}

function imageName(node: Extract<TemplateNode, { type: 'image' }>): string {
  if (node.alt?.trim()) return clip(node.alt.trim());
  if (node.src.startsWith('iconify:')) return iconDisplayName(node.src);
  return 'Image';
}

/**
 * Words that tell a frame apart from its neighbours: its first text (skipping text with
 * {{brand}}-style values, so the name doesn't depend on the project), else its first icon
 * or picture.
 */
function frameHint(node: TemplateNode): string | null {
  let icon: string | null = null;
  const walk = (current: TemplateNode | undefined): string | null => {
    if (!current) return null;
    if (current.type === 'text') {
      const text = current.text.replace(/\s+/g, ' ').trim();
      return text && !text.includes('{{') ? text : null;
    }
    if (current.type === 'icon') icon ??= iconDisplayName(current.icon);
    if (current.type === 'image') icon ??= imageName(current);
    if (current.type !== 'frame') return null;
    for (const child of current.children ?? []) {
      const found = walk(child);
      if (found) return found;
    }
    return null;
  };
  const text = walk(node);
  return text ? clip(text) : icon;
}

/** A frame's name: its own, its colour's, else what it is and what it holds ("Row · See All"). */
function frameName(node: Extract<TemplateNode, { type: 'frame' }>): string {
  if (node.name?.trim()) return capital(words(node.name));
  if (node.colorSlot && node.colorLabel) return capital(node.colorLabel);
  const children = node.children ?? [];
  if (children.length === 0) return node.style?.radius === 'full' ? 'Ellipse' : 'Rectangle';
  const base = children.length === 1 ? 'Frame' : node.style?.dir === 'row' ? 'Row' : 'Column';
  // A row or column of frames (buttons, list items…) is named after its first two items, so
  // it reads differently from the first item itself.
  if (children.length > 1 && children.every((child) => child.type === 'frame')) {
    const items = [...new Set(children.slice(0, 2).map(frameHint).filter((hint): hint is string => !!hint))];
    if (items.length) return `${base} · ${items.join(', ')}${children.length > 2 ? '…' : ''}`;
  }
  const hint = frameHint(node);
  return hint ? `${base} · ${hint}` : base;
}

function layerOf(node: TemplateNode, layerId: string): TemplateLayer {
  switch (node.type) {
    case 'frame':
      return {
        layerId,
        elementId: layerId,
        kind: 'frame',
        name: frameName(node),
        colorSlot: node.colorSlot,
        children: (node.children ?? []).map((child, index) => layerOf(child, childLayerId(layerId, index))),
      };
    case 'text':
      return {
        layerId,
        elementId: node.slot,
        kind: 'text',
        name: node.text,
        slot: node.slot,
        label: node.label,
        children: [],
      };
    case 'icon':
      return { layerId, elementId: layerId, kind: 'icon', name: iconDisplayName(node.icon), children: [] };
    case 'image':
      return { layerId, elementId: layerId, kind: 'image', name: imageName(node), children: [] };
    default:
      return {
        layerId,
        elementId: layerId,
        kind: 'toggle',
        name: node.bind === 'freeze' ? 'Freeze toggle' : 'Toggle',
        children: [],
      };
  }
}

const trees = new WeakMap<TemplateComponent, TemplateLayer>();

/** The component's layers tree; the root stands for the component itself. */
export function templateLayerTree(component: TemplateComponent): TemplateLayer {
  let tree = trees.get(component);
  if (!tree) {
    tree = layerOf(component.root, TEMPLATE_LAYER_ROOT);
    trees.set(component, tree);
  }
  return tree;
}

/** Counts the layers under the root (the root itself is the component). */
export function countLayers(layer: TemplateLayer): number {
  return layer.children.reduce((total, child) => total + 1 + countLayers(child), 0);
}

/** The layers from the root down to the one picked by `elementId` (layer id or text slot), or null. */
export function layerPath(root: TemplateLayer, elementId: string): TemplateLayer[] | null {
  if (root.elementId === elementId) return [root];
  for (const child of root.children) {
    const path = layerPath(child, elementId);
    if (path) return [root, ...path];
  }
  return null;
}
