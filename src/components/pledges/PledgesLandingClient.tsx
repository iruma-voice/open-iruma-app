'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  Baby,
  Check,
  ChevronDown,
  Copy,
  Database,
  HelpCircle,
  Home,
  Layers,
  Share2,
  ShieldCheck,
  Sparkles,
  Trees,
  Wallet,
} from 'lucide-react';
import type { PledgesData } from '../../types/pledges';
import type { EasyViewSlide } from '../../types/issue-easy-view';
import IssueSwipeDeck from '../issues/IssueSwipeDeck';

// 紙芝居 全8枚（報道紙面ライト系イラスト＋汎用モーション注釈／公式PDFは「原本拡大」に格納）
const PLEDGE_STORY_SLIDES: EasyViewSlide[] = [
  {
    step: 1,
    tag: '前提｜誰の何の点数？',
    headline: '入間市長・杉島理一郎氏は、1期目の公約を「87.1点」と自己評価しました',
    points: [
      '対象は2020年就任時の1期目公約（全72項目）。任期末の令和6年6月、市長側が100点満点で自己採点し、市公式HPで公表した点数です。',
    ],
    visual: {
      image: '/images/pledges/slide-01-self-eval.jpg',
      alt: '入間市公式PDF「市長公約【1期目】自己評価（令和6年6月3日・入間市長 杉島理一郎）」表紙と87.1点表',
      stageStyle: 'document',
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
      '入間市公式PDF「市長公約【1期目】自己評価」p.1（令和6年6月3日公表）',
  },
  {
    step: 2,
    tag: '日常の家計・施設',
    headline: 'でも、暮らしの実感はどうですか？ 値上げと身近な施設の縮小が進んでいます',
    points: [
      '新市役所（129億円・増額上限なし）や大型開発が進む一方、水道+35%・下水道+33%・窓口手数料1.5倍、全地区体育館の有料化・4分館廃止・駅北口市営駐輪場計画なしが決まりました。',
    ],
    visual: {
      image: '/images/pledges/slide-02-life-contrast.jpg',
      alt: '大型事業（新庁舎・公園）と、家計負担・身近な施設縮小（水道・財布・地区センター）が傾いた天秤に乗るイラスト',
      stageStyle: 'illustration',
      motion: {
        type: 'bottom_stamps',
        badges: [
          { text: '水道 +35%', tone: 'rose' },
          { text: '下水道 +33%', tone: 'amber' },
          { text: '4分館廃止へ', tone: 'navy' },
        ],
        caption: '新庁舎129億円が進む裏で身近な負担増',
      },
    },
    sourceLabel:
      '入間市予算書・議会可決議案・R7.11待機児童市公表資料',
  },
  {
    step: 3,
    tag: '子育て①｜保育園・支援',
    headline: '【子育て】目玉の「保育ステーション」は半年で撤回。待機児童は76人に',
    points: [
      '入園できなかった「保留児童」は161人（R7.11時点）。さらにR4補助金適正化の実質削減額（1,607万円）の73.5%は「三世代同居・近居支援」の凍結でした。',
    ],
    visual: {
      image: '/images/pledges/slide-03-taiki-illust.jpg',
      alt: '閉じた保育園の門の前でベビーカーを押して待つ親子たちのイラスト',
      stageStyle: 'illustration',
      motion: {
        type: 'callout_overlay',
        bottomBar: {
          style: 'split',
          left: '待機児童 76人（保留161人）',
          right: '三世代支援 73.5%削減',
          rightTone: 'rose',
        },
      },
    },
    doc: {
      image: '/images/pledges/slide-03-taiki-pdf.jpg',
      shortTitle: '政策進捗p.5：待機児童対策',
      title: '政策宣言の進捗（令和6年4月現在・p.5抜粋）：①潜在待機児童も含めた待機児童対策の推進',
      source: '入間市公式PDF（kouyaku-shinchoku-seisaku-R0604.pdf）p.5',
      note: '保育ステーション設置を見送り方針転換した記載があり、評価は「B 実施中・2点」。待機児童数の推移は記載されていません。',
      orientation: 'landscape',
    },
    sourceLabel:
      '入間市公式PDF「政策宣言の進捗」p.5／R3.6答弁・R7.11市公表・開示文書（入デ第28号）',
  },
  {
    step: 4,
    tag: '子育て②｜公園・給食費',
    headline: '【子育て】公園遊具は「すべり台1基設置」等で満点5点。給食費軽減も期間限定',
    points: [
      '市内248公園ある中、計画策定と新光中央公園すべり台1基設置等で「A完了（5点）」、全体の更新実績は記載なし。2期目の給食費「トリガー条項」も自動発動基準が未確認で、中学校もR9.2以降は全額保護者負担の見込みです。',
    ],
    visual: {
      image: '/images/pledges/slide-04-park-illust.jpg',
      alt: 'すべり台1基だけが建つ静かな公園と学校給食トレイを描いたイラスト',
      stageStyle: 'illustration',
      motion: {
        type: 'callout_overlay',
        bottomBar: {
          style: 'split',
          left: 'すべり台1基等で「5点」',
          right: '給食費は期間限定',
          rightTone: 'amber',
        },
      },
    },
    doc: {
      image: '/images/pledges/slide-04-park-pdf.jpg',
      shortTitle: '政策進捗p.5：公園遊具の充実',
      title: '政策宣言の進捗（令和6年4月現在・p.5抜粋）：②公園遊具の改修・充実',
      source: '入間市公式PDF（kouyaku-shinchoku-seisaku-R0604.pdf）p.5',
      note: '長寿命化計画策定・点検・新光中央公園すべり台設置等を記載し「A 完了・5点」と判定。市内248公園の計画的更新はR6年度より開始（R6.12答弁）。',
      orientation: 'landscape',
    },
    sourceLabel:
      '入間市公式PDF「政策宣言の進捗」p.5／R6.12答弁・2期目進捗PDF・補正予算資料',
  },
  {
    step: 5,
    tag: 'なぜズレる？①',
    headline: 'なぜ暮らしとズレるのか？ 完了の76.4%が「役所の作業が終わっただけ」だから',
    points: [
      '「暮らしが良くなったか（成果）」ではなく「計画策定・会議・条例（作業）」で完了判定。他にも、空き家対策（新規登録・成約0件で4点）、迷惑防止条例（未制定で5点）、企業版ふるさと納税（実績300万円で5点）があります。',
    ],
    visual: {
      image: '/images/pledges/slide-03-process-vs-outcome.jpg',
      alt: 'チェック印のついた書類束・ハンコと、暮らしの家・家族が分断されているイラスト',
      stageStyle: 'illustration',
      motion: {
        type: 'metric_donut',
        percent: 76.4,
        valueText: '76.4%',
        label: '作業のみで判定',
        tone: 'amber',
        bottomPill: {
          text: '空き家成約0件で4点・条例未制定で5点',
          tone: 'navy',
        },
      },
    },
    sourceLabel:
      '入間市公式PDF「1期目公約進捗（R6.4）」・開示資料・決算書・議会答弁の全72項目精査',
  },
  {
    step: 6,
    tag: 'なぜズレる？②',
    headline: '「87.1点」の計算ルール自体も、高得点が出やすい仕組みでした',
    points: [
      '① 同じ9本の条例を「条例宣言」と「政策宣言」の2枠で二重カウント（満点100点中22点分が重複）。② 現場訪問の49%が祭り・式典等の行動宣言（10点）に、政策1項目の2.5倍の配点を与えています。',
    ],
    visual: {
      image: '/images/pledges/slide-06-score-structure.jpg',
      alt: '1つの条例が2枠に二重カウントされる図と、政策の箱より2.5倍大きい祭り提灯の箱のイラスト',
      stageStyle: 'illustration',
      motion: {
        type: 'compare_bars',
        bars: [
          {
            label: '同じ9条例の二重カウント',
            valueText: '満点中22点分',
            widthPct: 88,
            tone: 'rose',
          },
          {
            label: '祭り等含む訪問の配点',
            valueText: '政策の2.5倍',
            widthPct: 75,
            tone: 'amber',
          },
        ],
      },
    },
    sourceLabel:
      '入間市公式PDF「市長公約【1期目】自己評価」p.1-2／情報公開開示文書（№121）',
  },
  {
    step: 7,
    tag: '現在地｜2期目',
    headline: 'そして今：待機児童対策など、未完了の75%（15件）が2期目の公約から消えました',
    points: [
      '「待機児童対策」「子どもの遊び場づくり条例」「小中学校フッ素洗口」など未完了15件が個別公約から脱落（欄外に1行のみ）。2期目は全15項目へ縮小し、A〜D評価や点数列そのものも廃止されました。',
    ],
    visual: {
      image: '/images/pledges/slide-07-term2-illust.jpg',
      alt: '多くの公約ファイルが段ボール箱へ片付けられ、机には数冊しか残っていないイラスト',
      stageStyle: 'illustration',
      motion: {
        type: 'shrink_bar',
        topRow: {
          left: '1期目の公約数',
          right: '72項目（点数評価あり）',
          rightTone: 'navy',
        },
        barLabelLeft: '2期目公約（点数評価廃止）',
        barLabelRight: '15項目（未完了75%脱落）',
        barRightTone: 'rose',
        fromPct: 100,
        toPct: 21,
        barTone: 'rose',
        trackTone: 'slate',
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
      '入間市公式PDF「2期目 市政改革3本柱 取組状況」p.1（令和8年4月公表）',
  },
  {
    step: 8,
    tag: '締め・問い',
    headline: '子育てや家計の「実感」と、市長の「87.1点」。あなたはどう見ますか？',
    points: [
      '水道値上げや4分館廃止を「将来のため」と見るか「負担増」と見るか。下に「87.1点の4つの構造的な問題」と全87項目の公文書データベースをすべて公開しています。',
    ],
    visual: {
      image: '/images/pledges/slide-08-closing.jpg',
      alt: '子育て世代と高齢の市民がテーブルで書類・財布・家のアイコンを前に穏やかに話し合うイラスト',
      stageStyle: 'illustration',
      motion: {
        type: 'callout_overlay',
        bottomBar: {
          style: 'note',
          text: '全87項目の公文書を下に公開しています',
          tone: 'navy',
        },
      },
    },
    sourceLabel:
      'いるまオープン議会 市長公約検証プロジェクト（一次資料ベース）',
  },
];

// 下部ブロック①：なぜ「87.1点」は市民目線と言えないのか（中身専用ミニ図解SVG＋1行結論＋詳細トグル）
interface FlawItem {
  num: string;
  title: string;
  oneLiner: string;
  detail: string;
  source: string;
  diagramType: 'self_grade' | 'process_bar' | 'double_count' | 'dropout_flow';
}

const WHY_EVAL_FLAWED: FlawItem[] = [
  {
    num: '01',
    title: '市長側が自分で自分の通知表を採点している',
    oneLiner: '第三者や市民アンケートではなく「自己採点」のため、暮らしとのズレを補正する仕組みがありません。',
    detail:
      '「87.1点」は外部の専門機関や市民満足度調査による点数ではなく、市長・市役所側が自らの公約に点数をつけた自己評価です。基準の甘さや市民実感との乖離を客観的に修正する手続きが組み込まれていません。',
    source: '市公式PDF「市長公約【1期目】自己評価」p.1（R6.6公表）',
    diagramType: 'self_grade',
  },
  {
    num: '02',
    title: '「暮らしの改善」ではなく「役所の作業」で完了判定',
    oneLiner: '72項目中55項目（76.4%）が、計画策定・会議・条例など手続き実績のみで評価されています。',
    detail:
      '空き家対策は新規登録0件・成約0件でも「A完了（4点）」、公園遊具は計画策定とすべり台1基設置等で「A完了（5点）」、迷惑防止条例は包括条例が未制定でも「5点」となる構造です。市民生活が良くなったか（成果）は多くが評価基準の外に置かれています。',
    source: '市公式PDF「政策宣言の進捗（R6.4）」全72項目精査・開示資料',
    diagramType: 'process_bar',
  },
  {
    num: '03',
    title: '採点ルール自体が高得点を出しやすい設計',
    oneLiner: '同じ9条例の二重カウント（満点中22点分）＋祭り出席等を含む訪問が政策の2.5倍配点です。',
    detail:
      '「条例宣言9本（10点）」と「政策宣言側の再掲9項目（12点）」が完全連動しており、実質63項目を72項目として計算。さらに現場訪問の49%を祭り・式典等が占める行動宣言（1項目3.33点）に、政策1項目（1.33点）の2.5倍の配点を与えています。',
    source: '自己評価PDF p.1-2・情報公開開示文書（№121）',
    diagramType: 'double_count',
  },
  {
    num: '04',
    title: '未完了の75%を2期目公約から外し、点数評価も廃止',
    oneLiner: '1期目未完了20件のうち15件が2期目個別公約から消滅し、採点列そのものもなくなりました。',
    detail:
      '待機児童対策・子どもの遊び場づくり条例・小中学校フッ素洗口など15件が個別公約から外れ、2期目PDF欄外に「総合計画で継続」と1行あるのみ。2期目は全15項目へ縮小され、A〜D評価や点数評価も廃止されたため、達成状況を継続検証しにくくなっています。',
    source: '2期目進捗PDF「市政改革3本柱」（R8.4公表）',
    diagramType: 'dropout_flow',
  },
];

// 各欠陥に対応した専用インラインSVGミニ図解
function FlawMiniDiagram({ type }: { type: FlawItem['diagramType'] }) {
  if (type === 'self_grade') {
    return (
      <svg viewBox="0 0 320 52" className="w-full h-[52px]" role="img" aria-label="市長側が自分で採点し第三者検証がない構造図">
        <rect x="2" y="8" width="126" height="36" rx="8" fill="#1E3A5F" />
        <text x="65" y="30" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#FFFFFF">市長・市役所側</text>
        <path d="M134 26 L176 26" stroke="#B45309" strokeWidth="2.5" strokeDasharray="4 2" />
        <polygon points="176,21 186,26 176,31" fill="#B45309" />
        <text x="158" y="18" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#B45309">自己採点</text>
        <rect x="190" y="8" width="128" height="36" rx="8" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.5" />
        <text x="254" y="24" textAnchor="middle" fontSize="12" fontWeight="900" fill="#92400E">87.1点（公表）</text>
        <text x="254" y="38" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#78350F">第三者・市民補正なし</text>
      </svg>
    );
  }
  if (type === 'process_bar') {
    return (
      <svg viewBox="0 0 320 46" className="w-full h-[46px]" role="img" aria-label="76.4%が手続き・作業のみで評価されている比率バー">
        <rect x="2" y="12" width="316" height="24" rx="6" fill="#E2E8F0" />
        <rect x="2" y="12" width="241" height="24" rx="6" fill="#B45309" />
        <text x="122" y="28" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FFFFFF">作業実績のみで判定：76.4%（55件）</text>
        <text x="280" y="28" textAnchor="middle" fontSize="10" fontWeight="800" fill="#475569">23.6%</text>
      </svg>
    );
  }
  if (type === 'double_count') {
    return (
      <svg viewBox="0 0 320 50" className="w-full h-[50px]" role="img" aria-label="満点100点のうち二重計上22点分と訪問10点分の構造">
        <rect x="2" y="8" width="316" height="24" rx="6" fill="#E2E8F0" />
        <rect x="2" y="8" width="70" height="24" rx="6" fill="#B45309" />
        <rect x="74" y="8" width="32" height="24" fill="#D97706" />
        <rect x="108" y="8" width="167" height="24" fill="#1E3A5F" />
        <text x="37" y="24" textAnchor="middle" fontSize="10" fontWeight="900" fill="#FFFFFF">重複22</text>
        <text x="90" y="24" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#FFFFFF">10</text>
        <text x="191" y="24" textAnchor="middle" fontSize="10" fontWeight="800" fill="#FFFFFF">その他政策</text>
        <text x="4" y="45" fontSize="9.5" fontWeight="700" fill="#92400E">▲ 9条例を2回採点 ＋ 訪問が政策の2.5倍配点</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 320 52" className="w-full h-[52px]" role="img" aria-label="1期目未完了20件のうち15件が2期目公約から脱落">
      <rect x="2" y="8" width="108" height="36" rx="8" fill="#1E3A5F" />
      <text x="56" y="24" textAnchor="middle" fontSize="10" fontWeight="800" fill="#CBD5E1">1期目 未完了</text>
      <text x="56" y="39" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#FFFFFF">20項目</text>
      <path d="M114 26 L152 26" stroke="#B45309" strokeWidth="2.5" />
      <polygon points="152,21 162,26 152,31" fill="#B45309" />
      <rect x="166" y="4" width="152" height="22" rx="5" fill="#FEF3C7" stroke="#F59E0B" />
      <text x="242" y="19" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#92400E">15件（75%）が2期目から消滅</text>
      <rect x="166" y="29" width="152" height="19" rx="5" fill="#F1F5F9" stroke="#CBD5E1" />
      <text x="242" y="42" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#475569">残り5件のみ引継・点数評価廃止</text>
    </svg>
  );
}

// 下部ブロック②：暮らしのテーマ別ギャップ（実データ themeId と完全一致）
const CITIZEN_REALITY_CARDS = [
  {
    id: 'childcare',
    badge: '子育て・教育',
    icon: Baby,
    themeId: 'childcare_education',
    defaultOpen: true,
    metricLeft: '待機児童 76人（保留161人）',
    metricRight: '遊具すべり台1基等で満点5点',
    title: '保育ステーションは半年で撤回。給食費軽減も交付金頼み',
    facts: [
      '目玉公約「保育ステーション開設」は就任半年で事実上撤回（R3.6答弁）。待機児童は76人・保留児童161人（R7.11公表）となり、2期目公約から脱落。',
      'R4補助金適正化の実質削減額1,607万円のうち、73.5%（1,181万円）が「三世代同居・近居支援」の凍結（開示文書・入デ第28号）。',
      '「公園遊具の改修・充実」は計画策定と新光中央公園すべり台1基設置等で満点5点（248公園の計画更新はR6〜開始）。2期目の給食費トリガー条項も発動基準未確認で、中学校もR9.2以降は全額保護者負担見込み。',
    ],
  },
  {
    id: 'household',
    badge: '家計・身近な施設',
    icon: Wallet,
    themeId: 'tax_finance',
    defaultOpen: false,
    metricLeft: '水道+35%／下水道+33%',
    metricRight: '4分館廃止・地区体育館有料化',
    title: '新庁舎129億円が進む裏で、料金値上げと身近な施設縮小',
    facts: [
      '新市役所（公表総事業費129.16億円・物価高騰による増額上限なし）や公園・駅北口整備（19億円超）が進行。',
      '一方、R8.3定例会で水道+35%・下水道+33%・住民票等の窓口手数料1.5倍（200→300円）・全地区体育館有料化が可決。',
      '地区センター4分館の令和10年度末原則廃止方針や、駅北口整備での市営駐輪場計画なしなど身近な施設の縮小も進行。',
    ],
  },
  {
    id: 'living',
    badge: '住まい・福祉・安心',
    icon: Home,
    themeId: 'safety_health',
    defaultOpen: false,
    metricLeft: '空き家成約0件で「4点」',
    metricRight: '迷惑防止条例は未制定で「5点」',
    title: '「完了」評価でも実態が伴わない項目や、対象を縮小した条例',
    facts: [
      '「空き家対策の充実」はA完了（4点）だが、開示資料では任期中の空き家バンク新規登録0件・成約0件。',
      '「迷惑防止条例の制定」は悪臭・騒音等を対象とする包括条例が未制定のまま、別の2条例等で満点5点。',
      '「全てのケアラー支援」は18歳未満限定の条例制定で減点なし5点。R5実支援は家事2世帯・学習3世帯、R6調査から直接支援につながった家庭は0件。',
    ],
  },
];

// 暮らしテーマ実データID（5カテゴリ）用アイコン＆具体キーワードマップ
const THEME_ICON_MAP: Record<string, typeof Baby> = {
  childcare_education: Baby,
  tax_finance: Wallet,
  facilities_urban: Trees,
  safety_health: ShieldCheck,
  industry_dx_pr: Sparkles,
};

const THEME_KEYWORDS_MAP: Record<string, string> = {
  childcare_education: '待機児童・給食費・公園遊具など',
  tax_finance: '水道代・窓口手数料・新庁舎など',
  facilities_urban: '4分館廃止・体育館有料化・北口駐輪場など',
  safety_health: '空き家・フッ素洗口・防災・防犯など',
  industry_dx_pr: 'DX・観光PR・新産業団地・現場訪問など',
};

export default function PledgesLandingClient({ data }: { data: PledgesData }) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  const shareUrl = 'https://open-iruma-app.vercel.app/pledges';
  const shareText =
    '入間市長・杉島理一郎氏の1期目公約「87.1点」を一次資料で検証。待機児童・公園遊具・給食費・水道値上げと公式PDFのズレを全8枚の紙芝居と図解で公開｜いるまオープン議会';

  // 各テーマの正確な件数を実データから算出
  const themeCountMap: Record<string, number> = {};
  for (const p of data.pledges) {
    for (const tid of p.lifeThemes || []) {
      themeCountMap[tid] = (themeCountMap[tid] || 0) + 1;
    }
  }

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
    <div className="w-full pb-6">
      {/* =====================================================================
          1. コンパクト冒頭（1見出し＋1行リード：開いた瞬間に紙芝居全体が収まる高さ）
      ===================================================================== */}
      <section className="bg-white border-b border-slate-200 px-4 pt-3 pb-2.5">
        <div className="max-w-xl mx-auto">
          <h1 className="text-[17px] sm:text-[19px] font-black tracking-tight text-slate-900 leading-snug">
            杉島理一郎市長の公約「87.1点」を一次資料で検証
          </h1>
          <p className="text-[11.5px] text-slate-600 leading-snug mt-0.5">
            公式PDF・議事録・開示文書から見えた<strong>子育て・家計の実態とのズレ</strong>を全8枚の紙芝居で解説。
          </p>
        </div>
      </section>

      {/* =====================================================================
          2. 主役：横スワイプ紙芝居（全8枚・全文表示 expandText 有効）
      ===================================================================== */}
      <div className="px-4 pt-3.5 max-w-xl mx-auto">
        <IssueSwipeDeck
          articleId="mayor-pledges-story"
          slides={PLEDGE_STORY_SLIDES}
          onSwitchToDetail={() => router.push('/pledges/database')}
          expandText
        />
      </div>

      {/* =====================================================================
          3. ブロック①：なぜ「87.1点」は市民目線と言えないのか（ミニ図解＋トグル補足）
      ===================================================================== */}
      <section className="px-4 pt-6 max-w-xl mx-auto">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3.5">
          <div>
            <div className="inline-flex items-center gap-1 text-[10.5px] font-extrabold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full mb-1.5">
              <HelpCircle className="w-3 h-3" />
              <span>図解でわかる4つの構造</span>
            </div>
            <h2 className="text-[16px] font-black text-slate-900 leading-snug">
              なぜ、この「87.1点」は市民目線と言えないのか？
            </h2>
          </div>

          <div className="space-y-2.5">
            {WHY_EVAL_FLAWED.map((item) => (
              <details
                key={item.num}
                className="group rounded-xl bg-slate-50 border border-slate-200/90 overflow-hidden"
              >
                <summary className="list-none cursor-pointer p-3 space-y-2 select-none">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2 min-w-0">
                      <span className="shrink-0 w-5 h-5 rounded-full bg-slate-900 text-amber-300 text-[10px] font-mono font-black flex items-center justify-center mt-0.5">
                        {item.num}
                      </span>
                      <h3 className="text-[13px] font-extrabold text-slate-900 leading-snug">
                        {item.title}
                      </h3>
                    </div>
                    <span className="shrink-0 inline-flex items-center gap-0.5 text-[10px] font-bold text-slate-500 mt-0.5">
                      <span>詳しく</span>
                      <ChevronDown className="w-3.5 h-3.5 transition-transform group-open:rotate-180" />
                    </span>
                  </div>

                  {/* 中身専用インラインSVGミニ図解 */}
                  <div className="bg-white rounded-lg border border-slate-200/80 px-2 py-1.5">
                    <FlawMiniDiagram type={item.diagramType} />
                  </div>

                  <p className="text-[11.5px] text-slate-700 leading-relaxed">
                    {item.oneLiner}
                  </p>
                </summary>

                <div className="px-3 pb-3 pt-2 border-t border-slate-200/80 bg-white space-y-1.5">
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {item.detail}
                  </p>
                  <p className="text-[10.5px] font-semibold text-slate-500">
                    根拠：{item.source}
                  </p>
                </div>
              </details>
            ))}
          </div>

          <div className="rounded-xl bg-amber-50/90 border border-amber-200 p-3 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p className="text-[11.5px] text-amber-950 leading-relaxed font-medium">
              つまり87.1点は「暮らしが良くなったか」の点数ではなく、
              <strong className="font-extrabold">
                「手続きを完了扱いにして高得点を出すこと」に有利なルール
              </strong>
              で算出された数字であることが公文書から確認できます。
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. ブロック②：子育て・家計・住まいの「公約と実態のズレ」（数値対比＋トグル）
      ===================================================================== */}
      <section className="px-4 pt-5 max-w-xl mx-auto space-y-2.5">
        <div className="px-0.5">
          <div className="text-[10.5px] font-extrabold text-[#236247]">
            暮らしのテーマ別に見る
          </div>
          <h2 className="text-[16px] font-black text-slate-900 leading-snug">
            子育て・家計・住まいで起きているズレ
          </h2>
        </div>

        <div className="space-y-2.5">
          {CITIZEN_REALITY_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <details
                key={card.id}
                open={card.defaultOpen}
                className="group bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
              >
                <summary className="list-none cursor-pointer p-3.5 space-y-2 select-none">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-[10.5px] font-extrabold">
                      <Icon className="w-3 h-3 text-amber-300" />
                      <span>{card.badge}</span>
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[10.5px] font-bold text-slate-500">
                      <span>根拠を見る</span>
                      <ChevronDown className="w-3.5 h-3.5 transition-transform group-open:rotate-180" />
                    </span>
                  </div>

                  {/* 数値ハイライト2列 */}
                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-[11px] font-black text-amber-900 leading-tight">
                      {card.metricLeft}
                    </div>
                    <div className="rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-1.5 text-[11px] font-black text-slate-800 leading-tight">
                      {card.metricRight}
                    </div>
                  </div>

                  <h3 className="text-[13.5px] font-extrabold text-slate-900 leading-snug">
                    {card.title}
                  </h3>
                </summary>

                <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 space-y-2.5 bg-slate-50/50">
                  <ul className="space-y-1.5">
                    {card.facts.map((fact, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed"
                      >
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-600 shrink-0" />
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-0.5">
                    <Link
                      href={`/pledges/database?theme=${encodeURIComponent(card.themeId)}`}
                      className="inline-flex items-center gap-1 text-xs font-extrabold text-sky-700 hover:underline"
                    >
                      <span>「{card.badge}」の全公約を一次資料で見る</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </details>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          5. ブロック③：全87項目DB導線 ＋ キーワード付きテーマ検索 ＋ シェア
      ===================================================================== */}
      <section className="px-4 pt-5 max-w-xl mx-auto space-y-4">
        {/* 全87項目データベースへのメイン導線 */}
        <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-sm border border-slate-800">
          <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-amber-300 mb-1">
            <Database className="w-3.5 h-3.5" />
            <span>すべての一次資料と根拠を確認する</span>
          </div>
          <h2 className="text-[15.5px] font-extrabold leading-snug mb-1">
            全{data.counts.total}項目データベース・詳細レポート14本
          </h2>
          <p className="text-[11.5px] text-slate-300 leading-relaxed mb-3">
            1期目72項目・2期目15項目の公約原文、議事録・開示文書による検証、87.1点分解バーと引き継ぎフロー図をすべて公開しています。
          </p>
          <Link
            href="/pledges/database"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-sm font-extrabold transition-colors"
          >
            <span>全{data.counts.total}項目データベースを開く</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 気になるテーマから探す（実データ5カテゴリ＋すべて＝2列×3行・キーワード＆件数付き） */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <h2 className="text-sm font-extrabold text-slate-900 mb-2.5">
            気になるテーマから公約を探す
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {data.lifeThemes.map((theme) => {
              const Icon = THEME_ICON_MAP[theme.id] || Layers;
              const count = themeCountMap[theme.id] ?? 0;
              const keywords = THEME_KEYWORDS_MAP[theme.id] || theme.description;
              return (
                <Link
                  key={theme.id}
                  href={`/pledges/database?theme=${encodeURIComponent(theme.id)}`}
                  className="flex flex-col gap-1 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-400 hover:bg-white transition-all"
                >
                  <div className="flex items-center gap-2">
                    <span className="shrink-0 w-6 h-6 rounded-md bg-slate-900 text-white flex items-center justify-center">
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs font-extrabold text-slate-900 leading-tight">
                      {theme.label}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-600 leading-snug">
                    {keywords}（{count}件）
                  </span>
                </Link>
              );
            })}

            {/* 6枠目：すべてを見る */}
            <Link
              href="/pledges/database"
              className="flex flex-col gap-1 px-3 py-2.5 rounded-xl bg-amber-50/70 border border-amber-200 hover:border-amber-400 hover:bg-amber-50 transition-all"
            >
              <div className="flex items-center gap-2">
                <span className="shrink-0 w-6 h-6 rounded-md bg-amber-700 text-white flex items-center justify-center">
                  <Layers className="w-3.5 h-3.5" />
                </span>
                <span className="text-xs font-extrabold text-amber-950 leading-tight">
                  すべての公約
                </span>
              </div>
              <span className="text-[10px] text-amber-900/90 leading-snug">
                1期目72件＋2期目15件（全{data.counts.total}件）
              </span>
            </Link>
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
                  <Copy className="w-3.5 h-3.5 text-slate-600" />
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
