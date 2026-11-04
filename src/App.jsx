import React, { useState } from 'react';
import CinematicLayout from './components/common/CinematicLayout.jsx';
import TitleScreen from './components/common/TitleScreen.jsx';
import IntroScreen from './components/common/IntroScreen.jsx';
import { Clapperboard, Play, Sparkles, CheckCircle2 } from 'lucide-react';

export default function App() {
  // 전체 시퀀스 상태 머신
  // STAGES: 'TITLE' | 'INTRO' | 'VN_PLAY' | 'CUT_SCENE' | 'ACTOR_CHAT' | 'SPOILER_CHECK' | 'RECORDING'
  const [currentStage, setCurrentStage] = useState('TITLE');
  const [currentSceneId, setCurrentSceneId] = useState('scene01');
  const [completedSceneIds, setCompletedSceneIds] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(false);

  // 단계 전이 핸들러
  const handleStartTitle = () => {
    setCurrentStage('INTRO');
  };

  const handleStartFirstScene = () => {
    setCurrentSceneId('scene01');
    setCurrentStage('VN_PLAY');
  };

  const handleBackToIntro = () => {
    setCurrentStage('TITLE');
  };

  const handleResetToTitle = () => {
    if (window.confirm('타이틀 화면으로 돌아가시겠습니까? 현재 진행 상황은 초기화됩니다.')) {
      setCurrentStage('TITLE');
      setCurrentSceneId('scene01');
      setCompletedSceneIds([]);
    }
  };

  const handleToggleSound = () => {
    setSoundEnabled(prev => !prev);
  };

  return (
    <CinematicLayout
      currentSceneId={currentSceneId}
      currentStage={currentStage}
      completedSceneIds={completedSceneIds}
      onReset={handleResetToTitle}
      soundEnabled={soundEnabled}
      onToggleSound={handleToggleSound}
    >
      {/* 1. 타이틀 화면 */}
      {currentStage === 'TITLE' && (
        <TitleScreen onStart={handleStartTitle} />
      )}

      {/* 2. 작품 및 촬영장 소개 브리핑 */}
      {currentStage === 'INTRO' && (
        <IntroScreen
          onStartFirstScene={handleStartFirstScene}
          onBack={handleBackToIntro}
        />
      )}

      {/* 3. 비주얼 노벨 단계 (PHASE 2 프리뷰 플레이스홀더 -> PHASE 3에서 완성된 SceneViewer 엔진 탑재) */}
      {currentStage === 'VN_PLAY' && (
        <div className="w-full max-w-4xl p-6 sm:p-10 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-cinema-850 border border-cinema-gold/40 text-cinema-gold mx-auto flex items-center justify-center shadow-lg">
            <Clapperboard className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>PHASE 2 UI LAYOUT VERIFIED</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
              SCENE 01. 어머니의 장례식
            </h2>
            <p className="text-sm text-slate-400 font-sans max-w-md mx-auto text-balance-ko">
              타이틀, 인트로 브리핑, 헤더 슬레이트 및 진행 인디케이터가 모두 유기적으로 연결되었습니다.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-cinema-900 border border-cinema-800 text-xs text-slate-300 font-mono text-left max-w-md mx-auto space-y-1">
            <div className="text-cinema-gold font-bold mb-1 font-sans">다음 단계: PHASE 3</div>
            <div>• JSON 스크립트 노드 엔진 (SceneViewer)</div>
            <div>• 대사창, 타이핑 효과, 인물 스프라이트 레이어</div>
            <div>• 정적 선택지 분기 및 슬레이트 'CUT!' 연출</div>
          </div>

          <div className="pt-2">
            <button
              onClick={() => setCurrentStage('TITLE')}
              className="px-5 py-2.5 rounded-xl bg-cinema-850 hover:bg-cinema-800 text-slate-300 text-xs font-medium border border-cinema-700 transition-colors"
            >
              타이틀 화면으로 돌아가기
            </button>
          </div>
        </div>
      )}
    </CinematicLayout>
  );
}
