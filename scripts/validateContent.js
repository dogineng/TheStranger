/**
 * scripts/validateContent.js
 * THE STRANGER: SCENE 1 — 콘텐츠 데이터 무결성 전수 검증 CLI 스크립트
 * 
 * 실행: npm run validate:content
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const DATA_DIR = path.join(ROOT_DIR, 'src', 'data');
const SCENES_DIR = path.join(DATA_DIR, 'scenes');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const READING_QUESTIONS_PATH = path.join(DATA_DIR, 'readingQuestions.json');
const ACTOR_PROMPT_PATH = path.join(DATA_DIR, 'actorPrompt.json');

let errors = [];
let warnings = [];
let stats = {
  scenesChecked: 0,
  nodesChecked: 0,
  imagesChecked: 0,
  checkpointsChecked: 0
};

function logError(file, message, details = null) {
  errors.push({ file, message, details });
}

function logWarning(file, message, details = null) {
  warnings.push({ file, message, details });
}

function readJsonSafely(filePath) {
  const relativePath = path.relative(ROOT_DIR, filePath);
  if (!fs.existsSync(filePath)) {
    logError(relativePath, '파일이 존재하지 않습니다.');
    return null;
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    logError(relativePath, `JSON 파싱 오류: ${err.message}`);
    return null;
  }
}

function validateImagePath(imgPath, sourceFile, nodeId = '') {
  if (!imgPath) return;
  stats.imagesChecked++;

  if (!imgPath.startsWith('/images/')) {
    logError(sourceFile, `이미지 경로 오류 [Node: ${nodeId}]: 반드시 '/images/'로 시작해야 합니다 (${imgPath})`);
    return;
  }

  // Path traversal 방지
  if (imgPath.includes('..')) {
    logError(sourceFile, `보안 경고 [Node: ${nodeId}]: 상위 디렉토리 탐색 ('..') 금지 (${imgPath})`);
    return;
  }

  const physicalPath = path.join(PUBLIC_DIR, imgPath);
  if (!fs.existsSync(physicalPath)) {
    logWarning(sourceFile, `이미지 파일 미존재 [Node: ${nodeId}]: '${imgPath}' 실제 파일이 public에 없습니다. (플레이스홀더로 대체됨)`);
  }
}

function validateReadingQuestions(readingQuestions) {
  if (!readingQuestions) return;
  const fileName = 'src/data/readingQuestions.json';

  if (!readingQuestions.checkpoints || typeof readingQuestions.checkpoints !== 'object') {
    logError(fileName, '최상위 checkpoints 객체가 누락되었습니다.');
    return;
  }

  const requiredCheckpoints = ['final_complete'];
  for (const cpKey of requiredCheckpoints) {
    if (!readingQuestions.checkpoints[cpKey]) {
      logError(fileName, `필수 체크포인트 키 누락: '${cpKey}'`);
      continue;
    }
    stats.checkpointsChecked++;
    const cp = readingQuestions.checkpoints[cpKey];

    if (!cp.stageTitle || typeof cp.stageTitle !== 'string') {
      logError(fileName, `체크포인트 '${cpKey}': stageTitle이 누락되었거나 문자열이 아닙니다.`);
    }

    if (!Array.isArray(cp.questions)) {
      logError(fileName, `체크포인트 '${cpKey}': questions가 배열이 아닙니다.`);
      continue;
    }

    if (cp.questions.length > 3) {
      logError(fileName, `규칙 위반: 체크포인트 '${cpKey}'의 질문 수는 최대 3개 이하여야 합니다 (현재: ${cp.questions.length}개).`);
    }

    for (let i = 0; i < cp.questions.length; i++) {
      const q = cp.questions[i];
      if (!q.id || !q.text) {
        logError(fileName, `체크포인트 '${cpKey}' 질문 #${i + 1}: id 또는 text 필드 누락.`);
      }
    }
  }
}

function validateActorPrompt(actorPrompt) {
  if (!actorPrompt) return;
  const fileName = 'src/data/actorPrompt.json';

  if (!actorPrompt.systemPersona || !actorPrompt.systemPersona.role) {
    logError(fileName, 'systemPersona 또는 role 정의가 누락되었습니다.');
  }

  if (!actorPrompt.sceneQuestions || typeof actorPrompt.sceneQuestions !== 'object') {
    logError(fileName, 'sceneQuestions 객체가 누락되었습니다.');
    return;
  }

  const requiredScenes = ['scene01', 'scene02', 'scene03', 'scene04', 'scene05'];
  for (const sId of requiredScenes) {
    if (!actorPrompt.sceneQuestions[sId] || !actorPrompt.sceneQuestions[sId].openingMessage) {
      logError(fileName, `장면 '${sId}'의 openingMessage가 누락되었습니다.`);
    }
  }
}

function validateScene(sceneData, filePath) {
  const fileName = path.relative(ROOT_DIR, filePath);
  stats.scenesChecked++;

  if (!sceneData.sceneId || !sceneData.title || !Array.isArray(sceneData.nodes)) {
    logError(fileName, 'sceneId, title, nodes 필수 속성이 누락되었거나 올바르지 않습니다.');
    return;
  }

  if (sceneData.background) {
    validateImagePath(sceneData.background, fileName, 'scene_background');
  }

  const nodeMap = new Map();
  const nodeIds = new Set();

  // 1차: 노드 ID 중복 및 기본 속성 검사
  sceneData.nodes.forEach((node, idx) => {
    stats.nodesChecked++;
    if (!node.id) {
      logError(fileName, `노드 #${idx + 1}: id 속성이 없습니다.`);
      return;
    }
    if (nodeIds.has(node.id)) {
      logError(fileName, `중복된 노드 ID 발견: '${node.id}'`);
    }
    nodeIds.add(node.id);
    nodeMap.set(node.id, { node, index: idx });

    // 소품(prop) 이미지 경로 검사 (선택 필드)
    if (node.prop && node.prop.image) {
      validateImagePath(node.prop.image, fileName, node.id);
    }

    // 노드 타입별 필수 속성 검증
    switch (node.type) {
      case 'narration':
        if (typeof node.text !== 'string' || !node.text.trim()) {
          logError(fileName, `[Node: ${node.id}] narration text 누락`);
        }
        if (!node.next) {
          logError(fileName, `[Node: ${node.id}] narration next 누락`);
        }
        break;

      case 'dialogue':
        if (!node.speaker) {
          logError(fileName, `[Node: ${node.id}] dialogue speaker 누락`);
        }
        if (typeof node.text !== 'string' || !node.text.trim()) {
          logError(fileName, `[Node: ${node.id}] dialogue text 누락`);
        }
        if (node.character) {
          if (!['left', 'right', 'center'].includes(node.character.position)) {
            logError(fileName, `[Node: ${node.id}] character position은 'left' | 'right' | 'center' 중 하나여야 합니다.`);
          }
          if (node.character.image) {
            validateImagePath(node.character.image, fileName, node.id);
          }
        }
        if (!node.next) {
          logError(fileName, `[Node: ${node.id}] dialogue next 누락`);
        }
        break;

      case 'choice':
        if (!Array.isArray(node.choices) || node.choices.length < 2) {
          logError(fileName, `[Node: ${node.id}] choice 노드는 최소 2개 이상의 choices 배열이 필요합니다.`);
        } else {
          node.choices.forEach((c, cIdx) => {
            if (!c.text || !c.nextNodeId) {
              logError(fileName, `[Node: ${node.id}] choice #${cIdx + 1}의 text 또는 nextNodeId 누락`);
            }
          });
        }
        break;

      case 'scene_end':
        if (!['ai_chat', 'next_scene', 'finish'].includes(node.nextStep)) {
          logError(fileName, `[Node: ${node.id}] scene_end nextStep은 'ai_chat' | 'next_scene' | 'finish' 중 하나여야 합니다.`);
        }
        break;

      default:
        logError(fileName, `[Node: ${node.id}] 알 수 없는 노드 타입 '${node.type}'`);
    }
  });

  // 2차: 참조 무결성 검증 (Dangling reference 확인)
  sceneData.nodes.forEach((node) => {
    if (node.next && node.next !== 'node_end' && !nodeIds.has(node.next)) {
      logError(fileName, `[Node: ${node.id}] next 참조 '${node.next}' 노드가 존재하지 않습니다.`);
    }
    if (node.type === 'choice' && Array.isArray(node.choices)) {
      node.choices.forEach((c) => {
        if (c.nextNodeId && c.nextNodeId !== 'node_end' && !nodeIds.has(c.nextNodeId)) {
          logError(fileName, `[Node: ${node.id}] 선택지 nextNodeId '${c.nextNodeId}' 노드가 존재하지 않습니다.`);
        }
      });
    }
  });
}

function runValidation() {
  console.log('\n🎬 [THE STRANGER: SCENE 1] 콘텐츠 무결성 CLI 검증 시작...');

  const readingQuestions = readJsonSafely(READING_QUESTIONS_PATH);
  if (readingQuestions && readingQuestions.checkpoints) {
    validateReadingQuestions(readingQuestions);
  }

  const actorPrompt = readJsonSafely(ACTOR_PROMPT_PATH);
  if (actorPrompt) {
    validateActorPrompt(actorPrompt);
  }

  if (fs.existsSync(SCENES_DIR)) {
    const sceneFiles = fs.readdirSync(SCENES_DIR).filter(f => f.endsWith('.json'));
    sceneFiles.sort().forEach((file) => {
      const filePath = path.join(SCENES_DIR, file);
      const sceneData = readJsonSafely(filePath);
      if (sceneData) {
        validateScene(sceneData, filePath);
      }
    });
  }

  console.log('\n📊 검증 통계:');
  console.log(` - 장면 파일: ${stats.scenesChecked}개`);
  console.log(` - 대사/내레이션/선택지 노드: ${stats.nodesChecked}개`);
  console.log(` - 이미지 에셋 참조: ${stats.imagesChecked}개`);
  console.log(` - 독서 질문 체크포인트: ${stats.checkpointsChecked}개`);

  if (warnings.length > 0) {
    console.log(`\n⚠️  경고 (${warnings.length}건):`);
    warnings.forEach((w) => {
      console.log(`  - [${w.file}] ${w.message}`);
    });
  }

  if (errors.length > 0) {
    console.log(`\n❌ 치명적 오류 발견 (${errors.length}건):`);
    errors.forEach((e) => {
      console.log(`  ✖ [${e.file}] ${e.message}`);
    });
    console.log('\n🚨 무결성 검증 실패. 위 오류를 수정한 후 다시 빌드하십시오.\n');
    process.exit(1);
  } else {
    console.log('\n✅ [Validation Passed] 모든 데이터 스키마 및 규칙이 정상입니다.\n');
  }
}

runValidation();
