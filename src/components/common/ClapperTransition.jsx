import React, { useEffect, useState } from 'react';
import { Clapperboard, Sparkles, ArrowRight } from 'lucide-react';

export default function ClapperTransition({ sceneId, onComplete, autoAdvanceMs = 2200 }) {
  const [clapped, setClapped] = useState(false);

  useEffect(() => {
    // 0.2초 후 슬레이트 딱 닫히는 애니메이션
    const clapTimer = setTimeout(() => {
      setClapped(true);
    }, 200);

    // 자동 전환 타이머
    const completeTimer = setTimeout(() => {
      onComplete();
    }, autoAdvanceMs);

    return () => {
      clearTimeout(clapTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete, autoAdvanceMs]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in select-none">
      <div className="max-w-md w-full text-center space-y-6">
        {/* 슬레이트 애니메이션 박스 */}
        <div className="relative mx-auto w-64 bg-cinema-900 border-2 border-cinema-700 rounded-xl overflow-hidden shadow-film">
          {/* 상단 빗금 슬레이트 바 */}
          <div
            className={`h-12 bg-white flex items-center overflow-hidden transition-transform duration-200 origin-bottom-left ${
              clapped ? 'rotate-0' : '-rotate-12'
            }`}
            style={{
              backgroundImage: 'repeating-linear-gradient(45deg, #111, #111 20px, #fff 20px, #fff 40px)'
            }}
          />

          {/* 슬레이트 본문 */}
          <div className="p-4 space-y-2 bg-cinema-900 text-left">
            <div className="flex justify-between items-center text-[10px] font-mono text-cinema-gold font-bold">
              <span>PROD: THE STRANGER</span>
              <span>SCENE: {sceneId ? sceneId.toUpperCase() : '01'}</span>
            </div>
            <div className="border-t border-cinema-800 pt-2 flex justify-between text-xs font-mono text-slate-300">
              <span>TAKE: 01</span>
              <span className="text-emerald-400 font-bold">SOUND: SYNC</span>
            </div>
          </div>
        </div>

        {/* 촬영 종료 타이포그래피 */}
        <div className="space-y-1.5 animate-pulse">
          <div className="text-3xl sm:text-4xl font-serif font-black tracking-widest text-white">
            CUT! OK!
          </div>
          <p className="text-xs font-mono text-cinema-gold">
            장면 촬영이 종료되었습니다. 배우와의 대화 준비 중...
          </p>
        </div>

        <div>
          <button
            onClick={onComplete}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cinema-850 hover:bg-cinema-800 text-slate-300 text-xs font-mono border border-cinema-700 transition-colors"
          >
            <span>대기실로 바로 이동</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
