# THE STRANGER: SCENE 1 - 프로젝트 인수인계 문서 (PROJECT_HANDOFF.md)

> 문서 상태: 작업 중단 시점 기준 최신 갱신
> 기준 시점: 2026-11-07 (커밋 3건 완료, 배포 전 단계)
> 작업 경로: C:/antigravity/TheStranger
> 확인 원칙: 실제 파일, git 상태, 검증 스크립트 결과로 확인한 항목만 완료로 표시. 확인하지 못한 항목은 "미확인"으로 표시.

---

## 1. 프로젝트 개요

『THE STRANGER: SCENE 1』은 알베르 카뮈 『이방인』 기반의 웹 인터랙티브 교육 콘텐츠입니다. 학생은 영화 제작 실습 참여자(촬영 현장 관찰자)가 되어 장면을 보고, 뫼르소 역 배우와 캐릭터를 분석하는 대화를 나누고, 감상을 기록합니다.

---

## 2. 단계별 진행 현황

| 단계 | 상태 | 내용 |
| :--- | :--- | :--- |
| PHASE 1. 기획/스캐폴딩 | 완료 | PROJECT_PLAN.md, Vite + React 18 + Tailwind, 검증 CLI |
| PHASE 2. 기본 UI | 완료 | 16:9 뷰포트, 타이틀, 인트로(관찰자 설정 포함), 헤더, 진행 바 |
| PHASE 3. 비주얼 노벨 엔진 | 완료 | 노드 엔진, 타자기 대사창, 대사 로그, 인물 레이어, 선택지, CUT! 연출, 장면 JSON 5종 |
| PHASE 4. 이미지 에셋 | 완료 | 실제 배경 5종, 인물 PNG 다수를 public/images에 배치. 플레이스홀더 생성기는 그대로 존재 |
| PHASE 5. AI 배우 대화 서버 연동 | 구현 완료, 실호출 검증 미완료 | api/chat.js 프록시, 세션 스토어, 대화 모달, 5턴 제한. 현재 Gemini 키가 403이라 실호출 검증 불가 |
| PHASE 6. 독서 기록/내보내기 | 구현 완료 | 선택형 질문, 자유 메모, TXT, 캔버스 PNG (잘림 수정 완료) |
| PHASE 7. 콘텐츠/E2E 테스트 | 완료 (자동 테스트 기준) | validate:content, test:playthrough 통과 |
| PHASE 8. 배포/가이드 | 부분 완료 | 콘텐츠 가이드 작성 완료. GitHub 저장소(Private) 생성 및 푸시 완료. Vercel 배포 완료 (https://the-stranger-cja5.vercel.app). GEMINI_API_KEY 미검증 상태 |

---

## 3. 구현 상태

### 3-1. 구현 및 자동 검증 완료
- [x] 장면 5종 스크립트(src/data/scenes/scene01.json ~ scene05.json), 대본 기준 재작성
- [x] 장면 3 아랍인 내레이션 노드(node_06_arab)
- [x] 장면 2 결혼 대화 어투 통일(반말)
- [x] 배경 이미지 5종(funeral, marie-road, beach, courtroom, prison)
- [x] 인물 이미지 배치(public/images/characters)
- [x] 인물 이미지 약 15% 확대(CharacterLayer.jsx)
- [x] AI 배우 화면: 배우 이미지 왼쪽, 대화창 오른쪽(ActorChatModal.jsx)
- [x] 배우 표기 "민우" 제거, "뫼르소 역 배우"로 통일
- [x] 감상 기록 PNG: 내용에 맞춘 높이, 질문/메모 잘림 제거(exportHelpers.js)
- [x] TXT 내보내기
- [x] npm run validate:content: 통과 (이번 세션 실행)
- [x] npm run build: 통과 (이번 세션 실행)
- [x] npm run test:playthrough: 28/28 통과, 종료 코드 0 (재확인)
- [x] 브라우저 화면 확인(사용자): 배우 이미지 위치/크기, 인물 크기, 인트로, PNG 잘림

### 3-2. 구현되었으나 실호출 검증 미완료
- [~] Gemini 응답 분량(대체로 2문장 내외)과 잘림 해결. 이전 실호출에서 1~4번 응답 135~148자, 추론 문장 없음을 확인. 이후 키 403으로 재검증 불가
- [~] 대화 5턴 한도와 오류 처리: 코드 존재, 실호출 검증 안 함
- [~] 429/503 재시도(2초 후 1회): 구현됨. 효과 미확인 (무료 한도 리셋 약 27초보다 짧음)

### 3-3. 미구현 / 미완료
- [x] GitHub 원격 저장소 연결 및 master 푸시: https://github.com/dogineng/TheStranger (Private)
- [x] Vercel 배포: https://the-stranger-cja5.vercel.app (루트 200, /api/chat GET 405 확인)
- [ ] Vercel 환경변수 등록 확인 (GEMINI_API_KEY, GEMINI_MODEL_NAME). 배포 설정이 실제 적용됐는지 미확인
- [ ] 유효한 Gemini API 키 (현재 키는 403 PERMISSION_DENIED: 이 프로젝트는 무료 티어 사용 불가. 결제 연결 필요: https://aistudio.google.com/billing)
- [ ] Upstash Redis 실서버 연결 확인: .env 값이 플레이스홀더라 실제 URL/토큰 입력 필요 (로컬은 인메모리로 동작)
- [~] gemini-3.6-flash 모델명 로그 원인 확인: 소스/빌드/.vercel에 해당 문자열 없음. 재현 로그 필요
- [ ] PROJECT_PLAN.md 3절의 모델/분량 문구 확인 (4절과 README는 갱신 완료)

---

## 4. Git 상태

### 4-1. 이번 세션 커밋
| 커밋 | 내용 |
| :--- | :--- |
| 7edd58f | content: 대본 기준 장면 재작성, 배경/인물 이미지, 아랍인 노드, 장면 2 어투 |
| 09e1b96 | feat: 배우 응답 수정, 채팅 화면 레이아웃, 인물 크기, 인트로, 감상 카드 크기 |
| 9ae0385 | docs: 인수인계/기획서/README 갱신, 콘텐츠 가이드 추가 |

이전 주요 커밋: ca34663, 814fdd2, fe6c188 (스포일러 게이트 제거, 배우 응답 조정)

### 4-2. 커밋하지 않는 로컬 항목 (의도적)
| 항목 | 설명 |
| :--- | :--- |
| THE_STRANGER_scene_dialogues.txt | 원본 대본 참고 파일. 앱이 참조하지 않음 |
| 인게임이미지/ | 원본 이미지 모음. 실사용 이미지는 public/images에 복사되어 있음 |

### 4-3. 이번 인수인계 작업에서 변경한 파일
- PROJECT_HANDOFF.md (전면 갱신)
- README.md (프로젝트 구조, 콘텐츠 가이드 링크, 배우 표기 정리, 이미지 파일 목록 정정)
- .env.example (모델 목록과 기본값 주석을 현재 설정으로 정정, 값은 플레이스홀더 그대로)
- 커밋/푸시는 하지 않음 (승인 필요)

---

## 5. 기술 스택과 아키텍처

- 프론트엔드: React 18, Vite 6, Tailwind CSS, Lucide Icons, HTML5 Canvas
- 서버: Vercel Serverless Function (api/chat.js)
- AI: Google Gemini API (기본 gemini-3.5-flash, 폴백 gemini-2.5-flash)
- 세션/제한: Upstash Redis REST(선택), 미설정 시 인메모리 스토어
- 배포 설정: vercel.json (/api/* 서버리스, 그 외 index.html 라우팅)

흐름:
1. 브라우저가 장면 JSON을 순회하며 비주얼 노벨 진행
2. 장면 종료 후 ActorChatModal에서 /api/chat으로 학생 메시지 전송
3. 서버가 입력 검증, 빈도 제한, 장면/세션 턴 제한을 확인한 뒤 Gemini 호출
4. 실패 시 중립 폴백 문구 반환. 추론(thought) 파트는 응답에서 제외
5. 독서 기록은 브라우저 로컬 상태에서 처리. 서버에 저장하지 않음

---

## 6. 주요 파일 역할

- api/config/aiConfig.js: 기본 모델, 지원 목록, 폴백, maxOutputTokens 1024, thinkingLevel minimal
- api/config/rateLimitConfig.js: 장면당 5턴, 세션 25턴, 글자 수/빈도 제한
- api/utils/sessionStore.js: Upstash Redis REST 및 인메모리 스토어
- api/chat.js: Gemini 프록시, 429/503 1회 재시도, 추론 파트 제외, 중립 폴백
- src/data/scenes/: 장면 JSON 5종
- src/data/actorPrompt.json: 배우 페르소나, 장면별 오프닝 질문
- src/data/readingQuestions.json: 독서 질문 (체크포인트 final_complete, 최대 3문항)
- src/services/geminiClient.js: 프론트에서 /api/chat 호출, 실패 시 로컬 모의 응답
- src/utils/exportHelpers.js: TXT, PNG 카드 내보내기
- src/components/ai-chat/ActorChatModal.jsx: 배우 대화 모달 (배우 이미지 왼쪽, 대화창 오른쪽)
- src/components/visual-novel/CharacterLayer.jsx: 인물 이미지 렌더링
- src/components/common/IntroScreen.jsx: 관찰자 브리핑
- scripts/validateContent.js: 콘텐츠 무결성 검증
- scripts/testPlaythrough.js: E2E 플레이스루 테스트
- scripts/generatePlaceholderAssets.js: 플레이스홀더 생성기 (실행 시 기존 이미지를 덮어쓸 수 있음)
- CONTENT_CUSTOMIZATION_GUIDE.md: 비개발자용 콘텐츠/이미지 수정 가이드
- .env.example: 환경변수 템플릿 (플레이스홀더만)
- .gitignore: .env, .env.local, .env.production, .vercel 제외

---

## 7. 환경변수와 외부 서비스

| 변수 | 필수 여부 | 설명 | 현재 상태 |
| :--- | :--- | :--- | :--- |
| GEMINI_API_KEY | 실사용 시 필수 | 서버 전용. 미설정 시 로컬 모의 응답 | 로컬 .env에 값 존재. 현재 403 (결제 필요) |
| GEMINI_MODEL_NAME | 선택 | 기본 gemini-3.5-flash | 로컬 .env에 gemini-3.5-flash 설정 |
| UPSTASH_REDIS_REST_URL | 선택 | 분산 세션 저장소 | 실제 설정 여부 확인 필요 |
| UPSTASH_REDIS_REST_TOKEN | 선택 | 위와 동일 | 실제 설정 여부 확인 필요 |

- .env 파일은 로컬에 있고 Git 추적 대상이 아닙니다. .gitignore에 등록되어 있고, 이번 확인에서 git ls-files 및 git log 기준 추적 이력이 없음을 확인했습니다.
- 추적 파일에서 키 형태의 문자열을 검색했을 때 .env.example의 플레이스홀더 2줄만 검출되었습니다. 실제 키는 발견되지 않았습니다.
- 실제 키 값은 이 문서와 보고서에 기록하지 않습니다.
- Vercel에 배포할 때는 GEMINI_API_KEY, GEMINI_MODEL_NAME, (선택) Upstash 변수를 대시보드에 등록하고 재배포해야 합니다.

---

## 8. 실행, 빌드, 검증 명령어

모든 명령은 C:/antigravity/TheStranger에서 실행합니다.

| 작업 | 명령 | 최근 결과 |
| :--- | :--- | :--- |
| 개발 서버 | npm run dev | http://localhost:3000 (vite.config.js 포트 3000) |
| 콘텐츠 검증 | npm run validate:content | 통과 |
| E2E 플레이스루 | npm run test:playthrough | 28/28 통과, 종료 코드 0 |
| 프로덕션 빌드 | npm run build | 통과 |
| 플레이스홀더 재생성 | npm run generate:assets | 이번 세션에서 실행하지 않음. 실제 이미지를 덮어쓸 수 있음 |
| 배우 AI 실호출 점검 | 임시 스크립트 (%TEMP%/opencode/actor_eval2.mjs) | 키 403으로 실패 |

설치(npm install)는 이번 세션에서 실행하지 않아 미확인입니다.

---

## 9. 해결한 문제 요약

- PowerShell 인라인 스크립트의 따옴표 오류: 독립 .js 파일로 분리해 해결
- 이미지 누락 경고: 플레이스홀더 생성 후, 실제 이미지로 교체
- Git 최초 커밋 시 사용자 정보 미등록: 저장소 로컬 설정으로 해결
- 응답 잘림과 추론 문장 노출: maxOutputTokens 1024, thinkingLevel minimal, thought 파트 제외로 해결 (장면 5 응답 1~4번에서 확인)
- 분량 기준 완화: 정확히 2문장/150자 -> 대체로 2문장 내외 (코드, actorPrompt.json, 기획서 반영)
- 폴백 템플릿 반복: 학생 발화 인용과 장면 고정 문장 제거, 중립 문장으로 교체
- 감상 기록 PNG 잘림: 높이 자동 계산, 질문/메모 제한 제거 (사용자 확인 완료)
- 배우 표기 정리: "민우" -> "뫼르소 역 배우" (이미지 파일명 actor-minu.png은 유지)

---

## 10. 미해결 문제와 주의사항

| 문제 | 상태 | 비고 |
| :--- | :--- | :--- |
| Gemini 키 403 (무료 티어 미허용) | 미해결 | 결제 연결 또는 무료 허용 프로젝트 키 필요. .env의 GEMINI_API_KEY 값만 바꾸고 개발 서버 재시작 |
| 실호출 응답 품질/분량 최종 확인 | 미확인 | 키 해결 후 장면 3, 5 재테스트 |
| 대화 한도(5회), 오류 처리 실검증 | 미확인 | 키 해결 후 진행 |
| 429 재시도 효과 | 미확인 | 대기 2초가 리셋(약 27초)보다 짧음. 대기 조정 검토 |
| gemini-3.6-flash 로그 | 원인 미확인 (세션 후속 조사) | 소스, dist, .vercel 전체 검색에서 해당 문자열 없음. 현재 코드 경로에서 생성되지 않음. 재현 시 로그 원문 필요 |
| Upstash Redis 실서버 | 미설정 (세션 후속 확인) | .env의 UPSTASH_REDIS_REST_URL이 플레이스홀더 값(your-upstash-redis-url.upstash.io)이라 실제 연결 불가. 로컬은 인메모리로 동작 |
| 플레이스루 항목 수 | 정리됨 | 현재 28/28 통과. 이전 문서의 42개 표기는 오래된 값 |
| PROJECT_PLAN.md 3절 모델/분량 문구 | 해결 (세션 후속) | 3-4절 예시 JSON의 "민우" 표기를 "뫼르소 역 배우"로 정정. 3절 모델/분량 문구 점검 완료 |
| rateLimitConfig.js의 maxOutputTokens 400 | 해결 (세션 후속) | 참조 없는 죽은 설정이라 삭제. 출력 한도는 aiConfig.js(1024)에서만 관리 |

주의사항:
- 스포일러 차단 기능은 기획 변경으로 삭제됨. 관련 과거 기록은 이력으로 유지
- 배우 AI는 뫼르소 본인이 아니라 뫼르소를 연기하는 배우로서 대화함. 정답 제시나 해석 유도 금지
- 배우 응답은 원작에 없는 사실을 지어내지 않도록 규칙이 있음
- generate:assets는 실제 이미지를 덮어쓸 수 있으므로 실행 전 백업
- 원본 대본과 인게임이미지 폴더는 커밋하지 않음
- Git 커밋, 푸시, 브랜치 변경은 사용자 승인 후 진행

---

## 11. 다음 작업 시작 지점

### 11-1. 키 확보 시 (우선)
1. Gemini 결제 연결 또는 무료 허용 키 준비 (사용자 작업)
2. .env의 GEMINI_API_KEY 값만 교체 후 개발 서버 재시작
3. 진단 호출로 200 응답 확인
4. 장면 3, 5 실호출 테스트: 응답 길이, 잘림, 추론 문장 노출, 대화 한도 5회, 오류 처리
5. 429 재시도 대기 조정 여부 결정

### 11-2. 배포 준비 (세션 후속: 저장소 생성과 Vercel 배포 완료)
1. GitHub 저장소: https://github.com/dogineng/TheStranger (Private), master 푸시 완료
2. Vercel 배포: https://the-stranger-cja5.vercel.app
3. 남은 작업: Vercel 환경변수(GEMINI_API_KEY, GEMINI_MODEL_NAME) 등록 확인, 배포 후 배우 대화 실호출 확인 (키 확보 후)
4. Upstash는 공개 시연 범위에서 생략 (사용량 제한이 요청 간 공유되지 않는 한계 인지)

### 11-3. 문서 정리 (세션 후속 완료)
1. PROJECT_PLAN.md 3절 모델/분량 문구 확인: 완료 (3-4절 "민우" 표기 정정)
2. 플레이스루 테스트 개수 기록 정리: 완료 (28/28)
3. Upstash 연결 여부 기록: 완료 (플레이스홀더 값 확인, 실제 값 입력 필요)

---

## 12. 세션 변경 기록 (보존용, 2026-11-07)

- 모델: 기본 gemini-3.5-flash, 폴백 gemini-2.5-flash. 이전 기본 gemini-2.5-flash, 폴백 gemini-1.5-flash에서 변경 (404 및 모델 목록 문제)
- 추론 설정: thinkingLevel low -> minimal, maxOutputTokens 400 -> 1024
- 배우 규칙: 고정 답변 틀 제거, 분량 "대체로 2문장 내외, 길어도 3문장 이내", 원작 외 사실 금지, 발화 번호 반영, 질문 방식 매번 다르게
- 폴백: 학생 발화 인용 템플릿 제거, 중립 문장으로 교체
- 장면 수정: 장면 2 결혼 대화 반말 통일, 장면 3 아랍인 노드 추가, 장면 5 사제/뫼르소 이미지 연결
- 화면 수정: 인트로 관찰자 설정, 배우 이미지 왼쪽 배치, 인물 이미지 약 15% 확대, 감상 PNG 잘림 수정
- 표기 수정: "민우" -> "뫼르소 역 배우"
- 기록 정책: 스포일러 관련 과거 이력은 유지
