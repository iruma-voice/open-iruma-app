import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { getPledgesData, getReportBySlug } from '../../../../lib/pledges';
import AnchorNav from '../../../../components/AnchorNav';
import MarkdownRenderer from '../../../../components/MarkdownRenderer';
import TallyFeedback from '../../../../components/TallyFeedback';

export async function generateStaticParams() {
  const data = getPledgesData();
  if (!data) return [];
  return data.reports.map((report) => ({ slug: report.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const report = getReportBySlug(slug);
  if (!report) return {};

  return {
    title: report.title,
    description: report.summary,
    alternates: { canonical: `/pledges/reports/${report.slug}` },
    openGraph: {
      title: `${report.title} | 市長公約の検証`,
      description: report.summary,
      type: 'article',
      images: [{ url: '/images/ogp/pledges-database.png', width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${report.title} | 市長公約の検証`,
      description: report.summary,
      images: ['/images/ogp/pledges-database.png'],
    },
  };
}

export default async function PledgeReportDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const report = getReportBySlug(slug);
  if (!report) notFound();

  // H2 見出しを目次アンカーへ抽出（既存 /issues/[id] と同形式）
  const headingRegex = /^##\s+(.*)$/gm;
  const headings: Array<{ id: string; label: string; rawText: string }> = [];
  let match: RegExpExecArray | null;
  while ((match = headingRegex.exec(report.content)) !== null) {
    const rawText = match[1].trim();
    let label = rawText.replace(/[【】]/g, '');
    if (label.includes('：')) {
      label = label.split('：')[0].trim();
    }
    headings.push({ id: encodeURIComponent(rawText), label, rawText });
  }

  return (
    <main className="min-h-screen bg-white pb-[160px]">
      {/* ヘッダー */}
      <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-xl border-b border-slate-100 h-[60px] flex items-center px-2 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.02)]">
        <Link
          href="/pledges"
          className="mr-1 flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full hover:bg-slate-100 transition-colors"
          aria-label="市長公約の検証一覧へ戻る"
        >
          <ChevronLeft className="w-6 h-6 text-slate-700" />
        </Link>
        <div className="flex-1 min-w-0 pr-2">
          <div className="text-[10px] font-bold text-slate-500 truncate">
            {report.groupLabel}
            {report.updated ? ` / 更新: ${report.updated}` : ''}
          </div>
          <h1 className="text-xs font-extrabold text-slate-900 truncate">
            {report.title}
          </h1>
        </div>
        <Link
          href="/pledges/database"
          className="shrink-0 inline-flex items-center px-2.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold transition-colors"
        >
          全87項目DB
        </Link>
      </header>

      {/* 関連公約 ID チップ */}
      {report.relatedPledgeIds.length > 0 && (
        <section className="px-4 pt-3 pb-2 bg-slate-50 border-b border-slate-200">
          <div className="text-[10px] font-bold text-slate-600 mb-1.5">
            対象・関連公約（タップで個別詳細へ）
          </div>
          <div className="flex flex-wrap gap-1.5">
            {report.relatedPledgeIds.map((pid) => (
              <Link
                key={pid}
                href={`/pledges/${pid}`}
                className="font-mono text-[10px] font-bold bg-white border border-slate-300 text-slate-800 px-2 py-0.5 rounded hover:bg-slate-900 hover:text-white transition-colors"
              >
                {pid}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 目次アンカー */}
      {headings.length > 0 && (
        <AnchorNav
          headings={headings}
          articleId={`pledge-report-${report.slug}`}
          stickyTopClass="top-[60px]"
          scrollOffset={130}
        />
      )}

      {/* 本文（既存 MarkdownRenderer をそのまま再利用） */}
      <article
        data-article-content="true"
        className="p-5 prose prose-slate prose-blockquote:not-italic prose-blockquote:font-normal max-w-none text-gray-800 text-sm leading-relaxed break-words overflow-x-auto"
      >
        <MarkdownRenderer content={report.content} />
      </article>

      {/* 下部導線・フィードバック */}
      <div className="px-5 pb-8 space-y-4">
        <Link
          href="/pledges"
          className="flex items-center justify-center gap-1.5 w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>市長公約の検証一覧へ戻る</span>
        </Link>
        <TallyFeedback title={`公約検証レポート: ${report.title}`} />
      </div>
    </main>
  );
}
