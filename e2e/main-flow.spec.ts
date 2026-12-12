import { expect, test, type Page } from "@playwright/test";

// With Cache Components, Next keeps recently visited pages mounted but hidden
// (React <Activity>), so a label can match a field on a hidden page. Only ever
// target visible fields.
const field = (page: Page, label: string) =>
  page.getByLabel(label, { exact: true }).filter({ visible: true });
const tab = (page: Page, name: string) =>
  page
    .getByRole("navigation", { name: "Pet record sections" })
    .getByRole("link", { name, exact: true });

const isoDate = (offsetDays: number) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString().slice(0, 10);
};

async function signUp(page: Page) {
  const email = `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;
  await page.goto("/signup");
  await field(page, "Your name").fill("E2E Owner");
  await field(page, "Email").fill(email);
  await field(page, "Password").fill("a-long-test-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/pets$/);
  return email;
}

test("owner records a vaccine, sees it coming up, and shares the record", async ({
  page,
  browser,
}) => {
  await signUp(page);
  await expect(page.getByText("No pets yet")).toBeVisible();

  // Add a pet
  await page.getByRole("link", { name: "Add a pet" }).first().click();
  await field(page, "Name").fill("Juniper");
  await field(page, "Species").selectOption("CAT");
  await field(page, "Breed").fill("Maine Coon");
  await page.getByRole("button", { name: "Add pet" }).click();
  await expect(page.getByRole("heading", { name: "Juniper" })).toBeVisible();

  // Record a vaccine that's due in 5 days
  await tab(page, "Vaccinations").click();
  await field(page, "Vaccine").fill("FVRCP");
  await field(page, "Date given").fill(isoDate(-360));
  await field(page, "Next due").fill(isoDate(5));
  await page.getByRole("button", { name: "Save vaccination" }).click();
  await expect(page.getByText("Vaccination saved.")).toBeVisible();
  await expect(page.getByText("Due in 5 days")).toBeVisible();

  // It shows up on the dashboard
  await page.getByRole("link", { name: "Pets", exact: true }).click();
  await expect(page.getByRole("link", { name: "Juniper: FVRCP" })).toBeVisible();

  // Share the record and open it as a stranger (no cookies)
  await page.getByText("Juniper", { exact: true }).filter({ visible: true }).first().click();
  await tab(page, "Sharing").click();
  await field(page, "Who is it for?").fill("Dr. Rivera");
  await page.getByRole("button", { name: "Create link" }).click();
  const shareUrl = await page
    .getByRole("textbox", { name: /Share link for Dr. Rivera/ })
    .inputValue();

  const stranger = await browser.newContext();
  const vet = await stranger.newPage();
  await vet.goto(shareUrl);
  await expect(vet.getByRole("heading", { name: "Juniper" })).toBeVisible();
  await expect(vet.getByText("FVRCP")).toBeVisible();
  await expect(vet.getByRole("button", { name: /log out/i })).toHaveCount(0);

  // Revoking cuts off access immediately
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Revoke" }).click();
  await expect(page.getByText("Revoked", { exact: true })).toBeVisible();
  await vet.reload();
  await expect(vet.getByRole("heading", { name: "This link isn't active" })).toBeVisible();
  await stranger.close();
});

test("validation errors keep what the user typed", async ({ page }) => {
  await signUp(page);
  await page.goto("/pets/new");
  await field(page, "Microchip number").fill("123");
  await page.getByRole("button", { name: "Add pet" }).click();
  await expect(page.getByText("Name is required")).toBeVisible();
  await expect(page.getByText("Microchip numbers are 9 to 15 letters or digits")).toBeVisible();
  await expect(field(page, "Microchip number")).toHaveValue("123");
});

test("signed-out visitors are sent to log in", async ({ page }) => {
  await page.goto("/pets");
  await expect(page).toHaveURL(/\/login$/);
});

test("the demo account is browsable but read-only", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try the demo" }).click();
  await expect(page).toHaveURL(/\/pets$/);
  await expect(page.getByText("You're exploring the read-only demo.")).toBeVisible();

  await page.getByText("Biscuit", { exact: true }).filter({ visible: true }).first().click();
  await tab(page, "Weight").click();
  await field(page, "Weight").fill("30");
  await page.getByRole("button", { name: "Save weight" }).click();
  await expect(
    page.getByText("The demo account is read-only.", { exact: false }).filter({ visible: true }),
  ).toBeVisible();
});
