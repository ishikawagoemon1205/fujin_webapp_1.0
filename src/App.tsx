/**
 * ====================================================
 * 目的:
 *   - メインアプリケーションコンポーネント
 * 
 * 処理構造:
 *   - QRコード生成フローの統合
 *   - フォーム → プレビュー → 印刷
 *   - エクスポート機能の提供
 * ====================================================
 */

import { useState, useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { GeneratorForm } from './components/QRGenerator/GeneratorForm';
import { QRPreview } from './components/QRGenerator/QRPreview';
import { PrintLayout } from './components/QRGenerator/PrintLayout';
import { generateMultipleQRCodeSets } from './utils/qrCodeUtils';
import { downloadCSV, generatePDF } from './utils/exportUtils';
import { getLayoutByType } from './config/layouts';
import { runQRCodeTests } from './utils/qrCodeTest';
import { testCRCCompatibility } from './utils/crcTest';
import type { QRGenerationForm, QRCodeSet } from './types/qr.types';

function App() {
  const [qrCodeSets, setQrCodeSets] = useState<QRCodeSet[]>([]);
  const [formData, setFormData] = useState<QRGenerationForm | null>(null);
  const printRef = useRef<HTMLDivElement>(null);

  const handleRunTests = () => {
    runQRCodeTests();
    alert('テスト結果をコンソール（F12）で確認してください');
  };

  const handleCRCTest = () => {
    testCRCCompatibility();
    alert('CRC互換性テスト結果をコンソール（F12）で確認してください');
  };

  const handleGenerate = (data: QRGenerationForm) => {
    const sets = generateMultipleQRCodeSets(data.setCount, data.faceCount);
    setQrCodeSets(sets);
    setFormData(data);
    
    window.scrollTo({
      top: document.body.scrollHeight,
      behavior: 'smooth',
    });
  };

  const handlePrint = useReactToPrint({
    contentRef: printRef,
  });

  const handleDownloadCSV = () => {
    downloadCSV(qrCodeSets);
  };

  const handleDownloadPDF = async () => {
    if (printRef.current) {
      await generatePDF(printRef.current);
    }
  };

  const layout = formData ? getLayoutByType(formData.layoutType) : getLayoutByType('A4');

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* ヘッダー */}
      <header className="relative overflow-hidden bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-16 px-4 shadow-2xl">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-block mb-4">
            <div className="text-6xl mb-2">📦</div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">
            封神 QRコード発行システム
          </h1>
          <p className="text-indigo-100 text-lg max-w-2xl mx-auto">
            箱の封印に必要なQRコードシールを簡単に生成・印刷<br/>
            レイアウトを選んでプレビュー・PDF出力できます
          </p>
          <div className="flex gap-4 justify-center">
            <button 
              onClick={handleRunTests}
              className="mt-4 px-6 py-2 bg-white text-indigo-600 rounded-lg hover:bg-indigo-50 transition font-semibold shadow-lg"
            >
              🧪 QRコード生成テスト
            </button>
            <button 
              onClick={handleCRCTest}
              className="mt-4 px-6 py-2 bg-yellow-400 text-gray-900 rounded-lg hover:bg-yellow-300 transition font-semibold shadow-lg"
            >
              🔍 CRC互換性テスト
            </button>
          </div>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="max-w-7xl mx-auto px-4 -mt-8 pb-16">
        {/* 生成フォーム */}
        <div className="relative z-10">
          <GeneratorForm onGenerate={handleGenerate} />
        </div>

        {/* プレビュー（生成後に表示） */}
        {qrCodeSets.length > 0 && formData && (
          <>
            <QRPreview
              qrCodeSets={qrCodeSets}
              includeText={formData.includeText}
              onPrint={handlePrint}
              onDownloadCSV={handleDownloadCSV}
              onDownloadPDF={handleDownloadPDF}
            />

            {/* 印刷用レイアウト（非表示） */}
            <div style={{ display: 'none' }}>
              <PrintLayout
                ref={printRef}
                qrCodeSets={qrCodeSets}
                layout={layout}
                includeText={formData.includeText}
              />
            </div>
          </>
        )}
      </main>

      {/* フッター */}
      <footer className="bg-gray-900 text-gray-400 py-8 px-4 mt-16">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-sm">© 2025 封神 QRコード発行システム</p>
          <p className="mt-2 text-xs">
            Flutter版「封神」アプリと連携して使用してください
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
