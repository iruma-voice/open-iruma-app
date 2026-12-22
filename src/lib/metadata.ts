/**
 * アーカイブ・情報収集用ページかどうかを判定する。
 * status が published 以外、またはタイトルにアーカイブ系語句を含む場合は true を返す。
 */
export function isArchiveIssue(issue: { status?: string; title?: string }): boolean {
  if (issue.status && issue.status !== 'published') {
    return true;
  }
  const title = issue.title || '';
  return /(情報収集|情報ページ|事前調査資料|アーカイブ)/.test(title);
}

/**
 * 予算・決算のアーカイブ・情報収集用ページかどうかを判定する。
 * status が published 以外、タイトルにアーカイブ系語句を含む、または情報収集タグを持つ場合は true を返す。
 */
export function isArchiveBudget(budget: { status?: string; title?: string; tags?: string[] }): boolean {
  if (budget.status && budget.status !== 'published') {
    return true;
  }
  const title = budget.title || '';
  if (/(情報収集|情報ページ|事前調査資料|アーカイブ)/.test(title)) {
    return true;
  }
  return (budget.tags || []).some((t) => t.includes('情報収集'));
}

/**
 * Markdown や埋め込み HTML タグを除去し、検索スニペット用のプレーンテキストへ整形する。
 */
function cleanMarkdownText(raw: string): string {
  return raw
    // HTML タグを除去
    .replace(/<[^>]+>/g, '')
    // Markdown 画像を除去
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    // Markdown リンク [表示テキスト](URL) を表示テキストのみ残す
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    // 箇条書き記号・番号付きリスト先頭を整理
    .replace(/^\s*(?:[-*+]\s+|\d+\.\s+)/gm, '')
    // 強調・見出し・引用・コード記号を除去
    .replace(/(\*\*|__|~~|`)/g, '')
    .replace(/[*#>]/g, '')
    // カギ括弧の先頭・末尾装飾を軽く整形
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * 指定文字数で丸め、超過時は末尾に「...」を付与する。
 */
function truncateDescription(text: string, maxLength = 130): string {
  const cleaned = text.trim();
  if (!cleaned) return '';
  return cleaned.length > maxLength ? `${cleaned.slice(0, maxLength - 3)}...` : cleaned;
}

/**
 * 指定見出しセクション（次の見出しまたは水平線まで）の本文を抽出する。
 */
function extractSectionBody(content: string, headingPattern: RegExp): string {
  const lines = content.split(/\r?\n/);
  let capturing = false;
  const collected: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!capturing) {
      if (headingPattern.test(trimmed)) {
        capturing = true;
      }
      continue;
    }

    // 次の見出しまたは水平線に到達したら終了
    if (/^#{1,6}\s/.test(trimmed) || /^---+$/.test(trimmed)) {
      break;
    }
    if (trimmed) {
      collected.push(trimmed);
    }
  }

  return collected.join(' ');
}

const DEFAULT_DESCRIPTION = '入間市議会の議論を、市民の手に。3分要約 × 議論の変遷 × 生の議事録';

export function extractDescription(
  content: string | undefined,
  explicitDescription?: string
): string {
  // 1. フロントマター等で明示指定された seo_description を最優先
  if (explicitDescription && explicitDescription.trim()) {
    const cleanedExplicit = cleanMarkdownText(explicitDescription);
    if (cleanedExplicit) {
      return truncateDescription(cleanedExplicit);
    }
  }

  if (!content) return DEFAULT_DESCRIPTION;

  // 2. 「あなたへの影響」セクションを抽出（カギ括弧有無・改行有無を問わず対応）
  const impactSection = extractSectionBody(content, /^###\s*(?:▶\s*)?あなたへの影響/);
  if (impactSection) {
    const cleanedImpact = cleanMarkdownText(impactSection).replace(/^「|」$/g, '').trim();
    if (cleanedImpact) {
      return truncateDescription(cleanedImpact);
    }
  }

  // 3. 「3行要約」セクションを抽出
  const summarySection = extractSectionBody(
    content,
    /^###\s*(?:📌\s*)?(?:すぐに理解できる3行要約|3行でわかる要約)/
  );
  if (summarySection) {
    const cleanedSummary = cleanMarkdownText(summarySection);
    if (cleanedSummary) {
      return truncateDescription(cleanedSummary);
    }
  }

  // 4. フォールバック：アーカイブリンク・更新情報・メタ注記・見出し・引用を除外した本文段落を連結
  const fallbackLines: string[] = [];
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (/^#{1,6}\s/.test(trimmed)) continue;
    if (/^---+$/.test(trimmed)) continue;
    if (trimmed.startsWith('|')) continue;
    if (trimmed.startsWith('>')) continue;
    if (trimmed.includes('📂') || trimmed.includes('🔄')) continue;
    if (/^(?:本記事は、|調査データの出典)/.test(trimmed)) continue;

    const cleaned = cleanMarkdownText(trimmed);
    if (cleaned) {
      fallbackLines.push(cleaned);
    }
    if (fallbackLines.join(' ').length >= 160) {
      break;
    }
  }

  const fallbackText = cleanMarkdownText(fallbackLines.join(' '));
  return truncateDescription(fallbackText) || DEFAULT_DESCRIPTION;
}

export function getCategoryFromTags(tags: string[] | undefined): string {
  if (!tags || tags.length === 0) return '市政課題';
  
  const issueTag = tags.find(t => t.startsWith('issue/'));
  if (issueTag) {
    return issueTag.replace('issue/', '');
  }
  
  return tags[0];
}
