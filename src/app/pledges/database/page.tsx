import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronLeft, ExternalLink } from 'lucide-react';
import { getPledgesData } from '../../../lib/pledges';
import PledgesPortalClient from '../../../components/pledges/PledgesPortalClient';
import TallyFeedback from '../../../components/TallyFeedback';

export const metadata: Metadata = {
  title: '市長公約 全87項目データベース・詳細レポート',
  description:
    '入間市（杉島理一郎市長）の1期目「RISE UP宣言」72項目および2期目「市政改革3本柱」15項目の全87項目と、詳細検証レポート14本を検索・絞り込みできる一次資料データベースです。',
  alternates: {
    canonical: '/pledges/database',
  },
  openGraph: {
    title: '市長公約 全87項目データベース・詳細レポート | いるまオープン議会',
    description:
      '全87項目の公式記載と検証ファクト、14本の詳細分析レポートを検索・フィルタできる専門層向けデータベース。',
    type: 'website',
    images: [{ url: '/images/ogp/pledges-database.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: '市長公約 全87項目データベース・詳細レポート | いるまオープン議会',
    description:
      '1期目72項目＋2期目15項目の公式記載・検証ファクト・詳細レポート14本を検索できる一次資料データベース。',
    images: ['/images/ogp/pledges-database.png'],
  },
};

export default function PledgesDatabasePage() {
  const data = getPledgesData();

  if (!data) {
    return (
      <main className="min-h-screen bg-gray-50 p-6">
        <p className="text-sm text-gray-700">
          市長公約検証データが見つかりません。同期スクリプト（npm run sync-pledges）を実行してください。
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 pb-36">
      {/* スティッキーヘッダー */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-slate-200/70 h-[60px] flex items-center px-2 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.02)]">
        <Link
          href="/pledges"
          className="mr-1 flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full hover:bg-slate-100 transition-colors"
          aria-label="市長公約の解説LPへ戻る"
        >
          <ChevronLeft className="w-6 h-6 text-slate-700" />
        </Link>
        <div className="flex-1 min-w-0 pr-2">
          <div className="text-[10px] font-bold text-slate-500 truncate">
            一次資料ベース・専門検証データベース
          </div>
          <h1 className="text-sm font-extrabold text-slate-900 truncate">
            全{data.counts.total}項目データベース・レポート
          </h1>
        </div>
        <a
          href={data.officialSourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold transition-colors"
        >
          <span>市公式</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </header>

      {/* メインデータベース（URLクエリ連携のためSuspenseでラップ） */}
      <Suspense
        fallback={
          <div className="px-4 py-10 text-center text-xs text-slate-500">
            データベースを読み込んでいます…
          </div>
        }
      >
        <PledgesPortalClient data={data} />
      </Suspense>

      {/* 参照元明示 */}
      <section className="px-4 mt-8 max-w-2xl mx-auto">
        <div className="bg-white border border-slate-200 rounded-xl p-4 text-[11px] text-slate-600 leading-relaxed">
          <div className="font-bold text-slate-800 mb-1">一次資料・基準時点について</div>
          <p>
            本データベースは
            <a
              href={data.officialSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-700 underline underline-offset-2 mx-1"
            >
              {data.officialSourceLabel}
            </a>
            、市議会・委員会の会議録、予算・決算書、および情報公開請求で開示された公文書をもとに作成しています。独自採点・格付け・信号機判定は行っていません。データ同期日：{data.generatedAt}
          </p>
        </div>
        <TallyFeedback title="市長公約の検証（全87項目データベース）" />
      </section>
    </main>
  );
}
