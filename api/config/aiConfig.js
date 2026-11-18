// api/config/aiConfig.js
// Gemini API 모델 설정 (서버 사이드 전용)

export const AI_CONFIG = {
  // 환경변수 GEMINI_MODEL_NAME이 지정되어 있으면 최우선 적용.
  // 개발 시점 기준 구글 AI 스튜디오 정식 지원 모델인 gemini-2.5-flash를 기본 모델로 권장
  defaultModel: process.env.GEMINI_MODEL_NAME || 'gemini-3.5-flash-lite',
  
  // API 지원 모델 화이트리스트 (구글 Gemini API 호환성 목록, 2026-11-07 확인)
  supportedModels: [
    'gemini-3.5-flash-lite',
    'gemini-3.5-flash',
    'gemini-3-flash-preview',
    'gemini-3.8-flash',
    'gemini-2.5-flash',
    'gemini-2.5-pro',
    'gemini-3-flash-preview'
  ],

  // API 404/미지원 오류 발생 시 안전 복구용 폴백 모델
  fallbackModel: 'gemini-3-flash-preview',

  // 텍스트 생성 하이퍼파라미터
  parameters: {
    temperature: 0.7,
    topP: 0.85,
    maxOutputTokens: 1024, // 추론 토큰이 출력 한도를 소진해 답변이 잘리는 것을 막기 위해 여유 확보
    thinkingLevel: 'minimal' // 2문장짜리 답변에는 깊은 추론이 필요 없으므로 최소화
  }
};

/**
 * 서버 환경변수 또는 설정 모델명을 검증하여 유효한 모델을 확정합니다.
 * 클라이언트에서 요청한 모델명은 절대 신뢰하거나 수용하지 않습니다.
 */
export function getActiveServerModel() {
  const envModel = process.env.GEMINI_MODEL_NAME;
  const target = envModel || AI_CONFIG.defaultModel;

  if (AI_CONFIG.supportedModels.includes(target)) {
    return target;
  }
  console.warn(`[AI Config Warning] 설정된 모델 '${target}'이 지원 목록에 없습니다. 폴백 모델 '${AI_CONFIG.fallbackModel}'을 사용합니다.`);
  return AI_CONFIG.fallbackModel;
}
