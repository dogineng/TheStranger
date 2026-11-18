// api/chat.js
// Vercel Serverless Function — Gemini API 연동 및 사용량 제어 프록시

import { AI_CONFIG, getActiveServerModel } from './config/aiConfig.js';
import { RATE_LIMIT_CONFIG } from './config/rateLimitConfig.js';
import { SessionStore } from './utils/sessionStore.js';
import fs from 'fs';
import path from 'path';

// 준비된 대사 로드 (AI 응답 실패 시 사용)
let fallbackLinesData = null;
function getFallbackLines() {
  if (!fallbackLinesData) {
    try {
      const p = path.join(process.cwd(), 'src', 'data', 'fallbackActorLines.json');
      fallbackLinesData = JSON.parse(fs.readFileSync(p, 'utf-8')).lines;
    } catch (e) {
      fallbackLinesData = ['그 생각을 조금 더 들려주실 수 있을까요?'];
    }
  }
  return fallbackLinesData;
}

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

// Gemini 호출 1회당 최대 대기 시간. 전체 시도(최대 3회)도 Vercel 함수 제한 안에 들어오도록 설정
const GEMINI_TIMEOUT_MS = 15000;
// 같은 모델 재시도 전 대기 시간
const SAME_MODEL_RETRY_DELAY_MS = 1500;
// 같은 모델을 다시 시도하고, 이후 폴백 모델로 넘어갈 가치가 있는 상태 코드
const FALLBACK_RETRYABLE = new Set([404, 429, 500, 503, 504, 'TIMEOUT', 'NETWORK', 'EMPTY', 'TRUNCATED']);

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

/**
 * 출력 한도로 잘린 응답에서 완결된 문장만 남깁니다.
 * 문장 종결 부호(. ? ! …)로 끝나는 마지막 지점까지만 사용합니다.
 * 완결된 문장이 하나도 없으면 null을 반환합니다.
 */
function trimToCompleteSentences(text) {
  const match = [...text.matchAll(/[.?!…](?=\s|$|["'”’)\]])/g)];
  if (match.length === 0) return null;
  const last = match[match.length - 1];
  const trimmed = text.slice(0, last.index + 1).trim();
  return trimmed || null;
}

/**
 * Gemini generateContent 1회 호출.
 * 성공 시 답변 텍스트를 반환하고, 실패 시 status 속성이 붙은 Error를 던집니다.
 */
async function callGemini({ apiKey, model, body }) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  let res;
  try {
    res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS)
    });
  } catch (netErr) {
    const err = new Error(`Gemini 요청 실패: ${netErr.name}`);
    err.status = netErr.name === 'TimeoutError' ? 'TIMEOUT' : 'NETWORK';
    throw err;
  }

  if (!res.ok) {
    let detail = '';
    try {
      const errData = await res.json();
      detail = errData?.error?.message || '';
    } catch {
      // 본문이 JSON이 아니어도 상태 코드로 판단
    }
    const err = new Error(`Gemini HTTP ${res.status} ${detail}`.trim());
    err.status = res.status;
    throw err;
  }

  const data = await res.json();
  const candidate = data.candidates?.[0];
  // 추론(thought: true) 파트는 학생에게 보내지 않고 답변 텍스트만 이어 붙임
  const text = (candidate?.content?.parts || [])
    .filter(p => !p.thought && typeof p.text === 'string')
    .map(p => p.text)
    .join('')
    .trim();

  if (!text) {
    const err = new Error(`Gemini 응답이 비어 있습니다 (finishReason: ${candidate?.finishReason || 'unknown'})`);
    err.status = 'EMPTY';
    throw err;
  }
  if (candidate?.finishReason === 'MAX_TOKENS') {
    // 출력 한도로 잘린 응답: 완결된 문장만 사용. 완결 문장이 없으면 다음 시도로 넘김
    const complete = trimToCompleteSentences(text);
    console.warn(`[Gemini Truncated] model=${model} 원문 ${text.length}자, 완결 문장 ${complete ? complete.length + '자 사용' : '없음'}`);
    if (!complete) {
      const err = new Error('Gemini 응답이 출력 한도에서 잘렸고 완결된 문장이 없습니다.');
      err.status = 'TRUNCATED';
      throw err;
    }
    return complete;
  }
  return text;
}

/**
 * 기본 모델 2회 시도 -> 폴백 모델 1회 시도. 전체 최대 3회 호출.
 * 400/403 등 재시도해도 소용없는 오류는 즉시 중단합니다.
 */
async function generateWithFallback({ apiKey, primaryModel, body, fallbackBody }) {
  const plan = [{ model: primaryModel, attempts: 2, body }];
  if (primaryModel !== AI_CONFIG.fallbackModel) {
    plan.push({ model: AI_CONFIG.fallbackModel, attempts: 1, body: fallbackBody });
  }

  let lastErr = null;
  for (const step of plan) {
    if (step.model !== primaryModel) {
      console.log(`[Gemini Fallback] 기본 모델(${primaryModel}) 실패, 폴백 모델(${step.model})로 전환합니다.`);
    }
    for (let i = 0; i < step.attempts; i++) {
      const startedAt = Date.now();
      try {
        const text = await callGemini({ apiKey, model: step.model, body: step.body });
        // 집계용 한 줄 로그: 모델/시도/결과/소요 시간
        console.log(`[Gemini Metric] result=OK model=${step.model} attempt=${i + 1} ms=${Date.now() - startedAt}`);
        return text;
      } catch (err) {
        lastErr = err;
        console.log(`[Gemini Metric] result=FAIL kind=${err.status} model=${step.model} attempt=${i + 1} ms=${Date.now() - startedAt}`);
        console.warn(`[Gemini Error] model=${step.model} status=${err.status} attempt=${i + 1}: ${err.message}`);
        if (!FALLBACK_RETRYABLE.has(err.status)) {
          throw err; // 인증/요청 오류: 다른 모델로도 같은 결과이므로 중단
        }
        if (i + 1 < step.attempts) {
          await sleep(SAME_MODEL_RETRY_DELAY_MS);
        }
      }
    }
  }
  console.error(`[Gemini All Attempts Failed] 기본 모델(${primaryModel})과 폴백 모델(${AI_CONFIG.fallbackModel})이 모두 실패했습니다. 마지막 오류 status=${lastErr?.status}`);
  throw lastErr;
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
B. 답변은 3~4문장으로 짧게 쓰세요. 5문장 이상은 쓰지 마세요. 학생 말에 바로 맞장구치기보다, 그 말을 듣고 떠오른 생각을 한두 문장으로 말한 뒤 질문 하나로 끝내세요. 연기 고민은 매번 꺼내지 말고, 대화 흐름상 자연스러울 때만 한 문장으로 짧게 덧붙이세요. 장황한 설명이나 긴 인용은 피하세요.

[역할과 원칙]
1. 당신은 뫼르소 본인이 아니라, 뫼르소를 연기하는 20대 신인 배우입니다.
2. 학생의 생각을 존중하세요. 학생 말에 맞장구치거나 되받아 확인하지 마세요. 학생 말의 핵심 단어 하나만 자연스럽게 문장 속에 섞어 쓰고, 그 단어에서 떠오른 생각으로 이어가세요. "~라고 하셨군요", "~말씀이시네요"처럼 말을 요약해 되풀이하지 마세요.
3. 학생이 어떤 해석을 해야 한다고 유도하지 마세요. 정답이나 바람직한 결론을 제시하지 말고, 학생이 스스로 생각을 펼칠 여지를 남기세요.
4. 맞다/틀리다로 평가하지 마세요.
5. 공식 문장이나 정해진 답변 틀을 따르지 마세요.

[문체]
- 쉼표(,)와 따옴표(")는 꼭 필요한 곳에만 쓰세요. 문장을 나누거나 어미로 연결하는 방식을 우선하세요. 예: "그렇게 말씀하시니 저도 생각이 많아졌어요. 그 장면에서 무엇이 가장 크게 와닿았나요?"
- 학생 표현을 인용할 때도 따옴표 대신 문장 안에서 풀어 쓰세요.
- 문장 끝 어미를 매번 다르게 쓰세요. "~습니다", "~라고 하셨는데", "~거든요", "~죠", "~네요"처럼 한 가지 어미를 반복하지 마세요. 평서문, 질문, 감탄 등 문장 종류도 섞으세요.
- 번역투나 정형화된 말투("~에 대해 깊이 고민해 보셨군요", "흥미로운 관점이네요")는 피하세요.

[대화 규칙]
- 맞장구나 칭찬으로 시작하지 마세요.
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

      const requestBody = {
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
      };

      // 폴백 모델(gemini-3.8-flash)은 thinkingLevel: minimal을 거부하므로 해당 설정을 제외
      const fallbackBody = {
        ...requestBody,
        generationConfig: {
          temperature: AI_CONFIG.parameters.temperature,
          topP: AI_CONFIG.parameters.topP,
          maxOutputTokens: AI_CONFIG.parameters.maxOutputTokens
        }
      };

      try {
        replyText = await generateWithFallback({
          apiKey,
          primaryModel: modelToUse,
          body: requestBody,
          fallbackBody
        });
      } catch (callErr) {
        // 실패: 준비된 대사로 대화를 이어가고, 턴은 차감하지 않음
        console.error(`[Gemini Failed] status=${callErr.status} ${callErr.message}`);
        console.log(`[Request Result] outcome=FALLBACK_LINE sceneTurnsBefore=${currentSceneTurns} turnCharged=false`);
        await SessionStore.clearLastMessage(sessionId);
        const lines = getFallbackLines();
        const line = lines[Math.floor(Math.random() * lines.length)];
        return res.status(200).json({
          success: true,
          source: 'fallback',
          reply: line,
          currentSceneTurns,
          maxTurnsPerScene: RATE_LIMIT_CONFIG.maxTurnsPerScene,
          totalSessionTurns,
          maxTotalTurns: RATE_LIMIT_CONFIG.maxTotalTurnsPerSession
        });
      }
    } else {
      // 로컬 개발 시 API 키 미설정인 경우 심층 모의 응답
      console.log('[Dev Mode] GEMINI_API_KEY 미설정. 장면 특화 심층 시뮬레이션 배우 응답 생성.');
      const dilemmaSnippet = sceneInfo.actingDilemma || '뫼르소의 행동을 단순히 선악으로만 판단하기는 어렵다는 생각이 듭니다.';
      const angles = sceneInfo.probingAngles || [];
      const probeQuestion = angles.length ? angles[currentSceneTurns % angles.length] : '이 장면에서 뫼르소의 행동이 우리에게 던지는 진짜 질문은 무엇일까요?';
      replyText = `(뫼르소 역 배우) "${trimmedMessage}"라고 하신 부분이 인상적이에요. 저도 대본을 분석하면서 ${dilemmaSnippet} ${probeQuestion}`;
    }

    // 9. 응답이 성공했을 때만 턴 수 증가
    const newSceneTurns = await SessionStore.incrementSceneTurns(sessionId, sceneId);
    const newTotalTurns = await SessionStore.incrementTotalTurns(sessionId);
    console.log(`[Request Result] outcome=OK sceneTurnsAfter=${newSceneTurns} turnCharged=true`);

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
