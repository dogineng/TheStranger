# THE STRANGER: SCENE 1 - 프로젝트 인수인계 문서

> 기준 시점: 2026-11-18 (2026-11-08 기준 내용은 보존, 11-18 변경분은 12장/13장 참고)
> 최신 커밋: 05a9fdc (origin/master 푸시 완료, 2026-11-18). 이전 기준 커밋: ed46331 (2026-11-18), 0aae3d7 (2026-11-13)
> 제출용 사본: C:\Users\123\Desktop\TheStranger_submission (2026-11-08 생성, .env/node_modules/인게임이미지 제외)
> 작업 경로: C:/antigravity/TheStranger
> 확인 원칙: 파일, git 상태, 검증 스크립트 결과로 확인한 항목만 완료로 표시. 확인하지 못한 항목은 "미확인" 또는 "확인 필요"로 표시.

---

## 1. 프로젝트 개요

『THE STRANGER: SCENE 1』은 알베르 카뮈 『이방인』 기반의 웹 인터랙티브 교육 콘텐츠입니다. 학생은 영화 촬영 현장의 관찰자가 되어 장면을 보고, 뫼르소 역 배우와 대화하며, 마지막에 독서 감상을 기록합니다.

---

## 2. 단계별 진행 현황

| 단계 | 상태 | 내용 |
| :--- | :--- | :--- |
| PHASE 1. 기획/스캐폴딩 | 완료 | PROJECT_PLAN.md, Vite + React 18 + Tailwind, 검증 CLI |
| PHASE 2. 기본 UI | 완료 | 16:9 뷰포트, 타이틀, 인트로(관찰자 설정), 헤더, 진행 바 |
| PHASE 3. 비주얼 노벨 엔진 | 완료 | 노드 엔진, 타자기 대사창, 대사 로그, 인물 레이어, 선택지, CUT! 연출, 장면 JSON 5종 |
| PHASE 4. 이미지 에셋 | 완료 | 배경 5종, 인물 PNG 다수. 2026-11-08 용량 축소 (인물 672x900, 배경 1023x576, PNG 알파 유지) |
| PHASE 5. AI 배우 대화 | 구현 완료, 운영 제약 있음. 2026-11-18 기본 모델을 gemini-3.5-flash-lite로 변경해 대화 작동 확인. 무료 일일 한도(429) 초과 이력 있음 | api/chat.js 프록시, 세션 스토어, 대화 모달, 5턴 제한, 재시도/폴백, 준비된 대사 fallback, 턴 미차감, 응답 잘림 대응 |
| PHASE 6. 독서 기록/내보내기 | 구현 완료 | 선택형 질문 3문항, 자유 메모, TXT, 캔버스 PNG |
| PHASE 7. 콘텐츠/E2E 테스트 | 완료 (자동 테스트 기준) | validate:content 통과, test:playthrough 40/40, build 통과 (2026-11-08) |
| PHASE 8. 배포/가이드 | 부분 완료 | GitHub Private 저장소, Vercel 배포. 운영 주소 https://the-stranger.vercel.app (2026-11-18 도메인 추가로 전환). 옛 주소 the-stranger-cja5.vercel.app은 확인 필요. 상세는 13장 |

---

## 3. 구현 상태

### 3-1. 구현 및 자동 검증 완료
- [x] 장면 5종 스크립트 (src/data/scenes/scene01.json ~ scene05.json)
- [x] 장면 3 아랍인 내레이션 노드 (node_06_arab)
- [x] 장면 2 결혼 대화 어투 통일 (반말)
- [x] 관찰자 선택지 4장면: scene01 node_09_choice, scene03 node_08_choice, scene04 node_08_choice, scene05 node_13_choice. 모두 원래 next 노드로 합류
- [x] 배경 이미지 5종 (funeral, marie-road, beach, courtroom, prison)
- [x] 인물 이미지: 법정용 meursault-court.png, 사유용 meursault-thinking-prisoner.png 추가
- [x] 권총 소품 연출 (public/images/props/gun.png, PropLayer.jsx, SceneViewer.jsx)
  - 노드의 선택 필드 `prop: { image, alt }`이 있으면 화면 중앙에 표시. 노드가 바뀌면 key로 다시 마운트되어 이전 소품이 남지 않음
  - 씬3 적용 노드: node_04 (레몽이 권총을 뫼르소에게 건넴), node_08_choice_a, node_08_choice_b (선택지 뒤 대사), node_09 (총성과 네 발 추가 발사)
  - 크기: 모바일(sm 미만) 너비 71%, 최대 544px / PC(sm 이상) 너비 42%, 최대 320px (2026-11-13 PC 크기 복원, 커밋 0aae3d7)
  - validateContent.js가 prop.image 경로를 검사함
- [x] 모바일 인물 이미지 중앙 정렬 (CharacterLayer.jsx). sm 미만에서 위치와 관계없이 가운데, 최대 너비 92vw. 데스크톱 배치 유지. 사용자 모바일 확인 완료 (2026-11-13)
- [x] PC 인물 이미지 크기: sm 이상 max-h 72vh, max-w 400px로 복원 (11-07 확대분 되돌림, 커밋 0aae3d7). 모바일 값(69vh, 92vw)은 유지. 브라우저 실측 미확인
- [x] 씬4 법정 뫼르소 노드(node_14, node_16) -> meursault-court.png
- [x] 씬5 항소 독백(node_03), 독백 노드(node_18, node_21) -> meursault-thinking-prisoner.png
- [x] 이미지 fallback/remount 수정 (ImageWithFallback.jsx, CharacterLayer.jsx key)
- [x] Enter 키로 대사 진행 (DialogueBox.jsx). 로그 모달 열림 또는 입력창 포커스 시 무시
- [x] 씬4 검사 대사 "잔혹도" -> "냉혈한"
- [x] 배우 AI 화면: 배우 이미지 왼쪽, 대화창 오른쪽 (ActorChatModal.jsx)
- [x] 배우 표기 "민우" -> "뫼르소 역 배우" (파일명 actor-minu.png은 유지)
- [x] 감상 기록 PNG 높이 자동 계산, 잘림 제거 (exportHelpers.js)
- [x] TXT 내보내기
- [x] 최종 독서 질문 (src/data/readingQuestions.json, final_complete)
  - q1: 어머니의 죽음과 마리를 대하는 뫼르소의 태도에 대해 어떻게 생각하나요? 독서 전후에 달라진 점이 있나요?
  - q2: 사형 선고 이후 뫼르소가 마지막에 깨달은 것은 무엇이라고 생각하나요?
  - q3: 책의 제목인 '이방인'은 어떤 의미라고 생각했나요? 스스로에게서 '이방인'의 모습을 발견한 적이 있나요?
- [x] npm run validate:content 통과 (2026-11-08, 종료 코드 0)
- [x] npm run test:playthrough 40/40 통과 (2026-11-08, 종료 코드 0)
- [x] npm run build 통과 (2026-11-08, 종료 코드 0)

### 3-2. 구현되었으나 실호출 검증 미완료
- [x] Gemini 응답 분량: 2026-11-18 프롬프트 변경으로 3~4문장, 5문장 이상 금지 (b93f407). 로컬 직접 호출 4개 장면 측정으로 확인 (배포 후 실제 대화 길이는 미확인)
- [x] 응답 문체: 쉼표/따옴표 최소화, 어미 반복 금지, 맞장구("~하셨군요") 금지, 학생 말의 핵심어 하나만 사용 (75cd064, b93f407, 05a9fdc). 로컬 측정 기준
- [~] 대화 5턴 한도와 오류 처리: 코드 존재, 실호출 검증 안 함
- [~] 429/503 재시도(2초 후 1회): 구현됨. 효과 미확인 (무료 한도 리셋 약 27초보다 짧음)

### 3-3. 미완료 / 확인 필요
- [x] GitHub 저장소: https://github.com/dogineng/TheStranger (Private), master 푸시 완료
- [x] Vercel 배포: https://the-stranger-cja5.vercel.app. 커밋 푸시 후 자동 배포 동작 (사용자 확인)
- [~] 배포 환경 Gemini 실호출: 사용자 확인 기준 정상 동작
- [ ] Vercel 환경변수 등록 확인 (GEMINI_API_KEY, GEMINI_MODEL_NAME, Upstash). 대시보드에서 확인 필요 (미확인)
- [ ] 로컬 .env의 GEMINI_API_KEY 유효성 재확인 (2026-11-07에 403 기록, 이후 미재확인)
- [ ] Upstash Redis 실서버 연결 확인 (확인 필요). 공개 시연 범위에서는 생략 가능. 요청 간 사용량 공유 안 되는 한계 인지
- [ ] 씬5 node_14 (사제에게 격하게 반응하는 장면)은 기존 meursault-prisoner.png 유지. 교체 여부 사용자 결정 대기

---

## 4. Git 상태

### 4-1. 최근 커밋 (최신순)
| 커밋 | 내용 |
| :--- | :--- |
| 05a9fdc | feat: respond to student lines with a key word instead of echoing them (2026-11-18) |
| b93f407 | feat: shorten actor replies to 3-4 sentences and drop routine acting dilemmas (2026-11-18) |
| 75cd064 | feat: make actor replies longer and more varied, avoid commas and quotes (2026-11-18) |
| a5316c6 | docs: update handoff with model switch, truncation handling, and 429 quota findings (2026-11-18) |
| ed46331 | docs: update .env.example model defaults to current configuration (2026-11-18) |
| 9f675aa | docs: record output truncation handling in handoff (2026-11-18, 이전 세션 미커밋 문서 변경 포함) |
| e35e717 | feat: keep only complete sentences when Gemini output is truncated (2026-11-18) |
| a3cd68f | fix: raise maxOutputTokens to 2048 to avoid MAX_TOKENS truncation (2026-11-18) |
| 2ac2815 | fix: switch default Gemini model to gemini-3.5-flash-lite and fallback to gemini-3-flash-preview (2026-11-18) |
| eb36afa | feat: show prepared actor lines when Gemini fails, without charging a turn (2026-11-18) |
| 9bb3ee5 | chore: add per-attempt Gemini metric logs and exclude system notices from chat history (2026-11-18) |
| ad4b1d1 | fix: use gemini-3.8-flash as fallback and drop unsupported thinking level for it (2026-11-18) |
| e6cbd87 | fix: handle Gemini 503 with fallback, retry UI, and no turn charge on failure (2026-11-18) |
| 0aae3d7 | fix: restore desktop sprite and gun prop sizes, keep mobile sizes |
| f582931 | fix: center character sprites on mobile |
| 4802ae8 | feat: enlarge gun prop and show it after observer choice in scene 3 |
| 9d8b56d | feat: show gun prop in scene 3 key moments |
| e3e0061 | content: update reading question 3 |
| 66da86e | content: use thinking sprite for appeal monologue and update final reading questions |
| c8c129c | feat: Enter to advance dialogue, court/prisoner meursault sprites, prosecutor wording, compressed images |
| a53f972 | fix: move scene03 observer choice after attacker draws knife |
| 8088a03 | chore: redeploy with valid author email (빈 커밋, 배포 트리거용) |
| 3cae4c1 | chore: trigger Vercel redeploy (빈 커밋, 배포 트리거용) |
| fd45302 | feat: add observer choices to scenes 1,3,4,5 and fix image fallback/remount |
| 508db07 | docs: record GitHub repo and Vercel deployment URL |
| 5fa61c4 | docs: record Upstash placeholder config and gemini log investigation |
| 7ffbca7 | docs: sync handoff/plan with model config, remove unused output token setting |

- 2026-11-18 기준 origin/master(05a9fdc)와 동기화
- 강제 푸시나 이력 수정은 하지 않음
- 커밋하지 않은 로컬 변경: README.md (이전 세션 변경, 내용 확인 필요). PROJECT_HANDOFF.md 갱신분은 이 문서 작업 직후 커밋 예정

### 4-2. 커밋하지 않는 로컬 항목 (의도적, 미추적)
| 항목 | 설명 |
| :--- | :--- |
| THE_STRANGER_scene_dialogues.txt | 원본 대본 참고 파일. 앱이 참조하지 않음 |
| 인게임이미지/ | 원본 이미지 모음. 실사용 이미지는 public/images에 복사 및 압축되어 있음 |

---

## 5. 기술 스택과 아키텍처

- 프론트엔드: React 18, Vite 6, Tailwind CSS, Lucide Icons, HTML5 Canvas
- 서버: Vercel Serverless Function (api/chat.js)
- AI: Google Gemini API (기본 gemini-3.5-flash-lite, 폴백 gemini-3-flash-preview. 2026-11-18 변경. 이전 기본 gemini-3.5-flash는 과부하/TIMEOUT으로 교체, 이전 폴백 gemini-2.5-flash는 신규 사용자 404로 사용 불가, gemini-3.8-flash는 과부하 503으로 폴백에서 제외)
- 세션/제한: Upstash Redis REST (선택), 미설정 시 인메모리 스토어
- 배포 설정: vercel.json (/api/* 서버리스, 그 외 index.html 라우팅)

흐름:
1. 브라우저가 장면 JSON을 순회하며 진행 (클릭 또는 Enter)
2. 장면 종료 후 ActorChatModal에서 /api/chat으로 메시지 전송
3. 서버가 입력 검증, 빈도 제한, 턴 제한을 확인한 뒤 Gemini 호출
4. 실패 시(기본 2회 + 폴백 1회 모두 실패) 준비된 대사(src/data/fallbackActorLines.json)를 HTTP 200, source=fallback으로 반환. 말풍선에 "준비된 대사" 표시, 턴 미차감. MAX_TOKENS로 잘린 응답은 완결 문장만 사용. 추론(thought) 파트는 응답에서 제외
5. 독서 기록은 브라우저 로컬 상태에서 처리. 서버에 저장하지 않음

---

## 6. 주요 파일 역할

- api/config/aiConfig.js: 기본 모델 gemini-3.5-flash-lite, 지원 목록(3.5-flash-lite, 3.5-flash, 3-flash-preview, 3.8-flash, 2.5 계열 포함), 폴백 gemini-3-flash-preview, maxOutputTokens 2048, thinkingLevel minimal (기본 모델 본문에만 적용. 폴백 본문에서는 제외. 3.8-flash는 minimal을 400으로 거부. flash-lite는 minimal 정상 수용 확인)
- src/data/fallbackActorLines.json: AI 응답 전부 실패 시 사용하는 준비된 대사 5종 (커밋 eb36afa)
- api/config/rateLimitConfig.js: 장면당 5턴, 세션 25턴, 글자 수/빈도 제한
- api/utils/sessionStore.js: Upstash Redis REST 및 인메모리 스토어
- api/chat.js: Gemini 프록시. 기본 모델 2회 시도(1.5초 간격) 후 폴백 1회, 호출당 15초 타임아웃, 추론 파트 제외, MAX_TOKENS 잘린 응답은 완결 문장만 사용(완결 문장 없으면 TRUNCATED로 재시도), 전부 실패 시 준비된 대사를 200(source=fallback)으로 반환, 시도별 [Gemini Metric] 로그. 배우 시스템 프롬프트는 이 파일에 하드코딩되어 있음 (아래 13-9 참고)
- src/data/actorPrompt.json: 배우 페르소나, 장면별 연기 딜레마/관점/오프닝 질문. 시스템 프롬프트의 장면 정보로 사용됨. 단, 내부 규칙 문구(대체로 2문장 내외)는 chat.js 프롬프트와 불일치 (13-9 참고)
- src/data/scenes/: 장면 JSON 5종 (관찰자 선택지 포함)
- src/data/actorPrompt.json: 배우 페르소나, 장면별 오프닝 질문
- src/data/readingQuestions.json: 최종 감상 기록 질문 (3문항)
- src/components/visual-novel/DialogueBox.jsx: 대사창, 클릭/Enter 진행
- src/components/visual-novel/CharacterLayer.jsx: 인물 이미지 렌더링 (key 지정, 모바일 중앙 정렬)
- src/components/visual-novel/PropLayer.jsx: 노드 prop 소품 이미지 중앙 표시 (권총)
- src/components/visual-novel/SceneViewer.jsx: 장면 화면 조립 (배경, 인물, 소품, 선택지, 대사창)
- public/images/props/gun.png: 권총 소품 (578x432 투명 PNG)
- src/components/common/ImageWithFallback.jsx: 이미지 로딩 실패 시 fallback
- src/services/geminiClient.js: /api/chat 호출. 배포 환경에서는 실패 시 재시도 안내만 반환. 가짜 대사는 개발 모드(npm run dev)에서만 사용
- src/components/ai-chat/ActorChatModal.jsx: 실패 시 재시도 상태(failedText) 관리, 안내 말풍선은 서버 전송 기록에서 제외
- src/components/ai-chat/ChatInput.jsx: 재시도 버튼("같은 내용으로 다시 보내기") 표시
- src/components/ai-chat/ChatHistory.jsx: system 역할 안내 박스 렌더링
- vercel.json: api/chat.js maxDuration 60초 명시
- src/utils/exportHelpers.js: TXT, PNG 카드 내보내기
- src/components/ai-chat/ActorChatModal.jsx: 배우 대화 모달
- src/components/common/IntroScreen.jsx: 관찰자 브리핑
- scripts/validateContent.js: 콘텐츠 무결성 검증
- scripts/testPlaythrough.js: E2E 플레이스루 테스트
- scripts/generatePlaceholderAssets.js: 플레이스홀더 생성기 (실행 시 기존 이미지를 덮어쓸 수 있음)
- CONTENT_CUSTOMIZATION_GUIDE.md: 콘텐츠/이미지 수정 가이드
- .env.example: 환경변수 템플릿 (플레이스홀더만, Git 추적 대상)
- .gitignore: .env, .env.local, .env.production, .vercel 제외

---

## 7. 환경변수와 외부 서비스

| 변수 | 필수 여부 | 설명 | 현재 상태 |
| :--- | :--- | :--- | :--- |
| GEMINI_API_KEY | 실사용 시 필수 | 서버 전용. 미설정 시 로컬 모의 응답 | 로컬 .env에 값 존재. 2026-11-07 403 기록, 재확인 필요 |
| GEMINI_MODEL_NAME | 선택 | 기본 gemini-3.5-flash-lite | 확인됨 (2026-11-18 11:00, 11:02 Production 로그에서 model=gemini-3.5-flash-lite OK). 값은 시크릿이라 직접 읽지 않음 |
| UPSTASH_REDIS_REST_URL | 선택 | 분산 세션 저장소 | 로컬 .env에 값 존재. 실제 연결 확인 필요 |
| UPSTASH_REDIS_REST_TOKEN | 선택 | 위와 동일 | 로컬 .env에 값 존재. 실제 연결 확인 필요 |

- .env 파일은 로컬에만 있고 Git 추적 대상이 아닙니다. .gitignore에 등록되어 있고, git log --all 기준 커밋 이력이 없음을 확인했습니다.
- 추적 파일 키 패턴 검사에서 .env.example 11행 1건이 검출되었으나, 플레이스홀더 문자열(실제 키 아님)임을 확인했습니다.
- 실제 키 값은 이 문서와 보고서에 기록하지 않습니다.
- Vercel 배포 시 GEMINI_API_KEY, GEMINI_MODEL_NAME, (선택) Upstash 변수를 대시보드에 등록하고 재배포해야 합니다.
- 2026-11-18: 운영 프로젝트에 GEMINI_API_KEY가 등록되어 있음을 확인했습니다. 근거는 Production 로그에 "[Dev Mode] GEMINI_API_KEY 미설정"이 더 이상 나오지 않고 Gemini 호출 로그가 찍히는 것입니다. 키 값은 기록하지 않습니다.
- 환경변수 변경 후에는 반드시 Redeploy가 필요합니다. 변수 저장만으로는 적용되지 않습니다.

---

## 8. 실행, 빌드, 검증 명령어

모든 명령은 C:/antigravity/TheStranger에서 실행합니다.

| 작업 | 명령 | 최근 결과 (2026-11-08) |
| :--- | :--- | :--- |
| 개발 서버 | npm run dev | http://localhost:3000 |
| 콘텐츠 검증 | npm run validate:content | 통과 (종료 코드 0) |
| E2E 플레이스루 | npm run test:playthrough | 40/40 통과 (종료 코드 0) |
| 프로덕션 빌드 | npm run build | 통과 (종료 코드 0) |
| 플레이스홀더 재생성 | npm run generate:assets | 실행하지 않음. 실제 이미지를 덮어쓸 수 있음 |

- 설치(npm install)는 이번 세션에서 실행하지 않아 미확인입니다.

---

## 9. 해결한 문제 요약

- 이미지 누락 경고: 플레이스홀더 생성 후 실제 이미지로 교체
- 응답 잘림과 추론 문장 노출: maxOutputTokens 1024 -> 2048 (a3cd68f), thinkingLevel minimal, thought 파트 제외, MAX_TOKENS 잘림은 완결 문장만 사용 (e35e717)
- 분량 기준 변경 이력: 정확히 2문장/150자 -> 대체로 2문장 내외 -> 3~4문장 (b93f407)
- 맞장구 표현과 쉼표/따옴표 과다 사용으로 인한 기계적 느낌: 프롬프트 수정 (75cd064, b93f407, 05a9fdc)
- 연기 고민이 매번 나오는 작위적 느낌: 매번 넣지 않도록 변경 (b93f407)
- 폴백 템플릿 반복: 학생 발화 인용 제거, 중립 문장으로 교체
- 감상 기록 PNG 잘림: 높이 자동 계산
- 배우 표기: "민우" -> "뫼르소 역 배우"
- 이미지 fallback 미표시: ImageWithFallback error 상태 초기화, CharacterLayer key 지정
- 이미지 용량: 인물/배경 축소 (백업: %TEMP%\opencode\images_pre_v2_20261108_190128)
- rateLimitConfig.js의 죽은 설정 maxOutputTokens 삭제 (출력 한도는 aiConfig.js에서만 관리)

---

## 10. 미해결 문제와 주의사항

| 문제 | 상태 | 비고 |
| :--- | :--- | :--- |
| 로컬 Gemini 키 403 (2026-11-07 기록) | 미확인 (재확인 필요) | 키 교체 후 개발 서버 재시작 |
| 실호출 응답 품질/분량 최종 확인 | 미확인 | 장면 3, 5 재테스트 권장 |
| 대화 한도(5회), 오류 처리 실검증 | 미확인 | |
| 429 재시도 효과 | 미확인 | 대기 2초가 리셋(약 27초)보다 짧음. 조정 검토 |
| gemini-3.6-flash 로그 | 원인 미확인 | 소스/dist/.vercel에서 해당 문자열 없음. 재현 로그 필요 |
| Upstash Redis 실서버 | 미확인 | 로컬 .env 값의 실제 연결 여부 확인 필요 |
| PROJECT_PLAN.md 3절 모델/분량 문구 | 확인 필요 | 2026-11-07 이후 변경 사항 반영 여부 점검 |
| Gemini 기본 모델 gemini-3.5-flash 과부하/응답 지연 | 발생 중 (2026-11-18) | 503 반복, 직접 호출 60초 넘게 무응답. 15초 타임아웃으로 차단. 현재 설정 유지 결정 (13장) |
| 폴백 gemini-3.8-flash 과부하 | 발생 중 (2026-11-18) | 직접 호출 시 503 (3.8초). 배포 로그에서 폴백 TIMEOUT 발생 |
| gemini-2.5-flash 404 (신규 사용자 제공 중단) | 해결 (2026-11-18) | 폴백을 gemini-3.8-flash로 변경 (ad4b1d1) |
| gemini-3.8-flash의 thinkingLevel minimal 거부 (400) | 해결 (2026-11-18) | 폴백 본문에서 thinkingConfig 제외 (ad4b1d1). 기본 모델은 기존 설정 유지 |
| 과부하 발생 빈도와 시간대별 차이 | 미확인 | [Gemini Metric] 로그로 집계 예정 (9bb3ee5) |
| 무료 일일 한도(RPD) 초과 | 발생 이력 있음 (2026-11-18 10:37). 모델별 한도 표 기준 Gemini 3.6 Flash 28/20, Gemini 3 Flash 21/20 초과. 기본 모델 3.5 Flash Lite는 7/500으로 여유 있음 | 폴백 gemini-3-flash-preview가 한도 초과 상태. 13-8 참고 |
| 폴백 모델 gemini-3-flash-preview 응답 품질 | 미확인 | 기본 모델 변경으로 폴백 사용 빈도는 낮음. 한도 초과 상태라 실사용 여부 미확인 |
| 배우 응답 길이/문체 실제 대화 확인 | 미확인 (로컬 측정만 완료) | 배포 후 실제 대화에서 3~4문장, 맞장구 없음 여부 확인 필요 |
| 프롬프트 규칙 불일치 (actorPrompt.json 2문장 문구, CONTENT_CUSTOMIZATION_GUIDE.md 2문장 문구) | 미수정 | chat.js 실제 적용 프롬프트는 3~4문장 기준. 문서/데이터 문구 정리 필요 (13-9) |
| 재시도 버튼 실제 동작, 실패 시 턴 미차감 | 미확인 | 실제 과부하 상황에서 배포 후 검증 필요 |
| 옛 주소 the-stranger-cja5.vercel.app 접속 가능 여부 | 확인 필요 | 도메인 추가 방식으로 전환 후 상태 미확인 |
| the-stranger-old의 GitHub 연결 해제 및 삭제 여부 | 확인 필요 | 사용자 작업 여부 미확인. 삭제는 보류 |
| 로컬 .vercel/project.json과 운영 프로젝트 일치 여부 | 확인 필요 | 로컬 파일은 projectName "the-stranger" 기록. 운영 프로젝트 ID와 대조 필요 |

주의사항:
- 스포일러 차단 기능은 기획 변경으로 삭제됨. 관련 과거 기록은 이력으로 유지
- 배우 AI는 뫼르소 본인이 아니라 뫼르소를 연기하는 배우로서 대화함. 정답 제시나 해석 유도 금지
- 배우 응답은 원작에 없는 사실을 지어내지 않도록 규칙이 있음
- generate:assets는 실제 이미지를 덮어쓸 수 있으므로 실행 전 백업
- 원본 대본과 인게임이미지 폴더는 커밋하지 않음
- Git 커밋, 푸시, 브랜치 변경은 사용자 승인 후 진행

---

## 11. 다음 작업 시작 지점

### 11-1. 우선 확인 항목
1. Vercel 대시보드에서 환경변수(GEMINI_API_KEY, GEMINI_MODEL_NAME, Upstash) 등록 상태 확인
2. 로컬 .env의 GEMINI_API_KEY 유효성 확인 (진단 호출, 값은 출력하지 않기)
3. 배포 사이트에서 씬5 항소 독백 이미지, 독서 질문 3문항 최종 확인
4. 모바일 실기기에서 인물 중앙 정렬 크기와 대사창/권총과의 겹침 확인
5. 데스크톱과 모바일에서 씬3 권총 크기(71%)와 표시 위치 확인

### 11-2. 결정 필요
1. 씬5 node_14 이미지 교체 여부
2. 429 재시도 대기 시간 조정 여부
3. Upstash 연결 여부 (공개 시연 범위에서는 생략 가능)

---

## 12. 변경 기록 (보존용)

- 2026-11-07: 모델 기본 gemini-3.5-flash, 폴백 gemini-2.5-flash. thinkingLevel minimal, maxOutputTokens 1024
- 2026-11-18: 응답 잘림 대응 3단계 적용
  - maxOutputTokens 1024 → 2048 (커밋 a3cd68f). 추론 토큰이 한도를 소진하는 경우 여유 확보
  - MAX_TOKENS로 잘린 응답은 완결 문장(. ? ! … 기준)만 사용, 완결 문장이 없으면 TRUNCATED로 간주해 다음 모델로 재시도 (커밋 e35e717)
  - 로그: [Gemini Truncated] model=... 원문 N자, 완결 문장 M자 사용 / 없음
- 2026-11-07: 배우 규칙 정비, 장면 2 반말 통일, 장면 3 아랍인 노드 추가, 인물 이미지 확대, 감상 PNG 잘림 수정
- 2026-11-08: 관찰자 선택지 4장면, 이미지 fallback 수정, Enter 키 진행, "잔혹도"->"냉혈한", 법정/독백 뫼르소 이미지 추가, 이미지 용량 축소, 독서 질문 3번 수정
- 2026-11-08: 권총 소품 연출 추가 (씬3 4개 노드), 권총 크기 확대 (42% -> 71%), 모바일 인물 중앙 정렬
- 2026-11-08: 제출용 사본 생성 (Desktop\TheStranger_submission). 원본 프로젝트는 변경하지 않음
- 2026-11-13: PC에서 인물 이미지와 권총 소품이 크게 보이는 문제 확인. 원인은 11-07 인물 확대(83vh/460px)와 11-08 권총 확대(71%/544px)가 모바일 전용이 아닌 전체 화면에 적용된 것. PC 값을 이전 값으로 복원 (인물 72vh/400px, 권총 42%/320px). 모바일 값 유지. 커밋 0aae3d7, origin/master 푸시 완료
- 2026-11-13: 로컬 개발 서버(npm run dev, http://localhost:3000)가 열리지 않는다는 사용자 보고. 원인 미확인
- 2026-11-13: 로컬 커밋 전 검증: npm run build 통과, npm run test:playthrough 40/40 통과
- 2026-11-18: Vercel 프로젝트 정리. 기존 the-stranger를 the-stranger-old로 이름 변경, the-stranger-cja5에 the-stranger.vercel.app 도메인 추가로 운영 주소 전환. 세부 상태는 13-1 참고
- 2026-11-18: Gemini 503/TIMEOUT 대응. 재시도/폴백/턴 미차감/재시도 버튼 추가 (커밋 e6cbd87)
- 2026-11-18: 폴백 모델 gemini-2.5-flash 404 확인 후 gemini-3.8-flash로 변경. thinkingLevel minimal 거부 확인 후 폴백 본문에서 제외 (커밋 ad4b1d1)
- 2026-11-18: 시도별 [Gemini Metric], [Request Result] 로그 추가, 실패 안내가 서버 전송 기록에 섞이지 않도록 수정 (커밋 9bb3ee5)
- 2026-11-18: 기본 모델/폴백/타임아웃/maxDuration 변경은 하지 않기로 결정. 과부하 빈도 관찰 후 재결정 (이후 13-8에서 기본 모델을 flash-lite로 변경해 이 결정은 대체됨)
- 2026-11-18: 대화 응답 품질 조정 (프롬프트만 변경, 모델 설정은 그대로). 13-9 참고

---

## 13. 2026-11-18 작업 정리 (다음 작업자는 여기부터 확인)

### 13-1. Vercel 프로젝트 정리
- 기존 `the-stranger` 프로젝트 이름을 `the-stranger-old`로 변경. 삭제하지 않음. GitHub 연결 해제는 사용자 작업 여부 확인 필요
- `the-stranger-cja5` 프로젝트에 도메인 `the-stranger.vercel.app`을 추가하여 운영 주소로 사용. 프로젝트 이름 변경 여부는 확인 필요 (도메인 추가로 해결했다는 사용자 보고)
- 두 프로젝트 모두 GitHub `dogineng/TheStranger`에 연결되어 있었음. 푸시 시 자동 배포가 중복 발생할 수 있으므로 옛 프로젝트 연결 해제 여부를 반드시 확인
- 현재 운영 배포 주소: https://the-stranger.vercel.app (고정 도메인으로 사용)
- 옛 주소: https://the-stranger-cja5.vercel.app (접속 가능 여부 확인 필요)
- 최신 푸시 커밋: 05a9fdc (origin/master 푸시 완료). 9bb3ee5 이후 변경의 Production 반영은 배포 로그로 확인 필요

### 13-2. Gemini API 설정 현황
- 기본 모델: gemini-3.5-flash-lite (2026-11-18 변경, 커밋 2ac2815). 이전 gemini-3.5-flash는 과부하로 15초 내 응답 실패
- 폴백 모델: gemini-3-flash-preview (2026-11-18 변경, 커밋 2ac2815). 이전 gemini-3.8-flash는 과부하 503
- 기본 모델 본문: thinkingConfig minimal 유지 (flash-lite가 수용함을 직접 호출로 확인)
- 폴백 본문: thinkingConfig 제외 (preview 모델은 thinking 설정 없이 정상 응답 확인)
- AI 응답 전부 실패 시: 준비된 대사(src/data/fallbackActorLines.json)를 200 응답으로 반환, source=fallback, 턴 미차감, 말풍선에 "준비된 대사" 표시 (커밋 eb36afa)
- 2026-11-18 배포 확인: 화면 멈춤 없음, 재시도 가능, 실패 시 턴 미차감 (사용자 테스트)
- 사용자 확인: 2ac2815 배포 후 대화 작동 확인 (2026-11-18)
- 호출 타임아웃: 15초 (변경 없음). Vercel maxDuration 60초 (vercel.json, 변경 없음)
- 재시도 구조: 기본 모델 최대 2회(1.5초 간격) -> 폴백 1회. 전체 최대 3회 호출
- 재시도 대상 오류: 404, 429, 500, 503, 504, TIMEOUT, NETWORK, EMPTY, TRUNCATED. 그 외(400, 403 등)는 즉시 중단
- API 키: Vercel 환경변수 GEMINI_API_KEY에서 관리. 값은 문서에 기록하지 않음

### 13-3. 최신 Gemini API 오류 분석 (2026-11-18 00:26 전후, Vercel Production 로그 기준)
확인된 내용:
- gemini-3.5-flash 1차, 2차 요청 모두 HTTP 503. 메시지: "This model is currently experiencing high demand"
- 기본 모델 실패 후 gemini-3.8-flash로 폴백 전환
- 폴백 모델 요청은 TIMEOUT 발생
- 최종적으로 두 모델 모두 실패. 화면에는 재시도 안내 표시, 턴 미차감 구조
- 직접 호출 측정: gemini-3.8-flash는 3.8초 만에 503 응답. gemini-3.5-flash는 60초 넘게 응답 없음
- 현재 로그만으로 API 할당량 초과라고 단정할 수 없음. 서버 과부하 또는 응답 지연 가능성이 높음
- 404 확인: gemini-2.5-flash는 신규 사용자에게 제공이 중단되어 폴백 불가 (2026-11-18 00:16, 00:23 로그)

### 13-4. 오늘 최종 결정
- 기본 모델과 폴백 모델은 변경하지 않음 (gemini-3.8-flash 폴백 유지)
- 타임아웃 15초 유지 (25초 상향 보류)
- Vercel maxDuration 60초 유지
- 현재 설정을 유지하면서 추가 테스트로 과부하 빈도 관찰
- 두 모델 모두 실패해도 대화 턴이 차감되지 않는 구조 유지

### 13-5. 테스트 및 검증 현황 (구분해서 기록)
| 항목 | 결과 | 비고 |
| :--- | :--- | :--- |
| 콘텐츠 검증 (validate:content) | 통과 | 로컬, 2026-11-18 |
| 플레이스루 테스트 (test:playthrough) | 40/40 통과 | 로컬, 2026-11-18 |
| 빌드 (build) | 통과 | 로컬, 2026-11-18 |
| 실제 Gemini API 호출 (Production) | 확인됨 (2026-11-18, 모델 flash-lite 변경 후 사용자 확인) | 이전 503/TIMEOUT/429 기록은 13-3, 13-8 참고 |
| 배포 반영 (9bb3ee5) | 확인됨 (2026-11-18 10:06 로그) | [Gemini Metric] 줄이 Production 로그에 출력됨 |
| 화면 멈춤 여부 | 확인됨 (멈추지 않음) | 2026-11-18 10:07 사용자 테스트 |
| 재시도 버튼 | 확인됨 (재시도 가능) | 2026-11-18 10:07 사용자 테스트. 재시도 후 성공 응답은 아직 미확인 |
| 실패 시 턴 미차감 | 확인됨 (턴 수 그대로) | 로그 sceneTurnsBefore=0, turnCharged=false 일치 |
| 2026-11-18 10:06~10:07 Production 결과 | 전부 TIMEOUT 실패 | 기본 모델 2회 TIMEOUT(각 15초), 폴백 모델 1회 TIMEOUT(15초). 총 약 47초 후 실패 안내 |

주의: 위 자동 테스트 통과는 콘텐츠/UI 구조 검증입니다. 실제 Gemini API 정상 작동을 의미하지 않습니다.

### 13-6. 미완료 작업 및 다음 작업 우선순위 (내일 시연 대비, 최우선)
1. [완료 2026-11-18] Gemini API 호출 실패 시 대화 화면이 멈추지 않음 (사용자 확인)
2. [완료 2026-11-18] API 실패 시 준비된 배우 대사로 이어지는 Fallback 대화 구현 (커밋 eb36afa, 사용자 확인)
3. [완료 2026-11-18] 실제 AI 응답과 준비된 대사 구분 표시 ("준비된 대사" 라벨, 커밋 eb36afa)
4. [완료 2026-11-18] 재시도 버튼 동작 (사용자 확인). 재시도 후 성공 응답은 미확인
5. [완료 2026-11-18] 실패한 요청이 대화 턴을 차감하지 않음 (로그 turnCharged=false, 화면 턴 수 유지 확인)
6. 장면 진행, 독서 기록, 내보내기 기능에 문제가 없는지 확인
7. 실제 Production 배포 주소(https://the-stranger.vercel.app)에서 최종 시연 테스트

### 13-9. 배우 응답 문체/길이 조정 (2026-11-18, 프롬프트만 변경)
- 변경 대상: api/chat.js의 systemInstruction (하드코딩). 모델 설정(온도, topP, thinkingLevel, maxOutputTokens)은 변경 없음
- 커밋 순서:
  - 75cd064: 답변 4~5문장, 6문장 이상 금지. 쉼표/따옴표 최소화. 어미 반복 금지
  - b93f407: 답변 3~4문장으로 축소. 연기 고민은 매번 넣지 않고 자연스러울 때만 한 문장
  - 05a9fdc: 학생 말에 맞장구("~하셨군요", "~라고 하셨는데") 금지. 학생 말의 핵심어 하나만 섞어 쓰고 그 단어에서 떠오른 생각으로 이어가기
- 로컬 측정 결과 (직접 호출, gemini-3.5-flash-lite, thinkingLevel minimal):
  - 4개 장면(01, 03, 04, 05) 발화: 3문장, 쉼표/따옴표 0~1개, 맞장구 표현 0개
  - 추가 4개 발화(장면 01, 02, 04, 05): 모두 3문장, 쉼표/따옴표 0~1개
- 알려진 한계:
  - scene05 같은 "학생이 헷갈려함" 발화는 학생 질문에 직접 답하지 않고 배우 해석으로 넘어가는 경향
  - 장면 01/02 응답에 학생 말을 평가하는 듯한 반박 표현이 있음
  - 연기 고민 표현("고민", "막막", "혼란")이 가끔 나옴. 완전히 막으려면 금지 문구 명시 필요 (미적용)
- 아직 맞지 않는 문서/데이터:
  - src/data/actorPrompt.json: "대체로 2문장 내외" 문구 (chat.js 프롬프트와 불일치)
  - CONTENT_CUSTOMIZATION_GUIDE.md 184행: "대체로 2문장 내외" 문구
  - PROJECT_PLAN.md 등 과거 계획 문서는 이력으로 보존

### 13-8. 2026-11-18 후반 작업 (2ac2815 이후)
- 모델 교체: 기본 gemini-3.5-flash-lite, 폴백 gemini-3-flash-preview. 직접 호출로 정상 응답 확인 (커밋 2ac2815)
- 사용자 확인: 배포 후 대화 작동
- 응답 잘림 대응 (MAX_TOKENS 로그): 출력 한도 1024 -> 2048 (a3cd68f). 완결 문장만 사용, 완결 문장 없으면 다음 시도로 넘김 (e35e717). 완결 문장 자르기는 단위 테스트만 완료, 실제 잘린 응답은 배포 로그로 확인 필요
- 429 일일 무료 한도 초과 발생 (로그 2026-11-18 10:37). gemini-3.5-flash와 gemini-3-flash-preview 모두 같은 키의 한도를 공유해 모델 교체로 해결되지 않음. 재시도 가능 시각은 약 6시간 뒤로 표시됨
  - 대응: Google AI Studio에서 키의 한도와 결제 상태 확인. 시연 전 결제 설정 또는 키 교체 결정 필요
- .env.example을 현재 설정(기본 gemini-3.5-flash-lite, 폴백 gemini-3-flash-preview)에 맞게 수정 (ed46331). 예시 파일이라 실제 동작에는 영향 없음
- Vercel Production GEMINI_MODEL_NAME 수정 후 Redeploy 완료로 보임. 11:00, 11:02 로그에서 model=gemini-3.5-flash-lite OK (1387ms, 868ms) 확인
- 남은 확인: 시연 중 flash-lite에서 503/TIMEOUT이 나오는지. 나오면 폴백 모델 재검토 (gemini-3-flash-preview는 일일 한도 초과 상태, 표 기준 21/20)
- 시연 전 준비: 테스트 호출은 최소화 (무료 한도 공유). 결제 설정 또는 한도 확인은 사용자가 AI Studio에서 직접 확인
- 커밋 기록: 9f675aa (잘림 대응 문서), a5316c6 (모델 전환 문서), ed46331 (.env.example), 05a9fdc (프롬프트 최종)

### 13-7. 다음 작업자가 먼저 할 일
- Vercel Production 로그에서 `[Gemini Metric]`, `[Request Result]` 라인을 시간대별로 집계 (과부하 빈도)
- 13-6의 1번(화면 멈춤 여부)과 4, 5번(재시도 버튼, 턴 미차감)을 실제 배포 주소에서 테스트
- 2번 Fallback 대화는 설계 결정이 필요하므로 구현 전에 사용자와 방식 확인 (예: 준비 대사 목록, 실제 응답과의 구분 표시 방식)
