import React, { useState, useEffect } from 'react';
import ImageWithFallback from '../common/ImageWithFallback.jsx';
import CharacterLayer from './CharacterLayer.jsx';
import DialogueBox from './DialogueBox.jsx';
import ChoiceSelector from './ChoiceSelector.jsx';
import SpoilerGateModal from '../spoiler/SpoilerGateModal.jsx';
import ClapperTransition from '../common/ClapperTransition.jsx';
import {
  getInitialNode,
  findNodeById,
  getNextNodeId,
  getChoiceNextNodeId,
  isSceneEndNode,
  isSpoilerGateNode
} from '../../utils/scriptEngine.js';

export default function SceneViewer({ sceneData, onSceneEnd, onEarlyExit }) {
  const [currentNode, setCurrentNode] = useState(null);
  const [history, setHistory] = useState([]);
  const [showClapper, setShowClapper] = useState(false);

  // 새 장면 로드 시 초기 노드 설정
  useEffect(() => {
    if (sceneData) {
      const initial = getInitialNode(sceneData);
      setCurrentNode(initial);
      setHistory([]);
      setShowClapper(false);
    }
  }, [sceneData]);

  if (!sceneData || !currentNode) {
    return (
      <div className="w-full h-[600px] flex items-center justify-center text-slate-500 font-mono text-xs">
        장면 데이터를 불러오는 중...
      </div>
    );
  }

  // 일반 노드(대사/내레이션) 다음 버튼 클릭
  const handleAdvanceNext = () => {
    // 히스토리에 현재 노드 기록
    if (currentNode.text) {
      setHistory(prev => [...prev, { speaker: currentNode.speaker, text: currentNode.text }]);
    }

    const nextId = getNextNodeId(currentNode);
    if (!nextId || nextId === 'node_end') {
      setShowClapper(true);
      return;
    }

    const nextNode = findNodeById(sceneData, nextId);
    if (nextNode) {
      if (isSceneEndNode(nextNode)) {
        setShowClapper(true);
      } else {
        setCurrentNode(nextNode);
      }
    } else {
      console.warn(`[Scene Engine] 다음 노드를 찾을 수 없습니다: ${nextId}. 장면을 종료합니다.`);
      setShowClapper(true);
    }
  };

  // 선택지 선택 핸들러
  const handleSelectChoice = (choiceIndex, nextNodeId) => {
    const selectedChoice = currentNode.choices[choiceIndex];
    if (selectedChoice) {
      setHistory(prev => [
        ...prev,
        { speaker: '관찰자 선택', text: `[선택] ${selectedChoice.text}` }
      ]);
    }

    const nextNode = findNodeById(sceneData, nextNodeId);
    if (nextNode) {
      if (isSceneEndNode(nextNode)) {
        setShowClapper(true);
      } else {
        setCurrentNode(nextNode);
      }
    } else {
      setShowClapper(true);
    }
  };

  // 스포일러 게이트에서 계속 진행 선택
  const handleContinueSpoiler = (continueNextId) => {
    const nextNode = findNodeById(sceneData, continueNextId);
    if (nextNode) {
      setCurrentNode(nextNode);
    } else {
      setShowClapper(true);
    }
  };

  return (
    <div className="relative w-full h-[600px] sm:h-[680px] max-w-5xl mx-auto rounded-2xl overflow-hidden bg-cinema-950 border border-cinema-800 shadow-2xl flex flex-col justify-between">
      {/* 1. 배경 레이어 */}
      <div className="absolute inset-0 z-0">
        <ImageWithFallback
          src={sceneData.background}
          alt={sceneData.title}
          title={sceneData.title}
          type="background"
          className="w-full h-full object-cover object-center filter brightness-90 transition-all duration-700"
        />
        {/* 시네마틱 오버레이 틴트 */}
        <div className="absolute inset-0 bg-gradient-to-t from-cinema-950/90 via-transparent to-cinema-950/40 pointer-events-none" />
      </div>

      {/* 2. 상단 장면 제목 타이포그래피 (워터마크) */}
      <div className="relative z-10 p-4 sm:p-6 flex justify-between items-start pointer-events-none">
        <div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-cinema-800/80">
          <div className="text-[10px] font-mono text-cinema-gold font-bold tracking-wider">
            {sceneData.sceneId ? sceneData.sceneId.toUpperCase() : 'SCENE'}
          </div>
          <div className="text-xs sm:text-sm font-serif font-bold text-white">
            {sceneData.title}
          </div>
        </div>
      </div>

      {/* 3. 인물 스프라이트 레이어 */}
      <CharacterLayer
        character={currentNode.character}
        speaker={currentNode.speaker}
      />

      {/* 4. 선택지 오버레이 (노드 타입이 choice일 때) */}
      {currentNode.type === 'choice' && (
        <ChoiceSelector
          node={currentNode}
          onSelectChoice={handleSelectChoice}
        />
      )}

      {/* 5. 스포일러 게이트 모달 (노드 타입이 spoiler_gate일 때) */}
      {isSpoilerGateNode(currentNode) && (
        <SpoilerGateModal
          node={currentNode}
          onContinue={handleContinueSpoiler}
          onEarlyExit={onEarlyExit}
        />
      )}

      {/* 6. 대사 및 내레이션 박스 (choice나 spoiler_gate가 아닐 때 렌더링) */}
      {currentNode.type !== 'choice' && !isSpoilerGateNode(currentNode) && !showClapper && (
        <DialogueBox
          speaker={currentNode.speaker}
          text={currentNode.text}
          onNext={handleAdvanceNext}
          history={history}
        />
      )}

      {/* 7. 장면 종료 슬레이트 'CUT!' 연출 */}
      {showClapper && (
        <ClapperTransition
          sceneId={sceneData.sceneId}
          onComplete={onSceneEnd}
        />
      )}
    </div>
  );
}
