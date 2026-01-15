/**
 * ====================================================
 * 目的:
 *   - 印刷レイアウトの設定定義
 * 
 * 処理構造:
 *   - A4用紙レイアウト
 *   - ラベルシートレイアウト
 *   - カスタムレイアウト
 * ====================================================
 */

import type { PrintLayout } from '../types/qr.types';

/**
 * A4用紙レイアウト (推奨)
 * 3列 x 2行 = 6面/ページ
 */
export const A4_LAYOUT: PrintLayout = {
  pageWidth: 210,
  pageHeight: 297,
  margin: 10,
  columns: 3,
  rows: 2,
  qrSize: 50,
  gap: 10,
};

/**
 * 24面ラベルシートレイアウト
 * KOKUYO LBP-A96N 相当
 */
export const LABEL_24_LAYOUT: PrintLayout = {
  pageWidth: 210,
  pageHeight: 297,
  margin: 5,
  columns: 3,
  rows: 8,
  qrSize: 25,
  gap: 5,
};

/**
 * 48面ラベルシートレイアウト
 * KOKUYO LBP-A97N 相当
 */
export const LABEL_48_LAYOUT: PrintLayout = {
  pageWidth: 210,
  pageHeight: 297,
  margin: 5,
  columns: 4,
  rows: 12,
  qrSize: 18,
  gap: 3,
};

/**
 * レイアウトタイプからレイアウト設定を取得
 */
export function getLayoutByType(type: string): PrintLayout {
  switch (type) {
    case 'A4':
      return A4_LAYOUT;
    case 'Label_24':
      return LABEL_24_LAYOUT;
    case 'Label_48':
      return LABEL_48_LAYOUT;
    default:
      return A4_LAYOUT;
  }
}
