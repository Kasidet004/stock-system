import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import Handlebars from 'handlebars';

export interface LowStockTemplateItem {
  partNo: string;
  partName: string;
  warehouseName: string;
  quantityOnHand: string;
  reorderPoint: string;
  suggestedReorderQuantity: string;
}

export interface LowStockTemplateContext {
  recipientName: string;
  generatedAt: string;
  totalItems: number;
  items: LowStockTemplateItem[];
}

let compiledHtmlTemplate: Handlebars.TemplateDelegate<LowStockTemplateContext> | null = null;
let compiledTxtTemplate: Handlebars.TemplateDelegate<LowStockTemplateContext> | null = null;

function getCompiledTemplates() {
  if (!compiledHtmlTemplate || !compiledTxtTemplate) {
    const currentDir = dirname(fileURLToPath(import.meta.url));
    const htmlPath = resolve(currentDir, 'templates/lowStock.html.hbs');
    const txtPath = resolve(currentDir, 'templates/lowStock.txt.hbs');

    const htmlContent = readFileSync(htmlPath, 'utf-8');
    const txtContent = readFileSync(txtPath, 'utf-8');

    compiledHtmlTemplate = Handlebars.compile(htmlContent);
    compiledTxtTemplate = Handlebars.compile(txtContent);
  }
  return { htmlTemplate: compiledHtmlTemplate, txtTemplate: compiledTxtTemplate };
}

/**
 * Renders HTML and plain-text low stock alert email content using Handlebars.
 */
export function renderLowStockEmail(context: LowStockTemplateContext): { html: string; text: string } {
  const { htmlTemplate, txtTemplate } = getCompiledTemplates();
  return {
    html: htmlTemplate(context),
    text: txtTemplate(context),
  };
}
