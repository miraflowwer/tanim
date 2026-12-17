import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const [width, height] of [
  [320, 568],
  [375, 667],
  [390, 844],
  [667, 375],
  [768, 1024],
  [1024, 768],
  [1280, 800],
  [1440, 900],
  [1920, 1080],
])
  for (const lang of ["en", "tl"]) {
    test(lang + " " + width, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.addInitScript(
        (l) => localStorage.setItem("tanim_lang", l),
        lang,
      );
      const failures: string[] = [];
      const audit = async (name: string) => {
        await expect(page.locator("h1")).toHaveCount(1);
        await page.evaluate(() => document.fonts.ready);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        if (overflow > 0) failures.push(name + " overflow " + overflow);
        const problems = await page.evaluate(() => {
          const bad = Array.from(
            document.querySelectorAll(
              "a:not(.skip),button,summary,input:not([type=radio]),.quarters label,select",
            ),
          )
            .filter((el) => {
              const { width, height } = el.getBoundingClientRect();
              return (
                el.checkVisibility() &&
                width > 0 &&
                height > 0 &&
                (width < 44 || height < 44)
              );
            })
            .map((el) => el.outerHTML.slice(0, 90));
          if (document.getAnimations().some((a) => a.playState === "running"))
            bad.push("motion");
          if (
            document.querySelector("label:has(select)") &&
            Array.from(document.querySelectorAll("label:has(select)")).some(
              (el) =>
                getComputedStyle(el).backgroundColor === "rgb(227, 240, 220)",
            )
          )
            bad.push("select highlight");
          return bad;
        });
        if (problems.length) failures.push(name + " " + problems.join(", "));
        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
          .analyze();
        for (const issue of results.violations)
          if (["serious", "critical"].includes(issue.impact ?? ""))
            failures.push(name + " " + issue.id + " " + issue.nodes[0].target);
        if (
          process.env.TANIM_SCREENSHOTS &&
          ((width === 1440 && (lang === "en" || name === "simulator")) ||
            (width === 390 && lang === "en" && name === "simulator")) &&
          ["simulator", "supply-map", "crop-library", "cooperative"].includes(
            name,
          )
        ) {
          await page.screenshot({
            path:
              "../docs/assets/" +
              (width === 390
                ? "mobile"
                : name + (lang === "tl" ? "-tagalog" : "")) +
              ".png",
            fullPage: true,
            // Keep the fixed navigation at the end of the full document capture.
            style:
              width === 390
                ? "#root{display:flex;flex-direction:column}nav{position:static;order:1}body{padding-bottom:0}"
                : undefined,
          });
        }
      };
      await page.goto("/");
      await expect(page.locator(".welcome")).toBeVisible();
      const active = page.locator("header [aria-pressed=true]");
      await expect(active).toHaveText(lang.toUpperCase());
      await expect(page.locator(".welcome .primary")).toBeEnabled();
      await audit("welcome");
      await page.locator(".welcome .primary").click();
      const finder = page.locator("input[role=combobox]");
      await expect(finder).toBeVisible();
      await expect(page).toHaveTitle(/(Step|Hakbang) 1/);
      await audit("place");
      const original = await finder.inputValue();
      await finder.click();
      const options = page.getByRole("option");
      await expect(options).toHaveCount(40);
      await expect(page.locator("section [role=status]")).toContainText("40");
      await finder.press("ArrowDown");
      await expect(finder).toHaveAttribute(
        "aria-activedescendant",
        (await options.nth(1).getAttribute("id"))!,
      );
      await finder.press("Escape");
      await expect(options).toHaveCount(0);
      await finder.fill(original);
      await finder.press("Enter");
      await expect(finder).toHaveValue(original);
      await page.locator("section .primary").click();
      await expect(page.locator("#area")).toBeVisible();
      await audit("crop");
      await page.locator("#area").fill("8");
      await page.locator("section .primary").click();
      await expect(page.locator(".history")).toBeVisible();
      await audit("simulator");
      await page.locator("section .primary").click();
      await expect(page.locator(".plan-stages button")).toHaveCount(3);
      await audit("review");
      await page.goto("/#map");
      await expect(page.locator(".map button")).toHaveCount(8);
      await audit("supply-map");
      await page.goto("/#library");
      await expect(page.locator(".cards button").first()).toBeVisible();
      await audit("library-index");
      await page.goto("/#library/purple_yam");
      await expect(page.locator(".history")).toBeVisible();
      await audit("crop-library");
      await page.goto("/#cooperative");
      await expect(page.getByRole("tab")).toHaveCount(3);
      await audit("cooperative");
      await page.getByRole("tab").nth(1).click();
      await expect(page).toHaveURL(/cooperative\/groups$/);
      await audit("groups");
      await page.getByRole("tab").last().click();
      await expect(page).toHaveURL(/cooperative\/members$/);
      await audit("members");
      expect(failures).toEqual([]);
    });
  }
test("plan, reconnect, register, remove", async ({ page }) => {
  await page.goto("/");
  await page.locator(".welcome .primary").click();
  await page.locator("section .primary").click();
  const area = page.locator("#area");
  await area.fill("0.");
  await expect(area).toHaveValue("0.");
  await area.fill("8");
  await page.route("**/api/**", (route) => route.abort());
  await page.getByText("See my result").click();
  await expect(page.getByText("Reconnect")).toBeVisible();
  await page.unroute("**/api/**");
  await page.getByText("Reconnect").click();
  await page.getByText("Continue with this plan").click();
  await page.getByText("Register planting plan").click();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".receipt h2")).toBeVisible();
  await expect(page.locator("nav")).toBeHidden();
  await expect(page.locator(".receipt button")).toBeHidden();
  await page.emulateMedia({ media: "screen" });
  await page.getByText("View cooperative records").click();
  await page.locator(".highlight button").click();
  await page.locator("dialog .danger").click();
  await expect(page.getByText("Plan removed", { exact: false })).toBeVisible();
});

test("welcome paints before geography data", async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/geographies*", async (route) => {
    await gate;
    await route.continue();
  });
  await page.goto("/");
  await expect(page.locator(".welcome h1")).toBeVisible();
  await expect(page.locator(".welcome .primary")).toBeDisabled();
  release();
  await expect(page.locator(".welcome .primary")).toBeEnabled();
});

test("recover the catalog and explore a PSA example", async ({ page }) => {
  const options = "**/api/planning-options";
  await page.route(options, (route) =>
    route.fulfill({ status: 404, json: { detail: "Not Found" } }),
  );
  await page.goto("/");
  await expect(page.locator(".catalog-notice")).toHaveCount(1);
  await page.unroute(options);
  await page.locator(".catalog-notice button").click();
  await page.locator(".try-harvest").click();
  await expect(page.locator(".history")).toContainText("76");
  await page.goto("/#map");
  await expect(page.locator(".area-index button")).toHaveCount(8);
  await page.locator(".supply-filters > button").first().click();
  await expect(page.locator("dialog.supply-picker")).toBeVisible();
});
