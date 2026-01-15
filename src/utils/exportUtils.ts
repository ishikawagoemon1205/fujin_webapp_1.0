/**
 * ====================================================
 * 目的:
 *   - CSV/PDFエクスポート機能
 * 
 * 処理構造:
 *   - CSVフォーマット生成
 *   - ファイルダウンロード処理
 *   - PDFエクスポート (html2canvas + jsPDF)
 * ====================================================
 */

import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import type { QRCodeSet } from '../types/qr.types';

/**
 * QRコードセットをCSV形式に変換する
 * 
 * @param qrCodeSets - QRコードセットの配列
 * @returns CSV文字列
 */
export function generateCSV(qrCodeSets: QRCodeSet[]): string {
  const headers = ['Set ID', 'Box ID', 'Face ID', 'Checksum', 'Full URL', 'Created At'];
  
  const rows = qrCodeSets.flatMap(set =>
    set.qrCodes.map(qr => [
      set.id,
      qr.boxId,
      qr.faceId,
      qr.checksum,
      qr.fullUrl,
      set.createdAt.toISOString(),
    ])
  );
  
  return [
    headers.join(','),
    ...rows.map(row => row.join(',')),
  ].join('\n');
}

/**
 * CSVファイルをダウンロードする
 * 
 * @param qrCodeSets - QRコードセットの配列
 * @param filename - ファイル名
 */
export function downloadCSV(qrCodeSets: QRCodeSet[], filename: string = 'qr-codes.csv'): void {
  const csv = generateCSV(qrCodeSets);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

/**
 * HTML要素をPDFとしてエクスポートする
 * 
 * @param element - PDF化するHTML要素
 * @param filename - ファイル名
 */
export async function generatePDF(
  element: HTMLElement,
  filename: string = 'qr-codes.pdf'
): Promise<void> {
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
  });
  
  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });
  
  const imgWidth = 210;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  
  pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
  pdf.save(filename);
}
