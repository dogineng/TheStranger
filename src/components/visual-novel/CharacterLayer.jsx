import React from 'react';
import ImageWithFallback from '../common/ImageWithFallback.jsx';

export default function CharacterLayer({ character, speaker }) {
  if (!character || !character.image) return null;

  const positionClasses = {
    left: 'left-4 sm:left-16 bottom-0 items-start',
    center: 'left-1/2 -translate-x-1/2 bottom-0 items-center',
    right: 'right-4 sm:right-16 bottom-0 items-end'
  };

  const currentPosClass = positionClasses[character.position] || positionClasses.center;
  const isSpeaking = speaker && speaker.includes(character.id || '');

  return (
    <div
      className={`absolute ${currentPosClass} z-10 pointer-events-none transition-all duration-300 ease-out flex flex-col justify-end max-h-[86vh] w-auto max-w-[57vw] sm:max-w-[460px]`}
    >
      <div className={`relative transition-all duration-300 ${isSpeaking ? 'scale-100 brightness-105' : 'scale-[0.98] brightness-90'}`}>
        <ImageWithFallback
          key={character.image}
          src={character.image}
          alt={character.id || '인물'}
          title={character.id}
          type="character"
          className="h-auto max-h-[69vh] sm:max-h-[83vh] w-auto object-contain drop-shadow-2xl"
        />
      </div>
    </div>
  );
}
