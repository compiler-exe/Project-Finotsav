/** What a visitor sees when part of the site breaks. */
import assert from "node:assert/strict";
import test from "node:test";
import { button, link, PHONE, visit } from "./helpers.mjs";

/** Breaks the part of the events page that shows things while scrolling. */
const breakEvents = (page) =>
  page.addInitScript(() => {
    const Real = window.IntersectionObserver;
    window.repair = () => (window.IntersectionObserver = Real);
    window.IntersectionObserver = class extends Real {
      constructor(callback, options) {
        if (options?.rootMargin === "0px 0px -10% 0px") throw new Error("broken on purpose");
        super(callback, options);
      }
    };
  });
const halted = (page) => page.getByRole("heading", { level: 1, name: "Trading halted" });

test("a page that breaks says so, and Try again brings it back", visit({ expectsProblems: true }, async (page) => {
  await breakEvents(page);
  await page.goto("/events");
  await halted(page).waitFor();
  await link(page, "Timeline").waitFor();
  await page.evaluate(() => window.repair());
  await button(page, "Try again").click();
  await page.getByRole("heading", { level: 1, name: "Events" }).waitFor();
  assert.equal(await halted(page).count(), 0);
}));

test("a page that breaks leads home on a phone, without sideways scrolling", visit({ device: PHONE, expectsProblems: true }, async (page) => {
  await breakEvents(page);
  await page.goto("/events");
  await halted(page).waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await link(page, "Home page").click();
  await page.getByRole("heading", { level: 1, name: "FINOTSAV" }).waitFor();
}));

test("when the header itself breaks there is still a page", visit({ expectsProblems: true }, async (page) => {
  await page.addInitScript(() => {
    const real = Element.prototype.toggleAttribute;
    Element.prototype.toggleAttribute = function (name, ...rest) {
      if (name === "data-motion-paused") throw new Error("broken on purpose");
      return real.call(this, name, ...rest);
    };
  });
  await page.goto("/terms");
  await halted(page).waitFor();
  await button(page, "Try again").waitFor();
}));
