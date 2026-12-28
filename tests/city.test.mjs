/** The city on the home page: look around, glide in, tap. */
import assert from "node:assert/strict";
import test from "node:test";
import { button, eventually, letTimePass, PHONE, SIDEWAYS_PHONE, swipe, visit, waitUntilStill } from "./helpers.mjs";

/** Where the nearest layer of the city is on the screen, and how wide. */
const cityPlace = (page) =>
  page.evaluate(() => {
    const pictures = [...document.querySelectorAll("main img")].filter((image) => image.getClientRects().length);
    const { x, width } = pictures.at(-1).getBoundingClientRect();
    return { x, width };
  });

/** Waits until the city is running, which is when the hint appears. */
const waitUntilLive = (page) =>
  eventually(
    () =>
      page.getByText(/to glide in/).first().evaluate((hint) => Number(getComputedStyle(hint.parentElement).opacity) > 0),
    "the city never came alive",
  );

const MIDDLE = { x: 950, y: 380 };
/** By itself the city only sways by a small part of the screen. */
const CLEARLY = 0.06;

async function drag(page, from, to) {
  await page.mouse.move(from, MIDDLE.y);
  await page.mouse.down();
  await page.mouse.move(to, MIDDLE.y, { steps: 10 });
  await page.mouse.up();
}

test("dragging looks left and right", visit({ at: "/" }, async (page) => {
  await waitUntilLive(page);
  const before = await cityPlace(page);
  await drag(page, 1200, 300);
  await eventually(async () => (await cityPlace(page)).x < before.x - CLEARLY * 1366, "the city did not follow to the left");
  await drag(page, 100, 1300);
  await eventually(async () => (await cityPlace(page)).x > before.x + CLEARLY * 1366, "the city did not follow to the right");
}));

test("the wheel glides into the city and back out", visit({ at: "/" }, async (page) => {
  await waitUntilLive(page);
  const before = await cityPlace(page);
  await page.mouse.move(MIDDLE.x, MIDDLE.y);
  await page.mouse.wheel(0, 1500);
  await eventually(async () => (await cityPlace(page)).width > before.width * 2, "the city did not come closer");
  await page.mouse.wheel(0, -1500);
  await eventually(async () => (await cityPlace(page)).width < before.width * 1.05, "the city did not go back");
}));

test("a finger swipes the city sideways, and up to glide in", visit({ at: "/", device: PHONE }, async (page) => {
  await waitUntilLive(page);
  const before = await cityPlace(page);
  await swipe(page, { x: 330, y: 560 }, { x: 80, y: 560 });
  await eventually(async () => (await cityPlace(page)).x < before.x - CLEARLY * 390, "the city did not follow the finger");
  await swipe(page, { x: 200, y: 650 }, { x: 200, y: 180 });
  await eventually(async () => (await cityPlace(page)).width > before.width * 2, "the city did not come closer");
  await swipe(page, { x: 200, y: 180 }, { x: 200, y: 650 });
  await eventually(async () => (await cityPlace(page)).width < before.width * 1.05, "the city did not go back");
}));

test("on a phone held sideways a swipe reaches the footer", visit({ at: "/", device: SIDEWAYS_PHONE }, async (page) => {
  await page.waitForLoadState("networkidle");
  const footer = page.getByRole("link", { name: "Terms of service" });
  const isSeen = () => footer.evaluate((element) => element.getBoundingClientRect().bottom <= innerHeight);
  assert.equal(await isSeen(), false, "it starts below the screen");
  for (let count = 0; count < 3; count++) await swipe(page, { x: 600, y: 330 }, { x: 600, y: 60 });
  await eventually(isSeen, "the footer cannot be reached");
}));

test("tapping the city sets something off", visit({ at: "/" }, async (page) => {
  await waitUntilLive(page);
  // Paused, the city stands still, so only the tap can change the picture.
  await button(page, "Pause motion").click();
  await page.mouse.move(MIDDLE.x, MIDDLE.y);
  const around = { x: MIDDLE.x - 200, y: MIDDLE.y - 150, width: 400, height: 300 };
  const before = await waitUntilStill(page, around);
  await page.mouse.click(MIDDLE.x, MIDDLE.y);
  await eventually(async () => !(await page.screenshot({ clip: around })).equals(before), "nothing happened");
}));

test("with reduced motion the city is a still picture", visit({ at: "/", reducedMotion: "reduce" }, async (page) => {
  await page.waitForLoadState("networkidle");
  const before = await waitUntilStill(page);
  await page.mouse.move(MIDDLE.x, MIDDLE.y);
  await page.mouse.wheel(0, 200);
  await letTimePass(page, 500);
  assert.ok((await page.screenshot()).equals(before), "something moved");
}));
