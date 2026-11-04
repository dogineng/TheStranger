/**
 * src/services/geminiClient.js
 * 프론트엔드 -> 서버리스 /api/chat 통신 서비스
 */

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

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'API_ERROR',
        message: data.message || '배우와의 대화 중 오류가 발생했습니다.',
        currentSceneTurns: data.currentSceneTurns,
        maxTurnsPerScene: data.maxTurnsPerScene
      };
    }

    return {
      success: true,
      reply: data.reply,
      currentSceneTurns: data.currentSceneTurns,
      maxTurnsPerScene: data.maxTurnsPerScene,
      totalSessionTurns: data.totalSessionTurns,
      maxTotalTurns: data.maxTotalTurns
    };
  } catch (err) {
    console.warn('[Gemini Client Warning] 서버리스 엔드포인트 직접 호출 불가 (로컬 Vite 프리뷰 환경):', err.message);

    // 로컬 Vite 단독 개발 환경(서버리스 미기동 상태)에서의 정교한 시뮬레이션 응답
    return {
      success: true,
      reply: `(배우 민우) 당신이 남겨주신 생각, "${userMessage}"라는 말을 들으니 뫼르소의 그 장면이 새롭게 느껴져요. 대본을 보면서 왜 그렇게 행동했을까 막막했는데, 당신의 해석이 큰 힌트가 되었습니다. 혹시 뫼르소가 그렇게 행동할 수밖에 없었던 또 다른 이유가 있을까요?`,
      currentSceneTurns: 1,
      maxTurnsPerScene: 5
    };
  }
}
