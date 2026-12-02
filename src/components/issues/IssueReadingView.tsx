'use client';

import { useEffect, useState, type ReactNode } from 'react';
import {
  BookOpen,
  ChevronDown,
  ExternalLink,
  FileText,
  HelpCircle,
  Scale,
  Sparkles,
} from 'lucide-react';
import type { EasyViewData } from '../../types/issue-easy-view';
import { sendGtagEvent } from '../../lib/analytics';
import IssueSwipeDeck from './IssueSwipeDeck';
import IssueVideoCard from './IssueVideoCard';
import IssueImpactSelector from './IssueImpactSelector';

interface IssueReadingViewProps {
  articleId: string;
  charCount: number;
  easyView: EasyViewData;
  detailContent: ReactNode;
}

const KEY_NUMBER_TONE_CLASSES: Record<string, string> = {
  rose: 'text-rose-700',
  amber: 'text-amber-700',
  emerald: 'text-[#236247]',
  slate: 'text-slate-900',
};

/**
 * 3層プログレッシブ開示（かんたん／くわしく）の統合ビュー。
 * SEO 維持のため、くわしく本文（detailContent）も SSR で DOM に出力したまま表示切替する。
 */
export default function IssueReadingView({
  articleId,
  charCount,
  easyView,
  detailContent,
}: IssueReadingViewProps) {
  const [mode, setMode] = useState<'easy' | 'detail'>('easy');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'detail' || window.location.hash) {
      setMode('detail');
    }
  }, [articleId]);

  const switchMode = (nextMode: 'easy' | 'detail') => {
    if (nextMode === mode) return;
    sendGtagEvent('switch_reading_mode', {
      article_id: articleId,
      from_mode: mode,
      to_mode: nextMode,
    });
    setMode(nextMode);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const formattedChars = charCount.toLocaleString('ja-JP');

  return (
    <div>
      {/* 固定ヘッダー直下のモード切替バー */}
      <div className="sticky top-[60px] z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 py-2">
        <div
          className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl"
          role="tablist"
          aria-label="表示モード切替"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'easy'}
            onClick={() => switchMode('easy')}
            className={`py-1.5 px-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all ${
              mode === 'easy'
                ? 'bg-white text-[#236247] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>かんたん（約{easyView.readingTimeMin}分）</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'detail'}
            onClick={() => switchMode('detail')}
            className={`py-1.5 px-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all ${
              mode === 'detail'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>くわしく（全検証）</span>
          </button>
        </div>
      </div>

      {/* Layer 1 + Layer 2：かんたんモード */}
      <div className={mode === 'easy' ? 'block px-5 pt-3.5 pb-6 space-y-6' : 'hidden'}>
        {/* HTML スワイプ紙芝居（最上部配置） */}
        <IssueSwipeDeck
          articleId={articleId}
          slides={easyView.slides}
          onSwitchToDetail={() => switchMode('detail')}
        />

        {/* Smart Brevity 3点サマリー */}
        <section
          className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-3"
          aria-label="要点サマリー"
        >
          <div className="text-[11px] font-extrabold text-[#236247] tracking-wide">
            まずは要点だけ（1分で把握）
          </div>
          <div className="space-y-2.5 text-[14px] leading-relaxed text-slate-800">
            <div>
              <span className="inline-block font-black text-slate-900 mr-1.5">
                何が起きたか：
              </span>
              <span>{easyView.tldr.what}</span>
            </div>
            <div>
              <span className="inline-block font-black text-slate-900 mr-1.5">
                なぜ重要か：
              </span>
              <span>{easyView.tldr.why}</span>
            </div>
            <div>
              <span className="inline-block font-black text-slate-900 mr-1.5">
                今後の注目：
              </span>
              <span>{easyView.tldr.next}</span>
            </div>
          </div>
        </section>

        {/* ショート動画軽量カード（設定されている記事のみ） */}
        {easyView.video && easyView.video.src && (
          <IssueVideoCard articleId={articleId} video={easyView.video} />
        )}

        {/* 数字で見る（重要数値3点） */}
        {easyView.keyNumbers && easyView.keyNumbers.length > 0 && (
          <section className="space-y-2.5" aria-label="数字で見るポイント">
            <h2 className="text-sm font-black text-slate-900 px-1">
              数字で見るポイント
            </h2>
            <div className="grid grid-cols-1 gap-2.5">
              {easyView.keyNumbers.map((item, idx) => {
                const valueColor =
                  KEY_NUMBER_TONE_CLASSES[item.tone || 'slate'] ||
                  'text-slate-900';
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
                  >
                    <div className="text-[11px] font-bold text-slate-500">
                      {item.label}
                    </div>
                    <div className={`text-xl font-black mt-0.5 ${valueColor}`}>
                      {item.value}
                    </div>
                    <div className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {item.note}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 自分ごと化セレクタ */}
        {easyView.impactSelector && (
          <IssueImpactSelector
            articleId={articleId}
            selector={easyView.impactSelector}
          />
        )}

        {/* 対立ポイントの比較 */}
        <section className="space-y-2.5" aria-label="主な対立ポイント">
          <div className="flex items-center gap-1.5 text-sm font-black text-slate-900 px-1">
            <Scale className="w-4 h-4 text-slate-700" />
            <span>主な対立ポイント</span>
          </div>

          <div className="space-y-3">
            <div className="rounded-xl border border-cyan-200 bg-cyan-50/40 p-3.5 space-y-2">
              <div className="text-xs font-extrabold text-cyan-900">
                {easyView.stances.adminLabel}
              </div>
              <ul className="space-y-1.5">
                {easyView.stances.adminPoints.map((pt, idx) => (
                  <li
                    key={idx}
                    className="text-[13px] text-slate-800 leading-relaxed flex items-start gap-2"
                  >
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-cyan-700 shrink-0" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-3.5 space-y-2">
              <div className="text-xs font-extrabold text-rose-900">
                {easyView.stances.criticLabel}
              </div>
              <ul className="space-y-1.5">
                {easyView.stances.criticPoints.map((pt, idx) => (
                  <li
                    key={idx}
                    className="text-[13px] text-slate-800 leading-relaxed flex items-start gap-2"
                  >
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-rose-700 shrink-0" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* よくある疑問（アコーディオン） */}
        {easyView.faqs && easyView.faqs.length > 0 && (
          <section className="space-y-2.5" aria-label="よくある疑問">
            <div className="flex items-center gap-1.5 text-sm font-black text-slate-900 px-1">
              <HelpCircle className="w-4 h-4 text-slate-700" />
              <span>よくある疑問</span>
            </div>
            <div className="space-y-2">
              {easyView.faqs.map((faq, idx) => (
                <details
                  key={idx}
                  className="group rounded-xl border border-slate-200 bg-white overflow-hidden"
                >
                  <summary className="cursor-pointer list-none p-3.5 flex items-start justify-between gap-2 text-[13.5px] font-extrabold text-slate-900">
                    <span>Q. {faq.q}</span>
                    <ChevronDown className="w-4 h-4 text-slate-500 shrink-0 mt-0.5 transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="px-3.5 pb-3.5 pt-1 border-t border-slate-100 space-y-1.5">
                    <p className="text-[13px] text-slate-700 leading-relaxed">
                      {faq.a}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      出典：{faq.source}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* 一次資料外部リンク（設定されている記事のみ） */}
        {easyView.primaryDocsCta && (
          <a
            href={easyView.primaryDocsCta.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-xl border border-blue-200 bg-blue-50/50 p-3.5 hover:bg-blue-50 transition-colors"
          >
            <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-blue-800">
              <span>{easyView.primaryDocsCta.label}</span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </div>
            <p className="text-[11.5px] text-blue-900/80 mt-1 leading-relaxed">
              {easyView.primaryDocsCta.note}
            </p>
          </a>
        )}

        {/* くわしくモードへの誘導CTA */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => switchMode('detail')}
            className="w-full py-3.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white shadow-sm transition-colors text-center space-y-0.5"
          >
            <div className="flex items-center justify-center gap-1.5 text-sm font-black">
              <FileText className="w-4 h-4" />
              <span>一次資料・時系列の全議論を読む</span>
            </div>
            <div className="text-[11px] text-slate-300 font-medium">
              議員別発言・議事録リンク・徹底比較（約 {formattedChars} 字）
            </div>
          </button>
        </div>
      </div>

      {/* Layer 3：くわしくモード（SEO 維持のため常に DOM 出力） */}
      <div className={mode === 'detail' ? 'block' : 'hidden'}>
        {detailContent}
      </div>
    </div>
  );
}
