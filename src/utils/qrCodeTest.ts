/**
 * ====================================================
 * 目的:
 *   - QRコード生成ロジックのテストとデバッグ
 * 
 * 処理構造:
 *   - テストケース実行
 *   - 生成されたQRコードの検証
 *   - フォーマットチェック
 *   - checksumの正当性確認
 * ====================================================
 */

import { generateBoxId, generateFaceId, generateChecksum, generateQRCode } from './qrCodeUtils';

// 正規表現パターン（仕様書より）
const QR_PATTERN = /^fujin:\/\/[0-9a-zA-Z]{8}\/F[0-9a-zA-Z]\/[0-9A-F]{4}$/;

function validateQRFormat(qrCode: string): boolean {
  return QR_PATTERN.test(qrCode);
}

function validateChecksum(qrCode: string): boolean {
  const match = qrCode.match(/^fujin:\/\/([0-9a-zA-Z]{8})\/(F[0-9a-zA-Z])\/([0-9A-F]{4})$/);
  if (!match) return false;
  
  const [, boxId, faceId, providedChecksum] = match;
  const expectedChecksum = generateChecksum(boxId, faceId);
  
  return providedChecksum === expectedChecksum;
}

function debugQRCode(qrCode: string) {
  console.log("=== QR Code Debug ===");
  console.log("QR Code:", qrCode);
  console.log("Format Valid:", validateQRFormat(qrCode));
  
  const match = qrCode.match(/^fujin:\/\/([0-9a-zA-Z]{8})\/(F[0-9a-zA-Z])\/([0-9A-F]{4})$/);
  if (match) {
    const [, boxId, faceId, checksum] = match;
    console.log("Box ID:", boxId, "(length:", boxId.length, ")");
    console.log("Face ID:", faceId);
    console.log("Checksum:", checksum);
    
    const expectedChecksum = generateChecksum(boxId, faceId);
    console.log("Expected Checksum:", expectedChecksum);
    console.log("Checksum Match:", checksum === expectedChecksum);
  } else {
    console.log("❌ フォーマットが不正です");
  }
  console.log("====================\n");
}

// テストケース実行
export function runQRCodeTests() {
  console.log("🧪 QRコード生成テスト開始\n");
  
  // テスト1: 仕様書のテストケース
  console.log("📝 テスト1: 固定のbox-id");
  const testBoxId1 = "TEST0001";
  const qr1_1 = generateQRCode(testBoxId1, 1);
  const qr1_2 = generateQRCode(testBoxId1, 2);
  debugQRCode(qr1_1.fullUrl);
  debugQRCode(qr1_2.fullUrl);
  
  // テスト2: 別の固定box-id
  console.log("📝 テスト2: 別の固定box-id");
  const testBoxId2 = "ABC12xyz";
  const qr2_1 = generateQRCode(testBoxId2, 1);
  const qr2_2 = generateQRCode(testBoxId2, 2);
  debugQRCode(qr2_1.fullUrl);
  debugQRCode(qr2_2.fullUrl);
  
  // テスト3: ランダムなbox-id
  console.log("📝 テスト3: ランダム生成");
  const randomBoxId = generateBoxId();
  console.log("Generated Box ID:", randomBoxId, "(length:", randomBoxId.length, ")");
  const qr3_1 = generateQRCode(randomBoxId, 1);
  const qr3_2 = generateQRCode(randomBoxId, 2);
  const qr3_3 = generateQRCode(randomBoxId, 3);
  debugQRCode(qr3_1.fullUrl);
  debugQRCode(qr3_2.fullUrl);
  debugQRCode(qr3_3.fullUrl);
  
  // テスト4: face-idのエッジケース
  console.log("📝 テスト4: face-idの範囲テスト");
  const testBoxId4 = "EDGETEST";
  console.log("F1 (1面目):", generateFaceId(1));
  console.log("F9 (9面目):", generateFaceId(9));
  console.log("FA (10面目):", generateFaceId(10));
  console.log("FZ (35面目):", generateFaceId(35));
  console.log("Fa (36面目):", generateFaceId(36));
  console.log("Fz (61面目):", generateFaceId(61));
  console.log("F0 (62面目):", generateFaceId(62));
  
  const qr4_1 = generateQRCode(testBoxId4, 1);
  const qr4_10 = generateQRCode(testBoxId4, 10);
  debugQRCode(qr4_1.fullUrl);
  debugQRCode(qr4_10.fullUrl);
  
  console.log("✅ テスト完了");
}
