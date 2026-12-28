/** The slideshow of club members at the top of the About page. */
import assert from "node:assert/strict";
import test from "node:test";
import { button, eventually, letTimePass, PHONE, swipe, visit } from "./helpers.mjs";

const COUNT = 6;
/** Longer than a member stays before the slideshow moves on by itself. */
const LONGER_THAN_A_TURN = 4_800;

const counter = (page) => page.getByText(/^\d \/ \d$/);
const place = async (page) => Number((await counter(page).innerText())[0]);

/** The name on this member's photo, once it is the one that can be seen. */
const shownPhoto = (page, number) =>
  page.evaluate((index) => {
    const photo = document.querySelector(`[data-member="${index}"] img`);
    const isSeen = photo?.checkVisibility({ opacityProperty: true }) && photo.complete && photo.naturalWidth;
    return isSeen ? photo.alt : null;
  }, number - 1);

/** Waits until this member's photo has settled, with their name beside it. */
async function waitForMember(page, number) {
  const name = await eventually(
    async () => (await place(page)) === number && (await shownPhoto(page, number)),
    `member ${number} did not appear`,
  );
  await page.getByRole("main").getByText(name, { exact: true }).first().waitFor();
  return name;
}

test("the slideshow moves on by itself", visit({ at: "/about" }, async (page) => {
  await page.mouse.move(0, 0);
  const first = await waitForMember(page, 1);
  const second = await waitForMember(page, 2);
  assert.notEqual(second, first);
}));

// Without motion, as each change then takes no time.
test("the arrows go through all the members and round again", visit({ at: "/about", reducedMotion: "reduce" }, async (page) => {
  const names = [await waitForMember(page, 1)];
  for (let number = 2; number <= COUNT; number++) {
    await button(page, "Next member").click();
    names.push(await waitForMember(page, number));
  }
  assert.equal(new Set(names).size, COUNT, "everyone is different");
  await button(page, "Next member").click();
  assert.equal(await waitForMember(page, 1), names[0]);
  await button(page, "Previous member").click();
  assert.equal(await waitForMember(page, COUNT), names.at(-1));
}));

test("quick presses add up", visit({ at: "/about" }, async (page) => {
  await waitForMember(page, 1);
  for (let count = 0; count < 3; count++) await button(page, "Next member").click();
  await waitForMember(page, 4);
  await button(page, "Previous member").click();
  await waitForMember(page, 3);
}));

test("it waits while the mouse rests on the photo", visit({ at: "/about" }, async (page) => {
  const name = await waitForMember(page, 1);
  const { x, y, width, height } = await page.getByRole("img", { name }).boundingBox();
  await page.mouse.move(x + width / 2, y + height / 2);
  await letTimePass(page, LONGER_THAN_A_TURN);
  assert.equal(await place(page), 1, "it moved on under the mouse");
  await page.mouse.move(0, 0);
  await waitForMember(page, 2);
}));

test("a swipe changes the member", visit({ at: "/about", device: PHONE }, async (page) => {
  const name = await waitForMember(page, 1);
  const { x, y, width, height } = await page.getByRole("img", { name }).boundingBox();
  const middle = y + height / 2;
  await swipe(page, { x: x + width * 0.8, y: middle }, { x: x + width * 0.2, y: middle });
  await waitForMember(page, 2);
  await swipe(page, { x: x + width * 0.2, y: middle }, { x: x + width * 0.8, y: middle });
  await waitForMember(page, 1);
}));

for (const [name, options, prepare] of [
  ["with motion paused", {}, (page) => button(page, "Pause motion").click()],
  ["with reduced motion", { reducedMotion: "reduce" }, () => {}],
]) {
  test(`${name} it only changes when asked`, visit({ at: "/about", ...options }, async (page) => {
    await prepare(page);
    await waitForMember(page, 1);
    await page.mouse.move(0, 0);
    await letTimePass(page, LONGER_THAN_A_TURN);
    assert.equal(await place(page), 1, "it moved on by itself");
    await button(page, "Next member").click();
    await waitForMember(page, 2);
  }));
}
