import React, { useState } from 'react';
import { FileText, Image, Download, Check, Sparkles } from 'lucide-react';
import { exportToTxt, exportToImageCard } from '../../utils/exportHelpers.js';

export default function ExportActions({ recordData }) {
  const [isExportingImage, setIsExportingImage] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleExportTxt = () => {
    try {
      exportToTxt(recordData);
      showToast('TXT 파일이 성공적으로 다운로드되었습니다.');
    } catch (e) {
      console.error('TXT 저장 오류:', e);
      alert('TXT 파일 생성 중 오류가 발생했습니다.');
    }
  };

  const handleExportImage = async () => {
    setIsExportingImage(true);
    try {
      const ok = await exportToImageCard(recordData);
      if (ok) {
        showToast('고해상도 독서 카드 이미지(PNG)가 다운로드되었습니다.');
      } else {
        alert('이미지 생성에 실패했습니다.');
      }
    } catch (e) {
      console.error('이미지 저장 오류:', e);
      alert('이미지 카드 생성 중 오류가 발생했습니다.');
    } finally {
      setIsExportingImage(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* 다운로드 버튼 2종 */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        {/* TXT 파일 내보내기 */}
        <button
          onClick={handleExportTxt}
          className="w-full sm:flex-1 group px-4 py-3 rounded-xl bg-cinema-850 hover:bg-cinema-800 text-slate-200 hover:text-white border border-cinema-700 font-sans font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 shadow-sm"
        >
          <FileText className="w-4 h-4 text-cinema-gold transition-transform group-hover:scale-110" />
          <span>TXT 파일로 내보내기</span>
          <Download className="w-3.5 h-3.5 text-slate-500 ml-auto sm:ml-0" />
        </button>

        {/* 캔버스 이미지 카드 내보내기 */}
        <button
          onClick={handleExportImage}
          disabled={isExportingImage}
          className="w-full sm:flex-1 group px-4 py-3 rounded-xl bg-cinema-gold hover:bg-amber-400 disabled:bg-cinema-800 text-cinema-950 font-sans font-bold text-xs sm:text-sm tracking-wide transition-all shadow-md flex items-center justify-center gap-2"
        >
          {isExportingImage ? (
            <>
              <div className="w-4 h-4 border-2 border-cinema-950 border-t-transparent rounded-full animate-spin" />
              <span>고해상도 카드 렌더링 중...</span>
            </>
          ) : (
            <>
              <Image className="w-4 h-4 transition-transform group-hover:scale-110" />
              <span>이미지 카드(PNG)로 내보내기</span>
              <Download className="w-3.5 h-3.5 text-cinema-950/70 ml-auto sm:ml-0" />
            </>
          )}
        </button>
      </div>

      {/* 다운로드 완료 토스트 메시지 */}
      {toastMessage && (
        <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs flex items-center justify-center gap-2 animate-fade-in font-sans">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
