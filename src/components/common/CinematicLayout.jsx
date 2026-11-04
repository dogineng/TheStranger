import React from 'react';
import Header from './Header.jsx';
import ProgressIndicator from './ProgressIndicator.jsx';

export default function CinematicLayout({
  children,
  currentSceneId,
  currentStage,
  completedSceneIds,
  onReset,
  soundEnabled,
  onToggleSound
}) {
  const showProgress = ['VN_PLAY', 'CUT_SCENE', 'ACTOR_CHAT', 'SPOILER_CHECK'].includes(currentStage);

  return (
    <div className="relative w-full min-h-screen bg-cinema-950 text-slate-100 flex flex-col overflow-x-hidden film-grain">
      {/* 고정 상단 슬레이트 헤더 */}
      <Header
        currentSceneId={currentSceneId}
        currentStage={currentStage}
        onReset={onReset}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
      />

      {/* 장면 진행 바 (장면 진행 단계에서만 노출) */}
      {showProgress && (
        <ProgressIndicator
          currentSceneId={currentSceneId}
          completedSceneIds={completedSceneIds}
        />
      )}

      {/* 메인 뷰포트 영역 (16:9 비율 유지 또는 세로 확장 반응형) */}
      <main className="flex-1 w-full flex flex-col items-center justify-center relative overflow-hidden film-vignette">
        <div className="w-full max-w-6xl flex-1 flex flex-col items-center justify-center">
          {children}
        </div>
      </main>
    </div>
  );
}
