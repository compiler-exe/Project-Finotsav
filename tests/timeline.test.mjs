/** The run-up: a climb through the dates that can be watched again. */
import assert from "node:assert/strict";
import test from "node:test";
import { bringIntoView, button, eventually, isInReach, LAPTOP, link, mainHeading, PHONE, SIDEWAYS_PHONE, visit } from "./helpers.mjs";

/** Much longer than the climb, for slow computers. */
const CLIMB = 25_000;

const again = (page) => button(page, "Explore the story again");
/** The buttons keep out of the way while the climb plays. */
const waitUntilClimbing = (page) =>
  eventually(async () => !(await isInReach(again(page))) && (await isMoving(page)), "the climb did not start");
const waitUntilFinished = (page) =>
  eventually(async () => (await isInReach(again(page))) && !(await isMoving(page)), "the climb did not finish", CLIMB);

/** Whether the first date is still travelling across the screen. */
const isMoving = (page) =>
  page.evaluate(async () => {
    const date = document.querySelector("main li");
    const from = date.getBoundingClientRect();
    for (let frame = 0; frame < 4; frame++) await new Promise(requestAnimationFrame);
    const to = date.getBoundingClientRect();
    return Math.hypot(to.x - from.x, to.y - from.y, to.width - from.width) > 0.2;
  });

/** Every date is readable: inside the page, fully lit and not overlapping. */
async function assertAllDatesShown(page) {
  const dates = await page.getByRole("main").getByRole("listitem").evaluateAll((items) =>
    items.map((item) => {
      const words = item.querySelector("h2");
      const { left, right, top, bottom } = words.getBoundingClientRect();
      const isLit = words.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      return { text: words.textContent, isLit, isInside: left >= 0 && right <= innerWidth, left, right, top, bottom };
    }),
  );
  assert.equal(dates.length, 6);
  for (const [index, date] of dates.entries()) {
    assert.ok(date.isLit && date.isInside, `${date.text} cannot be read`);
    for (const other of dates.slice(index + 1)) {
      const isApart =
        date.right <= other.left || other.right <= date.left || date.bottom <= other.top || other.bottom <= date.top;
      assert.ok(isApart, `${date.text} covers ${other.text}`);
    }
  }
}

test("the climb plays, finishes and plays again on a laptop", visit({ at: "/timeline" }, async (page) => {
  await waitUntilClimbing(page);
  await bringIntoView(again(page));
  await waitUntilFinished(page);
  await assertAllDatesShown(page);

  await again(page).click();
  await waitUntilClimbing(page);
  // A replay scrolls up to the top, away from the button.
  await eventually(async () => {
    if (await isMoving(page)) return false;
    await bringIntoView(again(page));
    return isInReach(again(page));
  }, "the second climb did not finish", CLIMB);
  await assertAllDatesShown(page);
  assert.ok(await mainHeading(page).isVisible());
}));

for (const [name, device] of Object.entries({ phone: PHONE, "phone held sideways": SIDEWAYS_PHONE })) {
  test(`the climb plays and finishes on a ${name}`, visit({ at: "/timeline", device }, async (page) => {
    await waitUntilClimbing(page);
    await bringIntoView(again(page));
    await waitUntilFinished(page);
    await assertAllDatesShown(page);
  }));
}

for (const [name, device] of Object.entries({ laptop: LAPTOP, phone: PHONE })) {
  test(`one tap during the climb jumps to the finished chart on a ${name}`, visit({ at: "/timeline", device }, async (page) => {
    const tap = (x, y) => (device.hasTouch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
    const { width, height } = device.viewport;
    const isFinished = () => page.locator("[data-run=finished]").count();
    await waitUntilClimbing(page);
    const hint = page.getByText(device.hasTouch ? "Tap to skip" : "Click to skip");
    await hint.waitFor();
    await tap(width / 2, height / 2);
    // Far sooner than the climb would end by itself.
    await eventually(isFinished, "the tap did not skip the climb", 1_000);
    assert.equal(await hint.count(), 0, "the hint is gone");
    assert.equal(new URL(page.url()).pathname, "/timeline", "the tap pressed nothing else");
    await assertAllDatesShown(page);

    await again(page).click();
    await waitUntilClimbing(page);
    // Elsewhere, or the browser takes both taps for one double tap.
    await tap(width / 2, height / 4);
    await eventually(isFinished, "the tap did not skip the replay", 1_000);
  }));
}

test("a double click on the replay button still plays the climb", visit({ at: "/timeline" }, async (page) => {
  await waitUntilClimbing(page);
  await page.mouse.click(600, 400);
  await again(page).dblclick();
  await waitUntilClimbing(page);
}));

test("a replay by keyboard keeps focus on the button", visit({ at: "/timeline" }, async (page) => {
  await waitUntilClimbing(page);
  // Pausing takes it straight to the end.
  await button(page, "Pause motion").click();
  await waitUntilFinished(page);
  await again(page).focus();
  await page.keyboard.press("Enter");
  await waitUntilClimbing(page);
  assert.ok(await again(page).evaluate((element) => element === document.activeElement));
}));

test("holding Enter on the replay button plays the climb once", visit({ at: "/timeline" }, async (page) => {
  await waitUntilClimbing(page);
  await page.mouse.click(600, 400);
  await again(page).focus();
  const changes = await page.locator("[data-run]").evaluateHandle((chart) => {
    const seen = [];
    new MutationObserver(() => seen.push(chart.dataset.run)).observe(chart, { attributeFilter: ["data-run"] });
    return seen;
  });
  for (let count = 0; count < 8; count++) await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  assert.deepEqual(await changes.jsonValue(), ["playing"]);
}));

test("with motion paused the finished chart is there at once", visit({ at: "/events" }, async (page) => {
  await button(page, "Pause motion").click();
  await link(page, "Timeline").click();
  await page.waitForURL("**/timeline");
  await eventually(() => isInReach(again(page)), "the chart is not finished", 2_000);
  await assertAllDatesShown(page);
}));

test("with reduced motion the chart is complete and nothing can be replayed", visit({ at: "/timeline", reducedMotion: "reduce" }, async (page) => {
  await page.waitForLoadState("networkidle");
  await assertAllDatesShown(page);
  assert.equal(await isMoving(page), false);
  assert.equal(await again(page).isVisible(), false);
  await page.getByRole("main").getByRole("link", { name: "See the events" }).click();
  await page.waitForURL("**/events");
}));
