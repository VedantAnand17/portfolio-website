import { expect, test } from "@playwright/test";

test("missing articles return a useful 404 for visitors and crawlers", async ({
  request,
  page,
}) => {
  const response = await request.get("/blog/does-not-exist");
  expect(response.status()).toBe(404);
  const malformed = await request.get("/blog/%00");
  // Cloudflare may reject null bytes at the edge before the Worker sees them.
  expect([400, 404]).toContain(malformed.status());
  const longSlug = await request.get(`/blog/${"a".repeat(260)}`);
  expect(longSlug.status()).toBe(404);
  await page.goto("/blog/does-not-exist");
  await expect(
    page.getByRole("heading", { level: 1, name: "Page not found" })
  ).toBeVisible();
  await expect(
    page.getByRole("main").getByRole("link", { name: "Read the blog" })
  ).toHaveAttribute("href", "/blog");
  await expect(
    page.locator('meta[name="robots"][content*="noindex"]')
  ).toHaveAttribute("content", /noindex/);
});

test("home content works without JavaScript and fits a narrow screen", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    javaScriptEnabled: false,
    viewport: { width: 320, height: 740 },
  });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Hi, I'm Vedant Anand"
  );
  await expect(
    page.getByText("Available for contract and part-time work.", {
      exact: true,
    })
  ).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "Email me", exact: true })
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Get in touch", exact: true })
  ).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Main navigation" })
  ).toBeVisible();
  const skipLink = page.getByRole("link", { name: "Skip to content" });
  await skipLink.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(320);
  await expect(
    page.getByRole("link", { name: "View work", exact: true })
  ).toHaveAttribute("href", "#projects");
  await context.close();
});

test("experience shows every description and links each company", async ({
  page,
}) => {
  await page.goto("/");
  const work = page.locator("#work");
  await expect(
    work.getByText(
      "Developed Solidity contracts for a DeFi options protocol.",
      {
        exact: true,
      }
    )
  ).toBeVisible();
  await expect(work.getByRole("button")).toHaveCount(0);
  const company = work.getByRole("link", {
    name: "Timelock Protocol",
    exact: true,
  });
  await expect(company).toHaveAttribute("href", "https://timelock.trade");
  const box = await company.boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(24);
});

test("experience includes the Canopy acceptance and its source", async ({
  page,
}) => {
  await page.goto("/");
  const work = page.locator("#work");
  await expect(
    work.getByRole("link", { name: "Canopy by Founders Inc.", exact: true })
  ).toHaveAttribute("href", "https://founders.inc/canopy");
  await expect(
    work.getByText("Accepted, Canopy Online", { exact: true })
  ).toBeVisible();
  await expect(
    work.getByRole("link", { name: "Acceptance post on X", exact: true })
  ).toHaveAttribute(
    "href",
    "https://x.com/Vedantsx/status/2043031296813994154"
  );
});

test("work experience badges are visible in rendered output", async ({
  page,
}) => {
  await page.goto("/");
  const work = page.locator("#work");
  // Each role is named once: no badge repeats the subtitle beside it.
  await expect(work.getByText("Mentor", { exact: true })).toHaveCount(1);
  await expect(work.getByText("Founder", { exact: true })).toHaveCount(1);
  await expect(
    work.getByText("Founder & Engineer", { exact: true })
  ).toHaveCount(1);
  await expect(work.getByText("x402", { exact: true })).toHaveCount(1);
  await expect(work.getByText("DeFi", { exact: true })).toHaveCount(1);
});

test("project actions are readable touch targets with project-specific names", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const action = page
    .locator("#projects")
    .getByRole("link", { name: "Source for AgentPay", exact: true });
  await expect(action).toBeVisible();
  const box = await action.boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(44);
  expect(
    await action.evaluate((el) =>
      Number(getComputedStyle(el).fontSize.replace("px", ""))
    )
  ).toBeGreaterThanOrEqual(14);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(375);
});

test("project previews fill a consistent frame", async ({ page }) => {
  await page.goto("/");
  const images = page.locator("#projects img");
  await expect(images).toHaveCount(5);
  const previews = await images.evaluateAll((elements) =>
    elements.map((image) => {
      const box = image.getBoundingClientRect();
      const style = getComputedStyle(image);
      return {
        ratio: box.width / box.height,
        fit: style.objectFit,
        position: style.objectPosition,
      };
    })
  );
  for (const preview of previews) {
    expect(preview.ratio).toBeCloseTo(16 / 9, 1);
    expect(preview.fit).toBe("cover");
    expect(preview.position).toBe("50% 50%");
  }
});

test("GTMmaxing sits beside Bags in projects", async ({ page }) => {
  await page.goto("/");
  const projects = page.locator("#projects");
  await expect(projects.locator("h3").nth(0)).toContainText("Bags");
  await expect(projects.locator("h3").nth(1)).toContainText("GTMmaxing");
  await expect(
    projects.getByRole("link", { name: /^Website for GTMmaxing/ })
  ).toHaveAttribute("href", "https://gtmmaxing.com/");
});

test("project summaries stay compact", async ({ page }) => {
  await page.goto("/");
  const summaries = await page
    .locator("#projects h3 + p + *")
    .allTextContents();
  expect(summaries).toHaveLength(6);
  for (const summary of summaries) {
    expect(summary.trim().split(/\s+/).length).toBeLessThanOrEqual(35);
  }
});

test("each merged x402 pull request has its own card", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator("#contributions li");
  await expect(cards).toHaveCount(4);
  await Promise.all(
    [3051, 2344, 2278, 731].map(async (number) => {
      const card = cards.filter({ hasText: `PR #${number}` });
      const link = card.getByRole("link");
      await expect(link).toHaveAttribute(
        "href",
        `https://github.com/x402-foundation/x402/pull/${number}`
      );
      await expect(link).toHaveAccessibleName(
        new RegExp(`^PR #${number}, .+, for x402$`)
      );
      await expect(card.locator("time")).toHaveText(/^\d+ \w+ \d{4}$/);
      const box = await link.boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(44);
    })
  );
});

test("blog pages have summaries, one main title, and valid social images", async ({
  page,
  request,
}) => {
  await page.goto("/blog");
  await expect(page.getByRole("main")).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://www.vedant-dev.com/blog"
  );
  await expect(page.getByText(/min read/).first()).toBeVisible();
  await expect(page.getByText(/fee model, version differences/)).toBeVisible();
  await page.getByRole("link", { name: /Understanding Uniswap/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("main")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Uniswap oracle guide", exact: true })
  ).toHaveAttribute(
    "href",
    "https://developers.uniswap.org/docs/sdks/v3/guides/price-oracle"
  );
  await expect(
    page.locator('meta[property="article:modified_time"]')
  ).toHaveAttribute("content", "2026-10-08");
  const images = await page
    .locator('meta[property="og:image"]')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("content")));
  expect(images.length).toBeGreaterThan(0);
  await Promise.all(
    [...new Set(images)].map(async (image) => {
      const response = await request.get(
        new URL(image || "http://invalid.local/").pathname
      );
      expect(response.status()).toBe(200);
    })
  );
});

test("article and listing dates stay absolute in public output", async ({
  page,
}) => {
  await page.goto("/blog");
  await expect(page.locator('time[datetime="2026-01-29"]')).toHaveText(
    "29 January 2026"
  );
  await expect(page.locator('time[datetime="2025-07-12"]')).toHaveText(
    "12 July 2025"
  );

  await page.goto("/blog/uniswap-guide");
  await expect(page.locator('time[datetime="2025-07-12"]')).toHaveText(
    "12 July 2025"
  );
  await expect(page.locator('time[datetime="2026-10-08"]')).toHaveText(
    "8 October 2026"
  );
});

test("public metadata and navigation use current semantics", async ({
  page,
  request,
}) => {
  const security = await request.get("/.well-known/security.txt");
  expect(await security.text()).toContain(
    "Canonical: https://www.vedant-dev.com/.well-known/security.txt"
  );

  const sitemap = await request.get("/sitemap.xml");
  const sitemapUrls = await page.evaluate(
    async (xml) => {
      const document = new DOMParser().parseFromString(xml, "application/xml");
      return [...document.querySelectorAll("url")].map((url) => ({
        lastmod: url.querySelector("lastmod")?.textContent,
        loc: url.querySelector("loc")?.textContent,
      }));
    },
    await sitemap.text()
  );
  expect(
    sitemapUrls.find(
      ({ loc }) =>
        loc === "https://www.vedant-dev.com/blog/concentrated-liquidity"
    )?.lastmod
  ).toMatch(/^2026-10-08/);

  await page.goto("/#contact");
  const navigation = page.getByRole("navigation", {
    name: "Main navigation",
  });
  await expect(
    navigation.getByRole("link", { name: "Contact" })
  ).toHaveAttribute("aria-current", "location");
  await page.goto("/blog");
  await expect(navigation.getByRole("link", { name: "Blog" })).toHaveAttribute(
    "aria-current",
    "page"
  );
  await page.goto("/blog/uniswap-guide");
  await expect(navigation.getByRole("link", { name: "Blog" })).toHaveAttribute(
    "aria-current",
    "page"
  );
  await page.goto("/blogger");
  await expect(
    navigation.getByRole("link", { name: "Blog" })
  ).not.toHaveAttribute("aria-current", "page");
});

test("published swap example computes fees and rejects invalid inputs", async ({
  page,
}) => {
  await page.goto("/blog/uniswap-guide");
  const example = page.locator("pre").filter({ hasText: "function quoteV2" });
  await expect(example).toHaveCount(1);
  const code = await example.locator("code").textContent();
  const results = await page.evaluate((source) => {
    // Execute the complete published example, including its declarations.
    // oxlint-disable-next-line no-new-func
    const run = new Function(
      `${source}; return { quoteV2, minimumOutput, deadlineSeconds };`
    );
    const { quoteV2, minimumOutput, deadlineSeconds } = run();
    let invalidRejected = false;
    try {
      quoteV2(0n, 1000n, 2000n);
    } catch {
      invalidRejected = true;
    }
    return {
      output: String(
        quoteV2(
          1_000_000_000_000_000_000n,
          1_000_000_000_000_000_000_000n,
          2_000_000_000_000n
        )
      ),
      minimum: String(minimumOutput(2_000_000_000n, 50n)),
      deadline: deadlineSeconds(1_700_000_000_000),
      invalidRejected,
    };
  }, code);
  expect(results).toEqual({
    output: "1992013962",
    minimum: "1990000000",
    deadline: 1_700_001_800,
    invalidRejected: true,
  });
});

test("article images load with dimensions and a mobile source", async ({
  page,
  request,
}) => {
  await page.goto("/blog/concentrated-liquidity");
  const image = page.locator("article img");
  await expect(image).toHaveAttribute("loading", "lazy");
  await expect(image).toHaveAttribute("width", /\d+/);
  await expect(image).toHaveAttribute("height", /\d+/);
  await expect(image).toHaveAttribute("srcset", /480w/);
  const src = await image.getAttribute("src");
  expect(src).toBeTruthy();
  const response = await request.get(src || "/missing-image");
  expect(response.status()).toBe(200);
  const body = await response.body();
  expect(body.length).toBeLessThan(180_000);
});

test("code follows the selected theme and contact links have readable contrast", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/blog/uniswap-guide");
  const code = page.locator("pre code span[style]").first();
  const light = await code.evaluate((el) => getComputedStyle(el).color);
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  const dark = await code.evaluate((el) => getComputedStyle(el).color);
  expect(dark).not.toBe(light);
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(code).toHaveCSS("color", light);
  await page.goto("/#contact");
  const ratio = await page
    .locator("#contact a")
    .first()
    .evaluate((el) => {
      // Browser callbacks are serialized; keep this helper in the browser context.
      // oxlint-disable-next-line unicorn/consistent-function-scoping
      function luminance(rgb: string) {
        const channels = (rgb.match(/\d+/g) ?? [])
          .slice(0, 3)
          .map(Number)
          .map((value) => {
            const c = value / 255;
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          });
        return (
          channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
        );
      }
      const foreground = luminance(getComputedStyle(el).color);
      const background = luminance(
        getComputedStyle(document.body).backgroundColor
      );
      return (
        (Math.max(foreground, background) + 0.05) /
        (Math.min(foreground, background) + 0.05)
      );
    });
  expect(ratio).toBeGreaterThanOrEqual(4.5);
  expect(
    await page.locator("body").evaluate((el) => getComputedStyle(el).cursor)
  ).not.toBe("none");
});

test("domain aliases redirect to the canonical URL and keep the path", async ({
  request,
}) => {
  const response = await request.get("/blog?from=alias", {
    headers: { Host: "v3dant.com" },
    maxRedirects: 0,
  });
  expect(response.status()).toBe(308);
  expect(response.headers().location).toBe(
    "https://www.vedant-dev.com/blog?from=alias"
  );
});

test("domain alias homepages redirect without a literal path placeholder", async ({
  request,
}) => {
  await Promise.all(
    ["v3dant.com", "www.v3dant.com", "vedant-dev.com"].map(async (host) => {
      const response = await request.get("/?from=alias", {
        headers: { Host: host },
        maxRedirects: 0,
      });
      expect(response.status()).toBe(308);
      expect(response.headers().location).toBe(
        "https://www.vedant-dev.com/?from=alias"
      );
    })
  );
});

test("public profile files use the corrected project facts", async ({
  request,
}) => {
  await Promise.all(
    ["/llms.txt", "/.well-known/llms.txt", "/humans.txt"].map(async (route) => {
      const response = await request.get(route);
      expect(response.status()).toBe(200);
      const text = await response.text();
      expect(text).not.toMatch(
        /100,000|quantum-secured|500\+|900,000|maximizes LP yields/
      );
      expect(text).toMatch(/four merged pull requests/i);
    })
  );
});

// One browser page must navigate sequentially to test route and theme changes.
/* oxlint-disable no-await-in-loop */
test("every public page fits mobile widths in both themes", async ({
  page,
}) => {
  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 812 });
    for (const route of [
      "/",
      "/blog",
      "/blog/uniswap-guide",
      "/blog/concentrated-liquidity",
      "/blog/missing",
    ]) {
      await page.goto(route);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        `${route} at ${width}px`
      ).toBeLessThanOrEqual(width);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.getByRole("main")).toHaveCount(1);
      await page.getByRole("button", { name: "Switch to dark theme" }).click();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth)
      ).toBeLessThanOrEqual(width);
      await page.getByRole("button", { name: "Switch to light theme" }).click();
    }
  }
});

/* oxlint-enable no-await-in-loop */

test("canonical host serves the site without an alias loop", async ({
  request,
}) => {
  const response = await request.get("/blog", {
    headers: { Host: "www.vedant-dev.com" },
    maxRedirects: 0,
  });
  expect(response.status()).toBe(200);
});

// Images load lazily as this one page scrolls.
/* oxlint-disable no-await-in-loop */
test("home and article images show their content", async ({ page }) => {
  await page.goto("/");
  const images = page.locator("#hero img, #projects img");
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveJSProperty("complete", true);
    expect(
      await image.evaluate((el) => (el as HTMLImageElement).naturalWidth)
    ).toBeGreaterThan(0);
  }
  await page.goto("/blog/concentrated-liquidity");
  const banner = page.locator("article img");
  await banner.scrollIntoViewIfNeeded();
  await expect(banner).toHaveJSProperty("complete", true);
  expect(
    await banner.evaluate((el) => (el as HTMLImageElement).naturalWidth)
  ).toBeGreaterThan(0);
});

/* oxlint-enable no-await-in-loop */

test("original greeting and section hierarchy retain the portfolio character", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Hi, I'm Vedant Anand"
  );
  await expect(
    page.getByRole("heading", {
      name: "Agentic payments, x402 and DeFi work",
      exact: true,
    })
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Hackathon wins", exact: true })
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Get in touch", exact: true })
  ).toBeVisible();
  const order = await page
    .locator("main > section[id]")
    .evaluateAll((sections) => sections.map((section) => section.id));
  expect(order).toEqual([
    "hero",
    "about",
    "projects",
    "work",
    "hackathons",
    "education",
    "skills",
    "posts",
    "contact",
  ]);
});

test("navigation stays steady and preserves the native cursor", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  const home = nav.getByRole("link", { name: "Home", exact: true });
  const before = await nav.boundingBox();
  await home.hover();
  // Sample the settled interaction rather than passing during its first frame.
  await page.waitForTimeout(300);
  const after = await nav.boundingBox();
  expect(after?.width).toBeCloseTo(before?.width || 0, 0);
  expect(await home.evaluate((el) => getComputedStyle(el).cursor)).toBe(
    "pointer"
  );
  await page.mouse.move(40, 40);
  expect(
    await page.locator("html").evaluate((el) => getComputedStyle(el).cursor)
  ).not.toBe("none");
  await expect(page.locator('[aria-label="Animated cursor"]')).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await home.hover();
  const homeBox = await home.boundingBox();
  expect(homeBox?.width).toBe(44);
  await page.setViewportSize({ width: 375, height: 812 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(375);
});

test("project cards do not pose as links", async ({ page }) => {
  await page.goto("/");
  const card = page
    .locator("#projects")
    .getByRole("heading", { name: "AgentPay", exact: true })
    .locator("xpath=../../..");
  await card.hover();
  await expect(card).toHaveCSS("box-shadow", "none");
});

test("the featured X post is static and loads nothing from X", async ({
  page,
}) => {
  const thirdParty: string[] = [];
  page.on("request", (request) => {
    if (
      /twitter\.com|x\.com|twimg\.com/.test(new URL(request.url()).hostname)
    ) {
      thirdParty.push(request.url());
    }
  });
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/", { waitUntil: "load" });
  const posts = page.locator("#posts");
  await posts.scrollIntoViewIfNeeded();
  await expect(
    posts.getByRole("link", { name: "Read post on X", exact: true })
  ).toHaveAttribute(
    "href",
    "https://x.com/vedantsx/status/2119469968970625032"
  );
  await expect(
    posts.getByText("8 November 2026", { exact: true })
  ).toBeVisible();
  await expect(page.locator("#posts iframe")).toHaveCount(0);
  expect(thirdParty).toEqual([]);
});

test("section reveals run when the visitor scrolls into view", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.locator("#hero").evaluate(async (element) => {
    await Promise.all(
      element
        .getAnimations({ subtree: true })
        .map((animation) => animation.finished)
    );
  });
  const heading = page.getByRole("heading", {
    name: "Agentic payments, x402 and DeFi work",
    exact: true,
  });
  const reveal = heading.locator("xpath=..");
  await expect
    .poll(() =>
      reveal.evaluate((element) => Number(getComputedStyle(element).opacity))
    )
    .toBe(0);
  await heading.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      reveal.evaluate((element) => Number(getComputedStyle(element).opacity))
    )
    .toBe(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const contact = page
    .getByRole("heading", { name: "Get in touch", exact: true })
    .locator("xpath=..");
  expect(
    await contact.evaluate((element) =>
      Number(getComputedStyle(element).opacity)
    )
  ).toBe(1);
});

test("the Contact link lands on the contact section and stays there", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Contact", exact: true })
    .click();
  const contact = page.getByRole("heading", { name: "Get in touch" });
  await expect(contact).toBeInViewport();
  // Late content once pushed the section off screen after the jump.
  await page.waitForLoadState("load");
  await page.waitForTimeout(1500);
  await expect(contact).toBeInViewport();
});

test("the dock marks the section on screen", async ({ page }) => {
  await page.goto("/");
  const current = page
    .getByRole("navigation", { name: "Main navigation" })
    .locator("[aria-current]");
  await expect(current).toHaveAccessibleName("Home");
  await page.locator("#projects").evaluate((element) => {
    element.scrollIntoView({ behavior: "instant" });
  });
  await expect(current).toHaveAccessibleName("Work");
  await page.evaluate(() =>
    window.scrollTo({ behavior: "instant", top: document.body.scrollHeight })
  );
  await expect(current).toHaveAccessibleName("Contact");
  await page.evaluate(() => window.scrollTo({ behavior: "instant", top: 0 }));
  await expect(current).toHaveAccessibleName("Home");
});

test("dock items show their names on phones", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await Promise.all(
    ["Home", "Work", "Blog", "Contact"].map((label) =>
      expect(nav.getByText(label, { exact: true })).toBeVisible()
    )
  );
  const box = await nav.boundingBox();
  expect(box?.x).toBeGreaterThanOrEqual(0);
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(320);
});

test("first visits follow the system theme until the visitor chooses", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("articles end with another article and a way to get in touch", async ({
  page,
}) => {
  await page.goto("/blog/uniswap-guide");
  const footer = page.getByRole("main").locator("footer");
  await expect(
    footer.getByRole("link", { name: "Email me", exact: true })
  ).toBeVisible();
  await footer.getByRole("link", { name: /^Next article/ }).click();
  await expect(page).toHaveURL(/\/blog\/(?!uniswap-guide)/);
});

test("the footer switch returns visitors to the system theme", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const html = page.locator("html");
  const theme = page.getByRole("group", { name: "Theme" });
  await expect(theme.getByRole("radio", { name: "System" })).toBeChecked();
  await theme.getByText("Light", { exact: true }).click();
  await expect(html).not.toHaveClass(/dark/);
  await page.reload();
  await expect(html).not.toHaveClass(/dark/);
  await expect(theme.getByRole("radio", { name: "Light" })).toBeChecked();
  // The dock button and the switch share one choice.
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(theme.getByRole("radio", { name: "Dark" })).toBeChecked();
  await page.keyboard.press("Tab");
  await theme.getByRole("radio", { name: "Dark" }).press("ArrowRight");
  await expect(theme.getByRole("radio", { name: "System" })).toBeChecked();
  await expect(html).toHaveClass(/dark/);
  await page.emulateMedia({ colorScheme: "light" });
  await expect(html).not.toHaveClass(/dark/);
  expect(await page.evaluate(() => localStorage.getItem("theme"))).toBeNull();
});

test("the email address and article code can be copied", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
  await page.goto("/");
  const email = page.locator("#contact").getByRole("button");
  await expect(email).toHaveText("Copy email");
  await email.click();
  await expect(email).toHaveText("Copied");
  await expect(page.getByRole("status")).toHaveText("Copied");
  expect(await clipboard()).toBe("vedantanand.in@gmail.com");
  await expect(email).toHaveText("Copy email");

  await page.goto("/blog/uniswap-guide");
  const block = page.locator("article figure");
  await expect(block.locator("figcaption span")).toHaveText("quote.mjs");
  await block.getByRole("button", { name: "Copy" }).click();
  await expect(block.getByRole("button")).toHaveText("Copied");
  const code = await clipboard();
  expect(code).toMatch(/^function quoteV2\(/);
  expect(code).toBe(await block.locator("code").textContent());
});

test("a blocked clipboard is reported and never fails silently", async ({
  page,
}) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("Blocked"));
  });
  await page.goto("/");
  const email = page.locator("#contact").getByRole("button");
  await email.click();
  await expect(email).toHaveText("Copy failed");
});

test("articles list their sections and mark the one being read", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1360, height: 900 });
  await page.goto("/blog/uniswap-guide");
  const contents = page.getByRole("navigation", { name: "On this page" });
  await expect(contents.getByRole("link")).toHaveText(
    await page.locator("article h2").allTextContents()
  );
  await expect(contents.locator("[aria-current]")).toHaveCount(0);
  await contents.getByRole("link", { name: "Protocol versions" }).click();
  await expect(
    page.getByRole("heading", { name: "Protocol versions" })
  ).toBeInViewport();
  await expect(contents.locator("[aria-current]")).toHaveText(
    "Protocol versions"
  );

  // Without a side margin the list folds up above the article.
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(contents).toBeHidden();
  const folded = page.getByRole("main").locator("details");
  await folded.locator("summary").click();
  await expect(
    folded.getByRole("link", { name: "Protocol versions" })
  ).toBeVisible();
});

test("the x402 example shows every step without motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const steps = page.locator("#hero figure li");
  await expect(steps).toHaveCount(5);
  await expect(steps.nth(1)).toContainText("402 Payment Required");
  const styles = await steps.evaluateAll((elements) =>
    elements.map((element) => {
      const { animationName, opacity } = getComputedStyle(element);
      return { animationName, opacity };
    })
  );
  for (const style of styles) {
    expect(style).toEqual({ animationName: "none", opacity: "1" });
  }
});

test("the fade behind the dock never blocks a tap", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const hit = await page.evaluate(
    () => document.elementFromPoint(4, innerHeight - 40)?.className
  );
  expect(hit).not.toContain("dock-fade");
  await expect(page.locator(".dock-fade")).toHaveCSS("pointer-events", "none");
});

test("the toolkit groups every skill", async ({ page }) => {
  await page.goto("/");
  const toolkit = page.locator("#skills");
  await expect(toolkit.locator("dt")).toHaveText([
    "Payments",
    "Contracts",
    "Web",
    "Systems",
    "Tools",
  ]);
  await expect(toolkit.locator("dd li")).toHaveCount(15);
});
