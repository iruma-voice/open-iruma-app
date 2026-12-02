'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, FileText, Layers } from 'lucide-react';
import type { EasyViewSlide } from '../../types/issue-easy-view';
import {
  DocumentLightboxModal,
  LightboxState,
  SingleDocPreview,
} from '../DocumentViewerKit';
import { sendGtagEvent } from '../../lib/analytics';

interface IssueSwipeDeckProps {
  articleId: string;
  slides: EasyViewSlide[];
  onSwitchToDetail: () => void;
}

/**
 * HTML カード型の横スワイプ紙芝居コンポーネント。
 * SEO・文字サイズ追従・実物公文書拡大表示に対応する。
 */
export default function IssueSwipeDeck({
  articleId,
  slides,
  onSwitchToDetail,
}: IssueSwipeDeckProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const sentStepsRef = useRef<Set<number>>(new Set());
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  // 閲覧済みスライドを GA4 へ重複なく送信する
  const trackCardView = useCallback(
    (index: number) => {
      const step = index + 1;
      if (sentStepsRef.current.has(step)) return;
      sentStepsRef.current.add(step);
      sendGtagEvent('swipe_card_view', {
        article_id: articleId,
        card_index: step,
        total_cards: slides.length,
      });
    },
    [articleId, slides.length]
  );

  useEffect(() => {
    sentStepsRef.current = new Set();
    setActiveIndex(0);
    if (slides.length > 0) {
      trackCardView(0);
    }
  }, [articleId, slides.length, trackCardView]);

  if (!slides || slides.length === 0) return null;

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el || el.clientWidth <= 0) return;
    const nextIdx = Math.min(
      slides.length - 1,
      Math.max(0, Math.round(el.scrollLeft / el.clientWidth))
    );
    if (nextIdx !== activeIndex) {
      setActiveIndex(nextIdx);
      trackCardView(nextIdx);
    }
  };

  const scrollToSlide = (targetIdx: number) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const clamped = Math.min(slides.length - 1, Math.max(0, targetIdx));
    el.scrollTo({
      left: clamped * el.clientWidth,
      behavior: 'smooth',
    });
    setActiveIndex(clamped);
    trackCardView(clamped);
  };

  const handleImageError = (src: string) => {
    setFailedImages((prev) => ({ ...prev, [src]: true }));
  };

  return (
    <section className="space-y-3" aria-label="スワイプ紙芝居">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
          <Layers className="w-4 h-4 text-[#2E7D5B]" />
          <span>スワイプ紙芝居（全 {slides.length} 枚）</span>
        </div>
        <span className="text-[11px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
          {activeIndex + 1} / {slides.length}
        </span>
      </div>

      {/* 横スワイプカードトラック */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-5 px-5 gap-3"
      >
        {slides.map((slide, idx) => {
          const isLast = idx === slides.length - 1;
          return (
            <article
              key={slide.step}
              className="snap-center shrink-0 w-full rounded-2xl border border-slate-200 bg-white shadow-sm p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#E3F0E7] text-[#236247]">
                    {slide.tag}
                  </span>
                  <span className="text-[11px] font-mono font-bold text-slate-400">
                    STEP {slide.step}/{slides.length}
                  </span>
                </div>

                <h3 className="text-[17px] font-black text-slate-900 leading-snug">
                  {slide.headline}
                </h3>

                <ul className="space-y-2 pt-0.5">
                  {slide.points.map((point, pIdx) => (
                    <li
                      key={pIdx}
                      className="flex items-start gap-2 text-[14px] text-slate-700 leading-relaxed"
                    >
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#2E7D5B] shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                {slide.doc && (
                  <div className="pt-1">
                    <SingleDocPreview
                      doc={slide.doc}
                      isFailed={!!failedImages[slide.doc.image]}
                      onImageError={handleImageError}
                      onOpenLightbox={() =>
                        setLightbox({
                          docs: [slide.doc!],
                          index: 0,
                        })
                      }
                    />
                  </div>
                )}

                {isLast && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={onSwitchToDetail}
                      className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <FileText className="w-4 h-4" />
                      <span>一次資料・くわしい検証本文を読む</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 font-medium">
                出典：{slide.sourceLabel}
              </div>
            </article>
          );
        })}
      </div>

      {/* ドットインジケータと前後ボタン */}
      <div className="flex items-center justify-between gap-2 px-1">
        <button
          type="button"
          onClick={() => scrollToSlide(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label="前のカード"
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-700 disabled:opacity-35 hover:bg-slate-50 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>前へ</span>
        </button>

        <div className="flex items-center gap-1.5" role="tablist" aria-label="スライド位置">
          {slides.map((slide, idx) => (
            <button
              key={slide.step}
              type="button"
              onClick={() => scrollToSlide(idx)}
              aria-label={`${idx + 1}枚目へ移動`}
              className={`h-2 rounded-full transition-all ${
                idx === activeIndex
                  ? 'w-5 bg-[#2E7D5B]'
                  : 'w-2 bg-slate-300 hover:bg-slate-400'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollToSlide(activeIndex + 1)}
          disabled={activeIndex === slides.length - 1}
          aria-label="次のカード"
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-700 disabled:opacity-35 hover:bg-slate-50 transition-colors"
        >
          <span>次へ</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <DocumentLightboxModal
        lightbox={lightbox}
        onChangeIndex={(newIndex) =>
          setLightbox((prev) => (prev ? { ...prev, index: newIndex } : null))
        }
        onClose={() => setLightbox(null)}
      />
    </section>
  );
}
