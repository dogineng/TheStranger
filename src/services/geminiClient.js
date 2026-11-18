/**
 * src/services/geminiClient.js
 * 프론트엔드 -> 서버리스 /api/chat 통신 서비스
 */

import actorPromptData from '../data/actorPrompt.json';

const SESSION_KEY = 'the_stranger_session_id';

/**
 * 브라우저 세션 ID 가져오기 (없으면 자동 생성)
 */
export function getSessionId() {
  let sessionId = sessionStorage.getItem(SESSION_KEY);
  if (!sessionId) {
    sessionId = 'user_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now();
    sessionStorage.setItem(SESSION_KEY, sessionId);
  }
  return sessionId;
}

/**
 * AI 배우에게 메시지 전송 및 응답 수신
 */
export async function sendActorMessage({
  sceneId,
  userMessage,
  chatHistory = [],
  previousSummaries = []
}) {
  const sessionId = getSessionId();

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        sessionId,
        sceneId,
        userMessage,
        chatHistory,
        previousSummaries
      })
    });

    let data = {};
    try {
      data = await response.json();
    } catch {
      // JSON이 아닌 응답(예: 게이트웨이 오류 페이지)
      data = {};
    }

    if (!response.ok) {
      return {
        success: false,
        error: data.error || (response.status === 503 ? 'ACTOR_UNAVAILABLE' : 'API_ERROR'),
        message: data.message || '배우와 대화 중 문제가 발생했습니다.',
        retryable: data.retryable ?? response.status >= 500,
        currentSceneTurns: data.currentSceneTurns,
        maxTurnsPerScene: data.maxTurnsPerScene
      };
    }

    return {
      success: true,
      source: data.source || 'ai',
      reply: data.reply,
      currentSceneTurns: data.currentSceneTurns,
      maxTurnsPerScene: data.maxTurnsPerScene,
      totalSessionTurns: data.totalSessionTurns,
      maxTotalTurns: data.maxTotalTurns
    };
  } catch (err) {
    console.warn('[Gemini Client Warning] /api/chat 호출 실패:', err.message);

    // 실제 배포 환경에서는 가짜 대사를 보여주지 않고 재시도 안내만 표시
    if (!import.meta.env.DEV) {
      return {
        success: false,
        error: 'NETWORK_ERROR',
        message: '네트워크 연결이 불안정해 배우에게 전달하지 못했어요. 잠시 후 다시 시도해 주세요.',
        retryable: true
      };
    }

    // 로컬 Vite 단독 개발 환경(서버리스 미기동 상태)에서의 심층 시뮬레이션 응답
    const sceneInfo = actorPromptData.sceneQuestions?.[sceneId] || {};
    const dilemmaSnippet = sceneInfo.actingDilemma || '인물의 동기를 단순히 선악의 잣대로 규정하기 어렵다는 고민이 계속 들었습니다.';
    const angles = sceneInfo.probingAngles || [];
    const probeQuestion = angles.length ? angles[Math.floor(Math.random() * angles.length)] : '당신이라면 이 상황에서 뫼르소의 선택과 태도를 어떻게 해석하시겠어요?';

    return {
      success: true,
      reply: `(뫼르소 역 배우) "${userMessage}"라고 하신 부분이 인상적이에요. 저도 대본을 연구하면서 ${dilemmaSnippet} ${probeQuestion}`,
      currentSceneTurns: 1,
      maxTurnsPerScene: 5
    };
  }
}
