import React from 'react';
import ImageWithFallback from '../common/ImageWithFallback.jsx';

export default function CharacterLayer({ character, speaker }) {
  if (!character || !character.image) return null;

  // 모바일(sm 미만): 위치와 관계없이 화면 가운데에 크게 표시
  // 데스크톱(sm 이상): 기존 좌/가운데/우 배치 유지
  const positionClasses = {
    left: 'left-1/2 -translate-x-1/2 sm:translate-x-0 sm:left-16 bottom-0 items-center sm:items-start',
    center: 'left-1/2 -translate-x-1/2 bottom-0 items-center',
    right: 'left-1/2 -translate-x-1/2 sm:translate-x-0 sm:left-auto sm:right-16 bottom-0 items-center sm:items-end'
  };

  const currentPosClass = positionClasses[character.position] || positionClasses.center;
  const isSpeaking = speaker && speaker.includes(character.id || '');

  return (
    <div
      className={`absolute ${currentPosClass} z-10 pointer-events-none transition-all duration-300 ease-out flex flex-col justify-end max-h-[86vh] w-auto max-w-[92vw] sm:max-w-[460px]`}
    >
      <div className={`relative transition-all duration-300 ${isSpeaking ? 'scale-100 brightness-105' : 'scale-[0.98] brightness-90'}`}>
        <ImageWithFallback
          key={character.image}
          src={character.image}
          alt={character.id || '인물'}
          title={character.id}
          type="character"
          className="h-auto max-h-[69vh] sm:max-h-[83vh] w-auto max-w-[92vw] sm:max-w-none object-contain drop-shadow-2xl"
        />
      </div>
    </div>
  );
}
