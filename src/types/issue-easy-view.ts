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

export interface EasyViewSlide {
  step: number;
  tag: string;
  headline: string;
  points: string[];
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
