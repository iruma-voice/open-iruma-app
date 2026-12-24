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
import IssueSlideVisual from './IssueSlideVisual';

interface IssueSwipeDeckProps {
  articleId: string;
  slides: EasyViewSlide[];
  onSwitchToDetail: () => void;
  /** true のとき見出し・本文・出典の行数制限を解除し全文を表示する */
  expandText?: boolean;
}

/**
 * HTML カード型の横スワイプ紙芝居コンポーネント。
 * ビジュアル（イラスト・実物公文書）付きの場合はスマホ 1 画面完結＋右端チラ見せカルーセルで描画する。
 */
export default function IssueSwipeDeck({
  articleId,
  slides,
  onSwitchToDetail,
  expandText = false,
}: IssueSwipeDeckProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const sentStepsRef = useRef<Set<number>>(new Set());
  const userInteractedRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const hasVisualSlides = slides.some((s) => Boolean(s.visual));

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
    userInteractedRef.current = false;
    setActiveIndex(0);
    if (slides.length > 0) {
      trackCardView(0);
    }
  }, [articleId, slides.length, trackCardView]);

  // ビジュアルカルーセルの初回ナッジ（横スワイプ可能を 1 回だけ軽く示す）
  useEffect(() => {
    if (!hasVisualSlides || slides.length <= 1) return;
    const el = scrollContainerRef.current;
    if (!el) return;

    let resetTimer: number | undefined;
    const nudgeTimer = window.setTimeout(() => {
      if (userInteractedRef.current || el.scrollLeft > 4) return;
      el.scrollTo({ left: 26, behavior: 'smooth' });
      resetTimer = window.setTimeout(() => {
        if (!userInteractedRef.current) {
          el.scrollTo({ left: 0, behavior: 'smooth' });
        }
      }, 380);
    }, 700);

    return () => {
      window.clearTimeout(nudgeTimer);
      if (resetTimer !== undefined) {
        window.clearTimeout(resetTimer);
      }
    };
  }, [articleId, hasVisualSlides, slides.length]);

  if (!slides || slides.length === 0) return null;

  // 各カードの中央座標を基準に現在位置を正確に判定する（中央スナップ対応）
  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;

    if (!hasVisualSlides) {
      if (el.clientWidth <= 0) return;
      const nextIdx = Math.min(
        slides.length - 1,
        Math.max(0, Math.round(el.scrollLeft / el.clientWidth))
      );
      if (nextIdx !== activeIndex) {
        setActiveIndex(nextIdx);
        trackCardView(nextIdx);
      }
      return;
    }

    const containerCenter = el.scrollLeft + el.clientWidth / 2;
    let closestIdx = 0;
    let minDiff = Number.POSITIVE_INFINITY;

    cardRefs.current.forEach((card, idx) => {
      if (!card) return;
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const diff = Math.abs(cardCenter - containerCenter);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = idx;
      }
    });

    if (closestIdx !== activeIndex) {
      setActiveIndex(closestIdx);
      trackCardView(closestIdx);
    }
  };

  const scrollToSlide = (targetIdx: number) => {
    userInteractedRef.current = true;
    const el = scrollContainerRef.current;
    if (!el) return;
    const clamped = Math.min(slides.length - 1, Math.max(0, targetIdx));

    if (hasVisualSlides) {
      const targetCard = cardRefs.current[clamped];
      const destLeft = targetCard
        ? Math.max(0, targetCard.offsetLeft - (el.clientWidth - targetCard.offsetWidth) / 2)
        : 0;
      el.scrollTo({ left: destLeft, behavior: 'smooth' });
    } else {
      el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
    }

    setActiveIndex(clamped);
    trackCardView(clamped);
  };

  const handleImageError = (src: string) => {
    setFailedImages((prev) => ({ ...prev, [src]: true }));
  };

  const markUserInteracted = () => {
    userInteractedRef.current = true;
  };

  // --- ビジュアル付き紙芝居（スマホ1画面完結・Peekカルーセル） ---
  if (hasVisualSlides) {
    return (
      <section className="space-y-2.5" aria-label="スワイプ紙芝居">
        {/* ストーリー型プログレスバー */}
        <div className="flex items-center gap-1 px-0.5" aria-hidden="true">
          {slides.map((slide, idx) => (
            <button
              key={slide.step}
              type="button"
              onClick={() => scrollToSlide(idx)}
              className="flex-1 py-1 group"
              aria-label={`${idx + 1}枚目`}
            >
              <div
                className={`h-1 w-full rounded-full transition-colors duration-300 ${
                  idx === activeIndex
                    ? 'bg-[#2E7D5B]'
                    : idx < activeIndex
                      ? 'bg-[#2E7D5B]/45'
                      : 'bg-slate-200 group-hover:bg-slate-300'
                }`}
              />
            </button>
          ))}
        </div>

        {/* ヘッダー行 */}
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
            <Layers className="w-4 h-4 text-[#2E7D5B]" />
            <span>紙芝居で全体像（全 {slides.length} 枚）</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10.5px] font-bold text-[#236247]">
              横にスワイプ →
            </span>
            <span className="text-[11px] font-mono font-black text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
              {activeIndex + 1}/{slides.length}
            </span>
          </div>
        </div>

        {/* 左右チラ見せ＆中央スナップ 横スクロールトラック */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          onTouchStart={markUserInteracted}
          onPointerDown={markUserInteracted}
          className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-5 px-[7%] gap-3"
        >
          {slides.map((slide, idx) => {
            const isLast = idx === slides.length - 1;
            const summaryText = slide.summary || slide.points[0] || '';
            return (
              <article
                key={slide.step}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className={`snap-center shrink-0 w-[86%] rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col ${
                  expandText ? 'min-h-[416px] h-auto' : 'h-[396px]'
                }`}
              >
                <IssueSlideVisual
                  slide={slide}
                  isActive={idx === activeIndex}
                  onOpenLightbox={
                    slide.doc
                      ? () =>
                          setLightbox({
                            docs: [slide.doc!],
                            index: 0,
                          })
                      : undefined
                  }
                />

                {/* 下半分：短文テキスト帯 */}
                <div className="p-3.5 flex-1 flex flex-col justify-between bg-white min-h-0 gap-2.5">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold text-slate-400">
                        STEP {slide.step}/{slides.length}
                      </span>
                    </div>
                    <h3
                      className={`text-[15.5px] font-black text-slate-900 leading-snug ${
                        expandText ? '' : 'line-clamp-2'
                      }`}
                    >
                      {slide.headline}
                    </h3>
                    {expandText && slide.points.length > 1 ? (
                      <div className="space-y-1.5">
                        {slide.points.map((pt, pIdx) => (
                          <p
                            key={pIdx}
                            className="text-[12.5px] text-slate-700 leading-relaxed"
                          >
                            {pt}
                          </p>
                        ))}
                      </div>
                    ) : (
                      <p
                        className={`text-[12.5px] text-slate-700 leading-relaxed ${
                          expandText ? '' : 'line-clamp-3'
                        }`}
                      >
                        {summaryText}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] text-slate-500 font-medium ${
                        expandText ? 'leading-snug' : 'truncate'
                      }`}
                    >
                      出典：{slide.sourceLabel}
                    </span>
                    {isLast && (
                      <button
                        type="button"
                        onClick={onSwitchToDetail}
                        className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-[10.5px] font-extrabold transition-colors"
                      >
                        <FileText className="w-3 h-3" />
                        <span>くわしく読む</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* コンパクト下部操作バー */}
        <div className="flex items-center justify-between gap-2 px-0.5 pt-0.5">
          <button
            type="button"
            onClick={() => scrollToSlide(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="前のカード"
            className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-full border border-slate-200 bg-white text-[11px] font-bold text-slate-700 disabled:opacity-35 hover:bg-slate-50 transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>前へ</span>
          </button>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="スライド位置">
            {slides.map((slide, idx) => (
              <button
                key={slide.step}
                type="button"
                onClick={() => scrollToSlide(idx)}
                aria-label={`${idx + 1}枚目へ移動`}
                className={`h-1.5 rounded-full transition-all ${
                  idx === activeIndex
                    ? 'w-4 bg-[#2E7D5B]'
                    : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollToSlide(activeIndex + 1)}
            disabled={activeIndex === slides.length - 1}
            aria-label="次のカード"
            className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-full border border-slate-200 bg-white text-[11px] font-bold text-slate-700 disabled:opacity-35 hover:bg-slate-50 transition-colors"
          >
            <span>次へ</span>
            <ChevronRight className="w-3.5 h-3.5" />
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

  // --- フォールバック：従来のテキスト中心カード（水道料金改定等の未ビジュアル化記事用） ---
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
