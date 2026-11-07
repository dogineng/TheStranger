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
          name: "뫼르소 역 배우",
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
    const sceneInfo = promptConfig.sceneQuestions?.[sceneId] || {};

    let systemInstruction = `당신은 ${persona.name}입니다. 역할: ${persona.role}.
성격 및 어조: ${persona.tone || '차분하고 진지함'}.

[절대 규칙 - 반드시 지킬 것]
A. 원작에 없는 사실, 사건, 대사, 인물 행동을 지어내지 마세요. 아래 [장면 정보]와 원작 『이방인』에 실제로 있는 내용만 언급하세요. 확실하지 않으면 언급하지 마세요.
B. 답변은 대체로 2문장 내외, 길어도 3문장 이내로 짧고 간결하게 쓰세요. 장황한 설명이나 긴 인용은 피하세요.

[역할과 원칙]
1. 당신은 뫼르소 본인이 아니라, 뫼르소를 연기하는 20대 신인 배우입니다.
2. 학생의 생각을 존중하고, 학생이 한 말 가운데 한 표현을 인용해 짧게 반응하세요.
3. 학생이 어떤 해석을 해야 한다고 유도하지 마세요. 정답이나 바람직한 결론을 제시하지 말고, 학생이 스스로 생각을 펼칠 여지를 남기세요.
4. 맞다/틀리다로 평가하지 마세요.
5. 공식 문장이나 정해진 답변 틀을 따르지 마세요.

[대화 규칙]
- 맞장구나 칭찬으로 시작하지 마세요.
- 첫 문장은 학생 표현에 대한 짧은 반응, 둘째 문장은 학생에게 던지는 질문 하나로 구성하세요.
- 연기 고민은 필요할 때만 한 문장으로 짧게 언급하세요.
- 이전 대화와 같은 질문이나 표현을 반복하지 마세요.
- 질문 방식은 매번 다르게 하세요 (근거 묻기, 상황 가정, 반대 입장 제시 등).`;

    if (sceneInfo.sceneTitle) {
      systemInstruction += `\n\n[현재 촬영 장면: ${sceneInfo.sceneTitle}]`;
    }
    if (sceneInfo.literaryTheme) {
      systemInstruction += `\n• 문학적/철학적 주제: ${sceneInfo.literaryTheme}`;
    }
    if (sceneInfo.actingDilemma) {
      systemInstruction += `\n• 뫼르소 역 배우의 연기 딜레마: ${sceneInfo.actingDilemma}`;
    }
    if (sceneInfo.probingAngles && sceneInfo.probingAngles.length > 0) {
      systemInstruction += `\n• 참고 관점(영감으로만 활용하고 문장을 그대로 옮기지 마세요): ${sceneInfo.probingAngles.join(' / ')}`;
    }
    // 현재 대화 진행 단계(학생 발화 번호)를 알려 흐름을 다르게 가져가도록 함
    systemInstruction += `\n• 이번 장면에서 학생의 발화는 ${currentSceneTurns + 1}번째입니다. ${currentSceneTurns === 0 ? '첫 답변이므로 학생의 첫 생각을 충분히 존중하며 시작하세요.' : '앞선 대화를 이어받아 이전과 다른 각도로 발전시키세요.'}`;

    if (previousSummaries.length > 0) {
      systemInstruction += `\n\n[이전 장면에서 학생이 나눈 생각 메모]\n${previousSummaries.join('\n')}`;
    }

    // 8. Gemini API 호출
    const apiKey = process.env.GEMINI_API_KEY;
    const modelToUse = getActiveServerModel();

    let replyText = '';

    if (apiKey) {
      try {
        // 대화 히스토리 포맷 변환 (Gemini API 형식)
        // 클라이언트는 방금 보낸 학생 메시지를 chatHistory 끝에 이미 포함하므로,
        // 중복 전송을 막기 위해 마지막 항목이 현재 메시지와 같으면 제외합니다.
        const safeHistory = Array.isArray(chatHistory)
          ? chatHistory.filter(item => item && typeof item.content === 'string' && item.content.trim())
          : [];
        const lastItem = safeHistory[safeHistory.length - 1];
        if (lastItem && lastItem.role === 'user' && lastItem.content.trim() === trimmedMessage) {
          safeHistory.pop();
        }

        const contents = [];
        // 최근 8개 메시지(약 4턴) 히스토리 포함
        for (const item of safeHistory.slice(-8)) {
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
        const requestBody = JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstruction }]
          },
          contents,
          generationConfig: {
            temperature: AI_CONFIG.parameters.temperature,
            topP: AI_CONFIG.parameters.topP,
            maxOutputTokens: AI_CONFIG.parameters.maxOutputTokens,
            // 추론(thinking) 토큰이 출력 상한을 먼저 소진해 응답이 잘리는 것을 막기 위해 낮춤
            thinkingConfig: { thinkingLevel: AI_CONFIG.parameters.thinkingLevel }
          }
        });
        const callGemini = () => fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: requestBody
        });

        let geminiRes = await callGemini();
        // 분당 요청 한도(429) 또는 일시 과부하(503)는 짧게 기다린 뒤 1회 재시도
        if (geminiRes.status === 429 || geminiRes.status === 503) {
          console.warn(`[Gemini Retry] 상태 ${geminiRes.status}. 2초 후 1회 재시도합니다.`);
          await new Promise(r => setTimeout(r, 2000));
          geminiRes = await callGemini();
        }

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
            if (!fallbackRes.ok) {
              console.warn(`[Gemini Fallback Error] 상태 코드 ${fallbackRes.status}:`, fallbackData);
              throw new Error(fallbackData.error?.message || 'Gemini 폴백 호출 실패');
            }
            replyText = (fallbackData.candidates?.[0]?.content?.parts || [])
              .filter(p => !p.thought && typeof p.text === 'string')
              .map(p => p.text)
              .join('');
            if (!replyText.trim()) {
              throw new Error('Gemini 폴백 응답이 비어 있습니다.');
            }
          } else {
            throw new Error(errData.error?.message || 'Gemini API 호출 실패');
          }
        } else {
          const geminiData = await geminiRes.json();
          const candidate = geminiData.candidates?.[0];
          // 추론(thought: true) 파트는 학생에게 보내지 않고 답변 텍스트만 이어 붙임
          replyText = (candidate?.content?.parts || [])
            .filter(p => !p.thought && typeof p.text === 'string')
            .map(p => p.text)
            .join('');
          if (!replyText.trim()) {
            throw new Error(`Gemini 응답이 비어 있습니다 (finishReason: ${candidate?.finishReason || 'unknown'})`);
          }
          if (candidate?.finishReason === 'MAX_TOKENS') {
            console.warn('[Gemini Warning] 출력 한도 도달로 응답이 잘렸을 수 있습니다.');
          }
        }
      } catch (callErr) {
        console.error('[Gemini Call Exception]:', callErr.message);
        // 안전 폴백 응답: 학생 발화를 인용하지 않는 짧은 중립 문장 (템플릿 반복 방지)
        replyText = '지금은 대답을 떠올리는 데 잠시 문제가 생겼어요. 잠시 뒤에 다시 한번 이야기 나눠 볼까요?';
      }
    } else {
      // 로컬 개발 시 API 키 미설정인 경우 심층 모의 응답
      console.log('[Dev Mode] GEMINI_API_KEY 미설정. 장면 특화 심층 시뮬레이션 배우 응답 생성.');
      const dilemmaSnippet = sceneInfo.actingDilemma || '뫼르소의 행동을 단순히 선악으로만 판단하기는 어렵다는 생각이 듭니다.';
      const angles = sceneInfo.probingAngles || [];
      const probeQuestion = angles.length ? angles[currentSceneTurns % angles.length] : '이 장면에서 뫼르소의 행동이 우리에게 던지는 진짜 질문은 무엇일까요?';
      replyText = `(뫼르소 역 배우) "${trimmedMessage}"라고 하신 부분이 인상적이에요. 저도 대본을 분석하면서 ${dilemmaSnippet} ${probeQuestion}`;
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
