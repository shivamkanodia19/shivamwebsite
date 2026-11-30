import { expect, test } from "./playwright-test";

const homeViewports = [
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1280x800", width: 1280, height: 800 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "390x844", width: 390, height: 844 },
  { name: "375x667", width: 375, height: 667 },
];

test("public analytics attempts are contained by the QA PostHog sink", async ({ page, posthogRequests }) => {
  await page.goto("/");
  await expect.poll(() => posthogRequests.length, { timeout: 5_000 }).toBeGreaterThan(0);
  expect(posthogRequests.every((request) => request.url.startsWith("https://posthog.invalid/") && request.aborted)).toBe(true);
});

for (const viewport of homeViewports) {
  test(`homepage layout ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Shivam Kanodia" })).toBeVisible();
    await expect(page.locator(".xp-card")).toHaveCount(3);
    await expect(page.locator("img")).not.toHaveCount(0);

    for (const image of await page.locator("img").all()) {
      await image.scrollIntoViewIfNeeded();
    }
    await page.waitForTimeout(150);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);

    const brokenImages = await page.locator("img").evaluateAll((images) =>
      images.filter((image) => !(image as HTMLImageElement).complete || (image as HTMLImageElement).naturalWidth === 0).length,
    );
    expect(brokenImages).toBe(0);

    const text = await page.locator("body").innerText();
    expect(text).not.toMatch(/[\u2013\u2014]/);

    const forbiddenFonts = await page.locator("h1, h2, h3, p, a, button").evaluateAll((elements) =>
      elements.filter((element) => /Playfair/i.test(getComputedStyle(element).fontFamily)).length,
    );
    expect(forbiddenFonts).toBe(0);

    await page.screenshot({ path: `verify-home-${viewport.name}.png`, fullPage: true });
  });
}

test("mobile experience cards keep role text readable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const lastCard = page.locator(".xp-card").last();
  await lastCard.scrollIntoViewIfNeeded();
  await expect(lastCard).toBeVisible();
  const roleSize = await page.locator(".xp-role").last().evaluate((el) => Number.parseFloat(getComputedStyle(el).fontSize));
  expect(roleSize).toBeGreaterThanOrEqual(12);
  const zipline = await page.locator(".incoming-role").evaluate((el) => el.getBoundingClientRect().right);
  expect(zipline).toBeLessThanOrEqual(390);
});

test("mobile menu closes on Escape and returns focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Open navigation" });
  await toggle.click();
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeHidden();
  await expect(toggle).toBeFocused();
});

test("poster is contained and directly accessible", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#selected");
  const poster = page.getByAltText("Cattle futures forecasting research poster");
  await poster.scrollIntoViewIfNeeded();
  await expect(poster).toBeVisible();
  await expect.poll(() => poster.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  const objectFit = await poster.evaluate((image) => getComputedStyle(image).objectFit);
  expect(objectFit).toBe("contain");
  await expect(page.getByRole("link", { name: /View the poster/ })).toHaveAttribute("href", "/img/research-poster.jpg");
});

test("project proof stays readable and reduced motion is respected", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/projects");
  const project = page.locator(".project-card").filter({ hasText: "Clara" });
  await expect(project.getByText("I designed the flow from conversation to structured clinical information.")).toBeVisible();
  const resume = page.getByRole("link", { name: /Resume/ }).first();
  await resume.focus();
  const focusStyle = await resume.evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(focusStyle).not.toBe("none");
  const transitionDuration = await project.evaluate((el) => getComputedStyle(el).transitionDuration.split(",")[0]);
  expect(Number.parseFloat(transitionDuration)).toBeLessThanOrEqual(0.001);
});

test("15-second recruiter scan identifies the complete range", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.getByText("Software Engineering Intern", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Business Insights Intern", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Co-founder", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Commercial Strategy & Operations Intern", { exact: true })).toBeVisible();
  const experienceTop = await page.locator("#work").evaluate((element) => element.getBoundingClientRect().top);
  expect(experienceTop).toBeLessThan(900);
});

test("30-second evidence scan exposes proof and contact paths", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  for (const proof of ["~90 min", "$3.6M", "+325%", "Top 10%", "700+ students", "65 inputs", "Aggie Venture Fund"]) {
    await expect(page.getByText(proof, { exact: false }).first()).toBeAttached();
  }
  await expect(page.getByRole("link", { name: /Resume/ }).first()).toHaveAttribute("href", "/resume.pdf");
  await expect(page.getByRole("link", { name: /LinkedIn/ }).first()).toHaveAttribute("href", /linkedin\.com/);
  await expect(page.getByRole("link", { name: /Email/ }).first()).toHaveAttribute("href", /^mailto:/);
});

test("projects page shows builds with verifiable receipts", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/projects");
  await expect(page.getByRole("heading", { name: "Things I build for myself" })).toBeVisible();
  await expect(page.locator(".build")).toHaveCount(4);
  const shot = page.getByAltText(/Sideline Saturday gameplay/);
  await shot.scrollIntoViewIfNeeded();
  await expect.poll(() => shot.evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBe(1440);
  for (const receipt of ["294 unit tests", "221 unit and end-to-end tests", "Risk-gated", "Strategy hints"]) {
    await expect(page.getByText(receipt, { exact: true })).toBeAttached();
  }
  await expect(page.getByRole("link", { name: /Sticky Markdown Notes/i })).toBeVisible();
  await expect(page.locator(".project-card")).toHaveCount(7);
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(/[\u2013\u2014]/);
});

test("recognition lists selectivity and the strength record", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#recognition");
  await expect(page.getByRole("heading", { name: "Selected and placed." })).toBeVisible();
  await expect(page.getByRole("link", { name: /Three first-place USAPL meets/ })).toHaveAttribute("href", /openpowerlifting\.org/);
  await expect(page.getByText("152.5 kg competition bench")).toBeVisible();
  await expect(page.getByText("Top 10% of Y Combinator applicants")).toBeVisible();
});

test("hero profile card is a primary visual element", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".hero-proof")).toBeVisible();
  const portraitWidth = await page.locator(".hero-portrait").evaluate((image) => image.getBoundingClientRect().width);
  expect(portraitWidth).toBeGreaterThanOrEqual(240);
});

test("landing page stays short", async ({ page }) => {
  for (const viewport of [
    { width: 1440, height: 900, maxPageHeight: 4000 },
    { width: 390, height: 844, maxPageHeight: 6800 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    expect(pageHeight).toBeLessThanOrEqual(viewport.maxPageHeight);
  }
});

test("Temper page embeds the live dashboard", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.getByRole("link", { name: /Temper/ }).first().click();
  await expect(page).toHaveURL(/\/work\/temper$/);
  await expect(page.getByRole("heading", { name: "Temper, options bots trading live." })).toBeVisible();
  await expect(page.locator("iframe.bots-iframe")).toHaveAttribute("src", "https://alphaforge-rho.vercel.app");
  await expect(page.getByText("Shared paper account, no real money")).toBeVisible();
});

for (const viewport of [
  { name: "1440x900", width: 1440, height: 900 },
  { name: "390x844", width: 390, height: 844 },
]) {
  test(`pitch layout ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/pitch");
    await expect(page.getByRole("heading", { name: "Shivam Kanodia" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Matic" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Legends Global" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "ClinicalHours" })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    const text = await page.locator("body").innerText();
    expect(text).not.toMatch(/[\u2013\u2014]/);
    await page.screenshot({ path: `verify-pitch-${viewport.name}.png`, fullPage: true });
  });
}

for (const viewport of [
  { name: "1440", width: 1440, height: 900 },
  { name: "390", width: 390, height: 844 },
]) {
  test(`case pages stay scannable at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.getByRole("link", { name: /Matic, Software Engineering Intern/ }).click();
    await expect(page).toHaveURL(/\/work\/matic$/);
    await expect(page.getByRole("heading", { name: "PulseMatic, the physician inbox." })).toBeVisible();
    await expect(page.getByText("PulseMatic workflow · illustration").first()).toBeVisible();
    await expect(page.getByText(/90% in physician review/).first()).toBeVisible();
    await expect(page.getByText(/90 minutes/).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Next.*Legends Global/ })).toHaveAttribute("href", "/work/legends");
    await expect(page.getByText("Owned")).toHaveCount(0);

    await page.goto("/work/legends");
    await expect(page.getByRole("heading", { name: "Food and beverage work across Legends venues." })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Four projects" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Stadium food and beverage recommendations" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Pricing model for 1,400+ SKUs" })).toBeVisible();
    await expect(page.locator(".curve-notes").getByText(/\$3\.6M/)).toBeVisible();
    await expect(page.getByText(/From one stadium to the portfolio/)).toHaveCount(0);
    await expect(page.getByText("whitespace", { exact: false })).toHaveCount(0);
    await expect(page.getByText("Owned")).toHaveCount(0);

    await page.goto("/work/clinicalhours");
    await expect(page.getByRole("heading", { name: "The volunteer desk, in software." })).toBeVisible();
    await expect(page.getByAltText("ClinicalHours opportunity list, sorted by distance")).toBeVisible();
    await expect(page.getByAltText("ClinicalHours opportunity map interface")).toBeVisible();
    await expect(page.getByText("Good Bull Pitch, 3rd place, $200.")).toBeVisible();
    await expect(page.getByText("Owned")).toHaveCount(0);
    const clinicalText = await page.locator("body").innerText();
    expect(clinicalText).not.toMatch(/raghav|@tamu\.edu|patient record|email address/i);
    expect(clinicalText).not.toMatch(/[\u2013\u2014]/);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    await expect(page.getByRole("link", { name: /Next.*Projects/ })).toHaveAttribute("href", "/projects");
    await page.getByRole("link", { name: "All experience" }).click();
    await expect(page).toHaveURL(/\/#work$/);
  });
}
