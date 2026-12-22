import type { Metadata } from 'next';
import BudgetTrendsClient from '../../../components/BudgetTrendsClient';

export const metadata: Metadata = {
  title: '予算・財政の推移グラフ',
  description:
    '入間市の当初予算・目的別歳出・基金残高・財政指標の推移を年度別グラフで可視化。平成30年度〜令和8年度の財政変化を一目で確認できます。',
  alternates: {
    canonical: '/budget/trends',
  },
  openGraph: {
    title: '予算・財政の推移グラフ | いるまオープン議会',
    description:
      '入間市の当初予算・目的別歳出・基金残高・財政指標の推移を年度別グラフで可視化。平成30年度〜令和8年度の財政変化を一目で確認できます。',
    images: [{ url: '/images/ogp/budget.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: '予算・財政の推移グラフ | いるまオープン議会',
    description:
      '入間市の当初予算・目的別歳出・基金残高・財政指標の推移を年度別グラフで可視化。',
    images: ['/images/ogp/budget.png'],
  },
};

export default function BudgetTrendsPage() {
  return <BudgetTrendsClient />;
}
