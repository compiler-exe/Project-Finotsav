/** The event cards, which turn around to show the details. */
import assert from "node:assert/strict";
import test from "node:test";
import { bringIntoView, eventually, isInReach, PHONE, visit } from "./helpers.mjs";

const cards = (page) => page.getByRole("listitem").filter({ has: page.locator("button", { hasText: "OPEN FILE" }) });
const openButton = (card) => card.locator("button", { hasText: "OPEN FILE" });
const closeButton = (card) => card.locator("button", { hasText: "CLOSE FILE" });
const hasFocus = (locator) => locator.evaluate((element) => element === document.activeElement);

/** The sides that face away are only closed off once the scripts run. */
const visitEvents = (options, body) =>
  visit({ at: "/events", ...options }, async (page) => {
    await page.locator("main [inert]").nth(2).waitFor({ state: "attached" });
    await body(page);
  });

async function assertOpen(card) {
  await eventually(() => canBePressed(closeButton(card)), "the back of the card is not showing");
  assert.equal(await isInReach(openButton(card)), false, "the front is still in reach");
  assert.ok(await hasFocus(closeButton(card)), "focus moved to CLOSE FILE");
}

async function assertClosed(card) {
  await eventually(() => canBePressed(openButton(card)), "the front of the card is not showing");
  assert.equal(await isInReach(closeButton(card)), false, "the back is still in reach");
  assert.ok(await hasFocus(openButton(card)), "focus moved back to OPEN FILE");
}

/** Whether a button can be clicked, scrolling to it when the card is tall. */
async function canBePressed(locator) {
  await bringIntoView(locator);
  return isInReach(locator);
}

/** Buttons wait to be clicked until the card has been dealt and is at rest. */
for (const [name, options] of Object.entries({
  "on a laptop": {},
  "on a phone": { device: PHONE },
  "with reduced motion": { reducedMotion: "reduce" },
})) {
  test(`each card opens and closes ${name}`, visitEvents(options, async (page) => {
    assert.equal(await cards(page).count(), 3);
    for (const card of await cards(page).all()) {
      await openButton(card).click();
      await assertOpen(card);
      const details = card.locator("dl");
      assert.match(await details.innerText(), /team size/i);
      assert.match(await details.innerText(), /registration/i);
      await closeButton(card).click();
      await assertClosed(card);
    }
  }));
}

test("Enter opens a card, Esc closes it", visitEvents({}, async (page) => {
  const card = cards(page).first();
  await openButton(card).focus();
  await page.keyboard.press("Enter");
  await assertOpen(card);
  await page.keyboard.press("Escape");
  await assertClosed(card);
  await page.keyboard.press("Enter");
  await assertOpen(card);
  await page.keyboard.press("Enter");
  await assertClosed(card);
}));

test("Esc still closes a card after clicking on its words", visitEvents({}, async (page) => {
  const card = cards(page).nth(1);
  await openButton(card).click();
  await assertOpen(card);
  await card.locator("dd").first().click();
  await page.keyboard.press("Escape");
  await assertClosed(card);
}));

test("holding Enter turns a card only once", visitEvents({}, async (page) => {
  const card = cards(page).first();
  await openButton(card).focus();
  for (let count = 0; count < 6; count++) await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  await assertOpen(card);
}));

test("CLOSE FILE is described by the details before it", visitEvents({}, async (page) => {
  const card = cards(page).first();
  await openButton(card).click();
  await assertOpen(card);
  const description = await closeButton(card).evaluate((element) =>
    element.getAttribute("aria-describedby").split(" ").map((id) => document.getElementById(id).textContent).join(" "),
  );
  for (const part of ["Game Over?", "Strategy case competition", "Final results"]) assert.ok(description.includes(part), part);
}));

test("Tab never lands on the side that faces away", visitEvents({}, async (page) => {
  const [first, second, third] = await cards(page).all();
  await openButton(first).focus();
  await page.keyboard.press("Tab");
  assert.ok(await hasFocus(openButton(second)));
  await page.keyboard.press("Enter");
  await assertOpen(second);
  await page.keyboard.press("Tab");
  assert.ok(await hasFocus(openButton(third)));
  await page.keyboard.press("Shift+Tab");
  assert.ok(await hasFocus(closeButton(second)));
}));

test("cards open independently of each other", visitEvents({}, async (page) => {
  const [first, second] = await cards(page).all();
  await openButton(first).click();
  await assertOpen(first);
  await openButton(second).click();
  await assertOpen(second);
  assert.ok(await canBePressed(closeButton(first)), "the first stays open");
}));

test("without JavaScript the details are shown below each card", visit({ at: "/events", javaScriptEnabled: false }, async (page) => {
  for (const card of await cards(page).all()) {
    const entry = card.getByText(/^(Unstop, by|On the spot,)/);
    const details = card.locator("dl");
    await eventually(async () => (await details.boundingBox()).y > (await entry.boundingBox()).y, "the two sides overlap");
    // The cards fade in one after the other as the page opens.
    await eventually(
      () => details.evaluate((element) => element.checkVisibility({ opacityProperty: true })),
      "the details stay hidden",
    );
    assert.equal(await openButton(card).isVisible(), false, "no button that does nothing");
  }
}));

test("the event contacts can be called", visitEvents({}, async (page) => {
  const phones = page.getByRole("main").getByRole("link", { name: /^\+91/ });
  assert.ok((await phones.count()) >= 2);
  for (const phone of await phones.all()) {
    await phone.click({ trial: true });
    const shown = (await phone.innerText()).replaceAll(/\s/g, "");
    assert.equal(await phone.getAttribute("href"), `tel:${shown}`, "it calls the number that it shows");
  }
}));

test("without JavaScript the details are there for everyone", visit({ at: "/events", javaScriptEnabled: false }, async (page) => {
  assert.equal(await page.locator("main [inert]").count(), 0);
  assert.equal(await page.getByText("Registration", { exact: true }).count(), 3);
}));

test("a card turned back halfway does not make the page jump", visitEvents({ device: PHONE }, async (page) => {
  const card = cards(page).first();
  await bringIntoView(openButton(card));
  const largestStep = await card.evaluate((element) => {
    const press = (name) => [...element.querySelectorAll("button")].find((item) => item.textContent === name).click();
    const heightAt = (change) => {
      // Moved by hand, so a slow computer gives the same answer.
      const growth = element.querySelector(".flip-card-sides").getAnimations().find((item) => !(item instanceof CSSTransition));
      growth.pause();
      change(growth);
      return element.offsetHeight;
    };
    press("OPEN FILE");
    const halfway = heightAt((growth) => (growth.currentTime = 600));
    press("CLOSE FILE");
    const turnedBack = heightAt((growth) => growth.currentTime);
    const nearEnd = heightAt((growth) => (growth.currentTime = 999));
    const atRest = heightAt((growth) => growth.finish());
    return Math.max(Math.abs(turnedBack - halfway), Math.abs(atRest - nearEnd));
  });
  assert.ok(largestStep <= 2, `it jumped ${largestStep} pixels`);
}));
