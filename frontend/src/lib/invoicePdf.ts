import type {
  InventoryRequestDetail,
  InventoryCompanyItem,
  SalePaymentRecord,
} from '../types';

interface CompanyBankFallback {
  accountName: string;
  accountNo: string;
  swift: string;
  bankName: string;
  branch: string;
  bankAddress: string;
  defaultTaxId?: string;
  defaultAddress?: string;
  defaultEmails?: string[];
  defaultTelFax?: string;
}

const COMPANY_BANK_DEFAULTS: Record<string, CompanyBankFallback> = {
  M: {
    accountName: 'CIRRUS MARINE CO., LTD.',
    accountNo: '264-4-50132-8 (Savings Account)',
    swift: 'BKKBTHBK',
    bankName: 'Bangkok Bank Public Company Limited',
    branch: 'Phuket Branch',
    bankAddress: '22 Phangnga Rd., Tambon Talat Yai, Mueang Phuket District, Phuket 83000',
    defaultTaxId: '0835550008982',
    defaultAddress: '58/24 Moo 6, Thepkasattri Rd., Ratsada, Muang, Phuket 83000',
    defaultEmails: [
      'Email: lawrenceleow@gmail.com   M: +66 (0)81 539 4350',
      'Email: cirruscooling@gmail.com   M: +66 (0)82 423 0616-17',
    ],
    defaultTelFax: 'Tel: +66(0)76-601184  Fax: +66(0)76-601185',
  },
  A: {
    accountName: 'CIRRUS AIR CONDITIONING & REFRIGERATION CO., LTD.',
    accountNo: '264-4-50133-6 (Savings Account)',
    swift: 'BKKBTHBK',
    bankName: 'Bangkok Bank Public Company Limited',
    branch: 'Phuket Branch',
    bankAddress: '22 Phangnga Rd., Tambon Talat Yai, Mueang Phuket District, Phuket 83000',
    defaultAddress: '58/23 Moo 6, Thepkasattri Rd., Ratsada, Muang, Phuket 83000',
    defaultTelFax: 'Tel: +66(0)76-601184  Fax: +66(0)76-601185',
  },
  S: {
    accountName: 'CIRRUS MARINE SERVICES CO., LTD.',
    accountNo: '886-217160-5 (Savings Account)',
    swift: 'SICOTHBK',
    bankName: 'Siam Commercial Bank Plc.',
    branch: 'Phuket Boat Lagoon Sub Branch',
    bankAddress: '14/1 Moo.2, Thepkasattri Rd., Tambon Koh Kaew, Mueang Phuket, Phuket 83000',
    defaultTaxId: '0835560018123',
    defaultAddress: '58/24 Moo 6, Thepkasattri Rd., Ratsada, Muang, Phuket 83000',
    defaultTelFax: 'Tel: +66(0)76-601184  Fax: +66(0)76-601185',
  },
};

function escapeHtml(val: string | null | undefined): string {
  if (!val) return '';
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatMoney(val: string | number | null | undefined): string {
  const num = Number(val ?? 0);
  if (!Number.isFinite(num)) return '0.00';
  return num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatQty2(val: string | number | null | undefined): string {
  const num = Number(val ?? 0);
  if (!Number.isFinite(num)) return '0.00';
  const hasThirdDecimal = Math.abs(num * 100 - Math.round(num * 100)) > 1e-6;
  return num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: hasThirdDecimal ? 3 : 2,
  });
}

function formatDateShortYY(iso?: string | null): string {
  if (!iso) return '-';
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (m) return `${m[3]}/${m[2]}/${m[1].slice(2)}`;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(2);
  return `${dd}/${mm}/${yy}`;
}

function intToEnglishWords(n: number): string {
  if (n === 0) return 'zero';
  const ones = [
    '', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
    'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
    'seventeen', 'eighteen', 'nineteen',
  ];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const scales = ['', 'thousand', 'million', 'billion'];

  const under1000 = (num: number): string => {
    const parts: string[] = [];
    if (num >= 100) {
      parts.push(`${ones[Math.floor(num / 100)]} hundred`);
      num %= 100;
    }
    if (num >= 20) {
      const t = tens[Math.floor(num / 10)];
      const o = ones[num % 10];
      parts.push(o ? `${t}-${o}` : t);
    } else if (num > 0) {
      parts.push(ones[num]);
    }
    return parts.join(' ');
  };

  const chunks: string[] = [];
  let rem = Math.floor(Math.abs(n));
  let scaleIdx = 0;
  while (rem > 0) {
    const chunk = rem % 1000;
    if (chunk > 0) {
      const w = under1000(chunk);
      chunks.unshift(scales[scaleIdx] ? `${w} ${scales[scaleIdx]}` : w);
    }
    rem = Math.floor(rem / 1000);
    scaleIdx += 1;
  }
  return chunks.join(' ');
}

function amountToEnglishBahtWords(amount: number): string {
  const safe = Number.isFinite(amount) && amount >= 0 ? amount : 0;
  const totalSatang = Math.round(safe * 100);
  const baht = Math.floor(totalSatang / 100);
  const satang = totalSatang % 100;
  if (baht === 0 && satang === 0) return '(zero BAHT).';
  if (satang === 0) return `(${intToEnglishWords(baht)} BAHT).`;
  if (baht === 0) return `(${intToEnglishWords(satang)} SATANG).`;
  return `(${intToEnglishWords(baht)} BAHT and ${intToEnglishWords(satang)} SATANG).`;
}

function getStatusWatermark(status: string): string | null {
  switch (status.toLowerCase()) {
    case 'pending':
      return 'PENDING APPROVAL';
    case 'rejected':
      return 'REJECTED';
    case 'expired':
      return 'EXPIRED';
    default:
      return null;
  }
}

/**
 * Opens an A4 print-ready TAX INVOICE / DELIVERY ORDER matching the official
 * Cirrus Group printed layout (teal #85B4BC header, 2 rounded info cards,
 * full-height 5-column table, Bank Details, totals, and 4 signature boxes).
 */
export function openSaleInvoicePdfPreview(
  sale: InventoryRequestDetail,
  company?: InventoryCompanyItem | null,
  options?: { depositPaid?: number },
): void {
  const win = window.open('', '_blank', 'width=960,height=1100');
  if (!win) {
    window.alert('เบราว์เซอร์บล็อกหน้าต่างป๊อปอัป กรุณาอนุญาตป๊อปอัปเพื่อเปิดตัวอย่าง PDF');
    return;
  }

  const origin = window.location.origin;
  const logoUrl = company?.logoUrl || `${origin}/cirrus-group-logo.png`;
  const companyCode = (company?.code || sale.companyCode || 'M').toUpperCase();
  const bankInfo = COMPANY_BANK_DEFAULTS[companyCode] || COMPANY_BANK_DEFAULTS.M;

  const companyName = company?.name || sale.companyName || bankInfo.accountName;
  const companyTaxId = company?.taxId || bankInfo.defaultTaxId || '-';
  const companyAddress = company?.address || bankInfo.defaultAddress || '';
  const companyTelLine = company?.tel ? `Tel: ${company.tel}` : (bankInfo.defaultTelFax || '');
  const companyEmailLines =
    bankInfo.defaultEmails && companyCode === 'M'
      ? bankInfo.defaultEmails
      : company?.email
        ? [`Email: ${company.email}`]
        : [];

  const docNo = sale.invoiceNo || sale.docNo;
  const watermark = getStatusWatermark(sale.status);

  const lines = sale.lines || [];
  const computedSubtotal = lines.reduce(
    (sum, l) =>
      sum + Number(l.lineTotal ?? Number(l.quantity) * Number(l.soldPrice ?? l.unitPriceSnapshot ?? 0)),
    0,
  );
  const subtotalNum = sale.totals ? Number(sale.totals.linesSubtotal) : computedSubtotal;
  const discountNum = sale.totals ? Number(sale.totals.discountAmount) : 0;
  const cardFeeNum = sale.totals ? Number(sale.totals.cardFeeAmount) : 0;
  const depositNum =
    options?.depositPaid !== undefined && Number.isFinite(options.depositPaid) && options.depositPaid > 0
      ? Math.round(options.depositPaid * 100) / 100
      : 0;
  const netBeforeVat = Math.max(0, Math.round((subtotalNum - discountNum + cardFeeNum - depositNum) * 100) / 100);
  const vatNum = 0;
  const grandTotalNum =
    depositNum > 0
      ? netBeforeVat + vatNum
      : sale.totals
        ? Number(sale.totals.grandTotal)
        : netBeforeVat + vatNum;
  const amountWords = amountToEnglishBahtWords(grandTotalNum);

  const issueDateStr = formatDateShortYY(sale.createdAt);
  const dueDateStr = formatDateShortYY(sale.dueDate || sale.dueAt || sale.createdAt);
  const creditDaysNum = sale.creditDays ?? 0;

  const rowsHtml =
    lines.length === 0
      ? `<tr><td colspan="5" style="text-align:center;color:#64748b;padding:24px;">No items</td></tr>`
      : lines
          .map((line, idx) => {
            const unitPrice = Number(line.soldPrice ?? line.unitPriceSnapshot ?? 0);
            const discPct = Number(line.discountPercent ?? 0);
            const lineAmount =
              line.lineNet !== undefined && line.lineNet !== null
                ? Number(line.lineNet)
                : Number(line.quantity) * unitPrice * (1 - discPct / 100);
            const descLine =
              discPct > 0
                ? `${escapeHtml(line.partName)} <span class="disc-tag">(Disc ${discPct}%)</span>`
                : escapeHtml(line.partName);
            return `
              <tr class="item-row">
                <td class="c-center">${idx + 1}</td>
                <td>${descLine}</td>
                <td class="c-qty">
                  <div class="c-qty-inner">
                    <span class="qty-num">${formatQty2(line.quantity)}</span>
                    <span class="qty-unit">${escapeHtml(line.unitName || 'EA')}</span>
                  </div>
                </td>
                <td class="c-right">${formatMoney(unitPrice)}</td>
                <td class="c-right">${formatMoney(lineAmount)}</td>
              </tr>
            `;
          })
          .join('');

  const html = `<!doctype html>
<html lang="th">
<head>
  <meta charset="utf-8" />
  <title>TAX INVOICE ${escapeHtml(docNo)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 portrait; margin: 10mm 13mm; }
    * { box-sizing: border-box; }
    html, body {
      margin: 0; padding: 0; background: #e2e8f0; color: #111827;
      font-family: 'Times New Roman', 'Noto Sans Thai', Georgia, serif;
      -webkit-print-color-adjust: exact; print-color-adjust: exact;
    }
    .toolbar {
      position: sticky; top: 0; z-index: 20; background: #0B192C; color: #fff;
      padding: 10px 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px;
      font-family: 'Noto Sans Thai', -apple-system, sans-serif;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.2);
    }
    .toolbar-title { font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 8px; }
    .toolbar-badge {
      font-family: monospace; background: rgba(133, 180, 188, 0.25);
      border: 1px solid rgba(133, 180, 188, 0.55); color: #bae6fd;
      padding: 2px 8px; border-radius: 6px; font-size: 12px;
    }
    .toolbar-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .mode-group {
      display: inline-flex; background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 8px; padding: 2px; gap: 2px;
    }
    .mode-btn {
      border: none; border-radius: 6px; padding: 5px 10px; font-family: inherit;
      font-size: 12px; font-weight: 600; cursor: pointer; background: transparent; color: #cbd5e1;
      transition: all 0.15s ease;
    }
    .mode-btn:hover { color: #fff; background: rgba(255, 255, 255, 0.08); }
    .mode-btn.active { background: #fff; color: #0B192C; }
    .btn { border: none; border-radius: 8px; padding: 7px 14px; font-family: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
    .btn-primary { background: #0284c7; color: #fff; }
    .btn-primary:hover { background: #0369a1; }
    .btn-secondary { background: rgba(255, 255, 255, 0.12); color: #fff; border: 1px solid rgba(255, 255, 255, 0.25); }
    .btn-secondary:hover { background: rgba(255, 255, 255, 0.2); }

    .sheet {
      position: relative; width: 210mm; min-height: 297mm; margin: 18px auto;
      background: #fff; padding: 11mm 13mm 10mm;
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.16);
      display: flex; flex-direction: column; overflow: hidden;
    }
    .sheet.hidden-sheet { display: none !important; }
    .sheet.page-break { page-break-after: always; break-after: page; }
    .watermark {
      position: absolute; top: 44%; left: 50%; transform: translate(-50%, -50%) rotate(-28deg);
      font-size: 56px; font-weight: 800; letter-spacing: 0.14em; color: rgba(15, 23, 42, 0.055);
      pointer-events: none; white-space: nowrap; z-index: 0; font-family: 'Noto Sans Thai', sans-serif;
    }
    .content { position: relative; z-index: 1; display: flex; flex-direction: column; flex: 1; }

    /* Top Header */
    .header-top {
      display: flex; align-items: flex-start; gap: 16px;
    }
    .logo-wrap { width: 42%; padding-top: 2px; flex-shrink: 0; }
    .brand-logo { max-width: 100%; height: 90px; object-fit: contain; object-position: left center; display: block; }
    .company-info { flex: 1; min-width: 0; font-size: 12.5px; line-height: 1.4; color: #111827; }
    .company-name { font-size: 15px; font-weight: 700; letter-spacing: 0.02em; margin-bottom: 2px; }
    .company-line { margin-bottom: 1px; }

    /* Title + ORIGINAL + IJ Box */
    .title-row {
      display: flex; align-items: flex-end; justify-content: space-between;
      margin-top: 6px; margin-bottom: 6px;
    }
    .doc-heading {
      font-size: 24px; font-weight: 700; letter-spacing: 0.02em; color: #111827;
      padding-left: 8px; line-height: 1.15;
    }
    .doc-right { text-align: center; min-width: 165px; flex-shrink: 0; }
    .original-tag {
      font-size: 21px; font-weight: 700; color: #B05454; letter-spacing: 0.06em;
      line-height: 1.1; margin-bottom: 4px;
    }
    .invoice-no-box {
      background: #85B4BC; border: 1px solid #1f2937; border-radius: 3px;
      padding: 4px 14px; font-size: 15.5px; font-weight: 700; color: #111827;
      letter-spacing: 0.03em;
    }

    /* Info Cards */
    .info-grid {
      display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; margin-bottom: 8px;
    }
    .info-card {
      border: 1px solid #1f2937; border-radius: 16px; padding: 9px 13px;
      font-size: 12.5px; line-height: 1.48; min-height: 166px; min-width: 0;
    }
    .kv { display: flex; gap: 6px; margin-bottom: 1.5px; }
    .kv-l { font-weight: 700; white-space: nowrap; }
    .kv-v { word-break: break-word; min-width: 0; }
    .terms-title { font-weight: 700; font-size: 13px; margin-top: 6px; margin-bottom: 2px; }
    .terms-body { font-size: 12px; line-height: 1.42; }

    /* Items Table + Totals Unified Border */
    .table-wrap {
      width: 100%; border: 1px solid #1f2937; display: flex; flex-direction: column;
    }
    table.items {
      width: 100%; table-layout: fixed; border-collapse: collapse; font-size: 13px;
    }
    table.items thead th {
      background: #85B4BC; color: #111827; font-weight: 700; font-size: 13px;
      padding: 6px 6px; text-align: center;
      border-bottom: 1px solid #1f2937; border-right: 1px solid #1f2937;
    }
    table.items thead th:last-child { border-right: none; }
    table.items tbody td {
      padding: 5px 7px; vertical-align: top; word-break: break-word;
      border-right: 1px solid #1f2937;
    }
    table.items tbody td:last-child { border-right: none; }
    table.items tbody tr.filler-row td {
      height: 135px;
    }
    .c-center { text-align: center; }
    .c-right { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .c-qty { white-space: nowrap; font-variant-numeric: tabular-nums; }
    .c-qty-inner { display: flex; justify-content: space-between; gap: 5px; }
    .qty-num { text-align: right; flex: 1; }
    .qty-unit { min-width: 24px; text-align: left; }
    .disc-tag { font-size: 11px; color: #047857; font-style: italic; }

    /* Bottom Summary Grid (aligned 66% / 34% with Items Table columns) */
    .bottom-grid {
      display: grid; grid-template-columns: 66% 34%;
      border-top: 1px solid #1f2937;
    }
    .bottom-left {
      display: flex; flex-direction: column; min-width: 0;
      border-right: 1px solid #1f2937;
    }
    .words-bar {
      background: #85B4BC; border-bottom: 1px solid #1f2937;
      padding: 5px 10px; text-align: center; font-size: 12.5px; font-weight: 700;
      min-height: 28px;
    }
    .bank-box {
      padding: 7px 10px; font-size: 11.8px; line-height: 1.44; flex: 1;
    }
    .bank-head { margin-bottom: 3px; }
    .bank-head-title { font-weight: 700; text-decoration: underline; margin-right: 8px; }
    .bank-note-red { color: #B05454; font-size: 11.5px; }
    .bank-row { display: flex; gap: 6px; }
    .bank-l { font-weight: 700; min-width: 90px; flex-shrink: 0; }
    .bank-v { word-break: break-word; min-width: 0; }
    .remarks-line { margin-top: 5px; font-size: 11.5px; }

    .totals-col {
      display: flex; flex-direction: column; font-size: 13px;
    }
    .tot-row {
      display: flex; justify-content: space-between; align-items: center;
      padding: 4.5px 9px; font-variant-numeric: tabular-nums;
    }
    .tot-row.grand {
      background: #85B4BC; border-top: 1px solid #1f2937;
      font-weight: 700; font-size: 14px; padding: 6px 9px; margin-top: auto;
    }

    /* 4 Rounded Signature Boxes */
    .signatures {
      margin-top: 12px; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 7px;
    }
    .sig-card {
      border: 1px solid #1f2937; border-radius: 14px; padding: 8px 8px 7px;
      min-height: 70px; min-width: 0; display: flex; flex-direction: column; justify-content: space-between;
      font-size: 12px;
    }
    .sig-label { font-weight: 700; }
    .sig-name { font-size: 12px; text-align: center; color: #334155; margin: 4px 0; min-height: 16px; word-break: break-word; }
    .sig-date { font-size: 11px; font-weight: 700; white-space: nowrap; }

    .footer-thanks {
      margin-top: 12px; text-align: center; font-size: 13px; font-weight: 700; color: #111827;
    }

    @media print {
      html, body { background: #fff; width: 100%; }
      .toolbar { display: none !important; }
      .sheet {
        width: 100%; max-width: 100%; min-height: 274mm;
        margin: 0; padding: 0 2px; box-shadow: none; overflow: visible;
      }
      .sheet.page-break { page-break-after: always; break-after: page; }
      .sheet:last-of-type { page-break-after: auto; break-after: auto; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div class="toolbar-title">
      <span>ตัวอย่างใบแจ้งหนี้ / ใบส่งของ (A4 PDF Preview)</span>
      <span class="toolbar-badge">${escapeHtml(docNo)}</span>
    </div>
    <div class="toolbar-actions">
      <div class="mode-group" role="group" aria-label="Copy mode">
        <button id="btn-both" class="mode-btn active" onclick="setCopyMode('both')">ทั้งคู่ (ORIGINAL + COPY)</button>
        <button id="btn-original" class="mode-btn" onclick="setCopyMode('original')">เฉพาะ ORIGINAL</button>
        <button id="btn-copy" class="mode-btn" onclick="setCopyMode('copy')">เฉพาะ COPY</button>
      </div>
      <button class="btn btn-primary" onclick="window.print()">พิมพ์ / บันทึกเป็น PDF</button>
      <button class="btn btn-secondary" onclick="window.close()">ปิดหน้าต่าง</button>
    </div>
  </div>

  ${(['ORIGINAL', 'COPY'] as const)
    .map(
      (copyLabel, pageIdx) => `
  <div id="sheet-${copyLabel.toLowerCase()}" class="sheet${pageIdx === 0 ? ' page-break' : ''}">
    ${watermark ? `<div class="watermark">${escapeHtml(watermark)}</div>` : ''}

    <div class="content">
      <!-- Header -->
      <div class="header-top">
        <div class="logo-wrap">
          <img class="brand-logo" src="${escapeHtml(logoUrl)}" alt="Cirrus Group" onerror="this.style.display='none'" />
        </div>
        <div class="company-info">
          <div class="company-name">${escapeHtml(companyName)}</div>
          <div class="company-line">Head Office &nbsp;&nbsp;&nbsp; Tax ID : ${escapeHtml(companyTaxId)}</div>
          ${companyAddress ? `<div class="company-line">${escapeHtml(companyAddress)}</div>` : ''}
          ${companyEmailLines.map((ln) => `<div class="company-line">${escapeHtml(ln)}</div>`).join('')}
          ${companyTelLine ? `<div class="company-line">${escapeHtml(companyTelLine)}</div>` : ''}
        </div>
      </div>

      <!-- Title Row -->
      <div class="title-row">
        <div class="doc-heading">TAX INVOICE / DELIVERY ORDER</div>
        <div class="doc-right">
          <div class="original-tag">${copyLabel}</div>
          <div class="invoice-no-box">${escapeHtml(docNo)}</div>
        </div>
      </div>

      <!-- Customer & Document Info Cards -->
      <div class="info-grid">
        <div class="info-card">
          <div class="kv"><span class="kv-l">Customer ID :</span><span class="kv-v">${escapeHtml(sale.customerName ? sale.customerName.slice(0, 12).toUpperCase() : '')}</span></div>
          <div class="kv"><span class="kv-l">Customer Name :</span><span class="kv-v">${escapeHtml(sale.customerName || '-')}</span></div>
          <div class="kv"><span class="kv-l">Boat Name :</span><span class="kv-v">${escapeHtml(sale.vesselName || '-')}</span></div>
          <div class="kv"><span class="kv-l">Address :</span><span class="kv-v">${escapeHtml(sale.customerAddress || '-')}</span></div>
          <div class="kv"><span class="kv-l">Tax ID :</span><span class="kv-v">${escapeHtml(sale.customerTaxId || '-')}</span></div>
          <div class="kv"><span class="kv-l">Att :</span><span class="kv-v">${escapeHtml(sale.customerName || '-')}</span></div>
          <div class="kv"><span class="kv-l">Tel/Fax :</span><span class="kv-v">${escapeHtml(sale.customerPhone || '-')}</span></div>
          <div class="kv"><span class="kv-l">Email :</span><span class="kv-v"></span></div>
        </div>

        <div class="info-card">
          <div class="kv"><span class="kv-l">Issue Date :</span><span class="kv-v">${issueDateStr}</span></div>
          <div class="kv"><span class="kv-l">Payment Due :</span><span class="kv-v">${dueDateStr}</span></div>
          <div class="kv"><span class="kv-l">Credit :</span><span class="kv-v">${creditDaysNum} &nbsp;&nbsp; Days</span></div>
          <div class="kv"><span class="kv-l">Issued By :</span><span class="kv-v">${escapeHtml(sale.actorName || '-')}</span></div>
          <div class="kv"><span class="kv-l">Ref No. :</span><span class="kv-v">${escapeHtml(sale.note || '-')}</span></div>
          <div class="terms-title">Term &amp; Conditions</div>
          <div class="terms-body">
            - Should there be any problem with our service/product,<br/>
            please contact us within 3 days.
          </div>
        </div>
      </div>

      <!-- Items Table + Bottom Totals -->
      <div class="table-wrap">
        <table class="items">
          <thead>
            <tr>
              <th style="width:6%;">Item</th>
              <th style="width:45%;">Description</th>
              <th style="width:15%;">Quantity</th>
              <th style="width:16%;">Price/Unit</th>
              <th style="width:18%;">AMOUNT( THB )</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr class="filler-row">
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
          </tbody>
        </table>

        <div class="bottom-grid">
          <div class="bottom-left">
            <div class="words-bar">${escapeHtml(amountWords)}</div>
            <div class="bank-box">
              <div class="bank-head">
                <span class="bank-head-title">Bank Details</span>
                <span class="bank-note-red">( Any bank charge is at the client's expense)</span>
              </div>
              <div class="bank-row"><span class="bank-l">A/C Name :</span><span class="bank-v">${escapeHtml(bankInfo.accountName)}</span></div>
              <div class="bank-row"><span class="bank-l">A/C No. :</span><span class="bank-v">${escapeHtml(bankInfo.accountNo)}</span></div>
              <div class="bank-row"><span class="bank-l">Swift Code :</span><span class="bank-v">${escapeHtml(bankInfo.swift)}</span></div>
              <div class="bank-row"><span class="bank-l">Bank Name :</span><span class="bank-v">${escapeHtml(bankInfo.bankName)}</span></div>
              <div class="bank-row"><span class="bank-l">Bank Branch :</span><span class="bank-v">${escapeHtml(bankInfo.branch)}</span></div>
              <div class="bank-row"><span class="bank-l">Bank Address :</span><span class="bank-v">${escapeHtml(bankInfo.bankAddress)}</span></div>
              <div class="remarks-line">
                <strong>Remarks :</strong> &nbsp; All parts and equipment belong to Cirrus........until the payment duly paid
              </div>
            </div>
          </div>

          <div class="totals-col">
            <div class="tot-row"><span>Sub Total</span><span>${formatMoney(subtotalNum)}</span></div>
            <div class="tot-row"><span>Special Discount</span><span>${formatMoney(discountNum)}</span></div>
            ${
              cardFeeNum > 0
                ? `<div class="tot-row"><span>Credit Card Fee (3%)</span><span>${formatMoney(cardFeeNum)}</span></div>`
                : ''
            }
            <div class="tot-row"><span>Deposit</span><span>${formatMoney(depositNum)}</span></div>
            <div class="tot-row"><span>Total</span><span>${formatMoney(netBeforeVat)}</span></div>
            <div class="tot-row"><span>Vat 7%</span><span>${formatMoney(vatNum)}</span></div>
            <div class="tot-row grand"><span>Grand Total</span><span>${formatMoney(grandTotalNum)}</span></div>
          </div>
        </div>
      </div>

      <!-- 4 Signature Boxes -->
      <div class="signatures">
        <div class="sig-card">
          <div class="sig-label">Prepared by :</div>
          <div class="sig-name">${escapeHtml(sale.actorName || '')}</div>
          <div class="sig-date">Date: ${sale.createdAt ? formatDateShortYY(sale.createdAt) : '......./......./.......'}</div>
        </div>
        <div class="sig-card">
          <div class="sig-label">Approved by :</div>
          <div class="sig-name">${escapeHtml(sale.reviewedByName || '')}</div>
          <div class="sig-date">Date: ${sale.reviewedAt ? formatDateShortYY(sale.reviewedAt) : '......./......./.......'}</div>
        </div>
        <div class="sig-card">
          <div class="sig-label">Delivered by :</div>
          <div class="sig-name"></div>
          <div class="sig-date">Date: ${sale.deliveredAt ? formatDateShortYY(sale.deliveredAt) : '......./......./.......'}</div>
        </div>
        <div class="sig-card">
          <div class="sig-label">Received by :</div>
          <div class="sig-name"></div>
          <div class="sig-date">Date: ......./......./.......</div>
        </div>
      </div>

      <div class="footer-thanks">
        Please do not hesitate to contact us if you require any further information. Thank you!
      </div>
    </div>
  </div>
  `,
    )
    .join('')}

  <script>
    function setCopyMode(mode) {
      var orig = document.getElementById('sheet-original');
      var copy = document.getElementById('sheet-copy');
      var btnBoth = document.getElementById('btn-both');
      var btnOrig = document.getElementById('btn-original');
      var btnCopy = document.getElementById('btn-copy');
      if (!orig || !copy) return;
      orig.classList.toggle('hidden-sheet', mode === 'copy');
      copy.classList.toggle('hidden-sheet', mode === 'original');
      orig.classList.toggle('page-break', mode === 'both');
      btnBoth.classList.toggle('active', mode === 'both');
      btnOrig.classList.toggle('active', mode === 'original');
      btnCopy.classList.toggle('active', mode === 'copy');
    }
  </script>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}

/**
 * Opens an A4 print-ready DEPOSIT RECEIPT (ORIGINAL + COPY) for a single
 * deposit payment round, matching the official Cirrus Group printed layout.
 */
export function openDepositReceiptPdfPreview(
  sale: InventoryRequestDetail,
  payment: SalePaymentRecord,
  allPayments: SalePaymentRecord[],
  company?: InventoryCompanyItem | null,
): void {
  const win = window.open('', '_blank', 'width=960,height=1100');
  if (!win) {
    window.alert('เบราว์เซอร์บล็อกหน้าต่างป๊อปอัป กรุณาอนุญาตป๊อปอัปเพื่อเปิดตัวอย่าง PDF');
    return;
  }

  const origin = window.location.origin;
  const logoUrl = company?.logoUrl || `${origin}/cirrus-group-logo.png`;
  const companyCode = (company?.code || sale.companyCode || 'M').toUpperCase();
  const bankInfo = COMPANY_BANK_DEFAULTS[companyCode] || COMPANY_BANK_DEFAULTS.M;

  const companyName = company?.name || sale.companyName || bankInfo.accountName;
  const companyTaxId = company?.taxId || bankInfo.defaultTaxId || '-';
  const companyAddress = company?.address || bankInfo.defaultAddress || '';
  const companyTelLine = company?.tel ? `Tel: ${company.tel}` : (bankInfo.defaultTelFax || '');
  const companyEmailLines =
    bankInfo.defaultEmails && companyCode === 'M'
      ? bankInfo.defaultEmails
      : company?.email
        ? [`Email: ${company.email}`]
        : [];

  const invoiceNo = sale.invoiceNo || sale.docNo;
  const receiptNo = payment.receiptNo || `${invoiceNo}-DP${payment.roundNo}`;
  const receiptDateStr = formatDateShortYY(payment.paidAt);

  const invoiceTotalNum = sale.totals
    ? Number(sale.totals.netTotal ?? sale.totals.grandTotal)
    : (sale.lines || []).reduce(
        (s, l) => s + Number(l.lineNet ?? Number(l.quantity) * Number(l.soldPrice ?? l.unitPriceSnapshot ?? 0)),
        0,
      );
  const reversedIds = new Set(
    allPayments.map((p) => p.reversesPaymentId).filter((id): id is string => Boolean(id)),
  );
  const previousPaidNum = allPayments
    .filter(
      (p) =>
        !p.reversesPaymentId &&
        !reversedIds.has(p.id) &&
        Number(p.amount || 0) > 0 &&
        p.roundNo < payment.roundNo,
    )
    .reduce((s, p) => s + Number(p.amount || 0), 0);
  const thisDepositNum = Number(payment.amount || 0);
  const cardFeeNum = Number(payment.cardFeeAmount || 0);
  const totalReceivedNum = Number(payment.amountReceived || thisDepositNum + cardFeeNum);
  const remainingBalanceNum = Math.max(
    0,
    Math.round((invoiceTotalNum - previousPaidNum - thisDepositNum) * 100) / 100,
  );
  const amountWords = amountToEnglishBahtWords(totalReceivedNum);

  const paymentMethodLabel =
    payment.paymentMethod === 'transfer'
      ? 'Bank Transfer'
      : payment.paymentMethod === 'credit'
        ? 'Credit Card (+3%)'
        : 'Cash';

  const descExtra = payment.note ? ` — ${escapeHtml(payment.note)}` : '';

  const rowsHtml = `
    <tr class="item-row">
      <td class="c-center">1</td>
      <td>Deposit Payment (Round #${payment.roundNo}) for Invoice <strong>${escapeHtml(invoiceNo)}</strong>${descExtra}</td>
      <td class="c-qty">
        <div class="c-qty-inner">
          <span class="qty-num">1.00</span>
          <span class="qty-unit">LOT</span>
        </div>
      </td>
      <td class="c-right">${formatMoney(thisDepositNum)}</td>
      <td class="c-right">${formatMoney(thisDepositNum)}</td>
    </tr>
    ${
      cardFeeNum > 0
        ? `<tr class="item-row">
            <td class="c-center">2</td>
            <td>Credit Card Surcharge (3%)</td>
            <td class="c-qty">
              <div class="c-qty-inner">
                <span class="qty-num">1.00</span>
                <span class="qty-unit">FEE</span>
              </div>
            </td>
            <td class="c-right">${formatMoney(cardFeeNum)}</td>
            <td class="c-right">${formatMoney(cardFeeNum)}</td>
          </tr>`
        : ''
    }
  `;

  const html = `<!doctype html>
<html lang="th">
<head>
  <meta charset="utf-8" />
  <title>DEPOSIT RECEIPT ${escapeHtml(receiptNo)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 portrait; margin: 10mm 13mm; }
    * { box-sizing: border-box; }
    html, body {
      margin: 0; padding: 0; background: #e2e8f0; color: #111827;
      font-family: 'Times New Roman', 'Noto Sans Thai', Georgia, serif;
      -webkit-print-color-adjust: exact; print-color-adjust: exact;
    }
    .toolbar {
      position: sticky; top: 0; z-index: 20; background: #0B192C; color: #fff;
      padding: 10px 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px;
      font-family: 'Noto Sans Thai', -apple-system, sans-serif;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.2);
    }
    .toolbar-title { font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 8px; }
    .toolbar-badge {
      font-family: monospace; background: rgba(133, 180, 188, 0.25);
      border: 1px solid rgba(133, 180, 188, 0.55); color: #bae6fd;
      padding: 2px 8px; border-radius: 6px; font-size: 12px;
    }
    .toolbar-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .mode-group {
      display: inline-flex; background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 8px; padding: 2px; gap: 2px;
    }
    .mode-btn {
      border: none; border-radius: 6px; padding: 5px 10px; font-family: inherit;
      font-size: 12px; font-weight: 600; cursor: pointer; background: transparent; color: #cbd5e1;
      transition: all 0.15s ease;
    }
    .mode-btn:hover { color: #fff; background: rgba(255, 255, 255, 0.08); }
    .mode-btn.active { background: #fff; color: #0B192C; }
    .btn { border: none; border-radius: 8px; padding: 7px 14px; font-family: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
    .btn-primary { background: #0284c7; color: #fff; }
    .btn-primary:hover { background: #0369a1; }
    .btn-secondary { background: rgba(255, 255, 255, 0.12); color: #fff; border: 1px solid rgba(255, 255, 255, 0.25); }
    .btn-secondary:hover { background: rgba(255, 255, 255, 0.2); }

    .sheet {
      position: relative; width: 210mm; min-height: 297mm; margin: 18px auto;
      background: #fff; padding: 11mm 13mm 10mm;
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.16);
      display: flex; flex-direction: column; overflow: hidden;
    }
    .sheet.hidden-sheet { display: none !important; }
    .sheet.page-break { page-break-after: always; break-after: page; }
    .content { position: relative; z-index: 1; display: flex; flex-direction: column; flex: 1; }

    .header-top { display: flex; align-items: flex-start; gap: 16px; }
    .logo-wrap { width: 42%; padding-top: 2px; flex-shrink: 0; }
    .brand-logo { max-width: 100%; height: 90px; object-fit: contain; object-position: left center; display: block; }
    .company-info { flex: 1; min-width: 0; font-size: 12.5px; line-height: 1.4; color: #111827; }
    .company-name { font-size: 15px; font-weight: 700; letter-spacing: 0.02em; margin-bottom: 2px; }
    .company-line { margin-bottom: 1px; }

    .title-row {
      display: flex; align-items: flex-end; justify-content: space-between;
      margin-top: 6px; margin-bottom: 6px;
    }
    .doc-heading {
      font-size: 24px; font-weight: 700; letter-spacing: 0.02em; color: #111827;
      padding-left: 8px; line-height: 1.15;
    }
    .doc-right { text-align: center; min-width: 175px; flex-shrink: 0; }
    .original-tag {
      font-size: 21px; font-weight: 700; color: #B05454; letter-spacing: 0.06em;
      line-height: 1.1; margin-bottom: 4px;
    }
    .invoice-no-box {
      background: #85B4BC; border: 1px solid #1f2937; border-radius: 3px;
      padding: 4px 12px; font-size: 14.5px; font-weight: 700; color: #111827;
      letter-spacing: 0.02em;
    }

    .info-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; margin-bottom: 8px; }
    .info-card {
      border: 1px solid #1f2937; border-radius: 16px; padding: 9px 13px;
      font-size: 12.5px; line-height: 1.48; min-height: 160px; min-width: 0;
    }
    .kv { display: flex; gap: 6px; margin-bottom: 1.5px; }
    .kv-l { font-weight: 700; white-space: nowrap; }
    .kv-v { word-break: break-word; min-width: 0; }

    .table-wrap { width: 100%; border: 1px solid #1f2937; display: flex; flex-direction: column; }
    table.items { width: 100%; table-layout: fixed; border-collapse: collapse; font-size: 13px; }
    table.items thead th {
      background: #85B4BC; color: #111827; font-weight: 700; font-size: 13px;
      padding: 6px; text-align: center;
      border-bottom: 1px solid #1f2937; border-right: 1px solid #1f2937;
    }
    table.items thead th:last-child { border-right: none; }
    table.items tbody td {
      padding: 6px 7px; vertical-align: top; word-break: break-word;
      border-right: 1px solid #1f2937;
    }
    table.items tbody td:last-child { border-right: none; }
    table.items tbody tr.filler-row td { height: 145px; }
    .c-center { text-align: center; }
    .c-right { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .c-qty { white-space: nowrap; font-variant-numeric: tabular-nums; }
    .c-qty-inner { display: flex; justify-content: space-between; gap: 5px; }
    .qty-num { text-align: right; flex: 1; }
    .qty-unit { min-width: 24px; text-align: left; }

    .bottom-grid { display: grid; grid-template-columns: 66% 34%; border-top: 1px solid #1f2937; }
    .bottom-left { display: flex; flex-direction: column; min-width: 0; border-right: 1px solid #1f2937; }
    .words-bar {
      background: #85B4BC; border-bottom: 1px solid #1f2937;
      padding: 5px 10px; text-align: center; font-size: 12.5px; font-weight: 700; min-height: 28px;
    }
    .bank-box { padding: 7px 10px; font-size: 11.8px; line-height: 1.44; flex: 1; }
    .bank-head { margin-bottom: 3px; }
    .bank-head-title { font-weight: 700; text-decoration: underline; margin-right: 8px; }
    .bank-note-red { color: #B05454; font-size: 11.5px; }
    .bank-row { display: flex; gap: 6px; }
    .bank-l { font-weight: 700; min-width: 90px; flex-shrink: 0; }
    .bank-v { word-break: break-word; min-width: 0; }
    .remarks-line { margin-top: 5px; font-size: 11.5px; }

    .totals-col { display: flex; flex-direction: column; font-size: 12.5px; }
    .tot-row {
      display: flex; justify-content: space-between; align-items: center;
      padding: 4.5px 9px; font-variant-numeric: tabular-nums;
    }
    .tot-row.sub-sep { border-top: 1px dashed #94a3b8; }
    .tot-row.grand {
      background: #85B4BC; border-top: 1px solid #1f2937;
      font-weight: 700; font-size: 13.5px; padding: 6px 9px; margin-top: auto;
    }

    .signatures { margin-top: 12px; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 7px; }
    .sig-card {
      border: 1px solid #1f2937; border-radius: 14px; padding: 8px 8px 7px;
      min-height: 70px; min-width: 0; display: flex; flex-direction: column; justify-content: space-between;
      font-size: 12px;
    }
    .sig-label { font-weight: 700; }
    .sig-name { font-size: 12px; text-align: center; color: #334155; margin: 4px 0; min-height: 16px; word-break: break-word; }
    .sig-date { font-size: 11px; font-weight: 700; white-space: nowrap; }
    .footer-thanks { margin-top: 12px; text-align: center; font-size: 13px; font-weight: 700; color: #111827; }

    @media print {
      html, body { background: #fff; width: 100%; }
      .toolbar { display: none !important; }
      .sheet {
        width: 100%; max-width: 100%; min-height: 274mm;
        margin: 0; padding: 0 2px; box-shadow: none; overflow: visible;
      }
      .sheet.page-break { page-break-after: always; break-after: page; }
      .sheet:last-of-type { page-break-after: auto; break-after: auto; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div class="toolbar-title">
      <span>ตัวอย่างใบรับเงินมัดจำ (Deposit Receipt A4 PDF)</span>
      <span class="toolbar-badge">${escapeHtml(receiptNo)}</span>
    </div>
    <div class="toolbar-actions">
      <div class="mode-group" role="group" aria-label="Copy mode">
        <button id="btn-both" class="mode-btn active" onclick="setCopyMode('both')">ทั้งคู่ (ORIGINAL + COPY)</button>
        <button id="btn-original" class="mode-btn" onclick="setCopyMode('original')">เฉพาะ ORIGINAL</button>
        <button id="btn-copy" class="mode-btn" onclick="setCopyMode('copy')">เฉพาะ COPY</button>
      </div>
      <button class="btn btn-primary" onclick="window.print()">พิมพ์ / บันทึกเป็น PDF</button>
      <button class="btn btn-secondary" onclick="window.close()">ปิดหน้าต่าง</button>
    </div>
  </div>

  ${(['ORIGINAL', 'COPY'] as const)
    .map(
      (copyLabel, pageIdx) => `
  <div id="sheet-${copyLabel.toLowerCase()}" class="sheet${pageIdx === 0 ? ' page-break' : ''}">
    <div class="content">
      <div class="header-top">
        <div class="logo-wrap">
          <img class="brand-logo" src="${escapeHtml(logoUrl)}" alt="Cirrus Group" onerror="this.style.display='none'" />
        </div>
        <div class="company-info">
          <div class="company-name">${escapeHtml(companyName)}</div>
          <div class="company-line">Head Office &nbsp;&nbsp;&nbsp; Tax ID : ${escapeHtml(companyTaxId)}</div>
          ${companyAddress ? `<div class="company-line">${escapeHtml(companyAddress)}</div>` : ''}
          ${companyEmailLines.map((ln) => `<div class="company-line">${escapeHtml(ln)}</div>`).join('')}
          ${companyTelLine ? `<div class="company-line">${escapeHtml(companyTelLine)}</div>` : ''}
        </div>
      </div>

      <div class="title-row">
        <div class="doc-heading">DEPOSIT RECEIPT</div>
        <div class="doc-right">
          <div class="original-tag">${copyLabel}</div>
          <div class="invoice-no-box">${escapeHtml(receiptNo)}</div>
        </div>
      </div>

      <div class="info-grid">
        <div class="info-card">
          <div class="kv"><span class="kv-l">Customer Name :</span><span class="kv-v">${escapeHtml(sale.customerName || '-')}</span></div>
          <div class="kv"><span class="kv-l">Boat Name :</span><span class="kv-v">${escapeHtml(sale.vesselName || '-')}</span></div>
          <div class="kv"><span class="kv-l">Address :</span><span class="kv-v">${escapeHtml(sale.customerAddress || '-')}</span></div>
          <div class="kv"><span class="kv-l">Tax ID :</span><span class="kv-v">${escapeHtml(sale.customerTaxId || '-')}</span></div>
          <div class="kv"><span class="kv-l">Tel/Fax :</span><span class="kv-v">${escapeHtml(sale.customerPhone || '-')}</span></div>
        </div>

        <div class="info-card">
          <div class="kv"><span class="kv-l">Receipt Date :</span><span class="kv-v">${receiptDateStr}</span></div>
          <div class="kv"><span class="kv-l">Ref. Invoice No. :</span><span class="kv-v"><strong>${escapeHtml(invoiceNo)}</strong></span></div>
          <div class="kv"><span class="kv-l">Payment Round :</span><span class="kv-v">Round #${payment.roundNo} (of max 5)</span></div>
          <div class="kv"><span class="kv-l">Payment Method :</span><span class="kv-v">${escapeHtml(paymentMethodLabel)}</span></div>
          <div class="kv"><span class="kv-l">Slip / Ref No. :</span><span class="kv-v">${escapeHtml(payment.reference || '-')}</span></div>
          <div class="kv"><span class="kv-l">Received By :</span><span class="kv-v">${escapeHtml(payment.receivedByName || sale.actorName || '-')}</span></div>
        </div>
      </div>

      <div class="table-wrap">
        <table class="items">
          <thead>
            <tr>
              <th style="width:6%;">Item</th>
              <th style="width:45%;">Description</th>
              <th style="width:15%;">Quantity</th>
              <th style="width:16%;">Price/Unit</th>
              <th style="width:18%;">AMOUNT( THB )</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr class="filler-row">
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
          </tbody>
        </table>

        <div class="bottom-grid">
          <div class="bottom-left">
            <div class="words-bar">${escapeHtml(amountWords)}</div>
            <div class="bank-box">
              <div class="bank-head">
                <span class="bank-head-title">Bank Details</span>
                <span class="bank-note-red">( Any bank charge is at the client's expense)</span>
              </div>
              <div class="bank-row"><span class="bank-l">A/C Name :</span><span class="bank-v">${escapeHtml(bankInfo.accountName)}</span></div>
              <div class="bank-row"><span class="bank-l">A/C No. :</span><span class="bank-v">${escapeHtml(bankInfo.accountNo)}</span></div>
              <div class="bank-row"><span class="bank-l">Swift Code :</span><span class="bank-v">${escapeHtml(bankInfo.swift)}</span></div>
              <div class="bank-row"><span class="bank-l">Bank Name :</span><span class="bank-v">${escapeHtml(bankInfo.bankName)}</span></div>
              <div class="bank-row"><span class="bank-l">Bank Branch :</span><span class="bank-v">${escapeHtml(bankInfo.branch)}</span></div>
              <div class="bank-row"><span class="bank-l">Bank Address :</span><span class="bank-v">${escapeHtml(bankInfo.bankAddress)}</span></div>
              <div class="remarks-line">
                <strong>Remarks :</strong> &nbsp; This deposit receipt acknowledges partial/full payment toward Invoice ${escapeHtml(invoiceNo)}.
              </div>
            </div>
          </div>

          <div class="totals-col">
            <div class="tot-row"><span>Invoice Total</span><span>${formatMoney(invoiceTotalNum)}</span></div>
            <div class="tot-row"><span>Previous Deposit</span><span>${formatMoney(previousPaidNum)}</span></div>
            <div class="tot-row"><span>This Deposit (#${payment.roundNo})</span><span>${formatMoney(thisDepositNum)}</span></div>
            ${
              cardFeeNum > 0
                ? `<div class="tot-row"><span>Card Fee (3%)</span><span>${formatMoney(cardFeeNum)}</span></div>`
                : ''
            }
            <div class="tot-row sub-sep"><span>Remaining Balance</span><span>${formatMoney(remainingBalanceNum)}</span></div>
            <div class="tot-row grand"><span>Total Received</span><span>${formatMoney(totalReceivedNum)}</span></div>
          </div>
        </div>
      </div>

      <div class="signatures">
        <div class="sig-card">
          <div class="sig-label">Prepared by :</div>
          <div class="sig-name">${escapeHtml(payment.receivedByName || sale.actorName || '')}</div>
          <div class="sig-date">Date: ${receiptDateStr}</div>
        </div>
        <div class="sig-card">
          <div class="sig-label">Approved by :</div>
          <div class="sig-name">${escapeHtml(sale.reviewedByName || '')}</div>
          <div class="sig-date">Date: ${sale.reviewedAt ? formatDateShortYY(sale.reviewedAt) : '......./......./.......'}</div>
        </div>
        <div class="sig-card">
          <div class="sig-label">Collector / Cashier :</div>
          <div class="sig-name"></div>
          <div class="sig-date">Date: ......./......./.......</div>
        </div>
        <div class="sig-card">
          <div class="sig-label">Payer / Customer :</div>
          <div class="sig-name"></div>
          <div class="sig-date">Date: ......./......./.......</div>
        </div>
      </div>

      <div class="footer-thanks">
        Please do not hesitate to contact us if you require any further information. Thank you!
      </div>
    </div>
  </div>
  `,
    )
    .join('')}

  <script>
    function setCopyMode(mode) {
      var orig = document.getElementById('sheet-original');
      var copy = document.getElementById('sheet-copy');
      var btnBoth = document.getElementById('btn-both');
      var btnOrig = document.getElementById('btn-original');
      var btnCopy = document.getElementById('btn-copy');
      if (!orig || !copy) return;
      orig.classList.toggle('hidden-sheet', mode === 'copy');
      copy.classList.toggle('hidden-sheet', mode === 'original');
      orig.classList.toggle('page-break', mode === 'both');
      btnBoth.classList.toggle('active', mode === 'both');
      btnOrig.classList.toggle('active', mode === 'original');
      btnCopy.classList.toggle('active', mode === 'copy');
    }
  </script>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}
