'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, BarChart3, ChevronDown, GitCompareArrows } from 'lucide-react';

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
    headline: '杉島市長は1期目の公約を「87.1点」と自己評価（R6.6公表）',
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

/**
 * 専門層・関心層向けデータベース（/pledges/database）冒頭に配置する
 * 構造可視化サマリー（87.1点インタラクティブ分解バー ＆ 1期目→2期目引き継ぎSVGフロー図）。
 */
export default function PledgesSummaryVisuals() {
  const [activeVisual, setActiveVisual] = useState<'breakdown' | 'handover'>('breakdown');
  const [breakdownStep, setBreakdownStep] = useState<BreakdownStep>(0);
  const [showExactMath, setShowExactMath] = useState(false);

  const currentBreakdown = BREAKDOWN_STEPS[breakdownStep];
  const doubleCountWidth = 20.0;
  const actionWidth = 10.0;
  const remainingEarnedWidth = 57.1;

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
      {/* 切替タブ（分解バー / 引き継ぎフロー図） */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <div>
          <span className="inline-block text-[10px] font-bold tracking-wider bg-slate-100 text-slate-700 px-2 py-0.5 rounded mb-1">
            構造サマリー（図解）
          </span>
          <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
            87.1点の配点構造と1期目→2期目の引き継ぎ実態
          </h2>
        </div>
        <div
          className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200"
          role="tablist"
          aria-label="構造サマリー表示切替"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeVisual === 'breakdown'}
            onClick={() => setActiveVisual('breakdown')}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
              activeVisual === 'breakdown'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>87.1点分解</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeVisual === 'handover'}
            onClick={() => setActiveVisual('handover')}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
              activeVisual === 'handover'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GitCompareArrows className="w-3.5 h-3.5" />
            <span>引継フロー</span>
          </button>
        </div>
      </div>

      {activeVisual === 'breakdown' ? (
        <div>
          {/* ステップ切替ボタン */}
          <div
            className="grid grid-cols-4 gap-1.5 mb-3"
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
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-3">
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-700">
                満点100点に対する獲得87.1点の内訳
              </span>
              <span className="text-xs font-extrabold text-slate-900 tabular-nums">
                87.1 / 100点
              </span>
            </div>

            <div className="relative w-full h-9 bg-slate-200 rounded-lg overflow-hidden flex">
              <motion.div
                layout
                animate={{ backgroundColor: breakdownStep >= 1 ? '#b45309' : '#0f172a' }}
                transition={{ duration: 0.4 }}
                style={{ width: `${doubleCountWidth}%` }}
                className="h-full flex items-center justify-center text-[10px] font-bold text-white border-r border-white/30 relative overflow-hidden"
              >
                {breakdownStep >= 1 && <span>約20点</span>}
              </motion.div>

              <motion.div
                layout
                animate={{ backgroundColor: breakdownStep >= 2 ? '#d97706' : '#0f172a' }}
                transition={{ duration: 0.4 }}
                style={{ width: `${actionWidth}%` }}
                className="h-full flex items-center justify-center text-[10px] font-bold text-white border-r border-white/30 relative overflow-hidden"
              >
                {breakdownStep >= 2 && <span>10点</span>}
              </motion.div>

              <motion.div
                layout
                animate={{ backgroundColor: breakdownStep >= 3 ? '#334155' : '#0f172a' }}
                transition={{ duration: 0.4 }}
                style={{ width: `${remainingEarnedWidth}%` }}
                className="h-full flex items-center justify-center text-[10px] font-bold text-white relative overflow-hidden"
              >
                {breakdownStep === 0 && <span>市公表値 87.1点</span>}
                {breakdownStep >= 1 && breakdownStep < 3 && <span>その他 約57点</span>}
                {breakdownStep === 3 && <span>残りの政策 約57点</span>}
              </motion.div>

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
          </div>

          {/* ステップ解説文 */}
          <AnimatePresence mode="wait">
            <motion.div
              key={breakdownStep}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3 mb-2.5"
            >
              <div className="text-[12.5px] font-extrabold text-slate-900 mb-1">
                {currentBreakdown.headline}
              </div>
              <p className="text-[11.5px] text-slate-700 leading-relaxed">
                {currentBreakdown.body}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* 厳密数値アコーディオン */}
          <div className="border-t border-slate-200 pt-2.5 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => setShowExactMath((v) => !v)}
              className="w-full flex items-center justify-between text-[11px] font-bold text-slate-600 hover:text-slate-900 py-0.5"
            >
              <span>正確な計算根拠・配点ルール（小数第4位含む）を見る</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${showExactMath ? 'rotate-180' : ''}`}
              />
            </button>
            {showExactMath && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] text-slate-700 space-y-1.5 leading-relaxed">
                <p>
                  ・公式配点：政策宣言60件（80点満点・1.3333点/件）＋条例宣言9件（10点満点・1.1111点/件）＋行動宣言3件（10点満点・3.3333点/件）＝100点満点。
                </p>
                <p>
                  ・二重計上：条例宣言9本（10.0点分）と政策宣言側の再掲9項目（12.0点分）は全9組で点数・区分が完全一致。獲得87.1111点中20.0444点が同一9条例に連動。
                </p>
                <p>
                  ・行動宣言：現場訪問155件の49.0%が祭り・式典等、トップセールス135件の39.3%に「式典等で話す機会」を含みます（開示文書№121）。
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
      ) : (
        <div>
          <p className="text-xs text-slate-600 leading-relaxed mb-3">
            1期目の未完了20件のうち<strong>75%（15件）</strong>が、2期目の個別公約から外れ「総合計画へ吸収」されました。
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-2.5">
            <svg
              viewBox="0 0 360 195"
              className="w-full h-auto max-w-md mx-auto"
              role="img"
              aria-label="1期目72項目から2期目15項目への引き継ぎフロー図。未完了20件のうち15件が個別公約から脱落。"
            >
              <defs>
                <linearGradient id="dbFadeDrop" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#b45309" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#b45309" stopOpacity="0.18" />
                </linearGradient>
              </defs>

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

              <path
                d="M108 38 C165 38, 175 34, 226 34"
                stroke="#94a3b8"
                strokeWidth="22"
                fill="none"
                strokeOpacity="0.45"
              />
              <path
                d="M108 78 C165 78, 175 84, 226 84"
                stroke="#0284c7"
                strokeWidth="12"
                fill="none"
                strokeOpacity="0.65"
              />
              <path
                d="M108 122 C165 122, 175 102, 226 102"
                stroke="#0284c7"
                strokeWidth="7"
                fill="none"
                strokeOpacity="0.8"
              />
              <path
                d="M108 156 C165 156, 175 156, 226 156"
                stroke="url(#dbFadeDrop)"
                strokeWidth="24"
                fill="none"
              />
              <text x="167" y="160" textAnchor="middle" fill="#78350f" fontSize="9.5" fontWeight="800">
                75% 脱落
              </text>

              <rect x="226" y="12" width="128" height="44" rx="8" fill="#e2e8f0" />
              <text x="290" y="31" textAnchor="middle" fill="#334155" fontSize="9.5" fontWeight="700">
                1期目で終了扱い
              </text>
              <text x="290" y="46" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="800">
                39件
              </text>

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

          <div className="flex justify-end">
            <Link
              href="/pledges/reports/handover-map"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-700 hover:text-slate-900"
            >
              <span>根拠：1期目→2期目 引き継ぎマップを読む</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
