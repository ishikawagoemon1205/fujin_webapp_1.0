# 封神QRコード発行システム - 開発仕様書 (React版)

## 📋 目次
1. [プロジェクト概要](#プロジェクト概要)
2. [技術スタック](#技術スタック)
3. [QRコード仕様](#qrコード仕様)
4. [機能仕様](#機能仕様)
5. [開発フェーズ](#開発フェーズ)
6. [UI/UX設計](#uiux設計)
7. [データ連携](#データ連携)
8. [開発ガイドライン](#開発ガイドライン)

---

## プロジェクト概要

### プロジェクト名
**封神QRコード発行システム (Fujin QR Generator)**

### 目的
Flutter版「封神」モバイルアプリで使用するQRコードシールを生成・印刷するためのWebアプリケーション。箱の封印に必要な複数面のQRコードを一括生成し、印刷可能な形式で提供する。

### 背景
Flutter版「封神」アプリは、段ボール箱や封筒の中身を管理するモバイルアプリ。箱の複数面にQRシールを貼ることで封印性を証明する「封神プロトコル」を実装している。このWebアプリは、そのQRコードシールを事前に生成・印刷するための補助ツール。

### ターゲットユーザー
- 封神アプリを使用する個人ユーザー（自宅で印刷）
- 大量のQRシールを事前準備したい事業者
- QRコード管理を効率化したい組織

### モバイルアプリとの関係
```
┌─────────────────────────────┐
│ Flutter版「封神」アプリ     │
│ (箱の管理・QRスキャン)      │
│                             │
│ - 封印する (QRスキャン)     │
│ - 確認する                  │
│ - 開封する                  │
└──────────┬──────────────────┘
           │
           │ QRコードシールが必要
           │
           v
┌─────────────────────────────┐
│ React版 QR発行システム      │
│ (このプロジェクト)          │
│                             │
│ - QRコード一括生成          │
│ - 印刷レイアウト最適化      │
│ - CSV/PDFエクスポート       │
│ - Firebase連携(オプション)  │
└─────────────────────────────┘
```

---

## 技術スタック

### フロントエンド
- **Framework**: React 18+
- **Language**: TypeScript
- **Build Tool**: Vite
- **State Management**: Zustand または Jotai
- **Routing**: React Router v6
- **Styling**: TailwindCSS + shadcn/ui
- **QR Code Generation**: qrcode.react
- **PDF Generation**: jsPDF + html2canvas
- **Print Layout**: react-to-print

### バックエンド (オプション)
- **Firebase Firestore**: QRコード事前登録用データベース
- **Firebase Storage**: 将来的な拡張用
- **完全クライアントサイド**: Firebaseなしでも動作可能

### 開発ツール
- **バージョン管理**: Git / GitHub
- **Package Manager**: npm
- **Linter**: ESLint
- **Formatter**: Prettier
- **Testing**: Vitest

### 推奨パッケージ
```bash
npm install react react-dom typescript
npm install @vitejs/plugin-react
npm install zustand
npm install react-router-dom
npm install tailwindcss postcss autoprefixer
npm install qrcode.react
npm install jspdf html2canvas
npm install react-to-print
npm install crc
npm install firebase # オプション
```

---

## QRコード仕様

### フォーマット定義
封神アプリとの互換性を保つため、以下のフォーマットに厳密に従う必要があります。

```
fujin://{box-id}/{face-id}/{checksum}
```

### 各要素の詳細

#### 1. box-id (8文字)
- **文字セット**: Base62 (`0-9a-zA-Z`)
- **長さ**: 固定8文字
- **例**: `B7K9M3X2`, `A1C4E8F2`

**TypeScript実装例**:
```typescript
const BASE62_CHARS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function generateBoxId(): string {
  return Array.from({ length: 8 }, () => 
    BASE62_CHARS[Math.floor(Math.random() * BASE62_CHARS.length)]
  ).join('');
}
```

#### 2. face-id
- **フォーマット**: `F` + 番号 (F1, F2, F3, ..., F9, FA, FB, ...)
- **範囲**: F1〜F9, FA〜FZ, Fa〜Fz (最大62面まで対応可能)
- **推奨**: 通常は F1〜F6 (箱の6面分)

**TypeScript実装例**:
```typescript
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
```

#### 3. checksum (4文字)
- **アルゴリズム**: CRC-16
- **入力**: `box-id` + `face-id` の結合文字列
- **出力**: 16進数大文字4桁 (例: `A3C9`, `B8D1`)

**TypeScript実装例**:
```typescript
import crc from 'crc';

export function generateChecksum(boxId: string, faceId: string): string {
  const input = boxId + faceId;
  const crcValue = crc.crc16(input);
  return crcValue.toString(16).toUpperCase().padStart(4, '0');
}
```

### 完全なQRコード生成関数

```typescript
export interface QRCodeData {
  boxId: string;
  faceId: string;
  checksum: string;
  fullUrl: string;
}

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

export function generateQRCodeSet(boxId: string, faceCount: number): QRCodeData[] {
  return Array.from({ length: faceCount }, (_, i) => 
    generateQRCode(boxId, i + 1)
  );
}
```

### 実例
```
fujin://B7K9M3X2/F1/A3C9
fujin://B7K9M3X2/F2/B8D1
fujin://B7K9M3X2/F3/C2E7
```

---

## 開発フェーズ

### Phase 1: 基本機能 (MVP) 🎯 **現在のターゲット**
**目標**: QRコード生成と印刷の基本機能を実装

#### 実装機能
- [ ] QRコード生成ロジック (box-id, face-id, checksum)
- [ ] 生成フォーム (枚数、セット数入力)
- [ ] プレビュー表示
- [ ] A4用紙印刷レイアウト
- [ ] CSV/PDFエクスポート
- [ ] 基本的なUI/UX (TailwindCSS)

#### 技術的制約
- 完全クライアントサイド (Firebaseなし)
- シンプルなレイアウトのみ (A4のみ)
- ローカルストレージで履歴管理

---

### Phase 2: 高度な機能 � **次期開発**
**目標**: 印刷レイアウトの多様化とFirebase連携

#### 実装機能
- [ ] Firestore連携 (QRコード事前登録)
- [ ] 複数レイアウト対応 (24面/48面ラベルシート)
- [ ] カスタムレイアウト設定
- [ ] バッチ生成 (複数セットを一度に)
- [ ] QRコードデザインカスタマイズ (色、ロゴ)
- [ ] 生成履歴のクラウド保存

---

### Phase 3: エンタープライズ機能 🚀 **将来構想**
**目標**: 業務利用に対応した高度な機能

#### 実装機能
- [ ] ユーザー認証 (Firebase Auth)
- [ ] チーム・組織管理
- [ ] QRコード在庫管理
- [ ] API提供 (外部システム連携)
- [ ] 印刷サービス連携
- [ ] 多言語対応

---

## 機能仕様

### 1. QRコード生成画面

#### 入力項目
```typescript
interface QRGenerationForm {
  // 必須項目
  faceCount: number; // QRコードの枚数 (1〜62)
  
  // オプション項目
  boxId?: string; // 指定しない場合は自動生成
  setCount: number; // 一度に生成するセット数 (デフォルト: 1)
  
  // レイアウト設定
  layoutType: 'A4' | 'Label_24' | 'Label_48' | 'Custom';
  qrSize: number; // QRコードのサイズ (mm)
  includeText: boolean; // box-idをテキストでも表示するか
}
```

#### バリデーション
- `faceCount`: 1以上62以下の整数
- `setCount`: 1以上100以下の整数
- `qrSize`: 10mm以上100mm以下

#### UI例
```tsx
<form>
  <label>
    QRコードの枚数 (箱の面の数):
    <input type="number" min="1" max="62" defaultValue="6" />
    <span className="hint">通常は6枚(箱の6面分)を推奨</span>
  </label>
  
  <label>
    生成するセット数:
    <input type="number" min="1" max="100" defaultValue="1" />
    <span className="hint">複数の箱分をまとめて生成できます</span>
  </label>
  
  <label>
    レイアウト:
    <select>
      <option value="A4">A4用紙 (6面/ページ)</option>
      <option value="Label_24">24面ラベルシート</option>
      <option value="Label_48">48面ラベルシート</option>
      <option value="Custom">カスタム</option>
    </select>
  </label>
  
  <label>
    QRコードサイズ:
    <input type="range" min="10" max="100" defaultValue="30" />
    <span>{qrSize}mm</span>
  </label>
  
  <label>
    <input type="checkbox" defaultChecked />
    box-idをテキストでも表示する
  </label>
  
  <button type="submit">生成する</button>
</form>
```

---

### 2. プレビュー画面

#### 表示内容
```typescript
interface QRCodeSet {
  id: string; // セットのID (UUID)
  boxId: string;
  qrCodes: QRCodeData[];
  createdAt: Date;
}
```

#### UI構成
```tsx
<div className="preview-container">
  {/* ヘッダー */}
  <div className="header">
    <h2>生成されたQRコード</h2>
    <div className="actions">
      <button onClick={handlePrint}>印刷</button>
      <button onClick={handleDownloadPDF}>PDFダウンロード</button>
      <button onClick={handleDownloadCSV}>CSVダウンロード</button>
      <button onClick={handleSaveToFirestore}>Firestoreに保存</button>
    </div>
  </div>
  
  {/* QRコード一覧 */}
  {qrCodeSets.map(set => (
    <div key={set.id} className="qr-set">
      <h3>Box ID: {set.boxId}</h3>
      <div className="qr-grid">
        {set.qrCodes.map(qr => (
          <div key={qr.faceId} className="qr-item">
            <QRCodeSVG value={qr.fullUrl} size={qrSize} />
            {includeText && (
              <div className="qr-text">
                <div className="box-id">{qr.boxId}</div>
                <div className="face-id">{qr.faceId}</div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  ))}
</div>
```

---

### 3. 印刷レイアウト

#### A4用紙レイアウト (推奨)
```typescript
const A4_LAYOUT = {
  pageWidth: 210, // mm
  pageHeight: 297, // mm
  margin: 10, // mm
  columns: 3,
  rows: 2,
  qrSize: 50, // mm
  gap: 10, // mm
};
```

#### React Component例
```tsx
import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { QRCodeSVG } from 'qrcode.react';

interface PrintLayoutProps {
  qrCodeSets: QRCodeSet[];
  layout: typeof A4_LAYOUT;
  includeText: boolean;
}

export const PrintLayout: React.FC<PrintLayoutProps> = ({
  qrCodeSets,
  layout,
  includeText,
}) => {
  const printRef = useRef<HTMLDivElement>(null);
  
  const handlePrint = useReactToPrint({
    content: () => printRef.current,
    pageStyle: `
      @page {
        size: A4;
        margin: ${layout.margin}mm;
      }
      @media print {
        body { -webkit-print-color-adjust: exact; }
      }
    `,
  });
  
  return (
    <>
      <button onClick={handlePrint}>印刷</button>
      
      <div ref={printRef} className="print-container">
        {qrCodeSets.map(set => (
          <div key={set.id} className="page">
            {set.qrCodes.map(qr => (
              <div key={qr.faceId} className="qr-cell">
                <QRCodeSVG value={qr.fullUrl} size={layout.qrSize * 3.78} />
                {includeText && (
                  <div className="qr-text">
                    <div>{qr.boxId}</div>
                    <div>{qr.faceId}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
};
```

---

### 4. エクスポート機能

#### CSV出力
```typescript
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
```

#### PDF出力
```typescript
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export async function generatePDF(
  element: HTMLElement,
  filename: string = 'qr-codes.pdf'
): Promise<void> {
  const canvas = await html2canvas(element, { scale: 2 });
  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  
  const imgWidth = 210;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  
  pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
  pdf.save(filename);
}
```

---



## データ連携

### Firestore連携 (オプション)

#### データ構造
生成したQRコードをFirestoreに事前登録することで、モバイルアプリ側でのバリデーションを強化できます。

```typescript
// Firestore Collection: qr_codes
interface QRCodeDocument {
  boxId: string;
  faceIds: string[]; // ["F1", "F2", "F3", ...]
  qrCodes: {
    faceId: string;
    checksum: string;
    fullUrl: string;
  }[];
  createdAt: FirebaseFirestore.Timestamp;
  status: 'unused' | 'registered' | 'sealed';
  metadata?: {
    generatedBy?: string; // Web app version
    printedAt?: FirebaseFirestore.Timestamp;
  };
}
```

#### 登録処理
```typescript
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db } from './firebase'; // Your Firebase config

export async function saveQRCodeSetToFirestore(
  qrCodeSet: QRCodeSet
): Promise<void> {
  const docData: QRCodeDocument = {
    boxId: qrCodeSet.boxId,
    faceIds: qrCodeSet.qrCodes.map(qr => qr.faceId),
    qrCodes: qrCodeSet.qrCodes.map(qr => ({
      faceId: qr.faceId,
      checksum: qr.checksum,
      fullUrl: qr.fullUrl,
    })),
    createdAt: Timestamp.now(),
    status: 'unused',
    metadata: {
      generatedBy: 'web-app-v1',
    },
  };
  
  await addDoc(collection(db, 'qr_codes'), docData);
}
```

### ローカルストレージ

生成履歴をブラウザに保存

```typescript
interface QRGenerationHistory {
  id: string;
  boxIds: string[];
  faceCount: number;
  createdAt: string;
  exported: boolean;
}

export function saveToLocalStorage(history: QRGenerationHistory): void {
  const existing = JSON.parse(localStorage.getItem('qr_history') || '[]');
  existing.push(history);
  localStorage.setItem('qr_history', JSON.stringify(existing));
}

export function getHistory(): QRGenerationHistory[] {
  return JSON.parse(localStorage.getItem('qr_history') || '[]');
}
```

---

## UI/UX設計

### デザインガイドライン

#### カラーパレット
モバイルアプリと統一感を持たせる

```typescript
const colors = {
  primary: '#3F51B5', // Indigo (封印・信頼感)
  secondary: '#FFC107', // Amber (警告・注意)
  success: '#4CAF50',
  error: '#F44336',
  background: '#FAFAFA',
  surface: '#FFFFFF',
  text: '#212121',
  textSecondary: '#757575',
};
```

#### タイポグラフィ
```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Roboto+Mono&display=swap');

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

.qr-text, .box-id {
  font-family: 'Roboto Mono', 'Courier New', monospace;
}
```

### 画面フロー

```
┌─────────────────┐
│  ホーム画面     │
│  - 新規生成     │
│  - 履歴一覧     │
└────────┬────────┘
         │
         v
┌─────────────────┐
│  生成設定画面   │
│  - 枚数設定     │
│  - レイアウト   │
│  - オプション   │
└────────┬────────┘
         │
         v
┌─────────────────┐
│  プレビュー画面 │
│  - QR表示       │
│  - 印刷/DL      │
└────────┬────────┘
         │
         v
┌─────────────────┐
│  印刷/保存      │
│  - PDF/CSV      │
│  - Firestore    │
└─────────────────┘
```

### レスポンシブ対応

```tsx
// Tailwind CSS classes
<div className="container mx-auto px-4">
  {/* Mobile: 1 column, Tablet: 2 columns, Desktop: 3 columns */}
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    {qrCodes.map(qr => (
      <div key={qr.faceId} className="qr-card">
        {/* QR Code */}
      </div>
    ))}
  </div>
</div>
```

---



## 開発ガイドライン

### コーディング規約

#### 全般
- **処理の中にコメントを入れない** - コメントは逃げ。変数名・関数名で処理内容を表現する
- **変数名・関数名は英語で記述** - 命名で処理内容が理解できるようにする
- **`any`型は禁止** - 必ず適切な型を定義する
- TypeScript公式スタイルガイドに準拠
- ESLint + Prettierを使用
- コードは読みやすさと保守性を最優先
- 型安全性を徹底
- テストカバレッジ: 目標70%以上

#### ファイル冒頭のドキュメントコメント（必須）
すべてのTypeScriptファイルの冒頭に以下の形式でコメントを記載すること。非エンジニアでも概要が理解できるように記述する。

**重要:** 処理構造には具体的な関数名や変数名を記載せず、タイトルレベルで抽象的にまとめること。

```typescript
/**
 * ====================================================
 * 目的:
 *   - このファイルが担う責務を1-2行で簡潔に記述
 * 
 * 処理構造:
 *   - 初期化処理
 *   - データ取得・加工
 *   - UI描画/ビジネスロジック実行
 *   - エラーハンドリング
 * ====================================================
 */
```

**例:**
```typescript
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

import crc from 'crc';

const BASE62_CHARS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function generateBoxId(): string {
  return Array.from({ length: 8 }, () => 
    BASE62_CHARS[Math.floor(Math.random() * BASE62_CHARS.length)]
  ).join('');
}

export function generateChecksum(boxId: string, faceId: string): string {
  const input = boxId + faceId;
  const crcValue = crc.crc16(input);
  return crcValue.toString(16).toUpperCase().padStart(4, '0');
}
```

#### Public APIのドキュメントコメント
すべてのpublic function、class、methodには以下の形式でJSDocコメントを記載する。

```typescript
/**
 * QRコードから箱IDを抽出する
 * 
 * @param qrCode - スキャンされたQRコードの文字列
 * @returns 抽出された箱ID、形式が不正な場合はnull
 */
export function extractBoxIdFromQRCode(qrCode: string | null): string | null {
  if (!qrCode || !qrCode.startsWith('fujin://')) {
    return null;
  }
  
  const segments = qrCode.split('/');
  return segments.length >= 3 ? segments[2] : null;
}
```

### ファイル構造
```
src/
├── components/
│   ├── QRGenerator/
│   │   ├── GeneratorForm.tsx
│   │   ├── QRPreview.tsx
│   │   └── PrintLayout.tsx
│   └── common/
│       ├── Button.tsx
│       └── Input.tsx
├── utils/
│   ├── qrCodeUtils.ts     # QR生成ロジック
│   ├── checksumUtils.ts   # Checksum計算
│   ├── exportUtils.ts     # CSV/PDF出力
│   └── printUtils.ts      # 印刷処理
├── hooks/
│   ├── useQRGenerator.ts
│   └── useFirestore.ts
├── store/
│   └── qrStore.ts         # Zustand store
├── types/
│   └── qr.types.ts
├── config/
│   ├── firebase.ts
│   └── layouts.ts         # 印刷レイアウト定義
├── App.tsx
└── main.tsx
```

### 命名規則
- ファイル: `camelCase.ts` (コンポーネントは `PascalCase.tsx`)
- コンポーネント: `PascalCase`
- 関数・変数: `camelCase`
- 定数: `UPPER_SNAKE_CASE`
- 型・インターフェース: `PascalCase`

---

## 参考資料

### QRコード関連
- QR Code Standard: ISO/IEC 18004
- CRC-16 Algorithm
- qrcode.react: https://www.npmjs.com/package/qrcode.react

### React / TypeScript
- React Documentation: https://react.dev/
- TypeScript Handbook: https://www.typescriptlang.org/docs/
- Vite Documentation: https://vitejs.dev/

### Firebase
- Firebase Web Documentation: https://firebase.google.com/docs/web/setup
- Firestore Security Rules: https://firebase.google.com/docs/firestore/security/get-started

### UI/スタイリング
- TailwindCSS: https://tailwindcss.com/
- shadcn/ui: https://ui.shadcn.com/

---

## 変更履歴
- 2025/12/04: React版として全面改訂
- 2025/12/03: 初版作成 (Flutter版)
