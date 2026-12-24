'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Baby,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Database,
  Droplets,
  FileText,
  HelpCircle,
  Landmark,
  Layers,
  Megaphone,
  RefreshCw,
  Scale,
  Share2,
  ShieldCheck,
  Sparkles,
  Trees,
  Utensils,
  Wallet,
} from 'lucide-react';
import type { PledgesData } from '../../types/pledges';

// 暮らしの直撃ビフォー・アフター（4項目・一次資料確定値）
const LIFE_CONTRAST_ITEMS = [
  {
    id: 'hall-vs-fees',
    category: '庁舎・インフラ ⇄ 家計の負担',
    leftTitle: '新市役所 129億円',
    leftDetail: '契約85.7億円から増額。物価高騰による増額上限なし',
    rightTitle: '水道 +35%／下水道 +33%',
    rightDetail: '国保税 約3.5億円増収見込・窓口手数料 1.5倍（200→300円）',
    sourceLabel: '根拠：予算書・議会可決議案',
    href: '/pledges/T2-P1-02',
    LeftIcon: Landmark,
    RightIcon: Droplets,
  },
  {
    id: 'parks-vs-local',
    category: '大型整備 ⇄ 身近な施設',
    leftTitle: '公園・駅北口に計19億円超',
    leftDetail: '狭山台近隣公園（市上限4.88億円）＋駅北口（R7歳出14.37億円）',
    rightTitle: '地区体育館有料化・4分館廃止へ',
    rightDetail: '地区センター4分館はR10末原則廃止・駅北口市営駐輪場なし',
    sourceLabel: '根拠：R7予算・施設再編計画',
    href: '/pledges/T2-P1-04',
    LeftIcon: Trees,
    RightIcon: Building2,
  },
  {
    id: 'pr-vs-childcare',
    category: 'PR・理念 ⇄ 子育て・生活支援',
    leftTitle: 'PR・理念策定に1,100万円超',
    leftDetail: 'パーパス策定495万円（随意契約）＋シティプロモーション639万円',
    rightTitle: '待機児童 76人（保留161人）',
    rightDetail: 'R7.11時点。補助金削減の73.5%は三世代同居支援の凍結',
    sourceLabel: '根拠：開示文書・R7.11市公表',
    href: '/pledges/T1-S6-01',
    LeftIcon: Megaphone,
    RightIcon: Baby,
  },
  {
    id: 'lunch-trigger',
    category: '教育公約 ⇄ 給食費の継続性',
    leftTitle: '給食費「トリガー条項」新設',
    leftDetail: '2期目公約で新設。1食33円軽減・3か月限定補助等を実施',
    rightTitle: '発動基準なし・交付金切れで全額負担',
    rightDetail: '自動発動する数値基準は未確認。R9.2以降は全額保護者負担見込',
    sourceLabel: '根拠：議会答弁・予算資料',
    href: '/pledges/T2-P3-04',
    LeftIcon: Utensils,
    RightIcon: Wallet,
  },
] as const;

// 87.1点分解ステップ定義
type BreakdownStep = 0 | 1 | 2 | 3;

const BREAKDOWN_STEPS: Array<{
  step: BreakdownStep;
  shortLabel: string;
  headline: string;
  body: string;
}> = [
  {
    step: 0,
    shortLabel: '公表値',
    headline: '市は1期目の公約を「87.1点」と自己評価',
    body: '下のボタンを押して、この点数の中身を一次資料ベースで分解してみてください。',
  },
  {
    step: 1,
    shortLabel: '① 二重計上',
    headline: '同じ9つの条例を「二重に採点」しています',
    body: '実質63項目を72項目として計算。満点100点のうち22点分（獲得点のうち約20点分）が同じ9条例に連動しています。',
  },
  {
    step: 2,
    shortLabel: '② 配点の偏り',
    headline: 'お祭り出席等も含む「訪問回数」が政策の2.5倍',
    body: '訪問件数で測る行動宣言（10点）は政策1項目の2.5倍の配点。現場訪問の約半数（49%）は地域の祭り・式典等です。',
  },
  {
    step: 3,
    shortLabel: '③ 作業で完了',
    headline: '76.4%が「成果」ではなく「役所の作業」で完了扱い',
    body: '暮らしが良くなったかではなく、「会議を開いた・計画を作った・イベントを実施した」という手続きだけで完了判定されています。',
  },
];

// めくって分かる「完了」の実態（象徴事例5選・一次資料確定値）
const FLIP_CASE_ITEMS = [
  {
    id: 'akiya',
    title: '空き家対策の充実',
    cityBadge: 'A完了（4点）',
    citySummary: '空家条例の制定や計画策定をもって「A完了（4点）」と自己評価。',
    realityHeadline: '任期中の新規登録 0件・成約 0件',
    realityDetail:
      '開示資料（R2.4〜R6.8）で1期目任期中の新規登録・成約はすべて0件。R6.6本会議でも部長が「登録物件数ゼロ件」と答弁しています。',
    sourceLabel: '根拠：開示資料・R6.6本会議',
    href: '/pledges/T1-S5-08',
  },
  {
    id: 'meiwaku',
    title: '迷惑防止条例の制定',
    cityBadge: 'A完了（5点・満点）',
    citySummary: '空家・太陽光の2条例制定と要綱改正をもって減点なしの「A完了（5点）」。',
    realityHeadline: '公約の「迷惑防止条例」は未制定',
    realityDetail:
      '悪臭・騒音・ポイ捨て等を対象とする包括的な迷惑防止条例は制定されていません。さらに条例宣言と政策宣言で二重計上されています。',
    sourceLabel: '根拠：R6.6市公式PDF',
    href: '/pledges/T1-S5-07',
  },
  {
    id: 'carer',
    title: 'ケアラー支援条例の制定',
    cityBadge: 'A完了（5点・満点）',
    citySummary: 'ヤングケアラー支援条例（R4.6）の制定をもって減点なしの「A完了（5点）」。',
    realityHeadline: '「全ケアラー」公約が18歳未満限定に',
    realityDetail:
      '公約原文は「全てのケアラー」でしたが、成人・高齢介護者は対象外のまま満点計上。2期目では一般ケアラー支援が公約から消えました。',
    sourceLabel: '根拠：条例原文・2期目公約',
    href: '/pledges/T1-S5-03',
  },
  {
    id: 'furusato',
    title: '企業版ふるさと納税の推進',
    cityBadge: 'A完了（5点・満点）',
    citySummary: '企業版ふるさと納税「5件」などの件数記載をもって「A完了（5点）」。',
    realityHeadline: '予算4,592万円に対し、実績300万円',
    realityDetail:
      '市公式PDFに寄附金額の記載はありません。R5当初予算4,592.5万円に対し実績は300万円（約4,092万円の減額補正・起債増額で補填）でした。',
    sourceLabel: '根拠：R5決算・補正予算書',
    href: '/pledges/T1-S4-07',
  },
  {
    id: 'hoiku',
    title: '待機児童対策・保育ステーション',
    cityBadge: 'B実施中（2点）',
    citySummary: '低年齢児施設整備への方針転換を記載し「B実施中（2点）」。待機児童数の推移なし。',
    realityHeadline: '就任半年で撤回、待機児童は76人に増加',
    realityDetail:
      '目玉だった保育ステーションは就任半年で事実上撤回（R3.6答弁）。待機児童はR7.11時点で76人（保留児童161人）へ増加し、2期目公約から脱落しました。',
    sourceLabel: '根拠：R3.6答弁・R7.11公表',
    href: '/pledges/T1-S6-01',
  },
] as const;

// テーマ別入口のアイコン定義
const THEME_ICON_MAP: Record<string, typeof Baby> = {
  childcare_education: Baby,
  tax_finance: Wallet,
  facilities_urban: Building2,
  safety_health: ShieldCheck,
  industry_dx_pr: Sparkles,
};

export default function PledgesLandingClient({ data }: { data: PledgesData }) {
  const [breakdownStep, setBreakdownStep] = useState<BreakdownStep>(0);
  const [showExactMath, setShowExactMath] = useState(false);
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  const toggleFlip = (id: string) => {
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const allFlipped = FLIP_CASE_ITEMS.every((item) => flippedIds[item.id]);
  const toggleAllFlips = () => {
    const nextState = !allFlipped;
    const next: Record<string, boolean> = {};
    for (const item of FLIP_CASE_ITEMS) {
      next[item.id] = nextState;
    }
    setFlippedIds(next);
  };

  // URLコピー
  const handleCopyLink = async () => {
    try {
      const url = typeof window !== 'undefined' ? window.location.href : 'https://open-iruma-app.vercel.app/pledges';
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // クリップボード非対応環境では無処理
    }
  };

  const shareUrl = 'https://open-iruma-app.vercel.app/pledges';
  const shareText =
    '入間市は市長公約を「87.1点」と自己評価。公文書と議会資料から見えた「点数のカラクリ」と「暮らしへの影響」を2分で解説｜いるまオープン議会';

  const currentBreakdown = BREAKDOWN_STEPS[breakdownStep];

  // 分解バーの幅計算（満点100%基準、合計87.1%）
  // 二重計上連動分：約20.0%（20.0444点）、行動宣言：10.0%、残りの獲得分：57.1%
  const doubleCountWidth = 20.0;
  const actionWidth = 10.0;
  const remainingEarnedWidth = 57.1;

  return (
    <div className="w-full space-y-8 pb-6">
      {/* =====================================================================
          Section 1：ファーストビュー（0〜5秒｜自分事化フック）
      ===================================================================== */}
      <section className="relative overflow-hidden bg-white border-b border-slate-200 px-4 pt-7 pb-8">
        {/* 報道インフォグラフィック調の淡いグリッド背景 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        />
        <div className="relative max-w-xl mx-auto">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide bg-slate-900 text-white px-2.5 py-1 rounded-full mb-4">
            <Scale className="w-3.5 h-3.5 text-amber-300" />
            <span>一次資料だけで見る・入間市政のリアル</span>
          </div>

          <h2 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight text-slate-900 leading-[1.35] mb-3">
            市は公約を「87.1点」と評価しました。
            <br />
            <span className="text-amber-800">あなたの暮らしも、87点になりましたか？</span>
          </h2>

          <p className="text-[13px] text-slate-600 leading-relaxed mb-6">
            公文書と議会資料から見えた「点数のカラクリ」と「家計への影響」を、2分で解説します。独自採点や善悪の断定はせず、一次資料の事実だけを並べています。
          </p>

          {/* 中央スコアカード（1秒後に疑問符が静かに表示） */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-sm border border-slate-800">
            <div className="flex items-center justify-between text-[11px] text-slate-300 mb-2">
              <span>入間市公式「1期目 自己評価」</span>
              <span>令和6年6月公表</span>
            </div>
            <div className="flex items-center justify-center gap-2 py-2">
              <div className="flex items-baseline gap-1">
                <span className="text-5xl sm:text-6xl font-black tracking-tight tabular-nums text-white">
                  87.1
                </span>
                <span className="text-lg font-bold text-slate-300">点</span>
                <span className="text-xs text-slate-400 ml-1">/ 100点</span>
              </div>
              <motion.span
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.9, duration: 0.45, ease: 'easeOut' }}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-amber-500/20 border border-amber-400/60 text-amber-300 ml-1"
                aria-label="点数の根拠に疑問符"
              >
                <HelpCircle className="w-5 h-5" />
              </motion.span>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-800 grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="text-[10px] text-slate-400">手続き中心の完了</div>
                <div className="text-sm font-extrabold text-amber-300">76.4%</div>
              </div>
              <div className="border-x border-slate-800">
                <div className="text-[10px] text-slate-400">同じ条例の二重計上</div>
                <div className="text-sm font-extrabold text-amber-300">22点分</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">未完了の2期目脱落</div>
                <div className="text-sm font-extrabold text-amber-300">75%</div>
              </div>
            </div>
          </div>

          {/* スクロールガイド */}
          <div className="mt-5 flex items-center justify-between gap-2">
            <motion.a
              href="#life-impact"
              animate={{ y: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900"
            >
              <ChevronDown className="w-4 h-4 text-amber-700" />
              <span>まずは暮らしへの影響を見る</span>
            </motion.a>
            <Link
              href="/pledges/database"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-slate-900 underline underline-offset-2"
            >
              <span>全87項目DBへ</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          Section 2：暮らしの直撃ビフォー・アフター（5〜25秒｜生活直結）
      ===================================================================== */}
      <section id="life-impact" className="px-4 max-w-xl mx-auto scroll-mt-20">
        <div className="mb-4">
          <span className="inline-block text-[10px] font-bold tracking-wider bg-slate-200/80 text-slate-700 px-2 py-0.5 rounded mb-1.5">
            01｜暮らしへの影響
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug mb-1">
            大型事業が進む裏で、暮らしの負担はどう変わった？
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            公約に掲げられた大型投資・広報と、同じ時期に議会可決・進行した家計や身近な施設の変化を並べました。
          </p>
        </div>

        <div className="space-y-3">
          {LIFE_CONTRAST_ITEMS.map((item) => {
            const LeftIcon = item.LeftIcon;
            const RightIcon = item.RightIcon;
            return (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-xs"
              >
                <div className="text-[10px] font-bold text-slate-500 mb-2">
                  {item.category}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <motion.div
                    initial={{ opacity: 0.7, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.35 }}
                    className="bg-slate-50 border border-slate-200 rounded-xl p-3"
                  >
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-600 mb-1">
                      <LeftIcon className="w-3.5 h-3.5 text-slate-700 shrink-0" />
                      <span>大型事業・公約側</span>
                    </div>
                    <div className="text-[13px] font-extrabold text-slate-900 leading-snug mb-1">
                      {item.leftTitle}
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      {item.leftDetail}
                    </p>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0.7, x: 10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.35 }}
                    className="bg-amber-50/70 border border-amber-200/90 rounded-xl p-3"
                  >
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-900 mb-1">
                      <RightIcon className="w-3.5 h-3.5 text-amber-800 shrink-0" />
                      <span>暮らしの負担・変化側</span>
                    </div>
                    <div className="text-[13px] font-extrabold text-amber-950 leading-snug mb-1">
                      {item.rightTitle}
                    </div>
                    <p className="text-[11px] text-slate-700 leading-relaxed">
                      {item.rightDetail}
                    </p>
                  </motion.div>
                </div>

                <div className="mt-2.5 flex justify-end">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 hover:text-slate-900 transition-colors"
                  >
                    <span>{item.sourceLabel}</span>
                    <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          Section 3：87.1点のカラクリ解剖（25〜50秒｜インタラクティブ分解バー）
      ===================================================================== */}
      <section id="score-breakdown" className="px-4 max-w-xl mx-auto scroll-mt-20">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
          <span className="inline-block text-[10px] font-bold tracking-wider bg-slate-200/80 text-slate-700 px-2 py-0.5 rounded mb-1.5">
            02｜87.1点のカラクリ
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug mb-1.5">
            「87.1点」はどうやって作られたのか？
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed mb-4">
            市の自己評価は、<strong className="text-slate-900">「暮らしが良くなったか（成果）」ではなく「役所の作業が終わったか（手続き）」</strong>で高得点が出る仕組みになっています。
          </p>

          {/* ステップ切替ボタン */}
          <div
            className="grid grid-cols-4 gap-1.5 mb-4"
            role="tablist"
            aria-label="87.1点の分解ステップ"
          >
            {BREAKDOWN_STEPS.map((s) => {
              const active = breakdownStep === s.step;
              return (
                <button
                  key={s.step}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setBreakdownStep(s.step)}
                  className={`px-1.5 py-2 rounded-xl text-[11px] font-bold transition-all border text-center leading-tight ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {s.shortLabel}
                </button>
              );
            })}
          </div>

          {/* インタラクティブ分解バーチャート */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 mb-3.5">
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-700">
                満点100点に対する獲得87.1点の内訳
              </span>
              <span className="text-xs font-extrabold text-slate-900 tabular-nums">
                87.1 / 100点
              </span>
            </div>

            {/* 横棒グラフ本体 */}
            <div className="relative w-full h-9 bg-slate-200 rounded-lg overflow-hidden flex">
              {/* 獲得分：二重計上連動分（約20点） */}
              <motion.div
                layout
                animate={{
                  backgroundColor: breakdownStep >= 1 ? '#b45309' : '#0f172a',
                }}
                transition={{ duration: 0.4 }}
                style={{ width: `${doubleCountWidth}%` }}
                className="h-full flex items-center justify-center text-[10px] font-bold text-white border-r border-white/30 relative overflow-hidden"
              >
                {breakdownStep >= 1 && <span>約20点</span>}
              </motion.div>

              {/* 獲得分：行動宣言（訪問回数 10点） */}
              <motion.div
                layout
                animate={{
                  backgroundColor: breakdownStep >= 2 ? '#d97706' : '#0f172a',
                }}
                transition={{ duration: 0.4 }}
                style={{ width: `${actionWidth}%` }}
                className="h-full flex items-center justify-center text-[10px] font-bold text-white border-r border-white/30 relative overflow-hidden"
              >
                {breakdownStep >= 2 && <span>10点</span>}
              </motion.div>

              {/* 獲得分：その他の政策（約57.1点） */}
              <motion.div
                layout
                animate={{
                  backgroundColor: breakdownStep >= 3 ? '#334155' : '#0f172a',
                }}
                transition={{ duration: 0.4 }}
                style={{ width: `${remainingEarnedWidth}%` }}
                className="h-full flex items-center justify-center text-[10px] font-bold text-white relative overflow-hidden"
              >
                {breakdownStep === 0 && <span>市公表値 87.1点</span>}
                {breakdownStep >= 1 && breakdownStep < 3 && <span>その他 約57点</span>}
                {breakdownStep === 3 && <span>残りの政策 約57点</span>}
              </motion.div>

              {/* Step 3：全体の76.4%に「作業中心」斜線オーバーレイ */}
              <AnimatePresence>
                {breakdownStep === 3 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    style={{
                      width: '76.4%',
                      backgroundImage:
                        'repeating-linear-gradient(-45deg, rgba(255,255,255,0.28), rgba(255,255,255,0.28) 5px, transparent 5px, transparent 10px)',
                    }}
                    className="pointer-events-none absolute inset-y-0 left-0 border-r-2 border-amber-300 flex items-end justify-end p-1"
                  >
                    <span className="bg-slate-950/85 text-amber-200 text-[9px] font-extrabold px-1.5 py-0.5 rounded">
                      作業実績中心 76.4%
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 凡例 */}
            <div className="flex flex-wrap gap-x-3 gap-y-1.5 mt-2.5 text-[10px] text-slate-600">
              {breakdownStep === 0 && (
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs bg-slate-900 inline-block" />
                  市公表 87.1点（残り12.9点は未達・減点分）
                </span>
              )}
              {breakdownStep >= 1 && (
                <span className="inline-flex items-center gap-1 font-semibold text-amber-900">
                  <span className="w-2.5 h-2.5 rounded-xs bg-amber-700 inline-block" />
                  二重計上連動（約20点）
                </span>
              )}
              {breakdownStep >= 2 && (
                <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                  <span className="w-2.5 h-2.5 rounded-xs bg-amber-600 inline-block" />
                  訪問回数・行動宣言（10点）
                </span>
              )}
              {breakdownStep === 3 && (
                <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                  <span className="w-2.5 h-2.5 rounded-xs bg-slate-700 inline-block border border-amber-400" />
                  斜線：作業実績のみで評価（55/72件）
                </span>
              )}
            </div>
          </div>

          {/* ステップ解説文（2行以内） */}
          <AnimatePresence mode="wait">
            <motion.div
              key={breakdownStep}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3.5 mb-3"
            >
              <div className="text-[13px] font-extrabold text-slate-900 mb-1">
                {currentBreakdown.headline}
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {currentBreakdown.body}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* 厳密数値はアコーディオンに格納 */}
          <div className="border-t border-slate-200 pt-3 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setShowExactMath((v) => !v)}
              className="w-full flex items-center justify-between text-[11px] font-bold text-slate-600 hover:text-slate-900 py-1"
            >
              <span>正確な計算根拠・配点ルールを見る</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${showExactMath ? 'rotate-180' : ''}`}
              />
            </button>
            {showExactMath && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] text-slate-700 space-y-1.5 leading-relaxed">
                <p>
                  ・公式配点：政策宣言60件（80点満点・1.33点/件）＋条例宣言9件（10点満点・1.11点/件）＋行動宣言3件（10点満点・3.33点/件）＝100点満点。
                </p>
                <p>
                  ・二重計上：条例宣言9本（10.0点分）と政策宣言側の再掲9項目（12.0点分）は全9組で点数・区分が完全一致。獲得87.1111点中20.0444点が同一9条例に連動。
                </p>
                <p>
                  ・行動宣言：現場訪問155件の49.0%が祭り・式典等、トップセールス135件の39.3%に「式典等で話す機会」を含みます。
                </p>
              </div>
            )}
            <div className="flex justify-end">
              <Link
                href="/pledges/reports/cross-01"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-700 hover:text-slate-900"
              >
                <span>根拠：87.1点の構造分解レポートを読む</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          Section 4：めくって分かる「完了」の実態（50〜70秒｜フリップカード5選）
      ===================================================================== */}
      <section id="flip-cases" className="px-4 max-w-xl mx-auto scroll-mt-20">
        <div className="flex items-end justify-between gap-2 mb-3">
          <div>
            <span className="inline-block text-[10px] font-bold tracking-wider bg-slate-200/80 text-slate-700 px-2 py-0.5 rounded mb-1.5">
              03｜「作業完了」と「実態」のズレ
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
              市が「完了」とした公約、実際の中身は？
            </h2>
          </div>
          <button
            type="button"
            onClick={toggleAllFlips}
            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="w-3 h-3" />
            <span>{allFlipped ? '表に戻す' : '全て実態を見る'}</span>
          </button>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed mb-3.5">
          「役所の作業が終わったか」で完了扱いされた象徴的な5事例です。<strong>カードをタップ</strong>して一次資料の実態を確認してください。
        </p>

        {/* 横スワイプカルーセル（モバイル最適化・全5枚） */}
        <div className="flex gap-3 overflow-x-auto pb-3 snap-x snap-mandatory -mx-4 px-4">
          {FLIP_CASE_ITEMS.map((item, idx) => {
            const isFlipped = Boolean(flippedIds[item.id]);
            return (
              <div
                key={item.id}
                className="snap-center shrink-0 w-[85vw] max-w-[310px] flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => toggleFlip(item.id)}
                  aria-pressed={isFlipped}
                  className={`text-left rounded-2xl p-4 border transition-all min-h-[215px] flex flex-col justify-between shadow-xs active:scale-[0.99] ${
                    isFlipped
                      ? 'bg-amber-50 border-amber-300'
                      : 'bg-slate-900 text-white border-slate-800'
                  }`}
                >
                  <AnimatePresence mode="wait">
                    {!isFlipped ? (
                      <motion.div
                        key="front"
                        initial={{ opacity: 0, rotateY: -20 }}
                        animate={{ opacity: 1, rotateY: 0 }}
                        exit={{ opacity: 0, rotateY: 20 }}
                        transition={{ duration: 0.2 }}
                        className="flex flex-col h-full justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2.5">
                            <span className="text-[10px] font-bold text-slate-300">
                              事例 {idx + 1} / 5｜市の公式評価
                            </span>
                            <span className="text-[11px] font-extrabold bg-white/15 text-white px-2 py-0.5 rounded-full">
                              {item.cityBadge}
                            </span>
                          </div>
                          <h3 className="text-base font-extrabold text-white leading-snug mb-2">
                            {item.title}
                          </h3>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {item.citySummary}
                          </p>
                        </div>
                        <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] font-bold text-amber-300">
                          <span>タップして「一次資料の実態」を見る</span>
                          <RefreshCw className="w-3.5 h-3.5" />
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="back"
                        initial={{ opacity: 0, rotateY: 20 }}
                        animate={{ opacity: 1, rotateY: 0 }}
                        exit={{ opacity: 0, rotateY: -20 }}
                        transition={{ duration: 0.2 }}
                        className="flex flex-col h-full justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[10px] font-bold text-amber-900">
                              一次資料の実態（{item.cityBadge}）
                            </span>
                            <span className="text-[10px] font-bold text-slate-500">
                              タップで表へ
                            </span>
                          </div>
                          <div className="text-[15px] font-extrabold text-amber-950 leading-snug mb-2">
                            {item.realityHeadline}
                          </div>
                          <p className="text-[11px] text-slate-700 leading-relaxed">
                            {item.realityDetail}
                          </p>
                        </div>
                        <div className="mt-3 pt-2.5 border-t border-amber-200/80 text-[10px] text-slate-500">
                          {item.sourceLabel}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>

                {/* カード直下に根拠ページ直リンク */}
                <div className="mt-1.5 flex justify-end px-1">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-slate-900"
                  >
                    <span>この公約の詳細・根拠を見る</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
        <div className="text-center text-[10px] text-slate-400">
          ← 横にスワイプして全5事例を確認できます →
        </div>
      </section>

      {/* =====================================================================
          Section 5：消えた公約と2期目の現在地（70〜85秒）＋ 中立スタンス＆問い
      ===================================================================== */}
      <section id="handover-flow" className="px-4 max-w-xl mx-auto space-y-4 scroll-mt-20">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
          <span className="inline-block text-[10px] font-bold tracking-wider bg-slate-200/80 text-slate-700 px-2 py-0.5 rounded mb-1.5">
            04｜説明責任のゆくえ
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug mb-1.5">
            1期目で未完了だった公約は、どこへ消えたのか？
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed mb-4">
            1期目の未完了20件のうち<strong>75%（15件）</strong>が、2期目の個別公約から外れ「総合計画へ吸収」されました。
          </p>

          {/* 簡略版サンキー／フロー図（軽量インラインSVG） */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-3">
            <svg
              viewBox="0 0 360 195"
              className="w-full h-auto"
              role="img"
              aria-label="1期目72項目から2期目15項目への引き継ぎフロー図。未完了20件のうち15件が個別公約から脱落。"
            >
              <defs>
                <linearGradient id="fadeDrop" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#b45309" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#b45309" stopOpacity="0.18" />
                </linearGradient>
              </defs>

              {/* 左：1期目 完了扱い52件 */}
              <rect x="6" y="12" width="102" height="86" rx="8" fill="#0f172a" />
              <text x="57" y="42" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontWeight="700">
                1期目 完了扱い
              </text>
              <text x="57" y="64" textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="800">
                52件
              </text>
              <text x="57" y="82" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">
                A完了49＋行動3
              </text>

              {/* 左：1期目 未完了20件 */}
              <rect x="6" y="108" width="102" height="75" rx="8" fill="#92400e" />
              <text x="57" y="133" textAnchor="middle" fill="#fde68a" fontSize="9.5" fontWeight="700">
                1期目 未完了
              </text>
              <text x="57" y="155" textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="800">
                20件
              </text>
              <text x="57" y="172" textAnchor="middle" fill="#fef3c7" fontSize="8.5">
                B実施中18＋C着手2
              </text>

              {/* 流れの帯：完了52 -> 完了のまま39 */}
              <path
                d="M108 38 C165 38, 175 34, 226 34"
                stroke="#94a3b8"
                strokeWidth="22"
                fill="none"
                strokeOpacity="0.45"
              />
              {/* 流れの帯：完了52 -> 2期目へ再編13 */}
              <path
                d="M108 78 C165 78, 175 84, 226 84"
                stroke="#0284c7"
                strokeWidth="12"
                fill="none"
                strokeOpacity="0.65"
              />
              {/* 流れの帯：未完了20 -> 2期目へ5 */}
              <path
                d="M108 122 C165 122, 175 102, 226 102"
                stroke="#0284c7"
                strokeWidth="7"
                fill="none"
                strokeOpacity="0.8"
              />
              {/* 流れの帯：未完了20 -> 脱落15（薄く消える表現） */}
              <path
                d="M108 156 C165 156, 175 156, 226 156"
                stroke="url(#fadeDrop)"
                strokeWidth="24"
                fill="none"
              />
              <text x="167" y="160" textAnchor="middle" fill="#78350f" fontSize="9.5" fontWeight="800">
                75% 脱落
              </text>

              {/* 右上：1期目完了扱い39件 */}
              <rect x="226" y="12" width="128" height="44" rx="8" fill="#e2e8f0" />
              <text x="290" y="31" textAnchor="middle" fill="#334155" fontSize="9.5" fontWeight="700">
                1期目で終了扱い
              </text>
              <text x="290" y="46" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="800">
                39件
              </text>

              {/* 右中：2期目15項目へ */}
              <rect x="226" y="66" width="128" height="52" rx="8" fill="#0369a1" />
              <text x="290" y="84" textAnchor="middle" fill="#e0f2fe" fontSize="9" fontWeight="700">
                2期目公約へ引継・再編
              </text>
              <text x="290" y="100" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="800">
                計18件 → 15項目に集約
              </text>
              <text x="290" y="112" textAnchor="middle" fill="#bae6fd" fontSize="8">
                （うち未完了からは5件のみ）
              </text>

              {/* 右下：検証対象外へ吸収 */}
              <rect
                x="226"
                y="128"
                width="128"
                height="55"
                rx="8"
                fill="#fffbeb"
                stroke="#d97706"
                strokeDasharray="4 3"
                strokeWidth="1.5"
              />
              <text x="290" y="147" textAnchor="middle" fill="#92400e" fontSize="9.5" fontWeight="800">
                個別公約から消滅
              </text>
              <text x="290" y="164" textAnchor="middle" fill="#b45309" fontSize="13" fontWeight="900">
                15件（未完了の75%）
              </text>
              <text x="290" y="176" textAnchor="middle" fill="#78350f" fontSize="8">
                総合計画へ一括吸収
              </text>
            </svg>
          </div>

          <p className="text-xs text-slate-700 leading-relaxed mb-3">
            2期目は72項目から<strong>15項目</strong>へ縮小され、<strong>点数評価も廃止</strong>されました。進捗PDFも取組の箇条書きのみで、残りの公約を誰がどうチェックするのかが問われています。
          </p>
          <div className="flex justify-end">
            <Link
              href="/pledges/reports/handover-map"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-700 hover:text-slate-900"
            >
              <span>根拠：1期目→2期目 引き継ぎマップを見る</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* 中立検証のスタンス（証明できること vs 市民の判断に委ねること） */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
          <div className="text-[11px] font-extrabold text-slate-900 mb-3 flex items-center gap-1.5">
            <Scale className="w-4 h-4 text-slate-700" />
            <span>この検証で「確実に言える事実」と「断定しないこと」</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px] leading-relaxed mb-4">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <div className="font-extrabold text-slate-900 mb-1">
                公文書から確実に言える事実
              </div>
              <ul className="space-y-1 text-slate-700 list-disc pl-4">
                <li>「暮らしの成果」ではなく「役所の作業・手続き」中心の完了判定（76.4%）</li>
                <li>二重計上（22点分）や訪問配点（2.5倍）で高得点が出る採点構造</li>
                <li>1期目未完了の75%が個別公約から外れ、点数評価も廃止</li>
              </ul>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <div className="font-extrabold text-slate-900 mb-1">
                あえて断定しないこと（価値判断）
              </div>
              <ul className="space-y-1 text-slate-700 list-disc pl-4">
                <li>値上げや施設廃止を「将来の財政のため」と評価するか否か</li>
                <li>窓口キャッシュレス化やヤングケアラー支援など一定の便益の重みづけ</li>
                <li>大型投資と日常サービスのどちらを優先すべきかの選択</li>
              </ul>
            </div>
          </div>

          {/* 市民に委ねる最後の問い */}
          <div className="bg-slate-900 text-white rounded-xl p-4">
            <div className="text-[10px] font-bold text-amber-300 mb-1">
              最後に、あなた自身の視点で考えてみてください
            </div>
            <p className="text-[13px] sm:text-sm font-extrabold leading-relaxed text-white">
              「手続きが終わっただけの完了」と「暮らしの負担増」が同時に進む市政を、あなたは市民のための87.1点だと思いますか？
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================================
          Section 6：関心別の入り口 ＆ 専門データベースへの導線（85〜90秒）
      ===================================================================== */}
      <section className="px-4 max-w-xl mx-auto space-y-4">
        {/* テーマ別ボタン（2列×3行） */}
        <div>
          <h2 className="text-sm font-extrabold text-slate-900 mb-2.5">
            あなたの気になるテーマから公約を探す
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {data.lifeThemes.map((theme) => {
              const Icon = THEME_ICON_MAP[theme.id] ?? Layers;
              return (
                <Link
                  key={theme.id}
                  href={`/pledges/database?theme=${theme.id}`}
                  className="bg-white hover:bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center gap-2.5 transition-colors active:scale-[0.99]"
                >
                  <span className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-extrabold text-slate-900 truncate">
                      {theme.label}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">
                      該当公約を見る →
                    </div>
                  </div>
                </Link>
              );
            })}
            <Link
              href="/pledges/database"
              className="bg-slate-900 hover:bg-slate-800 text-white border border-slate-900 rounded-xl p-3 flex items-center gap-2.5 transition-colors active:scale-[0.99]"
            >
              <span className="w-8 h-8 rounded-lg bg-slate-800 text-amber-300 flex items-center justify-center shrink-0">
                <Database className="w-4 h-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-extrabold text-white truncate">
                  全87項目を見る
                </div>
                <div className="text-[10px] text-slate-300 truncate">
                  検索・フィルタ対応 →
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* 専門層向け出口カード */}
        <div className="bg-white border-2 border-slate-900 rounded-2xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center gap-2 text-[11px] font-bold text-slate-600 mb-1.5">
            <FileText className="w-4 h-4 text-slate-900" />
            <span>議員・メディア・一次資料を精査したい方へ</span>
          </div>
          <h3 className="text-base font-extrabold text-slate-900 mb-1.5">
            すべての根拠・全{data.counts.total}項目の詳細データを見る
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed mb-4">
            市議会議事録・情報公開請求文書に基づく全{data.counts.total}項目（1期目{data.counts.term1}＋2期目{data.counts.term2}）の検証リストと、{data.counts.reports}本の詳細分析レポートを公開しています。
          </p>
          <Link
            href="/pledges/database"
            className="w-full inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl py-3 px-4 text-xs sm:text-sm font-extrabold transition-colors"
          >
            <span>全{data.counts.total}項目データベース・詳細レポートへ</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* シェア導線 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 mb-2.5">
            <Share2 className="w-4 h-4 text-slate-700" />
            <span>この検証を家族や知人と共有する</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold transition-colors"
            >
              <span>Xで共有</span>
            </a>
            <a
              href={`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-[#06C755] hover:opacity-90 text-white text-[11px] font-bold transition-opacity"
            >
              <span>LINEで送る</span>
            </a>
            <button
              type="button"
              onClick={handleCopyLink}
              className="flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>コピー済</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>URLコピー</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
