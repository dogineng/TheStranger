import React, { useState } from 'react';
import CinematicLayout from './components/common/CinematicLayout.jsx';
import TitleScreen from './components/common/TitleScreen.jsx';
import IntroScreen from './components/common/IntroScreen.jsx';
import SceneViewer from './components/visual-novel/SceneViewer.jsx';
import ActorChatModal from './components/ai-chat/ActorChatModal.jsx';
import ReadingRecordView from './components/reading-record/ReadingRecordView.jsx';

import scene01Data from './data/scenes/scene01.json';
import scene02Data from './data/scenes/scene02.json';
import scene03Data from './data/scenes/scene03.json';
import scene04Data from './data/scenes/scene04.json';
import scene05Data from './data/scenes/scene05.json';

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
  const [previousSummaries, setPreviousSummaries] = useState([]);

  // 현재 활성화된 장면 데이터
  const activeSceneData = SCENES_MAP[currentSceneId] || scene01Data;

  // 1. 타이틀 -> 인트로 브리핑
  const handleStartTitle = () => {
    setCurrentStage('INTRO');
  };

  // 2. 인트로 -> 첫 번째 장면 (Scene 01) 시작
  const handleStartFirstScene = () => {
    setCurrentSceneId('scene01');
    setCurrentStage('VN_PLAY');
  };

  // 3. 인트로 -> 타이틀로 복귀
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

  // 6. AI 배우 대화 마무리 후 다음 장면 또는 최종 독서 기록으로 이동
  const handleFinishChat = (summaryLine) => {
    if (summaryLine) {
      setPreviousSummaries(prev => [...prev, summaryLine]);
    }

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
      setPreviousSummaries([]);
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

      {/* 3. 비주얼 노벨 뷰어 */}
      {currentStage === 'VN_PLAY' && (
        <SceneViewer
          sceneData={activeSceneData}
          onSceneEnd={handleSceneEnd}
          onEarlyExit={handleEarlyExit}
        />
      )}

      {/* 4. AI 배우와의 1:1 대화 모달 */}
      {currentStage === 'ACTOR_CHAT' && (
        <ActorChatModal
          sceneId={currentSceneId}
          sceneTitle={activeSceneData.title}
          previousSummaries={previousSummaries}
          onFinishChat={handleFinishChat}
        />
      )}

      {/* 5. 독서 기록 화면 (스포일러 조기 종료 또는 최종 완주) */}
      {currentStage === 'RECORDING' && (
        <ReadingRecordView
          checkpointKey={earlyExitCheckpoint || 'final_complete'}
          previousSummaries={previousSummaries}
          onReset={handleResetToTitle}
        />
      )}
    </CinematicLayout>
  );
}
