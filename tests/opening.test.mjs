/** The opening animation that covers the home page once in each browser tab. */
import assert from "node:assert/strict";
import test from "node:test";
import { button, eventually, hold, isInReach, LAPTOP, letTimePass, link, PHONE, visit } from "./helpers.mjs";

/** The whole animation takes about 4 seconds, more on a slow computer. */
const FULL_LENGTH = 15_000;
/** Skipping has to be clearly quicker than waiting for the end. */
const SKIP_LENGTH = 2_000;

const events = (page) => link(page, "SEE THE EVENTS");
const waitUntilOpen = (page, timeout) =>
  eventually(() => isInReach(events(page)), "the opening still covers the page", timeout);

/** Waits until something has been drawn on the cover, so it can be skipped. */
async function waitUntilPlaying(page) {
  await eventually(
    () =>
      page.evaluate(() => {
        const canvas = document.querySelector("#opening canvas");
        const corner = canvas?.getContext("2d").getImageData(0, 0, 1, 1).data;
        return canvas?.checkVisibility() && corner[3] > 0;
      }),
    "the opening did not start",
  );
  assert.equal(await isInReach(events(page)), false, "the page is covered");
}

/** Notes in the page itself whether it was covered at any moment. */
const recordCover = (context) =>
  context.addInitScript(() => {
    window.wasCovered = false;
    const look = () => {
      if (document.getElementById("opening")?.checkVisibility()) window.wasCovered = true;
      requestAnimationFrame(look);
    };
    look();
  });

/** Opens the home page and checks that nothing ever covers it. */
async function assertNoOpening(page, open) {
  await recordCover(page.context());
  await open();
  await waitUntilOpen(page);
  await page.waitForLoadState("networkidle");
  assert.equal(await page.evaluate(() => window.wasCovered), false, "the opening showed up");
}

for (const [size, device] of Object.entries({ laptop: LAPTOP, phone: PHONE })) {
  test(`the opening plays and then uncovers the page on a ${size}`, visit({ at: "/", device, opening: true }, async (page) => {
    await waitUntilPlaying(page);
    const first = await page.screenshot();
    await eventually(async () => !(await page.screenshot()).equals(first), "the picture does not move");
    await waitUntilOpen(page, FULL_LENGTH);
    await events(page).click();
    await page.waitForURL("**/events");
  }));
}

const SKIPS = {
  "a click": (page) => page.mouse.click(300, 300),
  "the wheel": (page) => page.mouse.wheel(0, 600),
  Enter: (page) => page.keyboard.press("Enter"),
  Esc: (page) => page.keyboard.press("Escape"),
  "the space bar": (page) => page.keyboard.press("Space"),
};
for (const [name, skip] of Object.entries(SKIPS)) {
  test(`${name} skips the opening`, visit({ at: "/", opening: true }, async (page) => {
    await waitUntilPlaying(page);
    await skip(page);
    await waitUntilOpen(page, SKIP_LENGTH);
    assert.equal(new URL(page.url()).pathname, "/");
  }));
}

test("a tap skips the opening without pressing the link below it", visit({ at: "/", device: PHONE, opening: true }, async (page) => {
  await waitUntilPlaying(page);
  await page.getByText("Tap to skip").waitFor();
  const box = await events(page).boundingBox();
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await waitUntilOpen(page, SKIP_LENGTH);
  assert.equal(new URL(page.url()).pathname, "/");
}));

test("a long press skips the opening without pressing the link below it", visit({ at: "/", device: PHONE, opening: true }, async (page) => {
  await waitUntilPlaying(page);
  const box = await events(page).boundingBox();
  await hold(page, { x: box.x + box.width / 2, y: box.y + box.height / 2 }, 700);
  await waitUntilOpen(page, SKIP_LENGTH);
  await letTimePass(page, 500);
  assert.equal(new URL(page.url()).pathname, "/");
}));

test("the rest of a trackpad flick does not glide into the city", visit({ at: "/", opening: true }, async (page) => {
  await waitUntilPlaying(page);
  // Sent inside the page, as a trackpad's steps follow each other closely.
  const reachedCity = await page.evaluate(
    () =>
      new Promise((done) => {
        let step = 0;
        let count = 0;
        // The opening keeps every step to itself, so none may arrive here.
        addEventListener("wheel", () => count++);
        const timer = setInterval(() => {
          const deltaY = 60 * Math.exp(-step / 14);
          document.querySelector("main").dispatchEvent(new WheelEvent("wheel", { deltaY, bubbles: true, cancelable: true }));
          if (++step < 45) return;
          clearInterval(timer);
          done(count);
        }, 16);
      }),
  );
  assert.equal(reachedCity, 0);
  await waitUntilOpen(page, SKIP_LENGTH);
}));

/** Holds back every script, as a very slow connection does. */
const delayScripts = (page, ms) =>
  page.route("**/_next/static/**/*.js", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, ms));
    await route.continue().catch(() => {});
  });

test("a tap opens the page before its scripts have arrived", visit({ device: PHONE, opening: true }, async (page) => {
  await delayScripts(page, 2_500);
  await page.goto("/", { waitUntil: "commit" });
  await eventually(() => page.evaluate(() => document.getElementById("opening")?.checkVisibility()), "never covered");
  await page.touchscreen.tap(195, 300);
  await waitUntilOpen(page, SKIP_LENGTH);
}));

test("scripts that arrive late do not cover the page again", visit({ opening: true }, async (page) => {
  await delayScripts(page, 5_000);
  await page.goto("/", { waitUntil: "commit" });
  await waitUntilOpen(page);
  await page.evaluate(() => {
    window.wasCovered = false;
    const cover = document.getElementById("opening");
    new MutationObserver(() => (window.wasCovered ||= !cover.hidden)).observe(cover, { attributes: true });
  });
  // The city only moves once the scripts run.
  await page.locator(".landing[data-live]").waitFor();
  await letTimePass(page, 500);
  assert.equal(await page.evaluate(() => window.wasCovered), false);
}));

test("skipping with the wheel does not also glide into the city", visit({ at: "/", opening: true }, async (page) => {
  await waitUntilPlaying(page);
  await page.mouse.wheel(0, 900);
  await waitUntilOpen(page, SKIP_LENGTH);
  // The hint stays until the visitor has glided in.
  await eventually(
    () => page.getByText("Scroll to glide in").evaluate((hint) => Number(getComputedStyle(hint.parentElement).opacity) === 1),
    "the hint to glide in is gone",
  );
}));

test("the opening plays once in a tab, and again in a new tab", visit({ at: "/", opening: true }, async (page, { context }) => {
  await waitUntilPlaying(page);
  await page.keyboard.press("Enter");
  await waitUntilOpen(page, SKIP_LENGTH);
  await assertNoOpening(page, () => page.reload());

  await link(page, "Events").click();
  await page.waitForURL("**/events");
  await link(page, "FINOTSAV 4.0").click();
  await page.waitForURL(/\/$/);
  await waitUntilOpen(page);
  assert.equal(await page.evaluate(() => window.wasCovered), false, "it played again after coming back");

  const secondTab = await context.newPage();
  await secondTab.goto("/");
  await waitUntilPlaying(secondTab);
}));

test("the opening does not play with reduced motion", visit({ opening: true, reducedMotion: "reduce" }, async (page) => {
  await assertNoOpening(page, () => page.goto("/"));
}));

test("the opening does not play once motion is paused", visit({ at: "/events", opening: true }, async (page) => {
  await button(page, "Pause motion").click();
  await button(page, "Play motion").waitFor();
  await assertNoOpening(page, () => page.goto("/"));
}));

test("without JavaScript the home page is simply there", visit({ opening: true, javaScriptEnabled: false }, async (page) => {
  await page.goto("/");
  assert.ok(await isInReach(events(page)), "the page is covered");
}));

test("the page still opens when its scripts fail to load", async () => {
  // Checked by hand here, as the blocked files would count as errors.
  let isOpen = false;
  await visit({ opening: true }, async (page) => {
    await page.route("**/_next/static/**/*.js", (route) => route.abort());
    await page.goto("/");
    assert.equal(await isInReach(events(page)), false, "covered at first");
    await waitUntilOpen(page, FULL_LENGTH);
    isOpen = true;
  })().catch((error) => {
    if (!isOpen) throw error;
  });
});
