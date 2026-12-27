import { chromium, devices } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const base = process.env.SCREENSHOT_BASE ?? "http://127.0.0.1:3456";
const outDir =
  process.env.SCREENSHOT_OUT ?? "/opt/cursor/artifacts/overlap-redesign";

async function main() {
  await mkdir(outDir, { recursive: true });
  const browser = await chromium.launch();

  const configs = [
    ["chat-thread-desktop", { viewport: { width: 1440, height: 900 } }],
    ["chat-thread-mobile", devices["iPhone 14 Pro"]],
  ];
  for (const [name, options] of configs) {
    const ctx = await browser.newContext({
      ...options,
      deviceScaleFactor: 2,
    });
    await ctx.request.post(`${base}/api/preview-demo/activate`);
    const page = await ctx.newPage();
    await page.goto(`${base}/chat/example-thread`, { waitUntil: "networkidle" });
    await page.waitForSelector(".sync-chat-bubble--sent", { timeout: 15000 });
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(outDir, `${name}.png`),
      fullPage: true,
    });
    console.log("wrote", path.join(outDir, `${name}.png`));
    await ctx.close();
  }
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});