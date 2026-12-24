import type { DocItem } from '../components/DocumentViewerKit';

export interface EasyViewTldr {
  what: string;
  why: string;
  next: string;
}

export interface EasyViewVideo {
  type: 'local' | 'youtube';
  videoId: string;
  src: string;
  poster: string;
  title: string;
  durationLabel: string;
  note?: string;
}

export interface EasyViewKeyNumber {
  label: string;
  value: string;
  note: string;
  tone?: 'rose' | 'amber' | 'slate' | 'emerald';
}

export type SlideStageStyle = 'illustration' | 'document';
export type SlideBadgeTone = 'rose' | 'amber' | 'navy' | 'emerald' | 'slate';

export type SlideMotionType =
  | 'bottom_stamps'
  | 'shrink_bar'
  | 'doc_highlight'
  | 'callout_overlay'
  | 'metric_donut'
  | 'compare_bars';

export interface SlideHighlightRect {
  topPct: number;
  leftPct: number;
  widthPct: number;
  heightPct: number;
  badge?: string;
  bordered?: boolean;
}

export interface SlideBadgeItem {
  text: string;
  style?: 'pill' | 'outline' | 'stamp';
  tone?: SlideBadgeTone;
}

export type SlideMotion =
  | {
      type: 'bottom_stamps';
      badges: Array<{ text: string; tone?: SlideBadgeTone }>;
      caption?: string;
    }
  | {
      type: 'shrink_bar';
      topBadge?: SlideBadgeItem;
      topRow?: { left: string; right: string; rightTone?: SlideBadgeTone };
      barLabelLeft: string;
      barLabelRight: string;
      barRightTone?: SlideBadgeTone;
      fromPct: number;
      toPct: number;
      barTone?: 'rose' | 'emerald' | 'navy' | 'amber';
      trackTone?: 'emerald' | 'slate';
    }
  | {
      type: 'doc_highlight';
      aspectRatio?: string;
      caption?: string;
      bottomCallout?: string;
      highlightRects: SlideHighlightRect[];
    }
  | {
      type: 'callout_overlay';
      topBadges?: SlideBadgeItem[];
      bottomBar?: {
        style?: 'split' | 'note' | 'pill';
        left?: string;
        right?: string;
        rightTone?: SlideBadgeTone;
        text?: string;
        tone?: SlideBadgeTone;
      };
    }
  | {
      type: 'metric_donut';
      percent: number;
      valueText: string;
      label: string;
      tone?: 'rose' | 'emerald' | 'navy' | 'amber';
      bottomPill?: { text: string; tone?: SlideBadgeTone };
    }
  | {
      type: 'compare_bars';
      bars: Array<{
        label: string;
        valueText: string;
        widthPct: number;
        tone?: 'navy' | 'emerald' | 'rose' | 'amber';
      }>;
    };

export interface EasyViewSlideVisual {
  image: string;
  alt: string;
  stageStyle?: SlideStageStyle;
  motion?: SlideMotion;
}

export interface EasyViewSlide {
  step: number;
  tag: string;
  headline: string;
  summary?: string;
  points: string[];
  visual?: EasyViewSlideVisual;
  doc?: DocItem;
  sourceLabel: string;
}

export interface EasyViewImpactOption {
  id: string;
  label: string;
  badge?: string;
  summary: string;
  detail: string;
  sourceLabel: string;
}

export interface EasyViewImpactSelector {
  title: string;
  description?: string;
  options: EasyViewImpactOption[];
}

export interface EasyViewStances {
  adminLabel: string;
  adminPoints: string[];
  criticLabel: string;
  criticPoints: string[];
}

export interface EasyViewFaq {
  q: string;
  a: string;
  source: string;
}

export interface EasyViewPrimaryDocsCta {
  label: string;
  url: string;
  note: string;
}

export interface EasyViewData {
  articleId: string;
  sourceUpdated: string;
  readingTimeMin: number;
  tldr: EasyViewTldr;
  video?: EasyViewVideo;
  keyNumbers: EasyViewKeyNumber[];
  slides: EasyViewSlide[];
  impactSelector?: EasyViewImpactSelector;
  stances: EasyViewStances;
  faqs: EasyViewFaq[];
  primaryDocsCta?: EasyViewPrimaryDocsCta;
}
