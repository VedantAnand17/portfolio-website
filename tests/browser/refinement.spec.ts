import { expect, test } from "@playwright/test";

test("intro actions have distinct surfaces and comfortable touch targets", async ({
  page,
}) => {
  await page.goto("/");
  const hero = page.locator("#hero");
  await expect(hero.getByRole("heading", { level: 1 })).toHaveText(
    "Hi, I'm Vedant Anand"
  );
  const work = hero.getByRole("link", { name: "View work", exact: true });
  const email = hero.getByRole("link", { name: "Email me", exact: true });
  expect(
    await work.evaluate((element) => getComputedStyle(element).backgroundColor)
  ).not.toBe("rgba(0, 0, 0, 0)");
  const boxes = await Promise.all([work.boundingBox(), email.boundingBox()]);
  for (const box of boxes) {
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }
  await expect(email).toHaveAttribute(
    "href",
    "mailto:vedantanand.in@gmail.com"
  );
  await work.click();
  await expect(page).toHaveURL(/#projects$/);
});

test("section and project typography keep a consistent readable hierarchy", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const sizes = await page
    .locator("main h2")
    .evaluateAll((elements) =>
      elements.map((element) =>
        Number(getComputedStyle(element).fontSize.replace("px", ""))
      )
    );
  for (const size of sizes) {
    expect(size).toBeLessThanOrEqual(32);
  }
  const titles = await page.locator("#projects h3").evaluateAll((elements) =>
    elements.map((element) => {
      const style = getComputedStyle(element);
      return (
        Number(style.lineHeight.replace("px", "")) /
        Number(style.fontSize.replace("px", ""))
      );
    })
  );
  for (const ratio of titles) {
    expect(ratio).toBeGreaterThanOrEqual(1.3);
  }
});

test("tooltips wait for intent then appear promptly across navigation", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.goto("/");
  const details = page.getByRole("button", {
    name: "Details for Timelock Protocol",
    exact: true,
  });
  await details.click();
  await expect(details).toHaveAttribute("aria-expanded", "true");
  // Freeze browser time so a busy runner cannot overshoot the hover delay.
  await page.clock.pauseAt(new Date("2026-01-01T01:00:00Z"));
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await nav.getByRole("link", { name: "Home", exact: true }).hover();
  await page.clock.runFor(120);
  await expect(page.getByRole("tooltip")).toBeHidden();
  await page.clock.runFor(230);
  await expect(page.getByRole("tooltip")).toHaveText("Home");
  await nav.getByRole("link", { name: "Work", exact: true }).hover();
  await expect(page.getByRole("tooltip")).toHaveText("Work", { timeout: 200 });
  const animations = await page
    .getByRole("tooltip")
    .evaluate((element) => element.getAnimations().length);
  expect(animations).toBe(0);
});

test("section entrances stay short and avoid blur rendering", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const timing = await page.locator(".blur-fade").evaluateAll((elements) =>
    elements.map((element) => {
      const style = getComputedStyle(element);
      return {
        duration: Number(style.animationDuration.replace("s", "")),
        delay: Number(style.animationDelay.replace("s", "")),
        keys: element
          .getAnimations()
          .flatMap(
            (animation) =>
              (animation.effect as KeyframeEffect)?.getKeyframes() || []
          ),
      };
    })
  );
  for (const reveal of timing) {
    expect(reveal.duration).toBeLessThanOrEqual(0.25);
    expect(reveal.delay).toBeLessThanOrEqual(0.08);
    for (const frame of reveal.keys) {
      expect(frame.filter || "none").toBe("none");
    }
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  const states = await page.locator(".blur-fade").evaluateAll((elements) =>
    elements.map((element) => ({
      opacity: getComputedStyle(element).opacity,
      transform: getComputedStyle(element).transform,
      animation: getComputedStyle(element).animationName,
    }))
  );
  for (const state of states) {
    expect(state).toEqual({
      opacity: "1",
      transform: "none",
      animation: "none",
    });
  }
});

test("press feedback is subtle and reduced motion keeps controls still", async ({
  page,
}) => {
  await page.goto("/");
  const action = page
    .locator("#hero")
    .getByRole("link", { name: "View work", exact: true });
  await action.hover();
  await page.mouse.down();
  await expect
    .poll(() =>
      action.evaluate(
        (element) => new DOMMatrix(getComputedStyle(element).transform).a
      )
    )
    .toBeLessThan(1);
  const scale = await action.evaluate(
    (element) => new DOMMatrix(getComputedStyle(element).transform).a
  );
  expect(scale).toBeGreaterThanOrEqual(0.95);
  expect(scale).toBeLessThan(1);
  await page.mouse.move(5, 5);
  await page.mouse.up();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await action.hover();
  await page.mouse.down();
  expect(
    await action.evaluate((element) => getComputedStyle(element).transform)
  ).toBe("none");
  await page.mouse.move(5, 5);
  await page.mouse.up();
});

test("keyboard disclosure reveals readable experience immediately", async ({
  page,
}) => {
  await page.goto("/");
  const details = page.getByRole("button", {
    name: "Details for Timelock Protocol",
    exact: true,
  });
  await details.click();
  await expect(details).toHaveAttribute("aria-expanded", "true");
  await details.click();
  await expect(details).toHaveAttribute("aria-expanded", "false");
  await details.focus();
  await page.keyboard.press("Space");
  await expect(details).toHaveAttribute("aria-expanded", "true");
  const state = await page.evaluate(() => {
    const button = document.querySelector<HTMLButtonElement>(
      'button[aria-label="Details for Timelock Protocol"]'
    );
    const panel = document.querySelector(
      `#${CSS.escape(button?.getAttribute("aria-controls") || "missing")}`
    );
    const content = panel?.querySelector("p");
    return {
      opacity: content && getComputedStyle(content).opacity,
      fullyVisible:
        panel &&
        [panel, ...panel.querySelectorAll("*")].every(
          (element) => getComputedStyle(element).opacity === "1"
        ),
      animations: panel
        ?.getAnimations({ subtree: true })
        .filter((animation) => animation.playState === "running").length,
    };
  });
  expect(state.opacity).toBe("1");
  expect(state.fullyVisible).toBe(true);
  expect(state.animations).toBe(0);
  await page.keyboard.press("Space");
  await expect(details).toHaveAttribute("aria-expanded", "false");
});

test("printing and scrolling back up never leave blank sections", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const pending = page.locator('.blur-fade[data-reveal="pending"]');
  await expect(pending.first()).toBeAttached();
  await page.emulateMedia({ media: "print" });
  await expect(pending.first()).toHaveCSS("opacity", "1");
  await page.emulateMedia({ media: "screen" });

  // A reload restores a scrolled position, leaving content above the fold.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.reload();
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(0);
  await expect(page.locator("#about .blur-fade[data-reveal]")).toHaveCount(0);
});

test("article code keeps readable colors and no literal backticks", async ({
  page,
}) => {
  await page.goto("/blog/uniswap-guide");
  const inline = page.locator("article p code").first();
  expect(
    await inline.evaluate(
      (element) => getComputedStyle(element, "::before").content
    )
  ).toBe("none");
  const worstRatio = () =>
    page.locator("article pre").evaluate((pre) => {
      // Browser callbacks are serialized; keep this helper in the browser context.
      // oxlint-disable-next-line unicorn/consistent-function-scoping
      function luminance(rgb: string) {
        const [r, g, b] = (rgb.match(/\d+/g) ?? []).map((value) => {
          const c = Number(value) / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return r * 0.2126 + g * 0.7152 + b * 0.0722;
      }
      const background = luminance(getComputedStyle(pre).backgroundColor);
      const colors = [...pre.querySelectorAll("span[style]")].map(
        (span) => getComputedStyle(span).color
      );
      const line = pre.querySelector("[data-line]") as Element;
      colors.push(getComputedStyle(line, "::before").color);
      return Math.min(
        ...colors.map((color) => {
          const foreground = luminance(color);
          return (
            (Math.max(foreground, background) + 0.05) /
            (Math.min(foreground, background) + 0.05)
          );
        })
      );
    });
  expect(await worstRatio()).toBeGreaterThanOrEqual(4.5);
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect.poll(worstRatio).toBeGreaterThanOrEqual(4.5);
});

test("keyboard focus on a project preview outlines its card", async ({
  page,
}) => {
  await page.goto("/");
  const preview = page.getByRole("link", {
    name: "View AgentPay",
    exact: true,
  });
  await preview.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(preview).toBeFocused();
  // The ring sits outside the card so it never lands on the dark screenshot.
  const card = preview.locator("..");
  await expect(card).not.toHaveCSS("outline-style", "none");
  await expect(card).not.toHaveCSS("outline-width", "0px");
  await expect(card).toHaveCSS("outline-offset", "2px");
});
