/**
 * ====================================================
 * 目的:
 *   - Flutter側との互換性テスト
 * 
 * 処理構造:
 *   - 特定のbox-idとface-idでCRC計算
 *   - バイト列の確認
 *   - CRC値の詳細出力
 * ====================================================
 */

import { crc16 } from 'crc';

export function testCRCCompatibility() {
  console.log("=== CRC-16 互換性テスト ===\n");
  
  // パッケージ情報
  console.log("📦 パッケージ情報:");
  console.log("  - Package: crc");
  console.log("  - Version: 4.3.2");
  console.log("  - Function: crc16() from 'crc' package");
  console.log("  - Algorithm: CRC-16 (IBM/ANSI, polynomial 0x8005)");
  console.log("  - Implementation: Table-driven algorithm");
  console.log("  - Initial value: 0x0000");
  console.log("  - XOR out: 0x0000");
  console.log("  - Reflect input: Yes");
  console.log("  - Reflect output: Yes");
  console.log("  - Source: node_modules/crc/mjs/calculators/crc16.js");
  console.log("");
  
  // Flutter側からの質問にある例
  const boxId = "bHWCBwSb";
  const faceId = "F5";
  const input = boxId + faceId; // "bHWCBwSbF5"
  
  console.log("Input:", input);
  console.log("Input length:", input.length);
  
  // バイト列を16進数で表示
  const bytes = new TextEncoder().encode(input);
  const hexBytes = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join(' ');
  console.log("Input bytes (hex):", hexBytes);
  
  // CRC-16計算
  const crcValue = crc16(input);
  console.log("\nCRC value (decimal):", crcValue);
  console.log("CRC value (hex):", crcValue.toString(16).toUpperCase().padStart(4, '0'));
  console.log("CRC value (hex lowercase):", crcValue.toString(16).toLowerCase().padStart(4, '0'));
  console.log("CRC value (binary):", crcValue.toString(2).padStart(16, '0'));
  
  // 最終的なQRコード
  const finalChecksum = crcValue.toString(16).toUpperCase().padStart(4, '0');
  const qrCode = `fujin://${boxId}/${faceId}/${finalChecksum}`;
  console.log("\nGenerated QR Code:", qrCode);
  
  console.log("\n=== 追加テストケース ===\n");
  
  // 他のテストケース
  const testCases = [
    { boxId: "TEST0001", faceId: "F1" },
    { boxId: "ABC12xyz", faceId: "F1" },
    { boxId: "B7K9M3X2", faceId: "F1" },
    { boxId: "B7K9M3X2", faceId: "F2" },
    { boxId: "B7K9M3X2", faceId: "F6" },
  ];
  
  testCases.forEach(({ boxId, faceId }) => {
    const testInput = boxId + faceId;
    const testCrc = crc16(testInput);
    const testChecksum = testCrc.toString(16).toUpperCase().padStart(4, '0');
    const testQr = `fujin://${boxId}/${faceId}/${testChecksum}`;
    console.log(testQr);
  });
  
  console.log("\n=== crcパッケージ情報 ===");
  console.log("Package: crc v4.3.2");
  console.log("Function: crc16() from 'crc' package");
  console.log("Algorithm: CRC-16 (CCITT標準)");
  
  console.log("\n=== テスト完了 ===");
}
