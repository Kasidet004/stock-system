import React, { useRef } from 'react';
import { createPortal } from 'react-dom';
import { Printer, X, Anchor } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export interface SlipItem {
  id?: string;
  productName: string;
  partNo?: string;
  categoryName?: string;
  brandName?: string;
  warehouseName?: string;
  quantity: number | string;
  unit: string;
  unitCost?: number | string;
  unitSellPrice?: number | string;
  lotNumber?: string;
  reason?: string;
  notes?: string;
}

export interface SlipData {
  type: 'issue' | 'receive';
  documentNo: string;
  date: string;
  warehouseName?: string;
  items?: SlipItem[];
  // Single-item fallback
  productName?: string;
  partNo?: string;
  categoryName?: string;
  brandName?: string;
  quantity?: number | string;
  unit?: string;
  // For Issue:
  recipientName?: string;
  reason?: string;
  // For Receive:
  poNumber?: string;
  lotNumber?: string;
  supplierName?: string;
  unitCost?: number | string;
  unitSellPrice?: number | string;
  notes?: string;
  performedByName?: string;
}

interface PrintSlipModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: SlipData | null;
}

export const PrintSlipModal: React.FC<PrintSlipModalProps> = ({ isOpen, onClose, data }) => {
  const { language } = useLanguage();
  const printRef = useRef<HTMLDivElement>(null);
  const [activeType, setActiveType] = React.useState<'issue' | 'receive'>(data?.type || 'issue');

  React.useEffect(() => {
    if (data?.type) {
      setActiveType(data.type);
    }
  }, [data]);

  if (!isOpen) return null;

  const currentData: SlipData = data || (activeType === 'issue'
    ? {
        type: 'issue',
        documentNo: 'ISS-20261123-0042',
        date: new Date().toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }),
        productName: 'ใบพัดเรือสเตนเลส 3 แฉก 15 นิ้ว (Stainless Steel Propeller 15")',
        partNo: 'PROP-SS-15-3B',
        categoryName: 'อะไหล่ระบบขับเคลื่อน (Propulsion)',
        brandName: 'Yamaha Marine',
        warehouseName: 'คลังสินค้าหลัก ท่าเรือแหลมฉบัง',
        quantity: 2,
        unit: 'ชิ้น',
        recipientName: 'ช่างสมชาย (ฝ่ายซ่อมบำรุงเรือยอชต์)',
        reason: 'เบิกไปเปลี่ยนอะไหล่เรือตรวจการณ์ประจำเดือน',
        performedByName: 'Admin Cirrus Marine',
      }
    : {
        type: 'receive',
        documentNo: 'RCV-PO-2026-0089',
        date: new Date().toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }),
        productName: 'สีกันเพรียงสำหรับท้องเรือ สีน้ำเงิน 5L (Marine Antifouling Paint Blue 5L)',
        partNo: 'JOT-AF-BL-5L',
        categoryName: 'สีและเคมีภัณฑ์ทางน้ำ (Marine Coatings)',
        brandName: 'Jotun',
        warehouseName: 'คลังสินค้าหลัก ท่าเรือแหลมฉบัง',
        quantity: 20,
        unit: 'ถัง',
        poNumber: 'PO-2026-0089',
        lotNumber: 'LOT-202611-01',
        supplierName: 'บริษัท โจตัน พาทีลเลีย ประเทศไทย จำกัด',
        unitCost: 3200,
        unitSellPrice: 4200,
        notes: 'ตรวจรับสภาพสมบูรณ์ พร้อมใบรับรอง COA',
        performedByName: 'เจ้าหน้าที่ตรวจรับพัสดุ',
      });

  const isIssue = (data ? data.type : activeType) === 'issue';

  const handlePrint = () => {
    window.print();
  };

  const titleTh = isIssue ? 'ใบเบิกพัสดุและอะไหล่' : 'ใบตรวจรับพัสดุเข้าคลัง';
  const titleEn = isIssue ? 'GOODS ISSUE SLIP' : 'GOODS RECEIPT SLIP';

  return typeof document !== 'undefined'
    ? createPortal(
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm overflow-y-auto"
        >
          {/* Print-specific style tag to isolate and clean up print view */}
          <style>{`
            @media print {
              body * {
                visibility: hidden;
              }
              #printable-slip, #printable-slip * {
                visibility: visible;
              }
              #printable-slip {
                position: fixed;
                left: 0;
                top: 0;
                width: 100%;
                margin: 0;
                padding: 24px;
                box-shadow: none !important;
                border: none !important;
                background: white !important;
              }
              .no-print {
                display: none !important;
              }
            }
          `}</style>

          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col my-8">
            {/* Top Toolbar (Hidden when printing) */}
            <div className="no-print px-6 py-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                  <Printer className="w-4 h-4 text-sky-400" />
                  <span>{language === 'th' ? 'ตัวอย่างก่อนพิมพ์เอกสาร' : 'Print Document Preview'}</span>
                </div>

                {/* Quick Toggle between Issue & Receive for preview */}
                <div className="hidden sm:flex items-center bg-slate-800 rounded-lg p-0.5 border border-slate-700 text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveType('issue')}
                    className={`px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer ${
                      activeType === 'issue' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    ใบเบิกพัสดุ (Issue)
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveType('receive')}
                    className={`px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer ${
                      activeType === 'receive' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    ใบตรวจรับพัสดุ (Receive)
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-3.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-sky-500/20 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{language === 'th' ? 'สั่งพิมพ์ / บันทึก PDF' : 'Print / Save PDF'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Slip Paper */}
            <div
              id="printable-slip"
              ref={printRef}
              className="p-8 sm:p-10 bg-white text-slate-900 font-sans text-sm space-y-6"
            >
              {/* Slip Header */}
              <div className="border-b-2 border-slate-800 pb-5 flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                    <Anchor className="w-7 h-7 text-sky-400" />
                  </div>
                  <div>
                    <h1 className="text-xl font-black tracking-tight text-slate-900 font-['Plus_Jakarta_Sans',sans-serif]">
                      CIRRUS MARINE CO., LTD.
                    </h1>
                    <p className="text-xs text-slate-500 font-medium">
                      บริษัท เซอร์รัส มารีน จำกัด (ระบบบริหารจัดการคลังพัสดุและสต็อกสินค้า)
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <div className="inline-block px-3 py-1 rounded-md bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 uppercase tracking-wider">
                    {titleEn}
                  </div>
                  <div className="text-sm font-bold text-slate-700 mt-1">{titleTh}</div>
                </div>
              </div>

              {/* Metadata Box */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">เลขที่เอกสาร (Doc No.):</span>
                  <span className="font-mono font-bold text-slate-800">{currentData.documentNo}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">วันที่-เวลา (Date & Time):</span>
                  <span className="font-semibold text-slate-800">{currentData.date}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">คลังสินค้า (Warehouse):</span>
                  <span className="font-semibold text-slate-800">{currentData.warehouseName}</span>
                </div>

                {isIssue ? (
                  <>
                    <div>
                      <span className="text-slate-400 block font-medium">ผู้ขอเบิก (Recipient):</span>
                      <span className="font-bold text-rose-700">{currentData.recipientName || '-'}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-400 block font-medium">เหตุผล / วัตถุประสงค์ (Reason):</span>
                      <span className="font-medium text-slate-700">{currentData.reason || '-'}</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <span className="text-slate-400 block font-medium">เลขที่ใบสั่งซื้อ (PO No.):</span>
                      <span className="font-mono font-bold text-emerald-800">{currentData.poNumber || '-'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">เลขที่ล็อต (Lot No.):</span>
                      <span className="font-mono font-semibold text-slate-800">{currentData.lotNumber || '-'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">ผู้จำหน่าย (Supplier):</span>
                      <span className="font-semibold text-slate-800">{currentData.supplierName || '-'}</span>
                    </div>
                  </>
                )}
              </div>

              {/* Item Table */}
              <div>
                {(() => {
                  const slipItems: SlipItem[] = (currentData.items && currentData.items.length > 0)
                    ? currentData.items
                    : [
                        {
                          productName: currentData.productName || 'สินค้า',
                          partNo: currentData.partNo,
                          categoryName: currentData.categoryName,
                          brandName: currentData.brandName,
                          warehouseName: currentData.warehouseName,
                          quantity: currentData.quantity || 1,
                          unit: currentData.unit || 'ชิ้น',
                          unitCost: currentData.unitCost,
                          unitSellPrice: currentData.unitSellPrice,
                          lotNumber: currentData.lotNumber,
                          notes: currentData.notes,
                        },
                      ];

                  const totalQuantity = slipItems.reduce((acc, it) => acc + (Number(it.quantity) || 0), 0);
                  const hasUnitCost = slipItems.some((it) => it.unitCost !== undefined && Number(it.unitCost) > 0);
                  const totalCost = hasUnitCost
                    ? slipItems.reduce((acc, it) => acc + (Number(it.quantity) || 0) * (Number(it.unitCost) || 0), 0)
                    : 0;

                  return (
                    <table className="w-full text-left border-collapse border border-slate-300 text-xs">
                      <thead>
                        <tr className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-300">
                          <th className="py-2 px-2.5 border-r border-slate-300 text-center w-10">#</th>
                          <th className="py-2 px-2.5 border-r border-slate-300 w-28 font-mono">รหัสพัสดุ</th>
                          <th className="py-2 px-2.5 border-r border-slate-300">รายการพัสดุ / รายละเอียด</th>
                          <th className="py-2 px-2.5 border-r border-slate-300 w-24">หมวด / ยี่ห้อ</th>
                          {hasUnitCost && (
                            <th className="py-2 px-2.5 border-r border-slate-300 text-right w-20">ทุน/หน่วย</th>
                          )}
                          <th className="py-2 px-2.5 border-r border-slate-300 text-right w-20">จำนวน</th>
                          <th className="py-2 px-2.5 text-center w-16">หน่วย</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {slipItems.map((item, index) => (
                          <tr key={item.id || index} className="border-b border-slate-200">
                            <td className="py-2.5 px-2.5 text-center border-r border-slate-200 font-medium text-slate-500">
                              {index + 1}
                            </td>
                            <td className="py-2.5 px-2.5 border-r border-slate-200 font-mono font-semibold text-slate-800">
                              {item.partNo || '-'}
                            </td>
                            <td className="py-2.5 px-2.5 border-r border-slate-200 font-medium text-slate-900">
                              <div className="font-bold">{item.productName}</div>
                              {(item.lotNumber || item.notes) && (
                                <div className="text-[10px] text-slate-500 mt-0.5 space-x-2">
                                  {item.lotNumber && <span className="font-mono bg-slate-100 px-1 rounded">Lot: {item.lotNumber}</span>}
                                  {item.notes && <span>{item.notes}</span>}
                                </div>
                              )}
                            </td>
                            <td className="py-2.5 px-2.5 border-r border-slate-200 text-slate-600 text-[11px]">
                              <div>{item.categoryName || '-'}</div>
                              {item.brandName && <div className="text-[10px] text-slate-400">({item.brandName})</div>}
                            </td>
                            {hasUnitCost && (
                              <td className="py-2.5 px-2.5 text-right border-r border-slate-200 font-mono text-[11px] text-slate-700">
                                {item.unitCost ? `฿${Number(item.unitCost).toLocaleString()}` : '-'}
                              </td>
                            )}
                            <td className="py-2.5 px-2.5 text-right border-r border-slate-200 font-mono font-bold text-sm text-slate-900">
                              {isIssue ? `-${item.quantity}` : `+${item.quantity}`}
                            </td>
                            <td className="py-2.5 px-2.5 text-center font-medium text-slate-600">
                              {item.unit}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="bg-slate-50 font-bold border-t border-slate-300 text-slate-900">
                          <td colSpan={hasUnitCost ? 5 : 4} className="py-2 px-3 text-right border-r border-slate-300">
                            รวมทั้งสิ้น ({slipItems.length} รายการ):
                          </td>
                          <td className="py-2 px-2.5 text-right font-mono text-sm border-r border-slate-300 text-sky-800">
                            {isIssue ? `-${totalQuantity}` : `+${totalQuantity}`}
                          </td>
                          <td className="py-2 px-2.5 text-center text-xs text-slate-500">
                            {slipItems[0]?.unit || 'หน่วย'}
                          </td>
                        </tr>
                        {hasUnitCost && totalCost > 0 && (
                          <tr className="bg-emerald-50/60 font-bold border-t border-emerald-200 text-emerald-950">
                            <td colSpan={5} className="py-1.5 px-3 text-right border-r border-emerald-200 text-xs">
                              มูลค่ารวมต้นทุนรับเข้า:
                            </td>
                            <td colSpan={2} className="py-1.5 px-3 text-right font-mono text-sm text-emerald-800">
                              ฿{totalCost.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </td>
                          </tr>
                        )}
                      </tfoot>
                    </table>
                  );
                })()}
              </div>

              {/* Remarks Note */}
              <div className="text-xs text-slate-500 flex items-start gap-1.5 p-3 rounded-lg bg-slate-50 border border-slate-100">
                <span className="font-semibold text-slate-700 shrink-0">ข้อกำหนด:</span>
                <span>
                  เอกสารนี้พิมพ์จากระบบจัดการคลังพัสดุอัตโนมัติของ Cirrus Marine Co., Ltd.
                  กรุณาตรวจสอบสภาพพัสดุและจำนวนให้ถูกต้องก่อนลงนามรับ-ส่งมอบ
                </span>
              </div>

              {/* 3 Signature Blocks */}
              <div className="pt-6 grid grid-cols-3 gap-6 text-center text-xs">
                {/* Column 1: Requester / Deliverer */}
                <div className="border border-slate-300 rounded-xl p-3.5 flex flex-col justify-between h-32">
                  <div className="font-semibold text-slate-700">
                    {isIssue ? 'ผู้ขอเบิกพัสดุ (Requester)' : 'ผู้ส่งมอบสินค้า (Shipper)'}
                  </div>
                  <div className="border-b border-dashed border-slate-400 w-3/4 mx-auto my-2"></div>
                  <div className="text-[11px] text-slate-500">
                    <div>(......................................................)</div>
                    <div className="mt-1">วันที่ ......./......./............</div>
                  </div>
                </div>

                {/* Column 2: Warehouse Keeper */}
                <div className="border border-slate-300 rounded-xl p-3.5 flex flex-col justify-between h-32">
                  <div className="font-semibold text-slate-700">
                    {isIssue ? 'ผู้จ่ายพัสดุ (Storekeeper)' : 'ผู้ตรวจรับของ (Receiver)'}
                  </div>
                  <div className="border-b border-dashed border-slate-400 w-3/4 mx-auto my-2"></div>
                  <div className="text-[11px] text-slate-500">
                    <div>(......................................................)</div>
                    <div className="mt-1">วันที่ ......./......./............</div>
                  </div>
                </div>

                {/* Column 3: Supervisor / Approver */}
                <div className="border border-slate-300 rounded-xl p-3.5 flex flex-col justify-between h-32">
                  <div className="font-semibold text-slate-700">
                    หัวหน้างาน / ผู้อนุมัติ (Approver)
                  </div>
                  <div className="border-b border-dashed border-slate-400 w-3/4 mx-auto my-2"></div>
                  <div className="text-[11px] text-slate-500">
                    <div>(......................................................)</div>
                    <div className="mt-1">วันที่ ......./......./............</div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="border-t border-slate-200 pt-3 flex items-center justify-between text-[10px] text-slate-400">
                <span>บันทึกโดย: {currentData.performedByName || 'System Operator'}</span>
                <span>Cirrus Marine Stock Management System • ISO 9001 Inventory Control</span>
              </div>
            </div>
          </div>
        </div>,
        document.body,
      )
    : null;
};
