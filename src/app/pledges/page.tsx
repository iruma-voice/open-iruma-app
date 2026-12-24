import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronLeft, Database } from 'lucide-react';
import { getPledgesData } from '../../lib/pledges';
import PledgesLandingClient from '../../components/pledges/PledgesLandingClient';
import TallyFeedback from '../../components/TallyFeedback';

export const metadata: Metadata = {
  title: '杉島理一郎市長の公約「87.1点」を90秒の紙芝居で検証｜市長公約の検証',
  description:
    '入間市長・杉島理一郎氏は1期目の公約を「87.1点」と自己評価しました（令和6年6月・市公式HP公表）。公式PDFのスクショと議事録から見えた「手続き中心（76.4%）」「二重計上」と暮らしへの影響を全8枚の紙芝居で分かりやすく解説します。',
  alternates: {
    canonical: '/pledges',
  },
  openGraph: {
    title: '入間市長・杉島理一郎氏の公約「87.1点」を一次資料で検証 | いるまオープン議会',
    description:
      '公式PDF原本と議会資料から見えた「点数のカラクリ」と「暮らしへの影響」を全8枚の紙芝居（90秒）で解説。全87項目データベース・詳細レポート14本も公開中。',
    type: 'website',
    images: [{ url: '/images/ogp/top.png', width: 1200, height: 630 }],
  },
};

export default function PledgesPage() {
  const data = getPledgesData();

  if (!data) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <p className="text-sm text-slate-700">
          市長公約検証データが見つかりません。同期スクリプト（npm run sync-pledges）を実行してください。
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 pb-36">
      {/* スティッキーヘッダー */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 h-[60px] flex items-center px-2 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.02)]">
        <Link
          href="/"
          className="mr-1 flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full hover:bg-slate-100 transition-colors"
          aria-label="トップページへ戻る"
        >
          <ChevronLeft className="w-6 h-6 text-slate-700" />
        </Link>
        <div className="flex-1 min-w-0 pr-2">
          <div className="text-[10px] font-bold text-slate-500 truncate">
            入間市長・杉島理一郎氏の公約検証
          </div>
          <h1 className="text-sm font-extrabold text-slate-900 truncate">
            市長公約「87.1点」の紙芝居（90秒）
          </h1>
        </div>
        <Link
          href="/pledges/database"
          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold transition-colors"
        >
          <Database className="w-3 h-3 text-amber-300" />
          <span>全{data.counts.total}項目DB</span>
        </Link>
      </header>

      {/* 一般市民向けLP本体 */}
      <PledgesLandingClient data={data} />

      {/* 参照元明示 ＆ ご意見フォーム */}
      <section className="px-4 mt-4 max-w-xl mx-auto">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 text-[11px] text-slate-600 leading-relaxed">
          <div className="font-bold text-slate-800 mb-1">一次資料・中立検証の基準について</div>
          <p>
            本ページは
            <a
              href={data.officialSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-700 underline underline-offset-2 mx-1"
            >
              {data.officialSourceLabel}
            </a>
            、市議会・委員会の会議録、予算・決算書、および情報公開請求で開示された公文書をもとに作成しています。独自採点・格付け・善悪の断定は行っていません。データ同期日：{data.generatedAt}
          </p>
        </div>
        <TallyFeedback title="市長公約の検証（一般市民向けLP）" />
      </section>
    </main>
  );
}
