import type { Product, StockMovementItem } from '../types';

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function sanitizeExcelText(val: string): string {
  // Neutralize spreadsheet formula injection (=, +, -, @, tab, CR) on untrusted string cells
  const cleaned = String(val ?? '');
  return /^[=+\-@\t\r]/.test(cleaned) ? `'${cleaned}` : cleaned;
}

function escapeXml(val: string): string {
  // Strip XML 1.0 illegal control characters before escaping
  return val
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function colLetter(colIndexZeroBased: number): string {
  let n = colIndexZeroBased + 1;
  let result = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    result = String.fromCharCode(65 + rem) + result;
    n = Math.floor((n - 1) / 26);
  }
  return result;
}

interface ZipEntry {
  name: string;
  data: Uint8Array;
}

/**
 * Pack UTF-8 XML files into an uncompressed ZIP buffer (.xlsx OpenXML package).
 */
function buildZipStore(entries: ZipEntry[]): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const data = entry.data;
    const crc = crc32(data);

    const local = new Uint8Array(30 + nameBytes.length + data.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x21, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    local.set(nameBytes, 30);
    local.set(data, 30 + nameBytes.length);
    localParts.push(local);

    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x21, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    central.set(nameBytes, 46);
    centralParts.push(central);

    offset += local.length;
  }

  const centralSize = centralParts.reduce((acc, b) => acc + b.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalSize = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalSize);
  let pos = 0;
  for (const part of localParts) {
    out.set(part, pos);
    pos += part.length;
  }
  for (const part of centralParts) {
    out.set(part, pos);
    pos += part.length;
  }
  out.set(eocd, pos);
  return out;
}

type CellSpec =
  | { type: 'str'; value: string; style: number }
  | { type: 'num'; value: number; style: number }
  | { type: 'formula'; formula: string; cachedValue: number; style: number };

interface RowSpec {
  rowNum: number;
  height: number;
  cells: CellSpec[];
}

// Style indices matching stylesXml <cellXfs>
const STYLE = {
  BANNER: 1,
  SUBTITLE: 2,
  HEADER: 3,
  TEXT_EVEN: 4,
  TEXT_ODD: 5,
  CENTER_EVEN: 6,
  CENTER_ODD: 7,
  QTY_EVEN: 8,
  QTY_ODD: 9,
  PRICE_EVEN: 10,
  PRICE_ODD: 11,
  STATUS_NORMAL: 12,
  STATUS_LOW: 13,
  STATUS_OUT: 14,
  TOTAL_LABEL: 15,
  TOTAL_QTY: 16,
  TOTAL_CURRENCY: 17,
} as const;

/**
 * Generate and trigger browser download of a styled, filterable .xlsx stock report.
 * Includes frozen header pane, AutoFilter, color-coded status cells, zebra striping,
 * and dynamic SUBTOTAL(9, ...) totals that update automatically when filtered in Excel.
 */
export function exportProductsToXlsx(items: Product[], filename: string, isEn: boolean): void {
  const headers = isEn
    ? [
        'No.',
        'Part No.',
        'Stock Code',
        'Part Name / Description',
        'Company',
        'Category',
        'Brand',
        'Unit',
        'Return Policy',
        'Unit Price (THB)',
        'On-Hand Qty',
        'Reserved Qty',
        'Available Qty',
        'Stock Value (THB)',
        'Stock Status',
      ]
    : [
        'ลำดับ',
        'รหัสสินค้า (Part No)',
        'รหัสสต็อก (Stock Code)',
        'ชื่อรายการสินค้า',
        'บริษัท',
        'หมวดหมู่',
        'แบรนด์',
        'หน่วยนับ',
        'นโยบายการคืน',
        'ราคาต่อหน่วย (บาท)',
        'คงเหลือในคลัง',
        'จองรอเบิก',
        'พร้อมใช้งานจริง',
        'มูลค่าสต็อก (บาท)',
        'สถานะสต็อก',
      ];

  const formatReturnPolicy = (policy?: string | null): string => {
    switch (policy) {
      case 'full':
        return isEn ? 'Full Return' : 'คืนเต็มจำนวน';
      case 'partial':
        return isEn ? 'Partial Return' : 'คืนบางส่วน';
      case 'container_only':
        return isEn ? 'Container Only' : 'คืนเฉพาะภาชนะ';
      case 'none':
      default:
        return isEn ? 'Consumable' : 'ของสิ้นเปลือง';
    }
  };

  /** Estimate Excel column width (accounts for Thai glyphs + AutoFilter dropdown arrow). */
  const visualLen = (text: string): number => {
    let w = 0;
    for (const ch of text) {
      // Thai combining vowels/tone marks take 0 extra horizontal width
      if (/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/.test(ch)) continue;
      // Wide/uppercase chars slightly wider
      w += /[\u0E00-\u0E7F]/.test(ch) ? 1.05 : /[A-Z0-9]/.test(ch) ? 1.1 : 0.95;
    }
    return Math.ceil(w);
  };

  const minWidths = [9, 20, 20, 32, 26, 20, 18, 12, 18, 20, 18, 16, 18, 21, 16];
  const maxWidths = [10, 26, 26, 52, 38, 34, 28, 16, 22, 24, 20, 18, 20, 24, 20];
  const colWidths = headers.map((h, i) =>
    Math.min(maxWidths[i], Math.max(minWidths[i], visualLen(h) + 6)),
  );
  const lastCol = colLetter(headers.length - 1); // 'O'

  // Summary counts for subtitle bar
  let normalCount = 0;
  let lowCount = 0;
  let outCount = 0;
  let sumOnHand = 0;
  let sumReserved = 0;
  let sumAvailable = 0;
  let sumStockValue = 0;

  for (const p of items) {
    const onHand = Number(p.quantityOnHand || 0) || 0;
    const reserved = Number(p.quantityReserved || 0) || 0;
    const available = Number(p.quantityAvailable ?? p.quantityOnHand ?? 0) || 0;
    const price = Number(p.unitSellPrice || 0) || 0;
    const threshold = p.reorderPoint !== null ? Number(p.reorderPoint) : 5;

    sumOnHand += onHand;
    sumReserved += reserved;
    sumAvailable += available;
    sumStockValue += onHand * price;

    if (available <= 0) outCount += 1;
    else if (available <= threshold) lowCount += 1;
    else normalCount += 1;
  }

  const nowStr = new Date().toLocaleString(isEn ? 'en-US' : 'th-TH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const bannerText = isEn
    ? 'CIRRUS MARINE — INVENTORY & STOCK REPORT'
    : 'CIRRUS MARINE — รายงานสต็อกสินค้าคงคลัง (INVENTORY & STOCK REPORT)';

  const subtitleText = isEn
    ? `Exported: ${nowStr}   |   Total Items: ${items.length}   •   Normal: ${normalCount}   •   Low Stock: ${lowCount}   •   Out of Stock: ${outCount}`
    : `วันที่ออกรายงาน: ${nowStr}   |   สินค้าทั้งหมด: ${items.length} รายการ   •   ปกติ: ${normalCount}   •   ใกล้หมด: ${lowCount}   •   หมดสต็อก: ${outCount}`;

  const rows: RowSpec[] = [];

  // Row 1: Executive Navy Banner
  rows.push({
    rowNum: 1,
    height: 36,
    cells: headers.map((_, idx) => ({
      type: 'str',
      value: idx === 0 ? bannerText : '',
      style: STYLE.BANNER,
    })),
  });

  // Row 2: Export Metadata & Summary
  rows.push({
    rowNum: 2,
    height: 24,
    cells: headers.map((_, idx) => ({
      type: 'str',
      value: idx === 0 ? subtitleText : '',
      style: STYLE.SUBTITLE,
    })),
  });

  // Row 3: Spacer
  rows.push({
    rowNum: 3,
    height: 8,
    cells: [],
  });

  // Row 4: Table Header (AutoFilter anchored here)
  const headerRowNum = 4;
  rows.push({
    rowNum: headerRowNum,
    height: 32,
    cells: headers.map((h) => ({ type: 'str', value: h, style: STYLE.HEADER })),
  });

  // Rows 5..N: Product Data Rows
  const firstDataRow = 5;
  items.forEach((p, idx) => {
    const rNum = firstDataRow + idx;
    const isOdd = idx % 2 === 1;
    const textStyle = isOdd ? STYLE.TEXT_ODD : STYLE.TEXT_EVEN;
    const centerStyle = isOdd ? STYLE.CENTER_ODD : STYLE.CENTER_EVEN;
    const qtyStyle = isOdd ? STYLE.QTY_ODD : STYLE.QTY_EVEN;
    const priceStyle = isOdd ? STYLE.PRICE_ODD : STYLE.PRICE_EVEN;

    const onHand = Number(p.quantityOnHand || 0);
    const reserved = Number(p.quantityReserved || 0);
    const available = Number(p.quantityAvailable ?? p.quantityOnHand ?? 0);
    const price = Number(p.unitSellPrice || 0);
    const safeOnHand = Number.isFinite(onHand) ? onHand : 0;
    const safeReserved = Number.isFinite(reserved) ? reserved : 0;
    const safeAvailable = Number.isFinite(available) ? available : 0;
    const safePrice = Number.isFinite(price) ? price : 0;
    const stockValue = Number((safeOnHand * safePrice).toFixed(2));
    const threshold = p.reorderPoint !== null ? Number(p.reorderPoint) : 5;

    let statusText = isEn ? 'Normal' : 'ปกติ';
    let statusStyle: number = STYLE.STATUS_NORMAL;
    if (safeAvailable <= 0) {
      statusText = isEn ? 'Out of Stock' : 'หมดสต็อก';
      statusStyle = STYLE.STATUS_OUT;
    } else if (safeAvailable <= threshold) {
      statusText = isEn ? 'Low Stock' : 'ใกล้หมด';
      statusStyle = STYLE.STATUS_LOW;
    }

    const policyLabel = formatReturnPolicy(p.returnPolicy);
    const rowStrings = [
      String(idx + 1),
      p.partNo || '-',
      p.barcode || '-',
      p.partName || '-',
      p.companyName || '-',
      p.categoryName || '-',
      p.brandName || '-',
      p.unitAbbreviation || p.unitName || 'EA',
      policyLabel,
    ];
    rowStrings.forEach((s, ci) => {
      const needed = visualLen(s) + 4;
      if (needed > colWidths[ci]) {
        colWidths[ci] = Math.min(maxWidths[ci], needed);
      }
    });

    rows.push({
      rowNum: rNum,
      height: 24,
      cells: [
        { type: 'num', value: idx + 1, style: centerStyle },
        { type: 'str', value: p.partNo || '-', style: textStyle },
        { type: 'str', value: p.barcode || '-', style: textStyle },
        { type: 'str', value: p.partName || '-', style: textStyle },
        { type: 'str', value: p.companyName || '-', style: textStyle },
        { type: 'str', value: p.categoryName || '-', style: textStyle },
        { type: 'str', value: p.brandName || '-', style: textStyle },
        { type: 'str', value: p.unitAbbreviation || p.unitName || 'EA', style: centerStyle },
        { type: 'str', value: policyLabel, style: centerStyle },
        { type: 'num', value: safePrice, style: priceStyle },
        { type: 'num', value: safeOnHand, style: qtyStyle },
        { type: 'num', value: safeReserved, style: qtyStyle },
        { type: 'num', value: safeAvailable, style: qtyStyle },
        { type: 'formula', formula: `J${rNum}*K${rNum}`, cachedValue: stockValue, style: priceStyle },
        { type: 'str', value: statusText, style: statusStyle },
      ],
    });
  });

  const lastDataRow = items.length > 0 ? firstDataRow + items.length - 1 : firstDataRow;
  const totalRowNum = items.length > 0 ? lastDataRow + 1 : firstDataRow + 1;

  // Dynamic SUBTOTAL(9, ...) row (updates automatically when AutoFilter is applied in Excel!)
  if (items.length > 0) {
    rows.push({
      rowNum: totalRowNum,
      height: 26,
      cells: [
        { type: 'str', value: isEn ? `TOTAL (${items.length} items)` : `รวมทั้งหมด (${items.length} รายการ)`, style: STYLE.TOTAL_LABEL },
        { type: 'str', value: '', style: STYLE.TOTAL_LABEL },
        { type: 'str', value: '', style: STYLE.TOTAL_LABEL },
        { type: 'str', value: '', style: STYLE.TOTAL_LABEL },
        { type: 'str', value: '', style: STYLE.TOTAL_LABEL },
        { type: 'str', value: '', style: STYLE.TOTAL_LABEL },
        { type: 'str', value: '', style: STYLE.TOTAL_LABEL },
        { type: 'str', value: '', style: STYLE.TOTAL_LABEL },
        { type: 'str', value: '', style: STYLE.TOTAL_LABEL },
        { type: 'str', value: '', style: STYLE.TOTAL_LABEL },
        { type: 'formula', formula: `SUBTOTAL(9,K${firstDataRow}:K${lastDataRow})`, cachedValue: Number(sumOnHand.toFixed(3)), style: STYLE.TOTAL_QTY },
        { type: 'formula', formula: `SUBTOTAL(9,L${firstDataRow}:L${lastDataRow})`, cachedValue: Number(sumReserved.toFixed(3)), style: STYLE.TOTAL_QTY },
        { type: 'formula', formula: `SUBTOTAL(9,M${firstDataRow}:M${lastDataRow})`, cachedValue: Number(sumAvailable.toFixed(3)), style: STYLE.TOTAL_QTY },
        { type: 'formula', formula: `SUBTOTAL(9,N${firstDataRow}:N${lastDataRow})`, cachedValue: Number(sumStockValue.toFixed(2)), style: STYLE.TOTAL_CURRENCY },
        { type: 'str', value: '', style: STYLE.TOTAL_LABEL },
      ],
    });
  }

  const colsXml = colWidths
    .map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`)
    .join('');

  const sheetDataXml = rows
    .map((row) => {
      const cellsXml = row.cells
        .map((cell, cIdx) => {
          const ref = `${colLetter(cIdx)}${row.rowNum}`;
          if (cell.type === 'num') {
            return `<c r="${ref}" s="${cell.style}"><v>${cell.value}</v></c>`;
          }
          if (cell.type === 'formula') {
            return `<c r="${ref}" s="${cell.style}"><f>${escapeXml(cell.formula)}</f><v>${cell.cachedValue}</v></c>`;
          }
          return `<c r="${ref}" t="inlineStr" s="${cell.style}"><is><t xml:space="preserve">${escapeXml(sanitizeExcelText(cell.value))}</t></is></c>`;
        })
        .join('');
      return `<row r="${row.rowNum}" ht="${row.height}" customHeight="1">${cellsXml}</row>`;
    })
    .join('');

  const mergeRefs = [`A1:${lastCol}1`, `A2:${lastCol}2`];
  if (items.length > 0) {
    mergeRefs.push(`A${totalRowNum}:J${totalRowNum}`);
  }
  const mergeCellsXml = `<mergeCells count="${mergeRefs.length}">${mergeRefs
    .map((ref) => `<mergeCell ref="${ref}"/>`)
    .join('')}</mergeCells>`;

  const autoFilterXml =
    items.length > 0
      ? `<autoFilter ref="A${headerRowNum}:${lastCol}${lastDataRow}"/>`
      : '';

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Cirrus Stock" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`;

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="2">
    <numFmt numFmtId="164" formatCode="#,##0.00"/>
    <numFmt numFmtId="165" formatCode="#,##0.00"/>
  </numFmts>
  <fonts count="8">
    <font><sz val="11"/><color rgb="FF0F172A"/><name val="Calibri"/></font>
    <font><b/><sz val="14"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF1E3A5F"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FF166534"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FF92400E"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FF9F1239"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FF0B192C"/><name val="Calibri"/></font>
  </fonts>
  <fills count="10">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF0B192C"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFEFF6FF"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF1E3A5F"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF8FAFC"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFDCFCE7"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFEF3C7"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFE4E6"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE2E8F0"/></patternFill></fill>
  </fills>
  <borders count="3">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFCBD5E1"/></left>
      <right style="thin"><color rgb="FFCBD5E1"/></right>
      <top style="thin"><color rgb="FFCBD5E1"/></top>
      <bottom style="thin"><color rgb="FFCBD5E1"/></bottom>
      <diagonal/>
    </border>
    <border>
      <left style="thin"><color rgb="FFCBD5E1"/></left>
      <right style="thin"><color rgb="FFCBD5E1"/></right>
      <top style="medium"><color rgb="FF0B192C"/></top>
      <bottom style="double"><color rgb="FF0B192C"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="18">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
    <xf numFmtId="0" fontId="2" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
    <xf numFmtId="0" fontId="3" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="164" fontId="0" fillId="5" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="165" fontId="0" fillId="5" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="4" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="5" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="6" fillId="8" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="7" fillId="9" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="164" fontId="7" fillId="9" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="165" fontId="7" fillId="9" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
  </cellXfs>
</styleSheet>`;

  const sheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews>
    <sheetView tabSelected="1" workbookViewId="0">
      <pane ySplit="${headerRowNum}" topLeftCell="A${firstDataRow}" activePane="bottomLeft" state="frozen"/>
    </sheetView>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="22"/>
  <cols>${colsXml}</cols>
  <sheetData>${sheetDataXml}</sheetData>
  ${autoFilterXml}
  ${mergeCellsXml}
  <pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/>
</worksheet>`;

  const enc = new TextEncoder();
  const zipBytes = buildZipStore([
    { name: '[Content_Types].xml', data: enc.encode(contentTypesXml) },
    { name: '_rels/.rels', data: enc.encode(rootRelsXml) },
    { name: 'xl/workbook.xml', data: enc.encode(workbookXml) },
    { name: 'xl/_rels/workbook.xml.rels', data: enc.encode(workbookRelsXml) },
    { name: 'xl/styles.xml', data: enc.encode(stylesXml) },
    { name: 'xl/worksheets/sheet1.xml', data: enc.encode(sheetXml) },
  ]);

  const blob = new Blob([zipBytes.buffer as ArrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}

function cellStr(ref: string, val: string, style: number): string {
  return `<c r="${ref}" t="inlineStr" s="${style}"><is><t>${escapeXml(sanitizeExcelText(val))}</t></is></c>`;
}

function cellNum(ref: string, val: number, style: number): string {
  const safe = Number.isFinite(val) ? val : 0;
  return `<c r="${ref}" s="${style}"><v>${safe}</v></c>`;
}

function cellFormula(ref: string, formula: string, cached: number, style: number): string {
  const safe = Number.isFinite(cached) ? cached : 0;
  return `<c r="${ref}" s="${style}"><f>${escapeXml(formula)}</f><v>${safe}</v></c>`;
}

/**
 * Generate and trigger browser download of a styled, filterable .xlsx Stock Movement (In/Out) report.
 */
export function exportMovementsToXlsx(
  movements: StockMovementItem[],
  filename: string,
  options: { isEn: boolean; filterSummary?: string },
): void {
  const { isEn, filterSummary } = options;

  const headers = isEn
    ? [
        'No.',
        'Date & Time',
        'Movement Type',
        'Part No.',
        'Item Name',
        'Category',
        'Warehouse / Lot',
        'Inflow (+)',
        'Outflow (-)',
        'Running Balance',
        'Performed By',
        'Notes',
      ]
    : [
        'ลำดับ',
        'วันที่-เวลา',
        'ประเภทรายการ',
        'รหัสสินค้า',
        'ชื่อรายการสินค้า',
        'หมวดหมู่',
        'คลัง / Lot',
        'รับเข้า (+)',
        'จ่ายออก (-)',
        'ยอดคงเหลือสะสม',
        'ผู้ทำรายการ',
        'หมายเหตุ',
      ];

  const colWidths = [8, 20, 18, 18, 34, 22, 22, 15, 15, 16, 20, 34];
  const lastCol = colLetter(headers.length - 1); // 'L'

  let totalInflow = 0;
  let totalOutflow = 0;

  for (const m of movements) {
    const q = Number(m.quantity || 0) || 0;
    if (q > 0) totalInflow += q;
    else if (q < 0) totalOutflow += Math.abs(q);
  }

  const now = new Date();
  const exportTimestamp = now.toLocaleString(isEn ? 'en-US' : 'th-TH', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  const bannerTitle = isEn
    ? 'CIRRUS MARINE — STOCK MOVEMENT REPORT (INFLOW / OUTFLOW)'
    : 'CIRRUS MARINE — รายงานความเคลื่อนไหวสต็อกสินค้า (รับเข้า–จ่ายออก)';

  const filterNote = filterSummary ? `  |  ${filterSummary}` : '';
  const subtitleText = isEn
    ? `Exported: ${exportTimestamp}  |  Records: ${movements.length}  |  Inflow: +${totalInflow.toLocaleString('en-US', { maximumFractionDigits: 3 })}  |  Outflow: -${totalOutflow.toLocaleString('en-US', { maximumFractionDigits: 3 })}${filterNote}`
    : `ส่งออกเมื่อ: ${exportTimestamp}  |  ทั้งหมด: ${movements.length} รายการ  |  รับเข้า: +${totalInflow.toLocaleString('th-TH', { maximumFractionDigits: 3 })}  |  จ่ายออก: -${totalOutflow.toLocaleString('th-TH', { maximumFractionDigits: 3 })}${filterNote}`;

  const headerRowNum = 4;
  const firstDataRow = 5;
  const lastDataRow = movements.length > 0 ? firstDataRow + movements.length - 1 : firstDataRow;
  const totalRowNum = movements.length > 0 ? lastDataRow + 1 : firstDataRow;

  const formatTypeLabel = (type: string): { label: string; style: number } => {
    const t = String(type || '').toLowerCase();
    if (t === 'receipt') return { label: isEn ? 'Receipt' : 'รับเข้าคลัง', style: STYLE.STATUS_NORMAL };
    if (t === 'return' || t === 'sales_return') return { label: isEn ? 'Return' : 'รับคืนพัสดุ', style: STYLE.STATUS_NORMAL };
    if (t === 'sale') return { label: isEn ? 'Sale' : 'ขายสินค้า', style: STYLE.STATUS_OUT };
    if (t === 'issue' || t === 'requisition') return { label: isEn ? 'Issue' : 'เบิกจ่าย', style: STYLE.STATUS_OUT };
    if (t === 'adjustment') return { label: isEn ? 'Adjustment' : 'ปรับปรุงสต็อก', style: STYLE.STATUS_LOW };
    return { label: type || '-', style: STYLE.CENTER_EVEN };
  };

  const rowsXml: string[] = [];

  // Row 1: Title Banner
  rowsXml.push(
    `<row r="1" ht="30" customHeight="1">${cellStr('A1', bannerTitle, STYLE.BANNER)}</row>`,
  );

  // Row 2: Subtitle Summary
  rowsXml.push(
    `<row r="2" ht="20" customHeight="1">${cellStr('A2', subtitleText, STYLE.SUBTITLE)}</row>`,
  );

  // Row 3: Spacer
  rowsXml.push(`<row r="3" ht="8" customHeight="1"/>`);

  // Row 4: Table Headers
  const headerCells = headers
    .map((h, i) => cellStr(`${colLetter(i)}${headerRowNum}`, h, STYLE.HEADER))
    .join('');
  rowsXml.push(`<row r="${headerRowNum}" ht="28" customHeight="1">${headerCells}</row>`);

  // Data Rows
  movements.forEach((m, idx) => {
    const r = firstDataRow + idx;
    const isOdd = idx % 2 === 1;
    const textS = isOdd ? STYLE.TEXT_ODD : STYLE.TEXT_EVEN;
    const centerS = isOdd ? STYLE.CENTER_ODD : STYLE.CENTER_EVEN;
    const qtyS = isOdd ? STYLE.QTY_ODD : STYLE.QTY_EVEN;

    const q = Number(m.quantity || 0) || 0;
    const inflow = q > 0 ? q : 0;
    const outflow = q < 0 ? Math.abs(q) : 0;
    const runningBal = Number(m.itemTotalRunningBalance ?? m.runningBalance ?? 0) || 0;
    const parsedDt = m.createdAt ? new Date(m.createdAt) : null;
    const dt =
      parsedDt && !Number.isNaN(parsedDt.getTime())
        ? parsedDt.toLocaleString(isEn ? 'en-US' : 'th-TH', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          })
        : m.createdAt || '-';

    const typeMeta = formatTypeLabel(m.movementType);
    const whRef = [m.warehouseName || 'Main Warehouse', m.referenceId]
      .filter((v) => v && v !== 'DEFAULT')
      .join(' / ');

    const rowCells = [
      cellNum(`A${r}`, idx + 1, centerS),
      cellStr(`B${r}`, dt, centerS),
      cellStr(`C${r}`, typeMeta.label, typeMeta.style),
      cellStr(`D${r}`, m.partNo || '-', centerS),
      cellStr(`E${r}`, m.partName || '-', textS),
      cellStr(`F${r}`, m.categoryName || '-', textS),
      cellStr(`G${r}`, whRef || 'Main Warehouse', textS),
      cellNum(`H${r}`, inflow, qtyS),
      cellNum(`I${r}`, outflow, qtyS),
      cellNum(`J${r}`, runningBal, qtyS),
      cellStr(`K${r}`, m.performerName || '-', textS),
      cellStr(`L${r}`, m.notes || '-', textS),
    ].join('');

    rowsXml.push(`<row r="${r}" ht="22" customHeight="1">${rowCells}</row>`);
  });

  // Totals Row (dynamic SUBTOTAL(9, ...) updates when AutoFilter is used in Excel)
  if (movements.length > 0) {
    const r = totalRowNum;
    const totalLabel = isEn
      ? `TOTAL (${movements.length} records)`
      : `รวมทั้งหมด (${movements.length} รายการ)`;
    const totalCells = [
      cellStr(`A${r}`, '', STYLE.TOTAL_LABEL),
      cellStr(`B${r}`, '', STYLE.TOTAL_LABEL),
      cellStr(`C${r}`, '', STYLE.TOTAL_LABEL),
      cellStr(`D${r}`, '', STYLE.TOTAL_LABEL),
      cellStr(`E${r}`, '', STYLE.TOTAL_LABEL),
      cellStr(`F${r}`, '', STYLE.TOTAL_LABEL),
      cellStr(`G${r}`, totalLabel, STYLE.TOTAL_LABEL),
      cellFormula(`H${r}`, `SUBTOTAL(9,H${firstDataRow}:H${lastDataRow})`, Number(totalInflow.toFixed(3)), STYLE.TOTAL_QTY),
      cellFormula(`I${r}`, `SUBTOTAL(9,I${firstDataRow}:I${lastDataRow})`, Number(totalOutflow.toFixed(3)), STYLE.TOTAL_QTY),
      cellStr(`J${r}`, '', STYLE.TOTAL_LABEL),
      cellStr(`K${r}`, '', STYLE.TOTAL_LABEL),
      cellStr(`L${r}`, '', STYLE.TOTAL_LABEL),
    ].join('');
    rowsXml.push(`<row r="${r}" ht="26" customHeight="1">${totalCells}</row>`);
  }

  const colsXml = colWidths
    .map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`)
    .join('');

  const sheetDataXml = rowsXml.join('');
  const autoFilterXml =
    movements.length > 0
      ? `<autoFilter ref="A${headerRowNum}:${lastCol}${lastDataRow}"/>`
      : '';
  const mergeCellsXml = `<mergeCells count="2"><mergeCell ref="A1:${lastCol}1"/><mergeCell ref="A2:${lastCol}2"/></mergeCells>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="${isEn ? 'Stock Movements' : 'ประวัติเคลื่อนไหวสต็อก'}" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`;

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="2">
    <numFmt numFmtId="164" formatCode="#,##0.###"/>
    <numFmt numFmtId="165" formatCode="#,##0.00"/>
  </numFmts>
  <fonts count="8">
    <font><sz val="11"/><color rgb="FF1E293B"/><name val="Calibri"/></font>
    <font><b/><sz val="14"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><sz val="10"/><color rgb="FF475569"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF065F46"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF92400E"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF9F1239"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FF0F172A"/><name val="Calibri"/></font>
  </fonts>
  <fills count="10">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF0B192C"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF1F5F9"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF1E3A5F"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF8FAFC"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFD1FAE5"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFEF3C7"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFE4E6"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE2E8F0"/></patternFill></fill>
  </fills>
  <borders count="3">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFE2E8F0"/></left>
      <right style="thin"><color rgb="FFE2E8F0"/></right>
      <top style="thin"><color rgb="FFE2E8F0"/></top>
      <bottom style="thin"><color rgb="FFE2E8F0"/></bottom>
      <diagonal/>
    </border>
    <border>
      <left style="thin"><color rgb="FFCBD5E1"/></left>
      <right style="thin"><color rgb="FFCBD5E1"/></right>
      <top style="medium"><color rgb="FF0B192C"/></top>
      <bottom style="double"><color rgb="FF0B192C"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="18">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
    <xf numFmtId="0" fontId="2" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
    <xf numFmtId="0" fontId="3" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="164" fontId="0" fillId="5" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="165" fontId="0" fillId="5" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="4" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="5" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="6" fillId="8" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="7" fillId="9" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="164" fontId="7" fillId="9" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="165" fontId="7" fillId="9" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
  </cellXfs>
</styleSheet>`;

  const sheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews>
    <sheetView tabSelected="1" workbookViewId="0">
      <pane ySplit="${headerRowNum}" topLeftCell="A${firstDataRow}" activePane="bottomLeft" state="frozen"/>
    </sheetView>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="22"/>
  <cols>${colsXml}</cols>
  <sheetData>${sheetDataXml}</sheetData>
  ${autoFilterXml}
  ${mergeCellsXml}
  <pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/>
</worksheet>`;

  const enc = new TextEncoder();
  const zipBytes = buildZipStore([
    { name: '[Content_Types].xml', data: enc.encode(contentTypesXml) },
    { name: '_rels/.rels', data: enc.encode(rootRelsXml) },
    { name: 'xl/workbook.xml', data: enc.encode(workbookXml) },
    { name: 'xl/_rels/workbook.xml.rels', data: enc.encode(workbookRelsXml) },
    { name: 'xl/styles.xml', data: enc.encode(stylesXml) },
    { name: 'xl/worksheets/sheet1.xml', data: enc.encode(sheetXml) },
  ]);

  const blob = new Blob([zipBytes.buffer as ArrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}
