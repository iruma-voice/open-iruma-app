import fs from 'fs';
import path from 'path';
import { MetadataRoute } from 'next';
import { isArchiveIssue } from '../lib/metadata';

interface ContentItem {
  id: string;
  title?: string;
  date?: string;
  updated?: string;
  status?: string;
}

interface ReportCardsData {
  members?: Array<{ id: string }>;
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

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://open-iruma-app.vercel.app';
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${baseUrl}/overview`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/overview/visual`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/issues`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/budget`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/budget/guide`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/budget/trends`, lastModified: now, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${baseUrl}/report-cards`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/news`, lastModified: now, changeFrequency: 'weekly', priority: 0.75 },
    { url: `${baseUrl}/proposals`, lastModified: now, changeFrequency: 'weekly', priority: 0.75 },
    { url: `${baseUrl}/sawakai`, lastModified: now, changeFrequency: 'weekly', priority: 0.75 },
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

  // 2. 予算・決算記事（公開分のみ）
  const budgets = readJsonSafe<ContentItem[]>('budget_data.json', []);
  const budgetRoutes: MetadataRoute.Sitemap = budgets
    .filter((item) => item.id && item.status === 'published')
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
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.75,
    }));

  return [
    ...staticRoutes,
    ...issueRoutes,
    ...budgetRoutes,
    ...newsRoutes,
    ...memberRoutes,
  ];
}
