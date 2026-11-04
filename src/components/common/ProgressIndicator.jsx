import React from 'react';
import { Check, ShieldAlert, Film } from 'lucide-react';

const SCENES_META = [
  { id: 'scene01', num: '01', name: '장례식', spoiler: false },
  { id: 'scene02', num: '02', name: '마리', spoiler: false },
  { id: 'scene03', num: '03', name: '해변', spoiler: true },
  { id: 'scene04', num: '04', name: '법정', spoiler: false },
  { id: 'scene05', num: '05', name: '마지막 선택', spoiler: true },
];

export default function ProgressIndicator({ currentSceneId, completedSceneIds = [] }) {
  const currentIndex = SCENES_META.findIndex(s => s.id === currentSceneId);

  return (
    <div className="w-full bg-cinema-950/70 border-b border-cinema-850 px-4 py-2 backdrop-blur-sm">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-1 sm:gap-2">
        {SCENES_META.map((scene, idx) => {
          const isCompleted = completedSceneIds.includes(scene.id);
          const isCurrent = scene.id === currentSceneId;
          const isFuture = !isCompleted && !isCurrent;

          return (
            <div key={scene.id} className="flex-1 flex items-center">
              <div
                className={`flex-1 flex items-center gap-1.5 sm:gap-2 px-2 py-1.5 rounded-lg border transition-all ${
                  isCurrent
                    ? 'bg-cinema-800/90 border-cinema-gold/70 text-cinema-gold shadow-sm'
                    : isCompleted
                    ? 'bg-cinema-900/60 border-cinema-700/50 text-emerald-400'
                    : 'bg-cinema-950/40 border-cinema-850/60 text-slate-400 opacity-60'
                }`}
              >
                {/* 인덱스 뱃지 */}
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold shrink-0 ${
                    isCompleted
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      : isCurrent
                      ? 'bg-cinema-gold text-cinema-950 font-black'
                      : 'bg-cinema-850 text-slate-400'
                  }`}
                >
                  {isCompleted ? <Check className="w-3 h-3 stroke-[3]" /> : scene.num}
                </div>

                {/* 장면명 (모바일에서는 축약) */}
                <span className="text-xs font-sans font-medium truncate hidden sm:inline">
                  {scene.name}
                </span>

                {/* 스포일러 주의 아이콘 */}
                {scene.spoiler && (
                  <span
                    title="스포일러 방지 선택지가 포함된 장면입니다"
                    className="ml-auto text-amber-500 shrink-0"
                  >
                    <ShieldAlert className="w-3 h-3" />
                  </span>
                )}
              </div>

              {/* 장면 간 연결선 */}
              {idx < SCENES_META.length - 1 && (
                <div
                  className={`w-2 sm:w-3 h-[1px] mx-0.5 sm:mx-1 ${
                    idx < currentIndex || isCompleted
                      ? 'bg-emerald-500/50'
                      : 'bg-cinema-800'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
