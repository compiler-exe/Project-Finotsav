/** The gallery: flying past the photos, and looking at one up close. */
import assert from "node:assert/strict";
import test from "node:test";
import { button, eventually, isInReach, link, mainHeading, PHONE, swipe, visit } from "./helpers.mjs";

const COUNT = 10;
const still = { reducedMotion: "reduce" };

const photos = (page) => page.getByRole("main").getByRole("listitem").getByRole("button");
const dot = (page, number) => page.getByRole("button", { name: new RegExp(`^Photo ${number}: `) });
const viewer = (page) => page.getByRole("dialog");
const viewedPhoto = (page) => viewer(page).getByRole("img").getAttribute("alt");
const hasFocus = (locator) => locator.evaluate((element) => element === document.activeElement);

/** The description of the photo that a click in the middle of the stage opens. */
const photoInFront = (page) =>
  page.evaluate(() => {
    const cards = [...document.querySelectorAll("main li button")];
    const isInFront = (card) => {
      const { left, top, width, height } = card.getBoundingClientRect();
      const isOpaque = Number(getComputedStyle(card.closest("li")).opacity) > 0.95;
      return isOpaque && width && card.contains(document.elementFromPoint(left + width / 2, top + height / 2));
    };
    return cards.find(isInFront)?.querySelector("img").alt;
  });

const waitForPhoto = (page, alt) =>
  eventually(async () => (await photoInFront(page)) === alt, `"${alt}" did not come to the front`);

/** Waits until the flight has ended at a photo, and its dot is lit. */
async function waitUntilAt(page, number, alt) {
  await waitForPhoto(page, alt);
  await eventually(
    () =>
      page.evaluate(async () => {
        const from = scrollY;
        await new Promise((resolve) => setTimeout(resolve, 200));
        return scrollY === from;
      }),
    "the flight never ended",
  );
  await eventually(async () => (await dot(page, number).getAttribute("aria-current")) === "true", "the dot is not lit");
}

/** The descriptions of all the photos, in the order they fly past. */
const allPhotos = (page) =>
  page.evaluate(() => {
    const list = [...document.querySelectorAll("main ul")].find((item) => item.getClientRects().length);
    return [...list.querySelectorAll("img")].map((image) => image.alt);
  });

for (const [name, device] of Object.entries({ laptop: undefined, phone: PHONE })) {
  test(`scrolling flies past every photo to the end on a ${name}`, visit({ at: "/gallery", device }, async (page) => {
    const expected = await allPhotos(page);
    assert.equal(expected.length, COUNT);
    assert.ok(await isInReach(mainHeading(page).locator("*")), "it starts with the title");
    const seen = new Set();
    const end = page.getByRole("heading", { name: "End of the roll" });
    for (let step = 0; step < 100 && !(await end.isVisible()); step++) {
      await page.evaluate(async () => {
        scrollBy({ top: innerHeight / 7, behavior: "instant" });
        for (let frame = 0; frame < 2; frame++) await new Promise(requestAnimationFrame);
      });
      const alt = await photoInFront(page);
      if (alt) seen.add(alt);
    }
    assert.ok(await end.isVisible(), "the end never came");
    assert.deepEqual([...seen], expected);

    await eventually(() => isInReach(button(page, "Start over")), "Start over cannot be pressed");
    await button(page, "Start over").click();
    await eventually(() => page.evaluate(() => scrollY < 5), "Start over did not go back to the start");
    await mainHeading(page).waitFor();
  }));
}

test("the end leads on to the events", visit({ at: "/gallery" }, async (page) => {
  await dot(page, COUNT).click();
  await eventually(async () => {
    await page.evaluate(() => scrollBy({ top: innerHeight / 4, behavior: "instant" }));
    return page.getByRole("heading", { name: "End of the roll" }).isVisible();
  }, "the end never came");
  await page.getByRole("main").getByRole("link", { name: "See the events" }).click();
  await page.waitForURL("**/events");
}));

test("the dots jump to a photo and show where you are", visit({ at: "/gallery" }, async (page) => {
  const all = await allPhotos(page);
  for (const number of [4, 10, 1]) {
    await dot(page, number).click();
    await waitUntilAt(page, number, all[number - 1]);
  }
}));

test("the arrow keys fly from photo to photo", visit({ at: "/gallery" }, async (page) => {
  const all = await allPhotos(page);
  await page.waitForLoadState("networkidle");
  await page.keyboard.press("ArrowRight");
  await waitUntilAt(page, 1, all[0]);
  await page.keyboard.press("ArrowRight");
  await waitUntilAt(page, 2, all[1]);
  await page.keyboard.press("ArrowLeft");
  await waitUntilAt(page, 1, all[0]);
}));

test("a photo opens large, moves on and closes where it left off", visit({ at: "/gallery" }, async (page) => {
  const all = await allPhotos(page);
  await dot(page, 3).click();
  await waitUntilAt(page, 3, all[2]);
  await page.getByRole("listitem").getByRole("button", { name: all[2] }).click();
  await viewer(page).waitFor();
  assert.equal(await viewedPhoto(page), all[2]);
  await button(viewer(page), "Next photo").click();
  await eventually(async () => (await viewedPhoto(page)) === all[3], "Next did not show the next photo");

  const place = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 800);
  await page.keyboard.press("ArrowRight");
  await eventually(async () => (await viewedPhoto(page)) === all[4], "the right arrow did not move on");
  assert.equal(await page.evaluate(() => scrollY), place, "the page behind moved");

  await page.keyboard.press("Escape");
  await viewer(page).waitFor({ state: "hidden" });
  await waitForPhoto(page, all[4]);
  assert.ok(await hasFocus(dot(page, 5)), "focus is on the dot of that photo");
}));

test("the photo grid shows every photo with reduced motion", visit({ at: "/gallery", ...still }, async (page) => {
  assert.equal(await photos(page).count(), COUNT);
  await photos(page).last().click({ trial: true });
  assert.equal(await dot(page, 1).count(), 0, "no fly-through");
}));

test("the viewer works by keyboard alone and gives focus back", visit({ at: "/gallery", ...still }, async (page) => {
  const all = await allPhotos(page);
  await photos(page).first().focus();
  await page.keyboard.press("Enter");
  await viewer(page).waitFor();
  assert.equal(await viewedPhoto(page), all[0]);
  await page.keyboard.press("ArrowLeft");
  await eventually(async () => (await viewedPhoto(page)) === all.at(-1), "it does not go round to the last photo");
  await page.keyboard.press("ArrowRight");
  await eventually(async () => (await viewedPhoto(page)) === all[0], "it does not go round to the first photo");

  const names = new Set();
  for (let count = 0; count < 8; count++) {
    await page.keyboard.press("Tab");
    names.add(await page.evaluate(() => document.activeElement.closest("dialog, body").tagName + document.activeElement.ariaLabel));
  }
  for (const name of ["Close", "Previous photo", "Next photo"]) assert.ok(names.has(`DIALOG${name}`), `Tab reaches ${name}`);
  assert.ok(![...names].some((name) => name.startsWith("BODYPhoto")), "Tab stays out of the page behind");

  await button(viewer(page), "Next photo").focus();
  await page.keyboard.press("Enter");
  await eventually(async () => (await viewedPhoto(page)) === all[1], "Enter on Next did nothing");
  await page.keyboard.press("Escape");
  await viewer(page).waitFor({ state: "hidden" });
  await eventually(() => hasFocus(photos(page).nth(1)), "focus did not return to the photo last seen");
}));

test("the viewer closes with its button and with a click beside the photo", visit({ at: "/gallery", ...still }, async (page) => {
  await photos(page).first().click();
  await button(viewer(page), "Close").click();
  await viewer(page).waitFor({ state: "hidden" });
  await photos(page).first().click();
  await viewer(page).waitFor();
  await page.mouse.click(10, 450);
  await viewer(page).waitFor({ state: "hidden" });
}));

test("a swipe moves to the next photo and back", visit({ at: "/gallery", device: PHONE, ...still }, async (page) => {
  const all = await allPhotos(page);
  await photos(page).nth(1).tap();
  await viewer(page).waitFor();
  await swipe(page, { x: 300, y: 420 }, { x: 80, y: 420 });
  await eventually(async () => (await viewedPhoto(page)) === all[2], "a swipe to the left did nothing");
  await swipe(page, { x: 80, y: 420 }, { x: 300, y: 420 });
  await eventually(async () => (await viewedPhoto(page)) === all[1], "a swipe to the right did nothing");
}));

test("without JavaScript the photos are simply listed", visit({ at: "/gallery", javaScriptEnabled: false }, async (page) => {
  const pictures = page.getByRole("main").getByRole("listitem").getByRole("img");
  assert.equal(await pictures.count(), COUNT);
  assert.ok(await link(page, "Events").isVisible());
}));
