# THE STRANGER: SCENE 1 — 프로젝트 인수인계 문서 (PROJECT_HANDOFF.md)
> **문서 상태**: 최신 갱신 완료  
> **기준 시점**: 2026-11-05 (PHASE 7 완료 및 로컬 구동 검증 직후)  
> **작업 기준 경로**: `C:\antigravity\TheStranger`

---

## 1. 프로젝트 개요 및 현재 진행 현황

본 문서는 『THE STRANGER: SCENE 1』 프로젝트의 현재 개발 상태를 정확히 보존하고, 다음 세션에서 지체 없이 작업을 재개할 수 있도록 정리한 인수인계서입니다.

### 전체 8단계 진행 상황 요약

| 단계 | 상태 | 세부 내역 |
| :--- | :---: | :--- |
| **PHASE 1. 기획 확정 및 프로젝트 스캐폴딩** | **완료** | • 마스터 플랜 문서([PROJECT_PLAN.md](file:///C:/antigravity/TheStranger/PROJECT_PLAN.md)) 확정<br>• Vite + React 18 + Tailwind CSS 빌드 환경 및 디자인 토큰 구축<br>• 서버 설정 파일 및 CLI 무결성 검증기 스캐폴딩 |
| **PHASE 2. 기본 UI 및 화면 뼈대 구현** | **완료** | • 시네마틱 16:9 통합 뷰포트 ([CinematicLayout.jsx](file:///C:/antigravity/TheStranger/src/components/common/CinematicLayout.jsx))<br>• 타이틀 오프닝 및 프로젝트 안내 모달 ([TitleScreen.jsx](file:///C:/antigravity/TheStranger/src/components/common/TitleScreen.jsx))<br>• 관찰자 현장 브리핑 ([IntroScreen.jsx](file:///C:/antigravity/TheStranger/src/components/common/IntroScreen.jsx))<br>• 슬레이트 헤더 및 5개 장면 진행 인디케이터 ([Header.jsx](file:///C:/antigravity/TheStranger/src/components/common/Header.jsx), [ProgressIndicator.jsx](file:///C:/antigravity/TheStranger/src/components/common/ProgressIndicator.jsx)) |
| **PHASE 3. 비주얼 노벨 엔진** | **완료** | • 정적 스크립트 노드 순회 엔진 ([scriptEngine.js](file:///C:/antigravity/TheStranger/src/utils/scriptEngine.js))<br>• 25ms 타자기 자막창 및 대사 로그 모달 ([DialogueBox.jsx](file:///C:/antigravity/TheStranger/src/components/visual-novel/DialogueBox.jsx))<br>• 인물 스프라이트 렌더러 ([CharacterLayer.jsx](file:///C:/antigravity/TheStranger/src/components/visual-novel/CharacterLayer.jsx))<br>• 관찰자 선택지 분기 ([ChoiceSelector.jsx](file:///C:/antigravity/TheStranger/src/components/visual-novel/ChoiceSelector.jsx))<br>• (삭제됨) 스포일러 차단 게이트 모달<br>• 슬레이트 "CUT! OK!" 연출 ([ClapperTransition.jsx](file:///C:/antigravity/TheStranger/src/components/common/ClapperTransition.jsx))<br>• 5개 전 장면 정적 JSON 스크립트 구축 ([src/data/scenes/](file:///C:/antigravity/TheStranger/src/data/scenes)) |
| **PHASE 4. 이미지 에셋 시스템 구축** | **완료** | • 순수 Node.js `zlib` 기반 무외부의존 플레이스홀더 생성기 ([generatePlaceholderAssets.js](file:///C:/antigravity/TheStranger/scripts/generatePlaceholderAssets.js))<br>• 배경 3종, 인물 8종, UI/트랜지션 3종 에셋 탑재 ([public/images/](file:///C:/antigravity/TheStranger/public/images))<br>• 이미지 404 결함 방지 대체 컴포넌트 ([ImageWithFallback.jsx](file:///C:/antigravity/TheStranger/src/components/common/ImageWithFallback.jsx)) |
| **PHASE 5. AI 배우 대화 서버리스 연동** | **완료** | • Vercel Serverless Function 프록시 ([api/chat.js](file:///C:/antigravity/TheStranger/api/chat.js))<br>• 세션 턴 수/레이트 리밋/중복 발화 차단 스토어 ([sessionStore.js](file:///C:/antigravity/TheStranger/api/utils/sessionStore.js))<br>• 배우 대기실 1:1 대화 모달 ([ActorChatModal.jsx](file:///C:/antigravity/TheStranger/src/components/ai-chat/ActorChatModal.jsx))<br>• 타임라인, 입력창, 턴 수(5턴) 소진 시 자동 안내 및 입력 비활성화 ([ChatInput.jsx](file:///C:/antigravity/TheStranger/src/components/ai-chat/ChatInput.jsx))<br>• 장면 간 학생 생각 자동 요약 인계 로직 탑재 |
| **PHASE 6. 독서 기록 및 2종 내보내기 구현** | **완료** | • 최종 완주 체크포인트 1종 선택형 성찰 질문 폼 ([ReadingRecordView.jsx](file:///C:/antigravity/TheStranger/src/components/reading-record/ReadingRecordView.jsx))<br>• 형식 없는 자유 감상 메모(Free Notes) 기능<br>• **TXT 파일 즉시 다운로드 엔진** (`exportToTxt`)<br>• **HTML5 캔버스 기반 1200x1600 고해상도 PNG 카드 내보내기** (`exportToImageCard`)<br>• 브라우저 로컬 상태 관리 및 개인정보 보호 안내 배치 |
| **PHASE 7. 콘텐츠 전수 연동 및 E2E 테스트** | **완료** | • 42개 검증 항목 자동화 E2E 플레이스루 테스트 ([testPlaythrough.js](file:///C:/antigravity/TheStranger/scripts/testPlaythrough.js)) 통과 (Pass)<br>• 로컬 실시간 서버([http://localhost:3000/](http://localhost:3000/)) 구동 및 브라우저 확인 완료 |
| **PHASE 8. 배포 및 사용자 가이드 작성** | **진행 예정** | • GitHub 원격 저장소 푸시 및 연결<br>• Vercel 대시보드 프로젝트 연동 및 환경변수 등록<br>• 비개발자를 위한 콘텐츠/이미지 수정 가이드(`CONTENT_CUSTOMIZATION_GUIDE.md`) 작성 |

---

## 2. 실제 구현된 기능 vs 앞으로 구현해야 할 작업 (명확한 구분)

### 2-1. 이미 100% 구현 및 검증 완료된 기능
- [x] **비주얼 노벨 뷰어 & 스크립트 엔진**: 5개 장면(장례식, 마리, 해변, 법정, 마지막 선택) 전 장면 대사 및 선택지 분기 완전 구동
- [~] ~~**2단계 스포일러 방지 게이트**~~ (삭제됨):
  - Scene 03(해변): 아랍인 살해 **직전** 멈추기 선택 시 사건 결과 완전 차단 및 중간 독서 기록으로 이동
  - Scene 05(법정): 사형 선고 낭독 **직전** 멈추기 선택 시 사형/결말 암시 완전 차단 및 중간 독서 기록으로 이동
- [x] **AI 배우 대화 인터페이스**: 뫼르소 역 배우 민우와의 1:1 대화 모달, 오프닝 질문, 턴 수(최대 5회) 제한 및 안내
- [x] **서버리스 API 프록시 (`/api/chat`)**: Google Gemini API 격리 통신, 동적 모델명 주입, 404 폴백, 입력/턴 수 서버 강제 검증
- [x] **독서 기록 및 내보내기**: 선택형 질문 폼, 자유 메모, TXT 다운로드, 1200x1600 캔버스 PNG 카드 다운로드
- [x] **무코드 이미지 에셋 구조**: `public/images/` 폴더 내 파일 덮어쓰기만으로 UI 코드 수정 없이 반영되는 구조
- [x] **데이터 무결성 검증 CLI**: `npm run validate:content` 및 `npm run test:playthrough` (42개 항목 100% 통과)

### 2-2. 아직 미완료된 작업 (PHASE 8 대상)
- [ ] **GitHub 원격 저장소 푸시**: 로컬 Git 저장소(`master` 브랜치)를 사용자 원격 GitHub 리포지토리에 연결 및 푸시
- [ ] **Vercel 프로덕션 배포**: Vercel 프로젝트 생성, `vercel.json` 라우팅 배포, 환경변수(`GEMINI_API_KEY` 등) 등록
- [ ] **사용자용 콘텐츠 수정 가이드 작성**: 비개발자가 JSON 대사와 이미지를 직접 수정하는 방법을 상세 안내하는 문서(`CONTENT_CUSTOMIZATION_GUIDE.md`) 작성

---

## 3. 주요 디렉토리 및 파일 역할

```
C:\antigravity\TheStranger\
├── api/
│   ├── config/
│   │   ├── aiConfig.js           # Gemini 기본 모델(gemini-3.5-flash), 지원 화이트리스트, 폴백(gemini-2.5-flash), thinkingLevel/토큰 설정
│   │   └── rateLimitConfig.js    # 장면당 5턴, 세션 25턴, 토큰/글자수/빈도 제한 설정
│   ├── utils/
│   │   └── sessionStore.js       # Upstash Redis REST 연동 및 로컬 인메모리 세션 스토어
│   └── chat.js                   # Vercel Serverless Function (Gemini 프록시 & 남용 방어)
├── public/
│   └── images/                   # 정적 이미지 에셋 디렉토리 (사용자가 직접 파일 교체 가능)
│       ├── backgrounds/          # 장면 배경 (funeral.jpg, beach.jpg, courtroom.jpg)
│       ├── characters/           # 인물 투명 PNG 스프라이트 (actor-*.png, marie.png 등)
│       └── transitions/          # 슬레이트 연출 에셋 (clapperboard.png)
├── scripts/
│   ├── validateContent.js        # 데이터 무결성 전수 검증 CLI (npm run validate:content)
│   ├── testPlaythrough.js        # 42개 항목 자동화 E2E 플레이스루 테스트 (npm run test:playthrough)
│   └── generatePlaceholderAssets.js # 기본 시네마틱 이미지 생성기 (npm run generate:assets)
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── CinematicLayout.jsx # 16:9 반응형 레터박스 통합 뷰포트
│   │   │   ├── TitleScreen.jsx     # 오프닝 명문장 타이틀 화면
│   │   │   ├── IntroScreen.jsx     # 관찰자 현장 브리핑 화면
│   │   │   ├── Header.jsx          # 슬레이트 상단 헤더 및 상태 인디케이터
│   │   │   ├── ProgressIndicator.jsx # 5개 장면 진행 바
│   │   │   ├── ClapperTransition.jsx # 슬레이트 "CUT! OK!" 화면 전환 연출
│   │   │   └── ImageWithFallback.jsx # 이미지 404 결함 방지 대체 플레이스홀더
│   │   ├── visual-novel/
│   │   │   ├── SceneViewer.jsx     # 비주얼 노벨 단일 뷰포트 오케스트레이터
│   │   │   ├── DialogueBox.jsx     # 25ms 타자기 자막창 및 대사 로그(Backlog)
│   │   │   ├── CharacterLayer.jsx  # 인물 스프라이트 앵커링 렌더러
│   │   │   └── ChoiceSelector.jsx  # 관찰자 선택지 오버레이
│   │   ├── ai-chat/
│   │   │   ├── ActorChatModal.jsx  # 배우 분장실 1:1 대화 모달
│   │   │   ├── ChatHistory.jsx     # 말풍선 타임라인
│   │   │   └── ChatInput.jsx       # 300자 입력창 및 턴 수 소진 시 비활성화 제어
│   │   ├── reading-record/
│   │   │   ├── ReadingRecordView.jsx # 선택형 성찰 질문 및 자유 메모 폼
│   │   │   └── ExportActions.jsx   # TXT / 캔버스 PNG 카드 다운로드 액션 바
│   ├── data/
│   │   ├── scenes/                 # scene01.json ~ scene05.json (전 장면 스크립트)
│   │   ├── readingQuestions.json   # 3종 체크포인트 질문 스키마
│   │   └── actorPrompt.json        # 배우 페르소나 및 장면별 앵커 질문
│   ├── services/
│   │   └── geminiClient.js         # 프론트엔드 통신 서비스
│   ├── utils/
│   │   ├── scriptEngine.js         # 비주얼 노벨 큐/노드 탐색 엔진
│   │   └── exportHelpers.js        # TXT / HTML5 2D Canvas 카드 렌더링 유틸
│   ├── App.jsx                     # 전체 시퀀스 상태 머신
│   └── main.jsx
├── .env.example                    # 환경변수 템플릿
├── .gitignore                      # .env 및 빌드 산출물 차단
├── package.json                    # 의존성 및 실행 스크립트
├── vercel.json                     # Vercel Serverless Function 라우팅
├── README.md                       # 프로젝트 소개 및 실행 가이드
├── PROJECT_PLAN.md                 # 마스터 아키텍처 및 개발 계획서
└── PROJECT_HANDOFF.md              # 본 인수인계 문서
```

---

## 4. 환경변수 및 보안 관리 현황

1. **`.env` 파일 격리 상태**:
   - 로컬 작업 폴더에 실제 `.env` 파일이 생성되어 있지 않으며, Git 추적 대상에 전혀 포함되어 있지 않습니다.
   - [.gitignore](file:///C:/antigravity/TheStranger/.gitignore)에 `.env`, `.env.production`, `.env.local`이 등록되어 있어 커밋 누출 위험이 0%입니다.
2. **`.env.example` 템플릿**:
   - 민감 정보가 전혀 없는 순수 플레이스홀더로 작성되어 Git 추적 관리 중입니다.
3. **외부 API 키 현황**:
   - 소스 코드 및 Git 커밋 히스토리에 실제 Gemini API 키나 Redis 토큰이 노출된 이력이 일체 없습니다.

---

## 5. 실행 및 검증 명령어 치트시트

모든 명령어는 [C:\antigravity\TheStranger](file:///C:/antigravity/TheStranger) 경로에서 실행합니다.

| 작업 | 실행 명령어 | 설명 |
| :--- | :--- | :--- |
| **로컬 개발 서버 실행** | `npm run dev` | [http://localhost:3000/](http://localhost:3000/)에서 실시간 테스트 |
| **콘텐츠 무결성 전수 검증** | `npm run validate:content` | JSON 스키마, 물리 이미지 실존 검증 |
| **E2E 자동화 테스트** | `npm run test:playthrough` | 전 장면 완주 시뮬레이션 |
| **프로덕션 빌드** | `npm run build` | Vite 프로덕션 번들링 (`dist/` 생성) |
| **플레이스홀더 에셋 복원** | `npm run generate:assets` | 기본 배경/인물 PNG/JPG 재생성 |

---

## 6. 개발 과정에서 발생했던 문제 및 해결 내역

1. **PowerShell 인라인 스크립트 따옴표 이스케이프 오류**:
   - *문제*: `powershell -Command "node -e '...'"` 실행 시 따옴표 파싱 에러 발생.
   - *해결*: 독립 `.js` 파일(`scripts/validateContent.js`, `scripts/generatePlaceholderAssets.js`)로 분리하여 실행함으로써 셸 의존성 완전 제거.
2. **콘텐츠 검증 시 물리 이미지 404 경고 (21건)**:
   - *문제*: JSON 스크립트에 선언된 21개 이미지가 실제 디스크에 없어 검증 경고 발생.
   - *해결*: Node.js 내장 `zlib`을 활용해 투명 알파 채널 PNG와 시네마틱 그라데이션 이미지를 즉시 생성하는 `generatePlaceholderAssets.js`를 작성 및 실행하여 100% 정상화.
3. **Git 최초 커밋 시 사용자 신원(User Identity) 미등록**:
   - *문제*: Windows 환경에서 전역 Git 설정 누락으로 초기 커밋 실패.
   - *해결*: 해당 저장소 로컬 설정(`git config user.name`, `git config user.email`)을 지정하여 안전하게 커밋 완료.

---

## 7. 다음 작업 세션 시작 지점 (Next Steps)

다음 세션에서는 남은 마지막 단계인 **PHASE 8** 작업을 수행하면 프로젝트가 완전히 배포 및 완수됩니다:

1. **시작 작업 (Task 1)**:
   - 비개발자 운영자를 위한 **콘텐츠 및 이미지 에셋 커스터마이징 가이드([CONTENT_CUSTOMIZATION_GUIDE.md](file:///C:/antigravity/TheStranger/CONTENT_CUSTOMIZATION_GUIDE.md))** 작성
     - JSON 파일의 각 필드 역할 및 대사 수정법
     - 이미지 파일 규격(16:9 배경, 투명 PNG 인물) 및 덮어쓰기 교체 방법
     - `npm run validate:content`를 통한 수정 오류 자가 진단 방법
2. **배포 작업 (Task 2)**:
   - 사용자 GitHub 계정에 신규 리포지토리 생성 후 원격 푸시:
     ```bash
     git remote add origin <사용자_저장소_URL>
     git branch -M master
     git push -u origin master
     ```
   - Vercel 대시보드에 연결하여 글로벌 배포 및 웹 링크 확인

---

## 8. 세션 변경 기록 (배우 AI 성능 개선 — 2026-11-07, 미커밋)

> 이전 세션에서 예기치 않게 종료되어 기록되지 않았던 변경과, 이후 세션에서 진행한 변경을 함께 정리합니다.
> **아래 항목은 아직 Git에 커밋되지 않았습니다.** 커밋 전 검토가 필요합니다.

### 8-1. 모델 변경 (기획 결정 변경 — 확인 필요)
- 기존 결정: 기본 `gemini-2.5-flash`, 폴백 `gemini-1.5-flash` (PROJECT_PLAN §4, README 기준)
- 변경: 기본 `gemini-3.5-flash`, 폴백 `gemini-2.5-flash`
- 사유: `gemini-2.5-flash`가 새 사용자에게 제공되지 않아 404 발생, `gemini-1.5-flash`는 모델 목록에 없음
- 적용 위치: `api/config/aiConfig.js`, `.env`의 `GEMINI_MODEL_NAME`, `.env.example`
- **PROJECT_PLAN.md, README.md의 모델 설명은 아직 갱신되지 않았습니다.**

### 8-2. 추론(thinking) 설정 및 응답 실패 처리
- `generationConfig.thinkingConfig.thinkingLevel = 'low'` 추가 (`aiConfig.js`의 `thinkingLevel`)
- 원인: 추론 토큰이 `maxOutputTokens`를 먼저 소진해 응답이 잘림 (`finishReason: MAX_TOKENS`)
- 빈 응답 또는 폴백 실패 시 예외를 던져 폴백 문구로 처리하도록 변경 (이전에는 빈 응답이 200으로 반환됨)
- 미해결: 프롬프트 강화 후 `MAX_TOKENS`가 다시 발생함. `thinkingLevel` minimal 적용 또는 `maxOutputTokens` 상향을 검토해야 함

### 8-3. 배우 응답 규칙 (`api/chat.js` 시스템 프롬프트, `actorPrompt.json` coreRules)
- 고정 답변 틀("리액션 → 연기 고민 → 질문")과 공식 문장 제거
- 답변 분량: 대체로 2문장 내외, 길어도 3문장 이내 (이전 "정확히 2문장, 최대 150자"에서 완화. 이전 기획의 "3~4문장"에서 한 차례 변경됨)
- 절대 규칙 A: 원작/장면 정보에 없는 사실, 사건, 대사, 행동 지어내기 금지
- 절대 규칙 B: 장황한 설명과 긴 인용 금지 (2문장 내외로 짧게)
- 학생의 생각 방향을 유도하거나 정답을 제시하지 않도록 명시
- 학생 표현 인용 후 반응, 질문 형식은 매번 다르게 하도록 지시
- `probingAngles`는 영감용 참고 정보로만 쓰고 문장을 그대로 옮기지 않도록 지시
- 현재 학생 발화 번호(`currentSceneTurns + 1`)를 넣어 대화 흐름이 진행되도록 함

### 8-4. 폴백 응답
- `api/chat.js` 폴백 2곳, `src/services/geminiClient.js` 로컬 모의 응답 1곳
- 항상 같은 질문을 쓰던 문제를 고쳐 발화 번호 또는 무작위로 질문을 고르도록 변경
- 폴백도 짧은 구조로 축소

### 8-5. 기타
- `.gitignore`에 `.vercel` 추가

### 8-5-1. 추가 변경 (2026-11-07 후반)
- **응답 잘림/추론 노출 수정**: `maxOutputTokens` 400 → 1024, `thinkingLevel` `low` → `minimal` (`aiConfig.js`)
- **추론 파트 제외**: Gemini 응답에서 `thought: true` 파트를 제외하고 답변 텍스트만 사용 (`api/chat.js`, 폴백 경로 포함). `rules:*` 같은 내부 문장이 학생에게 노출되지 않도록 함
- **분량 규칙 완화**: "정확히 2문장, 최대 150자" → "대체로 2문장 내외, 길어도 3문장 이내" (`api/chat.js` 시스템 프롬프트, `actorPrompt.json` coreRules, PROJECT_PLAN §배우 프롬프트 문구)
- **429/503 재시도**: 1회 재시도, 대기 2초 (`api/chat.js`). 무료 티어 한도 리셋(약 27초)보다 짧아 효과는 제한적
- **폴백 문구 교체**: 학생 발화 인용과 장면 고정 문장을 제거하고 "지금은 대답을 떠올리는 데 잠시 문제가 생겼어요. 잠시 뒤에 다시 한번 이야기 나눠 볼까요?"로 변경 (`api/chat.js`)
- **모델 설정 확인**: `.env`, `.env.example` 모두 `GEMINI_MODEL_NAME=gemini-3.5-flash`. 로그에 찍힌 `gemini-3.6-flash`는 원인 미확인
- **민우 표기 제거**: 화면, 말풍선, 인트로, 서버 응답, 배우 프롬프트에서 "민우"를 "뫼르소 역 배우"로 변경. 이미지 파일명(`actor-minu.png`)은 유지
- **AI 배우 화면 레이아웃**: 배우 이미지를 왼쪽(약 38% 폭, 높이 최대 760px)에 두고 대화창을 오른쪽에 배치 (`ActorChatModal.jsx`). 이미지는 md 이상 화면에서만 표시
- **인물 이미지 확대**: 인물 높이 상한 60vh/72vh → 69vh/83vh (`CharacterLayer.jsx`, 약 15%)
- **인트로 설명 추가**: 영화 제작 실습 학생, 촬영 현장 관찰, 배우와 캐릭터 분석 대화 설정 (`IntroScreen.jsx`)
- **아랍인 등장**: 장면 3에 `node_06_arab` 내레이션 노드 추가, 아랍인 이미지 연결 (`scene03.json`). 원작 대본에 아랍인 대사는 없음
- **장면 2 결혼 대화 어투**: `node_11`, `node_13_a`, `node_13_b`를 같은 장면의 반말 대사에 맞춤 (`scene02.json`)
- **감상 기록 PNG 잘림 수정**: 카드 높이를 내용 길이에 맞춰 계산하고, 질문 3개 제한과 메모 5줄 제한 제거 (`exportHelpers.js`). TXT 내보내기는 원래 잘리지 않음

### 8-6. 검증 결과 및 미해결 사항
| 항목 | 상태 |
| :--- | :--- |
| `validate:content`, `test:playthrough`(28/28), `build` | 통과 (최신 변경 기준) |
| 브라우저 화면 확인(배우 이미지 위치·크기, 인물 크기, 인트로, PNG 잘림) | 사용자 확인 완료 |
| scene03 5턴 실제 Gemini 응답 (잘림 수정 후) | 미실행 (키 한도 문제) |
| scene05 5턴 실제 Gemini 응답 (잘림 수정 후) | 1~4번 통과(135~148자, 추론 문장 없음), 5번은 폴백 (당시 429) |
| 최신 키로 Gemini 직접 호출 | **403 PERMISSION_DENIED**: "이 프로젝트에서 무료 티어를 사용할 수 없음, 결제 설정 필요" (`https://aistudio.google.com/billing`) |
| AI 배우 대화 한도(5회), 오류 처리 실제 검증 | 미실행 (Gemini 호출 불가) |
| 429 재시도 효과 | 미확인 (한도 리셋 약 27초 > 재시도 대기 2초) |
| 문서/기획서 모델 설명 갱신 | 미완료 (모델 이름 `gemini-3.6-flash` 로그 원인 미확인) |
| 임시 진단 로그(`[Gemini Diag]`) 제거 | 완료 |
| Upstash Redis 실서버 연결 확인 | 미완료 (로컬은 인메모리로 동작, 로그에 Upstash 연결 실패 경고 다수) |
| 커밋 | 미완료 (사용자 승인 전) |

### 8-7. 다음 세션 시작 지점
1. Gemini 키 상태 확인: 결제 연결 또는 무료 허용 키 적용 후 진단 스크립트로 200 응답 확인
2. 키가 정상화되면 scene03, scene05 재테스트 (임시 스크립트: `%TEMP%\opencode\actor_eval2.mjs`, 실행: `node --env-file=.env <path> scene03`). 확인 항목: 응답 길이, 잘림, 추론 문장 노출, 대화 한도 5회, 오류 처리
3. 429 재시도 효과 확인. 대기가 짧으면 재시도 대기 시간을 조정 검토
4. `gemini-3.6-flash` 로그 원인 확인 (실제 호출 모델명과 설정 비교)
5. PROJECT_PLAN.md §3-4, §4, README 모델/분량 설명 갱신
6. 변경 사항 커밋 (사용자 승인 후)
7. PHASE 8 Task 1(콘텐츠 가이드) 진행
