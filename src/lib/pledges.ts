import fs from 'fs';
import path from 'path';
import type { PledgeItem, PledgeReport, PledgesData } from '../types/pledges';

const PLEDGES_DATA_PATH = path.join(process.cwd(), 'src/data/pledges_data.json');

/**
 * 同期済みの市長公約検証データを読み込む。
 * ファイル未存在または不正 JSON の場合は null を返す。
 */
export function getPledgesData(): PledgesData | null {
  if (!fs.existsSync(PLEDGES_DATA_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(PLEDGES_DATA_PATH, 'utf8')) as PledgesData;
  } catch {
    return null;
  }
}

/**
 * pledge_id から個別公約レコードを取得する。
 */
export function getPledgeById(id: string): PledgeItem | null {
  const data = getPledgesData();
  if (!data) return null;
  return data.pledges.find((item) => item.pledge_id === id) ?? null;
}

/**
 * slug から検証レポート（横断分析・引き継ぎマップ・章別・柱別）を取得する。
 */
export function getReportBySlug(slug: string): PledgeReport | null {
  const data = getPledgesData();
  if (!data) return null;
  return data.reports.find((report) => report.slug === slug) ?? null;
}

/**
 * 地域課題記事 ID（/issues/[id]）に紐づく公約一覧を逆引きする。
 */
export function getPledgesByIssueId(issueId: string): PledgeItem[] {
  const data = getPledgesData();
  if (!data || !issueId) return [];
  return data.pledges.filter((item) =>
    item.related_issues.some((doc) => doc.id === issueId)
  );
}
