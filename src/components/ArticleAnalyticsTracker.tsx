'use client';

import { useEffect, useRef } from 'react';

interface ArticleAnalyticsTrackerProps {
  articleId: string;
  articleTitle: string;
}

const SCROLL_THRESHOLDS = [25, 50, 75, 90] as const;

/**
 * window.gtag が利用可能な場合に GA4 カスタムイベントを送信する。
 */
function sendGtagEvent(eventName: string, params: Record<string, string | number>) {
  if (typeof window === 'undefined') return;
  const gtagFn = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtagFn === 'function') {
    gtagFn('event', eventName, params);
  }
}

/**
 * 記事詳細ページのスクロール深度・外部議事録リンク・関連課題リンクのクリックを GA4 へ送信する。
 */
export default function ArticleAnalyticsTracker({
  articleId,
  articleTitle,
}: ArticleAnalyticsTrackerProps) {
  const firedThresholdsRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    // 記事が切り替わった場合は計測済み閾値をリセット
    firedThresholdsRef.current = new Set();

    let rafId: number | null = null;

    const checkScrollDepth = () => {
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight <= 0) return;

      const viewedBottom = window.scrollY + window.innerHeight;
      const percent = Math.min(100, Math.round((viewedBottom / docHeight) * 100));

      for (const threshold of SCROLL_THRESHOLDS) {
        if (percent >= threshold && !firedThresholdsRef.current.has(threshold)) {
          firedThresholdsRef.current.add(threshold);
          sendGtagEvent('scroll_depth', {
            article_id: articleId,
            article_title: articleTitle,
            percent_scrolled: threshold,
          });
        }
      }
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        checkScrollDepth();
      });
    };

    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a');
      if (!anchor) return;

      // 記事本文コンテナ内のリンククリックのみを対象にする
      if (!anchor.closest('[data-article-content="true"]')) return;

      const rawHref = anchor.getAttribute('href') || '';
      if (!rawHref) return;

      if (rawHref.startsWith('http')) {
        // 外部リンク（市議会会議録・開示公文書 Drive 等）のクリックを計測
        try {
          const parsedUrl = new URL(anchor.href);
          if (parsedUrl.origin !== window.location.origin) {
            sendGtagEvent('click_minutes_link', {
              article_id: articleId,
              article_title: articleTitle,
              link_url: anchor.href,
              link_text: (anchor.textContent || '').trim().slice(0, 80),
            });
          }
        } catch {
          // 不正 URL はスキップ
        }
        return;
      }

      if (rawHref.startsWith('/issues/')) {
        sendGtagEvent('click_related_issue', {
          article_id: articleId,
          target_path: rawHref,
        });
      }
    };

    // 初回描画時点で短い記事が既に 25% 以上見えている場合にも対応
    checkScrollDepth();

    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('click', handleClick);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('click', handleClick);
    };
  }, [articleId, articleTitle]);

  return null;
}
