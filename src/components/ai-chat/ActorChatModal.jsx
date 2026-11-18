import React, { useState, useEffect } from 'react';
import ChatHistory from './ChatHistory.jsx';
import ChatInput from './ChatInput.jsx';
import { sendActorMessage } from '../../services/geminiClient.js';
import actorPromptData from '../../data/actorPrompt.json';
import { Clapperboard, ArrowRight, Sparkles, MessageCircle } from 'lucide-react';

export default function ActorChatModal({
  sceneId,
  sceneTitle,
  previousSummaries = [],
  onFinishChat
}) {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sceneTurns, setSceneTurns] = useState(0);
  const [turnNotice, setTurnNotice] = useState('');
  const maxSceneTurns = 5;

  // 장면 진입 시 배우의 오프닝 질문 자동 로드
  useEffect(() => {
    const openingMsg = actorPromptData.sceneQuestions[sceneId]?.openingMessage ||
      '이번 장면을 연기하면서 뫼르소의 감정을 이해하기가 참 어려웠어요. 당신은 이 장면의 뫼르소를 어떻게 바라보셨나요?';

    setMessages([
      {
        role: 'actor',
        content: openingMsg
      }
    ]);
    setSceneTurns(0);
    setTurnNotice('');
  }, [sceneId]);

  // 실패한 마지막 전송 내용 (재시도용)
  const [failedText, setFailedText] = useState(null);

  // 학생 메시지 전송 핸들러
  const handleSendMessage = async (text, { isRetry = false } = {}) => {
    // 1. 학생 메시지 렌더링 (재시도 시에는 이미 표시된 말풍선을 재사용)
    const baseMessages = isRetry ? messages : [...messages, { role: 'user', content: text }];
    if (!isRetry) setMessages(baseMessages);
    setFailedText(null);
    setIsLoading(true);

    // 2. 서버리스 API 호출 (안내 말풍선(system)은 대화 맥락이 아니므로 제외)
    const result = await sendActorMessage({
      sceneId,
      userMessage: text,
      chatHistory: baseMessages.filter(m => m.role === 'user' || m.role === 'actor'),
      previousSummaries
    });

    setIsLoading(false);

    if (result.success) {
      // 준비된 대사(fallback)는 AI 응답과 구분해서 표시
      setMessages(prev => [
        ...prev,
        { role: 'actor', content: result.reply, prepared: result.source === 'fallback' }
      ]);
      if (typeof result.currentSceneTurns === 'number') {
        setSceneTurns(result.currentSceneTurns);
      }
      return;
    }

    if (result.error === 'SCENE_TURN_LIMIT_REACHED' || result.error === 'SESSION_TOTAL_TURN_LIMIT_REACHED' || result.error === 'SCENE_LIMIT_REACHED') {
      setTurnNotice(result.message);
      if (typeof result.currentSceneTurns === 'number') setSceneTurns(result.currentSceneTurns);
      return;
    }

    if (result.retryable) {
      // 배우 응답 실패: 턴은 차감되지 않았으므로 같은 메시지로 재시도 가능
      setFailedText(text);
      setMessages(prev => [...prev, { role: 'system', content: result.message }]);
      return;
    }

    // 그 외 입력 오류 등
    setMessages(prev => [...prev, { role: 'system', content: result.message || '메시지를 전달하지 못했습니다.' }]);
  };

  const handleRetry = () => {
    if (failedText) handleSendMessage(failedText, { isRetry: true });
  };

  // 대화 마무리 및 다음으로 이동
  const handleComplete = () => {
    // 학생의 마지막 답변을 요약 컨텍스트로 보존
    const userMsgs = messages.filter(m => m.role === 'user');
    let summaryLine = '';
    if (userMsgs.length > 0) {
      summaryLine = `[${sceneTitle}] 학생의 생각: "${userMsgs[userMsgs.length - 1].content.slice(0, 80)}..."`;
    }
    onFinishChat(summaryLine);
  };

  const isLimitReached = sceneTurns >= maxSceneTurns;

  return (
    <div className="w-full max-w-7xl mx-auto flex items-end gap-6">
    {/* 왼쪽: 뫼르소 역 배우 스탠딩 이미지 */}
    <div className="hidden md:flex w-[38%] shrink-0 h-[700px] sm:h-[760px] items-end justify-center pointer-events-none">
      <img
        src="/images/characters/actor-minu.png"
        alt="뫼르소 역 배우"
        className="h-full w-auto max-w-full object-contain drop-shadow-2xl"
      />
    </div>
    {/* 오른쪽: 대화창 */}
    <div className="relative flex-1 min-w-0 h-[620px] sm:h-[680px] rounded-2xl overflow-hidden bg-cinema-900 border border-cinema-750 shadow-2xl flex flex-col justify-between">
      {/* 1. 상단 배우 분장실 헤더 바 */}
      <div className="p-4 sm:p-5 bg-cinema-950/90 border-b border-cinema-800 flex items-center justify-between z-10 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cinema-gold/15 border border-cinema-gold/40 flex items-center justify-center text-cinema-gold shadow-sm">
            <Clapperboard className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-sm sm:text-base text-white">
                뫼르소 역 배우와의 대화
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold">
                대기실
              </span>
            </div>
            <div className="text-xs text-slate-400 font-sans">
              촬영 완료: {sceneTitle}
            </div>
          </div>
        </div>

        {/* 대화 횟수 인디케이터 및 완료 버튼 */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="text-right hidden sm:block">
            <div className="text-[10px] font-mono text-slate-500">장면 대화 한도</div>
            <div className="text-xs font-mono font-bold text-cinema-gold">
              {sceneTurns} / {maxSceneTurns}회
            </div>
          </div>

          <button
            onClick={handleComplete}
            className="group px-3.5 py-2 rounded-xl bg-cinema-gold hover:bg-amber-400 text-cinema-950 text-xs sm:text-sm font-sans font-bold transition-all shadow-md flex items-center gap-1.5"
          >
            <span>대화 마무리</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>

      {/* 2. 대화 타임라인 */}
      <ChatHistory messages={messages} isLoading={isLoading} />

      {/* 3. 입력창 및 전송 바 */}
      <ChatInput
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
        isLimitReached={isLimitReached}
        turnNotice={turnNotice}
        canRetry={!!failedText}
        onRetry={handleRetry}
      />
    </div>

    </div>
  );
}
