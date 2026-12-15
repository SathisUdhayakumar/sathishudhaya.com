// Print the A4 resume (_design/resume-a4.html, from Figma "Resume · A4 (PDF)") to Sathish-Udhayakumar-Resume.pdf (A4, print CSS, phone kept).
// Usage: serve the repo root on PORT, then: node _design/resume_pdf.js http://127.0.0.1:PORT
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
(async () => {
  const base = process.argv[2];
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const pg = await b.newPage();
  await pg.goto(base + '/_design/resume-a4.html', { waitUntil: 'networkidle' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.pdf({ path: 'Sathish-Udhayakumar-Resume.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
  await b.close();
})();
