'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Baby,
  Building2,
  Check,
  Copy,
  Database,
  Layers,
  Scale,
  Share2,
  ShieldCheck,
  Sparkles,
  Trees,
  Wallet,
} from 'lucide-react';
import type { PledgesData } from '../../types/pledges';
import type { EasyViewSlide } from '../../types/issue-easy-view';
import IssueSwipeDeck from '../issues/IssueSwipeDeck';

// 紙芝居 全8枚（スマホ90秒完読モデル・公式PDF実物スクショ＋フラット図解）
const PLEDGE_STORY_SLIDES: EasyViewSlide[] = [
  {
    step: 1,
    tag: '前提｜誰の何の点数？',
    headline: '入間市長・杉島理一郎氏は、1期目の公約を「87.1点」と自己評価しました',
    points: [
      '対象は2020年就任時の1期目公約「RISE UP宣言」（全72項目）。',
      '任期末の令和6年6月、市長側が100点満点で自己採点し、市公式HPで公表した数字です。',
    ],
    visual: {
      image: '/images/pledges/slide-01-self-eval.jpg',
      alt: '入間市公式PDF「市長公約【1期目】自己評価（令和6年6月3日・入間市長 杉島理一郎）」表紙と87.1点表',
      stageStyle: 'document',
      motion: {
        type: 'doc_highlight',
        aspectRatio: '960 / 679',
        caption: '市公式PDF原本（※強調マーカーは編集部で追加）',
        highlightRects: [
          { topPct: 79, leftPct: 86, widthPct: 10, heightPct: 6 },
          { topPct: 83, leftPct: 30, widthPct: 19, heightPct: 5 },
        ],
      },
    },
    doc: {
      image: '/images/pledges/slide-01-self-eval.jpg',
      shortTitle: '1期目 自己評価表紙（R6.6）',
      title: '市長公約【1期目】自己評価（令和6年6月3日公表・p.1）',
      source: '入間市公式PDF（shityoukouyakuzikohyouka-R606.pdf）p.1',
      note: '総合評点「87点／100満点（表内合計87.1点）」、発行者「入間市長 杉島 理一郎」と明記されています。',
      orientation: 'landscape',
    },
    sourceLabel:
      '入間市公式PDF「市長公約【1期目】自己評価（shityoukouyakuzikohyouka-R606.pdf）」p.1（令和6年6月3日公表）',
  },
  {
    step: 2,
    tag: '暮らしへの影響',
    headline: '一方で、水道+35%・下水道+33%・4分館廃止・待機児童76人が進行。あなたの暮らしも87点ですか？',
    points: [
      '新市役所（129億円・増額上限なし）や公園・駅北口整備（19億円超）が進む裏で、家計負担と身近な施設の縮小が決定・進行しています。',
      '窓口手数料1.5倍（200→300円）や地区体育館の有料化も可決されました。',
    ],
    visual: {
      image: '/images/pledges/slide-02-life-contrast.jpg',
      alt: '進む大型事業・広報投資と、同時進行する家計負担増・施設縮小の対比図',
      stageStyle: 'illustration',
    },
    sourceLabel:
      '入間市予算書・議会可決議案・R7.11待機児童市公表資料（各根拠は全87項目DBに収録）',
  },
  {
    step: 3,
    tag: '核心｜ズレの正体',
    headline: '議事録と公文書を調べると、完了の76.4%は「暮らしの改善」ではなく「役所の作業が終わっただけ」でした',
    points: [
      '1期目全72項目を精査すると、55項目（76.4%）が計画策定・条例制定・課の設置・イベント開催など役所の作業実績のみで評価されています。',
      '市民の暮らしが実際に良くなったか（成果）は、多くの項目で評価基準に入っていません。',
    ],
    visual: {
      image: '/images/pledges/slide-03-process-vs-outcome.jpg',
      alt: '全72項目のうち76.4%が手続き・作業のみで評価されていることを示す図解',
      stageStyle: 'illustration',
    },
    sourceLabel:
      '入間市公式PDF「1期目公約進捗（R6.4）」および議会答弁の全72項目精査（横断分析 CROSS-01）',
  },
  {
    step: 4,
    tag: '実態①｜空き家対策',
    headline: '例① 空き家対策：市公式は「A完了（4点）」。しかし公文書では任期中の新規登録0件・成約0件',
    points: [
      '市公式PDFでは、条例制定や計画策定などを理由に「A完了（4点）」と評価しています。',
      'しかし開示資料（R2.4〜R6.8）では新規登録・成約とも0件。R6.6本会議でも部長が「登録物件数ゼロ件」と答弁しています。',
    ],
    visual: {
      image: '/images/pledges/slide-04-akiya-pdf.jpg',
      alt: '入間市公式PDF「政策宣言の進捗（R6.4）」p.4より「②空き家対策の充実：A完了 4点」の抜粋',
      stageStyle: 'document',
      motion: {
        type: 'doc_highlight',
        aspectRatio: '960 / 145',
        caption: '市公式PDF抜粋（※強調マーカーは編集部で追加）',
        highlightRects: [
          { topPct: 42, leftPct: 85, widthPct: 12, heightPct: 24 },
        ],
      },
    },
    doc: {
      image: '/images/pledges/slide-04-akiya-pdf.jpg',
      shortTitle: '政策進捗p.4：空き家対策',
      title: '政策宣言の進捗（令和6年4月現在・p.4抜粋）：②空き家対策の充実',
      source: '入間市公式PDF（kouyaku-shinchoku-seisaku-R0604.pdf）p.4',
      note: '「空き家バンクにおける需要と供給のマッチングが十分ではないため-1点」と注記しつつ、「A 完了・4点」と判定されています。',
      orientation: 'landscape',
    },
    sourceLabel:
      '入間市公式PDF「政策宣言の進捗（kouyaku-shinchoku-seisaku-R0604.pdf）」p.4／開示資料・R6.6本会議',
  },
  {
    step: 5,
    tag: '実態②｜条例・納税',
    headline: '例② 迷惑防止条例は未制定のまま「5点」。例③ 企業版ふるさと納税は予算4,592万円に実績300万円で「5点」',
    points: [
      '迷惑防止条例：悪臭・騒音等を対象とする包括的な条例は未制定のまま、別の2条例と要綱改正で減点なしの満点5点。',
      '企業版ふるさと納税：「寄附は5件」の件数記載のみで満点5点。実際の寄附額は予算比6.5%（300万円）でした。',
    ],
    visual: {
      image: '/images/pledges/slide-05-two-cases-pdf.jpg',
      alt: '入間市公式PDF「政策宣言の進捗（R6.4）」p.4迷惑防止条例（A完了5点）およびp.3企業版ふるさと納税（A完了5点）の抜粋',
      stageStyle: 'document',
      motion: {
        type: 'doc_highlight',
        aspectRatio: '960 / 253',
        caption: '市公式PDF抜粋（※強調マーカーは編集部で追加）',
        highlightRects: [
          { topPct: 19, leftPct: 85, widthPct: 12, heightPct: 13 },
          { topPct: 68, leftPct: 85, widthPct: 12, heightPct: 13 },
        ],
      },
    },
    doc: {
      image: '/images/pledges/slide-05-two-cases-pdf.jpg',
      shortTitle: '政策進捗p.3・p.4抜粋',
      title: '政策宣言の進捗（令和6年4月現在・p.4 ＆ p.3抜粋）',
      source: '入間市公式PDF（kouyaku-shinchoku-seisaku-R0604.pdf）p.3・p.4',
      note: '上段：迷惑防止条例の制定（A完了・5点）。下段：企業版ふるさと納税の推進（寄附は5件と記載しA完了・5点）。',
      orientation: 'landscape',
    },
    sourceLabel:
      '入間市公式PDF「政策宣言の進捗（kouyaku-shinchoku-seisaku-R0604.pdf）」p.3・p.4／決算書・議会答弁',
  },
  {
    step: 6,
    tag: '点数のカラクリ',
    headline: '採点ルール自体も高得点になる仕組みでした。同じ9条例を二重カウント（22点分）、訪問回数が政策の2.5倍',
    points: [
      '条例宣言9本と政策宣言の再掲9項目を両方採点しており、実質63項目を72項目として計算（満点100点中22点分が重複）。',
      '訪問件数で測る行動宣言（10点）は政策の2.5倍の配点。開示文書では現場訪問の49%が地域の祭りや式典等でした。',
    ],
    visual: {
      image: '/images/pledges/slide-06-score-structure.jpg',
      alt: '87.1点の内訳分解図：同じ9条例の二重計上約20点分、訪問回数10点分、その他の政策57.1点',
      stageStyle: 'illustration',
    },
    sourceLabel:
      '入間市公式PDF「市長公約【1期目】自己評価（shityoukouyakuzikohyouka-R606.pdf）」p.1-2／情報公開開示文書（№121）',
  },
  {
    step: 7,
    tag: '現在地｜2期目',
    headline: '1期目で未完了だった20件のうち75%（15件）は2期目公約から消滅。点数評価も廃止されました',
    points: [
      '2期目「市政改革3本柱」は15項目へ縮小。未完了15件は欄外に「総合計画で継続」と1行記されたのみで個別検証から外れました。',
      '令和8年4月公表の2期目進捗表では、A〜D評価や点数列そのものが廃止されています。',
    ],
    visual: {
      image: '/images/pledges/slide-07-term2-pdf.jpg',
      alt: '入間市公式PDF「杉島市長公約 2期目 市政改革3本柱 取組状況（令和8年4月1日現在）」上部および最下部注記の抜粋',
      stageStyle: 'document',
      motion: {
        type: 'doc_highlight',
        aspectRatio: '960 / 343',
        caption: '2期目公式PDF抜粋（※強調マーカーは編集部で追加）',
        highlightRects: [
          { topPct: 86, leftPct: 3, widthPct: 62, heightPct: 8 },
        ],
      },
    },
    doc: {
      image: '/images/pledges/slide-07-term2-pdf.jpg',
      shortTitle: '2期目 進捗表（R8.4）抜粋',
      title: '杉島市長公約 2期目 市政改革3本柱 取組状況（令和8年4月1日現在・p.1抜粋）',
      source: '入間市公式PDF（Kouyaku_2_20260401.pdf）p.1',
      note: 'A〜Dの評価欄や点数列はなくなり、最下部に「※1期目の市長公約は、2期目においては総合計画に基づく各種施策として継続して取り組んでおります。」と1行のみ記載されています。',
      orientation: 'landscape',
    },
    sourceLabel:
      '入間市公式PDF「杉島市長公約 2期目 市政改革3本柱 取組状況（Kouyaku_2_20260401.pdf）」p.1（令和8年4月公表）',
  },
  {
    step: 8,
    tag: '問い＆次の一手',
    headline: '「手続きの完了」で作られた87.1点。あなたはどう見ますか？',
    points: [
      '値上げや施設再編を「将来の財政のため」と見るか「負担増」と見るかの価値判断は、市民一人ひとりに委ねられます。',
      '全87項目（1期目72＋2期目15）の公約原文・一次資料の根拠・詳細レポート14本をすべて公開しています。',
    ],
    visual: {
      image: '/images/pledges/slide-08-closing.jpg',
      alt: '公文書で確かめた3つの事実（76.4%・22点分・75%）と全87項目データベースへの案内',
      stageStyle: 'illustration',
    },
    sourceLabel:
      'いるまオープン議会 市長公約検証プロジェクト（一次資料・議事録・開示公文書ベース）',
  },
];

// 暮らしテーマ6種アイコンマップ
const THEME_ICON_MAP: Record<string, typeof Baby> = {
  childcare_edu: Baby,
  tax_finance: Wallet,
  facilities_parks: Trees,
  safety_welfare: ShieldCheck,
  economy_dx: Sparkles,
  politics_trust: Building2,
};

export default function PledgesLandingClient({ data }: { data: PledgesData }) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  const shareUrl = 'https://open-iruma-app.vercel.app/pledges';
  const shareText =
    '入間市長・杉島理一郎氏の1期目公約「87.1点」を一次資料で検証。90秒の紙芝居で要点と全87項目の根拠を公開中｜いるまオープン議会';

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // クリップボード非対応環境では何もしない
    }
  };

  return (
    <div className="w-full pb-8">
      {/* =====================================================================
          冒頭：簡潔な前提ヘッダー（誰の・いつの・何の検証かを1画面冒頭で明示）
      ===================================================================== */}
      <section className="bg-white border-b border-slate-200 px-4 pt-5 pb-4">
        <div className="max-w-xl mx-auto">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide bg-slate-900 text-white px-2.5 py-1 rounded-full mb-2.5">
            <Scale className="w-3.5 h-3.5 text-amber-300" />
            <span>一次資料検証｜入間市長・杉島理一郎氏の公約</span>
          </div>
          <h2 className="text-[20px] sm:text-[23px] font-extrabold tracking-tight text-slate-900 leading-snug mb-1.5">
            杉島理一郎市長の公約「87.1点」を一次資料で検証
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            2020年就任・現在2期目の市長公約について、公式PDF・議事録・開示公文書から分かった要点を<strong>全8枚の紙芝居（約90秒）</strong>にまとめました。
          </p>
        </div>
      </section>

      {/* =====================================================================
          主役：横スワイプ紙芝居（全8枚・既存 IssueSwipeDeck を活用）
      ===================================================================== */}
      <div className="px-4 pt-5 max-w-xl mx-auto">
        <IssueSwipeDeck
          articleId="mayor-pledges-story"
          slides={PLEDGE_STORY_SLIDES}
          onSwitchToDetail={() => router.push('/pledges/database')}
        />
      </div>

      {/* =====================================================================
          下部：最小限の導線（全87項目DB ＋ テーマチップ6種 ＋ 1行注記 ＋ シェア）
      ===================================================================== */}
      <section className="px-4 pt-6 max-w-xl mx-auto space-y-5">
        {/* 全87項目データベースへのメイン導線 */}
        <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-800">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300 mb-1.5">
            <Database className="w-3.5 h-3.5" />
            <span>すべての根拠を確認する</span>
          </div>
          <h3 className="text-base font-extrabold leading-snug mb-1.5">
            全87項目データベース・詳細レポート14本
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed mb-3.5">
            1期目72項目・2期目15項目の公約原文、市議会議事録・開示公文書による検証、87.1点の詳細分解をすべて公開しています。
          </p>
          <Link
            href="/pledges/database"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-sm font-extrabold transition-colors"
          >
            <span>全87項目データベースを開く</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 気になるテーマから探す（6カテゴリチップ） */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <h3 className="text-sm font-extrabold text-slate-900 mb-2.5">
            気になるテーマから公約を探す
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {data.lifeThemes.slice(0, 6).map((theme) => {
              const Icon = THEME_ICON_MAP[theme.id] || Layers;
              return (
                <Link
                  key={theme.id}
                  href={`/pledges/database?theme=${encodeURIComponent(theme.id)}`}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-400 hover:bg-white transition-all"
                >
                  <span className="shrink-0 w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center">
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-xs font-bold text-slate-800 leading-tight line-clamp-2">
                    {theme.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* 1行の中立注記 */}
        <p className="text-[11px] text-slate-500 text-center leading-relaxed px-2">
          ※本検証は独自採点や善悪の断定を行わず、入間市の公式資料・議事録・情報公開開示文書のみに基づいています。
        </p>

        {/* シェア導線 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800 mb-2.5">
            <Share2 className="w-3.5 h-3.5 text-slate-600" />
            <span>この検証を家族や知人と共有する</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors"
            >
              Xで共有
            </a>
            <a
              href={`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center py-2 rounded-xl bg-[#06C755] text-white text-xs font-bold hover:opacity-90 transition-opacity"
            >
              LINEで送る
            </a>
            <button
              type="button"
              onClick={handleCopyUrl}
              className="flex items-center justify-center gap-1 py-2 rounded-xl bg-slate-100 text-slate-800 border border-slate-200 text-xs font-bold hover:bg-slate-200 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>コピー済</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>URLコピー</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
