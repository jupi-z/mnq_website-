import { mkdirSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";

const routes = ["", "solutions", "solutions/zamurek", "solutions/monarque-connect", "solutions/happiguest", "groupe", "services", "partenariats", "contact", "mentions-legales", "confidentialite"];

async function settleVisualAssets(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const images = [...document.images];
    images.forEach((image) => { image.loading = "eager"; });
    await Promise.all(images.map((image) => image.decode().catch(() => undefined)));
    const finiteAnimations = document.getAnimations().filter((animation) => {
      const iterations = animation.effect?.getComputedTiming().iterations;
      return iterations !== Infinity;
    });
    await Promise.all(finiteAnimations.map((animation) => animation.finished.catch(() => undefined)));
  });
}

test("all public FR and EN pages fit across narrow, breakpoint and wide viewports", async ({ page }) => {
  test.setTimeout(180_000);
  for (const width of [280, 300, 320, 340, 360, 375, 390, 414, 430, 540, 600, 700, 760, 761, 768, 800, 820, 821, 900, 901, 960, 1024, 1100, 1101, 1124, 1200, 1280, 1366, 1440, 1600, 1920, 2560]) {
    await page.setViewportSize({ width, height: 850 });
    for (const locale of ["fr", "en"]) {
      for (const route of routes) {
        const url = `/${locale}/${route}${route ? "/" : ""}`;
        const response = await page.goto(url);
        expect(response?.status(), url).toBe(200);
        await expect(page.locator("main h1").first(), url).toBeVisible();
        const dimensions = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, viewport: innerWidth }));
        expect(dimensions.width, `${url} at ${width}px`).toBeLessThanOrEqual(dimensions.viewport + 1);
      }
    }
  }
});

test("tablet layouts give cards and supporting content enough room", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto("/fr/solutions/");
  const solutionLayout = await page.evaluate(() => {
    const cards = document.querySelector(".initiative-grid")!;
    const photo = document.querySelector(".solutions-support .support-grid > img")!;
    const copy = document.querySelector(".solutions-support .support-grid > div")!;
    const cardRect = cards.getBoundingClientRect();
    const photoRect = photo.getBoundingClientRect();
    const copyRect = copy.getBoundingClientRect();
    return {
      columns: getComputedStyle(cards).gridTemplateColumns.split(" ").length,
      lastCardWidth: document.querySelector<HTMLElement>(".initiative-grid > .initiative-card:last-child")!.getBoundingClientRect().width,
      cardWidth: document.querySelector<HTMLElement>(".initiative-grid > .initiative-card")!.getBoundingClientRect().width,
      cardGridWidth: cardRect.width,
      photoRatio: photoRect.width / photoRect.height,
      copyStartsAfterPhoto: copyRect.top >= photoRect.bottom
    };
  });
  expect(solutionLayout.columns).toBe(2);
  expect(solutionLayout.lastCardWidth).toBeCloseTo(solutionLayout.cardWidth, 0);
  expect(solutionLayout.cardGridWidth).toBeGreaterThan(solutionLayout.lastCardWidth * 1.9);
  expect(solutionLayout.photoRatio).toBeGreaterThan(1.45);
  expect(solutionLayout.copyStartsAfterPhoto).toBeTruthy();

  await page.goto("/fr/contact/");
  const contactColumns = await page.locator(".contact-layout").evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(" ").length);
  expect(contactColumns).toBe(1);

  const footerContactSpan = await page.locator(".footer-contact").evaluate((element) => getComputedStyle(element).gridColumn);
  expect(footerContactSpan).toBe("1 / -1");
});

test("tablet home hero separates its text panel from the photograph", async ({ page }) => {
  for (const width of [761, 768, 800, 900]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/fr/");
    const geometry = await page.evaluate(() => {
      const hero = document.querySelector(".home-hero")!;
      const copy = document.querySelector(".home-hero-copy")!.getBoundingClientRect();
      const image = document.querySelector<HTMLImageElement>(".home-hero > .atlas-photo")!;
      const imageRect = image.getBoundingClientRect();
      return {
        copyBottom: copy.bottom,
        imageTop: imageRect.top,
        imagePosition: getComputedStyle(image).position,
        heroShade: getComputedStyle(hero.querySelector(".hero-shade")!).display
      };
    });
    expect(geometry.imageTop, `hero image at ${width}px`).toBeGreaterThanOrEqual(geometry.copyBottom);
    expect(geometry.imagePosition).toBe("relative");
    expect(geometry.heroShade).toBe("none");
  }
});

test("mid-size desktop hero keeps clear space between its action and tagline", async ({ page }) => {
  for (const width of [901, 1024, 1100, 1101, 1124, 1200, 1280, 1301, 1320, 1340, 1360, 1361]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/fr/");
    const gap = await page.evaluate(() => {
      const action = document.querySelector(".home-hero-copy .action-link")!.getBoundingClientRect();
      const note = document.querySelector(".hero-note")!.getBoundingClientRect();
      return note.top - action.bottom;
    });
    expect(gap, `hero action/tagline spacing at ${width}px`).toBeGreaterThanOrEqual(24);
  }
});

test("mobile navigation opens, closes and language switch preserves route", async ({ page }) => {
  const failedResponses: string[] = [];
  page.on("response", (response) => {
    if (response.status() >= 400) failedResponses.push(`${response.status()} ${response.url()}`);
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/fr/solutions/zamurek/");
  await page.getByRole("button", { name: "Ouvrir le menu" }).click();
  await expect(page.locator("#mobile-navigation")).toHaveClass(/is-open/);
  await page.locator("#mobile-navigation").getByRole("link", { name: /services/i }).click();
  await expect(page).toHaveURL(/\/fr\/services\/$/);
  await page.locator(".footer-locales").getByRole("link", { name: "EN" }).click();
  await expect(page).toHaveURL(/\/en\/services\/$/);
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  expect(failedResponses).toEqual([]);
});

test("local fonts and initiative photography are applied in the visible card stack", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/fr/");
  await page.evaluate(() => document.fonts.ready);
  const result = await page.evaluate(async () => {
    const images = [...document.querySelectorAll<HTMLImageElement>(".initiative-card img")];
    await Promise.all(images.map((image) => { image.loading = "eager"; return image.decode(); }));
    return {
      bodyFont: getComputedStyle(document.body).fontFamily,
      displayFont: getComputedStyle(document.querySelector(".home-hero h1 em")!).fontFamily,
      cards: images.map((image) => ({ width: image.naturalWidth, zIndex: getComputedStyle(image).zIndex }))
    };
  });
  expect(result.bodyFont).toContain("Manrope");
  expect(result.displayFont).toContain("Instrument Serif");
  expect(result.cards).toHaveLength(3);
  expect(result.cards.every((image) => image.width > 0 && image.zIndex === "0")).toBeTruthy();
  const headerLogo = page.locator(".site-header .brand img");
  await expect(headerLogo).toBeVisible();
  expect(await headerLogo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
});

test("contact form submits to the relay and confirms only after a successful response", async ({ page }) => {
  let submitted: Record<string, unknown> | undefined;
  await page.route("**/api/contact", async (route) => {
    submitted=route.request().postDataJSON() as Record<string, unknown>;
    await route.fulfill({status:202,contentType:"application/json",body:JSON.stringify({ok:true})});
  });
  await page.goto("/fr/contact/");
  await page.getByLabel(/Votre nom/).fill("Ameno Example");
  await page.getByLabel(/Votre adresse e-mail/).fill("ameno@example.com");
  await page.getByLabel(/Votre projet/).fill("Un échange de démonstration");
  await page.getByRole("button", { name: "Envoyer ma demande" }).click();
  await expect(page).toHaveURL(/\/fr\/contact\/recu\/$/);
  await expect(page.getByText(/Votre demande a bien été transmise/i)).toBeVisible();
  expect(submitted).toMatchObject({locale:"fr",name:"Ameno Example",email:"ameno@example.com",project:"Un échange de démonstration",website:""});
});

test("public metadata, canonical routes, sitemap and robots agree", async ({ page, request }) => {
  const publicRelease = process.env.NEXT_PUBLIC_SITE_READY === "true";
  await page.goto("/fr/");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://monarquegrp.com/fr/");
  await expect(page.locator('link[hreflang="en"]')).toHaveAttribute("href", "https://monarquegrp.com/en/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", publicRelease ? /^index/ : /noindex/);
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain(publicRelease ? "Allow: /" : "Disallow: /");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("https://monarquegrp.com/fr/solutions/zamurek/");
  expect(sitemap).toContain("https://monarquegrp.com/en/solutions/happiguest/");
  expect(sitemap).not.toContain("contact/recu");
  const data = (await page.locator('script[type="application/ld+json"]').allTextContents()).flatMap((json) => JSON.parse(json));
  expect(data.find((item) => item["@type"] === "Organization")).toMatchObject({
    legalName: "MonarQue Group S.A.S.",
    email: "contact@monarquegrp.com",
    identifier: expect.arrayContaining([
      expect.objectContaining({ propertyID: "RCCM", value: "CD/KWZ/RCCM/26-B-00523" }),
      expect.objectContaining({ propertyID: "Identification nationale", value: "14-F4300-N00001Y" })
    ])
  });
});

test("solutions desktop spacing and supporting card match the Figma frame", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/fr/solutions/");
  const geometry = await page.evaluate(() => {
    const rect = (selector: string) => {
      const element = document.querySelector(selector);
      if (!element) throw new Error(`Missing ${selector}`);
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x, y, width, height };
    };
    return {
      header: rect(".header-inner"),
      eyebrow: rect(".solutions-top .eyebrow"),
      title: rect(".solutions-top h1"),
      intro: rect(".solutions-top .page-intro"),
      cards: rect(".solutions-top .initiative-grid"),
      card: rect(".solutions-top .initiative-card"),
      support: rect(".solutions-support"),
      supportImage: rect(".solutions-support .support-grid > img"),
      supportCopy: rect(".solutions-support .support-grid > div"),
      actionColor: getComputedStyle(document.querySelector(".solutions-support .action-link")!).backgroundColor
    };
  });
  expect(geometry.header.height).toBe(104);
  expect(geometry.eyebrow.y).toBeCloseTo(168, 0);
  expect(geometry.title.y).toBeCloseTo(217, 0);
  expect(geometry.intro.y).toBeCloseTo(393, 0);
  expect(geometry.cards.y).toBeCloseTo(454, 0);
  expect(geometry.card.height).toBeCloseTo(500, 0);
  expect(geometry.support.y).toBeCloseTo(1018, 0);
  expect(geometry.supportImage.x).toBe(80);
  expect(geometry.supportImage.y).toBeCloseTo(1098, 0);
  expect(geometry.supportImage.width).toBeCloseTo(624, 0);
  expect(geometry.supportImage.height).toBeCloseTo(440, 0);
  expect(geometry.supportCopy.x).toBe(768);
  expect(geometry.actionColor).toBe("rgb(19, 42, 36)");
});

test("make local reference captures for desktop, mobile and major routes", async ({ page }) => {
  mkdirSync("test-results/visual", { recursive: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/fr/");
  await settleVisualAssets(page);
  await page.screenshot({ path: "test-results/visual/home-desktop.png", fullPage: true });
  await page.goto("/fr/solutions/");
  await settleVisualAssets(page);
  await page.screenshot({ path: "test-results/visual/solutions-desktop.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/fr/");
  await settleVisualAssets(page);
  await page.screenshot({ path: "test-results/visual/home-mobile.png", fullPage: true });
  await page.goto("/fr/contact/");
  await settleVisualAssets(page);
  await page.screenshot({ path: "test-results/visual/contact-mobile.png", fullPage: true });
});
