import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronLeft, Database } from 'lucide-react';
import { getPledgesData } from '../../lib/pledges';
import PledgesLandingClient from '../../components/pledges/PledgesLandingClient';
import TallyFeedback from '../../components/TallyFeedback';

export const metadata: Metadata = {
  title: '杉島理一郎市長の公約「87.1点」を紙芝居と一次資料で検証｜市長公約の検証',
  description:
    '入間市長・杉島理一郎氏は1期目の公約を「87.1点」と自己評価しました（令和6年6月・市公式HP公表）。待機児童・公園遊具・給食費・上下水道値上げなど暮らしの実感と公式PDFのズレを全8枚の紙芝居と図解で検証します。',
  alternates: {
    canonical: '/pledges',
  },
  openGraph: {
    title: '入間市長・杉島理一郎氏の公約「87.1点」を一次資料で検証 | いるまオープン議会',
    description:
      '公式PDF原本と議会資料から見えた、子育て・家計の実態と「87.1点」のズレを全8枚の紙芝居と図解で公開。全87項目データベース・詳細レポート14本も収録。',
    type: 'website',
    images: [{ url: '/images/ogp/pledges.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: '入間市長・杉島理一郎氏の公約「87.1点」を一次資料で検証',
    description:
      '水道+35%・待機児童76人・4分館廃止へ。自己評価「87.1点」と暮らしの実感のズレを全8枚の紙芝居と公文書で検証します。',
    images: ['/images/ogp/pledges.png'],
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
      {/* スティッキーヘッダー（タイトル重複を避けて1行に簡潔化） */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 h-[52px] flex items-center px-2 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.02)]">
        <Link
          href="/"
          className="mr-1 flex items-center justify-center min-w-[40px] min-h-[40px] rounded-full hover:bg-slate-100 transition-colors"
          aria-label="トップページへ戻る"
        >
          <ChevronLeft className="w-5 h-5 text-slate-700" />
        </Link>
        <div className="flex-1 min-w-0 pr-2">
          <div className="text-xs font-extrabold text-slate-800 truncate">
            市長公約の検証
          </div>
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
