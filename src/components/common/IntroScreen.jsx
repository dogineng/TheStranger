import React from 'react';
import { Clapperboard, MessageSquare, BookOpen, ArrowRight, ArrowLeft, Eye, Award } from 'lucide-react';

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

        {/* 플레이어 상황 설명 */}
        <div className="p-4 sm:p-5 rounded-xl bg-cinema-900/90 border border-cinema-800 space-y-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed font-sans text-balance-ko">
          <p>
            당신은 영화 제작 실습에 참여한 학생입니다. 이번 실습에서는 소설 『이방인』을 영화로 촬영하는 현장을 직접 관찰하고 기록하는 역할을 맡았습니다.
          </p>
          <p>
            촬영이 끝날 때마다 뫼르소 역을 맡은 배우와 함께 캐릭터를 분석하는 대화를 나눕니다. 배우는 연기하며 느낀 고민을 먼저 꺼낼 것이고, 당신은 그 고민에 대한 자신의 해석을 들려주면 됩니다.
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
