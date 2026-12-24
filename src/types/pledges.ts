// 市長公約検証セクション（/pledges）共通の型定義

export type PledgeTerm = 'term1' | 'term2';

export type CarryoverStatus =
  | 'completed_in_term1'
  | 'modified'
  | 'dropped'
  | 'carried_over';

export type ReportGroup = 'cross' | 'handover' | 'term1' | 'term2';

export interface LifeThemeDef {
  id: string;
  label: string;
  description: string;
}

export interface ScoreCategoryItem {
  id: string;
  label: string;
  itemCount: number;
  rawEarned: number;
  rawMax: number;
  rawRatePercent: number;
  weightedMax: number;
  weightedEarned: number;
  perItemWeight: number;
  weightRatio: number;
}

export interface StructuralFactItem {
  id: string;
  label: string;
  value: string;
  detail: string;
}

export interface CoreQuestionItem {
  id: string;
  number: string;
  question: string;
  summary: string;
  reportSlug: string;
  ctaLabel: string;
}

export interface RealityContrastItem {
  id: string;
  theme: string;
  pledgeSide: string;
  citizenSide: string;
  relatedPledgeId: string;
}

export interface ScoreBreakdown {
  asOf: string;
  totalPublished: number;
  totalExact: number;
  totalCoverRounded: number;
  categories: ScoreCategoryItem[];
  structuralFacts: StructuralFactItem[];
  sourceReportSlug: string;
}

export interface PledgeLinkedDoc {
  title: string;
  id: string | null;
  url: string | null;
}

export interface PledgeDisclosureRef {
  title: string;
}

export interface PledgeItem {
  pledge_id: string;
  term: PledgeTerm;
  category: string;
  title: string;
  original_text: string;
  original_2020_diff: string | null;
  city_status: string;
  city_self_eval: string | null;
  city_evidence: string;
  output_vs_outcome_note: string;
  term2_carryover_status: CarryoverStatus | null;
  term2_related_ids: string[];
  continued_from_term1_ids: string[];
  verification_status: string;
  analysis_slugs: string[];
  related_issues: PledgeLinkedDoc[];
  related_budget_docs: PledgeLinkedDoc[];
  related_disclosures: PledgeDisclosureRef[];
  lifeThemes: string[];
  asOf: string;
  officialSourceUrl: string;
}

export interface PledgeReport {
  slug: string;
  order: number;
  group: ReportGroup;
  groupLabel: string;
  title: string;
  updated: string;
  summary: string;
  relatedPledgeIds: string[];
  content: string;
}

export interface PledgesData {
  generatedAt: string;
  officialSourceUrl: string;
  officialSourceLabel: string;
  counts: {
    total: number;
    term1: number;
    term2: number;
    reports: number;
  };
  lifeThemes: LifeThemeDef[];
  coreQuestions: CoreQuestionItem[];
  realityContrast: RealityContrastItem[];
  scoreBreakdown: ScoreBreakdown;
  pledges: PledgeItem[];
  reports: PledgeReport[];
}
