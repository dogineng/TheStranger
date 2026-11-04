// api/utils/sessionStore.js
// 세션 턴 수, 전체 누적 발화, 레이트 리밋 추적 모듈
// Upstash Redis (환경변수 설정 시) 또는 로컬 인메모리 폴백 지원

const inMemoryStore = new Map();

/**
 * 키 값 가져오기
 */
async function getRedisValue(key) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token) {
    try {
      const res = await fetch(`${url}/get/${key}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      return data.result ? parseInt(data.result, 10) : 0;
    } catch (err) {
      console.warn('[Redis Warning] Upstash 조회 실패, 인메모리 폴백 사용:', err.message);
    }
  }

  // 인메모리 폴백
  return inMemoryStore.get(key) || 0;
}

/**
 * 카운터 1 증가 및 만료 시간 설정
 */
async function incrRedisValue(key, ttlSec = 86400) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token) {
    try {
      const res = await fetch(`${url}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify([
          ['INCR', key],
          ['EXPIRE', key, ttlSec]
        ])
      });
      const data = await res.json();
      return data[0]?.result ? parseInt(data[0].result, 10) : 1;
    } catch (err) {
      console.warn('[Redis Warning] Upstash 증가 실패, 인메모리 폴백 사용:', err.message);
    }
  }

  // 인메모리 폴백
  const current = (inMemoryStore.get(key) || 0) + 1;
  inMemoryStore.set(key, current);
  return current;
}

/**
 * 문자열 값 저장 (해시 비교용)
 */
async function setRedisString(key, value, ttlSec = 3600) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token) {
    try {
      await fetch(`${url}/set/${key}/${encodeURIComponent(value)}?ex=${ttlSec}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return;
    } catch (err) {
      console.warn('[Redis Warning] Upstash 저장 실패:', err.message);
    }
  }

  inMemoryStore.set(key, value);
}

/**
 * 문자열 값 조회
 */
async function getRedisString(key) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token) {
    try {
      const res = await fetch(`${url}/get/${key}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      return data.result ? decodeURIComponent(data.result) : null;
    } catch (err) {
      console.warn('[Redis Warning] Upstash 조회 실패:', err.message);
    }
  }

  return inMemoryStore.get(key) || null;
}

export const SessionStore = {
  // 특정 장면 발화 수 조회
  async getSceneTurns(sessionId, sceneId) {
    return await getRedisValue(`session:${sessionId}:scene:${sceneId}:turns`);
  },

  // 특정 장면 발화 수 1 증가
  async incrementSceneTurns(sessionId, sceneId) {
    return await incrRedisValue(`session:${sessionId}:scene:${sceneId}:turns`, 86400);
  },

  // 전체 세션 발화 수 조회
  async getTotalTurns(sessionId) {
    return await getRedisValue(`session:${sessionId}:totalTurns`);
  },

  // 전체 세션 발화 수 1 증가
  async incrementTotalTurns(sessionId) {
    return await incrRedisValue(`session:${sessionId}:totalTurns`, 86400);
  },

  // 1분 레이트 리밋 카운트 조회 및 증가
  async checkRateLimit(sessionId, windowSec = 60) {
    const currentWindow = Math.floor(Date.now() / 1000 / windowSec);
    const key = `ratelimit:${sessionId}:${currentWindow}`;
    return await incrRedisValue(key, windowSec * 2);
  },

  // 직전 발화 중복 체크
  async checkAndSetLastMessage(sessionId, message) {
    const key = `lastmsg:${sessionId}`;
    const previous = await getRedisString(key);
    if (previous && previous === message.trim()) {
      return false; // 중복 발화 감지
    }
    await setRedisString(key, message.trim(), 600);
    return true; // 정상
  }
};
