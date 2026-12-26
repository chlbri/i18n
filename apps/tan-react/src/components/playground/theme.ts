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
