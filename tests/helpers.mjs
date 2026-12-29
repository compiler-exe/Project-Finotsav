/**
 * Everything the tests share. They run in a real browser against a finished
 * build: "npm run build", "npx next start -p 3100", then "npm test" beside it.
 */
import assert from "node:assert/strict";
import { after } from "node:test";
import { chromium } from "playwright-core";

export const BASE_URL = process.env.BASE_URL ?? "http://localhost:3100";
const CHROMIUM = process.env.CHROMIUM ?? "/usr/bin/chromium";

/** Every page, with its main heading and the start of its tab title. */
export const PAGES = [
  { path: "/", heading: "FINOTSAV", title: "Finotsav 4.0" },
  { path: "/events", heading: "Events", title: "Events |" },
  { path: "/timeline", heading: "The run-up", title: "Timeline |" },
  { path: "/gallery", heading: "Gallery", title: "Gallery |" },
  { path: "/about", heading: "About us", title: "About us |" },
  { path: "/sponsors", heading: "Buy into the market", title: "Sponsors |" },
  { path: "/privacy", heading: "Privacy policy", title: "Privacy policy |" },
  { path: "/terms", heading: "Terms of service", title: "Terms of service |" },
];
export const MISSING_PAGE = "/no-such-page";

export const LAPTOP = { viewport: { width: 1366, height: 768 } };
export const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
export const SIDEWAYS_PHONE = { ...PHONE, viewport: { width: 844, height: 390 } };

let browser;
after(() => browser?.close());

/**
 * Makes a test body that gets a fresh browser tab. Any error in the console or
 * failed request during the test fails it too.
 * - `at` is the address to open first, `device` one of the sizes above
 * - `opening: true` lets the opening animation play
 * - `expectsProblems: true` for a test that breaks something on purpose
 * - anything else is a Playwright context option
 */
export const visit =
  ({ at, device = LAPTOP, opening = false, expectsProblems = false, ...options }, body) =>
  async () => {
    browser ??= await chromium.launch({ executablePath: CHROMIUM });
    const context = await browser.newContext({ baseURL: BASE_URL, ...device, ...options });
    context.setDefaultTimeout(10_000);
    if (!opening) await context.addInitScript(() => sessionStorage.setItem("opening", "seen"));
    const page = await context.newPage();
    const problems = watchForProblems(page, options.javaScriptEnabled === false);
    try {
      if (at) await page.goto(at);
      await body(page, { context });
      if (!expectsProblems) assert.deepEqual(problems, [], "errors in the console or failed requests");
    } finally {
      await context.close();
    }
  };

function watchForProblems(page, isScriptOff) {
  const problems = [];
  const isMissingPage = (url) => url.endsWith(MISSING_PAGE);
  page.on("pageerror", (error) => problems.push(`script error: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error" && !isMissingPage(message.location().url)) {
      problems.push(`console: ${message.text()}`);
    }
  });
  page.on("response", (response) => {
    if (response.status() >= 400 && !isMissingPage(response.url())) {
      problems.push(`${response.status()} ${response.url()}`);
    }
  });
  page.on("requestfailed", (request) => {
    // Leaving a page cancels what it was still fetching, which is normal.
    const reason = request.failure()?.errorText;
    if (reason === "net::ERR_ABORTED") return;
    // With JavaScript turned off, Chromium reports every script this way.
    if (isScriptOff && request.resourceType() === "script") return;
    problems.push(`${reason} ${request.url()}`);
  });
  return problems;
}

/** Tries again until `check` returns something truthy, and gives that back. */
export async function eventually(check, message, timeout = 10_000) {
  const end = Date.now() + timeout;
  for (;;) {
    const result = await check();
    if (result) return result;
    if (Date.now() > end) assert.fail(message);
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}

export const mainHeading = (page) => page.getByRole("heading", { level: 1 });
export const button = (page, name) => page.getByRole("button", { name, exact: true });
export const link = (page, name) => page.getByRole("link", { name, exact: true });

/** Whether a visitor could click this now: on screen and with nothing over it. */
export const isInReach = (locator) =>
  locator.evaluateAll((elements) =>
    elements.some((element) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      const onTop = document.elementFromPoint(left + width / 2, top + height / 2);
      return width > 0 && element.contains(onTop);
    }),
  );

/** Brings it onto the screen at once, without waiting for it to stand still. */
export const bringIntoView = (locator) =>
  locator.evaluate((element) => element.scrollIntoView({ behavior: "instant", block: "center" }));

/** Lets a check on the page's clock pass, for things that must not happen. */
export const letTimePass = (page, ms) => page.waitForTimeout(ms);

/** Waits until two looks at the same part of the screen are identical. */
export const waitUntilStill = async (page, clip) => {
  let last = await page.screenshot({ clip });
  await eventually(async () => {
    const now = await page.screenshot({ clip });
    const isSame = now.equals(last);
    last = now;
    return isSame;
  }, "the picture never came to rest");
  return last;
};

/** Puts one finger down, and lifts it again after a while. */
export async function hold(page, point, ms) {
  const session = await page.context().newCDPSession(page);
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
  await page.waitForTimeout(ms);
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await session.detach();
}

/** Drags one finger across the screen in small steps, as a hand does. */
export async function swipe(page, from, to) {
  const session = await page.context().newCDPSession(page);
  const send = (type, touchPoints) => session.send("Input.dispatchTouchEvent", { type, touchPoints });
  const steps = 12;
  await send("touchStart", [from]);
  for (let step = 1; step <= steps; step++) {
    const share = step / steps;
    await send("touchMove", [
      { x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share },
    ]);
    await page.waitForTimeout(16);
  }
  await send("touchEnd", []);
  await session.detach();
}
