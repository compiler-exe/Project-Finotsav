/** Getting around: header, footer, every link, Back and the skip link. */
import assert from "node:assert/strict";
import test from "node:test";
import { BASE_URL, eventually, LAPTOP, link, PAGES, PHONE, visit } from "./helpers.mjs";

const headingOf = (path) => PAGES.find((page) => page.path === path).heading;

async function assertArrived(page, path) {
  await page.waitForURL(`**${path}`);
  await page.getByRole("heading", { level: 1, name: headingOf(path), exact: true }).waitFor();
}

const MENU = { Events: "/events", Timeline: "/timeline", Gallery: "/gallery", "About us": "/about", Sponsors: "/sponsors" };
const SOCIAL = {
  Instagram: "https://www.instagram.com/financeclub.nitrourkela/",
  LinkedIn: "https://www.linkedin.com/company/fianace-club-nit-rourkela",
};
const FOOTER = { "Privacy policy": "/privacy", "Terms of service": "/terms" };

for (const [size, device] of Object.entries({ laptop: LAPTOP, phone: PHONE })) {
  test(`the menu leads to each page and marks it as current on a ${size}`, visit({ at: "/", device }, async (page) => {
    const menu = page.getByRole("navigation", { name: "Main" });
    for (const [name, path] of Object.entries(MENU)) {
      await link(menu, name).click();
      await assertArrived(page, path);
      await eventually(
        async () => (await menu.locator("[aria-current=page]").allTextContents()).join() === name,
        `${name} is not marked as the current page`,
      );
    }
  }));

  test(`the footer and the name in the header work on a ${size}`, visit({ at: "/events", device }, async (page) => {
    for (const [name, path] of Object.entries(FOOTER)) {
      await link(page.getByRole("contentinfo"), name).click();
      await assertArrived(page, path);
    }
    await link(page.getByRole("banner"), "FINOTSAV 4.0").click();
    await assertArrived(page, "/");
  }));
}

test("the footer links to the club's social media", visit({ at: "/" }, async (page) => {
  for (const [name, address] of Object.entries(SOCIAL)) {
    assert.equal(await link(page.getByRole("contentinfo"), name).getAttribute("href"), address);
  }
}));

test("every link on every page leads somewhere that exists", visit({}, async (page) => {
  const targets = new Set();
  for (const { path } of PAGES) {
    await page.goto(path);
    const hrefs = await page.locator("a").evaluateAll((links) => links.map((item) => item.href));
    assert.ok(hrefs.length > 5, `${path} has links`);
    hrefs.forEach((href) => targets.add(href));
  }
  const origin = new URL(BASE_URL).origin;
  for (const target of targets) {
    if (target.startsWith("tel:")) {
      assert.match(target, /^tel:\+91\d{10}$/, "a phone number that can be called");
      continue;
    }
    // Other people's sites turn robots away, so these are not opened.
    if (Object.values(SOCIAL).includes(target)) continue;
    const url = new URL(target);
    assert.equal(url.origin, origin, `unexpected outside link ${target}`);
    const response = await fetch(target);
    assert.equal(response.status, 200, target);
    if (url.hash) assert.ok((await response.text()).includes(`id="${url.hash.slice(1)}"`), `no place for ${target}`);
  }
}));

test("Back and Forward return to the page before and after", visit({ at: "/" }, async (page) => {
  await link(page, "SEE THE EVENTS").click();
  await assertArrived(page, "/events");
  await link(page, "Sponsors").click();
  await assertArrived(page, "/sponsors");
  await page.goBack();
  await assertArrived(page, "/events");
  await page.goBack();
  await assertArrived(page, "/");
  await page.goForward();
  await assertArrived(page, "/events");
}));

test("Back returns to the page after a jump to a place on it", visit({ at: "/sponsors" }, async (page) => {
  const jumps = {
    "a poster": () => page.getByRole("main").getByRole("link", { name: /^Gold/ }).press("Enter"),
    "Skip to content": () => link(page, "Skip to content").press("Enter"),
  };
  for (const [name, jump] of Object.entries(jumps)) {
    await jump();
    await page.waitForURL(/\/sponsors#/);
    await link(page.getByRole("banner"), "Events").click();
    await assertArrived(page, "/events");
    await page.goBack();
    await page.getByRole("heading", { level: 1, name: headingOf("/sponsors") }).waitFor({ timeout: 5_000 }).catch(() => {
      assert.fail(`Back after ${name} left the wrong page on screen`);
    });
  }
}));

test("the first Tab offers to skip the menu", visit({ at: "/events" }, async (page) => {
  await page.keyboard.press("Tab");
  const skip = link(page, "Skip to content");
  assert.ok(await skip.evaluate((element) => element === document.activeElement));
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  const isInContent = await page.evaluate(() => document.querySelector("main").contains(document.activeElement));
  assert.ok(isInContent, "the next Tab lands in the content, past the menu");
}));
