import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowRight,
  ChevronLeft,
  ExternalLink,
  FileText,
  GitCompareArrows,
  Landmark,
  BookOpen,
} from 'lucide-react';
import { getPledgeById, getPledgesData } from '../../../lib/pledges';
import type { CarryoverStatus } from '../../../types/pledges';
import TallyFeedback from '../../../components/TallyFeedback';

const CARRYOVER_LABELS: Record<CarryoverStatus, string> = {
  completed_in_term1: '1期目完了扱い',
  modified: '表現変更・再編',
  dropped: '未引き継ぎ・脱落',
  carried_over: '継続引き継ぎ',
};

export async function generateStaticParams() {
  const data = getPledgesData();
  if (!data) return [];
  return data.pledges.map((item) => ({ id: item.pledge_id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const pledge = getPledgeById(id);
  if (!pledge) return {};

  const desc = pledge.output_vs_outcome_note.slice(0, 140);
  return {
    title: `${pledge.pledge_id} ${pledge.title}`,
    description: desc,
    alternates: { canonical: `/pledges/${pledge.pledge_id}` },
    openGraph: {
      title: `${pledge.pledge_id} ${pledge.title} | 市長公約の検証`,
      description: desc,
      type: 'article',
      images: [{ url: '/images/ogp/pledges-database.png', width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${pledge.pledge_id} ${pledge.title} | 市長公約の検証`,
      description: desc,
      images: ['/images/ogp/pledges-database.png'],
    },
  };
}

export default async function PledgeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = getPledgesData();
  if (!data) notFound();

  const pledge = data.pledges.find((p) => p.pledge_id === id);
  if (!pledge) notFound();

  const themeLabels = data.lifeThemes
    .filter((t) => pledge.lifeThemes.includes(t.id))
    .map((t) => t.label);

  const linkedReports = data.reports.filter((r) =>
    pledge.analysis_slugs.includes(r.slug)
  );

  const relatedTerm2 = data.pledges.filter((p) =>
    pledge.term2_related_ids.includes(p.pledge_id)
  );
  const relatedTerm1 = data.pledges.filter((p) =>
    pledge.continued_from_term1_ids.includes(p.pledge_id)
  );

  return (
    <main className="min-h-screen bg-gray-50 pb-36">
      {/* ヘッダー */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-slate-200/70 h-[60px] flex items-center px-2 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.02)]">
        <Link
          href="/pledges"
          className="mr-1 flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full hover:bg-slate-100 transition-colors"
          aria-label="市長公約の検証一覧へ戻る"
        >
          <ChevronLeft className="w-6 h-6 text-slate-700" />
        </Link>
        <div className="flex-1 min-w-0 pr-2">
          <div className="text-[10px] font-bold text-slate-500 truncate">
            {pledge.term === 'term1' ? '1期目（RISE UP宣言）' : '2期目（市政改革3本柱）'} / {pledge.pledge_id}
          </div>
          <h1 className="text-xs font-extrabold text-slate-900 truncate">
            {pledge.title}
          </h1>
        </div>
        <Link
          href="/pledges/database"
          className="shrink-0 inline-flex items-center px-2.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold transition-colors"
        >
          全87項目DB
        </Link>
      </header>

      <div className="p-4 space-y-5">
        {/* 基本情報ヘッダーカード */}
        <section className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="flex flex-wrap items-center gap-1.5 mb-2">
            <span className="font-mono text-[11px] font-bold bg-slate-900 text-white px-2 py-0.5 rounded">
              {pledge.pledge_id}
            </span>
            <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
              {pledge.category}
            </span>
            {pledge.term2_carryover_status && (
              <span className="text-[10px] font-bold bg-indigo-50 text-indigo-900 border border-indigo-200 px-2 py-0.5 rounded">
                2期目：{CARRYOVER_LABELS[pledge.term2_carryover_status]}
              </span>
            )}
          </div>
          <h2 className="text-base font-extrabold text-slate-900 leading-snug mb-3">
            {pledge.title}
          </h2>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {themeLabels.map((label) => (
              <span
                key={label}
                className="text-[10px] font-medium bg-slate-50 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full"
              >
                {label}
              </span>
            ))}
          </div>
          <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
            <span>基準時点：{pledge.asOf}</span>
            <a
              href={pledge.officialSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-sky-700 hover:underline"
            >
              <span>市公式ページ</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </section>

        {/* 並列比較カード（左/上：市の公式記載、右/下：確認された事実） */}
        <div className="grid grid-cols-1 gap-4">
          {/* 市の公式記載 */}
          <section className="bg-white border border-slate-200 border-t-4 border-t-sky-600 rounded-2xl p-4 shadow-xs">
            <h3 className="text-sm font-extrabold text-slate-900 mb-3 flex items-center gap-1.5">
              <Landmark className="w-4 h-4 text-sky-700" />
              <span>市の公式記載（公約本文・進捗・自己評価）</span>
            </h3>

            <div className="space-y-3 text-xs leading-relaxed text-slate-800">
              <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-3">
                <div className="text-[10px] font-bold text-sky-900 mb-1">進捗区分・自己評価</div>
                <div className="font-bold text-slate-900">{pledge.city_status}</div>
                {pledge.city_self_eval && (
                  <p className="text-[11px] text-slate-700 mt-1">{pledge.city_self_eval}</p>
                )}
              </div>

              <div>
                <div className="text-[11px] font-bold text-slate-600 mb-1">当初公約の記載</div>
                <p className="whitespace-pre-line bg-slate-50 rounded-xl p-3 border border-slate-100">
                  {pledge.original_text}
                </p>
              </div>

              {pledge.original_2020_diff && (
                <div>
                  <div className="text-[11px] font-bold text-slate-600 mb-1">
                    2020年公約集・過去資料との比較
                  </div>
                  <p className="whitespace-pre-line text-[11px] bg-slate-50 rounded-xl p-3 border border-slate-100 text-slate-700">
                    {pledge.original_2020_diff}
                  </p>
                </div>
              )}

              <div>
                <div className="text-[11px] font-bold text-slate-600 mb-1">
                  市が挙げた取組状況（公式PDF）
                </div>
                <p className="whitespace-pre-line bg-slate-50 rounded-xl p-3 border border-slate-100">
                  {pledge.city_evidence}
                </p>
              </div>
            </div>
          </section>

          {/* 確認された事実・やったこと vs 暮らしへの結果 */}
          <section className="bg-white border border-slate-200 border-t-4 border-t-slate-800 rounded-2xl p-4 shadow-xs">
            <h3 className="text-sm font-extrabold text-slate-900 mb-3 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-slate-700" />
              <span>確認された事実（やったこと vs 暮らしへの結果）</span>
            </h3>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs leading-relaxed text-slate-800 whitespace-pre-line">
              {pledge.output_vs_outcome_note}
            </div>
            <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">
              ※ 編集者による独自採点・格付けは行わず、市公式PDFに記載された「やったこと（実施作業）」と、議事録・予算書・開示資料で確認された「暮らしへの結果・その後の経過」を並べて整理しています。
            </p>
          </section>
        </div>

        {/* 1期目↔2期目 相互接続 */}
        {(relatedTerm2.length > 0 || relatedTerm1.length > 0) && (
          <section className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <h3 className="text-sm font-extrabold text-slate-900 mb-3 flex items-center gap-1.5">
              <GitCompareArrows className="w-4 h-4 text-slate-600" />
              <span>{pledge.term === 'term1' ? '対応する2期目公約' : '引き継ぎ元の1期目公約'}</span>
            </h3>
            <div className="space-y-2">
              {(pledge.term === 'term1' ? relatedTerm2 : relatedTerm1).map((rel) => (
                <Link
                  key={rel.pledge_id}
                  href={`/pledges/${rel.pledge_id}`}
                  className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] font-bold text-slate-600">
                      {rel.pledge_id}
                    </span>
                    <div className="text-xs font-bold text-slate-900 leading-snug">
                      {rel.title}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 深掘り検証レポート */}
        {linkedReports.length > 0 && (
          <section className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <h3 className="text-sm font-extrabold text-slate-900 mb-3 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-slate-600" />
              <span>この項目を含む深掘り検証レポート</span>
            </h3>
            <div className="space-y-2">
              {linkedReports.map((report) => (
                <Link
                  key={report.slug}
                  href={`/pledges/reports/${report.slug}`}
                  className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-[10px] text-slate-300">{report.groupLabel}</div>
                    <div className="text-xs font-bold leading-snug">{report.title}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 shrink-0" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 関連する地域課題・予算・開示資料 */}
        {(pledge.related_issues.length > 0 ||
          pledge.related_budget_docs.length > 0 ||
          pledge.related_disclosures.length > 0) && (
          <section className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-4">
            {pledge.related_issues.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-slate-700 mb-2">関連する地域課題記事</h3>
                <ul className="space-y-1.5">
                  {pledge.related_issues.map((doc, idx) => (
                    <li key={`${doc.title}-${idx}`} className="text-xs">
                      {doc.url ? (
                        <Link
                          href={doc.url}
                          className="text-sky-700 font-bold underline underline-offset-2 hover:text-sky-900"
                        >
                          {doc.title}
                        </Link>
                      ) : (
                        <span className="text-slate-600">{doc.title}（未公開資料）</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {pledge.related_budget_docs.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-slate-700 mb-2">関連する予算・行政評価資料</h3>
                <ul className="space-y-1.5">
                  {pledge.related_budget_docs.map((doc, idx) => (
                    <li key={`${doc.title}-${idx}`} className="text-xs">
                      {doc.url && doc.url.startsWith('/') ? (
                        <Link
                          href={doc.url}
                          className="text-sky-700 font-bold underline underline-offset-2 hover:text-sky-900"
                        >
                          {doc.title}
                        </Link>
                      ) : doc.url ? (
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sky-700 underline underline-offset-2 inline-flex items-center gap-1"
                        >
                          <span>{doc.title}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-slate-600">{doc.title}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {pledge.related_disclosures.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-slate-700 mb-2">参照した情報公開請求資料</h3>
                <ul className="list-disc list-inside space-y-1 text-xs text-slate-600">
                  {pledge.related_disclosures.map((ref, idx) => (
                    <li key={`${ref.title}-${idx}`}>{ref.title}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* 一覧へ戻る */}
        <Link
          href="/pledges"
          className="flex items-center justify-center gap-1.5 w-full py-3 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-800 hover:bg-slate-50 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>市長公約の検証一覧へ戻る</span>
        </Link>

        <TallyFeedback title={`公約詳細: ${pledge.pledge_id} ${pledge.title}`} />
      </div>
    </main>
  );
}
