import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// パス定義
const ROOT_DIR = path.resolve(__dirname, '../../');
const PLEDGE_ROOT = path.join(ROOT_DIR, 'content/09_市長公約検証_Mayor_Pledges');
const MASTER_PATH = path.join(PLEDGE_ROOT, '02_公約台帳_Registry/pledges_master.json');
const ANALYSES_DIR = path.join(PLEDGE_ROOT, '03_個別検証_Analyses');
const HANDOVER_MAP_PATH = path.join(PLEDGE_ROOT, '02_公約台帳_Registry/03_1期目から2期目への引き継ぎマップ.md');

const MOBILE_DIR = path.join(ROOT_DIR, 'mobile');
const ISSUES_JSON_PATH = path.join(MOBILE_DIR, 'src/data/issues_data.json');
const BUDGET_JSON_PATH = path.join(MOBILE_DIR, 'src/data/budget_data.json');
const OUTPUT_JSON_PATH = path.join(MOBILE_DIR, 'src/data/pledges_data.json');

const OFFICIAL_PLEDGE_URL = 'https://www.city.iruma.saitama.jp/gyosei_joho/mayor/koyaku/5529.html';

// 暮らしのテーマ定義（中立な案内軸）
const LIFE_THEMES = [
  {
    id: 'childcare_education',
    label: '子育て・教育',
    description: '保育・公園・学校・ヤングケアラー・給食費・学びの環境',
  },
  {
    id: 'tax_finance',
    label: '税金・料金・財政',
    description: '財政再建・受益者負担・行革・行政評価・ふるさと納税',
  },
  {
    id: 'facilities_urban',
    label: '公共施設・駅整備',
    description: '新庁舎・留保地・駅北口・公園P-PFI・公共施設マネジメント',
  },
  {
    id: 'safety_health',
    label: '防災・医療・暮らし',
    description: '感染症・危機管理・医療・空き家・障がい・防犯・自転車',
  },
  {
    id: 'industry_dx_pr',
    label: '産業・観光・DX・対話',
    description: 'DX・外部人材・新産業団地・観光PR・SDGs・GX・現場訪問',
  },
];

// この検証で問いかける3つの疑問（出発点の問い・中立事実ベース）
const CORE_QUESTIONS = [
  {
    id: 'score_structure',
    number: 'Q1',
    question: '市の自己評価「87.1点」はどう作られたのか？',
    summary:
      '条例9本の二重計上（満点中22.0点分）、訪問件数で測る行動宣言の2.5倍の重み、同じ「条例未制定」でも5点・4点・2点に分かれる基準の差を公式資料から分解しました。',
    reportSlug: 'cross-01',
    ctaLabel: '87.1点の分解を読む',
  },
  {
    id: 'life_tradeoff',
    number: 'Q2',
    question: '公約の「完了・推進」と、暮らしの負担増・縮小は同時に起きていないか？',
    summary:
      '新庁舎129.16億円や大型開発・広報が進む一方、上下水道+35%/+33%・地区体育館有料化・4分館廃止・待機児童76人など、日常の暮らしに直結する変化が同時進行しています。',
    reportSlug: 'cross-02',
    ctaLabel: '暮らしとの対比を読む',
  },
  {
    id: 'term2_accountability',
    number: 'Q3',
    question: '2期目は72→15項目・点数評価全廃—残りの公約は誰がどう検証するのか？',
    summary:
      '1期目未完了20件の75%（15件）が個別公約から外れ「総合計画で継続」へ一括吸収されました。2期目の公式進捗PDFも取組の箇条書きのみです。',
    reportSlug: 'handover-map',
    ctaLabel: '引き継ぎマップを見る',
  },
];

// 同時進行している現実（公約上の大型事業・広報 vs 暮らしの負担・縮小）
const REALITY_CONTRAST = [
  {
    id: 'hall_vs_fees',
    theme: '庁舎・インフラ vs 料金・手数料',
    pledgeSide: '新庁舎公表総事業費 129.16億円（契約85.7億円から増額・上限なしスライド条項）',
    citizenSide: '水道 +35%・下水道 +33%・国保税約3.5億円増収見込・窓口手数料 1.5倍（200→300円）',
    relatedPledgeId: 'T2-P1-02',
  },
  {
    id: 'parks_vs_local',
    theme: '公園・駅前大型整備 vs 身近な施設・駐輪場',
    pledgeSide: '狭山台近隣公園に市負担上限 4.88億円・駅北口 R7特別会計歳出 14.37億円',
    citizenSide: '全地区体育館の有料化・地区センター4分館のR10末原則廃止・北口市営駐輪場は設置計画なし',
    relatedPledgeId: 'T2-P1-04',
  },
  {
    id: 'pr_vs_support',
    theme: '理念広報・PR vs 子育て・生活支援',
    pledgeSide: 'パーパス策定委託 495万円（随意契約・経緯一部不開示）・シティプロモーション費 639万円',
    citizenSide: '補助金削減の73.5%が三世代同居支援の凍結・待機児童 76人（保留161人・R7.11時点）',
    relatedPledgeId: 'T1-S6-01',
  },
  {
    id: 'lunch_promise',
    theme: '教育公約の新設 vs 給食費の継続性',
    pledgeSide: '2期目に「学校給食費トリガー条項」を新設（1食33円軽減・3か月限定補助等）',
    citizenSide: '自動発動する数値基準は未確認・いずれも国の臨時交付金依存でR9.2以降は全額保護者負担見込',
    relatedPledgeId: 'T2-P3-04',
  },
];

// 1期目自己評価 87.1 点の構造分解（CROSS-01 確定値・独自採点なし）
const SCORE_BREAKDOWN = {
  asOf: '令和6年6月3日公表（入間市公式「自己評価」PDF）',
  totalPublished: 87.1,
  totalExact: 87.1111,
  totalCoverRounded: 87,
  categories: [
    {
      id: 'policy',
      label: '政策宣言（第1〜6章）',
      itemCount: 60,
      rawEarned: 255,
      rawMax: 300,
      rawRatePercent: 85.0,
      weightedMax: 80.0,
      weightedEarned: 68.0,
      perItemWeight: 1.3333,
      weightRatio: 1.0,
    },
    {
      id: 'ordinance',
      label: '条例宣言',
      itemCount: 9,
      rawEarned: 41,
      rawMax: 45,
      rawRatePercent: 91.1,
      weightedMax: 10.0,
      weightedEarned: 9.1111,
      perItemWeight: 1.1111,
      weightRatio: 0.83,
    },
    {
      id: 'action',
      label: '行動宣言',
      itemCount: 3,
      rawEarned: 15,
      rawMax: 15,
      rawRatePercent: 100.0,
      weightedMax: 10.0,
      weightedEarned: 10.0,
      perItemWeight: 3.3333,
      weightRatio: 2.5,
    },
  ],
  structuralFacts: [
    {
      id: 'double_counting',
      label: '条例宣言×政策宣言の二重計上',
      value: '22.0点 / 100点',
      detail: '条例宣言9本（配点10.0点）と政策宣言側の再掲9項目（配点12.0点）は全9組で点数・区分が完全一致。実質項目数は72ではなく63項目で、獲得87.1点中20.0444点が同一9条例に連動しています。',
    },
    {
      id: 'action_weight',
      label: '行動宣言の配点重み',
      value: '政策の2.5倍',
      detail: '訪問件数で測る行動宣言1項目（満点寄与3.3333点）は政策宣言1項目（1.3333点）の2.5倍。現場訪問155件の49.0%が地域の祭り・式典等、トップセールス135件の39.3%に「式典等で話す機会」を含んでいます。',
    },
    {
      id: 'output_focus',
      label: '「やったこと（実施作業）」中心の記載割合',
      value: '55 / 72件（76.4%）',
      detail: '公式PDF記載の点検では延べ55 / 72件（76.4%）が組織設置・計画策定・イベント開催など作業実績中心。暮らしへの結果を示す数値の一部記載は9件にとどまり、2020年公約集の【スケジュール】欄はR6.4進捗PDFで非掲載となりました。',
    },
  ],
  sourceReportSlug: 'cross-01',
};

// シンプルなフロントマターパーサー
function parseFrontmatter(fileContent) {
  const match = fileContent.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) {
    return { data: {}, content: fileContent.trim() };
  }

  const lines = match[1].split(/\r?\n/);
  const data = {};
  let currentKey = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('- ') && currentKey) {
      if (!Array.isArray(data[currentKey])) {
        data[currentKey] = [];
      }
      let val = trimmed.slice(2).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      data[currentKey].push(val);
      continue;
    }

    const colonIdx = line.indexOf(':');
    if (colonIdx !== -1) {
      const key = line.slice(0, colonIdx).trim();
      currentKey = key;
      let val = line.slice(colonIdx + 1).trim();
      if (val) {
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        } else if (val.startsWith('[') && val.endsWith(']')) {
          val = val
            .slice(1, -1)
            .split(',')
            .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
            .filter(Boolean);
        }
        data[key] = val;
      } else {
        data[key] = [];
      }
    }
  }

  return { data, content: match[2].trim() };
}

// ディレクトリ配下の Markdown ファイルを再帰列挙
function findMarkdownFiles(dir, list = []) {
  if (!fs.existsSync(dir)) return list;
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      findMarkdownFiles(full, list);
    } else if (entry.endsWith('.md')) {
      list.push(full);
    }
  }
  return list;
}

// パス正規化（小文字化せずスラッシュ統一のみ）
function normalizePathKey(p) {
  return p.replace(/\\/g, '/').replace(/^\/+/, '');
}

// レポートファイル名から slug と並び順・グループを決定
function getReportMeta(fileName) {
  if (fileName === '03_1期目から2期目への引き継ぎマップ.md') {
    return { slug: 'handover-map', group: 'handover', groupLabel: '1期目→2期目 引き継ぎ', order: 3 };
  }

  const m = fileName.match(/^(CROSS-\d+|T1-O-\d+|T1-S\d+-\d+|T1-A-\d+|T2-P\d+-\d+)_/);
  if (!m) {
    throw new Error(`レポートファイル名の slug 規則に一致しません: ${fileName}`);
  }
  const code = m[1];
  const slug = code.toLowerCase();

  const orderMap = {
    'cross-01': 1,
    'cross-02': 2,
    't1-o-00': 10,
    't1-s1-00': 11,
    't1-s2-00': 12,
    't1-s3-00': 13,
    't1-s4-00': 14,
    't1-s5-00': 15,
    't1-s6-00': 16,
    't1-a-00': 17,
    't2-p1-00': 21,
    't2-p2-00': 22,
    't2-p3-00': 23,
  };

  let group = 'term1';
  let groupLabel = '1期目 章別・分野別検証';
  if (slug.startsWith('cross-')) {
    group = 'cross';
    groupLabel = '横断分析';
  } else if (slug.startsWith('t2-')) {
    group = 'term2';
    groupLabel = '2期目 柱別検証';
  }

  return {
    slug,
    group,
    groupLabel,
    order: orderMap[slug] ?? 99,
  };
}

// 暮らしのテーマ（5軸）の自動割り当て
function assignLifeThemes(pledge) {
  const id = pledge.pledge_id;
  const cat = pledge.category || '';
  const text = `${pledge.title || ''} ${pledge.original_text || ''}`;
  const themes = new Set();

  // ID・カテゴリベースの明示マッピング
  const explicit = {
    childcare_education: [
      'T1-O-02', 'T1-O-03', 'T1-S5-02', 'T1-S5-03', 'T1-A-02',
    ],
    tax_finance: [
      'T1-S4-06', 'T1-S4-07',
    ],
    facilities_urban: [
      'T1-S1-07', 'T1-S3-01', 'T1-S3-02', 'T1-S3-03', 'T1-S3-04',
      'T1-S6-02', 'T1-S6-03', 'T2-P1-04', 'T2-P1-05',
      'T2-P2-02', 'T2-P2-04', 'T2-P2-05', 'T2-P2-06',
    ],
    safety_health: [
      'T1-O-04', 'T1-O-07', 'T1-O-08',
    ],
    industry_dx_pr: [
      'T1-O-01', 'T1-O-05', 'T1-O-06', 'T1-O-09',
      'T1-A-01', 'T1-A-03', 'T2-P2-01', 'T2-P2-03',
    ],
  };

  for (const [themeId, ids] of Object.entries(explicit)) {
    if (ids.includes(id)) themes.add(themeId);
  }

  if (cat.includes('第6章') || cat.includes('3 教育改革') || id.startsWith('T1-S6-') || id.startsWith('T2-P3-')) {
    themes.add('childcare_education');
  }
  if (cat.includes('第3章') || cat.includes('1 財政再建') || id.startsWith('T1-S3-') || id.startsWith('T2-P1-')) {
    themes.add('tax_finance');
  }
  if (cat.includes('第2章') || cat.includes('第5章') || id.startsWith('T1-S2-') || id.startsWith('T1-S5-')) {
    themes.add('safety_health');
  }
  if (cat.includes('第1章') || cat.includes('第4章') || id.startsWith('T1-S1-') || id.startsWith('T1-S4-')) {
    themes.add('industry_dx_pr');
  }

  // テキスト補完
  if (/給食|ヤングケアラー|保育|子育て|児童|学校|教育/.test(text)) themes.add('childcare_education');
  if (/新庁舎|留保地|駅北口|駅南口|公園|公共施設|施設マネジメント|産業団地|産業用地/.test(text)) themes.add('facilities_urban');
  if (/受益者負担|財政|ふるさと納税|クラウドファンディング|行政評価|いるまドック/.test(text)) themes.add('tax_finance');

  // フォールバック（全件が1つ以上に属することを保証）
  if (themes.size === 0) {
    themes.add('industry_dx_pr');
  }

  return LIFE_THEMES.map((t) => t.id).filter((tId) => themes.has(tId));
}

// 参照ファイルマップ（issues / budget / raw archives）を構築
function buildLinkMaps() {
  const issuesJson = fs.existsSync(ISSUES_JSON_PATH)
    ? JSON.parse(fs.readFileSync(ISSUES_JSON_PATH, 'utf8'))
    : [];
  const budgetJson = fs.existsSync(BUDGET_JSON_PATH)
    ? JSON.parse(fs.readFileSync(BUDGET_JSON_PATH, 'utf8'))
    : [];

  const issueById = new Map(issuesJson.map((item) => [item.id, item]));
  const budgetById = new Map(budgetJson.map((item) => [item.id, item]));

  const issueRelToInfo = new Map();
  const issuesDir = path.join(ROOT_DIR, 'content/02_地域課題と議論_Issues_Debates');
  for (const fp of findMarkdownFiles(issuesDir)) {
    const rel = normalizePathKey(path.relative(ROOT_DIR, fp));
    const { data } = parseFrontmatter(fs.readFileSync(fp, 'utf8'));
    if (data.id && issueById.has(data.id)) {
      const mobileItem = issueById.get(data.id);
      issueRelToInfo.set(rel, { id: data.id, title: mobileItem.title || data.title || path.basename(fp, '.md') });
    } else {
      issueRelToInfo.set(rel, { id: null, title: data.title || path.basename(fp, '.md') });
    }
  }

  const budgetRelToInfo = new Map();
  const budgetDir = path.join(ROOT_DIR, 'content/05_予算・財政_Budget_Finance');
  for (const fp of findMarkdownFiles(budgetDir)) {
    const rel = normalizePathKey(path.relative(ROOT_DIR, fp));
    const { data } = parseFrontmatter(fs.readFileSync(fp, 'utf8'));
    if (data.id && budgetById.has(data.id)) {
      const mobileItem = budgetById.get(data.id);
      budgetRelToInfo.set(rel, { id: data.id, title: mobileItem.title || data.title || path.basename(fp, '.md') });
    } else {
      budgetRelToInfo.set(rel, { id: null, title: data.title || path.basename(fp, '.md') });
    }
  }

  const rawArchiveUrlMap = new Map();
  const rawDir = path.join(ROOT_DIR, 'content/00_議事録原本_Raw_Archives');
  for (const fp of findMarkdownFiles(rawDir)) {
    const rel = normalizePathKey(path.relative(ROOT_DIR, fp));
    const { data } = parseFrontmatter(fs.readFileSync(fp, 'utf8'));
    if (typeof data.source_url === 'string' && /^https?:\/\//.test(data.source_url)) {
      rawArchiveUrlMap.set(rel, data.source_url);
    }
  }

  return { issueRelToInfo, budgetRelToInfo, rawArchiveUrlMap };
}

// URL を安全にデコードする
function safeDecode(str) {
  try {
    return decodeURIComponent(str);
  } catch {
    return str;
  }
}

// Markdown 内のローカルリンク（file:/// 等）を Web 安全リンクへ変換
function convertMarkdownLinks(markdown, context) {
  const { reportFileToSlug, issueRelToInfo, budgetRelToInfo, rawArchiveUrlMap } = context;

  // [label](url) のうち URL 内の全角スペース・1段の括弧を含むものにも対応
  let converted = markdown.replace(/\[([^\]]+)\]\(((?:[^()\r\n]|\([^()\r\n]*\))+)\)/g, (full, label, rawUrl) => {
    const url = rawUrl.trim();
    if (/^https?:\/\//.test(url) || url.startsWith('#') || url.startsWith('/')) {
      return full;
    }

    const decoded = normalizePathKey(safeDecode(url).replace(/^file:\/\/\//i, '').replace(/^[a-zA-Z]:\/open-iruma\//i, ''));
    // アンカー除去
    const [pathOnly, anchor] = decoded.split('#');
    const normalized = normalizePathKey(pathOnly);

    // 1. 検証レポート同士のリンク
    if (normalized.includes('09_市長公約検証_Mayor_Pledges/03_個別検証_Analyses/')) {
      const fileName = path.basename(normalized);
      const slug = reportFileToSlug.get(fileName);
      if (slug) {
        return `[${label}](/pledges/reports/${slug})`;
      }
      return label;
    }

    // 2. 引き継ぎマップ / 台帳
    if (normalized.endsWith('09_市長公約検証_Mayor_Pledges/02_公約台帳_Registry/03_1期目から2期目への引き継ぎマップ.md')) {
      return `[${label}](/pledges/reports/handover-map)`;
    }
    if (normalized.includes('09_市長公約検証_Mayor_Pledges/02_公約台帳_Registry/')) {
      return `[${label}](/pledges)`;
    }

    // 3. 一次資料（公式PDFは5529.htmlへ、過去開示ref_はプレーンテキスト）
    if (normalized.includes('09_市長公約検証_Mayor_Pledges/01_一次資料_Sources/')) {
      const base = path.basename(normalized);
      if (base.startsWith('ref_')) {
        return label;
      }
      return `[${label}](${OFFICIAL_PLEDGE_URL})`;
    }

    // 4. 地域課題記事（公開IDがあるもののみ内部リンク化）
    if (normalized.includes('02_地域課題と議論_Issues_Debates/')) {
      const rel = normalized.slice(normalized.indexOf('content/'));
      const info = issueRelToInfo.get(rel);
      if (info && info.id) {
        return `[${label}](/issues/${info.id})`;
      }
      return label;
    }

    // 5. 予算・財政記事（公開IDがあるもののみ内部リンク化）
    if (normalized.includes('05_予算・財政_Budget_Finance/')) {
      const rel = normalized.slice(normalized.indexOf('content/'));
      const info = budgetRelToInfo.get(rel);
      if (info && info.id) {
        return `[${label}](/budget/${info.id})`;
      }
      return label;
    }

    // 6. 議事録原本（source_url があれば外部公式リンク化）
    if (normalized.includes('00_議事録原本_Raw_Archives/')) {
      const rel = normalized.slice(normalized.indexOf('content/'));
      const sourceUrl = rawArchiveUrlMap.get(rel);
      if (sourceUrl) {
        return `[${label}](${sourceUrl})`;
      }
      return label;
    }

    // 7. その他の file:///（disclosures/ や tools/ 等）は安全なプレーンテキストへ変換
    if (/^file:\/\//i.test(url) || /^[a-zA-Z]:\//.test(url)) {
      return label;
    }

    // 想定外の相対リンク（#anchor 以外）も安全にプレーンテキスト化
    return anchor && !pathOnly ? `[${label}](#${anchor})` : label;
  });

  // GitHub アラート記法をプレーン引用へ変換（既存仕様準拠）
  converted = converted.replace(/^>\s*\[![A-Za-z]+\]\s*(.*)$/gm, '> $1');

  // 念のため生 file:/// が残っていたら検出用に保持（呼出元でエラー判定）
  return converted;
}

// 開示資料パスの表示名を整形
function formatDisclosureLabel(relPath) {
  return path.basename(relPath, '.md').replace(/^\d+_/, '');
}

// メイン処理
function syncPledges() {
  console.log('市長公約検証データの同期を開始します...');

  if (!fs.existsSync(MASTER_PATH)) {
    throw new Error(`マスター台帳が見つかりません: ${MASTER_PATH}`);
  }

  const master = JSON.parse(fs.readFileSync(MASTER_PATH, 'utf8'));
  if (!Array.isArray(master)) {
    throw new Error('pledges_master.json が配列ではありません');
  }

  const { issueRelToInfo, budgetRelToInfo, rawArchiveUrlMap } = buildLinkMaps();

  // 公開対象レポート（個別・横断 13 本 + 引き継ぎマップ 1 本）を収集
  const reportSources = [
    ...fs
      .readdirSync(ANALYSES_DIR)
      .filter((f) => f.endsWith('.md') && f !== 'README.md')
      .sort()
      .map((f) => ({ filePath: path.join(ANALYSES_DIR, f), fileName: f })),
    {
      filePath: HANDOVER_MAP_PATH,
      fileName: path.basename(HANDOVER_MAP_PATH),
    },
  ];

  const reportFileToSlug = new Map();
  const reportRelToSlug = new Map();
  const reportDraftEntries = [];

  for (const src of reportSources) {
    if (!fs.existsSync(src.filePath)) continue;
    const raw = fs.readFileSync(src.filePath, 'utf8');
    const { data, content } = parseFrontmatter(raw);
    if (data.status !== 'published') {
      console.log(`スキップ（未公開: status=${data.status || 'undefined'}）: ${src.fileName}`);
      continue;
    }

    const meta = getReportMeta(src.fileName);
    const rel = normalizePathKey(path.relative(ROOT_DIR, src.filePath));
    reportFileToSlug.set(src.fileName, meta.slug);
    reportRelToSlug.set(rel, meta.slug);

    reportDraftEntries.push({
      ...meta,
      fileName: src.fileName,
      relPath: rel,
      title: data.title || src.fileName.replace(/\.md$/, ''),
      updated: typeof data.updated === 'string' ? data.updated : '',
      summary: typeof data.summary === 'string' ? data.summary : '',
      rawContent: content,
    });
  }

  const linkContext = {
    reportFileToSlug,
    issueRelToInfo,
    budgetRelToInfo,
    rawArchiveUrlMap,
  };

  // 全 87 項目を正規化し、レポート側の関連公約 ID マップを構築
  const reportToPledgeIds = new Map();
  const allPledgeIds = new Set(master.map((p) => p.pledge_id));

  const pledges = master.map((p) => {
    const analysisSlugs = [];
    for (const rel of p.analysis_files || []) {
      const slug = reportRelToSlug.get(normalizePathKey(rel));
      if (slug && !analysisSlugs.includes(slug)) {
        analysisSlugs.push(slug);
      }
      if (slug) {
        if (!reportToPledgeIds.has(slug)) reportToPledgeIds.set(slug, []);
        reportToPledgeIds.get(slug).push(p.pledge_id);
      }
    }

    // 関連地域課題の解決
    const relatedIssues = (p.related_issues || []).map((rel) => {
      const norm = normalizePathKey(rel);
      const info = issueRelToInfo.get(norm);
      if (info) {
        return {
          title: info.title,
          id: info.id,
          url: info.id ? `/issues/${info.id}` : null,
        };
      }
      return {
        title: path.basename(norm, '.md'),
        id: null,
        url: null,
      };
    });

    // 関連予算・行政評価資料の解決
    const relatedBudgetDocs = (p.related_budget_docs || []).map((rel) => {
      const norm = normalizePathKey(rel);
      if (norm.includes('05_予算・財政_Budget_Finance/')) {
        const info = budgetRelToInfo.get(norm);
        if (info) {
          return {
            title: info.title,
            id: info.id,
            url: info.id ? `/budget/${info.id}` : null,
          };
        }
      }
      const sourceUrl = rawArchiveUrlMap.get(norm) || null;
      return {
        title: path.basename(norm, '.md').replace(/^\d+_/, ''),
        id: null,
        url: sourceUrl,
      };
    });

    // 開示資料ラベル（ローカル非公開パスのためリンクは貼らない）
    const relatedDisclosures = (p.related_disclosures || []).map((rel) => ({
      title: formatDisclosureLabel(rel),
    }));

    return {
      pledge_id: p.pledge_id,
      term: p.term,
      category: p.category || '',
      title: p.title || '',
      original_text: p.original_text || '',
      original_2020_diff: p.original_2020_diff || null,
      city_status: p.city_status || '',
      city_self_eval: p.city_self_eval || null,
      city_evidence: p.city_evidence || '',
      output_vs_outcome_note: p.output_vs_outcome_note || '',
      term2_carryover_status: p.term2_carryover_status || null,
      term2_related_ids: (p.term2_related_ids || []).filter((id) => allPledgeIds.has(id)),
      continued_from_term1_ids: (p.continued_from_term1_ids || []).filter((id) => allPledgeIds.has(id)),
      verification_status: p.verification_status || 'verified',
      analysis_slugs: analysisSlugs,
      related_issues: relatedIssues,
      related_budget_docs: relatedBudgetDocs,
      related_disclosures: relatedDisclosures,
      lifeThemes: assignLifeThemes(p),
      asOf: p.term === 'term2' ? '令和8年4月進捗時点' : '令和6年4月進捗・6月自己評価時点（事後検証反映）',
      officialSourceUrl: OFFICIAL_PLEDGE_URL,
    };
  });

  // 引き継ぎマップおよび横断分析レポートにも関連公約 ID を補完
  const handoverRelated = pledges.filter((p) => p.term === 'term1' && p.term2_carryover_status && p.term2_carryover_status !== 'completed_in_term1').map((p) => p.pledge_id);
  const cross01Related = pledges.filter((p) => p.term === 'term1' && (p.pledge_id.startsWith('T1-O-') || p.pledge_id.startsWith('T1-A-') || p.pledge_id === 'T1-S6-07' || p.pledge_id === 'T1-S6-08')).map((p) => p.pledge_id);
  const cross02Related = pledges.filter((p) => p.term === 'term2').map((p) => p.pledge_id);

  const reports = reportDraftEntries
    .map((entry) => {
      const convertedContent = convertMarkdownLinks(entry.rawContent, linkContext);

      let relatedPledgeIds = reportToPledgeIds.get(entry.slug) || [];
      if (entry.slug === 'handover-map') relatedPledgeIds = handoverRelated;
      else if (entry.slug === 'cross-01') relatedPledgeIds = cross01Related;
      else if (entry.slug === 'cross-02') relatedPledgeIds = cross02Related;

      // file:/// 残存検査
      if (/file:\/\//i.test(convertedContent)) {
        const hits = convertedContent.match(/file:\/\/[^\s)"'<>]+/gi) || [];
        throw new Error(`[file:/// 残存エラー] ${entry.fileName}: ${hits.slice(0, 5).join(', ')}`);
      }

      // 内部メタ文言残存検査（公開事故の再発防止）
      const metaForbidden = /Phase 3-2|別セッション|\bSSOT\b|SHA256|pledges_master\.json|output_vs_outcome_note/;
      const metaHit = convertedContent.match(metaForbidden);
      if (metaHit) {
        throw new Error(`[内部メタ文言残存エラー] ${entry.fileName}: ${metaHit[0]}`);
      }

      // 冒頭要約がフロントマターにない場合は最初の通常段落から抜粋
      let summary = entry.summary;
      if (!summary) {
        const firstPara = convertedContent
          .split(/\r?\n\r?\n/)
          .map((block) => block.trim())
          .find((block) => block && !block.startsWith('#') && !block.startsWith('>') && !block.startsWith('|') && !block.startsWith('-') && !block.startsWith('---'));
        summary = firstPara
          ? firstPara.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*/g, '').replace(/`/g, '').slice(0, 140)
          : entry.title;
      }

      return {
        slug: entry.slug,
        order: entry.order,
        group: entry.group,
        groupLabel: entry.groupLabel,
        title: entry.title,
        updated: entry.updated,
        summary,
        relatedPledgeIds: [...new Set(relatedPledgeIds)],
        content: convertedContent,
      };
    })
    .sort((a, b) => a.order - b.order);

  // 出力データ構築
  const output = {
    generatedAt: new Date().toISOString().slice(0, 10),
    officialSourceUrl: OFFICIAL_PLEDGE_URL,
    officialSourceLabel: '入間市公式HP「市長公約・進捗状況」（更新日: 2026-07-07）',
    counts: {
      total: pledges.length,
      term1: pledges.filter((p) => p.term === 'term1').length,
      term2: pledges.filter((p) => p.term === 'term2').length,
      reports: reports.length,
    },
    lifeThemes: LIFE_THEMES,
    coreQuestions: CORE_QUESTIONS,
    realityContrast: REALITY_CONTRAST,
    scoreBreakdown: SCORE_BREAKDOWN,
    pledges,
    reports,
  };

  // JSON 全体でも file:/// が混入していないことを最終検査
  const serialized = JSON.stringify(output, null, 2);
  if (/file:\/\//i.test(serialized)) {
    throw new Error('[file:/// 残存エラー] pledges_data.json 内に file:// が含まれています');
  }

  fs.writeFileSync(OUTPUT_JSON_PATH, serialized, 'utf8');
  console.log(
    `同期完了: pledges=${output.counts.total} (term1=${output.counts.term1}, term2=${output.counts.term2}) / reports=${output.counts.reports} / file:// 残存=0`
  );
}

syncPledges();
