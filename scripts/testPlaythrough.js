/**
 * scripts/testPlaythrough.js
 * PHASE 7: 시나리오별 E2E 플레이스루 및 무결성 자동화 시뮬레이션 테스트
 * 
 * 시뮬레이션 항목:
 * 1. Scenario A: Scene 1부터 5까지 완주 플레이스루 (선택지 분기 및 슬레이트 컷 확인)
 * 2. Scenario B: AI 배우 대화 프롬프트 및 장면별 오프닝 질문 검증
 * 3. Scenario C: 이미지 에셋 정합성 검증
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const SCENES = ['scene01', 'scene02', 'scene03', 'scene04', 'scene05'];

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
  console.log('\n🎭 [PHASE 7] 비주얼 노벨 전 장면 플레이스루 E2E 시뮬레이션 시작...\n');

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

  // --- 3. 시나리오 B: AI 배우 앵커 질문 및 프롬프트 검증 ---
  console.log('\n▶ [테스트 3] AI 배우 프롬프트 및 5개 장면 앵커 질문 정합성 검증');
  const promptData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'src', 'data', 'actorPrompt.json'), 'utf-8'));
  assert(promptData.systemPersona.role.includes('배우'), '배우 페르소나 설정 확인 (뫼르소 본인 아님)');
  for (const sId of SCENES) {
    const q = promptData.sceneQuestions[sId];
    assert(q && q.openingMessage && q.openingMessage.length > 20, `${sId} AI 배우 오프닝 질문 작성 확인`);
  }

  // --- 4. 시나리오 C: 이미지 에셋 물리적 검증 ---
  console.log('\n▶ [테스트 4] 참조된 이미지 에셋 파일 존재 확인');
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
