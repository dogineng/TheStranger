/**
 * scripts/generatePlaceholderAssets.js
 * 기본 시네마틱 플레이스홀더 이미지 에셋 생성 스크립트
 * 
 * 외부 라이브러리 없이 Node.js 내장 zlib을 사용하여
 * 투명 알파 채널 PNG 및 배경 이미지를 생성합니다.
 */

import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

// CRC32 테이블 및 계산기
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    if (c & 1) c = 0xedb88320 ^ (c >>> 1);
    else c = c >>> 1;
  }
  crcTable[n] = c;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);

  const crcPayload = Buffer.concat([typeBuf, data]);
  const crcVal = crc32(crcPayload);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crcVal, 0);

  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

/**
 * 순수 Node.js로 RGBA 버퍼로부터 유효한 PNG 파일 버퍼 생성
 */
function encodePng(width, height, pixelGenerator) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  // IHDR: width(4), height(4), bitDepth(1=8), colorType(1=6: RGBA), comp(1=0), filter(1=0), interlace(1=0)
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // 8 bits per channel
  ihdrData[9] = 6; // RGBA
  ihdrData[10] = 0;
  ihdrData[11] = 0;
  ihdrData[12] = 0;
  const ihdrChunk = createChunk('IHDR', ihdrData);

  // Raw Scanlines: 각 행마다 필터 바이트(0) 1바이트 + width * 4 바이트
  const rowSize = 1 + width * 4;
  const rawData = Buffer.alloc(rowSize * height);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    rawData[rowOffset] = 0; // Filter: None
    for (let x = 0; x < width; x++) {
      const pixelOffset = rowOffset + 1 + x * 4;
      const [r, g, b, a] = pixelGenerator(x, y, width, height);
      rawData[pixelOffset] = r;
      rawData[pixelOffset + 1] = g;
      rawData[pixelOffset + 2] = b;
      rawData[pixelOffset + 3] = a;
    }
  }

  // Deflate 압축
  const compressedData = zlib.deflateSync(rawData);
  const idatChunk = createChunk('IDAT', compressedData);
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

// 배경 그라데이션 제너레이터
function makeBgGenerator(topColor, bottomColor) {
  return (x, y, w, h) => {
    const ratio = y / h;
    const r = Math.round(topColor[0] + (bottomColor[0] - topColor[0]) * ratio);
    const g = Math.round(topColor[1] + (bottomColor[1] - topColor[1]) * ratio);
    const b = Math.round(topColor[2] + (bottomColor[2] - topColor[2]) * ratio);
    return [r, g, b, 255];
  };
}

// 캐릭터 실루엣 제너레이터 (투명 배경에 모던한 인물 실루엣 렌더링)
function makeCharGenerator(accentColor) {
  return (x, y, w, h) => {
    const centerX = w / 2;
    const dx = x - centerX;

    // 머리 (원형)
    const headRadius = w * 0.18;
    const headCenterY = h * 0.28;
    const distHead = Math.hypot(dx, y - headCenterY);

    if (distHead < headRadius) {
      return [...accentColor, 245];
    }

    // 어깨/상체 (타원형/사다리꼴)
    if (y > headCenterY + headRadius * 0.8 && y < h * 0.95) {
      const bodyWidth = (w * 0.2) + ((y - headCenterY) / h) * (w * 0.45);
      if (Math.abs(dx) < bodyWidth) {
        return [...accentColor, 230];
      }
    }

    // 투명 배경
    return [0, 0, 0, 0];
  };
}

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function generateAssets() {
  console.log('🎨 기본 시네마틱 플레이스홀더 이미지 에셋 생성 중...');

  const bgDir = path.join(PUBLIC_DIR, 'images', 'backgrounds');
  const charDir = path.join(PUBLIC_DIR, 'images', 'characters');
  const uiDir = path.join(PUBLIC_DIR, 'images', 'ui');
  const transDir = path.join(PUBLIC_DIR, 'images', 'transitions');

  ensureDir(bgDir);
  ensureDir(charDir);
  ensureDir(uiDir);
  ensureDir(transDir);

  // 1. 배경 에셋 (1920x1080 축소 표준 비율 480x270 생성)
  const backgrounds = [
    { file: 'funeral.jpg', top: [20, 24, 33], bottom: [10, 12, 16] }, // 장례식: 짙은 슬레이트/차콜
    { file: 'beach.jpg', top: [180, 130, 60], bottom: [35, 30, 20] },   // 해변: 눈부신 햇살/황금빛 모래
    { file: 'courtroom.jpg', top: [40, 25, 20], bottom: [15, 12, 14] }  // 법정: 무거운 브라운/버건디
  ];

  for (const bg of backgrounds) {
    const pngBuf = encodePng(480, 270, makeBgGenerator(bg.top, bg.bottom));
    fs.writeFileSync(path.join(bgDir, bg.file), pngBuf);
    console.log(` ✔ [배경] ${bg.file} 생성 완료`);
  }

  // 2. 캐릭터 스프라이트 (투명 PNG, 300x500)
  const characters = [
    { file: 'director-neutral.png', color: [100, 116, 139] },  // 원장: 중후한 슬레이트 블루
    { file: 'actor-neutral.png', color: [229, 169, 60] },     // 뫼르소 (기본): 시네마 골드
    { file: 'actor-thinking.png', color: [217, 119, 6] },     // 뫼르소 (고뇌): 딥 앰버
    { file: 'actor-troubled.png', color: [225, 29, 72] },     // 뫼르소 (혼란): 크림슨
    { file: 'marie-curious.png', color: [56, 189, 248] },     // 마리: 밝은 스카이블루
    { file: 'prosecutor-angry.png', color: [220, 38, 38] },   // 검사: 날카로운 레드
    { file: 'lawyer-neutral.png', color: [71, 85, 105] },     // 변호인: 단정한 그레이
    { file: 'judge-strict.png', color: [126, 34, 206] }       // 재판장: 엄격한 퍼플
  ];

  for (const char of characters) {
    const pngBuf = encodePng(300, 500, makeCharGenerator(char.color));
    fs.writeFileSync(path.join(charDir, char.file), pngBuf);
    console.log(` ✔ [인물] ${char.file} 생성 완료`);
  }

  // 3. UI 및 트랜지션
  const placeholderBg = encodePng(480, 270, makeBgGenerator([25, 25, 30], [10, 10, 12]));
  fs.writeFileSync(path.join(uiDir, 'placeholder-bg.jpg'), placeholderBg);

  const placeholderChar = encodePng(300, 500, makeCharGenerator([148, 163, 184]));
  fs.writeFileSync(path.join(uiDir, 'placeholder-char.png'), placeholderChar);

  const clapperboardImg = encodePng(300, 300, (x, y, w, h) => {
    // 슬레이트 심볼
    if (x > w * 0.1 && x < w * 0.9 && y > h * 0.1 && y < h * 0.9) {
      if (y < h * 0.35) {
        return ((x + y) % 40 < 20) ? [240, 240, 240, 255] : [20, 20, 20, 255];
      }
      return [25, 30, 40, 250];
    }
    return [0, 0, 0, 0];
  });
  fs.writeFileSync(path.join(transDir, 'clapperboard.png'), clapperboardImg);
  console.log(' ✔ [UI/트랜지션] 플레이스홀더 및 슬레이트 에셋 생성 완료');

  console.log('\n✨ 모든 기본 이미지 에셋 생성이 성공적으로 완료되었습니다.\n');
}

generateAssets();
