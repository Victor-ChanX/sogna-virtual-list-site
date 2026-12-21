// Renders scripts/og-card.html to public/og-en.png and public/og-zh.png.
// Needs Playwright, which the site does not depend on:
//   npm install --no-save playwright && npx playwright install chromium
import { fileURLToPath, pathToFileURL } from "node:url";

const { chromium } = await import("playwright");
const card = pathToFileURL(fileURLToPath(new URL("./og-card.html", import.meta.url))).href;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });

for (const lang of ["en", "zh"]) {
  await page.goto(`${card}?lang=${lang}`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: fileURLToPath(new URL(`../public/og-${lang}.png`, import.meta.url)) });
}

await browser.close();
