/** The protective headers that the server sends with everything. */
import assert from "node:assert/strict";
import test from "node:test";
import { BASE_URL, MISSING_PAGE, PAGES } from "./helpers.mjs";

for (const path of [...PAGES.map((page) => page.path), MISSING_PAGE]) {
  test(`${path} is sent with the security headers`, async () => {
    const { headers } = await fetch(BASE_URL + path);
    const policy = headers.get("content-security-policy") ?? "";
    for (const rule of ["default-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'self'"]) {
      assert.ok(policy.includes(rule), `content policy has ${rule}`);
    }
    assert.ok(!policy.includes("unsafe-eval"), "scripts made from text are not allowed");
    assert.equal(headers.get("x-content-type-options"), "nosniff");
    assert.equal(headers.get("referrer-policy"), "strict-origin-when-cross-origin");
    assert.match(headers.get("permissions-policy") ?? "", /camera=\(\), microphone=\(\), geolocation=\(\)/);
    assert.equal(headers.get("x-powered-by"), null, "does not say what it runs on");
  });
}

test("scripts and styles are sent with the headers too", async () => {
  const html = await (await fetch(BASE_URL)).text();
  const files = [...html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+\.(?:js|css))"/g)].map((match) => match[1]);
  assert.ok(files.length > 1);
  for (const file of new Set(files)) {
    const response = await fetch(BASE_URL + file);
    assert.equal(response.status, 200, file);
    assert.equal(response.headers.get("x-content-type-options"), "nosniff", file);
  }
});
