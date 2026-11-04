import React, { useState } from 'react';
import ExportActions from './ExportActions.jsx';
import readingQuestionsData from '../../data/readingQuestions.json';
import { BookOpen, ShieldCheck, PenTool, RotateCcw, AlertTriangle, Sparkles } from 'lucide-react';

export default function ReadingRecordView({
  checkpointKey = 'final_complete',
  previousSummaries = [],
  onReset
}) {
  const currentCheckpoint = readingQuestionsData.checkpoints[checkpointKey] ||
    readingQuestionsData.checkpoints['final_complete'];

  const questions = currentCheckpoint.questions || [];

  // 각 질문별 답변 상태 (선택 사항)
  const [answers, setAnswers] = useState({});
  // 자유 메모 상태
  const [freeNotes, setFreeNotes] = useState('');

  const handleAnswerChange = (qId, val) => {
    setAnswers(prev => ({ ...prev, [qId]: val }));
  };

  const recordData = {
    stageTitle: currentCheckpoint.stageTitle,
    checkpointKey,
    questions,
    answers,
    freeNotes,
    previousSummaries
  };

  return (
    <div className="w-full max-w-3xl my-6 p-4 sm:p-8 bg-cinema-900 border border-cinema-750 rounded-2xl shadow-2xl space-y-6 text-left">
      {/* 1. 상단 기록 단계 헤더 */}
      <div className="space-y-2 border-b border-cinema-800 pb-5">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold">
            <BookOpen className="w-3.5 h-3.5" />
            <span>READING REFLECTION LOG</span>
          </div>

          <span className="text-xs font-mono text-slate-500">모든 질문은 선택 사항입니다</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
          {currentCheckpoint.stageTitle}
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed text-balance-ko">
          {currentCheckpoint.description}
        </p>
      </div>

      {/* 2. 질문별 답변 입력 영역 (최대 3개) */}
      <div className="space-y-5">
        {questions.map((q, idx) => (
          <div
            key={q.id}
            className="p-4 sm:p-5 rounded-xl bg-cinema-950/70 border border-cinema-800 space-y-3 transition-colors focus-within:border-cinema-gold/60"
          >
            <div className="flex items-start gap-2.5">
              <span className="w-6 h-6 rounded-lg bg-cinema-800 text-cinema-gold flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5">
                Q{idx + 1}
              </span>
              <label htmlFor={q.id} className="text-xs sm:text-sm font-sans font-semibold text-slate-200 leading-snug">
                {q.text}
              </label>
            </div>

            <textarea
              id={q.id}
              rows={3}
              value={answers[q.id] || ''}
              onChange={(e) => handleAnswerChange(q.id, e.target.value)}
              placeholder="자유롭게 나의 생각이나 느낌을 적어보세요 (작성하지 않아도 괜찮습니다)"
              className="w-full rounded-lg bg-cinema-900/90 border border-cinema-750 focus:border-cinema-gold p-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none transition-colors resize-y leading-relaxed font-sans"
            />
          </div>
        ))}

        {/* 3. 자유 감상 메모 (Free Notes) */}
        <div className="p-4 sm:p-5 rounded-xl bg-cinema-950/70 border border-cinema-800 space-y-2.5 transition-colors focus-within:border-cyan-500/60">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-sans font-semibold text-cyan-400">
            <PenTool className="w-4 h-4" />
            <span>나의 자유 감상 메모</span>
          </div>
          <p className="text-[11px] text-slate-400">
            소설 속 문장, 인물의 태도, 떠오른 개인적인 경험 등을 형식 없이 편안하게 메모하세요.
          </p>
          <textarea
            rows={4}
            value={freeNotes}
            onChange={(e) => setFreeNotes(e.target.value)}
            placeholder="자유롭게 메모를 남겨보세요..."
            className="w-full rounded-lg bg-cinema-900/90 border border-cinema-750 focus:border-cyan-400 p-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none transition-colors resize-y leading-relaxed font-sans"
          />
        </div>
      </div>

      {/* 4. 브라우저 임시 보관 및 개인정보 안내 */}
      <div className="p-3.5 rounded-xl bg-cinema-950 border border-cinema-850 flex items-start gap-2.5 text-xs text-slate-400">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <span className="text-slate-300 font-semibold">데이터 보관 안내:</span> 본 독서 기록은 학생 본인의 브라우저 메모리에만 임시 보관되며 서버로 전송되거나 영구 저장되지 않습니다. 브라우저를 종료하면 내용이 사라지므로 <strong>TXT 파일 또는 이미지 카드</strong>로 직접 저장해 주시기 바랍니다.
        </div>
      </div>

      {/* 5. 내보내기 버튼군 (TXT / 이미지 카드) */}
      <ExportActions recordData={recordData} />

      {/* 6. 처음으로 돌아가기 버튼 */}
      <div className="pt-2 flex justify-center">
        <button
          onClick={onReset}
          className="px-5 py-2.5 rounded-xl bg-cinema-850 hover:bg-cinema-800 text-slate-400 hover:text-white border border-cinema-800 text-xs font-sans transition-colors flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>기록을 마치고 타이틀 화면으로</span>
        </button>
      </div>
    </div>
  );
}
