import React from 'react';
import { Clapperboard, Film, RotateCcw, Volume2, VolumeX, ShieldAlert } from 'lucide-react';

export default function Header({ currentSceneId, currentStage, onReset, soundEnabled, onToggleSound }) {
  const sceneTitles = {
    scene01: 'SCENE 01. 어머니의 장례식',
    scene02: 'SCENE 02. 마리와의 관계',
    scene03: 'SCENE 03. 해변의 사건',
    scene04: 'SCENE 04. 법정과 재판',
    scene05: 'SCENE 05. 법정과 마지막 선택'
  };

  const stageLabels = {
    TITLE: '타이틀',
    INTRO: '현장 브리핑',
    VN_PLAY: '촬영 진행 중 (RECORDING)',
    CUT_SCENE: '촬영 컷 (CUT! OK)',
    ACTOR_CHAT: '배우와의 대화 (INTERVIEW)',
    SPOILER_CHECK: '스포일러 분기',
    RECORDING: '독서 기록 작성'
  };

  const isVNOrChat = ['VN_PLAY', 'CUT_SCENE', 'ACTOR_CHAT', 'SPOILER_CHECK'].includes(currentStage);

  return (
    <header className="w-full bg-cinema-900/95 border-b border-cinema-800/80 px-4 py-2.5 backdrop-blur-md z-30 flex items-center justify-between transition-all">
      {/* 좌측: 로고 및 프로젝트명 */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-cinema-gold/15 border border-cinema-gold/30 flex items-center justify-center text-cinema-gold">
          <Clapperboard className="w-4 h-4" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-serif font-black tracking-wider text-sm text-slate-100">
              THE STRANGER
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cinema-800 text-cinema-gold border border-cinema-700/60 font-semibold">
              SCENE 1
            </span>
          </div>
          <span className="text-[11px] text-slate-400 font-sans hidden sm:inline-block">
            알베르 카뮈 『이방인』 인터랙티브 문학 비주얼 노벨
          </span>
        </div>
      </div>

      {/* 중앙: 현재 장면 및 상태 인디케이터 (장면 진행 시에만 노출) */}
      {isVNOrChat && (
        <div className="hidden md:flex items-center gap-2.5 px-3 py-1 rounded-full bg-cinema-950/80 border border-cinema-800">
          <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          <span className="text-xs font-mono font-medium text-slate-300">
            {sceneTitles[currentSceneId] || currentSceneId}
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-[11px] font-mono text-cinema-gold">
            {stageLabels[currentStage] || currentStage}
          </span>
        </div>
      )}

      {/* 우측 액션 도구: 사운드 토글 & 처음으로 */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          onClick={onToggleSound}
          title={soundEnabled ? '효과음 끄기' : '효과음 켜기'}
          className="p-2 rounded-lg bg-cinema-850 hover:bg-cinema-800 text-slate-400 hover:text-slate-200 border border-cinema-800 transition-colors"
        >
          {soundEnabled ? <Volume2 className="w-4 h-4 text-cinema-gold" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {currentStage !== 'TITLE' && (
          <button
            onClick={onReset}
            title="타이틀로 돌아가기"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-cinema-850 hover:bg-cinema-800 text-slate-400 hover:text-rose-400 border border-cinema-800 text-xs font-sans transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">처음으로</span>
          </button>
        )}
      </div>
    </header>
  );
}
