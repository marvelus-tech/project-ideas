import { chromium, devices } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const base = process.env.SCREENSHOT_BASE ?? "http://127.0.0.1:3456";
const outDir =
  process.env.SCREENSHOT_OUT ?? "/opt/cursor/artifacts/overlap-redesign";

const desktopRoutes = [
  ["landing-desktop", "/"],
  ["matches-desktop", "/matches"],
  ["home-desktop", "/home"],
  ["chats-desktop", "/chat"],
  ["chat-thread-desktop", "/chat/example-thread"],
  ["settings-desktop", "/settings"],
  ["video-desktop", "/chat/example-thread/video"],
];

const mobileRoutes = [
  ["landing-mobile", "/"],
  ["matches-mobile", "/matches"],
  ["chats-mobile", "/chat"],
  ["chat-thread-mobile", "/chat/example-thread"],
  ["home-mobile", "/home"],
  ["settings-mobile", "/settings"],
];

async function activateDemo(context) {
  const res = await context.request.post(`${base}/api/preview-demo/activate`);
  if (!res.ok()) throw new Error(`demo activate failed: ${res.status()}`);
}

async function shot(page, name) {
  const file = path.join(outDir, `${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  console.log("wrote", file);
}

async function main() {
  await mkdir(outDir, { recursive: true });
  const browser = await chromium.launch();

  const desktop = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  await activateDemo(desktop);
  const dPage = await desktop.newPage();
  for (const [name, route] of desktopRoutes) {
    await dPage.goto(`${base}${route}`, { waitUntil: "networkidle" });
    await dPage.waitForTimeout(600);
    await shot(dPage, name);
  }
  await desktop.close();

  const iphone = devices["iPhone 14 Pro"];
  const mobile = await browser.newContext({
    ...iphone,
    deviceScaleFactor: 2,
  });
  await activateDemo(mobile);
  const mPage = await mobile.newPage();
  for (const [name, route] of mobileRoutes) {
    await mPage.goto(`${base}${route}`, { waitUntil: "networkidle" });
    await mPage.waitForTimeout(600);
    await shot(mPage, name);
  }
  await mobile.close();

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});