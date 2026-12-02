'use client';

import { motion } from 'framer-motion';
import { ZoomIn } from 'lucide-react';
import type { EasyViewSlide } from '../../types/issue-easy-view';

interface IssueSlideVisualProps {
  slide: EasyViewSlide;
  isActive: boolean;
  onOpenLightbox?: () => void;
}

const MAP_STAMPS = [
  { label: '二本木', delay: 0.1 },
  { label: '高倉', delay: 0.25 },
  { label: '久保稲荷', delay: 0.4 },
  { label: '藤の台', delay: 0.55 },
] as const;

/**
 * 紙芝居カード上半分のビジュアル舞台（イラスト・実物公文書＋モーション注釈）。
 */
export default function IssueSlideVisual({
  slide,
  isActive,
  onOpenLightbox,
}: IssueSlideVisualProps) {
  const visual = slide.visual;
  if (!visual) return null;

  const animKey = isActive ? 'active' : 'idle';
  const motionType = visual.motionType;

  return (
    <div className="relative w-full h-[208px] shrink-0 overflow-hidden bg-[#F6F2E9] border-b border-slate-200 select-none">
      {/* 公文書クロップの場合は元アスペクト比（890:495）一致ラッパーで座標ズレを防止 */}
      {motionType === 'doc_highlight' ? (
        <div className="w-full h-full flex items-center justify-center p-2 bg-[#EFE9DB]">
          <div className="relative w-full max-w-full max-h-full aspect-[890/495] bg-white border border-slate-300 shadow-sm rounded-sm overflow-hidden">
            <img
              src={visual.image}
              alt={visual.alt}
              className="w-full h-full object-fill"
              loading="eager"
            />
            {isActive &&
              visual.highlightRects?.map((rect, idx) => (
                <motion.div
                  key={`${animKey}-${idx}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    duration: 0.55,
                    delay: 0.2 + idx * 0.28,
                    ease: 'easeOut',
                  }}
                  style={{
                    top: `${rect.topPct}%`,
                    left: `${rect.leftPct}%`,
                    width: `${rect.widthPct}%`,
                    height: `${rect.heightPct}%`,
                  }}
                  className="absolute origin-left bg-yellow-300/55 mix-blend-multiply rounded-[2px] pointer-events-none"
                />
              ))}
          </div>
          <span className="absolute bottom-1.5 left-2.5 px-2 py-0.5 rounded bg-slate-900/80 text-white text-[10px] font-bold">
            開示公文書 (208) 市長説明報告書
          </span>
        </div>
      ) : motionType === 'map_stamps' ? (
        <div className="w-full h-full bg-white pt-1 pb-9 px-1 flex items-center justify-center">
          <img
            src={visual.image}
            alt={visual.alt}
            className="w-full h-full object-contain"
            loading="eager"
          />
        </div>
      ) : (
        <div className="w-full h-full bg-[#F6F2E9] flex items-start justify-center pt-1 pb-8 px-1">
          <img
            src={visual.image}
            alt={visual.alt}
            className="w-full h-full object-contain object-top"
            loading="eager"
          />
        </div>
      )}

      {/* 左上のタグバッジ */}
      <div className="absolute top-2 left-2.5 z-10 flex items-center gap-1.5">
        <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold bg-slate-900/85 text-white shadow-xs backdrop-blur-xs">
          {slide.tag}
        </span>
      </div>

      {/* 原本資料が紐づいている場合は拡大ボタンを表示 */}
      {slide.doc && onOpenLightbox && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenLightbox();
          }}
          className="absolute top-2 right-2.5 z-20 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/75 hover:bg-black text-white text-[10px] font-extrabold shadow-sm transition-colors"
        >
          <ZoomIn className="w-3 h-3" />
          <span>原本拡大</span>
        </button>
      )}

      {/* --- 各スライド固有のモーション注釈オーバーレイ --- */}

      {motionType === 'map_stamps' && isActive && (
        <div
          key={animKey}
          className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent pt-6 pb-2 px-2.5 flex flex-col gap-1.5 pointer-events-none"
        >
          <div className="flex flex-wrap gap-1">
            {MAP_STAMPS.map((st) => (
              <motion.span
                key={st.label}
                initial={{ opacity: 0, scale: 0.6, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 360, damping: 20, delay: st.delay }}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-600 text-white text-[10.5px] font-black shadow-xs"
              >
                <span>×</span>
                <span>{st.label}</span>
              </motion.span>
            ))}
          </div>
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: 0.65 }}
            className="text-[11px] font-extrabold text-amber-200"
          >
            2029年3月末（令和10年度末）廃止予定
          </motion.div>
        </div>
      )}

      {motionType === 'timeline_shrink' && isActive && (
        <div
          key={animKey}
          className="absolute inset-0 pointer-events-none flex flex-col justify-between p-2.5"
        >
          <motion.div
            initial={{ opacity: 0, scale: 1.35, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: -3 }}
            transition={{ type: 'spring', stiffness: 320, damping: 18, delay: 0.45 }}
            className="self-end mt-6 px-2.5 py-1 rounded border-2 border-rose-600 bg-white/95 text-rose-700 text-[10.5px] font-black shadow-sm"
          >
            市民説明会 0回で条例可決
          </motion.div>

          <div className="rounded-lg bg-white/95 border border-slate-300 px-2.5 py-1.5 shadow-sm space-y-1">
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-600">
              <span>2019年計画：最長 2048年まで存続</span>
              <span className="text-rose-700 font-black">→ 2029年廃止</span>
            </div>
            <div className="relative h-2.5 w-full rounded-full bg-emerald-100 overflow-hidden">
              <div className="absolute inset-y-0 left-0 w-full bg-emerald-600/35 rounded-full" />
              <motion.div
                initial={{ width: '100%' }}
                animate={{ width: '38%' }}
                transition={{ duration: 0.85, delay: 0.15, ease: 'easeInOut' }}
                className="absolute inset-y-0 left-0 bg-rose-600 rounded-full"
              />
            </div>
          </div>
        </div>
      )}

      {motionType === 'quota_drop' && isActive && (
        <div
          key={animKey}
          className="absolute inset-0 pointer-events-none flex flex-col justify-between p-2.5"
        >
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.2 }}
            className="self-end px-2.5 py-0.5 rounded-full bg-[#1E3A5F] text-white text-[10.5px] font-extrabold shadow-xs"
          >
            活動実態：174団体・1,770人
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="rounded-lg bg-white/95 border border-slate-300 px-2.5 py-1.5 shadow-sm flex items-center justify-between text-[11px]"
          >
            <span className="font-extrabold text-slate-700">本館統合後の予約枠</span>
            <span className="font-black text-rose-700">
              月4→3回 ／ 3h→2h
            </span>
          </motion.div>
        </div>
      )}

      {motionType === 'donut_43' && isActive && (
        <div
          key={animKey}
          className="absolute inset-0 pointer-events-none flex flex-col justify-between p-2.5"
        >
          <div className="self-end bg-white/95 border border-slate-300 rounded-xl p-2 shadow-sm flex items-center gap-2">
            <svg width="42" height="42" viewBox="0 0 42 42" className="-rotate-90">
              <circle
                cx="21"
                cy="21"
                r="16"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="5"
              />
              <motion.circle
                cx="21"
                cy="21"
                r="16"
                fill="none"
                stroke="#DC2626"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray="100.5"
                initial={{ strokeDashoffset: 100.5 }}
                animate={{ strokeDashoffset: 100.5 * (1 - 0.43) }}
                transition={{ duration: 0.85, delay: 0.2, ease: 'easeOut' }}
              />
            </svg>
            <div className="leading-tight">
              <div className="text-sm font-black text-rose-700">43.0%</div>
              <div className="text-[9.5px] font-bold text-slate-600">自ら運転しない層</div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.45 }}
            className="self-start px-2.5 py-1 rounded-lg bg-[#1E3A5F]/95 text-white text-[10.5px] font-extrabold shadow-xs"
          >
            高倉分館：2019年台風19号で70名避難
          </motion.div>
        </div>
      )}

      {motionType === 'cost_bars' && isActive && (
        <div
          key={animKey}
          className="absolute inset-x-2.5 bottom-2 pointer-events-none rounded-lg bg-white/95 border border-slate-300 px-2.5 py-2 shadow-sm space-y-1.5"
        >
          <div className="space-y-0.5">
            <div className="flex justify-between text-[10px] font-extrabold text-slate-700">
              <span>公民館維持（40年試算）</span>
              <span className="text-[#1E3A5F]">約 40億円</span>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '92%' }}
                transition={{ duration: 0.7, delay: 0.15 }}
                className="h-full bg-[#1E3A5F] rounded-full"
              />
            </div>
          </div>

          <div className="space-y-0.5">
            <div className="flex justify-between text-[10px] font-extrabold text-slate-700">
              <span>分館委託後（年間4館計）</span>
              <span className="text-[#2E7D5B]">年 約 6,097万円</span>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '24%' }}
                transition={{ duration: 0.7, delay: 0.35 }}
                className="h-full bg-[#2E7D5B] rounded-full"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
