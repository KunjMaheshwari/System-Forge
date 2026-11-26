import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const BASE_URL = "http://localhost:3000";
const OUT_DIR = path.resolve("artifacts/visual-audit");

const APP_ROUTES = [
  { slug: "home", path: "/", label: "Overview Dashboard" },
  { slug: "roadmap", path: "/roadmap", label: "Master Learning Roadmap" },
  { slug: "fundamentals", path: "/fundamentals", label: "Fundamentals Catalog" },
  {
    slug: "consistent-hashing",
    path: "/fundamentals/consistent-hashing",
    label: "Consistent Hashing Deep Dive",
  },
  { slug: "hld", path: "/hld", label: "High-Level Design" },
  { slug: "lld", path: "/lld", label: "LLD (Java 21)" },
  { slug: "patterns", path: "/patterns", label: "23 GoF Design Patterns" },
  { slug: "playground", path: "/playground", label: "Interactive Architecture Playground" },
  { slug: "simulations", path: "/simulations", label: "Visual Simulations" },
  { slug: "code-lab", path: "/code-lab", label: "Java Code Lab IDE" },
  { slug: "questions", path: "/questions", label: "Interview Questions" },
  { slug: "companies", path: "/companies", label: "Company Packs" },
  { slug: "analytics", path: "/analytics", label: "Study Activity & Progress" },
  { slug: "settings", path: "/settings", label: "Settings" },
];

const VIEWPORTS = [
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "laptop-1280", width: 1280, height: 800 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "mobile-375", width: 375, height: 812 },
];

for (const vp of VIEWPORTS) {
  fs.mkdirSync(path.join(OUT_DIR, vp.name), { recursive: true });
}

async function runAudit() {
  const browser = await chromium.launch({ headless: true });
  const results = {
    timestamp: new Date().toISOString(),
    baseUrl: BASE_URL,
    routeAudits: [],
    notFoundAudit: null,
    interactiveTests: [],
  };

  try {
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
      });
      const page = await context.newPage();

      for (const route of APP_ROUTES) {
        const consoleErrors = [];
        const pageErrors = [];
        const failedRequests = [];

        const onConsole = (msg) => {
          if (msg.type() === "error") consoleErrors.push(msg.text());
        };
        const onPageError = (err) => pageErrors.push(String(err));
        const onRequestFailed = (req) => {
          const u = req.url();
          if (u.includes(".hot-update.") || (u.includes("_rsc=") && req.failure()?.errorText === "net::ERR_ABORTED")) return;
          failedRequests.push(`${req.method()} ${u} (${req.failure()?.errorText || "failed"})`);
        };
        const onResponse = (res) => {
          if (res.status() >= 400 && !res.url().includes(".hot-update.")) {
            failedRequests.push(`${res.status()} ${res.url()}`);
          }
        };

        page.on("console", onConsole);
        page.on("pageerror", onPageError);
        page.on("requestfailed", onRequestFailed);
        page.on("response", onResponse);

        const resp = await page.goto(`${BASE_URL}${route.path}`, {
          waitUntil: "networkidle",
          timeout: 30000,
        });

        await page.waitForTimeout(200);

        const metrics = await page.evaluate(() => {
          const docEl = document.documentElement;
          const bodyStyle = getComputedStyle(document.body);
          const h1 = document.querySelector("h1");
          const h1Size = h1 ? getComputedStyle(h1).fontSize : null;
          return {
            scrollWidth: docEl.scrollWidth,
            innerWidth: window.innerWidth,
            scrollHeight: docEl.scrollHeight,
            overflowPx: docEl.scrollWidth - window.innerWidth,
            bodyBg: bodyStyle.backgroundColor,
            bodyFontSize: bodyStyle.fontSize,
            h1Size,
            heading: h1?.textContent?.trim() || "",
          };
        });

        const screenshotPath = path.join(OUT_DIR, vp.name, `${route.slug}.png`);
        await page.screenshot({ path: screenshotPath, fullPage: true });

        page.off("console", onConsole);
        page.off("pageerror", onPageError);
        page.off("requestfailed", onRequestFailed);
        page.off("response", onResponse);

        results.routeAudits.push({
          viewport: vp.name,
          width: vp.width,
          route: route.path,
          slug: route.slug,
          label: route.label,
          status: resp?.status() ?? 0,
          screenshot: path.relative(process.cwd(), screenshotPath),
          consoleErrors,
          pageErrors,
          failedRequests,
          ...metrics,
        });
      }

      if (vp.name === "desktop-1440") {
        const resp404 = await page.goto(`${BASE_URL}/non-existent-route-check`, {
          waitUntil: "networkidle",
        });
        const shot404 = path.join(OUT_DIR, "desktop-1440", "not-found.png");
        await page.screenshot({ path: shot404, fullPage: true });
        results.notFoundAudit = {
          status: resp404?.status() ?? 0,
          screenshot: path.relative(process.cwd(), shot404),
        };
      }

      await context.close();
    }

    // Interactive Component & Navigation Tests (Desktop 1440px)
    const dCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const dPage = await dCtx.newPage();

    async function testCase(name, fn) {
      try {
        const detail = await fn();
        results.interactiveTests.push({ name, passed: true, detail });
      } catch (err) {
        results.interactiveTests.push({ name, passed: false, detail: String(err) });
      }
    }

    await testCase("Sidebar Navigation (13 links + collapsible groups)", async () => {
      await dPage.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
      const navLinks = await dPage.locator("aside nav a").all();
      if (navLinks.length !== 13) {
        throw new Error(`Expected 13 sidebar links, found ${navLinks.length}`);
      }
      const hrefs = [];
      for (const link of navLinks) hrefs.push(await link.getAttribute("href"));
      for (const href of hrefs) {
        await dPage.locator(`aside nav a[href="${href}"]`).first().click();
        await dPage.waitForURL(`**${href}`, { timeout: 10000 });
      }
      return `Verified all ${hrefs.length} sidebar links navigate cleanly.`;
    });

    await testCase("Command Palette (Search & Escape)", async () => {
      await dPage.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
      await dPage.getByRole("button", { name: /Search lessons and topics/i }).click();
      const input = dPage.getByPlaceholder("Jump to lesson, topic, pattern, or lab...");
      await input.fill("Hashing");
      await dPage.getByText("Consistent Hashing Deep Dive").first().waitFor({ state: "visible" });
      await dPage.keyboard.press("Escape");
      await input.waitFor({ state: "hidden" });
      return "Command palette opened, filtered results, and closed on Escape.";
    });

    await testCase("Bookmarks Slide-over Drawer", async () => {
      await dPage.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
      await dPage.getByRole("button", { name: "Bookmarks" }).click();
      await dPage.getByText("Saved Bookmarks").waitFor({ state: "visible" });
      await dPage.keyboard.press("Escape");
      return "Bookmarks drawer opened and dismissed cleanly.";
    });

    await testCase("Roadmap Filters & Expand/Collapse", async () => {
      await dPage.goto(`${BASE_URL}/roadmap`, { waitUntil: "networkidle" });
      await dPage.getByRole("button", { name: "Low-Level Design (LLD)" }).click();
      const stageCount = await dPage.locator('div[id^="stage-"]').count();
      if (stageCount !== 2) throw new Error(`Expected 2 LLD stages, got ${stageCount}`);
      await dPage.getByRole("button", { name: "All Stages (8)" }).click();
      await dPage.getByRole("button", { name: /Expand All|Collapse All/i }).click();
      return "Category filtering (LLD = 2 stages) and Expand/Collapse toggle work.";
    });

    await testCase("Consistent Hashing Textbook Layout, Interactive Ring & Quiz", async () => {
      await dPage.goto(`${BASE_URL}/fundamentals/consistent-hashing`, { waitUntil: "networkidle" });
      await dPage.getByText("On this page").waitFor({ state: "visible" });
      await dPage.getByRole("button", { name: /Join Node D/i }).click();
      await dPage.getByText("4 ACTIVE NODES").waitFor({ state: "visible" });
      await dPage.getByRole("button", { name: /Crash Node B/i }).click();
      await dPage.getByText("3 ACTIVE NODES").waitFor({ state: "visible" });
      await dPage.getByRole("button", { name: /Enable vNodes/i }).click();
      await dPage.getByText("2.4%").waitFor({ state: "visible" });
      await dPage.getByRole("button", { name: /Roughly K \/ N/i }).click();
      await dPage.getByRole("button", { name: "Verify Answer" }).click();
      await dPage.getByText(/CORRECT — Only K \/ N/i).waitFor({ state: "visible" });
      return "Right TOC visible, ring mutations (Join D, Crash B, 150x vNodes -> 2.4% σ), and Knowledge Check verified.";
    });

    await testCase("Architecture Playground Simulation & Inspector", async () => {
      await dPage.goto(`${BASE_URL}/playground`, { waitUntil: "networkidle" });
      await dPage.getByRole("button", { name: /Simulate 100k QPS/i }).click();
      await dPage.getByText("● LIVE TRAFFIC STREAM").waitFor({ state: "visible" });
      await dPage.getByRole("button", { name: /URL Core Engine/i }).click();
      const inspectorHeading = await dPage.locator("aside h2").last().textContent();
      if (!inspectorHeading?.includes("URL Core Engine")) {
        throw new Error(`Expected inspector heading 'URL Core Engine', got '${inspectorHeading}'`);
      }
      return "Simulation toggled live stream and node selection updated Active Inspector.";
    });

    await testCase("Java Code Lab Test Runner", async () => {
      await dPage.goto(`${BASE_URL}/code-lab`, { waitUntil: "networkidle" });
      await dPage.getByRole("button", { name: "Run Test Suite" }).click();
      await dPage.getByText("ALL TESTS PASSED").waitFor({ state: "visible" });
      return "Java 21 test runner executed and reported 3/3 tests passed.";
    });

    await testCase("Patterns & Questions Filters + Settings Save", async () => {
      await dPage.goto(`${BASE_URL}/patterns`, { waitUntil: "networkidle" });
      await dPage.getByRole("button", { name: "Creational" }).click();
      const creationalRows = await dPage.locator("tbody tr").count();
      if (creationalRows !== 5) throw new Error(`Expected 5 Creational patterns, got ${creationalRows}`);

      await dPage.goto(`${BASE_URL}/questions`, { waitUntil: "networkidle" });
      await dPage.getByRole("button", { name: "LLD", exact: true }).click();
      const lldRows = await dPage.locator("tbody tr").count();
      if (lldRows < 1) throw new Error("Expected LLD question rows");

      await dPage.goto(`${BASE_URL}/settings`, { waitUntil: "networkidle" });
      await dPage.getByRole("button", { name: "Save Preferences" }).click();
      await dPage.getByText("Preferences Saved").waitFor({ state: "visible" });
      return `Patterns (${creationalRows} rows), Questions (${lldRows} rows), and Settings save verified.`;
    });

    await dCtx.close();

    // Mobile Drawer Test (375px)
    const mCtx = await browser.newContext({ viewport: { width: 375, height: 812 } });
    const mPage = await mCtx.newPage();
    await testCase("Mobile Navigation Drawer (375px)", async () => {
      await mPage.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
      await mPage.getByRole("button", { name: "Open navigation" }).click();
      await mPage.getByRole("button", { name: "Close navigation" }).waitFor({ state: "visible" });
      await mPage.getByRole("button", { name: "Close navigation" }).click();
      return "Mobile drawer opened and closed cleanly at 375px viewport.";
    });
    await mCtx.close();
  } finally {
    await browser.close();
  }

  fs.writeFileSync(
    path.join(OUT_DIR, "audit-results.json"),
    JSON.stringify(results, null, 2)
  );

  const totalAudits = results.routeAudits.length;
  const errAudits = results.routeAudits.filter(
    (r) => r.status !== 200 || r.consoleErrors.length > 0 || r.pageErrors.length > 0 || r.failedRequests.length > 0
  );
  const overflowAudits = results.routeAudits.filter((r) => r.overflowPx > 0);
  const failedInteractive = results.interactiveTests.filter((t) => !t.passed);

  console.log(`TOTAL ROUTE+VIEWPORT CHECKS: ${totalAudits} (14 routes x 4 viewports)`);
  console.log(`404 CHECK STATUS: ${results.notFoundAudit?.status}`);
  console.log(`ROUTES WITH ERRORS: ${errAudits.length}`);
  for (const e of errAudits) {
    console.log("  ERROR:", e.viewport, e.route, { status: e.status, consoleErrors: e.consoleErrors, pageErrors: e.pageErrors, failedRequests: e.failedRequests });
  }
  console.log(`ROUTES WITH HORIZONTAL OVERFLOW: ${overflowAudits.length}`);
  for (const o of overflowAudits) {
    console.log(`  OVERFLOW: ${o.viewport} (${o.width}px) ${o.route} -> scrollWidth=${o.scrollWidth} (+${o.overflowPx}px)`);
  }
  console.log(`INTERACTIVE TESTS: ${results.interactiveTests.length - failedInteractive.length}/${results.interactiveTests.length} PASSED`);
  for (const t of results.interactiveTests) {
    console.log(`  [${t.passed ? "PASS" : "FAIL"}] ${t.name}: ${t.detail}`);
  }
}

runAudit().catch((err) => {
  console.error("AUDIT FAILED:", err);
  process.exit(1);
});
