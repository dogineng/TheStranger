import React, { useState, useEffect } from 'react';
import { ImageOff, Film, User } from 'lucide-react';

export default function ImageWithFallback({
  src,
  alt = '',
  className = '',
  type = 'background', // 'background' | 'character'
  title = '',
  style = {}
}) {
  const [error, setError] = useState(false);

  // src가 바뀌면 이전 이미지의 실패 상태를 초기화 (한 번 실패 후 다음 이미지가 플레이스홀더로 남는 문제 방지)
  useEffect(() => {
    setError(false);
  }, [src]);

  if (!src || error) {
    if (type === 'character') {
      return (
        <div
          style={style}
          className={`flex flex-col items-center justify-center bg-cinema-900/80 border-2 border-dashed border-cinema-700/80 rounded-2xl p-4 text-center text-slate-400 ${className}`}
        >
          <div className="w-16 h-16 rounded-full bg-cinema-800 flex items-center justify-center text-cinema-gold mb-2">
            <User className="w-8 h-8" />
          </div>
          <span className="text-xs font-mono font-bold text-slate-300">{title || alt || '인물 스프라이트'}</span>
          <span className="text-[10px] text-slate-500 font-mono mt-1">이미지 준비 중</span>
        </div>
      );
    }

    return (
      <div
        style={style}
        className={`flex flex-col items-center justify-center bg-gradient-to-b from-cinema-950 via-cinema-900 to-cinema-950 border border-cinema-800 text-slate-400 ${className}`}
      >
        <Film className="w-12 h-12 text-cinema-800 mb-2 animate-pulse" />
        <span className="text-xs font-mono text-slate-500">{title || alt || '장면 배경 플레이스홀더'}</span>
        <span className="text-[10px] text-slate-600 font-mono mt-0.5">{src}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      style={style}
      className={className}
      onError={(e) => {
        console.warn(`[Image Load Warning] 에셋 로드 실패: ${src}. 플레이스홀더로 대체합니다.`);
        setError(true);
      }}
    />
  );
}
