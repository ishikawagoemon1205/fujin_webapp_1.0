/**
 * ====================================================
 * 目的:
 *   - 生成されたQRコードのプレビュー表示
 * 
 * 処理構造:
 *   - QRコードのグリッド表示
 *   - エクスポートアクション (CSV/PDF)
 *   - 印刷プレビュー
 * ====================================================
 */

import { QRCodeSVG } from 'qrcode.react';
import type { QRCodeSet } from '../../types/qr.types';

interface QRPreviewProps {
  qrCodeSets: QRCodeSet[];
  includeText: boolean;
  onPrint: () => void;
  onDownloadCSV: () => void;
  onDownloadPDF: () => void;
}

export function QRPreview({
  qrCodeSets,
  includeText,
  onPrint,
  onDownloadCSV,
  onDownloadPDF,
}: QRPreviewProps) {
  if (qrCodeSets.length === 0) {
    return null;
  }

  return (
    <div className="w-full max-w-6xl mx-auto mt-8 animate-fade-in">
      {/* ヘッダー */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl shadow-xl p-6 mb-6 border border-green-200">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <span>✨</span>
              <span>生成されたQRコード</span>
            </h2>
            <p className="text-sm text-green-700 mt-2 font-semibold">
              {qrCodeSets.length}セット ({qrCodeSets.reduce((sum, set) => sum + set.qrCodes.length, 0)}枚) が生成されました
            </p>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <button
              onClick={onPrint}
              className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-lg hover:from-indigo-600 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg font-semibold"
            >
              🖨️ 印刷
            </button>
            <button
              onClick={onDownloadPDF}
              className="px-5 py-2.5 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-lg hover:from-gray-700 hover:to-gray-800 transition-all shadow-md hover:shadow-lg font-semibold"
            >
              📄 PDF
            </button>
            <button
              onClick={onDownloadCSV}
              className="px-5 py-2.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all shadow-md hover:shadow-lg font-semibold"
            >
              📊 CSV
            </button>
          </div>
        </div>
      </div>

      {/* QRコードセット一覧 */}
      <div className="space-y-8">
        {qrCodeSets.map((set) => (
          <div key={set.id} className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100 hover:shadow-2xl transition-shadow">
            <div className="flex items-center gap-3 mb-6">
              <div className="text-2xl">📦</div>
              <div>
                <h3 className="text-lg font-bold text-gray-700">Box ID</h3>
                <span className="font-mono text-2xl text-indigo-600 font-bold">{set.boxId}</span>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {set.qrCodes.map((qr) => (
                <div
                  key={qr.faceId}
                  className="flex flex-col items-center p-6 bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-xl hover:border-indigo-400 hover:shadow-lg transition-all transform hover:-translate-y-1"
                >
                  <QRCodeSVG
                    value={qr.fullUrl}
                    size={128}
                    level="H"
                    includeMargin={true}
                  />
                  {includeText && (
                    <div className="mt-3 text-center">
                      <div className="font-mono text-xs font-bold text-gray-700">
                        {qr.boxId}
                      </div>
                      <div className="font-mono text-xs text-gray-500 mt-1">
                        {qr.faceId}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
