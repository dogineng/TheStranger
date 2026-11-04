# THE STRANGER: SCENE 1
> **알베르 카뮈의 소설 『이방인』 기반 인터랙티브 문학 비주얼 노벨 & AI 배우 대화 플랫폼**

『THE STRANGER: SCENE 1』은 학생들이 고전문학 『이방인』을 줄거리 암기식으로 읽는 데 그치지 않고, 가상의 영화 촬영 현장 관찰자가 되어 인물의 심리와 가치관을 주도적으로 탐구하도록 돕는 웹 기반 인터랙티브 교육 콘텐츠입니다.

---

## 🎬 핵심 콘셉트 및 주요 기능

1. **시네마틱 비주얼 노벨 엔진 (100% 정적 JSON 구동)**
   - 16:9 레터박스 뷰포트와 시네마틱 필름 그레인/비네트 연출
   - 타자기 효과 대사창, 화자 명패, 인물 스프라이트 레이어, 관찰자 선택지 분기
   - 지난 대사를 언제든 다시 확인할 수 있는 **대사 로그(Backlog)** 지원
   - 장면 종료 시 영화 촬영 슬레이트 **"CUT! OK!"** 전환 연출
2. **원작 미열람 독자를 위한 2단계 스포일러 안심 게이트**
   - **Scene 03 (해변의 사건)**: 아랍인을 마주하고 총을 꺼내기 **직전** 안내 모달 표시
   - **Scene 05 (법정과 마지막 선택)**: 재판 변론 직후, 사형 선고가 낭독되기 **직전** 안내 모달 표시
   - `[여기서 멈추기]` 선택 시, 이후 사건 및 결말 암시 키워드(사형, 단두대, 사제 등)가 완전히 차단된 중간 독서 기록으로 즉시 이동
3. **AI 배우와의 1:1 대화 인터페이스**
   - 장면 촬영 종료 후 뫼르소 역의 20대 신인 배우 '민우'가 먼저 연기 고민을 제시
   - 학생의 답변을 바탕으로 생각을 확장시키는 맞춤형 소크라테스식 대화
   - **사용량 통제**: 장면당 최대 5턴, 세션당 25턴 제한, 1분 5회 Rate limit, 300자 입력 제한
4. **자율적 독서 감상 기록 및 2종 내보내기**
   - 3개 이내의 선택형 성찰 질문 및 자유 감상 메모
   - **TXT 파일 즉시 다운로드** (`the-stranger-reading-record.txt`)
   - **고해상도(1200x1600) 캔버스 이미지 카드(PNG) 다운로드** (`the-stranger-reading-card.png`)
   - 브라우저 로컬 상태 관리 (서버 수집 0%, 학생 프라이버시 보호)

---

## 🛠 기술 스택 및 아키텍처

- **Frontend**: React 18, Vite 6, Tailwind CSS, Lucide Icons, HTML5 2D Canvas
- **Backend / Proxy**: Vercel Serverless Function (`/api/chat.js`)
- **AI Model**: Google Gemini API (`gemini-2.5-flash` 기본 권장, `gemini-1.5-flash` 안전 폴백)
- **Session & Rate Limit Store**: Upstash Redis (REST API) / 로컬 인메모리 스토어 폴백
- **Verification CLI**: 순수 Node.js 기반 정적 데이터 및 물리 에셋 전수 무결성 검증기

---

## 📁 프로젝트 폴더 구조

```
C:\antigravity\TheStranger\
├── api/
│   ├── config/
│   │   ├── aiConfig.js           # Gemini 최신 모델, 화이트리스트, 안전 폴백 설정
│   │   └── rateLimitConfig.js    # 턴 수/토큰/빈도 제한 설정
│   ├── utils/
│   │   └── sessionStore.js       # Upstash Redis / 인메모리 세션 스토어
│   └── chat.js                   # Vercel Serverless Function (Gemini 프록시)
├── public/
│   └── images/                   # 무코드 교체 가능한 정적 에셋 폴더
│       ├── backgrounds/          # 장면 배경 (funeral.jpg, beach.jpg, courtroom.jpg)
│       ├── characters/           # 인물 투명 PNG (actor-*.png, marie.png 등)
│       └── transitions/          # 슬레이트 연출 에셋 (clapperboard.png)
├── scripts/
│   ├── validateContent.js        # 데이터 무결성 전수 검증 CLI (npm run validate:content)
│   ├── testPlaythrough.js        # 42개 항목 E2E 자동화 테스트 (npm run test:playthrough)
│   └── generatePlaceholderAssets.js # 기본 시네마틱 이미지 생성기 (npm run generate:assets)
├── src/
│   ├── components/
│   │   ├── common/               # 레이아웃, 헤더, 진행 바, 슬레이트 연출, Fallback
│   │   ├── visual-novel/         # 대사창, 인물 레이어, 선택지, 장면 뷰어
│   │   ├── ai-chat/              # 배우 대화방 모달, 타임라인, 입력창
│   │   ├── reading-record/       # 독서 기록 폼, TXT/PNG 내보내기 버튼
│   │   └── spoiler/              # 스포일러 방지 모달
│   ├── data/
│   │   ├── scenes/               # scene01.json ~ scene05.json (전 장면 스크립트)
│   │   ├── readingQuestions.json # 3종 체크포인트 질문 데이터
│   │   └── actorPrompt.json      # 배우 페르소나 및 장면별 오프닝 앵커 질문
│   ├── services/
│   │   └── geminiClient.js       # 프론트엔드 통신 서비스
│   ├── utils/
│   │   ├── scriptEngine.js       # 비주얼 노벨 큐/노드 탐색 로직
│   │   └── exportHelpers.js      # TXT/Canvas 이미지 다운로드 유틸
│   ├── App.jsx                   # 전체 시퀀스 상태 머신
│   └── main.jsx
├── .env.example                  # 환경변수 템플릿
├── vercel.json                   # Vercel 라우팅 설정
└── PROJECT_PLAN.md               # 프로젝트 마스터 기획안
```

---

## 🚀 로컬 개발 및 실행 방법

### 1. 패키지 설치
```bash
npm install
```

### 2. 환경변수 설정 (선택사항)
`.env.example` 파일을 복사하여 `.env` 파일을 생성합니다.
```bash
cp .env.example .env
```
- `GEMINI_API_KEY`: Google AI Studio에서 발급받은 API 키를 입력합니다. (미입력 시 개발용 모의 응답으로 안전하게 작동)
- `GEMINI_MODEL_NAME`: 기본값 `gemini-2.5-flash`

### 3. 로컬 개발 서버 실행
```bash
npm run dev
```
브라우저에서 [http://localhost:3000/](http://localhost:3000/)으로 접속합니다.

---

## 🧪 검증 및 빌드 명령어

- **콘텐츠 데이터 및 에셋 전수 무결성 검증**:
  ```bash
  npm run validate:content
  ```
  *(JSON 문법, 노드 ID 중복, 선택지 Dangling reference, 21개 물리 이미지 파일 존재 여부, 스포일러 금지어 검증)*

- **E2E 전 장면 플레이스루 자동화 시뮬레이션 (42개 항목)**:
  ```bash
  npm run test:playthrough
  ```

- **프로덕션 빌드 테스트**:
  ```bash
  npm run build
  ```

- **기본 이미지 에셋 재성기 (필요 시)**:
  ```bash
  npm run generate:assets
  ```

---

## 🌐 배포 (Vercel)

1. 코드를 GitHub 저장소에 푸시합니다.
2. [Vercel](https://vercel.com/) 대시보드에서 `New Project`로 저장소를 가져옵니다.
3. Vercel `Settings > Environment Variables`에 아래 변수를 등록합니다:
   - `GEMINI_API_KEY`: 실제 발급받은 Google Gemini API 키
   - `GEMINI_MODEL_NAME`: `gemini-2.5-flash`
   - `UPSTASH_REDIS_REST_URL`: (선택) Upstash Redis URL
   - `UPSTASH_REDIS_REST_TOKEN`: (선택) Upstash Redis 토큰
4. `Deploy` 버튼을 클릭하면 서버리스 API(`/api/chat`)와 정적 웹사이트가 즉시 글로벌 배포됩니다.
