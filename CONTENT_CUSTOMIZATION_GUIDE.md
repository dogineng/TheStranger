# 콘텐츠 및 이미지 커스터마이징 가이드

이 문서는 대본, 대사, 이미지, AI 배우 설정을 직접 바꾸려는 운영자를 위한 안내입니다. 코드를 몰라도 따라 할 수 있도록 작성했습니다.

---

## 1. 먼저 알아 둘 것

- 장면 데이터는 `src/data/scenes/` 폴더의 `scene01.json`~`scene05.json` 다섯 파일입니다.
- 이미지는 `public/images/` 폴더에 있습니다.
- 수정 후에는 반드시 검증을 실행하세요. 오류가 있으면 어느 파일 어느 노드인지 알려 줍니다.

```bash
npm run validate:content
```

- `❌`로 시작하는 줄은 **오류**입니다. 수정하기 전에는 실행되지 않습니다.
- `⚠️`로 시작하는 줄은 **경고**입니다. 이미지가 없을 때 플레이스홀더로 대체된다는 뜻이며, 실행은 됩니다.
- 수정 후 `npm run test:playthrough`로 전체 장면 흐름을 확인할 수 있습니다.

---

## 2. 장면 JSON 구조

장면 파일 하나는 다음 구조입니다.

```json
{
  "sceneId": "scene02",
  "title": "마리와의 만남",
  "synopsis": "장면 요약 한 줄",
  "background": "/images/backgrounds/marie-road.png",
  "nodes": [ ... ]
}
```

| 필드 | 설명 |
| :--- | :--- |
| `sceneId` | 장면 번호. 파일 이름과 맞춰 둡니다. |
| `title` | 화면에 보이는 장면 제목 |
| `synopsis` | 장면 요약 |
| `background` | 배경 이미지 경로 (`/images/backgrounds/...`) |
| `nodes` | 장면의 순서대로 나오는 대사, 내레이션, 선택지 목록 |

---

## 3. 노드 종류

노드마다 `id`(고유 이름)와 `type`이 있습니다. `type`에 따라 필요한 항목이 다릅니다.

### 3-1. 내레이션 (`narration`)
화면 하단에 설명 문장을 보여 줍니다. 캐릭터 이미지는 없어도 됩니다.

```json
{
  "id": "node_02",
  "type": "narration",
  "speaker": "",
  "text": "두 사람은 바다에서 함께 수영을 한다.",
  "character": null,
  "next": "node_03"
}
```

### 3-2. 대사 (`dialogue`)
누군가 말하는 장면입니다. `speaker`에 말하는 사람 이름을 씁니다.

```json
{
  "id": "node_03",
  "type": "dialogue",
  "speaker": "마리",
  "text": "오늘 검은 넥타이를 하고 있네. 무슨 일이 있었어?",
  "character": {
    "id": "marie",
    "image": "/images/characters/marie.png",
    "position": "left"
  },
  "next": "node_04"
}
```

- `character.position`은 `left`, `center`, `right` 중 하나여야 합니다.
- `character`를 `null`로 두면 인물 이미지 없이 대사만 나옵니다.

### 3-3. 선택지 (`choice`)
플레이어가 고르는 지점입니다. 선택지는 최소 2개여야 합니다.

```json
{
  "id": "node_08",
  "type": "choice",
  "speaker": "관찰자 (학생)",
  "text": "마리가 뫼르소의 어머니 소식에 놀라는 순간을 보며...",
  "choices": [
    { "text": "잠시 말을 잇지 못하는 마리의 반응에 주목한다.", "nextNodeId": "node_09_a" },
    { "text": "곧바로 다른 이야기로 넘어가는 두 사람의 태도에 주목한다.", "nextNodeId": "node_09_b" }
  ]
}
```

- 각 선택지의 `nextNodeId`는 장면 안에 실제로 있는 노드 `id`여야 합니다.
- 선택지를 추가하거나 이름을 바꾸면 `nextNodeId`도 함께 맞춰야 합니다.

### 3-4. 장면 종료 (`scene_end`)
장면의 마지막 노드입니다. 항상 이 노드로 끝내 주세요.

```json
{
  "id": "node_end",
  "type": "scene_end",
  "transition": "clapperboard",
  "nextStep": "ai_chat"
}
```

- `nextStep`은 `ai_chat`(AI 배우와 대화), `next_scene`(다음 장면), `finish`(마무리) 중 하나입니다.

---

## 4. 노드 연결 (`next`)

- 각 노드의 `next`는 다음에 실행할 노드의 `id`입니다.
- 노드를 중간에 끼워 넣으려면, 앞 노드의 `next`를 새 노드 `id`로 바꾸고 새 노드의 `next`를 원래 다음 노드로 연결합니다.
- `next`에 없는 `id`를 적으면 검증에서 `참조 ... 노드가 존재하지 않습니다` 오류가 납니다.
- `node_end`는 특별한 값으로 허용됩니다.

**예시: `node_06` 뒤에 새 노드 `node_06_new` 넣기**

1. `node_06`의 `next`를 `"node_06_new"`로 바꿉니다.
2. `node_06_new`를 추가하고 `next`를 `"node_07"`로 씁니다.

---

## 5. 이미지 교체

### 5-1. 폴더 위치
- 배경: `public/images/backgrounds/`
- 인물: `public/images/characters/`

### 5-2. 규격
- **배경**: 가로형 16:9 권장 (예: 1920×1080).
- **인물**: 배경이 투명한 PNG 권장. 높이가 화면 높이에 맞춰 줄어듭니다.

### 5-3. 교체 방법
1. 같은 이름의 새 파일을 같은 폴더에 덮어씁니다. JSON은 수정하지 않아도 됩니다.
2. 이름을 바꾸고 싶다면 새 파일을 넣고, 해당 JSON의 `image` 또는 `background` 경로를 바꿉니다.
3. 경로는 반드시 `/images/`로 시작해야 합니다. `..`은 쓸 수 없습니다.

### 5-4. 현재 사용 중인 인물 이미지

| 파일 | 사용 장면 / 인물 |
| :--- | :--- |
| `actor-meursault.png` | 뫼르소 역 배우(장면 1~4 뫼르소 대사) |
| `meursault-prisoner.png` | 사형수 뫼르소(장면 5) |
| `marie.png` | 마리 |
| `judge.png` | 판사 |
| `prosecutor.png` | 검사 |
| `lawyer.png` | 변호인 |
| `director.png` | 원장 |
| `staff.png` | 직원 |
| `priest.png` | 사제 |
| `arab-man.png` | 아랍인(장면 3) |
| `actor-minu.png` | AI 배우 대화 화면의 뫼르소 역 배우 이미지 (파일명에 `minu`가 남아 있지만 화면에는 "뫼르소 역 배우"로 표시됩니다) |

- 이름 뒤에 `-neutral`, `-angry` 같은 표정이 붙은 파일은 이전 버전에서 쓰던 파일입니다. 지금은 사용하지 않습니다.

---

## 6. AI 배우 설정 (`src/data/actorPrompt.json`)

AI 배우의 말투와 질문 방향을 정합니다.

| 항목 | 설명 |
| :--- | :--- |
| `systemPersona` | 배우의 이름, 역할, 말투, 핵심 규칙 |
| `sceneQuestions.sceneXX.openingMessage` | 장면 시작 시 배우가 먼저 건네는 말 |
| `sceneQuestions.sceneXX.sceneTitle` | 장면 제목 |
| `sceneQuestions.sceneXX.literaryTheme` | 이 장면의 주제 |
| `sceneQuestions.sceneXX.actingDilemma` | 배우가 느끼는 연기 고민 |
| `sceneQuestions.sceneXX.probingAngles` | 질문의 참고 관점. 그대로 옮기지 않도록 설정되어 있습니다 |

- `openingMessage`가 없는 장면은 검증에서 오류가 납니다.
- 답변은 3~4문장을 목표로 합니다. 5문장 이상은 쓰지 않도록 시스템 프롬프트에 지시되어 있습니다. 엄격한 글자 수 제한은 없습니다.
- 배우가 원작에 없는 내용을 지어내지 않도록 시스템 프롬프트에 규칙이 들어 있습니다. 규칙을 바꾸면 응답 품질이 달라질 수 있으니 주의하세요.

---

## 7. 독서 기록 질문 (`src/data/readingQuestions.json`)

감상 기록 화면의 질문입니다.

- 체크포인트는 `final_complete` 하나가 필수입니다.
- 질문은 **최대 3개**입니다. 4개 이상이면 검증에서 오류가 납니다.
- 각 질문은 `id`와 `text`가 있어야 합니다.

---

## 8. 자주 하는 실수와 해결

| 증상 | 원인 | 해결 |
| :--- | :--- | :--- |
| `next 참조 '...' 노드가 존재하지 않습니다` | 노드 `id` 오타 또는 삭제된 노드를 가리킴 | `next` 값과 노드 `id`를 맞춤 |
| `character position은 ...` | `position`에 `left/center/right` 외 값 | 셋 중 하나로 수정 |
| `choice 노드는 최소 2개 이상의 choices` | 선택지가 1개 이하 | 선택지 2개 이상 추가 |
| `이미지 경로 오류 ... '/images/'로 시작` | 경로 앞에 `/images/`가 없음 | 경로를 `/images/...`로 수정 |
| `이미지 파일 미존재` (경고) | `public` 폴더에 파일 없음 | 파일을 넣거나 경로를 맞춤 |
| `JSON 파싱 오류` | 쉼표, 따옴표, 중괄호 누락 | 마지막 쉼표 제거, 따옴표 짝 확인 |
| `질문 수는 최대 3개` | 독서 질문이 4개 이상 | 3개 이하로 줄임 |

---

## 9. 수정 후 확인 순서

1. `npm run validate:content`로 오류가 없는지 확인
2. `npm run test:playthrough`로 전체 흐름 확인
3. `npm run build`로 배포 빌드가 되는지 확인
4. `npm run dev` 실행 후 브라우저(`http://localhost:3000`)에서 직접 확인

AI 배우 응답은 Gemini API 키와 사용 한도에 따라 달라집니다. 키가 없으면 개발용 모의 응답이 나옵니다.
