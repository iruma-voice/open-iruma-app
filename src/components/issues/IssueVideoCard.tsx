'use client';

import { useState } from 'react';
import { Film, Play } from 'lucide-react';
import type { EasyViewVideo } from '../../types/issue-easy-view';
import { sendGtagEvent } from '../../lib/analytics';

interface IssueVideoCardProps {
  articleId: string;
  video: EasyViewVideo;
}

/**
 * 初期通信量ゼロのショート動画軽量ファサード。
 * タップされた時点で初めて <video> または埋め込みプレイヤーを読み込む。
 */
export default function IssueVideoCard({
  articleId,
  video,
}: IssueVideoCardProps) {
  const [isActivated, setIsActivated] = useState(false);

  const handleActivate = () => {
    setIsActivated(true);
    sendGtagEvent('play_short_video', {
      article_id: articleId,
      video_id: video.videoId || video.src,
    });
  };

  return (
    <section
      className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5"
      aria-label="解説ショート動画"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
          <Film className="w-4 h-4 text-rose-600" />
          <span>動画で要点を見る</span>
        </div>
        <span className="text-[11px] font-mono font-bold text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
          {video.durationLabel}
        </span>
      </div>

      {!isActivated ? (
        <button
          type="button"
          onClick={handleActivate}
          className="w-full text-left group rounded-xl overflow-hidden border border-slate-300 bg-slate-900 relative block"
        >
          <div className="relative aspect-[16/9] w-full overflow-hidden">
            <img
              src={video.poster}
              alt={video.title}
              className="w-full h-full object-cover opacity-55 group-hover:scale-[1.02] transition-transform duration-200"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/25 flex flex-col items-center justify-center p-4 text-center">
              <div className="w-12 h-12 rounded-full bg-white text-slate-900 flex items-center justify-center shadow-lg mb-2 group-hover:scale-105 transition-transform">
                <Play className="w-5 h-5 fill-slate-900 ml-0.5" />
              </div>
              <p className="text-sm font-black text-white leading-snug max-w-xs">
                {video.title}
              </p>
              {video.note && (
                <p className="text-[11px] font-medium text-slate-200 mt-1">
                  {video.note}
                </p>
              )}
            </div>
          </div>
        </button>
      ) : video.type === 'youtube' ? (
        <div className="w-full overflow-hidden rounded-xl bg-black aspect-[9/16] max-h-[520px] mx-auto">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.src}?autoplay=1&rel=0`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
      ) : (
        <div className="w-full overflow-hidden rounded-xl bg-black">
          <video
            src={video.src}
            poster={video.poster}
            controls
            autoPlay
            playsInline
            preload="metadata"
            className="w-full max-h-[520px] mx-auto"
          />
        </div>
      )}
    </section>
  );
}
