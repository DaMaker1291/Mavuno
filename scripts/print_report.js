// Print reports/adoption-report.html to reports/Mavuno-adoption-report.pdf.
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '..');
const { chromium } = require(path.join(root, '.test-tools', 'node_modules', 'playwright'));

(async () => {
  const htmlPath = path.join(root, 'reports', 'adoption-report.html');
  const pdfPath = path.join(root, 'reports', 'Mavuno-adoption-report.pdf');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images).map((img) => img.decode().catch(() => {})));
    // Rebuild each table as <thead> + <tbody> so the header row repeats when a table crosses pages.
    document.querySelectorAll('table').forEach((table) => {
      const rows = Array.from(table.rows);
      if (!rows.length || !rows[0].querySelector('th')) return;
      const thead = document.createElement('thead');
      const tbody = document.createElement('tbody');
      thead.appendChild(rows[0]);
      rows.slice(1).forEach((row) => tbody.appendChild(row));
      table.replaceChildren(thead, tbody);
    });
  });
  const footer = `<div style="width:100%;font-family:'DejaVu Sans',Arial,sans-serif;font-size:7pt;color:#6b7a6e;padding:0 14mm;display:flex;justify-content:space-between;">
    <span>Mavuno adoption report · 16 December 2026</span>
    <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
  </div>`;
  const header = `<div style="width:100%;font-family:'DejaVu Sans',Arial,sans-serif;font-size:7pt;color:#6b7a6e;padding:0 14mm;">
    <span>Agent playtests only · real-farmer adoption is unproven</span>
  </div>`;
  await page.pdf({
    path: pdfPath,
    format: 'A4',
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: header,
    footerTemplate: footer,
    margin: { top: '16mm', bottom: '16mm', left: '14mm', right: '14mm' },
  });
  await browser.close();
  console.log('Wrote', pdfPath);
})();
