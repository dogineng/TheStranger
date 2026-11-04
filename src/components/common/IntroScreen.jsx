import React from 'react';
import { Clapperboard, MessageSquare, ShieldAlert, BookOpen, ArrowRight, ArrowLeft, Eye, Award } from 'lucide-react';

export default function IntroScreen({ onStartFirstScene, onBack }) {
  return (
    <div className="w-full h-full min-h-[640px] flex flex-col items-center justify-center p-4 sm:p-8 bg-cinema-950 overflow-y-auto">
      <div className="max-w-2xl w-full my-auto space-y-6">
        {/* 상단 브리핑 헤더 */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cinema-900 border border-cinema-700/80 text-cinema-gold text-xs font-mono font-semibold">
            <Clapperboard className="w-3.5 h-3.5" />
            <span>DIRECTOR'S BRIEFING</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
            촬영 현장 참여 안내
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 font-sans text-balance-ko">
            당신은 영화 『이방인』 촬영 현장에 파견된 특별 관찰자입니다.
          </p>
        </div>

        {/* 3대 핵심 참여 원칙 카드 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {/* 1. 관찰 */}
          <div className="p-4 rounded-xl bg-cinema-900/90 border border-cinema-800 space-y-2 flex flex-col">
            <div className="w-8 h-8 rounded-lg bg-cinema-800 flex items-center justify-center text-cyan-400">
              <Eye className="w-4 h-4" />
            </div>
            <div className="text-xs font-mono text-cyan-400 font-bold">STEP 01</div>
            <div className="font-serif font-bold text-sm text-slate-100">장면 관찰하기</div>
            <p className="text-xs text-slate-400 leading-relaxed font-sans text-balance-ko flex-1">
              비주얼 노벨 형태로 진행되는 원작의 주요 장면과 뫼르소의 담담한 태도를 스크립터 시선에서 관찰합니다.
            </p>
          </div>

          {/* 2. 대화 */}
          <div className="p-4 rounded-xl bg-cinema-900/90 border border-cinema-800 space-y-2 flex flex-col">
            <div className="w-8 h-8 rounded-lg bg-cinema-800 flex items-center justify-center text-cinema-gold">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div className="text-xs font-mono text-cinema-gold font-bold">STEP 02</div>
            <div className="font-serif font-bold text-sm text-slate-100">배우와 대화하기</div>
            <p className="text-xs text-slate-400 leading-relaxed font-sans text-balance-ko flex-1">
              촬영 컷(Cut) 후 뫼르소 역의 배우가 먼저 고민을 던집니다. 정답 없이 당신의 솔직한 해석을 나눠주세요.
            </p>
          </div>

          {/* 3. 기록 */}
          <div className="p-4 rounded-xl bg-cinema-900/90 border border-cinema-800 space-y-2 flex flex-col">
            <div className="w-8 h-8 rounded-lg bg-cinema-800 flex items-center justify-center text-emerald-400">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="text-xs font-mono text-emerald-400 font-bold">STEP 03</div>
            <div className="font-serif font-bold text-sm text-slate-100">독서 감상 기록</div>
            <p className="text-xs text-slate-400 leading-relaxed font-sans text-balance-ko flex-1">
              선택형 성찰 질문이나 자유 메모로 나의 관점을 정리하고, 텍스트나 이미지 카드로 내보낼 수 있습니다.
            </p>
          </div>
        </div>

        {/* 스포일러 안심 수칙 안내 박스 */}
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <div className="font-bold text-amber-300 font-sans">
              원작 미열람 독자를 위한 스포일러 안심 장치
            </div>
            <p className="text-slate-300 leading-relaxed text-balance-ko">
              해변에서의 우발적 살인 사건 직전(Scene 3)과 법정에서의 사형 선고 직전(Scene 5)에 <strong>진행 중단 선택지</strong>가 주어집니다. 중단을 선택하면 사건 및 결말 암시가 완전히 배제된 중간 독서 기록으로 즉시 이동하여 안전하게 학습을 마무리할 수 있습니다.
            </p>
          </div>
        </div>

        {/* 액션 버튼 */}
        <div className="flex items-center justify-between gap-3 pt-2">
          <button
            onClick={onBack}
            className="px-4 py-3 rounded-xl bg-cinema-850 hover:bg-cinema-800 text-slate-400 hover:text-white border border-cinema-800 font-sans text-xs transition-colors flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>이전으로</span>
          </button>

          <button
            onClick={onStartFirstScene}
            className="flex-1 max-w-sm px-6 py-3.5 rounded-xl bg-cinema-gold hover:bg-amber-400 text-cinema-950 font-sans font-bold text-sm tracking-wide transition-all shadow-lg hover:shadow-cinema-gold/20 flex items-center justify-center gap-2"
          >
            <span>첫 번째 촬영 시작 (SCENE 01)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
