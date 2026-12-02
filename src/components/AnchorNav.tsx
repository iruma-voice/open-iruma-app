'use client';

type Heading = {
  id: string;
  label: string;
  rawText: string;
};

export default function AnchorNav({
  headings,
  articleId,
}: {
  headings: Heading[];
  articleId?: string;
}) {
  const scrollTo = (heading: Heading) => {
    // GA4 へ目次クリックイベントを送信
    if (typeof window !== 'undefined') {
      const gtagFn = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
      if (typeof gtagFn === 'function') {
        gtagFn('event', 'click_toc', {
          article_id: articleId || window.location.pathname,
          section_label: heading.label,
        });
      }
    }

    // 見出し側と同じエンコード済み id で対象要素を取得してスクロール
    const element = document.getElementById(heading.id);
    if (element) {
      // 固定ヘッダー分の余白を確保してスクロール
      const y = element.getBoundingClientRect().top + window.scrollY - 130;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <div className="sticky top-[60px] z-40 bg-white border-b border-gray-200 shadow-sm flex overflow-x-auto">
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
