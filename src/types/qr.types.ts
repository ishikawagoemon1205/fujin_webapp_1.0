/**
 * ====================================================
 * 目的:
 *   - QRコード関連の型定義
 * 
 * 処理構造:
 *   - QRコードデータの型定義
 *   - QRコードセットの型定義
 *   - フォーム入力の型定義
 *   - レイアウト設定の型定義
 * ====================================================
 */

/**
 * 個別のQRコードデータ
 */
export interface QRCodeData {
  boxId: string;       // 8文字のBase62 ID
  faceId: string;      // F1, F2, ...
  checksum: string;    // 4文字のCRC-16
  fullUrl: string;     // fujin://...
}

/**
 * QRコードのセット（1つの箱分）
 */
export interface QRCodeSet {
  id: string;          // セットのID (UUID)
  boxId: string;       // 箱のID
  qrCodes: QRCodeData[]; // QRコードの配列
  createdAt: Date;     // 生成日時
}

/**
 * QR生成フォームの入力データ
 */
export interface QRGenerationForm {
  faceCount: number;   // QRコードの枚数 (1〜62)
  boxId?: string;      // 指定しない場合は自動生成
  setCount: number;    // 一度に生成するセット数
  layoutType: LayoutType;
  qrSize: number;      // QRコードのサイズ (mm)
  includeText: boolean; // box-idをテキストでも表示するか
}

/**
 * レイアウトタイプ
 */
export type LayoutType = 'A4' | 'Label_24' | 'Label_48' | 'Custom';

/**
 * 印刷レイアウト設定
 */
export interface PrintLayout {
  pageWidth: number;   // mm
  pageHeight: number;  // mm
  margin: number;      // mm
  columns: number;
  rows: number;
  qrSize: number;      // mm
  gap: number;         // mm
}
