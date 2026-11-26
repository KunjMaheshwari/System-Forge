import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const BASE_URL = "http://localhost:3000";
const OUT_DIR = path.resolve("docs/assets/screenshots");
fs.mkdirSync(OUT_DIR, { recursive: true });

async function capture() {
  const browser = await chromium.launch({ headless: true });

  try {
    // 1. Desktop 1440 x 1000 captures
    const dCtx = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
      deviceScaleFactor: 1,
    });
    const page = await dCtx.newPage();

    // 1) Dashboard
    await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT_DIR, "dashboard.png"), fullPage: false });

    // 2) Fundamentals
    await page.goto(`${BASE_URL}/fundamentals`, { waitUntil: "networkidle" });
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(OUT_DIR, "fundamentals.png"), fullPage: false });

    // 3) Consistent Hashing Interactive Lab (activate Node D, 150x vNodes, RF=3, scroll to lab)
    await page.goto(`${BASE_URL}/fundamentals/consistent-hashing`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Join Node D/i }).click();
    await page.getByRole("button", { name: /Enable vNodes/i }).click();
    await page.getByRole("button", { name: "RF=3" }).click();
    await page.locator("#interactive-lab").scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT_DIR, "consistent-hashing.png"), fullPage: false });

    // 4) Architecture Playground (activate Simulation mode)
    await page.goto(`${BASE_URL}/playground`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Simulation" }).click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT_DIR, "architecture-playground.png"), fullPage: false });

    // 5) Java Code Lab (execute real Java 21 code via Spring Boot!)
    await page.goto(`${BASE_URL}/code-lab`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Run Java 21" }).click();
    await page.getByText(/PASS: LOOK direction & reversal invariants verified/i).last().waitFor({
      state: "visible",
      timeout: 15000,
    });
    await page.getByText("Execution Diagnostics").scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, 320));
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(OUT_DIR, "java-code-lab.png"), fullPage: false });

    // 6) HLD Lesson (URL Shortener)
    await page.goto(`${BASE_URL}/hld/url-shortener`, { waitUntil: "networkidle" });
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(OUT_DIR, "hld-lesson.png"), fullPage: false });

    // 7) LLD Lesson (Elevator System)
    await page.goto(`${BASE_URL}/lld/elevator-system`, { waitUntil: "networkidle" });
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(OUT_DIR, "lld-lesson.png"), fullPage: false });

    // 8) Design Patterns
    await page.goto(`${BASE_URL}/patterns`, { waitUntil: "networkidle" });
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(OUT_DIR, "design-patterns.png"), fullPage: false });

    await dCtx.close();

    // 2. Mobile 375 x 812 captures
    const mCtx = await browser.newContext({
      viewport: { width: 375, height: 812 },
      deviceScaleFactor: 2,
    });
    const mPage = await mCtx.newPage();

    // 9) Dashboard Mobile
    await mPage.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
    await mPage.waitForTimeout(250);
    await mPage.screenshot({ path: path.join(OUT_DIR, "dashboard-mobile.png"), fullPage: false });

    // 10) Lesson Mobile
    await mPage.goto(`${BASE_URL}/fundamentals/consistent-hashing`, { waitUntil: "networkidle" });
    await mPage.waitForTimeout(250);
    await mPage.screenshot({ path: path.join(OUT_DIR, "lesson-mobile.png"), fullPage: false });

    await mCtx.close();

    const files = fs.readdirSync(OUT_DIR).sort();
    for (const f of files) {
      const sz = (fs.statSync(path.join(OUT_DIR, f)).size / 1024).toFixed(1);
      console.log(`CAPTURED: docs/assets/screenshots/${f} (${sz} KB)`);
    }
  } finally {
    await browser.close();
  }
}

capture().catch((err) => {
  console.error("CAPTURE FAILED:", err);
  process.exit(1);
});
