'use client';

import { sendGtagEvent } from '../lib/analytics';

type Heading = {
  id: string;
  label: string;
  rawText: string;
};

/**
 * 記事詳細ページの目次（H2 アンカー）ナビゲーションを表示する。
 */
export default function AnchorNav({
  headings,
  articleId,
  stickyTopClass = 'top-[60px]',
  scrollOffset = 130,
}: {
  headings: Heading[];
  articleId?: string;
  stickyTopClass?: string;
  scrollOffset?: number;
}) {
  const scrollTo = (heading: Heading) => {
    // GA4 へ目次クリックイベントを送信
    sendGtagEvent('click_toc', {
      article_id: articleId || window.location.pathname,
      section_label: heading.label,
    });

    // 見出し側と同じエンコード済み id で対象要素を取得してスクロール
    const element = document.getElementById(heading.id);
    if (element) {
      // 固定ヘッダー分の余白を確保してスクロール
      const y = element.getBoundingClientRect().top + window.scrollY - scrollOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <div className={`sticky ${stickyTopClass} z-30 bg-white border-b border-gray-200 shadow-sm flex overflow-x-auto`}>
      {headings.map((heading, index) => (
        <button
          key={heading.id}
          onClick={() => scrollTo(heading)}
          className={`flex-none min-w-[80px] px-3 py-3 text-sm font-bold text-gray-700 bg-white hover:bg-gray-50 active:bg-gray-100 transition-colors border-r border-gray-100 ${
            index === headings.length - 1 ? 'border-r-0' : ''
          }`}
        >
          {heading.label}
        </button>
      ))}
    </div>
  );
}
