import React from 'react';
import { ShieldAlert, ArrowRight, BookOpen, AlertTriangle } from 'lucide-react';

export default function SpoilerGateModal({ node, onContinue, onEarlyExit }) {
  if (!node || node.type !== 'spoiler_gate') return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="max-w-xl w-full bg-cinema-900 border border-amber-500/40 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6 text-center relative overflow-hidden">
        {/* 상단 엠블럼 */}
        <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 mx-auto flex items-center justify-center shadow-lg">
          <ShieldAlert className="w-7 h-7" />
        </div>

        {/* 타이틀 및 안내 */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-mono font-bold tracking-wide">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>SPOILER PROTECTION GATE</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-white tracking-tight">
            {node.warningTitle || '스포일러 주의 안내'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed text-balance-ko">
            {node.warningMessage}
          </p>
        </div>

        {/* 안심 보장 안내 박스 */}
        <div className="p-3.5 rounded-xl bg-cinema-950/80 border border-cinema-800 text-left text-xs text-slate-400 leading-relaxed font-sans space-y-1">
          <div className="font-semibold text-slate-200">※ 지금 멈추기를 선택하더라도:</div>
          <ul className="list-disc list-inside space-y-0.5 text-slate-400 text-[11px]">
            <li>이후 사건이나 결말을 암시하는 정보가 일체 노출되지 않습니다.</li>
            <li>지금까지의 관찰을 바탕으로 안전하게 독서 기록을 작성하고 내보낼 수 있습니다.</li>
          </ul>
        </div>

        {/* 선택 버튼 2개 */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {/* 1. 여기서 멈추기 (조기 종료) */}
          <button
            onClick={() => onEarlyExit(node.earlyExitCheckpoint)}
            className="w-full sm:flex-1 px-5 py-3.5 rounded-xl bg-cinema-850 hover:bg-cinema-800 text-slate-200 hover:text-white border border-cinema-700 font-sans font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2"
          >
            <BookOpen className="w-4 h-4 text-emerald-400" />
            <span>{node.exitButtonText || '여기서 멈추고 감상 기록하기'}</span>
          </button>

          {/* 2. 계속 진행하기 */}
          <button
            onClick={() => onContinue(node.continueNext)}
            className="w-full sm:flex-1 px-5 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-cinema-950 font-sans font-bold text-xs sm:text-sm tracking-wide transition-all shadow-lg hover:shadow-amber-500/20 flex items-center justify-center gap-2"
          >
            <span>{node.continueButtonText || '사건 진행 계속 지켜보기'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
