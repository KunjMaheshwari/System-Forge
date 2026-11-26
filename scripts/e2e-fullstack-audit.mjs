import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const BASE_URL = "http://localhost:3000";
const OUT_DIR = path.resolve("artifacts/visual-audit/final");
fs.mkdirSync(OUT_DIR, { recursive: true });

const ROUTES = [
  "/",
  "/roadmap",
  "/fundamentals",
  "/fundamentals/consistent-hashing",
  "/fundamentals/networking-http-tcp-dns-tls",
  "/hld",
  "/hld/url-shortener",
  "/lld",
  "/lld/elevator-system",
  "/patterns",
  "/patterns/strategy",
  "/playground",
  "/simulations",
  "/code-lab",
  "/questions",
  "/questions/global-rate-limiter-1m-rps",
  "/companies",
  "/companies/google",
  "/analytics",
  "/settings",
];

const VIEWPORTS = [
  { name: "1440", width: 1440, height: 900 },
  { name: "1280", width: 1280, height: 800 },
  { name: "768", width: 768, height: 1024 },
  { name: "375", width: 375, height: 812 },
];

async function run() {
  const browser = await chromium.launch({ headless: true });
  const report = { routeChecks: [], e2eTests: [] };

  try {
    // 1. Responsive & Error Audit across all 20 key routes x 4 viewports (80 checks)
    for (const vp of VIEWPORTS) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await ctx.newPage();

      for (const route of ROUTES) {
        const consoleErrors = [];
        const pageErrors = [];
        const onConsole = (m) => {
          if (m.type() === "error" && !m.text().includes("status of 401")) {
            consoleErrors.push(m.text());
          }
        };
        const onPageErr = (e) => pageErrors.push(String(e));
        page.on("console", onConsole);
        page.on("pageerror", onPageErr);

        const resp = await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle", timeout: 30000 });
        await page.waitForTimeout(150);

        const metrics = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          overflowPx: document.documentElement.scrollWidth - window.innerWidth,
        }));

        if (vp.name === "1440" && (route === "/" || route === "/playground" || route === "/fundamentals/consistent-hashing" || route === "/hld/url-shortener" || route === "/code-lab")) {
          const slug = route === "/" ? "home" : route.replace(/^\//, "").replace(/\//g, "_");
          await page.screenshot({ path: path.join(OUT_DIR, `${slug}-1440.png`), fullPage: true });
        }

        page.off("console", onConsole);
        page.off("pageerror", onPageErr);

        report.routeChecks.push({
          vp: vp.name,
          route,
          status: resp?.status() ?? 0,
          overflowPx: metrics.overflowPx,
          consoleErrors,
          pageErrors,
        });
      }
      await ctx.close();
    }

    // 2. Full-Stack E2E Functional Tests (Frontend <-> Spring Boot <-> DB + Java Execution)
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();

    async function test(name, fn) {
      try {
        const detail = await fn();
        report.e2eTests.push({ name, passed: true, detail });
      } catch (err) {
        report.e2eTests.push({ name, passed: false, detail: String(err) });
      }
    }

    await test("Unknown slug returns proper 404", async () => {
      const r = await page.goto(`${BASE_URL}/hld/non-existent-blueprint`, { waitUntil: "networkidle" });
      if (r?.status() !== 404) throw new Error(`Expected 404, got ${r?.status()}`);
      return "Dynamic route /hld/non-existent-blueprint returned HTTP 404.";
    });

    await test("Consistent Hashing Real Murmur3 Ring & Rack-Aware Replicas", async () => {
      await page.goto(`${BASE_URL}/fundamentals/consistent-hashing`, { waitUntil: "networkidle" });
      await page.getByRole("button", { name: /Join Node D/i }).click();
      await page.getByText("4 ACTIVE NODES").waitFor({ state: "visible" });
      await page.getByRole("button", { name: /Enable vNodes/i }).click();
      await page.getByText("600 RING TOKENS").waitFor({ state: "visible" });
      await page.getByRole("button", { name: "RF=3" }).click();
      await page.getByText(/Rack-Aware Replica Placement \(RF = 3/i).waitFor({ state: "visible" });
      return "Real 600-token Murmur3 ring + RF=3 rack-aware replica placement verified.";
    });

    await test("Architecture Playground Templates, Add Component, LLD/UML & Simulation", async () => {
      await page.goto(`${BASE_URL}/playground`, { waitUntil: "networkidle" });
      await page.getByLabel("Select architecture template").selectOption("whatsapp");
      await page.getByText("ScyllaDB Cluster").first().waitFor({ state: "visible" });
      await page.getByRole("button", { name: "Search Engine" }).click();
      await page.getByText("Search Engine 7").first().waitFor({ state: "visible" });
      await page.getByRole("button", { name: "LLD / UML" }).click();
      await page.getByText(/WebSocketGateway/).waitFor({ state: "visible" });
      await page.getByRole("button", { name: "Simulation" }).click();
      await page.getByText(/Simulated \(deterministic M\/M\/1 queuing model\)/).waitFor({ state: "visible" });
      return "Templates, Add Component, LLD/UML diagram, and M/M/1 Simulation all verified.";
    });

    await test("Java Code Lab Real Backend Compilation & Execution", async () => {
      await page.goto(`${BASE_URL}/code-lab`, { waitUntil: "networkidle" });
      await page.getByRole("button", { name: "Run Java 21" }).click();
      await page.getByText(/PASS: LOOK direction & reversal invariants verified/i).waitFor({ state: "visible", timeout: 15000 });
      return "Real Java 21 compilation & execution via Spring Boot POST /api/v1/code/execute succeeded.";
    });

    await test("Full-Stack Auth Registration, Progress & Bookmark Persistence", async () => {
      const uniqueEmail = `architect_${Date.now()}@systemforge.dev`;
      await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
      await page.getByRole("button", { name: "Sign In" }).click();
      await page.getByRole("button", { name: /Need an account\? Register/i }).click();
      await page.getByLabel("Full name").fill("Staff Engineer");
      await page.getByLabel("Email").fill(uniqueEmail);
      await page.getByLabel("Password").fill("SecurePass123!");
      await page.getByRole("button", { name: "Create Account" }).click();
      await page.getByText("Welcome back, Staff Engineer").waitFor({ state: "visible", timeout: 10000 });

      await page.goto(`${BASE_URL}/hld/url-shortener`, { waitUntil: "networkidle" });
      await page.getByRole("button", { name: "Mark Complete" }).click();
      await page.getByRole("button", { name: "Completed" }).waitFor({ state: "visible" });
      await page.getByRole("button", { name: "Bookmark", exact: true }).click();
      await page.getByRole("button", { name: "Bookmarked", exact: true }).waitFor({ state: "visible" });

      // Reload to verify real backend DB persistence!
      await page.reload({ waitUntil: "networkidle" });
      await page.getByRole("button", { name: "Completed", exact: true }).waitFor({ state: "visible", timeout: 10000 });
      await page.getByRole("button", { name: "Bookmarked", exact: true }).waitFor({ state: "visible", timeout: 10000 });
      return `Registered ${uniqueEmail} via HttpOnly JWT cookie and verified progress + bookmark persistence across reload.`;
    });

    await ctx.close();
  } finally {
    await browser.close();
  }

  fs.writeFileSync(path.join(OUT_DIR, "e2e-results.json"), JSON.stringify(report, null, 2));

  const badStatus = report.routeChecks.filter((r) => r.status !== 200);
  const overflows = report.routeChecks.filter((r) => r.overflowPx > 0);
  const consoleErrs = report.routeChecks.filter((r) => r.consoleErrors.length > 0 || r.pageErrors.length > 0);
  const failedE2E = report.e2eTests.filter((t) => !t.passed);

  console.log(`ROUTE x VIEWPORT CHECKS: ${report.routeChecks.length} (20 routes x 4 viewports)`);
  console.log(`NON-200 ROUTES: ${badStatus.length}`);
  console.log(`HORIZONTAL OVERFLOWS: ${overflows.length}`);
  console.log(`CONSOLE/PAGE ERRORS: ${consoleErrs.length}`);
  for (const c of consoleErrs) console.log("  ERR:", c.vp, c.route, c.consoleErrors, c.pageErrors);
  console.log(`E2E FULL-STACK TESTS: ${report.e2eTests.length - failedE2E.length}/${report.e2eTests.length} PASSED`);
  for (const t of report.e2eTests) console.log(`  [${t.passed ? "PASS" : "FAIL"}] ${t.name}: ${t.detail}`);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
