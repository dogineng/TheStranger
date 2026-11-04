import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function ChoiceSelector({ node, onSelectChoice }) {
  if (!node || node.type !== 'choice' || !Array.isArray(node.choices)) {
    return null;
  }

  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center p-4 sm:p-8 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="max-w-xl w-full space-y-4">
        {/* 질문/상황 안내 헤더 */}
        <div className="text-center space-y-1.5 mb-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cinema-850/90 border border-cinema-700 text-cinema-gold text-xs font-mono font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>OBSERVER DECISION</span>
          </div>
          <h3 className="text-lg sm:text-xl font-serif font-bold text-white tracking-tight">
            {node.text || '어떻게 관찰하시겠습니까?'}
          </h3>
        </div>

        {/* 선택지 목록 */}
        <div className="space-y-2.5">
          {node.choices.map((choice, idx) => (
            <button
              key={idx}
              onClick={() => onSelectChoice(idx, choice.nextNodeId)}
              className="w-full text-left group p-4 rounded-xl bg-cinema-900/95 hover:bg-cinema-800 border border-cinema-700/80 hover:border-cinema-gold/80 transition-all duration-200 shadow-dialogue flex items-start gap-3.5"
            >
              <div className="w-6 h-6 rounded-lg bg-cinema-800 group-hover:bg-cinema-gold text-slate-300 group-hover:text-cinema-950 flex items-center justify-center text-xs font-mono font-black shrink-0 transition-colors mt-0.5">
                {idx + 1}
              </div>
              <div className="flex-1 text-xs sm:text-sm font-sans font-medium text-slate-200 group-hover:text-white leading-relaxed text-balance-ko">
                {choice.text}
              </div>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cinema-gold shrink-0 transition-transform group-hover:translate-x-1 mt-1" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
