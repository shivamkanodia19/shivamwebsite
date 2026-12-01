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
    await expect(page.locator(".xp-card")).toHaveCount(4);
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
  const zipline = await page.locator(".xp-zipline").evaluate((el) => el.getBoundingClientRect().right);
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
  for (const proof of ["~90 min", "$3.6M", "+325%", "Top 10%", "1,000+ students", "65 inputs", "Aggie Venture Fund"]) {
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
  for (const receipt of ["No live order without manual confirmation", "Risk-gated", "Strategy hints"]) {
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
    { width: 1440, height: 900, maxPageHeight: 6000 },
    { width: 390, height: 844, maxPageHeight: 11000 },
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
  await expect(page.getByRole("heading", { level: 1, name: "A strategy lab that trades options on a paper account." })).toBeVisible();
  const frame = page.locator("iframe.tp-embed-frame");
  await expect(frame).toHaveAttribute("src", "https://alphaforge-rho.vercel.app");
  await expect(frame).toHaveAttribute("title", /Temper live paper-trading dashboard/);
  await expect(frame).toHaveAttribute("sandbox", /allow-scripts/);
  await expect(page.getByRole("link", { name: /Open the full dashboard/ })).toHaveAttribute("href", "https://alphaforge-rho.vercel.app");
  await expect(page.getByText("No real money", { exact: false }).first()).toBeVisible();
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(/conflicts: 0|4,031|\b\d+ (tests|commits)\b/i);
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

const casePages = [
  { path: "/work/matic", h1: "An AI inbox for physicians that knows when not to write.", next: { name: "Legends Global", href: "/work/legends" } },
  { path: "/work/legends", h1: "One stadium, three questions, and tools designed to scale to 400+ venues.", next: { name: "ClinicalHours", href: "/work/clinicalhours" } },
  { path: "/work/clinicalhours", h1: "Students weren't the bottleneck. Clinics were.", next: { name: "Temper", href: "/work/temper" } },
  { path: "/work/temper", h1: "A strategy lab that trades options on a paper account.", next: { name: "Zipline", href: "/work/zipline" } },
  { path: "/work/zipline", h1: "Next: helping drone delivery grow.", next: { name: "Matic", href: "/work/matic" } },
];

/* Never on the public site: confidential names, overclaims, stale facts, test or commit counts. */
const forbiddenCopy = /athenaOne|SalesDW|Ball Arena|Antler|Althais|SoFi|built for 400\+|ran the A\/B|700\+|May 2028|\b\d+ (tests|commits)\b|test count|commit count|Brier|raghav|@tamu\.edu/i;

for (const viewport of [
  { name: "1440", width: 1440, height: 900 },
  { name: "390", width: 390, height: 844 },
]) {
  test(`case pages stay scannable at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.getByRole("link", { name: /Matic, Software Engineering Intern/ }).click();
    await expect(page).toHaveURL(/\/work\/matic$/);

    for (const study of casePages) {
      if (!page.url().endsWith(study.path)) await page.goto(study.path);
      await expect(page.getByRole("heading", { level: 1, name: study.h1 })).toBeVisible();
      if (viewport.width >= 1024) await expect(page.getByRole("navigation", { name: "Case studies" }).getByRole("link")).toHaveCount(5);
      await expect(page.getByText("What I'm not claiming", { exact: true })).toBeVisible();
      await expect(page.getByRole("link", { name: `Next: ${study.next.name}` })).toHaveAttribute("href", study.next.href);
      expect(await page.locator("[role='img']").count()).toBeGreaterThan(0);
      expect(await page.locator("[aria-live]").count()).toBeGreaterThan(0);

      for (const image of await page.locator("main img").all()) await image.scrollIntoViewIfNeeded();
      await page.waitForTimeout(150);
      const brokenImages = await page.locator("img").evaluateAll((images) =>
        images.filter((image) => !(image as HTMLImageElement).complete || (image as HTMLImageElement).naturalWidth === 0).length,
      );
      expect(brokenImages, `${study.path} broken images`).toBe(0);

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${study.path} horizontal overflow`).toBeLessThanOrEqual(1);

      const text = await page.locator("body").innerText();
      expect(text, `${study.path} dashes`).not.toMatch(/[\u2013\u2014]/);
      expect(text, `${study.path} forbidden copy`).not.toMatch(forbiddenCopy);

      /* Rendered text, including scaled SVG labels, stays at 12px or larger. */
      const tooSmall = await page.evaluate(() =>
        [...document.querySelectorAll("body *")]
          .filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim()))
          .filter((el) => (el as HTMLElement).offsetParent !== null || el instanceof SVGElement)
          .filter((el) => {
            const size = Number.parseFloat(getComputedStyle(el).fontSize);
            if (el instanceof SVGGraphicsElement && el.ownerSVGElement) {
              const m = el.getScreenCTM();
              return size * (m ? Math.hypot(m.a, m.b) : 1) < 11.5;
            }
            return size < 12;
          })
          .map((el) => `${el.tagName}: ${el.textContent?.slice(0, 30)}`),
      );
      expect(tooSmall, `${study.path} text under 12px`).toEqual([]);
    }

    await page.goto("/work/legends");
    await expect(page.getByText(/\$3\.6M/).first()).toBeVisible();
    await expect(page.getByText("PROJECTED", { exact: true }).first()).toBeVisible();
    await page.getByRole("link", { name: "All work" }).click();
    await expect(page).toHaveURL(/\/#work$/);
  });
}

test("case page demos are keyboard operable", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/work/zipline");
  const slider = page.locator("input[type='range']").first();
  await slider.scrollIntoViewIfNeeded();
  const before = await slider.inputValue();
  await slider.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => slider.inputValue()).not.toBe(before);
  const toggle = page.locator("button[aria-pressed]").first();
  await toggle.focus();
  await expect(toggle).toBeFocused();
});

test("mobile menu works on case pages", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/work/legends");
  const toggle = page.getByRole("button", { name: "Open navigation" });
  await toggle.click();
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeHidden();
});
