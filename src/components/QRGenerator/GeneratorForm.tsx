/**
 * ====================================================
 * 目的:
 *   - QRコード生成フォームのUIコンポーネント
 * 
 * 処理構造:
 *   - フォーム入力の状態管理
 *   - バリデーション
 *   - QRコード生成トリガー
 * ====================================================
 */

import { useState } from 'react';
import type { QRGenerationForm } from '../../types/qr.types';

interface GeneratorFormProps {
  onGenerate: (formData: QRGenerationForm) => void;
}

export function GeneratorForm({ onGenerate }: GeneratorFormProps) {
  const [formData, setFormData] = useState<QRGenerationForm>({
    faceCount: 6,
    setCount: 1,
    layoutType: 'A4',
    qrSize: 50,
    includeText: true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(formData);
  };

  const handleNumberChange = (field: keyof QRGenerationForm, value: string) => {
    const numValue = parseInt(value, 10);
    if (!isNaN(numValue)) {
      setFormData(prev => ({ ...prev, [field]: numValue }));
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-white rounded-2xl shadow-2xl p-8 border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <div className="text-3xl">⚙️</div>
        <h2 className="text-2xl font-bold text-gray-800">
          QRコード生成設定
        </h2>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* QRコードの枚数 */}
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-xl border border-indigo-100">
          <label htmlFor="faceCount" className="block text-sm font-semibold text-gray-800 mb-2">
            📊 QRコードの枚数 (箱の面の数)
          </label>
          <input
            type="number"
            id="faceCount"
            min="1"
            max="62"
            value={formData.faceCount}
            onChange={(e) => handleNumberChange('faceCount', e.target.value)}
            className="w-full px-4 py-3 border-2 border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-lg font-semibold"
          />
          <p className="mt-2 text-sm text-indigo-600 flex items-center gap-1">
            <span>💡</span>
            <span>通常は6枚（箱の6面分）を推奨</span>
          </p>
        </div>

        {/* 生成するセット数 */}
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-xl border border-purple-100">
          <label htmlFor="setCount" className="block text-sm font-semibold text-gray-800 mb-2">
            📦 生成するセット数
          </label>
          <input
            type="number"
            id="setCount"
            min="1"
            max="100"
            value={formData.setCount}
            onChange={(e) => handleNumberChange('setCount', e.target.value)}
            className="w-full px-4 py-3 border-2 border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-lg font-semibold"
          />
          <p className="mt-2 text-sm text-purple-600 flex items-center gap-1">
            <span>📚</span>
            <span>複数の箱分をまとめて生成できます</span>
          </p>
        </div>

        {/* レイアウト */}
        <div>
          <label htmlFor="layoutType" className="block text-sm font-medium text-gray-700 mb-2">
            レイアウト
          </label>
          <select
            id="layoutType"
            value={formData.layoutType}
            onChange={(e) => setFormData(prev => ({ ...prev, layoutType: e.target.value as any }))}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            <option value="A4">A4用紙 (6面/ページ)</option>
            <option value="Label_24">24面ラベルシート</option>
            <option value="Label_48">48面ラベルシート</option>
          </select>
        </div>

        {/* QRコードサイズ */}
        <div>
          <label htmlFor="qrSize" className="block text-sm font-medium text-gray-700 mb-2">
            QRコードサイズ: {formData.qrSize}mm
          </label>
          <input
            type="range"
            id="qrSize"
            min="10"
            max="100"
            value={formData.qrSize}
            onChange={(e) => handleNumberChange('qrSize', e.target.value)}
            className="w-full"
          />
        </div>

        {/* テキスト表示オプション */}
        <div className="flex items-center">
          <input
            type="checkbox"
            id="includeText"
            checked={formData.includeText}
            onChange={(e) => setFormData(prev => ({ ...prev, includeText: e.target.checked }))}
            className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
          />
          <label htmlFor="includeText" className="ml-2 text-sm text-gray-700">
            box-idをテキストでも表示する
          </label>
        </div>

        {/* 生成ボタン */}
        <button
          type="submit"
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 px-6 rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all font-bold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
        >
          <span className="flex items-center justify-center gap-2">
            <span>🚀</span>
            <span>QRコードを生成する</span>
          </span>
        </button>
      </form>
    </div>
  );
}
