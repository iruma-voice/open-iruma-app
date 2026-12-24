import fs from 'fs';
import path from 'path';
import { MetadataRoute } from 'next';
import { isArchiveBudget, isArchiveIssue } from '../lib/metadata';

interface ContentItem {
  id: string;
  title?: string;
  date?: string;
  updated?: string;
  status?: string;
  tags?: string[];
}

interface ReportCardsData {
  members?: Array<{ id: string }>;
}

interface PledgesSitemapData {
  pledges?: Array<{ pledge_id: string }>;
  reports?: Array<{ slug: string; updated?: string }>;
}

/**
 * 日付文字列を安全に Date へ変換する。無効または空の場合は現在日時を返す。
 */
function parseValidDate(value?: string): Date {
  if (!value) return new Date();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

/**
 * src/data 配下の JSON ファイルを安全に読み込む。
 */
function readJsonSafe<T>(fileName: string, fallback: T): T {
  const filePath = path.join(process.cwd(), 'src/data', fileName);
  if (!fs.existsSync(filePath)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
  } catch {
    return fallback;
  }
}

// ビルド時刻（new Date()）を使うと未更新ページまで毎回更新通知されるため明示定数で管理する
const STATIC_LAST_MODIFIED = new Date('2026-12-22');
const REPORT_CARDS_LAST_MODIFIED = new Date('2026-12-07');

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://open-iruma-app.vercel.app';

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'daily', priority: 1 },
    { url: `${baseUrl}/overview`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/overview/visual`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${baseUrl}/about`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/budget`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/budget/guide`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/budget/trends`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${baseUrl}/report-cards`, lastModified: REPORT_CARDS_LAST_MODIFIED, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/pledges`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/pledges/database`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${baseUrl}/news`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'weekly', priority: 0.75 },
    { url: `${baseUrl}/proposals`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'weekly', priority: 0.75 },
    { url: `${baseUrl}/sawakai`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'weekly', priority: 0.75 },
  ];

  // 1. 地域課題本編（アーカイブ・未公開を除外）
  const issues = readJsonSafe<ContentItem[]>('issues_data.json', []);
  const issueRoutes: MetadataRoute.Sitemap = issues
    .filter((item) => item.id && !isArchiveIssue(item))
    .map((item) => ({
      url: `${baseUrl}/issues/${item.id}`,
      lastModified: parseValidDate(item.updated || item.date),
      changeFrequency: 'weekly',
      priority: 0.85,
    }));

  // 2. 予算・決算記事（公開分かつ情報収集アーカイブ以外のみ）
  const budgets = readJsonSafe<ContentItem[]>('budget_data.json', []);
  const budgetRoutes: MetadataRoute.Sitemap = budgets
    .filter((item) => item.id && !isArchiveBudget(item))
    .map((item) => ({
      url: `${baseUrl}/budget/${item.id}`,
      lastModified: parseValidDate(item.updated || item.date),
      changeFrequency: 'monthly',
      priority: 0.7,
    }));

  // 3. お知らせ記事（公開分のみ）
  const newsList = readJsonSafe<ContentItem[]>('news_data.json', []);
  const newsRoutes: MetadataRoute.Sitemap = newsList
    .filter((item) => item.id && item.status === 'published')
    .map((item) => ({
      url: `${baseUrl}/news/${item.id}`,
      lastModified: parseValidDate(item.date),
      changeFrequency: 'monthly',
      priority: 0.6,
    }));

  // 4. 議員通信簿（全議員個別ページ）
  const reportCards = readJsonSafe<ReportCardsData>('report-cards.json', {});
  const memberRoutes: MetadataRoute.Sitemap = (reportCards.members || [])
    .filter((member) => Boolean(member.id))
    .map((member) => ({
      url: `${baseUrl}/report-cards/${member.id}`,
      lastModified: REPORT_CARDS_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.75,
    }));

  // 5. 市長公約検証（全87項目・全14レポート）
  const pledgesData = readJsonSafe<PledgesSitemapData>('pledges_data.json', {});
  const pledgeRoutes: MetadataRoute.Sitemap = (pledgesData.pledges || [])
    .filter((item) => Boolean(item.pledge_id))
    .map((item) => ({
      url: `${baseUrl}/pledges/${item.pledge_id}`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.75,
    }));
  const pledgeReportRoutes: MetadataRoute.Sitemap = (pledgesData.reports || [])
    .filter((report) => Boolean(report.slug))
    .map((report) => ({
      url: `${baseUrl}/pledges/reports/${report.slug}`,
      lastModified: parseValidDate(report.updated || '2026-12-24'),
      changeFrequency: 'monthly',
      priority: 0.8,
    }));

  return [
    ...staticRoutes,
    ...issueRoutes,
    ...budgetRoutes,
    ...newsRoutes,
    ...memberRoutes,
    ...pledgeRoutes,
    ...pledgeReportRoutes,
  ];
}
