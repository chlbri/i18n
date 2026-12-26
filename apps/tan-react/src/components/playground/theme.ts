import {
  Calendar,
  Hash,
  List,
  MessageSquare,
  SlidersHorizontal,
  Tag,
  type LucideIcon,
} from 'lucide-react';

import type { ParamKind } from './types';

export const PART_UNDERLINE_COLOR_COUNT = 64;
export const HEIGHT_CLASS = 'h-104 xl:h-120 2xl:h-140 3xl:h-162';

const HUE_STEP_COPRIME = 23; // gcd(23, 64) === 1 → ~129.4° hue jump between adjacent parts
const LIGHTNESS_TIERS = [68, 76, 62, 72] as const;
const SATURATION_TIERS = [88, 78, 92, 82] as const;

function hslToHex(hue: number, sat: number, light: number): string {
  const s = sat / 100;
  const l = light / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = l - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;

  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  const toHex = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, '0');

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * 64 distinct, high-contrast underline colors for dark Monokai surfaces.
 * Uses a coprime hue stride (23/64 ≈ 129.4°) plus alternating saturation/lightness
 * tiers so every consecutive part (including wrap-around 63 → 0) is strictly distinct.
 */
export const PART_UNDERLINE_COLORS: readonly string[] = Array.from(
  { length: PART_UNDERLINE_COLOR_COUNT },
  (_, idx) => {
    const slot = (idx * HUE_STEP_COPRIME) % PART_UNDERLINE_COLOR_COUNT;
    const hue = (slot * 360) / PART_UNDERLINE_COLOR_COUNT;
    const sat = SATURATION_TIERS[idx % SATURATION_TIERS.length];
    const light = LIGHTNESS_TIERS[idx % LIGHTNESS_TIERS.length];
    return hslToHex(hue, sat, light);
  },
);

export function getPartUnderlineColor(index: number): string {
  const normalized =
    ((index % PART_UNDERLINE_COLOR_COUNT) + PART_UNDERLINE_COLOR_COUNT) %
    PART_UNDERLINE_COLOR_COUNT;
  return PART_UNDERLINE_COLORS[normalized];
}

export interface PartAccent {
  tag: string;
  selectedSurface: string;
  hoverSurface: string;
  underline: string;
  cutLine: string;
}

export const PART_ACCENTS: readonly PartAccent[] = [
  {
    tag: 'text-mono-strawberry-light bg-mono-strawberry/15 border-mono-strawberry-light/40',
    selectedSurface: 'bg-mono-strawberry/12 ring-1 ring-mono-strawberry-light/50',
    hoverSurface: 'hover:bg-mono-strawberry/8',
    underline: 'decoration-mono-strawberry-light/60',
    cutLine: 'bg-mono-strawberry-light',
  },
  {
    tag: 'text-mono-green bg-mono-green/12 border-mono-green/40',
    selectedSurface: 'bg-mono-green/10 ring-1 ring-mono-green/50',
    hoverSurface: 'hover:bg-mono-green/8',
    underline: 'decoration-mono-green/60',
    cutLine: 'bg-mono-green',
  },
  {
    tag: 'text-mono-cyan bg-mono-cyan/12 border-mono-cyan/40',
    selectedSurface: 'bg-mono-cyan/10 ring-1 ring-mono-cyan/50',
    hoverSurface: 'hover:bg-mono-cyan/8',
    underline: 'decoration-mono-cyan/60',
    cutLine: 'bg-mono-cyan',
  },
  {
    tag: 'text-mono-yellow bg-mono-yellow/12 border-mono-yellow/40',
    selectedSurface: 'bg-mono-yellow/10 ring-1 ring-mono-yellow/50',
    hoverSurface: 'hover:bg-mono-yellow/8',
    underline: 'decoration-mono-yellow/60',
    cutLine: 'bg-mono-yellow',
  },
  {
    tag: 'text-mono-purple bg-mono-purple/12 border-mono-purple/40',
    selectedSurface: 'bg-mono-purple/10 ring-1 ring-mono-purple/50',
    hoverSurface: 'hover:bg-mono-purple/8',
    underline: 'decoration-mono-purple/60',
    cutLine: 'bg-mono-purple',
  },
  {
    tag: 'text-mono-orange-light bg-mono-orange/12 border-mono-orange-light/40',
    selectedSurface: 'bg-mono-orange/10 ring-1 ring-mono-orange-light/50',
    hoverSurface: 'hover:bg-mono-orange/8',
    underline: 'decoration-mono-orange-light/60',
    cutLine: 'bg-mono-orange-light',
  },
];

export interface KindStyle {
  icon: LucideIcon;
  pill: string;
  pillActive: string;
  inlineToken: string;
  slotBar: string;
  wordHover: string;
}

export const KIND_STYLES: Record<ParamKind, KindStyle> = {
  plain: {
    icon: MessageSquare,
    pill: 'border-mono-strawberry-light/40 bg-mono-strawberry/10 text-mono-strawberry-light hover:border-mono-strawberry-light hover:bg-mono-strawberry/18',
    pillActive: 'border-mono-strawberry-light bg-mono-strawberry/25 text-mono-fg',
    inlineToken:
      'border-mono-strawberry-light/50 bg-mono-strawberry/15 text-mono-strawberry-light',
    slotBar: 'bg-mono-strawberry-light',
    wordHover:
      'hover:bg-mono-strawberry/22 hover:text-mono-strawberry-soft hover:ring-1 hover:ring-mono-strawberry-light/60',
  },
  number: {
    icon: SlidersHorizontal,
    pill: 'border-mono-cyan/40 bg-mono-cyan/10 text-mono-cyan hover:border-mono-cyan hover:bg-mono-cyan/18',
    pillActive: 'border-mono-cyan bg-mono-cyan/25 text-mono-fg',
    inlineToken: 'border-mono-cyan/50 bg-mono-cyan/15 text-mono-cyan',
    slotBar: 'bg-mono-cyan',
    wordHover:
      'hover:bg-mono-cyan/22 hover:text-mono-cyan hover:ring-1 hover:ring-mono-cyan/60',
  },
  plural: {
    icon: Hash,
    pill: 'border-mono-green/40 bg-mono-green/10 text-mono-green hover:border-mono-green hover:bg-mono-green/18',
    pillActive: 'border-mono-green bg-mono-green/25 text-mono-fg',
    inlineToken: 'border-mono-green/50 bg-mono-green/15 text-mono-green',
    slotBar: 'bg-mono-green',
    wordHover:
      'hover:bg-mono-green/22 hover:text-mono-green hover:ring-1 hover:ring-mono-green/60',
  },
  date: {
    icon: Calendar,
    pill: 'border-mono-yellow/40 bg-mono-yellow/10 text-mono-yellow hover:border-mono-yellow hover:bg-mono-yellow/18',
    pillActive: 'border-mono-yellow bg-mono-yellow/25 text-mono-fg',
    inlineToken: 'border-mono-yellow/50 bg-mono-yellow/15 text-mono-yellow',
    slotBar: 'bg-mono-yellow',
    wordHover:
      'hover:bg-mono-yellow/22 hover:text-mono-yellow hover:ring-1 hover:ring-mono-yellow/60',
  },
  list: {
    icon: List,
    pill: 'border-mono-orange-light/40 bg-mono-orange/10 text-mono-orange-light hover:border-mono-orange-light hover:bg-mono-orange/18',
    pillActive: 'border-mono-orange-light bg-mono-orange/25 text-mono-fg',
    inlineToken:
      'border-mono-orange-light/50 bg-mono-orange/15 text-mono-orange-light',
    slotBar: 'bg-mono-orange-light',
    wordHover:
      'hover:bg-mono-orange/22 hover:text-mono-orange-light hover:ring-1 hover:ring-mono-orange-light/60',
  },
  enum: {
    icon: Tag,
    pill: 'border-mono-purple/40 bg-mono-purple/10 text-mono-purple hover:border-mono-purple hover:bg-mono-purple/18',
    pillActive: 'border-mono-purple bg-mono-purple/25 text-mono-fg',
    inlineToken: 'border-mono-purple/50 bg-mono-purple/15 text-mono-purple',
    slotBar: 'bg-mono-purple',
    wordHover:
      'hover:bg-mono-purple/22 hover:text-mono-purple hover:ring-1 hover:ring-mono-purple/60',
  },
};
