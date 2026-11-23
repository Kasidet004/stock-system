import { resolve } from 'node:path';
import 'dotenv/config';

import { EmailSender } from '../src/notifications/emailSender.js';
import { buildLowStockExcel, type LowStockReportItem } from '../src/notifications/excelBuilder.js';
import { renderLowStockEmail } from '../src/notifications/templateRenderer.js';

async function main() {
  const targetEmail = process.argv[2] || process.env.TEST_EMAIL_RECIPIENT || 'test@example.com';
  const recipientName = 'ผู้จัดการคลังสินค้า Cirrus Marine';

  console.log(`\n========================================`);
  console.log(`Cirrus Marine - Low Stock Email Dispatcher`);
  console.log(`========================================`);
  console.log(`อีเมลปลายทาง: ${targetEmail}`);
  console.log(`โหมดจัดส่ง: ${process.env.SMTP_HOST ? 'SMTP (' + process.env.SMTP_HOST + ':' + (process.env.SMTP_PORT || '587') + ')' : 'File (.eml)'}`);

  const mockItems: LowStockReportItem[] = [
    {
      partNo: 'VP-21707134',
      partName: 'ไส้กรองน้ำมันเครื่อง Volvo Penta D4/D6',
      barcode: '885912340001',
      categoryName: 'เครื่องยนต์และระบบส่งกำลัง',
      brandName: 'Volvo Penta',
      warehouseName: 'คลังหลักท่าเรืออ่าวฉลอง (Phuket Hub)',
      quantityOnHand: '2.000',
      reorderPoint: '10.000',
      suggestedReorderQuantity: '15.000',
    },
    {
      partNo: 'SOLAS-9511-143-19',
      partName: 'ใบพัดเรือสแตนเลส Solas Amita 3 (14x19)',
      barcode: '885912340002',
      categoryName: 'ระบบขับเคลื่อนและใบพัด',
      brandName: 'Solas',
      warehouseName: 'คลังอู่ต่อเรือ Cirrus Marina',
      quantityOnHand: '1.000',
      reorderPoint: '4.000',
      suggestedReorderQuantity: '5.000',
    },
    {
      partNo: 'INT-YBA350-5L',
      partName: 'สีกันเพรียง International Micron 350 สีน้ำเงินเข้ม (5 ลิตร)',
      barcode: '885912340003',
      categoryName: 'เคมีภัณฑ์และสีทาเรือ',
      brandName: 'International',
      warehouseName: 'คลังหลักท่าเรืออ่าวฉลอง (Phuket Hub)',
      quantityOnHand: '0.000',
      reorderPoint: '6.000',
      suggestedReorderQuantity: '10.000',
    },
  ];

  const now = new Date();
  const formattedDate = now.toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' });

  console.log(`กำลังสร้างไฟล์แนบ Excel รายงานสต็อกต่ำ...`);
  const excelBuffer = await buildLowStockExcel(mockItems, {
    recipientName,
    generatedAt: now,
    warehouseNames: ['คลังหลักท่าเรืออ่าวฉลอง (Phuket Hub)', 'คลังอู่ต่อเรือ Cirrus Marina'],
  });

  console.log(`กำลังสร้างเนื้อหาอีเมลตามเทมเพลต (HTML & Plain Text)...`);
  const { html, text } = renderLowStockEmail({
    recipientName,
    generatedAt: formattedDate,
    totalItems: mockItems.length,
    items: mockItems.map((item) => ({
      partNo: item.partNo,
      partName: item.partName,
      warehouseName: item.warehouseName,
      quantityOnHand: item.quantityOnHand,
      reorderPoint: item.reorderPoint,
      suggestedReorderQuantity: item.suggestedReorderQuantity,
    })),
  });

  const emailSender = new EmailSender();
  console.log(`กำลังส่งอีเมล...`);

  const result = await emailSender.sendMail({
    to: targetEmail,
    subject: `[ด่วน] รายงานแจ้งเตือนสต็อกสินค้าต่ำกว่าเกณฑ์ - Cirrus Marine (${formattedDate})`,
    html,
    text,
    attachments: [
      {
        filename: `LowStock_Report_Cirrus_Marine_${now.toISOString().slice(0, 10).replace(/-/g, '')}.xlsx`,
        content: excelBuffer,
        contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      },
    ],
  });

  if (result.success) {
    console.log(`\n✅ จัดส่งสำเร็จ!`);
    if (result.savedFilePath) {
      console.log(`📁 ไฟล์อีเมล (.eml) บันทึกไว้ที่: ${result.savedFilePath}`);
      console.log(`\n💡 คุณสามารถดับเบิลคลิกเปิดไฟล์นี้ได้ทันทีด้วย:`);
      console.log(`   - Microsoft Outlook`);
      console.log(`   - Windows Mail`);
      console.log(`   - หรือแอปอีเมลใดๆ บนเครื่องคอมพิวเตอร์ของคุณ`);
    } else {
      console.log(`📨 ส่งเข้ากล่องข้อความ (Inbox) ของ "${targetEmail}" เรียบร้อยแล้ว (Message ID: ${result.messageId})`);
    }
  } else {
    console.error(`\n❌ การส่งอีเมลล้มเหลว:`, result.error);
  }
}

main().catch(console.error);
