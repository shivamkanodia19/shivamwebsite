import type { Page } from "@playwright/test";
import { analyticsValueRegistry } from "../src/analytics/events";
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
    await expect(page.locator(".xp-row")).toHaveCount(5);
    await expect(page.locator("img")).not.toHaveCount(0);

    /* the hero logos are desktop only */
    for (const image of await page.locator("img:not(.hero-logo img)").all()) {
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

test("mobile experience rows keep role text readable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const lastCard = page.locator(".xp-row").last();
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
  await page.goto("/projects#beyond");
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
  await expect(project.getByText("Designed the flow from a conversation to structured clinical info.")).toBeVisible();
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
  await expect(page.getByText("Product Engineering Intern", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Business Insights Intern", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Co-founder", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Incoming Commercial Strategy & Operations Intern", { exact: true })).toBeVisible();
  const experienceTop = await page.locator("#work").evaluate((element) => element.getBoundingClientRect().top);
  expect(experienceTop).toBeLessThan(900);
});

test("30-second evidence scan exposes proof and contact paths", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  for (const proof of ["Incoming @ Zipline", "approved most drafts", "Whataburger", "Top tenth", "volunteer program", "cattle futures", "Aggie Venture Fund"]) {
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
  await expect(page.locator(".build")).toHaveCount(3);
  const shot = page.getByAltText(/Sideline Saturday gameplay/);
  await shot.scrollIntoViewIfNeeded();
  await expect.poll(() => shot.evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBe(1440);
  await expect(page.getByText(/fixed rules check every one/)).toBeVisible();
  await expect(page.getByRole("link", { name: /Sticky Markdown Notes/i })).toBeVisible();
  await expect(page.locator(".project-card")).toHaveCount(8);
  await expect(page.getByAltText(/honorable mention check/)).toBeVisible();
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(/[\u2013\u2014]/);
});

test("recognition lists selectivity and the strength record", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#recognition");
  await expect(page.getByRole("heading", { name: "Recognition" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Three first-place USAPL meets/ })).toHaveAttribute("href", /openpowerlifting\.org/);
  await expect(page.getByText("Competitive powerlifting")).toBeVisible();
  await expect(page.getByText("Top tenth of applicants, with ClinicalHours").first()).toBeVisible();
  await expect(page.getByText("Honorable mention")).toBeVisible();
  await expect(page.getByText("Texas A&M Ideas Challenge")).toBeVisible();
  await expect(page.getByAltText("Y Combinator").first()).toBeVisible();
});

test("home page carries no figures, only years", async ({ page }) => {
  await page.goto("/");
  const text = (await page.locator("main").innerText()).replace(/\S+@\S+\.\S+/g, "").replace(/\b20\d\d\b/g, "");
  expect(text).not.toMatch(/[\d$%]/);
});

test.describe("hero photos", () => {
  const caption = (page: Page) => page.locator(".photos-caption");

  test("lead the page and hold their space before they load", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.route(/\.webp|src\/photos|@imagetools/, (route) => (route.request().resourceType() === "image" ? route.abort() : route.continue()));
    await page.goto("/");
    const frame = await page.locator(".photos-frame").boundingBox();
    expect(frame!.width).toBeGreaterThanOrEqual(400);
    expect(frame!.width / frame!.height).toBeCloseTo(1.25, 1);
  });

  test("every photo is described and shown", async ({ page }) => {
    await page.goto("/");
    const images = page.locator(".photos-img");
    expect(await images.count()).toBeGreaterThanOrEqual(3);
    for (const image of await images.all()) {
      expect(((await image.getAttribute("alt")) ?? "").length).toBeGreaterThan(20);
    }
  });

  test("move with the arrow keys and stay put afterwards", async ({ page }) => {
    await page.goto("/");
    const first = await caption(page).innerText();
    await expect(page.getByRole("button", { name: "Pause photos" })).toBeVisible();
    await page.keyboard.press("Tab");
    await page.locator(".photos-track").focus();
    await page.keyboard.press("ArrowRight");
    await expect(caption(page)).not.toHaveText(first);
    await expect(page.getByRole("button", { name: "Play photos" })).toBeVisible();
    await page.keyboard.press("Home");
    await expect(caption(page)).toHaveText(first);
    await page.getByRole("button", { name: "Previous photo" }).click();
    await expect(caption(page)).not.toHaveText(first);
  });

  test("move by themselves, except with reduced motion", async ({ page }) => {
    await page.goto("/");
    const first = await caption(page).innerText();
    await expect(caption(page)).not.toHaveText(first, { timeout: 9_000 });

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await expect(page.getByRole("button", { name: /Pause|Play/ })).toHaveCount(0);
    await page.waitForTimeout(7_500);
    await expect(caption(page)).toHaveText(first);
    await page.getByRole("button", { name: "Next photo" }).click();
    await expect(caption(page)).not.toHaveText(first);
  });

  test("swipe on a phone", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await page.goto("/");
    const first = await caption(page).innerText();
    const box = (await page.locator(".photos-track").boundingBox())!;
    const y = box.y + box.height / 2;
    const touch = await context.newCDPSession(page);
    await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 320, y }] });
    for (let x = 300; x >= 60; x -= 20) await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] });
    await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect(caption(page)).not.toHaveText(first);
    await expect(page.getByRole("button", { name: "Play photos" })).toBeVisible();
    await context.close();
  });
});

test("landing page stays short", async ({ page }) => {
  for (const viewport of [
    { width: 1440, height: 900, maxPageHeight: 2600 },
    { width: 390, height: 844, maxPageHeight: 5200 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    expect(pageHeight).toBeLessThanOrEqual(viewport.maxPageHeight);
  }
});

test("Temper has no page of its own and links to the live dashboard", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of ["/", "/projects"]) {
    await page.goto(path);
    const link = path === "/" ? page.getByRole("link", { name: /Temper/ }).first() : page.getByRole("link", { name: /Open the dashboard/ });
    await expect(link).toHaveAttribute("href", path === "/" ? "https://www.felt.bet" : "https://www.felt.bet/claude");
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(page.locator('a[href="/work/temper"]')).toHaveCount(0);
    const text = await page.locator("body").innerText();
    expect(text).not.toMatch(/conflicts: 0|4,031|\b\d+ (tests|commits)\b/i);
  }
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
  { path: "/work/matic", h1: "An AI inbox for physicians.", next: { name: "Legends Global", href: "/work/legends" } },
  { path: "/work/legends", h1: "AT&T Stadium & the Dallas Cowboys.", next: { name: "ClinicalHours", href: "/work/clinicalhours" } },
  { path: "/work/clinicalhours", h1: "Volunteer software for free clinics.", next: { name: "Matic", href: "/work/matic" } },
];

/* Never on the public site: confidential names, overclaims, stale facts, test or commit counts. */
const forbiddenCopy = /athenaOne|SalesDW|Ball Arena|Antler|SoFi|built for 400\+|ran the A\/B|700\+|May 2028|\b\d+ (tests|commits)\b|test count|commit count|Brier|raghav|@tamu\.edu/i;

for (const viewport of [
  { name: "1440", width: 1440, height: 900 },
  { name: "390", width: 390, height: 844 },
]) {
  test(`case pages stay scannable at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.getByRole("link", { name: /Matic, Product Engineering Intern/ }).click();
    await expect(page).toHaveURL(/\/work\/matic$/);

    for (const study of casePages) {
      if (!page.url().endsWith(study.path)) await page.goto(study.path);
      await expect(page.getByRole("heading", { level: 1, name: study.h1 })).toBeVisible();
      if (viewport.width >= 1024) await expect(page.getByRole("navigation", { name: "Case studies" }).getByRole("link")).toHaveCount(3);
      await expect(page.getByText("What I'm not claiming")).toHaveCount(0);
      await expect(page.getByRole("link", { name: `Next: ${study.next.name}` })).toHaveAttribute("href", study.next.href);
      expect(await page.locator(".demo-tile").count()).toBeGreaterThan(0);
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
    await expect(page.getByText(/pricing is projected to add/).first()).toBeVisible();
    await page.getByRole("link", { name: "All work" }).click();
    await expect(page).toHaveURL(/\/#work$/);
  });
}

test("Zipline has no page of its own and old links land on the experience list", async ({ page }) => {
  await page.goto("/work/zipline");
  await expect(page).toHaveURL(/\/#work$/);
  await expect(page.getByRole("link", { name: /Zipline, incoming Commercial Strategy/ })).toHaveAttribute("href", "https://www.zipline.com/");
});

test("case page demos are keyboard operable", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/work/legends");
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

test("command menu opens with Control+K and navigates to Legends", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  // The shortcut listener attaches when the app mounts, so wait for the nav first.
  await expect(page.locator(".nav-jump")).toBeVisible();
  await page.keyboard.press("Control+K");
  const dialog = page.getByRole("dialog", { name: "Jump to a page" });
  await expect(dialog).toBeVisible();
  const input = dialog.getByRole("combobox", { name: "Search pages, demos and links" });
  await expect(input).toBeFocused();
  await input.fill("Legends");
  await expect(dialog.getByRole("option").first()).toContainText("Legends");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/work\/legends$/);
  await expect(dialog).toBeHidden();
});

test("compare slider moves with the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/work/matic");
  const handle = page.locator(".compare-handle[role='slider']").first();
  await handle.scrollIntoViewIfNeeded();
  const before = Number(await handle.getAttribute("aria-valuenow"));
  await handle.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect.poll(async () => Number(await handle.getAttribute("aria-valuenow"))).toBe(before + 10);
  await page.keyboard.press("Home");
  await expect(handle).toHaveAttribute("aria-valuenow", "0");
});

test("in-page links settle below the header, and page changes never show a scroll", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const sectionTop = (id: string) => page.locator(`#${id}`).evaluate((el) => Math.round(el.getBoundingClientRect().top));

  await page.getByRole("navigation", { name: "Primary navigation" }).getByRole("button", { name: "Recognition" }).click();
  await expect(page).toHaveURL(/#recognition$/);
  await expect.poll(() => sectionTop("recognition")).toBeGreaterThanOrEqual(60);
  await expect.poll(() => sectionTop("recognition")).toBeLessThanOrEqual(120);
  await page.waitForTimeout(900);
  const homeScroll = await page.evaluate(() => window.scrollY);

  /* A new page starts at the top in its first frame instead of racing up from the old position. */
  await page.evaluate(() => {
    const seen: number[] = [];
    (window as unknown as { seen: number[] }).seen = seen;
    const watch = () => {
      /* the old page stays up, unmoved, until the new one is ready */
      if (document.querySelector("h1")?.textContent?.startsWith("Beyond")) seen.push(window.scrollY);
      window.requestAnimationFrame(watch);
    };
    watch();
  });
  await page.getByRole("link", { name: /All projects/ }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await page.waitForTimeout(500);
  const seen = await page.evaluate(() => (window as unknown as { seen: number[] }).seen);
  expect(seen.length).toBeGreaterThan(0);
  expect(seen.filter((y) => y > 0)).toEqual([]);

  await page.goBack();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(homeScroll);
});

test("in-page links jump without motion when the visitor asks for less", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.getByRole("navigation", { name: "Primary navigation" }).getByRole("button", { name: "Recognition" }).click();
  await expect.poll(() => page.locator("#recognition").evaluate((el) => el.getBoundingClientRect().top)).toBeLessThan(200);
});

test("each case page opens with the short version and stays brief", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const study of casePages) {
    await page.goto(study.path);
    await expect(page.locator(".brief dt")).toHaveText(["What I did", "Result", "Built with"]);
    const bottom = await page.locator(".brief-result").evaluate((el) => el.getBoundingClientRect().bottom);
    expect(bottom, `${study.path} result is on the first screen`).toBeLessThanOrEqual(900);
    const words = await page.locator("main").evaluate((el) => (el as HTMLElement).innerText.split(/\s+/).length);
    expect(words, `${study.path} words`).toBeLessThanOrEqual(430);
  }
});

test("the name docks into the navigation and comes back", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".wordmark")).toHaveCSS("opacity", "0");
  await page.evaluate(() => window.scrollTo(0, 700));
  await expect(page.locator(".wordmark")).toHaveCSS("opacity", "1");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator(".wordmark")).toHaveCSS("opacity", "0");
});

test("time per page and section reaches analytics, and every section is a known one", async ({ browser, baseURL }) => {
  /* PostHog ignores automated browsers, so this visit has to look like a person's. */
  const context = await browser.newContext({
    baseURL,
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
  });
  await context.addInitScript(() => Object.defineProperty(navigator, "webdriver", { get: () => false }));
  await context.addInitScript(() => Object.defineProperty(navigator, "userAgentData", { get: () => undefined }));
  await context.route("https://posthog.invalid/**", (route) => route.abort());
  const page = await context.newPage();
  const known: readonly string[] = analyticsValueRegistry.section_id;
  for (const path of ["/", "/projects", "/work/matic", "/work/legends", "/work/clinicalhours"]) {
    await page.goto(path);
    await expect(page.locator("main section[id]").first()).toBeVisible();
    const ids = await page.locator("main section[id]").evaluateAll((els) => els.filter((el) => !el.parentElement?.closest("section[id]")).map((el) => el.id));
    expect(ids.filter((id) => !known.includes(id)), `${path} sections missing from the registry`).toEqual([]);
  }
  await page.locator("#pilot").scrollIntoViewIfNeeded();
  await page.waitForTimeout(3_500);
  await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  const sent = await page.evaluate(() => (window.__analyticsTestCapturedPayloads ?? []).map((e) => (e as { event: string }).event));
  expect(sent).toContain("page_time");
  expect(sent).toContain("section_time");
  await context.close();
});
