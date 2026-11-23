import ExcelJS from 'exceljs';
import type { ProductSummary } from '../repositories/stock-repository.js';

export interface LowStockReportItem {
  partNo: string;
  partName: string;
  barcode?: string | null;
  categoryName?: string | null;
  brandName?: string | null;
  warehouseName: string;
  quantityOnHand: string;
  reorderPoint: string;
  suggestedReorderQuantity: string;
}

export interface ReportMetadata {
  recipientName: string;
  generatedAt: Date;
  warehouseNames?: string[];
}

/**
 * Escapes characters that Excel might interpret as formulas or commands
 * (=, +, -, @) by prepending a single quote.
 */
export function sanitizeExcelCellValue(val: unknown): unknown {
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (trimmed.length > 0) {
      const firstChar = trimmed.charAt(0);
      if (['=', '+', '-', '@'].includes(firstChar)) {
        return `'${val}`;
      }
    }
  }
  return val;
}

/**
 * Builds an Excel (.xlsx) workbook buffer listing low-stock items with formula injection mitigation.
 */
export async function buildLowStockExcel(
  items: LowStockReportItem[],
  metadata: ReportMetadata,
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Stock System';
  workbook.lastModifiedBy = 'Stock System';
  workbook.created = metadata.generatedAt;
  workbook.modified = metadata.generatedAt;

  const worksheet = workbook.addWorksheet('สินค้าใกล้หมด', {
    views: [{ state: 'frozen', ySplit: 4 }],
  });

  // Title and metadata headers
  worksheet.mergeCells('A1:I1');
  const titleCell = worksheet.getCell('A1');
  titleCell.value = 'รายงานสินค้าสต็อกต่ำกว่าเกณฑ์ (Low Stock Report)';
  titleCell.font = { name: 'Segoe UI', size: 16, bold: true, color: { argb: 'FF1E293B' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left' };
  worksheet.getRow(1).height = 30;

  worksheet.getCell('A2').value = `ผู้รับ: ${sanitizeExcelCellValue(metadata.recipientName)}`;
  worksheet.getCell('A2').font = { name: 'Segoe UI', size: 11, bold: true, color: { argb: 'FF475569' } };

  const formattedDate = metadata.generatedAt.toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' });
  worksheet.getCell('E2').value = `วันที่สร้างรายงาน: ${formattedDate}`;
  worksheet.getCell('E2').font = { name: 'Segoe UI', size: 11, color: { argb: 'FF475569' } };

  // Empty row for spacing
  worksheet.getRow(3).height = 10;

  // Table Headers on row 4
  const headers = [
    { header: 'ลำดับ', key: 'seq', width: 8 },
    { header: 'รหัสสินค้า', key: 'partNo', width: 20 },
    { header: 'ชื่อสินค้า', key: 'partName', width: 32 },
    { header: 'บาร์โค้ด', key: 'barcode', width: 18 },
    { header: 'หมวดหมู่', key: 'categoryName', width: 20 },
    { header: 'ยี่ห้อ', key: 'brandName', width: 18 },
    { header: 'คลังสินค้า', key: 'warehouseName', width: 22 },
    { header: 'ยอดคงเหลือ', key: 'quantityOnHand', width: 16 },
    { header: 'จุดสั่งซื้อ', key: 'reorderPoint', width: 16 },
    { header: 'ยอดสั่งซื้อขั้นต่ำ', key: 'suggestedReorderQuantity', width: 18 },
  ];

  const headerRow = worksheet.getRow(4);
  headers.forEach((h, idx) => {
    const colNumber = idx + 1;
    worksheet.getColumn(colNumber).width = h.width;
    const cell = headerRow.getCell(colNumber);
    cell.value = h.header;
    cell.font = { name: 'Segoe UI', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0F766E' }, // Teal 700
    };
    cell.alignment = { vertical: 'middle', horizontal: idx >= 7 ? 'right' : 'left' };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      bottom: { style: 'medium', color: { argb: 'FF0F766E' } },
      right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    };
  });
  headerRow.height = 24;

  // Data rows starting at row 5
  items.forEach((item, index) => {
    const rowNumber = index + 5;
    const row = worksheet.getRow(rowNumber);

    const rowValues = [
      index + 1,
      sanitizeExcelCellValue(item.partNo),
      sanitizeExcelCellValue(item.partName),
      sanitizeExcelCellValue(item.barcode ?? '-'),
      sanitizeExcelCellValue(item.categoryName ?? '-'),
      sanitizeExcelCellValue(item.brandName ?? '-'),
      sanitizeExcelCellValue(item.warehouseName),
      Number(item.quantityOnHand),
      Number(item.reorderPoint),
      Number(item.suggestedReorderQuantity),
    ];

    rowValues.forEach((val, colIdx) => {
      const cell = row.getCell(colIdx + 1);
      cell.value = val as ExcelJS.CellValue;
      cell.font = { name: 'Segoe UI', size: 10 };
      cell.alignment = {
        vertical: 'middle',
        horizontal: colIdx === 0 ? 'center' : colIdx >= 7 ? 'right' : 'left',
      };
      if (colIdx >= 7) {
        cell.numFmt = '#,##0.000';
      }
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
      };

      // Zebra striping
      if (index % 2 === 1) {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF8FAFC' },
        };
      }
    });

    row.height = 20;
  });

  // Enable Excel AutoFilter dropdown on the header row (row 4) across all columns A to J
  const lowStockLastRow = Math.max(items.length + 4, 4);
  worksheet.autoFilter = `A4:J${lowStockLastRow}`;

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}

export interface StockCatalogExportMetadata {
  exportedBy: string;
  generatedAt: Date;
}

/**
 * Builds an Excel (.xlsx) workbook buffer for the stock catalog on-demand export.
 */
export async function buildStockCatalogExcel(
  items: ProductSummary[],
  metadata: StockCatalogExportMetadata,
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Cirrus Marine Stock System';
  workbook.lastModifiedBy = sanitizeExcelCellValue(metadata.exportedBy) as string;
  workbook.created = metadata.generatedAt;
  workbook.modified = metadata.generatedAt;

  const worksheet = workbook.addWorksheet('รายการสินค้าและสต็อก', {
    views: [{ state: 'frozen', ySplit: 4 }],
  });

  // Title row
  worksheet.mergeCells('A1:M1');
  const titleCell = worksheet.getCell('A1');
  titleCell.value = 'Cirrus Marine - รายงานรายการสินค้าและสต็อกคงเหลือ';
  titleCell.font = { name: 'Segoe UI', size: 16, bold: true, color: { argb: 'FF0F172A' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left' };
  worksheet.getRow(1).height = 30;

  worksheet.getCell('A2').value = `ผู้พิมพ์รายงาน: ${sanitizeExcelCellValue(metadata.exportedBy)}`;
  worksheet.getCell('A2').font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FF475569' } };

  const formattedDate = metadata.generatedAt.toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' });
  worksheet.getCell('G2').value = `วันที่สร้างรายงาน: ${formattedDate}`;
  worksheet.getCell('G2').font = { name: 'Segoe UI', size: 10, color: { argb: 'FF475569' } };

  const normalCount = items.filter((i) => {
    const avail = Number(i.quantityAvailable);
    const reorder = i.reorderPoint !== null ? Number(i.reorderPoint) : null;
    return avail > 0 && (reorder === null || avail > reorder);
  }).length;
  const lowCount = items.filter((i) => {
    const avail = Number(i.quantityAvailable);
    const reorder = i.reorderPoint !== null ? Number(i.reorderPoint) : null;
    return avail > 0 && reorder !== null && avail <= reorder;
  }).length;
  const outCount = items.filter((i) => Number(i.quantityAvailable) <= 0).length;

  worksheet.mergeCells('A3:M3');
  const summaryCell = worksheet.getCell('A3');
  summaryCell.value = `📊 สรุปสถานะสต็อก: ทั้งหมด ${items.length} รายการ | สต็อกปกติ: ${normalCount} รายการ | สินค้าใกล้หมด: ${lowCount} รายการ | สินค้าหมด: ${outCount} รายการ (เปิดใช้งานตัวกรองที่หัวตารางแล้ว - สามารถกดฟิลเตอร์ที่คอลัมน์สถานะสต็อกได้)`;
  summaryCell.font = { name: 'Segoe UI', size: 9.5, italic: true, color: { argb: 'FF0284C7' } };
  summaryCell.alignment = { vertical: 'middle', horizontal: 'left' };
  worksheet.getRow(3).height = 20;

  const headers = [
    { header: 'ลำดับ', key: 'seq', width: 8 },
    { header: 'รหัสสินค้า (Part No)', key: 'partNo', width: 22 },
    { header: 'ชื่อสินค้า / อะไหล่', key: 'partName', width: 34 },
    { header: 'บาร์โค้ด', key: 'barcode', width: 18 },
    { header: 'หมวดหมู่', key: 'categoryName', width: 20 },
    { header: 'แบรนด์', key: 'brandName', width: 18 },
    { header: 'ประเภท', key: 'itemType', width: 14 },
    { header: 'หน่วยนับ', key: 'unitAbbreviation', width: 12 },
    { header: 'คงเหลือ (On Hand)', key: 'quantityOnHand', width: 18 },
    { header: 'ติดจอง (Reserved)', key: 'quantityReserved', width: 18 },
    { header: 'พร้อมใช้ (Available)', key: 'quantityAvailable', width: 18 },
    { header: 'จุดสั่งซื้อ (Reorder)', key: 'reorderPoint', width: 18 },
    { header: 'สถานะสต็อก', key: 'status', width: 16 },
  ];

  const headerRow = worksheet.getRow(4);
  headers.forEach((h, idx) => {
    const colNumber = idx + 1;
    worksheet.getColumn(colNumber).width = h.width;
    const cell = headerRow.getCell(colNumber);
    cell.value = h.header;
    cell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0369A1' }, // Ocean blue
    };
    cell.alignment = { vertical: 'middle', horizontal: idx >= 8 && idx <= 11 ? 'right' : 'left' };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FF94A3B8' } },
      left: { style: 'thin', color: { argb: 'FF94A3B8' } },
      bottom: { style: 'medium', color: { argb: 'FF0284C7' } },
      right: { style: 'thin', color: { argb: 'FF94A3B8' } },
    };
  });
  headerRow.height = 24;

  items.forEach((item, index) => {
    const rowNumber = index + 5;
    const row = worksheet.getRow(rowNumber);

    const onHand = Number(item.quantityOnHand);
    const available = Number(item.quantityAvailable);
    const reorder = item.reorderPoint !== null ? Number(item.reorderPoint) : null;

    let status = 'ปกติ';
    if (available <= 0) {
      status = 'สินค้าหมด';
    } else if (reorder !== null && available <= reorder) {
      status = 'สินค้าใกล้หมด';
    }

    const rowValues = [
      index + 1,
      sanitizeExcelCellValue(item.partNo ?? '-'),
      sanitizeExcelCellValue(item.partName),
      sanitizeExcelCellValue(item.barcode ?? '-'),
      sanitizeExcelCellValue(item.categoryName ?? '-'),
      sanitizeExcelCellValue(item.brandName ?? '-'),
      sanitizeExcelCellValue(item.itemType),
      sanitizeExcelCellValue(item.unitAbbreviation ?? '-'),
      onHand,
      Number(item.quantityReserved),
      available,
      reorder !== null ? reorder : '-',
      status,
    ];

    rowValues.forEach((val, colIdx) => {
      const cell = row.getCell(colIdx + 1);
      cell.value = val as ExcelJS.CellValue;
      cell.font = { name: 'Segoe UI', size: 10 };
      cell.alignment = {
        vertical: 'middle',
        horizontal: colIdx === 0 || colIdx === 12 ? 'center' : colIdx >= 8 && colIdx <= 11 ? 'right' : 'left',
      };
      if (colIdx >= 8 && colIdx <= 10) {
        cell.numFmt = '#,##0.000';
      } else if (colIdx === 11 && typeof val === 'number') {
        cell.numFmt = '#,##0.000';
      }

      cell.border = {
        top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
      };

      if (status === 'สินค้าหมด') {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFFEE2E2' },
        };
      } else if (status === 'สินค้าใกล้หมด') {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFFEF3C7' },
        };
      } else if (index % 2 === 1) {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF8FAFC' },
        };
      }
    });

    row.height = 20;
  });

  // Enable Excel AutoFilter dropdown on the header row (row 4) across all columns A to M
  const catalogLastRow = Math.max(items.length + 4, 4);
  worksheet.autoFilter = `A4:M${catalogLastRow}`;

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}
