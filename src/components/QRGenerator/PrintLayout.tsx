/**
 * ====================================================
 * 目的:
 *   - A4用紙印刷用のレイアウトコンポーネント
 * 
 * 処理構造:
 *   - 印刷用レイアウトの描画
 *   - QRコードの配置
 *   - テキスト情報の表示
 * ====================================================
 */

import { forwardRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import type { QRCodeSet, PrintLayout as PrintLayoutConfig } from '../../types/qr.types';

interface PrintLayoutProps {
  qrCodeSets: QRCodeSet[];
  layout: PrintLayoutConfig;
  includeText: boolean;
}

export const PrintLayout = forwardRef<HTMLDivElement, PrintLayoutProps>(
  ({ qrCodeSets, layout, includeText }, ref) => {
    const mmToPx = (mm: number) => mm * 3.78;
    
    return (
      <div ref={ref} className="print-container">
        {qrCodeSets.map((set) => (
          <div
            key={set.id}
            className="page"
            style={{
              width: `${layout.pageWidth}mm`,
              height: `${layout.pageHeight}mm`,
              padding: `${layout.margin}mm`,
              display: 'grid',
              gridTemplateColumns: `repeat(${layout.columns}, 1fr)`,
              gridTemplateRows: `repeat(${layout.rows}, 1fr)`,
              gap: `${layout.gap}mm`,
              pageBreakAfter: 'always',
              backgroundColor: 'white',
            }}
          >
            {set.qrCodes.map((qr) => (
              <div
                key={qr.faceId}
                className="qr-cell"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px dashed #ccc',
                  padding: '4mm',
                }}
              >
                <QRCodeSVG
                  value={qr.fullUrl}
                  size={mmToPx(layout.qrSize)}
                  level="H"
                  includeMargin={true}
                />
                {includeText && (
                  <div
                    style={{
                      fontSize: '8pt',
                      fontFamily: 'monospace',
                      textAlign: 'center',
                      marginTop: '2mm',
                    }}
                  >
                    <div style={{ fontWeight: 'bold' }}>{qr.boxId}</div>
                    <div style={{ color: '#666' }}>{qr.faceId}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
        
        <style>{`
          @media print {
            * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            
            .page {
              page-break-after: always;
            }
            
            .page:last-child {
              page-break-after: auto;
            }
            
            @page {
              size: A4;
              margin: 0;
            }
          }
        `}</style>
      </div>
    );
  }
);

PrintLayout.displayName = 'PrintLayout';
