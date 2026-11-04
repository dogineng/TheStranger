import React from 'react';
import { Clapperboard, Film, Sparkles, BookOpen } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen bg-cinema-950 text-slate-100 flex flex-col items-center justify-center p-6 film-grain film-vignette">
      <div className="max-w-xl w-full bg-cinema-900/90 border border-cinema-800 rounded-2xl p-8 backdrop-blur-md shadow-film text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cinema-800/80 border border-cinema-700 text-cinema-gold text-xs font-mono tracking-widest mb-6">
          <Clapperboard className="w-3.5 h-3.5" />
          <span>PRODUCTION INITIALIZED</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-serif font-extrabold tracking-tight text-white mb-3">
          THE STRANGER: SCENE 1
        </h1>
        <p className="text-slate-400 text-sm font-sans mb-6 text-balance-ko">
          알베르 카뮈의 소설 『이방인』 기반 인터랙티브 비주얼 노벨 & AI 배우 대화 프로젝트
        </p>

        <div className="grid grid-cols-2 gap-3 mb-6 text-left text-xs font-mono">
          <div className="p-3 rounded-lg bg-cinema-850 border border-cinema-800">
            <span className="text-slate-400 block mb-1">ENGINE</span>
            <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" /> React + Vite
            </span>
          </div>
          <div className="p-3 rounded-lg bg-cinema-850 border border-cinema-800">
            <span className="text-slate-400 block mb-1">STYLING</span>
            <span className="text-cyan-400 font-semibold flex items-center gap-1.5">
              <Film className="w-3 h-3" /> Tailwind Cinema UI
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-cinema-800/50 border border-cinema-700/60 text-xs text-slate-300 text-left leading-relaxed">
          <div className="font-semibold text-cinema-gold mb-1 flex items-center gap-1.5 font-sans">
            <BookOpen className="w-3.5 h-3.5" /> PHASE 1 베이스라인 스캐폴딩 완료
          </div>
          <ul className="list-disc list-inside space-y-0.5 text-slate-400">
            <li>프로젝트 구조 및 빌드 파이프라인 구성 완료</li>
            <li>정적 에셋 및 데이터 디렉토리 생성 완료</li>
            <li>다음 단계: PHASE 2 (타이틀/인트로 및 시네마틱 레터박스 레이아웃)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
