// api/chat.js
// Vercel Serverless Function — Gemini API 연동 및 사용량 제어 프록시

import { AI_CONFIG, getActiveServerModel } from './config/aiConfig.js';
import { RATE_LIMIT_CONFIG } from './config/rateLimitConfig.js';
import { SessionStore } from './utils/sessionStore.js';
import fs from 'fs';
import path from 'path';

// 프롬프트 데이터 로드
let actorPromptData = null;
function getActorPrompt() {
  if (!actorPromptData) {
    try {
      const promptPath = path.join(process.cwd(), 'src', 'data', 'actorPrompt.json');
      const raw = fs.readFileSync(promptPath, 'utf-8');
      actorPromptData = JSON.parse(raw);
    } catch (e) {
      // 빌드/번들 폴백
      actorPromptData = {
        systemPersona: {
          name: "민우 (뫼르소 역 배우)",
          role: "소설 『이방인』을 영화로 각색한 작품에서 주인공 '뫼르소' 역을 맡은 20대 신인 배우",
          coreRules: [
            "뫼르소 본인이 아니라 연기하는 배우 입장에서 고민을 나눈다.",
            "학생의 답변에 정답/오답을 매기지 않고 경청하며 생각을 확장시키는 질문을 건넨다.",
            "3~4문장 내외로 간결하고 따뜻하게 답한다."
          ]
        }
      };
    }
  }
  return actorPromptData;
}

export default async function handler(req, res) {
  // 1. HTTP 메서드 검증
  if (req.method !== 'POST') {
    return res.status(405).json({
      error: 'Method Not Allowed',
      message: 'POST 요청만 지원합니다.'
    });
  }

  try {
    const { sessionId, sceneId, userMessage, chatHistory = [], previousSummaries = [] } = req.body || {};

    // 클라이언트 모델 조작 시도 원천 차단
    if (req.body.model) {
      console.warn('[Security Warning] 클라이언트가 임의 모델 주입을 시도함. 무시되고 서버 기본 모델이 적용됩니다.');
    }

    // 2. 필수 필드 검증
    if (!sessionId || !sceneId || !userMessage) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'sessionId, sceneId, userMessage 필수 파라미터가 누락되었습니다.'
      });
    }

    const trimmedMessage = userMessage.trim();

    // 3. 메시지 글자 수 검증
    if (trimmedMessage.length < RATE_LIMIT_CONFIG.minInputChars) {
      return res.status(400).json({
        error: RATE_LIMIT_CONFIG.errorCodes.INPUT_TOO_LONG,
        message: '답변을 최소 2자 이상 입력해 주세요.'
      });
    }

    if (trimmedMessage.length > RATE_LIMIT_CONFIG.maxInputChars) {
      return res.status(400).json({
        error: RATE_LIMIT_CONFIG.errorCodes.INPUT_TOO_LONG,
        message: `메시지는 최대 ${RATE_LIMIT_CONFIG.maxInputChars}자까지 작성 가능합니다. (현재: ${trimmedMessage.length}자)`
      });
    }

    // 4. 요청 빈도(Rate Limiting) 검증 (1분당 5회)
    const requestCountInWindow = await SessionStore.checkRateLimit(sessionId, RATE_LIMIT_CONFIG.rateLimitWindowSec);
    if (requestCountInWindow > RATE_LIMIT_CONFIG.maxRequestsPerWindow) {
      return res.status(429).json({
        error: RATE_LIMIT_CONFIG.errorCodes.RATE_LIMIT_EXCEEDED,
        message: '요청이 너무 빠릅니다. 잠시 후(약 1분 뒤) 다시 이야기해 주세요.'
      });
    }

    // 5. 연속 동일 메시지 중복 검사
    const isNotDuplicate = await SessionStore.checkAndSetLastMessage(sessionId, trimmedMessage);
    if (!isNotDuplicate) {
      return res.status(400).json({
        error: RATE_LIMIT_CONFIG.errorCodes.DUPLICATE_MESSAGE,
        message: '직전에 보낸 내용과 동일한 메시지입니다. 새로운 생각을 들려주세요!'
      });
    }

    // 6. 장면당 턴 수 및 세션 총 턴 수 서버 사이드 강제 검증
    const currentSceneTurns = await SessionStore.getSceneTurns(sessionId, sceneId);
    if (currentSceneTurns >= RATE_LIMIT_CONFIG.maxTurnsPerScene) {
      return res.status(429).json({
        error: RATE_LIMIT_CONFIG.errorCodes.SCENE_LIMIT_REACHED,
        message: `배우와의 이번 장면 대화(${RATE_LIMIT_CONFIG.maxTurnsPerScene}회)를 모두 나누었습니다. 생각을 정리하고 다음 단계로 이동해 볼까요?`,
        currentSceneTurns,
        maxTurnsPerScene: RATE_LIMIT_CONFIG.maxTurnsPerScene
      });
    }

    const totalSessionTurns = await SessionStore.getTotalTurns(sessionId);
    if (totalSessionTurns >= RATE_LIMIT_CONFIG.maxTotalTurnsPerSession) {
      return res.status(429).json({
        error: RATE_LIMIT_CONFIG.errorCodes.SESSION_LIMIT_REACHED,
        message: '전체 장면에서 배우와 나눌 수 있는 대화를 모두 마쳤습니다. 마지막 독서 기록을 작성해 주세요.',
        totalSessionTurns,
        maxTotalTurnsPerSession: RATE_LIMIT_CONFIG.maxTotalTurnsPerSession
      });
    }

    // 7. 시스템 프롬프트 조립
    const promptConfig = getActorPrompt();
    const persona = promptConfig.systemPersona;

    let systemInstruction = `당신은 ${persona.name}입니다. 역할: ${persona.role}.
성격 및 어조: ${persona.tone || '차분하고 진지함'}.
[대화 원칙]
1. 당신은 뫼르소 본인이 아니라, 뫼르소를 연기하는 20대 신인 배우입니다. 인물의 동기와 행동을 이해하려고 치열하게 고민하고 있습니다.
2. 학생의 답변에 대해 맞다/틀리다 등 정답이나 오답으로 판정하지 마세요.
3. 학생의 생각을 경청하고, "아, 당신은 그렇게 보셨군요...", "그렇게 생각할 수도 있겠네요"처럼 공감한 뒤 당신의 고민이나 관점을 한 뼘 더 확장시키는 자연스러운 질문을 덧붙이세요.
4. 원작에 없는 허위 사실을 지어내지 마세요.
5. 답변은 고등학생이 이해하기 쉬운 3~4문장의 자연스러운 한국어로 간결하게 작성하세요.`;

    if (previousSummaries.length > 0) {
      systemInstruction += `\n[이전 장면에서 학생이 나눈 생각 메모]\n${previousSummaries.join('\n')}`;
    }

    // 8. Gemini API 호출
    const apiKey = process.env.GEMINI_API_KEY;
    const modelToUse = getActiveServerModel();

    let replyText = '';

    if (apiKey) {
      try {
        // 대화 히스토리 포맷 변환 (Gemini API 형식)
        const contents = [];
        
        // 최근 최대 4턴 히스토리 포함
        const recentHistory = chatHistory.slice(-8);
        for (const item of recentHistory) {
          contents.push({
            role: item.role === 'user' ? 'user' : 'model',
            parts: [{ text: item.content }]
          });
        }

        // 현재 학생의 메시지 추가
        contents.push({
          role: 'user',
          parts: [{ text: trimmedMessage }]
        });

        // Gemini REST API 호출
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelToUse}:generateContent?key=${apiKey}`;
        const geminiRes = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemInstruction }]
            },
            contents,
            generationConfig: {
              temperature: AI_CONFIG.parameters.temperature,
              topP: AI_CONFIG.parameters.topP,
              maxOutputTokens: AI_CONFIG.parameters.maxOutputTokens
            }
          })
        });

        if (!geminiRes.ok) {
          const errData = await geminiRes.json();
          console.warn(`[Gemini API Error] 상태 코드 ${geminiRes.status}:`, errData);

          // 모델 404인 경우 폴백 모델로 1회 재시도
          if (geminiRes.status === 404 && modelToUse !== AI_CONFIG.fallbackModel) {
            console.log(`[Gemini Fallback] 폴백 모델(${AI_CONFIG.fallbackModel})로 재시도합니다.`);
            const fallbackEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${AI_CONFIG.fallbackModel}:generateContent?key=${apiKey}`;
            const fallbackRes = await fetch(fallbackEndpoint, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                systemInstruction: { parts: [{ text: systemInstruction }] },
                contents,
                generationConfig: { maxOutputTokens: AI_CONFIG.parameters.maxOutputTokens }
              })
            });
            const fallbackData = await fallbackRes.json();
            replyText = fallbackData.candidates?.[0]?.content?.parts?.[0]?.text || '';
          } else {
            throw new Error(errData.error?.message || 'Gemini API 호출 실패');
          }
        } else {
          const geminiData = await geminiRes.json();
          replyText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || '';
        }
      } catch (callErr) {
        console.error('[Gemini Call Exception]:', callErr.message);
        // 안전 폴백 응답
        replyText = `당신의 말을 듣고 나니 뫼르소의 그 장면이 새롭게 느껴져요. 연기하면서 놓쳤던 부분을 짚어주신 것 같아요. 만약 당신이 그 상황에 놓였다면, 뫼르소처럼 행동했을까요?`;
      }
    } else {
      // 로컬 개발 시 API 키 미설정인 경우 안내형 모의 응답
      console.log('[Dev Mode] GEMINI_API_KEY 미설정. 시뮬레이션 배우 응답 생성.');
      replyText = `(배우 민우) 당신이 "${trimmedMessage}"라고 말씀해 주시니 뫼르소의 심리가 한결 입체적으로 이해되는 것 같아요. 사실 저도 그 장면을 찍으면서 관객들이 어떻게 받아들일지 많이 불안했거든요. 당신의 해석 덕분에 다음 장면을 연기할 때 더 깊이 몰입할 수 있을 것 같습니다.`;
    }

    // 9. 검증 완료 후 턴 수 원자적 증가
    const newSceneTurns = await SessionStore.incrementSceneTurns(sessionId, sceneId);
    const newTotalTurns = await SessionStore.incrementTotalTurns(sessionId);

    return res.status(200).json({
      success: true,
      reply: replyText.trim(),
      currentSceneTurns: newSceneTurns,
      maxTurnsPerScene: RATE_LIMIT_CONFIG.maxTurnsPerScene,
      totalSessionTurns: newTotalTurns,
      maxTotalTurns: RATE_LIMIT_CONFIG.maxTotalTurnsPerSession
    });

  } catch (err) {
    console.error('[API Handler Error]:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: '배우가 잠시 생각에 잠겼습니다. 잠시 후 다시 말씀해 주시겠어요?'
    });
  }
}
