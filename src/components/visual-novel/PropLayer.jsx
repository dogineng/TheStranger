import React from 'react';

// 노드의 `prop` 필드(선택 사항)가 있을 때 화면 중앙에 소품 이미지를 표시합니다.
// 예: "prop": { "image": "/images/props/gun.png", "alt": "권총" }
export default function PropLayer({ prop }) {
  if (!prop || !prop.image) return null;

  return (
    <div className="absolute inset-0 z-[5] flex items-center justify-center pointer-events-none">
      <img
        src={prop.image}
        alt={prop.alt || '소품'}
        className="w-[71%] max-w-[544px] sm:w-[42%] sm:max-w-[320px] h-auto object-contain drop-shadow-2xl animate-fade-in"
        onError={(e) => {
          console.warn(`[Prop Load Warning] 소품 이미지 로드 실패: ${prop.image}`);
          e.currentTarget.style.display = 'none';
        }}
      />
    </div>
  );
}
