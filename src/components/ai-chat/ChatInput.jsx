import React, { useState } from 'react';
import { Send, AlertCircle, Sparkles } from 'lucide-react';

export default function ChatInput({ onSendMessage, isLoading, isLimitReached, turnNotice, canRetry = false, onRetry }) {
  const [inputText, setInputText] = useState('');
  const maxLength = 300;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLoading || isLimitReached) return;
    const trimmed = inputText.trim();
    if (trimmed.length < 2) return;

    onSendMessage(trimmed);
    setInputText('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="w-full border-t border-cinema-800 bg-cinema-950/95 p-3 sm:p-4 backdrop-blur-md">
      {/* 사용량 한도 도달 안내 */}
      {isLimitReached ? (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
          <span className="text-balance-ko">
            {turnNotice || '이번 장면에서 배우와의 대화(최대 5회)를 충분히 나누었습니다. 이제 생각을 정리하고 다음 단계로 이동해 볼까요?'}
          </span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-2">
          {canRetry && !isLoading && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onRetry}
                className="px-3 py-1.5 rounded-lg bg-cinema-gold hover:bg-amber-400 text-cinema-950 text-xs font-sans font-bold transition-all"
              >
                같은 내용으로 다시 보내기
              </button>
            </div>
          )}
          <div className="relative flex items-center">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value.slice(0, maxLength))}
              onKeyDown={handleKeyDown}
              disabled={isLoading || isLimitReached}
              placeholder={
                isLoading
                  ? '배우가 답변을 작성 중입니다...'
                  : '뫼르소의 행동에 대한 나의 생각을 자유롭게 들려주세요 (Enter로 전송)'
              }
              className="w-full rounded-xl bg-cinema-900 border border-cinema-750 focus:border-cinema-gold px-4 py-3 pr-12 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none transition-colors disabled:opacity-50"
            />

            <button
              type="submit"
              disabled={isLoading || isLimitReached || inputText.trim().length < 2}
              className="absolute right-2 p-2 rounded-lg bg-cinema-gold hover:bg-amber-400 disabled:bg-cinema-800 text-cinema-950 disabled:text-slate-600 font-bold transition-all"
              title="전송"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

          <div className="flex justify-between items-center px-1 text-[11px] font-mono text-slate-500">
            <span>정답을 맞히는 대화가 아닙니다. 솔직한 생각을 들려주세요.</span>
            <span className={inputText.length >= maxLength ? 'text-rose-400 font-bold' : ''}>
              {inputText.length} / {maxLength}자
            </span>
          </div>
        </form>
      )}
    </div>
  );
}
