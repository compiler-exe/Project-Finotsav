/** Nothing sticks out sideways, at any common screen size. */
import assert from "node:assert/strict";
import test from "node:test";
import { mainHeading, MISSING_PAGE, PAGES, visit } from "./helpers.mjs";

const SIZES = [[320, 640], [390, 844], [768, 1024], [1440, 900], [1920, 1080], [844, 390]];

/** Reports a page that scrolls sideways, and words or buttons cut off. */
const findOverflow = () => {
  const screen = document.documentElement.clientWidth;
  const found = [];
  const page = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
  if (page > screen) found.push(`the page is ${page} wide`);
  for (const element of document.querySelectorAll("header a, header button, footer a, h1, h2, h3, main a, main button")) {
    if (!element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const words = document.createRange();
    words.selectNodeContents(element);
    const { left, right, width } = words.getBoundingClientRect();
    if (width && (left < -1 || right > screen + 1)) {
      found.push(`"${element.textContent.trim()}" from ${Math.round(left)} to ${Math.round(right)}`);
    }
  }
  return found;
};

for (const [width, height] of SIZES) {
  // Without motion everything is in its final place at once.
  const options = { device: { viewport: { width, height } }, reducedMotion: "reduce" };
  test(`no page overflows sideways at ${width}x${height}`, visit(options, async (page) => {
    const overflow = {};
    for (const path of [...PAGES.map((item) => item.path), MISSING_PAGE]) {
      await page.goto(path);
      await mainHeading(page).waitFor();
      await page.evaluate(() => document.fonts.ready);
      const found = await page.evaluate(findOverflow);
      if (found.length) overflow[path] = found;
    }
    assert.deepEqual(overflow, {});
  }));

  test(`moving pages do not overflow sideways at ${width}x${height}`, visit({ device: { viewport: { width, height } } }, async (page) => {
    for (const path of ["/", "/events", "/timeline", "/gallery", "/about", "/sponsors"]) {
      await page.goto(path);
      await mainHeading(page).waitFor();
      const widest = await page.evaluate(async () => {
        let most = 0;
        const end = performance.now() + 150;
        while (performance.now() < end) {
          await new Promise(requestAnimationFrame);
          most = Math.max(most, document.documentElement.scrollWidth);
        }
        return most;
      });
      assert.ok(widest <= width, `${path} is ${widest} wide while it moves`);
    }
  }));
}
