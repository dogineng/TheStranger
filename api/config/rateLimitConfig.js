// api/config/rateLimitConfig.js
// 사용량 제한 및 레이트 리밋 설정 (서버 사이드 전용)

export const RATE_LIMIT_CONFIG = {
  // 대화 턴 제한 (서버 사이드 Redis에서 강제 검증)
  maxTurnsPerScene: 5,        // 장면당 학생 발화 최대 5회
  maxTotalTurnsPerSession: 25,// 전체 세션 누적 학생 발화 최대 25회

  // 빈도 제한 (Rate Limiting)
  rateLimitWindowSec: 60,     // 60초
  maxRequestsPerWindow: 5,    // IP 및 세션당 1분간 최대 5회

  // 토큰 및 텍스트 길이 제한
  maxInputChars: 300,         // 입력 글자 수 최대 300자
  minInputChars: 2,           // 최소 2자 이상
  estimatedInputTokenMax: 200,// 입력 예상 토큰 한도
  // Gemini 출력 토큰 상한은 api/config/aiConfig.js(maxOutputTokens)에서 관리

  // 에러 응답 코드
  errorCodes: {
    SCENE_LIMIT_REACHED: 'SCENE_TURN_LIMIT_REACHED',
    SESSION_LIMIT_REACHED: 'SESSION_TOTAL_TURN_LIMIT_REACHED',
    RATE_LIMIT_EXCEEDED: 'TOO_MANY_REQUESTS',
    INPUT_TOO_LONG: 'MESSAGE_LENGTH_EXCEEDED',
    DUPLICATE_MESSAGE: 'CONSECUTIVE_DUPLICATE_MESSAGE'
  }
};
