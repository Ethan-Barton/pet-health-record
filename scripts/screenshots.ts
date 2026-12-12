/**
 * Captures README screenshots from the demo account.
 * Run with the app up (npm run dev) and seeded: npx tsx scripts/screenshots.ts
 */
import { chromium } from "@playwright/test";

const base = process.env.APP_URL ?? "http://localhost:3000";

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1280, height: 820 },
    deviceScaleFactor: 2,
  });
  await page.goto(base);
  await page.getByRole("button", { name: "Try the demo" }).click();
  await page.waitForURL("**/pets");
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: "docs/dashboard.png" });

  await page.getByText("Biscuit", { exact: true }).filter({ visible: true }).first().click();
  await page.waitForURL(/\/pets\/[a-z0-9]+$/);
  await page
    .getByRole("heading", { name: "Recent vet visits" })
    .filter({ visible: true })
    .waitFor();
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: "docs/pet-overview.png", fullPage: true });
  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
