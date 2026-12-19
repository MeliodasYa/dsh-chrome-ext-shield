/**
 * dsh-chrome-ext-shield — Browser UI (Apple HIG Extension Shield Workbench, zero external deps).
 */
window.__ModuleLoader__.load({
  id: "dsh-chrome-ext-shield",
  factory: (require) => {
    const React = require("react");
    const { useState, useEffect, useCallback } = React;
    const h = React.createElement;

    const PANEL_ID = "dsh-chrome-ext-shield-panel";
    const SIDE_ID = "dsh-chrome-ext-shield-side";
    const API_BASE = "/dsh-chrome-ext-shield/api";
    const STYLE_ID = "dsh-chrome-ext-shield-style";

    const I18N = {
      "en": {
        "filesScanned": "Files",
        "critical": "Critical",
        "liveAlerts": "Live Alerts",
        "scanning": "Auditing...",
        "title": "Extension Shield",
        "subtitle": "<all_urls> Perms · Wide Accessible Res · unsafe-eval CSP · Unchecked Sender · innerHTML",
        "auditTab": "Ext Risks",
        "guardTab": "MV3 Guard Gen",
        "hits": "Ext Risks",
        "scanBtn": "Audit Extension",
        "genBtn": "Generate MV3 Guard",
        "noScan": "Click Audit Extension to tighten MV3 host permissions and lock down onMessage handlers.",
        "cleanMsg": "Extension scopes host_permissions narrowly, verifies message senders, and avoids innerHTML."
      },
      "zh": {
        "filesScanned": "已扫文件",
        "critical": "高危",
        "liveAlerts": "写入告警",
        "scanning": "正在审计...",
        "title": "Extension Shield 浏览器扩展盾",
        "subtitle": "过宽全站权限 · 资源全网可见 · 弱 CSP · 消息缺来源校验 · 内容脚本 XSS",
        "auditTab": "扩展隐患",
        "guardTab": "MV3 守卫生成",
        "hits": "扩展风险",
        "scanBtn": "审计浏览器扩展",
        "genBtn": "生成 MV3 安全守卫",
        "noScan": "点击「审计浏览器扩展」，防止恶意网页给你的后台脚本发假消息越权操作。",
        "cleanMsg": "最小主机权限、严格 MV3 CSP、消息发送方核验与安全 DOM 写入均已就绪！"
      }
    };

    const CSS = `
.ce-root { --ce-bg:#f5f5f7; --ce-surface:#ffffff; --ce-glass:rgba(255,255,255,0.78); --ce-fill:rgba(118,118,128,0.12); --ce-border:rgba(60,60,67,0.12); --ce-text:#1d1d1f; --ce-text-2:rgba(29,29,31,0.68); --ce-blue:#0071e3; --ce-green:#248a3d; --ce-red:#d70015; --ce-red-tint:rgba(255,59,48,0.14); --ce-font:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC",sans-serif; --ce-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace; font-family:var(--ce-font); color:var(--ce-text); background:var(--ce-bg); height:100%; display:flex; flex-direction:column; overflow:hidden; -webkit-font-smoothing:antialiased; }
html.dark .ce-root,[data-theme="dark"] .ce-root,[data-color-mode="dark"] .ce-root { --ce-bg:#000000; --ce-surface:#1c1c1e; --ce-glass:rgba(28,28,30,0.78); --ce-fill:rgba(118,118,128,0.24); --ce-border:rgba(255,255,255,0.12); --ce-text:#f5f5f7; --ce-text-2:rgba(245,245,247,0.70); --ce-blue:#0a84ff; --ce-green:#30d158; --ce-red:#ff453a; --ce-red-tint:rgba(255,69,58,0.18); }
@media (prefers-color-scheme:dark) { .ce-root { --ce-bg:#000000; --ce-surface:#1c1c1e; --ce-glass:rgba(28,28,30,0.78); --ce-fill:rgba(118,118,128,0.24); --ce-border:rgba(255,255,255,0.12); --ce-text:#f5f5f7; --ce-text-2:rgba(245,245,247,0.70); --ce-blue:#0a84ff; --ce-green:#30d158; --ce-red:#ff453a; --ce-red-tint:rgba(255,69,58,0.18); } }
.ce-num { font-variant-numeric:tabular-nums; }
.ce-bar { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px 16px; background:var(--ce-glass); backdrop-filter:blur(20px) saturate(180%); border-bottom:1px solid var(--ce-border); flex-wrap:wrap; }
.ce-seg { display:inline-flex; padding:2px; gap:2px; background:var(--ce-fill); border-radius:10px; }
.ce-seg button { border:0; background:transparent; color:var(--ce-text-2); font-size:12px; font-weight:500; padding:4px 10px; border-radius:8px; cursor:pointer; }
.ce-seg button[aria-selected="true"] { background:var(--ce-surface); color:var(--ce-text); box-shadow:0 1px 3px rgba(0,0,0,0.12); }
.ce-btn { border:0; border-radius:9999px; font-size:12px; font-weight:500; padding:6px 13px; cursor:pointer; background:var(--ce-fill); color:var(--ce-text); }
.ce-btn-primary { background:var(--ce-blue); color:#fff; }
.ce-body { flex:1; overflow-y:auto; padding:14px 16px; display:flex; flex-direction:column; gap:12px; }
.ce-bento { display:grid; grid-template-columns:repeat(auto-fit,minmax(135px,1fr)); gap:10px; }
.ce-card { background:var(--ce-surface); border:1px solid var(--ce-border); border-radius:14px; padding:13px 15px; }
.ce-kpi-label { font-size:11px; color:var(--ce-text-2); font-weight:500; }
.ce-kpi-val { font-size:21px; font-weight:600; letter-spacing:-0.025em; margin-top:3px; }
.ce-pill { display:inline-flex; align-items:center; gap:6px; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:600; border:1px solid var(--ce-border); background:var(--ce-fill); cursor:pointer; }
.ce-badge { display:inline-flex; align-items:center; padding:2px 8px; border-radius:9999px; font-size:11px; font-weight:600; }
.ce-area { width:100%; min-height:110px; box-sizing:border-box; background:var(--ce-fill); border:1px solid transparent; border-radius:10px; padding:9px 11px; color:var(--ce-text); font-family:var(--ce-mono); font-size:12px; outline:none; resize:vertical; }
`;

    function ensureStyle() { if (typeof document !== "undefined" && !document.getElementById(STYLE_ID)) { const el = document.createElement("style"); el.id = STYLE_ID; el.textContent = CSS; document.head.appendChild(el); } }
    function GlyphIcon({ size = 18 }) {
      return h("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" },
        h("path", { d: "M6 6L14 6L14 9L17 9L17 13L14 13L14 18L6 18L6 6" })
      );
    }
    async function apiFetch(route, opts = {}) { const res = await fetch(`${API_BASE}${route}`, { headers: { "Content-Type": "application/json", ...(opts.headers || {}) }, ...opts }); return res.json(); }
    class ErrorBoundary extends React.Component {
      constructor(props) { super(props); this.state = { error: null }; }
      static getDerivedStateFromError(error) { return { error }; }
      render() { return this.state.error ? h("div", { className: "ce-root", style: { padding: 16 } }, String(this.state.error.message || this.state.error)) : this.props.children; }
    }

    function MainPanel({ defaultLang = "zh" }) {
      const [lang, setLang] = useState(defaultLang);
      const t = I18N[lang] || I18N.en;
      const [tab, setTab] = useState("audit");
      const [state, setState] = useState(null);
      const [scan, setScan] = useState(null);
      const [ifaceIn, setIfaceIn] = useState("origin=https://app.example.com extId=abcdef123456");
      const [gRes, setGRes] = useState(null);
      const [busy, setBusy] = useState(false);

      useEffect(() => { ensureStyle(); }, []);
      const refresh = useCallback(async () => { try { const r = await apiFetch("/state"); if (r?.ok) { setState(r); if (r.lastScan) setScan(r.lastScan); } } catch {} }, []);
      useEffect(() => { refresh(); }, [refresh]);

      async function runScan() { setBusy(true); try { const r = await apiFetch("/scan", { method: "POST", body: JSON.stringify({}) }); if (r?.ok) setScan(r); } finally { setBusy(false); } }
      async function genGuard() { setBusy(true); try { setGRes(await apiFetch("/generate", { method: "POST", body: JSON.stringify({ input: ifaceIn }) })); } finally { setBusy(false); } }

      return h("div", { className: "ce-root" },
        h("div", { className: "ce-bar" },
          h("div", { style: { display: "flex", alignItems: "center", gap: 10 } }, h(GlyphIcon, { size: 19 }),
            h("div", null, h("div", { style: { fontSize: 14, fontWeight: 600, letterSpacing: "-0.02em" } }, t.title), h("div", { style: { fontSize: 11, color: "var(--ce-text-2)" } }, t.subtitle))
          ),
          h("div", { style: { display: "flex", alignItems: "center", gap: 8 } },
            h("div", { className: "ce-seg" },
              h("button", { "aria-selected": tab === "audit", onClick: () => setTab("audit") }, t.auditTab),
              h("button", { "aria-selected": tab === "guard", onClick: () => setTab("guard") }, t.guardTab)
            ),
            h("button", { className: "ce-btn", onClick: () => setLang(lang === "zh" ? "en" : "zh") }, lang === "zh" ? "EN" : "中文"),
            h("button", { className: "ce-btn ce-btn-primary", disabled: busy, onClick: runScan }, busy ? t.scanning : t.scanBtn)
          )
        ),
        h("div", { className: "ce-body" },
          h("div", { className: "ce-bento ce-num" },
            h("div", { className: "ce-card" }, h("div", { className: "ce-kpi-label" }, t.filesScanned), h("div", { className: "ce-kpi-val" }, scan?.filesScanned ?? 0)),
            h("div", { className: "ce-card" }, h("div", { className: "ce-kpi-label" }, t.hits), h("div", { className: "ce-kpi-val", style: { color: (scan?.totalFindings || 0) > 0 ? "var(--ce-red)" : "var(--ce-green)" } }, scan?.totalFindings ?? 0)),
            h("div", { className: "ce-card" }, h("div", { className: "ce-kpi-label" }, t.critical), h("div", { className: "ce-kpi-val", style: { color: (scan?.criticalCount || 0) > 0 ? "var(--ce-red)" : "var(--ce-text)" } }, scan?.criticalCount ?? 0)),
            h("div", { className: "ce-card" }, h("div", { className: "ce-kpi-label" }, t.liveAlerts), h("div", { className: "ce-kpi-val" }, state?.liveAlerts?.length ?? 0))
          ),
          tab === "audit" && (!scan ? h("div", { className: "ce-card", style: { color: "var(--ce-text-2)", fontSize: 13 } }, t.noScan)
            : scan.totalFindings === 0 ? h("div", { className: "ce-card", style: { color: "var(--ce-green)", fontSize: 13, fontWeight: 500 } }, t.cleanMsg)
            : h("div", { style: { display: "flex", flexDirection: "column", gap: 8 } },
                ...scan.findings.slice(0, 60).map((f, idx) => h("div", { key: idx, className: "ce-card" },
                  h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    h("span", { style: { fontFamily: "var(--ce-mono)", fontWeight: 600, fontSize: 12.5 } }, `${f.file}:${f.line}:${f.column}`),
                    h("span", { className: "ce-badge", style: { background: "var(--ce-red-tint)", color: "var(--ce-red)" } }, `${f.severity} · ${f.ruleId}`)
                  ),
                  h("div", { style: { fontSize: 12, color: "var(--ce-text-2)", marginTop: 4 } }, f.message),
                  h("div", { style: { fontSize: 11.5, color: "var(--ce-green)", marginTop: 4 } }, f.fixHint)
                )))),
          tab === "guard" && h("div", { className: "ce-card", style: { display: "flex", flexDirection: "column", gap: 10 } },
            h("textarea", { className: "ce-area", value: ifaceIn, onChange: (e) => setIfaceIn(e.target.value) }),
            h("div", null, h("button", { className: "ce-btn ce-btn-primary", disabled: busy, onClick: genGuard }, t.genBtn)),
            gRes && h("pre", { style: { fontFamily: "var(--ce-mono)", fontSize: 11.5, background: "var(--ce-fill)", padding: "8px 10px", borderRadius: 10, margin: 0, overflowX: "auto" } }, gRes.code || JSON.stringify(gRes, null, 2))
          )
        )
      );
    }

    function HeaderPill({ onClick }) {
      const [scan, setScan] = useState(null);
      useEffect(() => { ensureStyle(); let a = true; const l = async () => { try { const r = await apiFetch("/state"); if (a && r?.ok) setScan(r.lastScan); } catch {} }; l(); const t = setInterval(l, 15000); return () => { a = false; clearInterval(t); }; }, []);
      const c = scan?.totalFindings ?? 0;
      return h("button", { className: "ce-pill ce-num", onClick, title: "Open Extension Shield" },
        h("span", { style: { width: 7, height: 7, borderRadius: "50%", background: !scan ? "#8e8e93" : c > 0 ? "#ff3b30" : "#34c759", display: "inline-block" } }),
        h("span", null, scan ? `MV3 · ${c} risks` : "MV3 · Ready")
      );
    }

    function apply(ctx) {
      const lang = String(ctx?.locale?.current || (typeof navigator !== "undefined" ? navigator.language : "zh")).toLowerCase().startsWith("zh") ? "zh" : "en";
      const wrap = () => () => h(ErrorBoundary, null, h(MainPanel, { defaultLang: lang }));
      try {
        ctx.slots?.inject?.("main", function* () { yield ctx.slots.register({ name: "main", key: PANEL_ID }, wrap()); });
        ctx.slots?.inject?.("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: PANEL_ID, order: 218, label: () => "Extension Shield" }, () => h(GlyphIcon, { size: 18 })));
      } catch {}
      try {
        ctx.effect?.(() => ctx.sidebarRightTabs?.register?.({
          id: SIDE_ID, kind: SIDE_ID, priority: "extension", title: () => "Extension Shield",
          guide: [{ id: "ceguide", order: 208, title: () => "Extension Shield", description: () => "Chrome / WebExtension Manifest V3 Security Auditor" }],
        }), "dsh-chrome-ext-shield: side tab");
        ctx.slots?.inject?.("sidebar.right.pane.tab", () => ctx.slots.register({ name: "sidebar.right.pane.tab", key: SIDE_ID }, wrap()));
        ctx.slots?.inject?.("conversation.session.header.utilities", () => ctx.slots.register({ name: "conversation.session.header.utilities", id: "dsh-chrome-ext-shield-hdr", order: 190 }, () =>
          h(HeaderPill, { onClick: () => ctx.sidebarRight?.open?.({ kind: SIDE_ID }) || ctx.layout?.openPanel?.(PANEL_ID) })
        ));
      } catch {}
    }

    return { apply, inject: ["slots", "locale", "sidebarRightTabs", "sidebarRight", "layout"] };
  },
});
