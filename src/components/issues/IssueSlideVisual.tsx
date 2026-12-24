'use client';

import { motion } from 'framer-motion';
import { ZoomIn } from 'lucide-react';
import type {
  EasyViewSlide,
  SlideBadgeItem,
  SlideBadgeTone,
} from '../../types/issue-easy-view';

interface IssueSlideVisualProps {
  slide: EasyViewSlide;
  isActive: boolean;
  onOpenLightbox?: () => void;
}

// Tailwind JIT パージ対策のため色クラスは静的マップで解決する
const PILL_TONE_CLASS: Record<SlideBadgeTone, string> = {
  rose: 'bg-rose-600 text-white',
  amber: 'bg-amber-600 text-white',
  navy: 'bg-[#1E3A5F]/95 text-white',
  emerald: 'bg-[#2E7D5B] text-white',
  slate: 'bg-white/95 border border-slate-300 text-slate-800',
};

const OUTLINE_TONE_CLASS: Record<SlideBadgeTone, string> = {
  rose: 'border-rose-600 bg-white/95 text-rose-700',
  amber: 'border-amber-600 bg-white/95 text-amber-800',
  navy: 'border-[#1E3A5F] bg-white/95 text-[#1E3A5F]',
  emerald: 'border-[#2E7D5B] bg-white/95 text-[#2E7D5B]',
  slate: 'border-slate-400 bg-white/95 text-slate-800',
};

const TEXT_TONE_CLASS: Record<SlideBadgeTone, string> = {
  rose: 'text-rose-700',
  amber: 'text-amber-700',
  navy: 'text-[#1E3A5F]',
  emerald: 'text-[#2E7D5B]',
  slate: 'text-slate-800',
};

const BAR_BG_CLASS: Record<'rose' | 'emerald' | 'navy' | 'amber', string> = {
  rose: 'bg-rose-600',
  emerald: 'bg-[#2E7D5B]',
  navy: 'bg-[#1E3A5F]',
  amber: 'bg-amber-600',
};

const NOTE_BOX_CLASS: Record<SlideBadgeTone, string> = {
  amber: 'border-amber-300 text-amber-900',
  rose: 'border-rose-300 text-rose-900',
  navy: 'border-slate-300 text-[#1E3A5F]',
  emerald: 'border-emerald-300 text-emerald-900',
  slate: 'border-slate-300 text-slate-800',
};

const DONUT_HEX: Record<'rose' | 'emerald' | 'navy' | 'amber', string> = {
  rose: '#DC2626',
  emerald: '#2E7D5B',
  navy: '#1E3A5F',
  amber: '#D97706',
};

function renderBadgeClass(badge: SlideBadgeItem): string {
  const tone: SlideBadgeTone = badge.tone ?? 'navy';
  if (badge.style === 'stamp') {
    return `mt-6 px-2.5 py-1 rounded border-2 font-black shadow-sm ${OUTLINE_TONE_CLASS[tone]}`;
  }
  if (badge.style === 'outline') {
    return `mt-5 px-2.5 py-1 rounded-lg border-2 font-black shadow-sm ${OUTLINE_TONE_CLASS[tone]}`;
  }
  const topOffset = tone === 'slate' ? 'mt-5 ' : '';
  return `${topOffset}px-2.5 py-0.5 rounded-full font-extrabold shadow-xs ${PILL_TONE_CLASS[tone]}`;
}

/**
 * 紙芝居カード上半分のビジュアル舞台（汎用データ駆動・6 モーション型対応）。
 */
export default function IssueSlideVisual({
  slide,
  isActive,
  onOpenLightbox,
}: IssueSlideVisualProps) {
  const visual = slide.visual;
  if (!visual) return null;

  const animKey = isActive ? 'active' : 'idle';
  const motionData = visual.motion;
  const stageStyle = visual.stageStyle ?? 'illustration';

  return (
    <div className="relative w-full h-[208px] shrink-0 overflow-hidden bg-[#F6F2E9] border-b border-slate-200 select-none">
      {/* 公文書ハイライト型は元アスペクト比一致ラッパーでマーカー座標ズレを防止 */}
      {motionData?.type === 'doc_highlight' ? (
        <div className="w-full h-full flex flex-col items-center justify-center p-2 pb-6 bg-[#EFE9DB]">
          <div
            style={{ aspectRatio: motionData.aspectRatio || '890 / 495' }}
            className="relative w-full max-w-full max-h-full bg-white border border-slate-300 shadow-sm rounded-sm overflow-visible"
          >
            <img
              src={visual.image}
              alt={visual.alt}
              className="w-full h-full object-fill rounded-sm"
              loading="eager"
            />
            {isActive &&
              motionData.highlightRects.map((rect, idx) => (
                <motion.div
                  key={`${animKey}-${idx}`}
                  initial={{ scaleX: 0, opacity: 0 }}
                  animate={{ scaleX: 1, opacity: 1 }}
                  transition={{
                    duration: 0.5,
                    delay: 0.18 + idx * 0.25,
                    ease: 'easeOut',
                  }}
                  style={{
                    top: `${rect.topPct}%`,
                    left: `${rect.leftPct}%`,
                    width: `${rect.widthPct}%`,
                    height: `${rect.heightPct}%`,
                  }}
                  className={
                    rect.bordered
                      ? 'absolute origin-left border-2 border-amber-600 bg-amber-300/25 rounded-[3px] pointer-events-none'
                      : 'absolute origin-left bg-yellow-300/55 mix-blend-multiply rounded-[2px] pointer-events-none'
                  }
                >
                  {rect.badge && (
                    <span className="absolute -top-2.5 -left-2.5 w-4 h-4 rounded-full bg-amber-700 text-white text-[9.5px] font-black flex items-center justify-center shadow-xs">
                      {rect.badge}
                    </span>
                  )}
                </motion.div>
              ))}
          </div>
          {motionData.bottomCallout ? (
            <span className="absolute bottom-1 inset-x-2 text-center px-2 py-0.5 rounded bg-amber-700 text-white text-[9.5px] leading-tight font-extrabold shadow-xs pointer-events-none">
              {motionData.bottomCallout}
            </span>
          ) : (
            motionData.caption && (
              <span className="absolute bottom-1.5 left-2.5 px-2 py-0.5 rounded bg-slate-900/80 text-white text-[10px] font-bold pointer-events-none">
                {motionData.caption}
              </span>
            )
          )}
        </div>
      ) : stageStyle === 'document' ? (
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
      <div className="absolute top-2 left-2.5 z-10 flex items-center gap-1.5 pointer-events-none">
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

      {/* --- 汎用 6 モーション注釈オーバーレイ（すべて easy_view.json 駆動） --- */}

      {motionData?.type === 'bottom_stamps' && isActive && (
        <div
          key={animKey}
          className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent pt-6 pb-2 px-2.5 flex flex-col gap-1.5 pointer-events-none"
        >
          <div className="flex flex-wrap gap-1">
            {motionData.badges.map((badge, idx) => (
              <motion.span
                key={`${badge.text}-${idx}`}
                initial={{ opacity: 0, scale: 0.65, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 360,
                  damping: 20,
                  delay: 0.1 + idx * 0.15,
                }}
                className={`inline-flex items-center px-2 py-0.5 rounded text-[10.5px] font-black shadow-xs ${
                  PILL_TONE_CLASS[badge.tone ?? 'rose']
                }`}
              >
                {badge.text}
              </motion.span>
            ))}
          </div>
          {motionData.caption && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, delay: 0.55 }}
              className="text-[10.5px] font-extrabold text-amber-200"
            >
              {motionData.caption}
            </motion.div>
          )}
        </div>
      )}

      {motionData?.type === 'shrink_bar' && isActive && (
        <div
          key={animKey}
          className="absolute inset-0 pointer-events-none flex flex-col justify-between p-2.5"
        >
          {motionData.topBadge ? (
            <motion.div
              initial={
                motionData.topBadge.style === 'stamp'
                  ? { opacity: 0, scale: 1.35, rotate: -6 }
                  : { opacity: 0, y: -6 }
              }
              animate={
                motionData.topBadge.style === 'stamp'
                  ? { opacity: 1, scale: 1, rotate: -3 }
                  : { opacity: 1, y: 0 }
              }
              transition={
                motionData.topBadge.style === 'stamp'
                  ? { type: 'spring', stiffness: 320, damping: 18, delay: 0.45 }
                  : { duration: 0.35, delay: 0.2 }
              }
              className={`self-end text-[10.5px] ${renderBadgeClass(motionData.topBadge)}`}
            >
              {motionData.topBadge.text}
            </motion.div>
          ) : (
            <div />
          )}

          <div className="rounded-lg bg-white/95 border border-slate-300 px-2.5 py-1.5 shadow-sm space-y-1">
            {motionData.topRow && (
              <div className="flex items-center justify-between text-[10.5px] font-bold text-slate-700">
                <span>{motionData.topRow.left}</span>
                <span
                  className={`font-black ${
                    TEXT_TONE_CLASS[motionData.topRow.rightTone ?? 'emerald']
                  }`}
                >
                  {motionData.topRow.right}
                </span>
              </div>
            )}
            <div className="space-y-0.5">
              <div className="flex items-center justify-between text-[10px] font-bold text-slate-600">
                <span>{motionData.barLabelLeft}</span>
                <span
                  className={`font-black ${
                    TEXT_TONE_CLASS[motionData.barRightTone ?? 'rose']
                  }`}
                >
                  {motionData.barLabelRight}
                </span>
              </div>
              <div
                className={`relative h-2.5 w-full rounded-full overflow-hidden ${
                  motionData.trackTone === 'slate' ? 'bg-slate-200' : 'bg-emerald-100'
                }`}
              >
                {motionData.trackTone !== 'slate' && (
                  <div className="absolute inset-y-0 left-0 w-full bg-emerald-600/35 rounded-full" />
                )}
                <motion.div
                  initial={{ width: `${motionData.fromPct}%` }}
                  animate={{ width: `${motionData.toPct}%` }}
                  transition={{ duration: 0.85, delay: 0.15, ease: 'easeInOut' }}
                  className={`absolute inset-y-0 left-0 rounded-full ${
                    BAR_BG_CLASS[motionData.barTone ?? 'rose']
                  }`}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {motionData?.type === 'callout_overlay' && isActive && (
        <div
          key={animKey}
          className="absolute inset-0 pointer-events-none flex flex-col justify-between p-2.5"
        >
          {motionData.topBadges && motionData.topBadges.length > 0 ? (
            motionData.topBadges.length === 1 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.2 }}
                className={`self-end text-[10.5px] ${renderBadgeClass(motionData.topBadges[0])}`}
              >
                {motionData.topBadges[0].text}
              </motion.div>
            ) : (
              <div className="self-end mt-5 flex flex-wrap justify-end gap-1 max-w-[88%]">
                {motionData.topBadges.map((badge, idx) => (
                  <motion.span
                    key={`${badge.text}-${idx}`}
                    initial={{ opacity: 0, scale: 0.8, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{
                      type: 'spring',
                      stiffness: 340,
                      damping: 20,
                      delay: 0.15 + idx * 0.15,
                    }}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shadow-xs ${
                      PILL_TONE_CLASS[badge.tone ?? 'emerald']
                    }`}
                  >
                    {badge.text}
                  </motion.span>
                ))}
              </div>
            )
          ) : (
            <div />
          )}

          {motionData.bottomBar && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.35 }}
              className={
                motionData.bottomBar.style === 'pill'
                  ? `self-start px-2.5 py-1 rounded-lg text-[10.5px] font-extrabold shadow-xs ${
                      PILL_TONE_CLASS[motionData.bottomBar.tone ?? 'navy']
                    }`
                  : motionData.bottomBar.style === 'note'
                    ? `rounded-lg bg-white/95 border px-2.5 py-1 shadow-sm text-[10.5px] font-extrabold ${
                        NOTE_BOX_CLASS[motionData.bottomBar.tone ?? 'amber']
                      }`
                    : 'rounded-lg bg-white/95 border border-slate-300 px-2.5 py-1.5 shadow-sm flex items-center justify-between gap-2 text-[10.5px]'
              }
            >
              {motionData.bottomBar.style === 'split' ? (
                <>
                  <span className="font-extrabold text-slate-700">
                    {motionData.bottomBar.left}
                  </span>
                  <span
                    className={`font-black ${
                      TEXT_TONE_CLASS[motionData.bottomBar.rightTone ?? 'rose']
                    }`}
                  >
                    {motionData.bottomBar.right}
                  </span>
                </>
              ) : (
                <span>{motionData.bottomBar.text}</span>
              )}
            </motion.div>
          )}
        </div>
      )}

      {motionData?.type === 'metric_donut' && isActive && (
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
                stroke={DONUT_HEX[motionData.tone ?? 'rose']}
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray="100.5"
                initial={{ strokeDashoffset: 100.5 }}
                animate={{
                  strokeDashoffset:
                    100.5 * (1 - Math.min(100, Math.max(0, motionData.percent)) / 100),
                }}
                transition={{ duration: 0.85, delay: 0.2, ease: 'easeOut' }}
              />
            </svg>
            <div className="leading-tight">
              <div
                className={`text-sm font-black ${
                  TEXT_TONE_CLASS[motionData.tone ?? 'rose']
                }`}
              >
                {motionData.valueText}
              </div>
              <div className="text-[9.5px] font-bold text-slate-600">{motionData.label}</div>
            </div>
          </div>

          {motionData.bottomPill && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.45 }}
              className={`self-start px-2.5 py-1 rounded-lg text-[10.5px] font-extrabold shadow-xs ${
                PILL_TONE_CLASS[motionData.bottomPill.tone ?? 'navy']
              }`}
            >
              {motionData.bottomPill.text}
            </motion.div>
          )}
        </div>
      )}

      {motionData?.type === 'compare_bars' && isActive && (
        <div
          key={animKey}
          className="absolute inset-x-2.5 bottom-2 pointer-events-none rounded-lg bg-white/95 border border-slate-300 px-2.5 py-2 shadow-sm space-y-1.5"
        >
          {motionData.bars.map((bar, idx) => (
            <div key={`${bar.label}-${idx}`} className="space-y-0.5">
              <div className="flex justify-between text-[10px] font-extrabold text-slate-700">
                <span>{bar.label}</span>
                <span className={TEXT_TONE_CLASS[bar.tone ?? 'navy']}>{bar.valueText}</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${bar.widthPct}%` }}
                  transition={{ duration: 0.7, delay: 0.15 + idx * 0.2 }}
                  className={`h-full rounded-full ${BAR_BG_CLASS[bar.tone ?? 'navy']}`}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
