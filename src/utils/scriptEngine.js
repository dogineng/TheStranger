/**
 * src/utils/scriptEngine.js
 * 비주얼 노벨 정적 JSON 스크립트 탐색 엔진
 */

/**
 * 장면 데이터에서 첫 번째 유효 노드를 반환합니다.
 */
export function getInitialNode(sceneData) {
  if (!sceneData || !Array.isArray(sceneData.nodes) || sceneData.nodes.length === 0) {
    return null;
  }
  return sceneData.nodes[0];
}

/**
 * 노드 ID로 특정 노드를 조회합니다.
 */
export function findNodeById(sceneData, nodeId) {
  if (!sceneData || !Array.isArray(sceneData.nodes) || !nodeId) {
    return null;
  }
  return sceneData.nodes.find(n => n.id === nodeId) || null;
}

/**
 * 일반 노드(대사, 내레이션)의 다음 노드 ID를 반환합니다.
 */
export function getNextNodeId(node) {
  if (!node) return null;
  return node.next || null;
}

/**
 * 선택지 노드에서 특정 선택에 따른 다음 노드 ID를 반환합니다.
 */
export function getChoiceNextNodeId(node, choiceIndex) {
  if (!node || node.type !== 'choice' || !Array.isArray(node.choices)) {
    return null;
  }
  const choice = node.choices[choiceIndex];
  return choice ? choice.nextNodeId : null;
}

/**
 * 현재 노드가 장면 종료 노드인지 확인합니다.
 */
export function isSceneEndNode(node) {
  return node && node.type === 'scene_end';
}

/**
 * 현재 노드가 스포일러 게이트 노드인지 확인합니다.
 */
export function isSpoilerGateNode(node) {
  return node && node.type === 'spoiler_gate';
}
