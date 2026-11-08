import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, History, Sparkles, BookOpen } from 'lucide-react';

export default function DialogueBox({
  speaker = '',
  text = '',
  onNext,
  history = [],
  disabled = false
}) {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const timerRef = useRef(null);

  // 텍스트 타이핑 이펙트 처리
  useEffect(() => {
    if (!text) {
      setDisplayedText('');
      setIsTyping(false);
      return;
    }

    setDisplayedText('');
    setIsTyping(true);
    let currentIndex = 0;

    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      currentIndex++;
      setDisplayedText(text.slice(0, currentIndex));
      if (currentIndex >= text.length) {
        clearInterval(timerRef.current);
        setIsTyping(false);
      }
    }, 25); // 25ms per char

    return () => clearInterval(timerRef.current);
  }, [text]);

  // 클릭 시: 타이핑 중이면 즉시 완료, 완료 상태면 다음 노드로 진행
  const handleBoxClick = () => {
    if (disabled) return;
    if (isTyping) {
      clearInterval(timerRef.current);
      setDisplayedText(text);
      setIsTyping(false);
    } else {
      onNext();
    }
  };

  // Enter 키: 클릭과 같은 동작 (타이핑 중이면 즉시 완료, 완료 상태면 다음으로)
  // 대사 로그 모달이 열려 있거나 입력창(input/textarea)에 포커스가 있을 때는 무시
  const handleBoxClickRef = useRef(handleBoxClick);
  handleBoxClickRef.current = handleBoxClick;

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== 'Enter' || e.repeat) return;
      if (showHistory) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
      e.preventDefault();
      handleBoxClickRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showHistory]);

  const isNarration = !speaker || speaker.trim() === '';

  return (
    <>
      <div className="absolute bottom-0 left-0 right-0 z-20 p-3 sm:p-6 bg-gradient-to-t from-black via-black/90 to-transparent">
        <div
          onClick={handleBoxClick}
          className="relative max-w-4xl mx-auto rounded-2xl bg-cinema-900/90 border border-cinema-700/80 p-4 sm:p-6 backdrop-blur-md shadow-film cursor-pointer select-none transition-all hover:border-cinema-gold/60"
        >
          {/* 상단 화자 정보 및 로그 버튼 */}
          <div className="flex items-center justify-between mb-2.5">
            {isNarration ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cinema-800 text-slate-400 text-xs font-mono font-medium tracking-wide">
                <BookOpen className="w-3 h-3" />
                <span>내레이션</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cinema-gold text-cinema-950 text-xs sm:text-sm font-sans font-bold tracking-wide shadow-sm">
                <span>{speaker}</span>
              </span>
            )}

            {history.length > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowHistory(true);
                }}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cinema-850 hover:bg-cinema-800 text-slate-400 hover:text-white text-xs font-mono transition-colors"
              >
                <History className="w-3.5 h-3.5" />
                <span>대사 로그 ({history.length})</span>
              </button>
            )}
          </div>

          {/* 본문 텍스트 렌더링 */}
          <div
            className={`min-h-[64px] sm:min-h-[72px] text-sm sm:text-base leading-relaxed text-balance-ko ${
              isNarration ? 'font-serif italic text-slate-300 font-light' : 'font-sans text-slate-100 font-medium'
            }`}
          >
            {displayedText}
            {isTyping && <span className="inline-block w-1.5 h-4 ml-1 bg-cinema-gold animate-pulse" />}
          </div>

          {/* 하단 진행 유도 아이콘 */}
          <div className="flex justify-end items-center mt-2">
            {!isTyping && (
              <div className="flex items-center gap-1 text-[11px] font-mono text-cinema-gold animate-bounce">
                <span>클릭 또는 Enter로 계속</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 대사 히스토리 (Backlog) 모달 */}
      {showHistory && (
        <div
          onClick={() => setShowHistory(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-2xl w-full max-h-[80vh] flex flex-col bg-cinema-900 border border-cinema-750 rounded-2xl p-6 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between pb-3 border-b border-cinema-800 mb-4">
              <h3 className="font-serif font-bold text-white text-base flex items-center gap-2">
                <History className="w-4 h-4 text-cinema-gold" />
                <span>지난 대사 기록</span>
              </h3>
              <button
                onClick={() => setShowHistory(false)}
                className="text-xs px-2.5 py-1 rounded bg-cinema-850 hover:bg-cinema-800 text-slate-300"
              >
                닫기
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-2 text-xs sm:text-sm">
              {history.map((item, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-cinema-950/60 border border-cinema-850">
                  <div className="font-bold text-cinema-gold mb-1 font-mono text-xs">
                    {item.speaker || '내레이션'}
                  </div>
                  <div className="text-slate-300 font-sans leading-relaxed text-balance-ko">
                    {item.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
