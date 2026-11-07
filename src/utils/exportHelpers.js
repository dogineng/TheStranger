/**
 * src/utils/exportHelpers.js
 * 독서 기록 TXT 파일 및 순수 HTML5 캔버스 이미지 카드(PNG) 내보내기 유틸리티
 */

/**
 * 텍스트 파일 (.txt) 생성 및 다운로드
 */
export function exportToTxt({
  stageTitle = '독서 감상 기록',
  checkpointKey = '',
  questions = [],
  answers = {},
  freeNotes = '',
  previousSummaries = []
}) {
  const dateStr = new Date().toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short'
  });

  let content = '==========================================================\n';
  content += '        THE STRANGER: SCENE 1 — 독서 감상 기록지\n';
  content += '         알베르 카뮈 『이방인』 인터랙티브 문학 비주얼 노벨\n';
  content += '==========================================================\n\n';
  content += `작성 일자: ${dateStr}\n`;
  content += `기록 단계: ${stageTitle}\n`;
  content += '----------------------------------------------------------\n\n';

  // 1. 선택형 성찰 질문 및 답변
  if (questions.length > 0) {
    content += '[1. 인물과 장면에 대한 질문과 나의 해석]\n\n';
    questions.forEach((q, idx) => {
      const ans = answers[q.id]?.trim() || '(답변을 작성하지 않았습니다)';
      content += `Q${idx + 1}. ${q.text}\n`;
      content += `A${idx + 1}. ${ans}\n\n`;
    });
  }

  // 2. 자유 메모
  content += '[2. 나의 자유 감상 및 메모]\n\n';
  content += freeNotes.trim() ? `${freeNotes.trim()}\n\n` : '(작성된 자유 메모가 없습니다)\n\n';

  // 3. 배우와의 대화 핵심 요약 (완주 시)
  if (previousSummaries.length > 0) {
    content += '----------------------------------------------------------\n';
    content += '[참고: 촬영 현장에서 AI 배우와 나눈 나의 핵심 해석 요약]\n\n';
    previousSummaries.forEach((s) => {
      content += `• ${s}\n`;
    });
    content += '\n';
  }

  content += '==========================================================\n';
  content += '※ 본 기록은 학생 본인이 직접 저장한 파일입니다.\n';
  content += '==========================================================\n';

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `이방인_독서기록_${checkpointKey || '기록'}_${Date.now()}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * 긴 텍스트를 캔버스 너비에 맞추어 자동 줄바꿈 배열로 반환
 */
function wrapCanvasText(ctx, text, maxWidth) {
  const words = text.split('');
  const lines = [];
  let currentLine = '';

  for (let i = 0; i < words.length; i++) {
    const testLine = currentLine + words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      lines.push(currentLine);
      currentLine = words[i];
    } else {
      currentLine = testLine;
    }
  }
  lines.push(currentLine);
  return lines;
}

/**
 * 고해상도(1200x1600) 캔버스 기반 문학 카드 이미지(.png) 생성 및 다운로드
 * 외부 폰트/라이브러리 번들 없이 브라우저 내장 2D Canvas로 100% 안정 렌더링
 */
export async function exportToImageCard({
  stageTitle = '독서 감상 기록',
  checkpointKey = '',
  questions = [],
  answers = {},
  freeNotes = ''
}) {
  const width = 1200;
  // 내용 길이에 맞춰 높이를 먼저 계산 (잘림 방지)
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  const contentWidthM = width - 200;
  let estimatedHeight = 420; // 헤더 + 여백
  questions.forEach((q) => {
    mctx.font = 'bold 24px -apple-system, BlinkMacSystemFont, "Pretendard", sans-serif';
    const qLines = wrapCanvasText(mctx, q.text, contentWidthM - 60);
    mctx.font = '20px "Nanum Myeongjo", Batang, serif';
    const ansText = answers[q.id]?.trim() || '(답변을 작성하지 않았습니다)';
    const aLines = wrapCanvasText(mctx, `"${ansText}"`, contentWidthM - 40);
    estimatedHeight += qLines.length * 34 + 15 + aLines.length * 30 + 30 + 40;
  });
  mctx.font = '19px -apple-system, BlinkMacSystemFont, "Pretendard", sans-serif';
  const noteLinesM = wrapCanvasText(mctx, freeNotes.trim() || '(남겨진 자유 메모가 없습니다)', contentWidthM - 40);
  estimatedHeight += 35 + noteLinesM.length * 28 + 30 + 220; // 메모 박스 + 푸터 여백
  const height = Math.max(1600, Math.ceil(estimatedHeight));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // 1. 배경 그라데이션 및 비네트
  const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
  bgGradient.addColorStop(0, '#0a0c10');
  bgGradient.addColorStop(0.5, '#11151c');
  bgGradient.addColorStop(1, '#0a0c10');
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);

  // 2. 외곽 시네마틱 프레임 테두리
  ctx.strokeStyle = '#212936';
  ctx.lineWidth = 3;
  ctx.strokeRect(30, 30, width - 60, height - 60);

  ctx.strokeStyle = '#e5a93c';
  ctx.lineWidth = 1;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  // 3. 상단 헤더
  ctx.fillStyle = '#e5a93c';
  ctx.font = 'bold 20px -apple-system, BlinkMacSystemFont, "Pretendard", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CINEMATIC LITERATURE READING LOG', width / 2, 90);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px "Nanum Myeongjo", Batang, serif';
  ctx.fillText('THE STRANGER: SCENE 1', width / 2, 150);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '22px -apple-system, BlinkMacSystemFont, "Pretendard", sans-serif';
  ctx.fillText(`알베르 카뮈 『이방인』 • ${stageTitle}`, width / 2, 195);

  const dateStr = new Date().toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  ctx.fillStyle = '#64748b';
  ctx.font = '18px monospace';
  ctx.fillText(dateStr, width / 2, 230);

  // 구분선
  ctx.strokeStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(80, 260);
  ctx.lineTo(width - 80, 260);
  ctx.stroke();

  // 4. 질문 및 학생 답변 렌더링
  let currentY = 320;
  const contentWidth = width - 200;

  ctx.textAlign = 'left';

  questions.forEach((q, idx) => {
    // Q 배지 및 질문
    ctx.fillStyle = '#e5a93c';
    ctx.font = 'bold 24px -apple-system, BlinkMacSystemFont, "Pretendard", sans-serif';
    ctx.fillText(`Q${idx + 1}.`, 100, currentY);

    ctx.fillStyle = '#f1f5f9';
    ctx.font = 'bold 24px -apple-system, BlinkMacSystemFont, "Pretendard", sans-serif';
    const qLines = wrapCanvasText(ctx, q.text, contentWidth - 60);
    qLines.forEach((line, lIdx) => {
      ctx.fillText(line, 150, currentY + lIdx * 34);
    });
    currentY += qLines.length * 34 + 15;

    // 답변 박스 배경
    const ansText = answers[q.id]?.trim() || '(답변을 작성하지 않았습니다)';
    ctx.font = '20px "Nanum Myeongjo", Batang, serif';
    const aLines = wrapCanvasText(ctx, `"${ansText}"`, contentWidth - 40);
    const boxHeight = aLines.length * 30 + 30;

    ctx.fillStyle = '#171d26';
    ctx.fillRect(100, currentY, contentWidth, boxHeight);
    ctx.strokeStyle = '#273344';
    ctx.lineWidth = 1;
    ctx.strokeRect(100, currentY, contentWidth, boxHeight);

    // 답변 텍스트
    ctx.fillStyle = answers[q.id]?.trim() ? '#cbd5e1' : '#64748b';
    aLines.forEach((line, lIdx) => {
      ctx.fillText(line, 120, currentY + 30 + lIdx * 30);
    });

    currentY += boxHeight + 40;
  });

  // 5. 자유 메모 렌더링 (줄 수 제한 없이 전체 출력)
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 22px -apple-system, BlinkMacSystemFont, "Pretendard", sans-serif';
  ctx.fillText('나의 자유 감상 메모', 100, currentY);
  currentY += 35;

  const notesText = freeNotes.trim() || '(남겨진 자유 메모가 없습니다)';
  ctx.font = '19px -apple-system, BlinkMacSystemFont, "Pretendard", sans-serif';
  const noteLines = wrapCanvasText(ctx, notesText, contentWidth - 40);
  const noteBoxHeight = noteLines.length * 28 + 30;

  ctx.fillStyle = '#171d26';
  ctx.fillRect(100, currentY, contentWidth, noteBoxHeight);
  ctx.strokeStyle = '#273344';
  ctx.strokeRect(100, currentY, contentWidth, noteBoxHeight);

  ctx.fillStyle = freeNotes.trim() ? '#e2e8f0' : '#64748b';
  noteLines.forEach((line, lIdx) => {
    ctx.fillText(line, 120, currentY + 28 + lIdx * 28);
  });

  // 6. 하단 푸터
  ctx.textAlign = 'center';
  ctx.fillStyle = '#64748b';
  ctx.font = '16px monospace';
  ctx.fillText('© 2026 THE STRANGER: SCENE 1 • INTERACTIVE NOVEL READING CARD', width / 2, height - 60);

  // 다운로드 트리거
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve(false);
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `이방인_독서감상카드_${checkpointKey || '카드'}_${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      resolve(true);
    }, 'image/png');
  });
}
