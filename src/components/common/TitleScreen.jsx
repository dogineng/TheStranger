import React, { useState } from 'react';
import { Clapperboard, BookOpen, Film, ArrowRight, Sparkles, HelpCircle, X } from 'lucide-react';

export default function TitleScreen({ onStart, onOpenInfo }) {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="relative w-full h-full min-h-[640px] flex flex-col items-center justify-center p-6 sm:p-12 overflow-hidden bg-gradient-to-b from-cinema-950 via-cinema-900 to-cinema-950">
      {/* 배경 장식: 시네마틱 라이트 빔 & 그레인 */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cinema-gold/10 via-transparent to-transparent pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cinema-gold/40 to-transparent" />

      {/* 중앙 콘텐츠 컨테이너 */}
      <div className="relative z-10 max-w-2xl w-full text-center flex flex-col items-center">
        {/* 상단 슬레이트 뱃지 */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cinema-850/90 border border-cinema-700/70 text-cinema-gold text-xs font-mono tracking-widest mb-8 shadow-sm">
          <Clapperboard className="w-3.5 h-3.5" />
          <span>CINEMATIC INTERACTIVE LITERATURE</span>
        </div>

        {/* 타이틀 및 프랑스어 원제 */}
        <h1 className="text-4xl sm:text-6xl font-serif font-black tracking-tight text-white mb-2 leading-tight">
          THE STRANGER
        </h1>
        <div className="text-sm sm:text-base font-serif italic text-cinema-gold tracking-widest mb-6">
          SCENE 1: L'ÉTRANGER
        </div>

        {/* 카뮈 원작의 상징적인 오프닝 문구 */}
        <div className="relative max-w-lg mx-auto mb-10 px-6 py-4 rounded-xl bg-cinema-950/60 border border-cinema-800/80 backdrop-blur-sm">
          <div className="text-slate-300 font-serif text-sm sm:text-base leading-relaxed text-balance-ko">
            "오늘, 어머니가 돌아가셨다. 아니, 어쩌면 어제였는지도 모른다."
          </div>
          <div className="text-[11px] text-slate-500 font-mono mt-2 tracking-wider">
            — 알베르 카뮈, 『이방인』 도입부
          </div>
        </div>

        {/* 핵심 안내 요약 뱃지들 */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-10 text-xs text-slate-400">
          <span className="px-3 py-1.5 rounded-lg bg-cinema-900 border border-cinema-800 flex items-center gap-1.5">
            <Film className="w-3.5 h-3.5 text-cinema-gold" />
            <span>5개 주요 장면 재현</span>
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-cinema-900 border border-cinema-800 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>AI 배우와의 1:1 대화</span>
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-cinema-900 border border-cinema-800 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
            <span>스포일러 안심 선택</span>
          </span>
        </div>

        {/* 메인 인터랙션 버튼군 */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-md">
          <button
            onClick={onStart}
            className="w-full sm:flex-1 group relative px-6 py-3.5 rounded-xl bg-cinema-gold hover:bg-amber-400 text-cinema-950 font-sans font-bold text-sm tracking-wide transition-all shadow-lg hover:shadow-cinema-gold/20 flex items-center justify-center gap-2"
          >
            <span>촬영 현장 입장하기</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>

          <button
            onClick={() => setShowModal(true)}
            className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-cinema-850 hover:bg-cinema-800 text-slate-300 hover:text-white border border-cinema-700/80 font-sans text-sm transition-colors flex items-center justify-center gap-1.5"
          >
            <HelpCircle className="w-4 h-4 text-slate-400" />
            <span>프로젝트 안내</span>
          </button>
        </div>
      </div>

      {/* 하단 저작권 및 카피라이트 */}
      <div className="absolute bottom-4 text-center text-[11px] text-slate-400 font-mono">
        © 2026 THE STRANGER PROJECT • BASED ON ALBERT CAMUS' NOVEL
      </div>

      {/* 프로젝트 안내 팝업 모달 */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="max-w-lg w-full bg-cinema-900 border border-cinema-700 rounded-2xl p-6 text-left shadow-2xl relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-cinema-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-cinema-gold text-xs font-mono font-semibold mb-2">
              <Clapperboard className="w-4 h-4" />
              <span>PROJECT OVERVIEW</span>
            </div>
            <h2 className="text-xl font-serif font-bold text-white mb-4">
              『이방인』을 새로운 시선으로 마주하다
            </h2>

            <div className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed font-sans text-balance-ko">
              <p>
                본 서비스는 고등학생 독자가 소설 속 주요 장면을 시각적 비주얼 노벨로 체험하고, 장면 촬영이 끝날 때마다 뫼르소 역을 맡은 <strong>AI 배우와 대화</strong>하며 인물의 심리와 가치관을 입체적으로 성찰하도록 설계된 인터랙티브 독서 플랫폼입니다.
              </p>
              <div className="p-3 rounded-xl bg-cinema-950 border border-cinema-800 space-y-1.5">
                <div className="font-semibold text-cinema-gold flex items-center gap-1.5">
                  <Film className="w-3.5 h-3.5" /> 나의 역할: 현장 스크립터 & 관찰자
                </div>
                <p className="text-slate-400 text-xs">
                  소설 속 인물을 직접 조종하는 대신, 영화 제작에 참여한 관찰자가 되어 뫼르소의 행동을 기록하고 질문을 던집니다.
                </p>
              </div>
              <p className="text-slate-400 text-xs">
                ※ 원작을 읽지 않은 학생도 안심하고 참여할 수 있도록 중대한 사건(해변) 및 사형 선고 직전에 스포일러 방지 선택지를 제공합니다.
              </p>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg bg-cinema-800 hover:bg-cinema-700 text-white text-xs font-medium transition-colors"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
