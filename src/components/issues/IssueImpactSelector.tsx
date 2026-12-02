'use client';

import { useState } from 'react';
import { CheckCircle2, SlidersHorizontal } from 'lucide-react';
import type { EasyViewImpactSelector } from '../../types/issue-easy-view';
import { sendGtagEvent } from '../../lib/analytics';

interface IssueImpactSelectorProps {
  articleId: string;
  selector: EasyViewImpactSelector;
}

/**
 * 自分ごと化のための条件別影響確認セレクタ（一次資料ベース）。
 */
export default function IssueImpactSelector({
  articleId,
  selector,
}: IssueImpactSelectorProps) {
  const [selectedId, setSelectedId] = useState<string>(
    selector.options[0]?.id || ''
  );

  if (!selector.options || selector.options.length === 0) return null;

  const activeOption =
    selector.options.find((opt) => opt.id === selectedId) ||
    selector.options[0];

  const handleSelect = (optionId: string) => {
    setSelectedId(optionId);
    sendGtagEvent('interact_impact_selector', {
      article_id: articleId,
      option_id: optionId,
    });
  };

  return (
    <section
      className="rounded-2xl border border-[#CFC7B2] bg-[#FAF8F2] p-4 space-y-3"
      aria-label={selector.title}
    >
      <div className="space-y-1">
        <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#236247]">
          <SlidersHorizontal className="w-4 h-4" />
          <span>自分のケースで確認する</span>
        </div>
        <h3 className="text-[15px] font-black text-slate-900">
          {selector.title}
        </h3>
        {selector.description && (
          <p className="text-xs text-slate-600 leading-relaxed">
            {selector.description}
          </p>
        )}
      </div>

      {/* 選択肢ボタン（2列グリッド） */}
      <div className="grid grid-cols-2 gap-2">
        {selector.options.map((opt) => {
          const isSelected = opt.id === activeOption.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelect(opt.id)}
              className={`px-3 py-2.5 rounded-xl border text-left transition-all ${
                isSelected
                  ? 'bg-[#2E7D5B] text-white border-[#2E7D5B] shadow-sm'
                  : 'bg-white text-slate-800 border-[#DFD8C4] hover:border-[#2E7D5B]/50'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-extrabold leading-snug">
                  {opt.label}
                </span>
                {isSelected && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
              </div>
              {opt.badge && (
                <div
                  className={`mt-1 text-[10.5px] font-bold ${
                    isSelected ? 'text-[#E3F0E7]' : 'text-slate-500'
                  }`}
                >
                  {opt.badge}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* 選択された区分の詳細表示 */}
      <div className="rounded-xl bg-white border border-[#DFD8C4] p-3.5 space-y-2">
        <div className="text-sm font-black text-slate-900 leading-snug">
          {activeOption.summary}
        </div>
        <p className="text-[13px] text-slate-700 leading-relaxed">
          {activeOption.detail}
        </p>
        <div className="pt-1.5 border-t border-slate-100 text-[11px] text-slate-500 font-medium">
          出典：{activeOption.sourceLabel}
        </div>
      </div>
    </section>
  );
}
