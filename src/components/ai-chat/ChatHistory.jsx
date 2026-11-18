import React, { useEffect, useRef } from 'react';
import { Clapperboard, User, Sparkles, AlertCircle } from 'lucide-react';

export default function ChatHistory({ messages = [], isLoading = false }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex-1 w-full overflow-y-auto p-4 sm:p-6 space-y-4">
      {messages.map((msg, idx) => {
        const isActor = msg.role === 'actor' || msg.role === 'model';

        // 시스템 안내 (배우 응답 실패 등): 말풍선 대신 가운데 안내 박스
        if (msg.role === 'system') {
          return (
            <div key={idx} className="flex justify-center animate-fade-in">
              <div className="max-w-[90%] rounded-xl px-4 py-2.5 bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs font-sans flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span className="text-balance-ko">{msg.content}</span>
              </div>
            </div>
          );
        }

        return (
          <div
            key={idx}
            className={`flex items-start gap-3 animate-fade-in ${
              isActor ? 'justify-start' : 'justify-end'
            }`}
          >
            {/* 배우 아바타 (좌측) */}
            {isActor && (
              <div className="w-8 h-8 rounded-full bg-cinema-gold/20 border border-cinema-gold/40 text-cinema-gold flex items-center justify-center shrink-0 mt-1 shadow-sm">
                <Clapperboard className="w-4 h-4" />
              </div>
            )}

            {/* 말풍선 컨테이너 */}
            <div
              className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 shadow-sm space-y-1 ${
                isActor
                  ? 'bg-cinema-900 border border-cinema-750 text-slate-200 rounded-tl-sm'
                  : 'bg-cinema-800 border border-cinema-700 text-slate-100 rounded-tr-sm'
              }`}
            >
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold">
                {isActor ? (
                  <span className="text-cinema-gold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>뫼르소 역 배우</span>
                    {msg.prepared && (
                      <span className="ml-1.5 px-1.5 py-px rounded bg-slate-700/60 text-slate-300 text-[10px] font-normal">준비된 대사</span>
                    )}
                  </span>
                ) : (
                  <span className="text-cyan-400">나 (관찰자)</span>
                )}
              </div>

              <div className="text-xs sm:text-sm font-sans leading-relaxed text-balance-ko">
                {msg.content}
              </div>
            </div>

            {/* 학생 아바타 (우측) */}
            {!isActor && (
              <div className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-400 flex items-center justify-center shrink-0 mt-1 shadow-sm">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        );
      })}

      {/* 배우가 답변 생성 중일 때 로딩 버블 */}
      {isLoading && (
        <div className="flex items-start gap-3 animate-fade-in">
          <div className="w-8 h-8 rounded-full bg-cinema-gold/20 border border-cinema-gold/40 text-cinema-gold flex items-center justify-center shrink-0 mt-1 shadow-sm">
            <Clapperboard className="w-4 h-4 animate-spin" />
          </div>
          <div className="rounded-2xl rounded-tl-sm p-4 bg-cinema-900 border border-cinema-750 text-slate-400 text-xs font-mono flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-cinema-gold animate-bounce" />
            <span className="inline-block w-2 h-2 rounded-full bg-cinema-gold animate-bounce [animation-delay:0.2s]" />
            <span className="inline-block w-2 h-2 rounded-full bg-cinema-gold animate-bounce [animation-delay:0.4s]" />
            <span className="ml-1 text-slate-400">배우가 당신의 생각을 곱씹고 있습니다...</span>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
