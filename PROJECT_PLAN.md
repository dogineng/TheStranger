# THE STRANGER: SCENE 1 — 마스터 아키텍처 및 개발 계획서 (PROJECT_PLAN.md)

## 1. 프로젝트 전체 구조

본 프로젝트는 **Vite + React (JavaScript/JSX)** 기반의 단일 페이지 애플리케이션(SPA)과 **Vercel Serverless Function**(`/api/chat.js`)으로 구성됩니다. 프론트엔드는 정적 비주얼 노벨 엔진과 브라우저 내 상태 관리를 담당하고, Gemini API 호출 및 대화 사용량 관리는 백엔드 서버리스 엔드포인트와 분산 캐시(Upstash Redis)를 통해 완벽히 격리·보호됩니다.

### 1-1. 디렉토리 구조 (C:\antigravity\TheStranger)

```
C:\antigravity\TheStranger\
├── api/
│   ├── config/
│   │   ├── aiConfig.js           # Gemini 최신 모델, 지원 화이트리스트, 파라미터 서버 설정
│   │   └── rateLimitConfig.js    # 세션/턴/토큰 제한, 레이트 리밋, 에러 코드 정의
│   ├── utils/
│   │   └── sessionStore.js       # Upstash Redis 기반 서버 사이드 세션 및 턴/호출 추적기
│   └── chat.js                   # Vercel Serverless Function (Gemini 프록시 & 남용 방어)
├── public/
│   ├── images/
│   │   ├── backgrounds/          # 장면별 배경 이미지 (16:9 반응형)
│   │   │   ├── funeral.jpg
│   │   │   ├── beach.jpg
│   │   │   ├── courtroom.jpg
│   │   │   └── prison.jpg
│   │   ├── characters/           # 인물 스프라이트 (투명 PNG)
│   │   │   ├── actor-neutral.png
│   │   │   ├── actor-thinking.png
│   │   │   ├── actor-troubled.png
│   │   │   └── actor-resolved.png
│   │   ├── title/                # 타이틀/오프닝 관련 에셋
│   │   │   └── title-bg.jpg
│   │   ├── transitions/          # 촬영 컷/슬레이트 연출 에셋
│   │   │   └── clapperboard.png
│   │   └── ui/                   # 기본 플레이스홀더 및 UI 심볼
│   │       ├── placeholder-bg.jpg
│   │       └── placeholder-char.png
│   └── favicon.ico
├── scripts/
│   └── validateContent.js        # 노드 타입별 필수속성, 에셋경로, 스포일러게이트 CLI 전수 검증 모듈
├── src/
│   ├── assets/                   # 내장 아이콘 및 폰트 정의
│   ├── components/
│   │   ├── common/
│   │   │   ├── Header.jsx            # 슬레이트 스타일 헤더 및 장면 인디케이터
│   │   │   ├── ImageWithFallback.jsx # 이미지 로드 실패 시 무중단 대체 컴포넌트
│   │   │   └── ClapperTransition.jsx # 장면 종료/촬영 컷 연출 컴포넌트
│   │   ├── visual-novel/
│   │   │   ├── SceneViewer.jsx       # 비주얼 노벨 메인 뷰포트
│   │   │   ├── BackgroundLayer.jsx   # 배경 전환 및 시네마틱 줌/패닝
│   │   │   ├── CharacterLayer.jsx    # 좌/우/중앙 스프라이트 렌더링
│   │   │   ├── DialogueBox.jsx       # 화자, 자막 대사, 타이핑 이펙트
│   │   │   └── ChoiceSelector.jsx    # 정적 스크립트 분기 선택 버튼
│   │   ├── ai-chat/
│   │   │   ├── ActorChatModal.jsx    # 배우와의 대화 인터페이스
│   │   │   ├── ChatHistory.jsx       # 말풍선 목록 (배우 vs 학생)
│   │   │   └── ChatInput.jsx         # 질문 입력창 및 전송/로딩/제한 안내 제어
│   │   ├── reading-record/
│   │   │   ├── ReadingRecordView.jsx # 성찰 질문 답변 및 자유 메모 작성
│   │   │   └── ExportActions.jsx     # TXT / 이미지(PNG/Canvas) 내보내기
│   │   └── spoiler/
│   │       └── SpoilerGateModal.jsx  # 해변 살인 직전 / 법정 사형 선고 직전 스포일러 방지 모달
│   ├── data/
│   │   ├── scenes/                   # 장면별 독립 JSON 스크립트
│   │   │   ├── scene01.json          # 어머니의 장례식
│   │   │   ├── scene02.json          # 마리와의 관계
│   │   │   ├── scene03.json          # 해변의 사건 (살인 직전 spoiler_gate 포함)
│   │   │   ├── scene04.json          # 법정과 재판
│   │   │   └── scene05.json          # 마지막 대화 (사형 선고 직전 spoiler_gate 포함)
│   │   ├── readingQuestions.json     # 단계별/최종 성찰 질문 데이터
│   │   └── actorPrompt.json          # AI 배우 페르소나 및 장면별 앵커 질문
│   ├── services/
│   │   └── geminiClient.js           # 프론트엔드 -> /api/chat 통신 서비스
│   ├── utils/
│   │   ├── scriptEngine.js           # 비주얼 노벨 큐/노드 탐색 로직
│   │   └── exportHelpers.js          # TXT/HTML-Canvas 이미지 생성 유틸
│   ├── App.jsx                       # 전체 시퀀스 상태 머신
│   ├── index.css                     # Tailwind CSS 및 커스텀 영화 스타일링
│   └── main.jsx
├── .env.example                      # GEMINI_API_KEY, GEMINI_MODEL_NAME, UPSTASH 설정 예시
├── .gitignore
├── package.json
├── tailwind.config.js
├── vite.config.js
├── vercel.json                       # Vercel Serverless 라우팅 구성
└── PROJECT_PLAN.md                   # 본 계획서 문서
```

---

## 2. 주요 화면 구성 및 사용자 흐름

사용자는 **영화 촬영장의 관찰자(스크립터/조감독 관점)**로 참여합니다.
스포일러 방지 선택은 작품의 치명적인 사건(Scene 3의 아랍인 살해) 또는 최종 결말(Scene 5의 법정 사형 선고)이 화면에 묘사되거나 배우와의 대화에서 언급되기 **"직전"**에 실행됩니다.

### 2-1. 전체 플로우차트

```mermaid
flowchart TD
    START(["시작"]) --> TITLE["1. 타이틀 화면 (THE STRANGER: SCENE 1)"]
    TITLE --> INTRO["2. 작품 개요 & 영화 촬영장 설정 안내"]
    INTRO --> SCENE_START["3. 장면 도입 (슬레이트 연출 & 시놉시스)"]
    
    SCENE_START --> VN_ENGINE["4. 비주얼 노벨 장면 재생 (정적 JSON 기반)"]
    VN_ENGINE --> NODE_CHECK{"현재 노드 타입 판별"}
    
    NODE_CHECK -- "일반 대사 / 내레이션 / 선택지" --> DIALOGUE_PLAY["대사/선택지 진행"]
    DIALOGUE_PLAY --> VN_ENGINE
    
    NODE_CHECK -- "spoiler_gate (Scene 3 살인 직전 / Scene 5 사형 선고 직전)" --> SPOILER_MODAL["스포일러 안내 및 진행 여부 확인"]
    
    SPOILER_MODAL -- "여기서 멈추기 (조기 종료)" --> RECORD_EARLY["중간 독서 기록 화면으로 즉시 이동 (사형 선고/결말/사건 암시 완전 차단)"]
    
    SPOILER_MODAL -- "계속 진행하기" --> SPOILER_PROCEED["사건/사형 선고 및 결말 장면 본격 재현"]
    SPOILER_PROCEED --> VN_ENGINE
    
    NODE_CHECK -- "scene_end (장면 종료)" --> CUT_ACTION["5. 'CUT! OK!' 촬영 종료 슬레이트 연출"]
    
    CUT_ACTION --> ACTOR_CHAT["6. AI 배우와의 1:1 대화 (Gemini 연동)"]
    ACTOR_CHAT --> CHAT_DONE{"대화 마무리/다음 장면 선택"}
    
    CHAT_DONE -- "다음 장면 존재" --> SCENE_START
    CHAT_DONE -- "모든 장면 완료 (Scene 5 완주)" --> RECORD_FINAL["7. 최종 독서 기록 & 성찰 질문"]
    
    RECORD_EARLY --> EXPORT["8. 독서 기록 내보내기 (TXT / 이미지)"]
    RECORD_FINAL --> EXPORT
    EXPORT --> FINISH(["프로젝트 종료"])
```

### 2-2. 장면별 스포일러 게이트 및 전/후 구분 상세 원칙

#### [1] Scene 03 (해변의 사건)
- **게이트 이전 (Pre-Spoiler)**: 뫼르소가 해변을 거닐며 태양의 작열하는 열기와 피로감을 느끼고, 샘가 그늘에서 아랍인과 마주치는 긴장감 있는 대치 직전까지 재생.
- **스포일러 게이트 (`node_spoiler_gate`)**: 권총을 꺼내기 직전 안내 모달 노출.
- **계속 진행 (Post-Spoiler)**: 태양빛의 번쩍임, 방아쇠를 당김, 4발의 추가 발사 연출 진행 → 촬영 컷 연출 → AI 대화(사건 충동과 행동 토론) → Scene 04로 이동.
- **여기서 멈추기 (Early Exit)**: 살인 사건을 전혀 보여주지 않고 즉시 중간 독서 기록(`after_scene03_early`)으로 이동. (총격, 살인, 체포, 재판 등의 단어를 일체 차단).

#### [2] Scene 05 (법정과 마지막 선택)
- **게이트 이전 (Pre-Spoiler)**: 법정에서 뫼르소의 재판이 진행되는 장면 재현. 검사의 준엄한 논고("어머니 장례식에서 눈물 한 방울 흘리지 않은 자"), 변호인의 변론 등 치열한 재판 과정이 끝난 뒤, **재판장이 사형 선고를 내리기 직전**까지 재생.
- **스포일러 게이트 (`node_spoiler_gate`)**: 사형 선고가 낭독되기 직전에 스포일러 안내 모달 노출.
- **계속 진행 (Post-Spoiler)**: 재판장의 사형 선고 낭독("프랑스 인민의 이름으로 피고인의 목을 벨 것을 선고합니다.") → 감옥 독방으로 배경 전환 → 사제와의 대립 및 '세계의 정다운 무관심'을 깨닫는 마지막 독백 재현 → 촬영 컷 연출 → AI 배우와의 최종 대화 → 최종 독서 기록(`final_complete`).
- **여기서 멈추기 (Early Exit)**: **사형 선고와 이후 결말을 일체 공개하지 않음.** 지금까지의 재판 과정 및 사회적 평가에 대한 생각만을 기록하는 중간 독서 기록(`after_scene05_early`)으로 즉시 이동 후 종료. 사형 선고 여부나 결말을 유추할 수 있는 정보(처형, 단두대, 죽음, 사제 등)는 화면과 질문에 일체 노출되지 않음.

---

## 3. JSON 데이터 설계 및 스키마

모든 텍스트, 대사, 선택지, 질문, 스포일러 게이트는 정형화된 JSON으로 관리됩니다.

### 3-1. 노드 유형별 필수 속성 규약 (Schema Specification)

| 노드 유형 (`type`) | 필수 속성 (Required Keys) | 데이터 타입 및 제약사항 |
| :--- | :--- | :--- |
| **`narration`** | `id`, `type`, `text`, `next` | `text`: 비어있지 않은 문자열<br>`next`: 유효한 다음 노드 ID 또는 `node_end` |
| **`dialogue`** | `id`, `type`, `speaker`, `text`, `character`, `next` | `speaker`: 화자명<br>`character`: `{ id, image, position }` (`position`은 `left`, `right`, `center` 중 하나)<br>`next`: 유효한 다음 노드 ID |
| **`choice`** | `id`, `type`, `speaker`, `text`, `choices` | `choices`: 최소 2개 이상의 선택지 배열<br>각 선택지는 `{ text: string, nextNodeId: string }` 필수 |
| **`spoiler_gate`** | `id`, `type`, `warningTitle`, `warningMessage`, `continueButtonText`, `exitButtonText`, `continueNext`, `earlyExitCheckpoint` | `continueNext`: 유효한 다음 노드 ID<br>`earlyExitCheckpoint`: `readingQuestions.json`에 실제 존재하는 체크포인트 키 |
| **`scene_end`** | `id`, `type`, `transition`, `nextStep` | `transition`: 연출명 (예: `clapperboard`)<br>`nextStep`: `ai_chat` \| `next_scene` \| `finish` |

### 3-2. Scene 05 스포일러 분기 JSON 구조 (`src/data/scenes/scene05.json`)

```json
{
  "sceneId": "scene05",
  "title": "법정과 마지막 선택",
  "synopsis": "치열한 재판 과정의 끝, 사형 선고와 뫼르소의 마지막 인식",
  "background": "/images/backgrounds/courtroom.jpg",
  "bgm": null,
  "nodes": [
    {
      "id": "node_01",
      "type": "narration",
      "speaker": "",
      "text": "법정 안의 열기는 모래사장만큼이나 뜨거웠고, 방청석의 사람들은 숨을 죽인 채 피고인석을 응시하고 있었다.",
      "character": null,
      "next": "node_02"
    },
    {
      "id": "node_02",
      "type": "dialogue",
      "speaker": "검사",
      "text": "피고인은 어머니의 장례식 날 밀크커피를 마시고 담배를 피웠습니다. 이 자는 이미 마음속으로 어머니를 매장한 파렴치한 범죄자입니다!",
      "character": {
        "id": "prosecutor",
        "image": "/images/characters/prosecutor-angry.png",
        "position": "left"
      },
      "next": "node_03"
    },
    {
      "id": "node_03",
      "type": "dialogue",
      "speaker": "변호인",
      "text": "재판장님, 이 재판은 살인 사건을 다루는 곳입니까, 아니면 한 인간의 평소 효심을 심판하는 자리입니까?",
      "character": {
        "id": "lawyer",
        "image": "/images/characters/lawyer-neutral.png",
        "position": "right"
      },
      "next": "node_04"
    },
    {
      "id": "node_04",
      "type": "narration",
      "speaker": "",
      "text": "검사의 논고와 변호인의 변론이 모두 끝났다. 법정에 무거운 침묵이 흐르고, 재판장이 최종 판결문을 손에 든 채 자리에서 일어섰다.",
      "character": null,
      "next": "node_spoiler_gate"
    },
    {
      "id": "node_spoiler_gate",
      "type": "spoiler_gate",
      "warningTitle": "스포일러 주의 (사형 선고 및 최종 결말 안내)",
      "warningMessage": "재판의 최종 판결(사형 선고 여부)과 그에 따른 소설의 마지막 결말이 곧 공개됩니다. 원작의 결말을 아직 직접 읽지 않았거나 결과를 미리 알고 싶지 않다면, 판결이 내려지기 전 여기서 멈추고 지금까지의 생각만을 정리할 수 있습니다.",
      "continueButtonText": "최종 판결과 결말까지 지켜보기",
      "exitButtonText": "여기서 멈추고 지금까지의 감상 기록하기",
      "continueNext": "node_05_sentence",
      "earlyExitCheckpoint": "after_scene05_early"
    },
    {
      "id": "node_05_sentence",
      "type": "dialogue",
      "speaker": "재판장",
      "text": "프랑스 인민의 이름으로 피고인 뫼르소에게 공공 광장에서 목을 베는 형벌에 처할 것을 선고한다.",
      "character": {
        "id": "judge",
        "image": "/images/characters/judge-strict.png",
        "position": "center"
      },
      "next": "node_06_prison_monologue"
    },
    {
      "id": "node_06_prison_monologue",
      "type": "narration",
      "speaker": "",
      "text": "사제가 찾아와 영혼의 구원을 청하라고 강요했을 때, 나는 분노를 터뜨렸다. 그 누구도 나를 대신해 울어줄 권리는 없다. 나는 마침내 세계의 정다운 무관심에 마음을 열었다.",
      "character": null,
      "next": "node_end"
    },
    {
      "id": "node_end",
      "type": "scene_end",
      "transition": "clapperboard",
      "nextStep": "ai_chat"
    }
  ]
}
```

### 3-3. 독서 기록 질문 스키마 (`src/data/readingQuestions.json`)

사형 선고 직전 조기 종료(`after_scene05_early`)를 선택한 학생에게는 **사형 선고, 처형, 단두대, 죽음, 사제 등 결말을 유추할 수 있는 키워드가 일체 배제**된 질문을 제공합니다.

```json
{
  "checkpoints": {
    "after_scene03_early": {
      "stageTitle": "해변의 사건 직전 기록",
      "description": "사건의 전말을 마주하기 전, 지금까지 관찰한 뫼르소에 대한 나의 생각입니다.",
      "questions": [
        { "id": "q1", "text": "지금까지 뫼르소를 어떤 사람이라고 생각했나요?" },
        { "id": "q2", "text": "뫼르소의 행동 중 가장 이해하기 어려웠던 부분은 무엇인가요?" },
        { "id": "q3", "text": "작품을 읽으면서 더 알고 싶어진 점이 있나요?" }
      ]
    },
    "after_scene05_early": {
      "stageTitle": "사형 선고 직전 기록 (재판 과정 직후)",
      "description": "최종 판결이 내려지기 전, 법정에서 목격한 뫼르소의 모습과 사회의 시선에 대한 나의 생각입니다.",
      "questions": [
        { "id": "q1", "text": "검사는 뫼르소가 어머니 장례식에서 보인 태도를 문제 삼아 그를 비난합니다. 살인 사건 자체보다 평소 태도를 더 무겁게 다루는 재판 과정에 대해 어떻게 생각하나요?" },
        { "id": "q2", "text": "변호인과 검사가 뫼르소의 성격을 각자의 논리로 규정하려 할 때, 뫼르소라는 인물에 대해 어떤 인상을 받았나요?" },
        { "id": "q3", "text": "만약 여러분이 법정의 배심원이라면, 사회의 규칙과 솔직함 사이에서 갈등하는 뫼르소를 어떻게 판단했을까요?" }
      ]
    },
    "final_complete": {
      "stageTitle": "최종 감상 기록: 부조리와 타인",
      "description": "모든 장면을 끝까지 관찰한 후 작성하는 깊이 있는 독서 기록입니다.",
      "questions": [
        { "id": "q1", "text": "재판에서 사람들은 뫼르소의 살인 행위뿐 아니라 어머니의 장례식에서 보인 태도까지 문제 삼습니다. 이러한 재판의 과정에 대해 어떻게 생각하나요?" },
        { "id": "q2", "text": "사형 선고 이후 뫼르소가 마지막에 깨달은 것은 무엇이라고 생각하나요?" },
        { "id": "q3", "text": "여러분에게도 이방인의 모습이 있나요? 다른 사람들과 생각이나 행동이 달라 낯선 사람처럼 느껴졌던 경험이 있나요?" }
      ]
    }
  }
}
```

### 3-4. AI 배우 설정 및 프롬프트 (`src/data/actorPrompt.json`)

조기 종료한 학생은 AI 배우와의 대화를 거치지 않고 독서 기록 화면으로 즉시 이동하므로 대화 중 스포일러가 원천 차단됩니다. 완주한 학생에게만 아래의 Scene 05 앵커 질문이 제시됩니다.

```json
{
  "systemPersona": {
    "name": "민우 (뫼르소 역 배우)",
    "role": "소설 『이방인』을 영화로 각색한 작품에서 주인공 '뫼르소' 역을 맡은 20대 신인 배우",
    "tone": "차분하고 진지하며, 탐구적이고 겸손함. 고등학생과 편안하게 생각을 나누는 또래 혹은 친근한 선배의 어조",
    "coreRules": [
      "뫼르소 본인이 아니라 연기하는 배우 입장에서 고민을 토로한다.",
      "학생의 답변에 대해 맞다/틀리다로 평가하지 않는다.",
      "정답을 제시하지 않고 학생의 관점을 한 뼘 더 확장시키는 후속 질문을 건넨다.",
      "원작 팩트를 왜곡하지 않으며, 3~4문장 내외로 간결하게 대화한다."
    ]
  },
  "sceneQuestions": {
    "scene01": {
      "openingMessage": "수고하셨어요! 이번 장례식 장면을 찍으면서 연기하기가 정말 막막했어요. 보통 어머니가 돌아가시면 오열하거나 슬퍼해야 맞는데, 뫼르소는 밀크커피를 마시고 담배를 피우잖아요? 관객들이 보기에 뫼르소가 너무 무정한 패륜아처럼 보이지 않을까 걱정돼요. 당신은 이 장면의 뫼르소를 어떻게 보셨나요?"
    },
    "scene02": {
      "openingMessage": "마리와의 장면을 찍으면서도 혼란스러웠어요. 마리가 '날 사랑해?'라고 물었을 때, 뫼르소는 '그런 건 아무 의미 없지만 사랑하지 않는 것 같다'고 솔직히 말하잖아요. 좋아하는 감정이 없으면서 결혼은 상관없다는 이 사람의 심리를 도대체 어떻게 표현해야 할까요?"
    },
    "scene03": {
      "openingMessage": "방금 바닷가 장면, 그 타는 듯한 태양 아래서 총을 쥐고 서 있을 때 온몸이 긴장되더군요. 뫼르소는 왜 방아쇠를 당겼을까요? 정말 단순히 태양 때문이었을까요, 아니면 우리 눈에 보이지 않는 어떤 충동이었을까요?"
    },
    "scene04": {
      "openingMessage": "법정 장면을 촬영하는데 소름이 돋았어요. 검사는 뫼르소가 사람을 쏜 사실보다 '어머니 장례식에서 울지 않았다'는 걸 더 큰 죄처럼 몰아세우더라고요. 사람들은 왜 사건 자체보다 뫼르소의 영혼과 태도를 심판하려는 걸까요?"
    },
    "scene05": {
      "openingMessage": "법정에서 사형 선고가 내려지고, 감옥에서 마지막 독백을 연기하는데 가슴이 정말 먹먹했어요. 사제의 구원을 거부하고 '세계의 정다운 무관심'에 마음을 열며 비로소 행복했다고 말하잖아요. 판결과 죽음 앞에서 뫼르소가 깨달은 진실은 과연 무엇이었을까요?"
    }
  }
}
```

---

## 4. Gemini API 모델 설정 및 서버 아키텍처 개선

Gemini API 모델명은 클라이언트에서 조작할 수 없으며, 개발 시점에 실제 구글 API에서 지원하는 정식 모델을 서버 환경변수로 주입받아 사용합니다.

### 4-1. 서버 측 모델 설정 파일 (`api/config/aiConfig.js`)

```javascript
// api/config/aiConfig.js
// Gemini API 모델 설정 (서버 사이드 전용 - 브라우저 노출 금지)

export const AI_CONFIG = {
  // 환경변수 GEMINI_MODEL_NAME이 지정되어 있으면 최우선 적용.
  // 개발 시점 기준 구글 AI 스튜디오 정식 지원 모델인 gemini-2.5-flash를 기본 모델로 권장
  defaultModel: process.env.GEMINI_MODEL_NAME || 'gemini-2.5-flash',
  
  // API 지원 모델 화이트리스트 (구글 Gemini API 호환성 목록)
  supportedModels: [
    'gemini-2.5-flash',
    'gemini-2.0-flash',
    'gemini-1.5-flash',
    'gemini-1.5-pro'
  ],

  // API 404/미지원 오류 발생 시 안전 복구용 폴백 모델
  fallbackModel: 'gemini-1.5-flash',

  // 텍스트 생성 하이퍼파라미터
  parameters: {
    temperature: 0.7,
    topP: 0.85,
    maxOutputTokens: 250 // 배우의 답변 길이 제한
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
```

### 4-2. 모델 관리 및 Vercel 재배포 원칙
1. **클라이언트 주입 원천 차단**:
   - 클라이언트([geminiClient.js](file:///C:/antigravity/TheStranger/src/services/geminiClient.js))는 오직 `{ sceneId, userMessage, sessionId }`만 서버로 전송합니다. 모델명 필드는 페이로드에 아예 존재하지 않습니다.
2. **배포 환경 변경 절차**:
   - Vercel 대시보드 (`Settings > Environment Variables`)에서 `GEMINI_MODEL_NAME` 값을 수정합니다.
   - **중요**: 환경변수를 변경한 후에는 반드시 **Vercel 재배포(Redeploy)**를 실행해야 서버리스 런타임에 최신 환경변수가 반영됩니다.
3. **API 동적 호환성 예외 처리**:
   - 구글 API에서 특정 모델이 지원 중단되어 404(`models/... is not found`)가 반환되는 경우, 서버리스 함수는 자동으로 `AI_CONFIG.fallbackModel`로 1회 즉시 재시도하여 학생 인터랙션이 끊기지 않도록 방어합니다.

---

## 5. AI 대화 사용량 관리 개선 (Stateless 서버리스 환경의 영속성 보장)

Vercel Serverless Function은 인스턴스가 요청마다 새로 생성되거나(Cold start) 여러 컨테이너로 분산되므로, 인메모리 방식만으로는 세션 누적 횟수와 레이트 리밋을 신뢰성 있게 보장할 수 없습니다. 따라서 **Upstash Redis (Serverless HTTP REST Redis)**를 활용한 영속 상태 관리 구조를 적용합니다.

### 5-1. 세션 추적 및 사용량 관리 아키텍처 (`api/utils/sessionStore.js`)

```
[ 브라우저 (학생) ]
    │  POST /api/chat { sessionId, sceneId, userMessage }
    ▼
[ Vercel Serverless Function (/api/chat.js) ]
    │
    ├── 1. 입력 글자 수 & 예상 토큰 검증 (maxInputLength: 300자)
    ├── 2. Upstash Redis 슬라이딩 윈도우 레이트 리밋 조회 (1분당 5회 제한)
    ├── 3. Upstash Redis 세션 턴 카운트 조회 & 원자적 증가:
    │      - INCR session:{id}:scene:{sceneId}:turns (장면당 최대 5회)
    │      - INCR session:{id}:totalTurns (전체 세션 누적 최대 25회)
    ├── 4. 직전 발화 해시 비교 (중복 연속 호출 차단)
    │
    ▼ (모든 검증 통과 시)
[ Google Gemini API 호출 ] (maxOutputTokens: 250 강제)
```

### 5-2. 세부 제한 정책 및 설정 (`api/config/rateLimitConfig.js`)

```javascript
// api/config/rateLimitConfig.js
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
  maxOutputTokens: 250,       // Gemini 출력 토큰 상한

  // 에러 응답 코드
  errorCodes: {
    SCENE_LIMIT_REACHED: 'SCENE_TURN_LIMIT_REACHED',
    SESSION_LIMIT_REACHED: 'SESSION_TOTAL_TURN_LIMIT_REACHED',
    RATE_LIMIT_EXCEEDED: 'TOO_MANY_REQUESTS',
    INPUT_TOO_LONG: 'MESSAGE_LENGTH_EXCEEDED',
    DUPLICATE_MESSAGE: 'CONSECUTIVE_DUPLICATE_MESSAGE'
  }
};
```

### 5-3. 클라이언트 chatHistory 불신뢰 원칙
- 클라이언트가 변조된 `chatHistory`를 전송하더라도, 서버는 오직 **Upstash Redis의 `session:{sessionId}:scene:{sceneId}:turns` 카운트**만을 기준으로 발화 가능 여부를 판정합니다.
- 로컬 오프라인 개발 환경에서는 Redis 연결 정보가 없을 경우를 대비하여 `MockInMemorySessionStore`로 자동 폴백되도록 설계합니다.
- 제한에 도달했을 때의 사용자 UI:
  - `SCENE_TURN_LIMIT_REACHED`: *"배우와의 이번 장면 대화(5회)를 충분히 나누었습니다. 생각을 정리하고 다음 장면으로 이동해 볼까요?"*
  - `SESSION_TOTAL_TURN_LIMIT_REACHED`: *"전체 장면에서 배우와 깊이 있는 대화를 모두 마쳤습니다. 이제 마지막 독서 기록을 작성해 주세요."*

---

## 6. JSON 데이터 및 에셋 CLI 전수 검증 모듈 (`scripts/validateContent.js`)

개발자나 기획자가 JSON과 이미지를 수정한 후 실행하는 강력한 사전 검증 도구입니다.

### 6-1. 세부 검증 항목
1. **노드 유형별 필수 속성 및 타입 전수 검사**:
   - `narration`: `text`(문자열), `next`(문자열) 필수.
   - `dialogue`: `speaker`, `text`, `character.id`, `character.image`, `character.position`(`left|right|center`), `next` 필수.
   - `choice`: `choices` 배열 내 각 항목의 `text`, `nextNodeId` 필수.
   - `spoiler_gate`: `warningTitle`, `warningMessage`, `continueButtonText`, `exitButtonText`, `continueNext`, `earlyExitCheckpoint` 필수.
   - `scene_end`: `transition`, `nextStep`(`ai_chat|next_scene|finish`) 필수.
2. **장면 간 전이 및 순서 무결성**:
   - `scene01`부터 `scene05`까지 연속성 확인.
   - 각 장면의 `scene_end` 노드의 `nextStep`이 올바르게 선언되었는지 검사.
3. **스포일러 게이트 위치 및 조기 종료 경로 검증 (사형 선고 직전 규칙 포함)**:
   - `scene03`: 살인 행위 노드보다 앞서 `spoiler_gate`가 위치하는지 검사.
   - `scene05`: **재판장의 사형 선고 낭독 노드보다 앞서 `spoiler_gate`가 반드시 위치**하는지 물리적 노드 순서(`nodes.indexOf(gate) < nodes.indexOf(sentenceNode)`) 검증.
   - `earlyExitCheckpoint`가 [src/data/readingQuestions.json](file:///C:/antigravity/TheStranger/src/data/readingQuestions.json)에 정의된 실제 키(`after_scene03_early`, `after_scene05_early`)와 100% 일치하는지 검증.
   - `after_scene05_early`의 질문 텍스트에 사형, 처형, 단두대, 죽음, 사제 등 **결말 암시 금지 키워드(Forbidden Keywords)**가 포함되어 있지 않은지 텍스트 필터 전수 검사.
4. **이미지 에셋 경로 및 디렉토리 경계(Path Traversal 방지) 검사**:
   - 모든 이미지 경로가 반드시 `/images/`로 시작하는지 검사.
   - `public/images/` 폴더 범위를 벗어난 경로(`../` 등) 참조 원천 차단.
   - 로컬 파일 시스템에 해당 이미지 파일이 실제로 존재하는지 `fs.existsSync`로 검증.
5. **독서 질문 규칙 검증**:
   - 각 체크포인트별 질문 개수가 3개 이하인지 검사 (`questions.length <= 3`).
   - 질문 항목의 `id`, `text` 속성 누락 여부 확인.

### 6-2. 실행 명령
```bash
npm run validate:content
```

---

## 7. 단계별 개발 계획

| 단계 | 주요 작업 내용 | 산출물 및 검증 기준 |
| :--- | :--- | :--- |
| **PHASE 1** | **기획 확정 및 프로젝트 스캐폴딩**<br>- Vite + React 프로젝트 생성<br>- Tailwind CSS & 디자인 토큰 설정<br>- `scripts/validateContent.js` CLI 검증기 기본 골격 구축 | 빌드 정상 동작 및 프로젝트 베이스라인 확보 |
| **PHASE 2** | **기본 UI 및 화면 뼈대 구현**<br>- 시네마틱 레터박스 레이아웃<br>- 타이틀 및 작품 소개 화면<br>- 진행 헤더 및 슬레이트 인디케이터 | 타이틀 -> 인트로 -> 메인 뷰포트 전환 UX 검증 |
| **PHASE 3** | **비주얼 노벨 엔진 & 스포일러 게이트 구현**<br>- 노드 파서 (대사/내레이션/선택지/스포일러게이트/종료)<br>- 해변 살인 직전 / 법정 사형 선고 직전 스포일러 모달 및 조기 종료 분기<br>- 슬레이트 'CUT!' 화면 전환 연출 | `scene03.json`, `scene05.json` 스포일러 사전 차단 완벽 구동 |
| **PHASE 4** | **이미지 에셋 시스템 구축**<br>- 에셋 폴더 구조화 및 가상 플레이스홀더 배치<br>- `<ImageWithFallback />` 에러 핸들링<br>- 반응형 인물 앵커링 & 배경 핏팅 | 이미지 미존재 시에도 깨짐 없이 UI 유지 확인 |
| **PHASE 5** | **AI 배우 대화 서버리스 연동 및 Redis 사용량 제어**<br>- `/api/chat.js` 엔드포인트 구현 (최신 모델 연동, 턴수/토큰 제한)<br>- Upstash Redis 세션 카운트 및 턴 제한 강제<br>- 턴 수 제한 초과 시 교육적 안내 문구 및 입력 차단 | 안전한 챗봇 티키타카 & 장면당 5턴/세션 25턴 제한 검증 |
| **PHASE 6** | **독서 기록 및 데이터 내보내기 시스템**<br>- `readingQuestions.json` 연동 메모 폼 (조기종료/최종 구분)<br>- TXT / Canvas 이미지 내보내기 구현<br>- 조기 종료 시 사형 선고/결말 미노출 검증 | 조기 종료 시 결말 암시 없이 파일 다운로드 검증 |
| **PHASE 7** | **전체 5개 장면 콘텐츠 연동 및 전수 검증**<br>- Scene 01~05 JSON 완비<br>- `npm run validate:content` 전수 통과<br>- 모바일 가상 키보드 및 PC 반응형 테스트 | 5개 전 장면 플레이스루 및 CLI 무결성 통과 |
| **PHASE 8** | **GitHub 연동, Vercel 배포 및 가이드 작성**<br>- Vercel 배포 파이프라인 연결<br>- 환경변수(`GEMINI_API_KEY`, `GEMINI_MODEL_NAME`, Redis 설정) 등록<br>- 사용자용 `CONTENT_CUSTOMIZATION_GUIDE.md` 작성 | 실서버 웹 링크 배포 및 최종 완료 보고 |

---

## 8. 예상되는 기술적 문제와 해결 방안

1. **배포 환경에서 API 키 유출 위험**
   - *해결*: Vercel Serverless Function(`/api/chat.js`)을 백엔드 프록시로 두고, `process.env.GEMINI_API_KEY`로 서버 사이드에서만 통신.
2. **모바일 가상 키보드 UI 깨짐 및 스크롤 문제**
   - *해결*: CSS `dvh`(Dynamic Viewport Height) 단위를 사용하고, 채팅 입력 영역에 `visualViewport` 리사이즈 리스너 적용.
3. **사용자의 임의 이미지 교체 시 비율 왜곡 및 404 깨짐**
   - *해결*: CSS `object-fit: contain/cover` 조합과 `ImageWithFallback`을 적용해 이미지가 없더라도 시네마틱 플레이스홀더를 띄워 인터랙션 지속.
4. **HTML to Image 내보내기 시 한글 폰트 렌더링 누락**
   - *해결*: 표준 CSS 인라인 폰트 임베딩 기법과 고해상도(Scale 2x) Canvas 렌더러를 활용해 깔끔한 서체 보장.
5. **서버리스 콜드스타트로 인한 세션/턴 수 추적 유실**
   - *해결*: Upstash Redis 분산 세션 스토리지를 사용하여 서버리스 함수 인스턴스가 바뀌어도 세션별 턴 수와 레이트 리밋을 원자적(Atomic)으로 보존.
