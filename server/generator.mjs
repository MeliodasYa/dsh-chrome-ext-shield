function parseKv(input) {
  const out = {};
  for (const part of String(input || "").trim().split(/\s+/)) {
    const idx = part.indexOf("=");
    if (idx > 0) out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return out;
}

export function generate({ input = "origin=https://app.example.com extId=abcdef123456" } = {}) {
  const kv = parseKv(input);
  const origin = kv.origin || "https://app.example.com";
  const extId = kv.extId || "abcdef123456";
  if (!origin.startsWith("https://") || !/^[a-z0-9]{6,64}$/i.test(extId)) {
    return { ok: false, error: "origin must start with https:// and extId must be alphanumeric." };
  }
  const lines = [
    "export const MV3_HARDENED_CSP = { extension_pages: \"script-src 'self'; object-src 'self'\" };",
    "const TRUSTED_ORIGIN = " + JSON.stringify(origin) + ";",
    "const TRUSTED_EXT_ID = " + JSON.stringify(extId) + ";",
    "",
    "export function isTrustedMessageSender(sender) {",
    "  return Boolean(sender && (sender.id === TRUSTED_EXT_ID || sender.origin === TRUSTED_ORIGIN));",
    "}",
  ];
  return { ok: true, origin, extId, code: lines.join("\n") + "\n" };
}
