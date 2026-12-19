import path from "node:path";

const EXTS = new Set([".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".mts", ".cts", ".py", ".json", ".yml", ".yaml", ".sql", ".xml", ".plist", ".env"]);

export function isEligibleFile(filePath) {
  const norm = String(filePath || "").toLowerCase();
  const base = path.basename(norm);
  if (norm.endsWith(".d.ts") || norm.endsWith(".min.js") || base === "package-lock.json" || base === "last-scan.json") return false;
  return EXTS.has(path.extname(norm));
}

function codeLines(text, ext) {
  let src = String(text || "");
  const hashComment = ext === ".py" || ext === ".yml" || ext === ".yaml" || ext === ".env";
  const sqlComment = ext === ".sql";
  if (!hashComment && !sqlComment) src = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  return src.split(/\r?\n/).map((line) => {
    if (hashComment) return line.replace(/(^|\s)#.*$/, "$1");
    if (sqlComment) return line.replace(/(^|\s)--.*$/, "$1");
    return line.replace(/(^|[^:"'\\])\/\/.*$/, "$1");
  });
}

export function scanText(rawText, fileLabel = "manifest.json") {
  const ext = path.extname(String(fileLabel).toLowerCase());
  const rawLines = String(rawText || "").split(/\r?\n/);
  const lines = codeLines(rawText, ext);
  const full = lines.join("\n");
  const findings = [];
  const push = (ruleId, severity, i, col, message, fixHint) => {
    findings.push({ ruleId, severity, file: fileLabel, line: i + 1, column: Math.max(1, col + 1), snippet: String(rawLines[i] || "").trim().slice(0, 140), message, fixHint });
  };

  for (let i = 0; i < lines.length; i += 1) {
    const code = lines[i];
    if (!code.trim()) continue;
    if (/host_permissions|permissions/.test(code) && /<all_urls>|\*:\/\/\*\/\*/.test(lines.slice(i, i + 3).join(" "))) {
      push("EXT_ALL_URLS_HOST_PERMISSION", "HIGH", i, 0,
        "Requesting <all_urls> / *://*/* host_permissions grants read/write access to every website visited.",
        "Use activeTab or narrow explicit host_permissions.");
    }
    if (/web_accessible_resources/.test(code) && /<all_urls>|\*:\/\/\*\/\*/.test(lines.slice(i, i + 5).join(" "))) {
      push("EXT_WEB_ACCESSIBLE_ALL_URLS", "MEDIUM", i, 0,
        "Exposing web_accessible_resources to <all_urls> enables extension fingerprinting and clickjacking.",
        "Restrict web_accessible_resources matches to specific trusted origins.");
    }
    if (/content_security_policy/.test(code) && /unsafe-eval|unsafe-inline/.test(lines.slice(i, i + 3).join(" "))) {
      push("EXT_UNSAFE_EVAL_CSP", "CRITICAL", i, 0,
        "Extension CSP containing unsafe-eval or unsafe-inline undermines MV3 XSS isolation.",
        "Use strict \"script-src 'self'; object-src 'self'\".");
    }
    if (/onMessage(?:External)?\.addListener\s*\(/.test(code) && !/sender\.id|sender\.origin/.test(lines.slice(i, i + 5).join(" "))) {
      push("EXT_MESSAGE_HANDLER_MISSING_SENDER_CHECK", "CRITICAL", i, 0,
        "Extension message listener omits sender.id/sender.origin verification, allowing untrusted callers to trigger privileged actions.",
        "Validate sender.id === chrome.runtime.id or an exact allowlisted sender.origin.");
    }
    if (/\.innerHTML\s*=/.test(code) && /chrome\.|browser\.|onMessage|document\./.test(full)) {
      push("EXT_CONTENT_SCRIPT_INNERHTML_XSS", "HIGH", i, 0,
        "Assigning .innerHTML inside extension scripts risks XSS from untrusted host DOM or messages.",
        "Use textContent or createElement() APIs.");
    }
  }
  return findings;
}
