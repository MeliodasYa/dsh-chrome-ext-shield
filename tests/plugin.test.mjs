import assert from "node:assert/strict";
import test from "node:test";
import { apply as applyPlugin } from "../index.mjs";
import { generate } from "../server/generator.mjs";
import { scanText } from "../server/scanner.mjs";

test("scanner catches all 5 Chrome MV3 extension flaws", () => {
  const manifest = [
    '{ "host_permissions": ["<all_urls>"],',
    '  "web_accessible_resources": [{ "resources": ["ui.html"], "matches": ["<all_urls>"] }],',
    '  "content_security_policy": { "extension_pages": "script-src \'self\' \'unsafe-eval\'" } }',
  ].join("\n");
  const script = [
    "chrome.runtime.onMessageExternal.addListener((msg) => { el.innerHTML = msg.html; });",
  ].join("\n");
  const rules = new Set([...scanText(manifest, "manifest.json"), ...scanText(script, "bg.js")].map((f) => f.ruleId));
  assert.equal(rules.size, 5);
  assert.equal(scanText('{ "host_permissions": ["https://app.example.com/*"] }\n', "manifest.json").length, 0);
});

test("generator enforces HTTPS origin and checks trusted sender", async () => {
  assert.equal(generate({ input: "origin=http://bad.example.com" }).ok, false);
  const res = generate({ input: "origin=https://app.example.com extId=abcdef123456" });
  assert.equal(res.ok, true);
  const mod = await import("data:text/javascript;base64," + Buffer.from(res.code).toString("base64"));
  assert.equal(mod.isTrustedMessageSender({ origin: "https://app.example.com" }), true);
  assert.equal(mod.isTrustedMessageSender({ origin: "https://evil.example.com" }), false);
});

test("Cordis plugin owner gate works", async () => {
  const routes = []; const tools = new Map();
  applyPlugin({
    inject: (deps, fn) => {
      if (deps.includes("tools")) fn({ tools: { register: (t) => tools.set(t.name, t) } });
      if (deps.includes("webServer")) fn({ connection: { ownerId: "u1" }, webServer: { register: (r) => routes.push(r) } });
    },
  });
  let status = 0;
  const resMock = { headersSent: false, writeHead: (s) => { status = s; }, end: () => {} };
  await routes[0].handler({ method: "GET", url: "/dsh-chrome-ext-shield/api/state", headers: {} }, resMock, { principal: { kind: "guest" } });
  assert.equal(status, 403);
  await routes[0].handler({ method: "GET", url: "/dsh-chrome-ext-shield/api/state", headers: {} }, resMock, { principal: { kind: "owner" } });
  assert.equal(status, 200);
  assert.equal(tools.size, 2);
});
