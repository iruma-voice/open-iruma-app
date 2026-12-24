'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronRight,
  FileText,
  GitCompareArrows,
  Layers,
  Search,
  BookOpen,
} from 'lucide-react';
import type { CarryoverStatus, PledgeItem, PledgeReport, PledgesData } from '../../types/pledges';

type ActiveTab = 'term1' | 'handover' | 'term2';

// 引き継ぎ区分の中立ラベル定義
const CARRYOVER_META: Record<CarryoverStatus, { label: string; shortLabel: string }> = {
  completed_in_term1: { label: '1期目完了扱い', shortLabel: '完了扱い' },
  modified: { label: '表現変更・再編', shortLabel: '表現変更・再編' },
  dropped: { label: '未引き継ぎ・脱落', shortLabel: '未引き継ぎ' },
  carried_over: { label: '継続引き継ぎ', shortLabel: '継続' },
};

// 1期目の市の進捗区分フィルタ選択肢
const TERM1_STATUS_FILTERS = [
  { id: 'all', label: '全区分' },
  { id: 'completed', label: 'Ａ完了' },
  { id: 'in_progress', label: 'Ｂ実施中' },
  { id: 'started', label: 'Ｃ着手' },
  { id: 'action', label: '行動宣言' },
];

// レポートグループの表示順定義
const REPORT_GROUPS: Array<{ key: PledgeReport['group']; title: string }> = [
  { key: 'cross', title: '横断分析レポート' },
  { key: 'handover', title: '1期目→2期目 引き継ぎマップ' },
  { key: 'term1', title: '1期目（RISE UP宣言）章別・分野別検証' },
  { key: 'term2', title: '2期目（市政改革3本柱）柱別検証' },
];

function matchTerm1Status(item: PledgeItem, statusFilter: string): boolean {
  if (statusFilter === 'all') return true;
  if (statusFilter === 'completed') return item.city_status.includes('Ａ完了');
  if (statusFilter === 'in_progress') return item.city_status.includes('Ｂ実施中');
  if (statusFilter === 'started') return item.city_status.includes('Ｃ着手');
  if (statusFilter === 'action') return item.category === '行動宣言';
  return true;
}

function getShortCityStatus(item: PledgeItem): string {
  if (item.term === 'term2') return '区分なし（取組のみ）';
  if (item.category === '行動宣言') return '行動宣言（実績記載）';
  return item.city_status;
}

function summarizeNote(note: string): string {
  const cleaned = note.replace(/\s+/g, ' ').trim();
  return cleaned.length > 96 ? `${cleaned.slice(0, 96)}…` : cleaned;
}

export default function PledgesPortalClient({ data }: { data: PledgesData }) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('term1');
  const [selectedTheme, setSelectedTheme] = useState<string>('all');
  const [keyword, setKeyword] = useState<string>('');
  const [term1Category, setTerm1Category] = useState<string>('all');
  const [term1Status, setTerm1Status] = useState<string>('all');
  const [handoverFilter, setHandoverFilter] = useState<string>('all');
  const [term2Pillar, setTerm2Pillar] = useState<string>('all');

  const term1Items = useMemo(
    () => data.pledges.filter((p) => p.term === 'term1'),
    [data.pledges]
  );
  const term2Items = useMemo(
    () => data.pledges.filter((p) => p.term === 'term2'),
    [data.pledges]
  );

  // カテゴリ一覧
  const term1Categories = useMemo(
    () => [...new Set(term1Items.map((p) => p.category))],
    [term1Items]
  );
  const term2Pillars = useMemo(
    () => [...new Set(term2Items.map((p) => p.category))],
    [term2Items]
  );

  // テーマごとの件数
  const themeCountMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const theme of data.lifeThemes) {
      map[theme.id] = data.pledges.filter((p) => p.lifeThemes.includes(theme.id)).length;
    }
    return map;
  }, [data.lifeThemes, data.pledges]);

  // 引き継ぎ区分ごとの件数（1期目72項目）
  const carryoverCounts = useMemo(() => {
    const counts: Record<string, number> = {
      completed_in_term1: 0,
      modified: 0,
      dropped: 0,
      carried_over: 0,
    };
    for (const p of term1Items) {
      if (p.term2_carryover_status) {
        counts[p.term2_carryover_status] = (counts[p.term2_carryover_status] || 0) + 1;
      }
    }
    return counts;
  }, [term1Items]);

  // タブ・テーマ・検索・個別フィルタを適用した表示一覧
  const filteredItems = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    const base = activeTab === 'term2' ? term2Items : term1Items;

    return base.filter((item) => {
      if (selectedTheme !== 'all' && !item.lifeThemes.includes(selectedTheme)) {
        return false;
      }
      if (kw) {
        const hay = `${item.pledge_id} ${item.title} ${item.category} ${item.original_text} ${item.output_vs_outcome_note}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      if (activeTab === 'term1') {
        if (term1Category !== 'all' && item.category !== term1Category) return false;
        if (!matchTerm1Status(item, term1Status)) return false;
      } else if (activeTab === 'handover') {
        if (handoverFilter !== 'all' && item.term2_carryover_status !== handoverFilter) return false;
      } else if (activeTab === 'term2') {
        if (term2Pillar !== 'all' && item.category !== term2Pillar) return false;
      }
      return true;
    });
  }, [
    activeTab,
    term1Items,
    term2Items,
    selectedTheme,
    keyword,
    term1Category,
    term1Status,
    handoverFilter,
    term2Pillar,
  ]);

  const { scoreBreakdown } = data;
  const maxWeighted = 100;

  return (
    <div className="w-full space-y-6">
      {/* 冒頭⓪：この検証で問いかける3つの疑問（出発点の問い） */}
      <section className="px-4 pt-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
          <span className="inline-block text-[10px] font-bold tracking-wider bg-slate-100 text-slate-700 px-2 py-0.5 rounded mb-2">
            市民目線の検証ポイント
          </span>
          <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 leading-snug mb-1.5">
            この検証で問いかける3つの疑問
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed mb-3.5">
            「公約を達成すること」自体が目的化していないか、市民の暮らしの課題解決につながっているか。独自採点や善悪の断定はせず、一次資料の事実から3つの問いを整理しました。
          </p>
          <div className="space-y-2.5">
            {data.coreQuestions.map((q) => (
              <Link
                key={q.id}
                href={`/pledges/reports/${q.reportSlug}`}
                className="block bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl p-3.5 transition-colors active:scale-[0.99]"
              >
                <div className="flex items-start gap-2.5">
                  <span className="shrink-0 font-mono text-[11px] font-extrabold bg-slate-900 text-white px-2 py-0.5 rounded mt-0.5">
                    {q.number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[13px] font-bold text-slate-900 leading-snug mb-1">
                      {q.question}
                    </h3>
                    <p className="text-[11px] text-slate-600 leading-relaxed mb-2">
                      {q.summary}
                    </p>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-800">
                      <span>{q.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 冒頭①：1期目自己評価 87.1 点の構造分解 */}
      <section className="px-4">
        <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[10px] font-bold tracking-wider uppercase bg-slate-800 text-slate-200 px-2 py-0.5 rounded">
              1期目自己評価の構造分解
            </span>
            <span className="text-[10px] text-slate-400">
              {scoreBreakdown.asOf}
            </span>
          </div>

          <div className="flex items-baseline gap-2 mb-1">
            <h2 className="text-lg font-extrabold tracking-tight text-white">
              市の公表値 {scoreBreakdown.totalPublished.toFixed(1)}点
            </h2>
            <span className="text-xs text-slate-300">/ 100点（表紙表記 {scoreBreakdown.totalCoverRounded}点）</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed mb-4">
            独自採点や格付けは行わず、市が公表した配点構造・重複項目・記載範囲をそのまま分解して示しています。
          </p>

          {/* 公式配点構成の積み上げバー */}
          <div className="mb-3">
            <div className="w-full h-3.5 bg-slate-800 rounded-full overflow-hidden flex">
              <div
                className="bg-sky-400 h-full"
                style={{ width: `${(scoreBreakdown.categories[0].weightedEarned / maxWeighted) * 100}%` }}
                title="政策宣言 68.0点"
              />
              <div
                className="bg-indigo-300 h-full"
                style={{ width: `${(scoreBreakdown.categories[1].weightedEarned / maxWeighted) * 100}%` }}
                title="条例宣言 9.1点"
              />
              <div
                className="bg-slate-200 h-full"
                style={{ width: `${(scoreBreakdown.categories[2].weightedEarned / maxWeighted) * 100}%` }}
                title="行動宣言 10.0点"
              />
            </div>
            <div className="grid grid-cols-3 gap-2 mt-2.5 text-[11px]">
              <div className="bg-slate-800/80 rounded-lg p-2">
                <div className="flex items-center gap-1.5 text-slate-300 mb-0.5">
                  <span className="w-2 h-2 rounded-full bg-sky-400 shrink-0" />
                  <span className="truncate">政策（60）</span>
                </div>
                <div className="font-bold text-white">68.0 / 80点</div>
                <div className="text-[10px] text-slate-400">255/300（1.33点/件）</div>
              </div>
              <div className="bg-slate-800/80 rounded-lg p-2">
                <div className="flex items-center gap-1.5 text-slate-300 mb-0.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-300 shrink-0" />
                  <span className="truncate">条例（9）</span>
                </div>
                <div className="font-bold text-white">9.1 / 10点</div>
                <div className="text-[10px] text-slate-400">41/45（1.11点/件）</div>
              </div>
              <div className="bg-slate-800/80 rounded-lg p-2">
                <div className="flex items-center gap-1.5 text-slate-300 mb-0.5">
                  <span className="w-2 h-2 rounded-full bg-slate-200 shrink-0" />
                  <span className="truncate">行動（3）</span>
                </div>
                <div className="font-bold text-white">10.0 / 10点</div>
                <div className="text-[10px] text-slate-400">15/15（3.33点/件）</div>
              </div>
            </div>
          </div>

          {/* 3つの構造ファクト */}
          <div className="space-y-2 mt-4">
            {scoreBreakdown.structuralFacts.map((fact) => (
              <div key={fact.id} className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-3">
                <div className="flex items-baseline justify-between gap-2 mb-1">
                  <span className="text-xs font-bold text-slate-100">{fact.label}</span>
                  <span className="text-xs font-extrabold text-sky-300 shrink-0">{fact.value}</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">{fact.detail}</p>
              </div>
            ))}
          </div>

          {/* 横断分析レポート導線 */}
          <div className="mt-4 pt-3 border-t border-slate-800 grid grid-cols-2 gap-2">
            <Link
              href="/pledges/reports/cross-01"
              className="flex items-center justify-between gap-1 bg-white text-slate-900 rounded-xl px-3 py-2 text-[11px] font-bold hover:bg-slate-100 transition-colors"
            >
              <span className="truncate">87.1点分解を読む</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
            <Link
              href="/pledges/reports/cross-02"
              className="flex items-center justify-between gap-1 bg-slate-800 text-slate-100 border border-slate-700 rounded-xl px-3 py-2 text-[11px] font-bold hover:bg-slate-700 transition-colors"
            >
              <span className="truncate">1→2期目の総括</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
          </div>
        </div>
      </section>

      {/* 冒頭①-b：同時進行している現実（公約上の大型事業・広報 vs 暮らしの変化） */}
      <section className="px-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[10px] font-bold tracking-wider bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
              同時進行している現実
            </span>
            <Link
              href="/pledges/reports/cross-02"
              className="text-[11px] font-bold text-sky-800 hover:underline inline-flex items-center gap-0.5"
            >
              <span>総括を読む</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <h2 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug mb-1">
            大型事業・広報と、日常の暮らしの負担・縮小
          </h2>
          <p className="text-[11px] text-slate-600 leading-relaxed mb-3">
            公約に掲げられた事業と、同じ時期に議会可決・進行した生活面の変化を一次資料の数値で並べています。
          </p>
          <div className="space-y-2.5">
            {data.realityContrast.map((row) => (
              <Link
                key={row.id}
                href={`/pledges/${row.relatedPledgeId}`}
                className="block rounded-xl border border-slate-200 hover:border-slate-400 bg-slate-50/70 p-3 transition-colors active:scale-[0.99]"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-extrabold text-slate-900">
                    {row.theme}
                  </span>
                  <span className="font-mono text-[10px] text-slate-500 shrink-0">
                    {row.relatedPledgeId} →
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] leading-relaxed">
                  <div className="bg-sky-50/80 border border-sky-200/80 rounded-lg p-2.5">
                    <div className="text-[10px] font-bold text-sky-900 mb-0.5">
                      公約事業・広報側
                    </div>
                    <div className="text-slate-800">{row.pledgeSide}</div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg p-2.5">
                    <div className="text-[10px] font-bold text-slate-700 mb-0.5">
                      暮らしの負担・変化側
                    </div>
                    <div className="text-slate-800">{row.citizenSide}</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 冒頭②：暮らしのテーマ別入口 */}
      <section className="px-4">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-slate-600" />
            <span>暮らしのテーマから探す</span>
          </h2>
          {selectedTheme !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedTheme('all')}
              className="text-[11px] font-bold text-slate-600 hover:text-slate-900 underline underline-offset-2"
            >
              絞り込み解除
            </button>
          )}
        </div>
        <div className="flex overflow-x-auto gap-2 pb-1 -mx-4 px-4 snap-x" style={{ scrollbarWidth: 'none' }}>
          <button
            type="button"
            onClick={() => setSelectedTheme('all')}
            className={`flex-shrink-0 snap-start px-3 py-2 rounded-xl border text-left transition-colors ${
              selectedTheme === 'all'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
            }`}
          >
            <div className="text-xs font-bold">すべて</div>
            <div className={`text-[10px] ${selectedTheme === 'all' ? 'text-slate-300' : 'text-slate-500'}`}>
              全{data.counts.total}項目
            </div>
          </button>
          {data.lifeThemes.map((theme) => {
            const active = selectedTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => setSelectedTheme(active ? 'all' : theme.id)}
                className={`flex-shrink-0 snap-start px-3 py-2 rounded-xl border text-left transition-colors ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                }`}
              >
                <div className="text-xs font-bold whitespace-nowrap">{theme.label}</div>
                <div className={`text-[10px] ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                  {themeCountMap[theme.id] || 0}項目
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3タブ切替 ＋ フィルタ ＋ 公約一覧 */}
      <section className="px-4">
        <div className="bg-slate-100 p-1 rounded-xl grid grid-cols-3 gap-1 mb-3">
          <button
            type="button"
            onClick={() => setActiveTab('term1')}
            className={`py-2 px-1 rounded-lg text-[11px] font-bold transition-colors ${
              activeTab === 'term1' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            1期目（{data.counts.term1}）
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('handover')}
            className={`py-2 px-1 rounded-lg text-[11px] font-bold transition-colors ${
              activeTab === 'handover' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            引き継ぎマップ
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('term2')}
            className={`py-2 px-1 rounded-lg text-[11px] font-bold transition-colors ${
              activeTab === 'term2' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            2期目（{data.counts.term2}）
          </button>
        </div>

        {/* キーワード検索 */}
        <div className="relative mb-3">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="ID・公約名・本文で検索（例：新庁舎、給食）"
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-500"
          />
        </div>

        {/* タブ別サブフィルタ */}
        {activeTab === 'term1' && (
          <div className="space-y-2 mb-3">
            <select
              aria-label="1期目の章・宣言カテゴリ"
              value={term1Category}
              onChange={(e) => setTerm1Category(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-slate-500"
            >
              <option value="all">すべての章・宣言（72項目）</option>
              {term1Categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <div className="flex flex-wrap gap-1.5">
              {TERM1_STATUS_FILTERS.map((sf) => (
                <button
                  key={sf.id}
                  type="button"
                  onClick={() => setTerm1Status(sf.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                    term1Status === sf.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {sf.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'handover' && (
          <div className="space-y-2.5 mb-3">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <GitCompareArrows className="w-4 h-4 text-slate-600 shrink-0" />
                  <span>双方向引き継ぎマップ（全文レポート）</span>
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  1期目72項目→2期目15項目の対応関係と脱落15件の一覧を確認できます。
                </p>
              </div>
              <Link
                href="/pledges/reports/handover-map"
                className="shrink-0 px-2.5 py-1.5 bg-slate-900 text-white text-[11px] font-bold rounded-lg hover:bg-slate-800"
              >
                開く
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'all', label: `すべて（${term1Items.length}）` },
                { id: 'completed_in_term1', label: `完了扱い（${carryoverCounts.completed_in_term1}）` },
                { id: 'modified', label: `表現変更・再編（${carryoverCounts.modified}）` },
                { id: 'dropped', label: `未引き継ぎ（${carryoverCounts.dropped}）` },
                { id: 'carried_over', label: `継続（${carryoverCounts.carried_over}）` },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setHandoverFilter(opt.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${
                    handoverFilter === opt.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'term2' && (
          <div className="space-y-2 mb-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setTerm2Pillar('all')}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                  term2Pillar === 'all'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                }`}
              >
                全3本柱（15）
              </button>
              {term2Pillars.map((pillar) => (
                <button
                  key={pillar}
                  type="button"
                  onClick={() => setTerm2Pillar(pillar)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                    term2Pillar === pillar
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {pillar.replace('市政改革3本柱 / ', '')}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500">
              2期目「市政改革3本柱」にはA〜D区分や総合評点の仕組みがなく、R8.4進捗PDFには取組状況のみが記載されています。
            </p>
          </div>
        )}

        {/* 件数ヘッダー */}
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-bold text-slate-700">
            該当件数：{filteredItems.length}件
          </span>
          <span className="text-[10px] text-slate-500">
            検証状態：全件検証済み
          </span>
        </div>

        {/* 公約カード一覧 */}
        {filteredItems.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center">
            <p className="text-xs text-slate-500">条件に一致する公約はありません。</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredItems.map((item) => {
              const carryoverMeta = item.term2_carryover_status
                ? CARRYOVER_META[item.term2_carryover_status]
                : null;
              return (
                <Link
                  key={item.pledge_id}
                  href={`/pledges/${item.pledge_id}`}
                  className="block bg-white border border-slate-200 hover:border-slate-400 rounded-xl p-3.5 transition-all active:scale-[0.99]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                        <span className="font-mono text-[10px] font-bold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                          {item.pledge_id}
                        </span>
                        <span className="text-[10px] font-bold bg-sky-50 text-sky-900 border border-sky-200 px-1.5 py-0.5 rounded">
                          {getShortCityStatus(item)}
                        </span>
                        {carryoverMeta && (
                          <span className="text-[10px] font-bold bg-indigo-50 text-indigo-900 border border-indigo-200 px-1.5 py-0.5 rounded">
                            2期目：{carryoverMeta.shortLabel}
                          </span>
                        )}
                      </div>
                      <h3 className="text-[13px] font-bold text-slate-900 leading-snug mb-1">
                        {item.title}
                      </h3>
                      <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-2">
                        {summarizeNote(item.output_vs_outcome_note)}
                      </p>
                      {(item.term2_related_ids.length > 0 || item.continued_from_term1_ids.length > 0) && (
                        <div className="mt-2 flex flex-wrap items-center gap-1">
                          {item.term2_related_ids.length > 0 && (
                            <span className="text-[10px] text-slate-500">
                              → 2期目関連: {item.term2_related_ids.join(', ')}
                            </span>
                          )}
                          {item.continued_from_term1_ids.length > 0 && (
                            <span className="text-[10px] text-slate-500">
                              ← 1期目関連: {item.continued_from_term1_ids.join(', ')}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* 深掘り検証レポート一覧（全14本） */}
      <section className="px-4 pt-2">
        <h2 className="text-sm font-extrabold text-slate-900 mb-3 flex items-center gap-1.5">
          <BookOpen className="w-4 h-4 text-slate-600" />
          <span>深掘り検証レポート一覧（{data.reports.length}本）</span>
        </h2>
        <div className="space-y-4">
          {REPORT_GROUPS.map((grp) => {
            const list = data.reports.filter((r) => r.group === grp.key);
            if (list.length === 0) return null;
            return (
              <div key={grp.key}>
                <h3 className="text-xs font-bold text-slate-600 mb-2">{grp.title}</h3>
                <div className="space-y-2">
                  {list.map((report) => (
                    <Link
                      key={report.slug}
                      href={`/pledges/reports/${report.slug}`}
                      className="flex items-start justify-between gap-2 bg-white border border-slate-200 hover:border-slate-400 rounded-xl p-3.5 transition-all active:scale-[0.99]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 mb-1">
                          <FileText className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span className="font-mono text-[10px] font-bold uppercase text-slate-500">
                            {report.slug}
                          </span>
                          {report.updated && (
                            <span className="text-[10px] text-slate-400">更新: {report.updated}</span>
                          )}
                        </div>
                        <div className="text-[13px] font-bold text-slate-900 leading-snug">
                          {report.title}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                          {report.summary}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
