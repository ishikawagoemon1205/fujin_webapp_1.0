/**
 * ====================================================
 * 目的:
 *   - QRコードの生成・検証ユーティリティ関数群
 * 
 * 処理構造:
 *   - box-id生成 (Base62, 8文字)
 *   - face-id生成 (F + Base62)
 *   - checksum計算 (CRC-16)
 *   - QRコード文字列組み立て
 *   - バリデーション
 * ====================================================
 */

import { crc16 } from 'crc';
import type { QRCodeData, QRCodeSet } from '../types/qr.types';

const BASE62_CHARS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * 8文字のBase62形式でbox-idを生成する
 * 
 * @returns 生成されたbox-id (例: "B7K9M3X2")
 */
export function generateBoxId(): string {
  return Array.from({ length: 8 }, () => 
    BASE62_CHARS[Math.floor(Math.random() * BASE62_CHARS.length)]
  ).join('');
}

/**
 * face-idを生成する (F1, F2, ..., F9, FA, FB, ...)
 * 
 * @param index - 面の番号 (1から開始)
 * @returns 生成されたface-id (例: "F1", "FA")
 */
export function generateFaceId(index: number): string {
  if (index < 1 || index > 62) {
    throw new Error('Face index must be between 1 and 62');
  }
  
  if (index <= 9) {
    return `F${index}`;
  }
  
  const base62Index = index - 10;
  const base62Char = BASE62_CHARS[base62Index + 10];
  return `F${base62Char}`;
}

/**
 * CRC-16を使用してchecksumを生成する
 * 
 * @param boxId - 箱のID
 * @param faceId - 面のID
 * @returns 4文字の16進数checksum (例: "A3C9")
 */
export function generateChecksum(boxId: string, faceId: string): string {
  const input = boxId + faceId;
  const crcValue = crc16(input);
  return crcValue.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * 単一のQRコードデータを生成する
 * 
 * @param boxId - 箱のID
 * @param faceIndex - 面の番号 (1から開始)
 * @returns QRコードデータ
 */
export function generateQRCode(boxId: string, faceIndex: number): QRCodeData {
  const faceId = generateFaceId(faceIndex);
  const checksum = generateChecksum(boxId, faceId);
  const fullUrl = `fujin://${boxId}/${faceId}/${checksum}`;
  
  return {
    boxId,
    faceId,
    checksum,
    fullUrl,
  };
}

/**
 * QRコードセット（複数面分）を生成する
 * 
 * @param boxId - 箱のID
 * @param faceCount - QRコードの枚数
 * @returns QRコードの配列
 */
export function generateQRCodeSet(boxId: string, faceCount: number): QRCodeData[] {
  return Array.from({ length: faceCount }, (_, i) => 
    generateQRCode(boxId, i + 1)
  );
}

/**
 * 複数のQRコードセットを生成する
 * 
 * @param setCount - 生成するセット数
 * @param faceCount - 各セットのQRコード枚数
 * @returns QRコードセットの配列
 */
export function generateMultipleQRCodeSets(
  setCount: number,
  faceCount: number
): QRCodeSet[] {
  return Array.from({ length: setCount }, () => {
    const boxId = generateBoxId();
    const qrCodes = generateQRCodeSet(boxId, faceCount);
    
    return {
      id: crypto.randomUUID(),
      boxId,
      qrCodes,
      createdAt: new Date(),
    };
  });
}

/**
 * QRコードのフォーマットを検証する
 * 
 * @param qrCode - 検証するQRコードデータ
 * @returns 検証結果
 */
export function validateQRCode(qrCode: QRCodeData): boolean {
  const expectedChecksum = generateChecksum(qrCode.boxId, qrCode.faceId);
  return qrCode.checksum === expectedChecksum;
}

/**
 * QRコード文字列から箱IDを抽出する
 * 
 * @param qrCodeString - QRコード文字列 (例: "fujin://B7K9M3X2/F1/A3C9")
 * @returns 抽出された箱ID、形式が不正な場合はnull
 */
export function extractBoxIdFromQRCode(qrCodeString: string | null): string | null {
  if (!qrCodeString || !qrCodeString.startsWith('fujin://')) {
    return null;
  }
  
  const segments = qrCodeString.split('/');
  return segments.length >= 3 ? segments[2] : null;
}
