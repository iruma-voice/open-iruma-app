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

export type SlideMotionType =
  | 'map_stamps'
  | 'timeline_shrink'
  | 'doc_highlight'
  | 'quota_drop'
  | 'donut_43'
  | 'cost_bars'
  | 'water_hike'
  | 'water_causes'
  | 'water_efforts'
  | 'water_negotiation'
  | 'water_future';

export interface SlideHighlightRect {
  topPct: number;
  leftPct: number;
  widthPct: number;
  heightPct: number;
}

export interface EasyViewSlideVisual {
  image: string;
  alt: string;
  motionType?: SlideMotionType;
  badgeText?: string;
  highlightRects?: SlideHighlightRect[];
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
