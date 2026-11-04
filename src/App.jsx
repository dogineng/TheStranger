import React, { useState } from 'react';
import CinematicLayout from './components/common/CinematicLayout.jsx';
import TitleScreen from './components/common/TitleScreen.jsx';
import IntroScreen from './components/common/IntroScreen.jsx';
import SceneViewer from './components/visual-novel/SceneViewer.jsx';

import scene01Data from './data/scenes/scene01.json';
import scene02Data from './data/scenes/scene02.json';
import scene03Data from './data/scenes/scene03.json';
import scene04Data from './data/scenes/scene04.json';
import scene05Data from './data/scenes/scene05.json';
import readingQuestionsData from './data/readingQuestions.json';
import { MessageSquare, ArrowRight, BookOpen, CheckCircle2 } from 'lucide-react';

const SCENES_MAP = {
  scene01: scene01Data,
  scene02: scene02Data,
  scene03: scene03Data,
  scene04: scene04Data,
  scene05: scene05Data
};

const SCENE_ORDER = ['scene01', 'scene02', 'scene03', 'scene04', 'scene05'];

export default function App() {
  // 전체 시퀀스 상태 머신
  // STAGES: 'TITLE' | 'INTRO' | 'VN_PLAY' | 'CUT_SCENE' | 'ACTOR_CHAT' | 'RECORDING'
  const [currentStage, setCurrentStage] = useState('TITLE');
  const [currentSceneId, setCurrentSceneId] = useState('scene01');
  const [completedSceneIds, setCompletedSceneIds] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [earlyExitCheckpoint, setEarlyExitCheckpoint] = useState(null);

  // 현재 장면 데이터 객체
  const activeSceneData = SCENES_MAP[currentSceneId] || scene01Data;

  // 1. 타이틀 -> 인트로
  const handleStartTitle = () => {
    setCurrentStage('INTRO');
  };

  // 2. 인트로 -> 첫 번째 장면 (Scene 01) 시작
  const handleStartFirstScene = () => {
    setCurrentSceneId('scene01');
    setCurrentStage('VN_PLAY');
  };

  // 3. 인트로 -> 타이틀로 뒤로가기
  const handleBackToIntro = () => {
    setCurrentStage('TITLE');
  };

  // 4. 비주얼 노벨 장면 종료(슬레이트 컷 완료) 시 -> AI 배우 대화로 이동
  const handleSceneEnd = () => {
    if (!completedSceneIds.includes(currentSceneId)) {
      setCompletedSceneIds(prev => [...prev, currentSceneId]);
    }
    setCurrentStage('ACTOR_CHAT');
  };

  // 5. 스포일러 게이트에서 "여기서 멈추기" 조기 종료 선택 시
  const handleEarlyExit = (checkpointKey) => {
    console.log(`[Early Exit Triggered] 스포일러 방지 조기 종료 활성화: ${checkpointKey}`);
    setEarlyExitCheckpoint(checkpointKey);
    setCurrentStage('RECORDING');
  };

  // 6. AI 배우 대화 완료 후 -> 다음 장면으로 이동 또는 최종 독서 기록으로 이동
  const handleProceedNextFromChat = () => {
    const currentIndex = SCENE_ORDER.indexOf(currentSceneId);
    if (currentIndex >= 0 && currentIndex < SCENE_ORDER.length - 1) {
      const nextSceneId = SCENE_ORDER[currentIndex + 1];
      setCurrentSceneId(nextSceneId);
      setCurrentStage('VN_PLAY');
    } else {
      // 모든 5개 장면 완주 시 최종 독서 기록
      setEarlyExitCheckpoint('final_complete');
      setCurrentStage('RECORDING');
    }
  };

  // 전체 리셋 (타이틀로 복귀)
  const handleResetToTitle = () => {
    if (window.confirm('타이틀 화면으로 돌아가시겠습니까? 현재 진행 상황은 초기화됩니다.')) {
      setCurrentStage('TITLE');
      setCurrentSceneId('scene01');
      setCompletedSceneIds([]);
      setEarlyExitCheckpoint(null);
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

      {/* 2. 작품 및 촬영 현장 안내 브리핑 */}
      {currentStage === 'INTRO' && (
        <IntroScreen
          onStartFirstScene={handleStartFirstScene}
          onBack={handleBackToIntro}
        />
      )}

      {/* 3. 비주얼 노벨 뷰어 (PHASE 3 핵심 엔진 구동) */}
      {currentStage === 'VN_PLAY' && (
        <SceneViewer
          sceneData={activeSceneData}
          onSceneEnd={handleSceneEnd}
          onEarlyExit={handleEarlyExit}
        />
      )}

      {/* 4. AI 배우와의 대화 (PHASE 3 프리뷰 -> PHASE 5에서 Gemini API 연동 완료 예정) */}
      {currentStage === 'ACTOR_CHAT' && (
        <div className="w-full max-w-2xl p-6 sm:p-8 bg-cinema-900 border border-cinema-750 rounded-2xl shadow-film text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-cinema-gold/15 border border-cinema-gold/30 text-cinema-gold mx-auto flex items-center justify-center shadow-lg">
            <MessageSquare className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cinema-850 text-cinema-gold text-xs font-mono font-bold">
              <span>ACTOR'S GREEN ROOM</span>
            </div>
            <h2 className="text-2xl font-serif font-bold text-white">
              배우의 분장실: {activeSceneData.title} 촬영 종료
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed text-balance-ko">
              촬영이 무사히 끝났습니다. PHASE 5에서 Gemini API와 실시간 연동될 1:1 대화 인터페이스 연결 지점입니다.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-cinema-950/80 border border-cinema-800 text-left text-xs font-mono text-slate-300 space-y-1.5">
            <div className="text-emerald-400 font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> PHASE 3 비주얼 노벨 엔진 테스트 통과
            </div>
            <div className="text-slate-400">• JSON 스크립트 노드 파싱 및 선택지 분기 정상 작동</div>
            <div className="text-slate-400">• 대사 타이핑 및 백로그 히스토리 정상 작동</div>
            <div className="text-slate-400">• 슬레이트 'CUT! OK!' 트랜지션 정상 작동</div>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={handleProceedNextFromChat}
              className="px-6 py-3 rounded-xl bg-cinema-gold hover:bg-amber-400 text-cinema-950 font-sans font-bold text-sm transition-all shadow-lg flex items-center gap-2"
            >
              <span>다음 단계로 이동</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 5. 독서 기록 화면 (스포일러 조기 종료 또는 최종 완주) */}
      {currentStage === 'RECORDING' && (
        <div className="w-full max-w-2xl p-6 sm:p-8 bg-cinema-900 border border-cinema-750 rounded-2xl shadow-film text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 mx-auto flex items-center justify-center shadow-lg">
            <BookOpen className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-mono font-bold">
              <span>READING LOG CHECKPOINT</span>
            </div>
            <h2 className="text-2xl font-serif font-bold text-white">
              {readingQuestionsData.checkpoints[earlyExitCheckpoint]?.stageTitle || '독서 기록 작성'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed text-balance-ko">
              {readingQuestionsData.checkpoints[earlyExitCheckpoint]?.description || '지금까지의 관찰을 바탕으로 생각을 정리합니다.'}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-cinema-950 border border-cinema-800 text-left text-xs text-slate-300 space-y-2">
            <div className="font-bold text-cinema-gold">선택형 성찰 질문 (PHASE 6 연동 예정):</div>
            {readingQuestionsData.checkpoints[earlyExitCheckpoint]?.questions.map((q, idx) => (
              <div key={q.id} className="text-slate-300">
                {idx + 1}. {q.text}
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              onClick={handleResetToTitle}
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
