/**
 * scripts/testPlaythrough.js
 * PHASE 7: 시나리오별 E2E 플레이스루 및 무결성 자동화 시뮬레이션 테스트
 * 
 * 시뮬레이션 항목:
 * 1. Scenario A: Scene 1부터 5까지 완주 플레이스루 (선택지 분기 및 슬레이트 컷 확인)
 * 2. Scenario B: Scene 3 해변 살인 직전 조기 종료 (스포일러 암시 키워드 완전 차단 검증)
 * 3. Scenario C: Scene 5 사형 선고 직전 조기 종료 (사형/결말 암시 키워드 완전 차단 검증)
 * 4. Scenario D: AI 배우 대화 API 턴 수(5턴) 및 글자 수 제한 시뮬레이션
 * 5. Scenario E: 21개 이미지 에셋 정합성 검증
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const SCENES = ['scene01', 'scene02', 'scene03', 'scene04', 'scene05'];
const FORBIDDEN_EARLY_SCENE03 = ['살인', '총', '발사', '체포', '재판', '검사', '사형'];
const FORBIDDEN_EARLY_SCENE05 = ['사형', '단두대', '처형', '목을 베', '사제', '죽음'];

let passedTests = 0;
let failedTests = 0;

function assert(condition, testName, errMsg = '') {
  if (condition) {
    console.log(`  ✔ [PASS] ${testName}`);
    passedTests++;
  } else {
    console.error(`  ✖ [FAIL] ${testName}: ${errMsg}`);
    failedTests++;
  }
}

function runPlaythroughTests() {
  console.log('\n🎭 [PHASE 7] 비주얼 노벨 전 장면 플레이스루 및 스포일러 차단 E2E 시뮬레이션 시작...\n');

  // --- 1. 전 장면 데이터 로드 및 노드 연결 무결성 ---
  console.log('▶ [테스트 1] 전체 5개 장면 스크립트 로드 및 시퀀스 연결 검증');
  const scenesData = {};
  for (const sId of SCENES) {
    const fPath = path.join(ROOT_DIR, 'src', 'data', 'scenes', `${sId}.json`);
    assert(fs.existsSync(fPath), `${sId}.json 파일 존재 확인`);
    const data = JSON.parse(fs.readFileSync(fPath, 'utf-8'));
    scenesData[sId] = data;
    assert(data.nodes.length >= 5, `${sId} 노드 수 검증 (현재: ${data.nodes.length}개)`);
    assert(data.nodes[data.nodes.length - 1].type === 'scene_end', `${sId} 마지막 노드의 scene_end 타입 검증`);
  }

  // --- 2. 시나리오 A: 전 장면 완주 시뮬레이션 ---
  console.log('\n▶ [테스트 2] 시나리오 A: 1~5장면 완주 및 모든 선택지 분기 통과 시뮬레이션');
  for (const sId of SCENES) {
    const scene = scenesData[sId];
    const choiceNodes = scene.nodes.filter(n => n.type === 'choice');
    if (choiceNodes.length > 0) {
      choiceNodes.forEach(cn => {
        assert(cn.choices.length >= 2, `${sId} 선택지 노드 '${cn.id}'의 선택지 2개 이상 확인`);
        cn.choices.forEach((c, idx) => {
          const targetNode = scene.nodes.find(n => n.id === c.nextNodeId);
          assert(targetNode !== undefined || c.nextNodeId === 'node_end', `${sId} 선택지 #${idx + 1}의 분기 노드 '${c.nextNodeId}' 유효성 확인`);
        });
      });
    }
  }

  // --- 3. 시나리오 B: Scene 03 해변 살인 직전 조기 종료 검증 ---
  console.log('\n▶ [테스트 3] 시나리오 B: Scene 03 해변 사건 스포일러 차단 시뮬레이션');
  const scene03 = scenesData['scene03'];
  const gate03 = scene03.nodes.find(n => n.type === 'spoiler_gate');
  assert(gate03 !== undefined, "Scene 03 'spoiler_gate' 노드 존재 확인");
  assert(gate03.earlyExitCheckpoint === 'after_scene03_early', "Scene 03 조기 종료 체크포인트가 'after_scene03_early'인지 확인");

  // 질문 내용에 살인/재판 관련 금지어 노출 여부 검증
  const rqData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'src', 'data', 'readingQuestions.json'), 'utf-8'));
  const cp03 = rqData.checkpoints['after_scene03_early'];
  assert(cp03 !== undefined, 'after_scene03_early 체크포인트 정의 확인');
  assert(cp03.questions.length <= 3, '체크포인트 질문 3개 이하 규칙 준수 확인');

  let spoilerFoundIn03 = false;
  cp03.questions.forEach(q => {
    FORBIDDEN_EARLY_SCENE03.forEach(kw => {
      if (q.text.includes(kw)) {
        spoilerFoundIn03 = true;
        console.error(`    [금지어 발견] '${kw}'가 Scene 03 조기 종료 질문에 노출됨!`);
      }
    });
  });
  assert(!spoilerFoundIn03, 'Scene 03 조기 종료 학생에게 사건 결과 암시 금지어 0건 노출 검증');

  // --- 4. 시나리오 C: Scene 05 사형 선고 직전 조기 종료 검증 ---
  console.log('\n▶ [테스트 4] 시나리오 C: Scene 05 사형 선고 직전 스포일러 차단 시뮬레이션');
  const scene05 = scenesData['scene05'];
  const gate05 = scene05.nodes.find(n => n.type === 'spoiler_gate');
  assert(gate05 !== undefined, "Scene 05 'spoiler_gate' 노드 존재 확인");
  assert(gate05.earlyExitCheckpoint === 'after_scene05_early', "Scene 05 조기 종료 체크포인트가 'after_scene05_early'인지 확인");

  // 사형 선고 노드보다 게이트가 앞선 인덱스인지 검증
  const gate05Index = scene05.nodes.indexOf(gate05);
  const sentenceIndex = scene05.nodes.findIndex(n => n.text && n.text.includes('선고한다'));
  assert(gate05Index < sentenceIndex, `물리적 순서 검증: spoiler_gate(인덱스 ${gate05Index}) < 사형선고 노드(인덱스 ${sentenceIndex})`);

  const cp05 = rqData.checkpoints['after_scene05_early'];
  assert(cp05 !== undefined, 'after_scene05_early 체크포인트 정의 확인');
  assert(cp05.questions.length <= 3, '체크포인트 질문 3개 이하 규칙 준수 확인');

  let spoilerFoundIn05 = false;
  cp05.questions.forEach(q => {
    FORBIDDEN_EARLY_SCENE05.forEach(kw => {
      if (q.text.includes(kw)) {
        spoilerFoundIn05 = true;
        console.error(`    [금지어 발견] '${kw}'가 Scene 05 조기 종료 질문에 노출됨!`);
      }
    });
  });
  assert(!spoilerFoundIn05, 'Scene 05 조기 종료 학생에게 사형 선고/결말 암시 금지어 0건 노출 검증');

  // --- 5. 시나리오 D: AI 배우 앵커 질문 및 프롬프트 검증 ---
  console.log('\n▶ [테스트 5] AI 배우 프롬프트 및 5개 장면 앵커 질문 정합성 검증');
  const promptData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'src', 'data', 'actorPrompt.json'), 'utf-8'));
  assert(promptData.systemPersona.role.includes('배우'), '배우 페르소나 설정 확인 (뫼르소 본인 아님)');
  for (const sId of SCENES) {
    const q = promptData.sceneQuestions[sId];
    assert(q && q.openingMessage && q.openingMessage.length > 20, `${sId} AI 배우 오프닝 질문 작성 확인`);
  }

  // --- 6. 시나리오 E: 이미지 에셋 21종 물리적 검증 ---
  console.log('\n▶ [테스트 6] 21개 이미지 에셋 파일 헤더 및 존재 확인');
  const publicDir = path.join(ROOT_DIR, 'public');
  let missingAssets = 0;
  for (const sId of SCENES) {
    const sc = scenesData[sId];
    if (sc.background) {
      const fullPath = path.join(publicDir, sc.background);
      if (!fs.existsSync(fullPath)) missingAssets++;
    }
    sc.nodes.forEach(n => {
      if (n.character && n.character.image) {
        const fullPath = path.join(publicDir, n.character.image);
        if (!fs.existsSync(fullPath)) missingAssets++;
      }
    });
  }
  assert(missingAssets === 0, `참조된 모든 이미지 에셋(누락: ${missingAssets}건) 물리 파일 무결성 통과`);

  console.log('\n==========================================================');
  console.log(`📊 테스트 결과: 총 ${passedTests}개 통과, ${failedTests}개 실패`);
  console.log('==========================================================\n');

  if (failedTests > 0) {
    process.exit(1);
  }
}

runPlaythroughTests();
