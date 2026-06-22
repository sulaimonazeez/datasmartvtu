// ═══════════════════════════════════════════════════════════
// PayStar — Developer Documentation (Newbie-Friendly)
// Simple, clear, step-by-step. Anyone can follow this.
// ═══════════════════════════════════════════════════════════
import React, { useState, useEffect, useCallback, Component } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Copy, CheckCheck, ChevronRight, Zap, Shield, AlertCircle,
  CheckCircle2, Clock, Key, ArrowRight, Wifi, Phone, Tv,
  Wallet, BarChart3, Settings, RefreshCw, HelpCircle,
  BookOpen, Terminal, Star, ArrowLeft, ChevronDown, Menu, X,
  Info, AlertTriangle, ThumbsUp
} from "lucide-react";

/* ── Error Boundary Guard ────────────────────────────────── */
class DocErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error) { return { hasError: true }; }
  componentDidCatch(error, errorInfo) { console.error("Docs Error:", error, errorInfo); }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: "40px", textAlign: "center", background: "#0A0F1E", color: "#fff", height: "100vh" }}>
          <h2>Oops! Something went wrong loading the documentation.</h2>
          <button onClick={() => window.location.reload()} style={{ marginTop: "20px", padding: "10px 20px", background: "#FF6B35", border: "none", color: "#fff", borderRadius: "8px", cursor: "pointer" }}>
            Refresh Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ── CSS ─────────────────────────────────────────────────── */
const DS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');

:root {
  --bg:      #0A0F1E;
  --bg2:     #0F1629;
  --bg3:     #141D35;
  --card:    #111827;
  --line:    rgba(255,255,255,0.07);
  --line2:   rgba(255,255,255,0.12);
  --orange:  #FF6B35;
  --orange2: #FF8C5A;
  --odim:    rgba(255,107,53,0.1);
  --green:   #22C55E;
  --gdim:    rgba(34,197,94,0.1);
  --blue:    #60A5FA;
  --bdim:    rgba(96,165,250,0.1);
  --yellow:  #FBBF24;
  --ydim:    rgba(251,191,36,0.1);
  --red:     #EF4444;
  --rdim:    rgba(239,68,68,0.1);
  --text:    #E2E8F0;
  --text2:   #94A3B8;
  --text3:   #475569;
  --head:    'Plus Jakarta Sans', sans-serif;
  --mono:    'JetBrains Mono', monospace;
  --r:       8px;
  --r2:      14px;
  --r3:      20px;
}

.dw * { box-sizing:border-box; margin:0; padding:0; }
.dw a { color:var(--orange); text-decoration:none; }
.dw a:hover { text-decoration:underline; }
.dw button { font-family:var(--head); cursor:pointer; }

.dw {
  background:var(--bg);
  color:var(--text);
  font-family:var(--head);
  font-size:15px;
  line-height:1.7;
  min-height:100vh;
}

/* NAV */
.dw-nav {
  position:sticky; top:0; z-index:100;
  background:rgba(10,15,30,0.92);
  backdrop-filter:blur(20px);
  border-bottom:1px solid var(--line);
  padding:0 28px;
  height:60px;
  display:flex; align-items:center; justify-content:space-between;
}
.dw-logo { display:flex; align-items:center; gap:10px; font-family:var(--head); font-size:17px; font-weight:800; color:var(--text); }
.dw-logo-mark { width:30px;height:30px;background:linear-gradient(135deg,var(--orange),#FF2E7E);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:15px;color:#fff;font-weight:800; }
.dw-logo span { color:var(--orange); }
.dw-nav-right { display:flex; align-items:center; gap:8px; }
.dw-nav-btn { padding:7px 14px; border-radius:var(--r); font-size:13px; font-weight:600; color:var(--text2); background:transparent; border:none; transition:all .15s; }
.dw-nav-btn:hover { color:var(--text); background:rgba(255,255,255,.05); }
.dw-cta { padding:8px 16px; background:var(--orange); color:#fff; border-radius:var(--r); font-size:13px; font-weight:700; border:none; transition:all .15s; }
.dw-cta:hover { background:var(--orange2); }
.dw-ham { display:none; background:none; border:none; color:var(--text2); }
@media(max-width:860px){ .dw-ham{display:flex;} .dw-nav-right .dw-nav-btn{display:none;} }

/* LAYOUT */
.dw-body { display:flex; min-height:calc(100vh - 60px); }

/* SIDEBAR */
.dw-sidebar {
  width:248px; flex-shrink:0;
  background:var(--bg2);
  border-right:1px solid var(--line);
  padding:20px 0 40px;
  position:sticky; top:60px;
  height:calc(100vh - 60px);
  overflow-y:auto;
}
.dw-sidebar::-webkit-scrollbar { width:3px; }
.dw-sidebar::-webkit-scrollbar-thumb { background:var(--line2); }
.dw-sb-group { margin-bottom:8px; }
.dw-sb-label {
  font-size:10px; font-weight:700; color:var(--text3);
  letter-spacing:1.2px; text-transform:uppercase;
  padding:14px 20px 6px;
}
.dw-sb-btn {
  display:flex; align-items:center; gap:10px;
  width:100%; padding:9px 20px;
  background:none; border:none; border-left:2px solid transparent;
  font-size:13.5px; font-weight:500; color:var(--text2);
  text-align:left; transition:all .15s;
}
.dw-sb-btn:hover { color:var(--text); background:rgba(255,255,255,.03); }
.dw-sb-btn.on { color:var(--orange); border-left-color:var(--orange); background:var(--odim); font-weight:600; }
.dw-sb-divider { height:1px; background:var(--line); margin:10px 20px; }

/* Mobile sidebar */
.dw-mob-sidebar {
  position:fixed; inset:0 auto 0 0; width:260px; z-index:300;
  background:var(--bg2); border-right:1px solid var(--line2);
  padding:20px 0; transform:translateX(-100%);
  transition:transform .25s; overflow-y:auto;
}
.dw-mob-sidebar.open { transform:translateX(0); }
.dw-mob-overlay { display:none; position:fixed; inset:0; background:rgba(0,0,0,.65); z-index:299; }
.dw-mob-overlay.open { display:block; }

/* CONTENT */
.dw-content {
  flex:1; padding:48px 52px;
  max-width:800px;
  overflow-x:hidden;
}
.dw-content::-webkit-scrollbar { width:4px; }
@media(max-width:860px){
  .dw-sidebar { display:none; }
  .dw-content { padding:28px 20px; }
}

/* SECTION */
.dw-section { margin-bottom:64px; scroll-margin-top:80px; }
.dw-anchor  { display:block; }

/* TYPOGRAPHY */
.dw-h1 { font-size:38px; font-weight:800; color:var(--text); letter-spacing:-0.5px; line-height:1.2; margin-bottom:16px; }
.dw-h2 { font-size:26px; font-weight:800; color:var(--text); letter-spacing:-0.3px; margin-bottom:12px; margin-top:40px; }
.dw-h3 { font-size:18px; font-weight:700; color:var(--text); margin-bottom:10px; margin-top:28px; }
.dw-p  { color:var(--text2); margin-bottom:14px; line-height:1.8; font-size:15px; }
.dw-lead { font-size:17px; color:var(--text2); line-height:1.8; margin-bottom:28px; }

/* CODE */
.dw-code-wrap { position:relative; margin:16px 0; border-radius:var(--r2); overflow:hidden; border:1px solid var(--line2); }
.dw-code-top { display:flex; align-items:center; justify-content:space-between; padding:10px 16px; background:rgba(255,255,255,.03); border-bottom:1px solid var(--line); }
.dw-code-lang { font-family:var(--mono); font-size:11px; color:var(--text3); text-transform:uppercase; letter-spacing:1px; }
.dw-copy-btn { display:flex; align-items:center; gap:5px; padding:4px 10px; border-radius:6px; background:rgba(255,255,255,.06); border:1px solid var(--line2); font-family:var(--mono); font-size:11px; color:var(--text2); transition:all .15s; }
.dw-copy-btn:hover { background:rgba(255,255,255,.1); color:var(--text); }
.dw-code-body {
  background:#0D1117; padding:20px;
  font-family:var(--mono); font-size:13px;
  line-height:1.85; color:#C9D1D9;
  overflow-x:auto; white-space:pre;
}
.dw-code-body::-webkit-scrollbar { height:4px; }
.dw-code-body::-webkit-scrollbar-thumb { background:var(--line2); }

/* Inline code */
.ic { font-family:var(--mono); font-size:12.5px; background:rgba(255,255,255,.07); border:1px solid var(--line2); padding:2px 7px; border-radius:5px; color:var(--orange); }

/* LANG TABS */
.dw-tabs { display:flex; gap:4px; padding:12px 16px 0; background:rgba(255,255,255,.02); }
.dw-tab { padding:6px 14px; border-radius:6px 6px 0 0; font-family:var(--mono); font-size:11px; font-weight:600; border:1px solid transparent; cursor:pointer; transition:all .15s; background:transparent; color:var(--text3); border-bottom:none; }
.dw-tab.on { background:#0D1117; color:var(--orange); border-color:var(--line2); }

/* CALLOUT */
.dw-box { display:flex; gap:14px; padding:16px 18px; border-radius:var(--r2); margin:18px 0; font-size:14px; line-height:1.7; }
.dw-box-info    { background:var(--bdim); border:1px solid rgba(96,165,250,.2); color:var(--blue); }
.dw-box-tip     { background:var(--gdim); border:1px solid rgba(34,197,94,.2);  color:var(--green); }
.dw-box-warn    { background:var(--ydim); border:1px solid rgba(251,191,36,.2); color:var(--yellow); }
.dw-box-danger  { background:var(--rdim); border:1px solid rgba(239,68,68,.2);  color:var(--red); }
.dw-box-icon    { flex-shrink:0; margin-top:2px; }

/* ENDPOINT BADGE */
.dw-ep { display:inline-flex; align-items:center; gap:10px; padding:10px 16px; border-radius:var(--r); background:var(--bg3); border:1px solid var(--line2); font-family:var(--mono); font-size:13px; margin:10px 0 18px; }
.dw-method { padding:3px 9px; border-radius:5px; font-size:11px; font-weight:700; letter-spacing:.4px; }
.GET  { background:var(--gdim); color:var(--green); }
.POST { background:var(--bdim); color:var(--blue); }
.PUT  { background:var(--ydim); color:var(--yellow); }

/* PARAM TABLE */
.dw-table { width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; }
.dw-table th { padding:10px 14px; font-size:10px; font-weight:700; color:var(--text3); text-transform:uppercase; letter-spacing:1px; text-align:left; border-bottom:1px solid var(--line2); background:var(--bg3); }
.dw-table td { padding:12px 14px; border-bottom:1px solid var(--line); color:var(--text2); vertical-align:top; }
.dw-table tbody tr:last-child td { border-bottom:none; }
.dw-table tbody tr:hover td { background:rgba(255,255,255,.02); }
.tag-req { padding:2px 7px; border-radius:4px; font-family:var(--mono); font-size:10px; font-weight:700; background:var(--rdim); color:var(--red); border:1px solid rgba(239,68,68,.2); }
.tag-opt { padding:2px 7px; border-radius:4px; font-family:var(--mono); font-size:10px; font-weight:700; background:var(--bdim); color:var(--blue); border:1px solid rgba(96,165,250,.2); }

/* RESPONSE TABS */
.dw-resp { border:1px solid var(--line2); border-radius:var(--r2); overflow:hidden; margin:14px 0; }
.dw-resp-tabs { display:flex; background:rgba(255,255,255,.03); border-bottom:1px solid var(--line); }
.dw-resp-tab { padding:8px 16px; font-family:var(--mono); font-size:11px; border:none; background:transparent; color:var(--text3); cursor:pointer; font-weight:500; }
.dw-resp-tab.on { color:var(--orange); background:var(--odim); }

/* STEP */
.dw-step { display:flex; gap:16px; margin-bottom:20px; }
.dw-step-num { width:32px; height:32px; border-radius:50%; background:var(--odim); border:2px solid rgba(255,107,53,.35); display:flex; align-items:center; justify-content:center; font-family:var(--mono); font-size:13px; font-weight:700; color:var(--orange); flex-shrink:0; margin-top:2px; }
.dw-step-body { flex:1; }
.dw-step-title { font-weight:700; font-size:16px; color:var(--text); margin-bottom:6px; }

/* HERO */
.dw-hero { padding:64px 52px 48px; position:relative; overflow:hidden; border-bottom:1px solid var(--line); }
.dw-hero::before { content:''; position:absolute; top:-100px; left:-50px; width:600px; height:500px; background:radial-gradient(ellipse,rgba(255,107,53,.06) 0%,transparent 60%); pointer-events:none; }
.dw-badge { display:inline-flex; align-items:center; gap:8px; padding:6px 14px; border-radius:100px; background:var(--odim); border:1px solid rgba(255,107,53,.25); font-size:12px; font-weight:600; color:var(--orange); margin-bottom:22px; }
.dw-dot { width:6px;height:6px;border-radius:50%;background:var(--orange);animation:dw-pulse 2s infinite; }
@keyframes dw-pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.5;transform:scale(.8)} }
@media(max-width:860px) { .dw-hero { padding:40px 20px 32px; } .dw-h1 { font-size:26px; } }

/* QUICK CARDS */
.dw-quick { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin-top:28px; }
.dw-qcard { background:var(--bg3); border:1px solid var(--line); border-radius:var(--r2); padding:16px 18px; cursor:pointer; transition:all .18s; }
.dw-qcard:hover { border-color:rgba(255,107,53,.3); background:rgba(255,107,53,.04); }
.dw-qcard-icon { color:var(--orange); margin-bottom:8px; }
.dw-qcard-title { font-size:13px; font-weight:700; color:var(--text); margin-bottom:4px; }
.dw-qcard-desc  { font-size:12px; color:var(--text3); line-height:1.6; }
@media(max-width:640px){ .dw-quick { grid-template-columns:1fr 1fr; } }

/* STATUS BADGE */
.st-success { padding:3px 9px; border-radius:4px; font-family:var(--mono); font-size:11px; font-weight:700; background:var(--gdim); color:var(--green); }
.st-pending { padding:3px 9px; border-radius:4px; font-family:var(--mono); font-size:11px; font-weight:700; background:var(--ydim); color:var(--yellow); }
.st-failed  { padding:3px 9px; border-radius:4px; font-family:var(--mono); font-size:11px; font-weight:700; background:var(--rdim); color:var(--red); }

/* ERROR TABLE */
.dw-errs { border:1px solid var(--line2); border-radius:var(--r2); overflow:hidden; margin-top:16px; }
.dw-err-row { display:flex; gap:16px; padding:14px 18px; border-bottom:1px solid var(--line); align-items:flex-start; }
.dw-err-row:last-child { border-bottom:none; }
.dw-err-code { font-family:var(--mono); font-size:15px; font-weight:700; min-width:42px; }
.dw-err-body p:first-child { font-weight:700; font-size:14px; margin-bottom:3px; }
.dw-err-body p:last-child  { font-size:13px; color:var(--text3); line-height:1.6; }

/* FAQ */
.dw-faq-item { border:1px solid var(--line); border-radius:var(--r2); margin-bottom:8px; overflow:hidden; }
.dw-faq-q { display:flex; justify-content:space-between; align-items:center; padding:16px 18px; cursor:pointer; font-weight:600; font-size:14px; background:var(--bg3); border:none; width:100%; text-align:left; color:var(--text); }
.dw-faq-a { padding:0 18px; max-height:0; overflow:hidden; transition:max-height .3s, padding .3s; }
.dw-faq-a.open { max-height:400px; padding:16px 18px; }

/* SCROLL */
.dw * { scrollbar-width:thin; scrollbar-color:var(--line2) transparent; }
`;

/* ── Copy button with error catch ─────────────────────────── */
function Cp({ text }) {
  const [ok, setOk] = useState(false);
  const go = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setOk(true); setTimeout(() => setOk(false), 2000);
    } catch (err) {
      console.error("Clipboard failed", err);
      alert("Failed to copy to clipboard.");
    }
  };
  return (
    <button className="dw-copy-btn" onClick={go}>
      {ok ? <><CheckCheck size={12} color="#22C55E"/> Copied!</> : <><Copy size={12}/> Copy</>}
    </button>
  );
}

/* ── Code block ──────────────────────────────────────────── */
function Code({ lang = "javascript", label, code }) {
  return (
    <div className="dw-code-wrap">
      <div className="dw-code-top">
        <span className="dw-code-lang">{label || lang}</span>
        <Cp text={code}/>
      </div>
      <div className="dw-code-body">{code}</div>
    </div>
  );
}

/* ── Multi-language code block ───────────────────────────── */
function LangCode({ tabs }) {
  const [i, setI] = useState(0);
  return (
    <div className="dw-code-wrap">
      <div className="dw-tabs">
        {tabs.map((t, idx) => (
          <button key={t.lang} className={`dw-tab ${i===idx?"on":""}`} onClick={() => setI(idx)}>{t.lang}</button>
        ))}
      </div>
      <div className="dw-code-top" style={{borderTop:"none", background:"transparent"}}>
        <span/>
        <Cp text={tabs[i].code}/>
      </div>
      <div className="dw-code-body">{tabs[i].code}</div>
    </div>
  );
}

/* ── Callout box ─────────────────────────────────────────── */
function Box({ type="info", children }) {
  const cfg = {
    info:   { cls:"dw-box-info",   icon:<Info size={16}/> },
    tip:    { cls:"dw-box-tip",    icon:<ThumbsUp size={16}/> },
    warn:   { cls:"dw-box-warn",   icon:<AlertTriangle size={16}/> },
    danger: { cls:"dw-box-danger", icon:<AlertCircle size={16}/> },
  };
  const c = cfg[type];
  return (
    <div className={`dw-box ${c.cls}`}>
      <div className="dw-box-icon">{c.icon}</div>
      <div>{children}</div>
    </div>
  );
}

/* ── Endpoint header ─────────────────────────────────────── */
function Ep({ method, path, desc }) {
  return (
    <div>
      <div className="dw-ep">
        <span className={`dw-method ${method}`}>{method}</span>
        <span style={{fontFamily:"var(--mono)", color:"#E2E8F0"}}>/api{path}</span>
      </div>
      {desc && <p className="dw-p">{desc}</p>}
    </div>
  );
}

/* ── Response tabs ───────────────────────────────────────── */
function RespTabs({ tabs }) {
  const [i, setI] = useState(0);
  return (
    <div className="dw-resp">
      <div className="dw-resp-tabs">
        {tabs.map((t,idx) => (
          <button key={t.label} className={`dw-resp-tab ${i===idx?"on":""}`} onClick={() => setI(idx)}>{t.label}</button>
        ))}
      </div>
      <div className="dw-code-top" style={{borderTop:"none"}}>
        <span style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--text3)"}}>json</span>
        <Cp text={tabs[i].code}/>
      </div>
      <div className="dw-code-body">{tabs[i].code}</div>
    </div>
  );
}

/* ── Param table ─────────────────────────────────────────── */
function Params({ rows }) {
  return (
    <table className="dw-table">
      <thead><tr><th>Field</th><th>Type</th><th>Required?</th><th>What it means</th></tr></thead>
      <tbody>
        {rows.map(r => (
          <tr key={r.name}>
            <td><code className="ic">{r.name}</code></td>
            <td style={{fontFamily:"var(--mono)",fontSize:12,color:"var(--blue)"}}>{r.type}</td>
            <td><span className={r.req?"tag-req":"tag-opt"}>{r.req?"Yes":"No"}</span></td>
            <td style={{fontSize:13.5,color:"var(--text2)"}}>{r.desc}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ── FAQ item ────────────────────────────────────────────── */
function FAQ({ q, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="dw-faq-item">
      <button className="dw-faq-q" onClick={() => setOpen(!open)}>
        {q}
        <ChevronDown size={16} style={{transform:open?"rotate(180deg)":"none",transition:"transform .25s",flexShrink:0}}/>
      </button>
      <div className={`dw-faq-a ${open?"open":""}`}>
        <p style={{fontSize:14,color:"var(--text2)",lineHeight:1.8}}>{children}</p>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   ALL CODE SNIPPETS
══════════════════════════════════════════════════════════ */
const C = {

signJS:
`// ─── Step 1: Copy this function into your project ───────────
// This is the ONLY complex part. Copy it once, use it forever.

const crypto = require("crypto"); // built into Node.js — no install needed

function signRequest(apiKey, apiSecret, bodyObject) {
  // Every request needs a timestamp (seconds, not milliseconds)
  const timestamp = Math.floor(Date.now() / 1000).toString();

  // Turn the request body into a string and hash it
  const bodyString = JSON.stringify(bodyObject || {});
  const bodyHash   = crypto.createHash("sha256").update(bodyString).digest("hex");

  // Build the signing string:  "yourKey:timestamp:bodyHash"
  const payload    = apiKey + ":" + timestamp + ":" + bodyHash;

  // Hash your secret (we store it hashed for security)
  const secretHash = crypto.createHash("sha256").update(apiSecret).digest("hex");

  // Create the final signature
  const signature  = crypto.createHmac("sha256", secretHash).update(payload).digest("hex");

  // Return headers to add to your request
  return {
    "Content-Type":          "application/json",
    "x-api-key":             apiKey,
    "x-timestamp":           timestamp,
    "x-paystar-signature":   signature,
  };
}

// ─── That's it! Here's how you use it: ─────────────────────
const API_KEY    = "psk_your_api_key_here";
const API_SECRET = "pss_your_secret_here";

async function callPayStar(path, body) {
  const headers = signRequest(API_KEY, API_SECRET, body || {});
  const res = await fetch("https://paystar.com.ng/api" + path, {
    method: body ? "POST" : "GET",
    headers: headers,
    body:    body ? JSON.stringify(body) : undefined,
  });
  return res.json();
}`,

signPy:
`# ─── Step 1: Copy this function into your project ──────────
# Requires: pip install requests
import hashlib, hmac, json, time, requests

API_KEY    = "psk_your_api_key_here"
API_SECRET = "pss_your_secret_here"
BASE_URL   = "https://paystar.com.ng/api"

def sign_request(body_dict=None):
    """Returns the headers needed for any PayStar API call."""
    body_dict   = body_dict or {}
    timestamp   = str(int(time.time()))
    body_str    = json.dumps(body_dict, separators=(',', ':'))
    body_hash   = hashlib.sha256(body_str.encode()).hexdigest()
    payload     = f"{API_KEY}:{timestamp}:{body_hash}"
    secret_hash = hashlib.sha256(API_SECRET.encode()).hexdigest()
    signature   = hmac.new(secret_hash.encode(), payload.encode(), hashlib.sha256).hexdigest()
    return {
        "Content-Type":        "application/json",
        "x-api-key":           API_KEY,
        "x-timestamp":         timestamp,
        "x-paystar-signature": signature,
    }

def call_paystar(path, body=None):
    """Make a signed request to PayStar. body=None for GET requests."""
    headers = sign_request(body)
    if body:
        return requests.post(BASE_URL + path, json=body, headers=headers).json()
    return requests.get(BASE_URL + path, headers=headers).json()`,

signPHP:
`<?php
// ─── Step 1: Copy this function into your project ──────────
define('API_KEY',    'psk_your_api_key_here');
define('API_SECRET', 'pss_your_secret_here');
define('BASE_URL',   'https://paystar.com.ng/api');

function sign_request(array $body = []): array {
    $timestamp   = (string) time();
    $body_str    = json_encode($body, JSON_UNESCAPED_SLASHES);
    $body_hash   = hash('sha256', $body_str);
    $payload     = API_KEY . ':' . $timestamp . ':' . $body_hash;
    $secret_hash = hash('sha256', API_SECRET);
    $signature   = hash_hmac('sha256', $payload, $secret_hash);
    return [
        'Content-Type: application/json',
        'x-api-key: '             . API_KEY,
        'x-timestamp: '           . $timestamp,
        'x-paystar-signature: '   . $signature,
    ];
}

function call_paystar(string $path, array $body = null) {
    $ch = curl_init(BASE_URL . $path);
    $headers = sign_request($body ?? []);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER     => $headers,
        CURLOPT_POST           => $body !== null,
        CURLOPT_POSTFIELDS     => $body ? json_encode($body) : null,
    ]);
    return json_decode(curl_exec($ch), true);
}
?>`,

balanceCode:
`// Check your wallet balance — no request body needed for GET
const data = await callPayStar("/reseller/v1/balance");
console.log("Balance: ₦" + data.data.balance);
// Output: Balance: ₦15000.00`,

balanceResp:
`{
  "success": true,
  "data": {
    "balance":     15000.00,   // your spendable wallet balance in Naira
    "totalProfit": 3200.00,    // total profit you've earned all time
    "currency":    "NGN"
  }
}`,

plansCode:
`// Get all MTN data plans (with YOUR reseller price shown)
const data = await callPayStar("/reseller/v1/plans?type=data&network=MTN");

// Each plan shows what YOU charge your customers
data.data.forEach(plan => {
  console.log(plan.dataPlan, "→ ₦" + plan.resellerPrice);
});
// Output:
// 1GB → ₦250.00
// 2GB → ₦480.00
// 5GB → ₦1150.00`,

plansResp:
`{
  "success": true,
  "count": 24,
  "data": [
    {
      "serviceID":     "MTN-1GB-30",    // ← use this in buyData
      "network":       "MTN",
      "dataPlan":      "1GB",
      "validity":      "30 Days",
      "baseCost":      230.00,          // what PayStar charges you
      "resellerPrice": 250.00,          // what you charge your customer
      "currency":      "NGN"
    }
  ]
}`,

buyDataCode:
`// ─── Buy 1GB of MTN data for a customer ────────────────────
// IMPORTANT: idempotencyKey must be unique per request.
// Use any unique string — uuid, order ID, timestamp+random, etc.
// If your request fails mid-way, retry with the SAME key — safe!

const { randomUUID } = require("crypto"); // built into Node.js

const body = {
  serviceId:      "MTN-1GB-30",      // from GET /plans
  phoneNumber:    "08012345678",      // your customer's number
  idempotencyKey: randomUUID(),       // unique key — prevents double charge
};

const result = await callPayStar("/reseller/v1/data", body);

if (result.status === "SUCCESS") {
  console.log("✅ Data sent! Reference:", result.reference);
} else if (result.status === "PENDING") {
  console.log("⏳ Processing... check back in 60 seconds");
} else {
  console.log("❌ Failed:", result.message);
  // Wallet was automatically refunded — nothing lost
}`,

buyDataResp:
`// ✅ Success (HTTP 200)
{
  "success":           true,
  "status":            "SUCCESS",
  "message":           "Data bundle sent successfully",
  "reference":         "RS-DAT-1746123456-A1B2C",
  "providerReference": "INL-9876543"
}`,

buyDataPending:
`// ⏳ Still Processing (HTTP 202)
// This means the provider received the request but hasn't confirmed yet.
// Poll GET /transactions with the reference in ~60 seconds.
{
  "success":   true,
  "status":    "PENDING",
  "message":   "Processing — check back shortly",
  "reference": "RS-DAT-1746123456-A1B2C"
}`,

buyDataFailed:
`// ❌ Failed (HTTP 400)
// Wallet is AUTOMATICALLY REFUNDED. Your customer was not charged.
{
  "success": false,
  "status":  "FAILED",
  "message": "Number not active on this network"
}`,

buyAirtimeCode:
`const body = {
  network:        "mtn",          // mtn | airtel | glo | 9mobile  (lowercase)
  phoneNumber:    "08012345678",  // your customer's number
  amount:         500,            // amount in Naira (min ₦50, max ₦50,000)
  idempotencyKey: randomUUID(),
};

const result = await callPayStar("/reseller/v1/airtime", body);
console.log(result.status); // "SUCCESS"`,

buyCableCode:
`// Step 1: Get available cable plans
const plans = await callPayStar("/reseller/v1/plans?type=cable");
// plans.data contains DSTV, GOtv, Startimes options

// Step 2: Subscribe
const body = {
  serviceID:      "DSTV-COMPACT",  // serviceID from step 1
  cardNumber:     "1234567890",    // customer's IUC/smart card number (numbers only)
  idempotencyKey: randomUUID(),
};

const result = await callPayStar("/reseller/v1/cable", body);
console.log(result.status); // "SUCCESS"`,

txCode:
`// Get your last 20 transactions
const data = await callPayStar("/reseller/v1/transactions?page=1&limit=20");

// Filter by status
const failed = await callPayStar("/reseller/v1/transactions?status=failed");

// Filter by service type
const dataOnly = await callPayStar("/reseller/v1/transactions?serviceType=data");`,

txResp:
`{
  "success": true,
  "data": [
    {
      "serviceType":      "data",
      "recipient":        "08012345678",
      "amountCharged":    250.00,        // what you charged
      "profit":           20.00,         // your profit on this transaction
      "status":           "success",
      "reference":        "RS-DAT-1746...",
      "createdAt":        "2025-05-01T10:23:45.000Z"
    }
  ],
  "pagination": {
    "page": 1, "limit": 20, "total": 347, "pages": 18
  }
}`,

pricingCode:
`// Set how much profit you make on each service type.
// Price your customer pays = base cost + your markup.
//
// Example: Data base cost is ₦230
//   flatMarkup: 20  → you charge ₦250  (profit: ₦20)
//   percentMarkup: 5 → you charge ₦241.50 (profit: ₦11.50)

const body = {
  rules: [
    { serviceType: "data",        flatMarkup: 20,  percentMarkup: 0 },
    { serviceType: "airtime",     flatMarkup: 0,   percentMarkup: 2 },
    { serviceType: "cable",       flatMarkup: 100, percentMarkup: 0 },
    { serviceType: "electricity", flatMarkup: 50,  percentMarkup: 0 },
  ],
};

const result = await callPayStar("/reseller/v1/pricing", body);
// result.success === true`,

rotateCode:
`// Rotate your API key — use this if you think your key was exposed.
// Your OLD key stays working for 10 minutes so in-flight requests don't fail.
// After rotation, update your app with the new credentials immediately.

const result = await callPayStar("/reseller/auth/rotate-key", {});
console.log("New key:", result.credentials.apiKey);
console.log("New secret:", result.credentials.apiSecret);
// ⚠️ Save these right now — the secret is only shown once!`,

fullExample:
`// ─── Complete working example: buy data for a customer ──────
const crypto = require("crypto");

const API_KEY    = process.env.PAYSTAR_API_KEY;
const API_SECRET = process.env.PAYSTAR_API_SECRET;

function signRequest(body) {
  const timestamp  = Math.floor(Date.now() / 1000).toString();
  const bodyHash   = crypto.createHash("sha256").update(JSON.stringify(body || {})).digest("hex");
  const payload    = \`\${API_KEY}:\${timestamp}:\${bodyHash}\`;
  const secretHash = crypto.createHash("sha256").update(API_SECRET).digest("hex");
  const signature  = crypto.createHmac("sha256", secretHash).update(payload).digest("hex");
  return {
    "Content-Type": "application/json",
    "x-api-key": API_KEY, "x-timestamp": timestamp, "x-paystar-signature": signature,
  };
}

async function buyDataForCustomer(phoneNumber, planServiceId) {
  const body = {
    serviceId:      planServiceId,
    phoneNumber:    phoneNumber,
    idempotencyKey: crypto.randomUUID(),
  };

  const res  = await fetch("https://paystar.com.ng/api/reseller/v1/data", {
    method: "POST",
    headers: signRequest(body),
    body: JSON.stringify(body),
  });

  const data = await res.json();

  switch (data.status) {
    case "SUCCESS":
      return { ok: true,  message: "Data sent! ✅", ref: data.reference };
    case "PENDING":
      return { ok: true,  message: "Processing... check back in 60s ⏳", ref: data.reference };
    default:
      return { ok: false, message: data.message || "Failed ❌" };
  }
}

// Usage
const result = await buyDataForCustomer("08012345678", "MTN-1GB-30");
console.log(result.message);`,
};

/* ══════════════════════════════════════════════════════════
   SIDEBAR NAVIGATION
══════════════════════════════════════════════════════════ */
const NAV = [
  { section: "Start Here", items: [
    { id:"intro",       label:"What is this API?",   icon:<BookOpen size={14}/> },
    { id:"get-keys",    label:"Get your API keys",   icon:<Key size={14}/> },
    { id:"quickstart",  label:"Make your first call",icon:<Zap size={14}/> },
  ]},
  { section: "Signing (Important!)", items: [
    { id:"signing",     label:"How signing works",   icon:<Shield size={14}/> },
    { id:"sign-code",   label:"Signing code",        icon:<Terminal size={14}/> },
  ]},
  { section: "API Endpoints", items: [
    { id:"balance",     label:"Check balance",       icon:<Wallet size={14}/> },
    { id:"plans",       label:"Get plans",           icon:<BarChart3 size={14}/> },
    { id:"buy-data",    label:"Buy data",            icon:<Wifi size={14}/> },
    { id:"buy-airtime", label:"Buy airtime",         icon:<Phone size={14}/> },
    { id:"buy-cable",   label:"Buy cable TV",        icon:<Tv size={14}/> },
    { id:"transactions",label:"Transaction history", icon:<Clock size={14}/> },
    { id:"pricing",     label:"Set your prices",     icon:<Settings size={14}/> },
    { id:"rotate",      label:"Rotate API key",      icon:<RefreshCw size={14}/> },
  ]},
  { section: "Reference", items: [
    { id:"errors",      label:"Error codes",         icon:<AlertCircle size={14}/> },
    { id:"faq",         label:"FAQ",                 icon:<HelpCircle size={14}/> },
  ]},
];

/* ══════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════ */
function DeveloperDocsContent() {
  const [active, setActive]   = useState("intro");
  const [mobOpen, setMobOpen] = useState(false);

  const scrollTo = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) { el.scrollIntoView({ behavior:"smooth", block:"start" }); setActive(id); setMobOpen(false); }
  }, []);

  useEffect(() => {
    const ids = NAV.flatMap(g => g.items.map(i => i.id));
    const handler = () => {
      for (const id of [...ids].reverse()) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 100) { setActive(id); break; }
      }
    };
    window.addEventListener("scroll", handler, { passive:true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const SidebarContent = () => (
    <>
      {NAV.map(g => (
        <div key={g.section} className="dw-sb-group">
          <p className="dw-sb-label">{g.section}</p>
          {g.items.map(item => (
            <button key={item.id} className={`dw-sb-btn ${active===item.id?"on":""}`} onClick={() => scrollTo(item.id)}>
              {item.icon} {item.label}
            </button>
          ))}
          <div className="dw-sb-divider"/>
        </div>
      ))}
    </>
  );

  return (
    <div className="dw">
      <style>{DS}</style>

      {/* SEO */}
      <Helmet>
        <title>PayStar Developer API Docs — Easy VTU API for Nigeria</title>
        <meta name="description" content="Simple, beginner-friendly guide to integrating the PayStar VTU API. Buy data, airtime and cable TV for Nigerian customers. Step-by-step code examples in JavaScript, Python and PHP." />
        <meta name="keywords" content="PayStar API, VTU API Nigeria, buy data API, airtime API Nigeria, reseller API docs, Nigeria fintech API, data bundle API integration" />
        <link rel="canonical" href="https://paystar.com.ng/developers" />
        <meta property="og:title"       content="PayStar Developer API — Nigeria VTU"/>
        <meta property="og:description" content="Easy-to-follow API docs with working code examples. Integrate VTU services in under 30 minutes."/>
        <meta property="og:url"         content="https://paystar.com.ng/developers"/>
        <meta property="og:type"        content="website"/>
        <meta name="twitter:card"       content="summary_large_image"/>
        <script type="application/ld+json">{JSON.stringify({
          "@context":"https://schema.org","@type":"TechArticle",
          "headline":"PayStar VTU API Documentation",
          "description":"Developer guide for the PayStar Reseller API — buy data, airtime and cable TV for Nigerian subscribers.",
          "url":"https://paystar.com.ng/developers",
          "author":{"@type":"Organization","name":"PayStar","url":"https://paystar.com.ng"},
          "publisher":{"@type":"Organization","name":"PayStar","url":"https://paystar.com.ng"},
        })}</script>
      </Helmet>

      {/* ── Navbar ── */}
      <header className="dw-nav">
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <button className="dw-ham" onClick={() => setMobOpen(true)}><Menu size={20}/></button>
          <Link to="/" className="dw-logo" style={{textDecoration:"none"}}>
            <div className="dw-logo-mark">P</div>
            Pay<span>Star</span>
            <span style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--text3)",marginLeft:6}}>/ docs</span>
          </Link>
        </div>
        <div className="dw-nav-right">
          <button className="dw-nav-btn" onClick={() => scrollTo("quickstart")}>Quick Start</button>
          <button className="dw-nav-btn" onClick={() => scrollTo("errors")}>Errors</button>
          <Link to="/reseller/dashboard"><button className="dw-cta">Get API Access →</button></Link>
        </div>
      </header>

      {/* Mobile sidebar */}
      <div className={`dw-mob-overlay ${mobOpen?"open":""}`} onClick={() => setMobOpen(false)}/>
      <nav className={`dw-mob-sidebar ${mobOpen?"open":""}`}>
        <div style={{padding:"16px 20px 12px",display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:"1px solid var(--line)"}}>
          <span style={{fontWeight:700,fontSize:14}}>Navigation</span>
          <button onClick={() => setMobOpen(false)} style={{background:"none",border:"none",color:"var(--text2)",display:"flex"}}><X size={18}/></button>
        </div>
        <SidebarContent/>
      </nav>

      {/* ── Hero ── */}
      <div className="dw-hero">
        <div className="dw-badge"><div className="dw-dot"/> API v1 · Live</div>
        <h1 className="dw-h1">PayStar Reseller API<br/><span style={{color:"var(--orange)"}}>Documentation</span></h1>
        <p className="dw-lead">
          Everything you need to start selling data, airtime and cable TV to your customers.
          Works with JavaScript, Python, PHP — or any language that can make HTTP requests.
        </p>
        <div className="dw-quick">
          {[
            { icon:<Zap size={18}/>,       title:"5-minute setup",     desc:"Working code in your app within minutes." },
            { icon:<Shield size={18}/>,    title:"Secure by default",  desc:"HMAC signing keeps your account safe." },
            { icon:<ThumbsUp size={18}/>,  title:"Newbie friendly",    desc:"Plain English explanations throughout." },
          ].map(c => (
            <div key={c.title} className="dw-qcard">
              <div className="dw-qcard-icon">{c.icon}</div>
              <p className="dw-qcard-title">{c.title}</p>
              <p className="dw-qcard-desc">{c.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Layout ── */}
      <div className="dw-body">
        <nav className="dw-sidebar"><SidebarContent/></nav>

        <main className="dw-content">

          {/* ════════════════════════════════════════════════
              INTRO
          ════════════════════════════════════════════════ */}
          <div className="dw-section" id="intro">
            <h2 className="dw-h2">What is this API?</h2>
            <p className="dw-p">
              The PayStar Reseller API lets you build apps that buy <strong>data bundles</strong>, <strong>airtime</strong>, and <strong>cable TV subscriptions</strong> for Nigerian phone numbers — automatically, from your code.
            </p>
            <p className="dw-p">
              Think of it this way: you fund your PayStar wallet, then your app calls our API to buy services for your customers. PayStar handles everything with the network providers behind the scenes.
            </p>

            <h3 className="dw-h3">What can I build with it?</h3>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,margin:"12px 0"}}>
              {[
                "A VTU website where customers buy data online",
                "A WhatsApp bot that auto-tops up airtime",
                "Automated data subscription for employees",
                "A mobile app that resells data bundles",
                "A Telegram bot for instant VTU purchases",
                "A web dashboard for your sub-resellers",
              ].map(t => (
                <div key={t} style={{display:"flex",gap:10,padding:"12px 14px",background:"var(--bg3)",borderRadius:"var(--r)",border:"1px solid var(--line)",fontSize:13,color:"var(--text2)"}}>
                  <CheckCircle2 size={15} color="var(--green)" style={{flexShrink:0,marginTop:2}}/> {t}
                </div>
              ))}
            </div>

            <h3 className="dw-h3">How does it work? (Simple version)</h3>
            <div style={{display:"flex",flexDirection:"column",gap:12,margin:"12px 0"}}>
              {[
                { n:"1", t:"You fund your wallet", d:"Add money to your PayStar reseller wallet using your dashboard." },
                { n:"2", t:"Your code calls the API", d:"Send a signed HTTP request with the service details (phone number, plan, etc.)" },
                { n:"3", t:"We process it", d:"PayStar charges your wallet and sends the data/airtime to your customer instantly." },
                { n:"4", t:"You get a response", d:"Your code receives SUCCESS, PENDING, or FAILED so you know what to tell your customer." },
              ].map(s => (
                <div key={s.n} className="dw-step">
                  <div className="dw-step-num">{s.n}</div>
                  <div className="dw-step-body">
                    <p className="dw-step-title">{s.t}</p>
                    <p style={{fontSize:14,color:"var(--text2)"}}>{s.d}</p>
                  </div>
                </div>
              ))}
            </div>

            <Box type="info">
              <strong>Base URL:</strong> All API calls start with{" "}
              <code className="ic">https://paystar.com.ng/api</code>.
              For example, to check your balance you call{" "}
              <code className="ic">https://paystar.com.ng/api/reseller/v1/balance</code>.
            </Box>
          </div>

          {/* ════════════════════════════════════════════════
              GET KEYS
          ════════════════════════════════════════════════ */}
          <div className="dw-section" id="get-keys">
            <h2 className="dw-h2">Get your API keys</h2>
            <p className="dw-p">
              Unlike most APIs, you <strong>cannot self-register</strong> for API keys on this platform. This is intentional — it protects the network and ensures quality. Here's how to get access:
            </p>
            <div style={{display:"flex",flexDirection:"column",gap:12,margin:"16px 0"}}>
              {[
                { n:"1", t:"Contact PayStar",         d:'Email support@paystar.com.ng or WhatsApp us. Tell us about your business and what you want to build.' },
                { n:"2", t:"Get provisioned",         d:"A PayStar admin creates your reseller account and generates your API key + secret." },
                { n:"3", t:"Save your credentials",  d:"You receive an API Key (starts with psk_) and an API Secret (starts with pss_). Save them somewhere safe — the secret is shown ONCE." },
                { n:"4", t:"Start building",          d:"Your account is active immediately. Use your key+secret in the code examples below." },
              ].map(s => (
                <div key={s.n} className="dw-step">
                  <div className="dw-step-num">{s.n}</div>
                  <div className="dw-step-body">
                    <p className="dw-step-title">{s.t}</p>
                    <p style={{fontSize:14,color:"var(--text2)"}}>{s.d}</p>
                  </div>
                </div>
              ))}
            </div>

            <Box type="danger">
              <strong>Never share your API Secret.</strong> Anyone who has both your API key AND secret can make purchases from your wallet. Keep the secret in an environment variable (<code className="ic">.env</code> file), never in your source code.
            </Box>

            <h3 className="dw-h3">What your credentials look like</h3>
            <Code lang="text" label="example credentials" code={`API Key:    psk_a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6
API Secret: pss_x9y8z7w6v5u4x9y8z7w6v5u4x9y8z7w6v5u4x9y8z7w6v5u4x9y8z7w6v5u4x9y8z7`}/>
            <p className="dw-p" style={{fontSize:13,marginTop:8}}>Store them in environment variables like this:</p>
            <Code lang="bash" label=".env file" code={`PAYSTAR_API_KEY=psk_a1b2c3...
PAYSTAR_API_SECRET=pss_x9y8z7...`}/>
          </div>

          {/* ════════════════════════════════════════════════
              QUICKSTART
          ════════════════════════════════════════════════ */}
          <div className="dw-section" id="quickstart">
            <h2 className="dw-h2">Make your first API call</h2>
            <p className="dw-p">
              Let's buy 1GB of MTN data for a customer. This is a complete, working example — just add your API key and secret.
            </p>

            <Box type="tip">
              <strong>Before you start:</strong> Make sure your PayStar wallet has enough balance. Log in to your <a href="/reseller/dashboard">reseller dashboard</a> and fund your wallet first.
            </Box>

            <h3 className="dw-h3">Complete working example</h3>
            <Code lang="javascript" label="Node.js" code={C.fullExample}/>

            <h3 className="dw-h3">Run it</h3>
            <Code lang="bash" label="terminal" code={`# Save as index.js, then run:
node index.js

# Expected output:
# ✅ Data sent! Reference: RS-DAT-1746123456-A1B2C`}/>

            <Box type="info">
              That's it! Every other endpoint follows the same pattern: sign the request, send it, check the status. The only things that change are the URL and the body.
            </Box>
          </div>

          {/* ════════════════════════════════════════════════
              HOW SIGNING WORKS
          ════════════════════════════════════════════════ */}
          <div className="dw-section" id="signing">
            <h2 className="dw-h2">How signing works</h2>
            <p className="dw-p">
              Every request must be "signed" so that PayStar knows it's really coming from you. Think of it like a wax seal on a letter — it proves you sent it and that nobody changed it on the way.
            </p>

            <h3 className="dw-h3">Why do I need to sign requests?</h3>
            <p className="dw-p">
              Without signing, anyone who got hold of your API key could make requests pretending to be you. With signing, they'd also need your <strong>secret</strong> — which they don't have.
            </p>

            <h3 className="dw-h3">What gets added to each request?</h3>
            <p className="dw-p">You add 3 extra headers to every HTTP request:</p>
            <table className="dw-table">
              <thead><tr><th>Header</th><th>Example value</th><th>What it is</th></tr></thead>
              <tbody>
                {[
                  { h:"x-api-key",           v:"psk_a1b2c3...",  d:"Your API key. Identifies who you are." },
                  { h:"x-timestamp",         v:"1746000000",     d:"Current time in seconds (not milliseconds). Must be within 5 minutes of now." },
                  { h:"x-paystar-signature", v:"a1b2c3d4e5...",  d:"A 64-character code proving the request is genuine. Computed from your secret." },
                ].map(r => (
                  <tr key={r.h}>
                    <td><code className="ic">{r.h}</code></td>
                    <td style={{fontFamily:"var(--mono)",fontSize:12,color:"var(--blue)"}}>{r.v}</td>
                    <td style={{fontSize:13.5,color:"var(--text2)"}}>{r.d}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h3 className="dw-h3">How the signature is calculated (plain English)</h3>
            <div style={{background:"var(--bg3)",border:"1px solid var(--line2)",borderRadius:"var(--r2)",padding:"20px",margin:"14px 0",fontFamily:"var(--mono)",fontSize:13,lineHeight:2.2}}>
              <div style={{color:"var(--text3)"}}>{"// Step 1: Turn the request body into a single hash string"}</div>
              <div><span style={{color:"#C084FC"}}>bodyHash</span>{" = "}<span style={{color:"var(--green)"}}>SHA256</span>(<span style={{color:"var(--orange)"}}>JSON.stringify(requestBody)</span>)</div>
              <div style={{marginTop:6,color:"var(--text3)"}}>{"// Step 2: Combine key + timestamp + body hash into one string"}</div>
              <div><span style={{color:"#C084FC"}}>payload</span>{" = "}<span style={{color:"var(--orange)"}}>apiKey</span>{" + \":\" + "}<span style={{color:"var(--blue)"}}>timestamp</span>{" + \":\" + "}<span style={{color:"#C084FC"}}>bodyHash</span></div>
              <div style={{marginTop:6,color:"var(--text3)"}}>{"// Step 3: Sign the payload using your secret (hashed for security)"}</div>
              <div><span style={{color:"#C084FC"}}>secretHash</span>{" = "}<span style={{color:"var(--green)"}}>SHA256</span>(<span style={{color:"var(--orange)"}}>apiSecret</span>)</div>
              <div><span style={{color:"#C084FC"}}>signature</span>{" = "}<span style={{color:"var(--green)"}}>HMAC-SHA256</span>({" "}<span style={{color:"#C084FC"}}>secretHash</span>{", "}<span style={{color:"#C084FC"}}>payload</span>{" })"}</div>
            </div>

            <Box type="tip">
              <strong>Don't worry about understanding all of this.</strong> Just copy the <code className="ic">signRequest</code> function from the next section and call it. You never need to think about the steps above again.
            </Box>
          </div>

          {/* ════════════════════════════════════════════════
              SIGNING CODE
          ════════════════════════════════════════════════ */}
          <div className="dw-section" id="sign-code">
            <h2 className="dw-h2">Signing code</h2>
            <p className="dw-p">
              Copy the function for your language. Paste it into your project. That's the hard part done — every other code example in this page uses it.
            </p>
            <LangCode tabs={[
              { lang:"JavaScript (Node.js)", code: C.signJS  },
              { lang:"Python",               code: C.signPy  },
              { lang:"PHP",                  code: C.signPHP },
            ]}/>
            <Box type="warn">
              <strong>Common mistakes:</strong><br/>
              • Using <code className="ic">Date.now()</code> directly — that's <em>milliseconds</em>. You need <code className="ic">Math.floor(Date.now() / 1000)</code> for seconds.<br/>
              • Sending the body as a string but signing an object (or vice versa). Always sign whatever you're actually sending.<br/>
              • Forgetting <code className="ic">Content-Type: application/json</code> header.
            </Box>
          </div>

          {/* ════════════════════════════════════════════════
              BALANCE
          ════════════════════════════════════════════════ */}
          <div className="dw-section" id="balance">
            <h2 className="dw-h2">Check your balance</h2>
            <p className="dw-p">
              Check how much money is in your PayStar wallet before making purchases. This is a GET request — no body needed.
            </p>
            <Ep method="GET" path="/reseller/v1/balance"/>
            <Code lang="javascript" code={C.balanceCode}/>
            <h3 className="dw-h3">Response</h3>
            <Code lang="json" code={C.balanceResp}/>
          </div>

          {/* ════════════════════════════════════════════════
              PLANS
          ════════════════════════════════════════════════ */}
          <div className="dw-section" id="plans">
            <h2 className="dw-h2">Get available plans</h2>
            <p className="dw-p">
              Get the list of data or cable plans you can sell. The prices shown are <strong>your reseller price</strong> — what you charge your customers (including any markup you've set).
            </p>
            <Ep method="GET" path="/reseller/v1/plans?type=data&network=MTN"/>
            <Params rows={[
              { name:"type",    type:"string", req:true,  desc:"data or cable — which type of plans do you want?" },
              { name:"network", type:"string", req:false, desc:"For data plans only. Filter by: MTN, Airtel, Glo, 9mobile." },
            ]}/>
            <Code lang="javascript" code={C.plansCode}/>
            <h3 className="dw-h3">Response</h3>
            <Code lang="json" code={C.plansResp}/>
            <Box type="info">
              Save the <code className="ic">serviceID</code> from each plan — you'll use it when buying data. For example, <code className="ic">MTN-1GB-30</code>.
            </Box>
          </div>

          {/* ════════════════════════════════════════════════
              BUY DATA
          ════════════════════════════════════════════════ */}
          <div className="dw-section" id="buy-data">
            <h2 className="dw-h2">Buy data</h2>
            <p className="dw-p">
              Purchase a data bundle for a customer. Your wallet is charged instantly. If the purchase fails for any reason, your wallet is <strong>automatically refunded</strong>.
            </p>
            <Ep method="POST" path="/reseller/v1/data"/>
            <Params rows={[
              { name:"serviceId",       type:"string", req:true,  desc:"The plan ID from GET /plans. e.g. MTN-1GB-30" },
              { name:"phoneNumber",     type:"string", req:true,  desc:"Your customer's Nigerian phone number. e.g. 08012345678" },
              { name:"idempotencyKey",  type:"string", req:true,  desc:"A unique string you generate per purchase. See the note below." },
            ]}/>
            <Code lang="javascript" code={C.buyDataCode}/>

            <h3 className="dw-h3">Possible responses</h3>
            <RespTabs tabs={[
              { label:"✅ Success (200)",    code: C.buyDataResp },
              { label:"⏳ Pending (202)",    code: C.buyDataPending },
              { label:"❌ Failed (400)",     code: C.buyDataFailed },
            ]}/>

            <Box type="warn">
              <strong>About idempotencyKey — this is important!</strong><br/>
              Generate a new unique key for each purchase (e.g. using <code className="ic">crypto.randomUUID()</code>).<br/>
              If your internet cuts out and you're not sure if the request went through — <strong>retry with the same key</strong>. If the first request already succeeded, you'll get that result back without being charged twice.<br/>
              Never reuse a key for a different purchase.
            </Box>
          </div>

          {/* ════════════════════════════════════════════════
              BUY AIRTIME
          ════════════════════════════════════════════════ */}
          <div className="dw-section" id="buy-airtime">
            <h2 className="dw-h2">Buy airtime</h2>
            <p className="dw-p">
              Top up airtime on any Nigerian network. Minimum ₦50, maximum ₦50,000 per transaction.
            </p>
            <Ep method="POST" path="/reseller/v1/airtime"/>
            <Params rows={[
              { name:"network",        type:"string", req:true,  desc:'Network name in lowercase. One of: "mtn", "airtel", "glo", "9mobile"' },
              { name:"phoneNumber",    type:"string", req:true,  desc:"Customer's Nigerian phone number" },
              { name:"amount",         type:"number", req:true,  desc:"Amount in Naira. Minimum 50, maximum 50000" },
              { name:"idempotencyKey", type:"string", req:true,  desc:"Unique string per purchase — prevents double charge on retry" },
            ]}/>
            <Code lang="javascript" code={C.buyAirtimeCode}/>
          </div>

          {/* ════════════════════════════════════════════════
              BUY CABLE
          ════════════════════════════════════════════════ */}
          <div className="dw-section" id="buy-cable">
            <h2 className="dw-h2">Buy cable TV subscription</h2>
            <p className="dw-p">
              Subscribe or renew a DSTV, GOtv, or Startimes package. First get the available plans, then use the <code className="ic">serviceID</code> to subscribe.
            </p>
            <Ep method="POST" path="/reseller/v1/cable"/>
            <Params rows={[
              { name:"serviceID",      type:"string", req:true,  desc:'Plan ID from GET /plans?type=cable. e.g. "DSTV-COMPACT"' },
              { name:"cardNumber",     type:"string", req:true,  desc:"Customer's IUC or smart card number. Numbers only, 10-20 digits." },
              { name:"idempotencyKey", type:"string", req:true,  desc:"Unique string per purchase" },
            ]}/>
            <Code lang="javascript" code={C.buyCableCode}/>
          </div>

          {/* ════════════════════════════════════════════════
              TRANSACTIONS
          ════════════════════════════════════════════════ */}
          <div className="dw-section" id="transactions">
            <h2 className="dw-h2">Transaction history</h2>
            <p className="dw-p">
              Get a list of all purchases made through your reseller account. You only see your own transactions — never another reseller's.
            </p>
            <Ep method="GET" path="/reseller/v1/transactions"/>
            <Params rows={[
              { name:"page",        type:"number", req:false, desc:"Page number. Default: 1" },
              { name:"limit",       type:"number", req:false, desc:"How many per page. Default: 20, maximum: 100" },
              { name:"status",      type:"string", req:false, desc:'Filter by result. One of: "success", "failed", "pending"' },
              { name:"serviceType", type:"string", req:false, desc:'Filter by type. One of: "data", "airtime", "cable", "electricity"' },
            ]}/>
            <Code lang="javascript" code={C.txCode}/>
            <h3 className="dw-h3">Response</h3>
            <Code lang="json" code={C.txResp}/>
          </div>

          {/* ════════════════════════════════════════════════
              PRICING
          ════════════════════════════════════════════════ */}
          <div className="dw-section" id="pricing">
            <h2 className="dw-h2">Set your prices</h2>
            <p className="dw-p">
              You can add a markup on top of the base cost for each service. Your customers pay the marked-up price, you keep the difference as profit.
            </p>
            <p className="dw-p">
              <strong>Formula:</strong> Customer price = Base cost + Flat markup + (Base cost × Percent markup / 100)
            </p>
            <p className="dw-p" style={{fontSize:13,color:"var(--text3)"}}>
              Example: Base cost ₦230, flat markup ₦20 → customer pays ₦250, you profit ₦20.
            </p>
            <Ep method="PUT" path="/reseller/v1/pricing"/>
            <Code lang="javascript" code={C.pricingCode}/>
            <Box type="tip">
              You can also set pricing from your <a href="/reseller/dashboard">dashboard</a> without writing any code — just use the Pricing page in your portal.
            </Box>
          </div>

          {/* ════════════════════════════════════════════════
              ROTATE KEY
          ════════════════════════════════════════════════ */}
          <div className="dw-section" id="rotate">
            <h2 className="dw-h2">Rotate your API key</h2>
            <p className="dw-p">
              If you think your API key or secret has been exposed (e.g. accidentally pushed to GitHub), rotate it immediately. You get a brand new key+secret, and the old one stops working after 10 minutes.
            </p>
            <Ep method="POST" path="/reseller/auth/rotate-key"/>
            <Code lang="javascript" code={C.rotateCode}/>
            <Box type="danger">
              The new secret is shown <strong>only once</strong> in the response. Copy and save it immediately before closing the page or making another request. If you lose it, you'll need to contact PayStar support to reissue your credentials.
            </Box>
          </div>

          {/* ════════════════════════════════════════════════
              ERRORS
          ════════════════════════════════════════════════ */}
          <div className="dw-section" id="errors">
            <h2 className="dw-h2">Error codes</h2>
            <p className="dw-p">
              When something goes wrong, you get an HTTP status code plus a <code className="ic">message</code> field explaining what happened. Here's what each code means and how to fix it:
            </p>
            <div className="dw-errs">
              {[
                { code:"400", color:"var(--yellow)", title:"Bad Request",           desc:"Something in your request is missing or wrong. Read the message field — it will tell you exactly which field has a problem." },
                { code:"401", color:"var(--red)",    title:"Unauthorised",          desc:"Your API key is wrong, your timestamp is more than 5 minutes old, or your signature is wrong. Double-check your signing function and make sure your system clock is correct." },
                { code:"402", color:"var(--orange)", title:"Not Enough Balance",    desc:'Your wallet doesn\'t have enough money. Fund it from your dashboard, then retry.' },
                { code:"403", color:"var(--red)",    title:"Account Blocked",       desc:"Your account has been suspended. Check the message for the reason, then contact support@paystar.com.ng." },
                { code:"404", color:"var(--text3)",  title:"Not Found",             desc:"The plan serviceID you used doesn't exist. Fetch the latest plans with GET /plans and use a serviceID from that list." },
                { code:"429", color:"var(--orange)", title:"Too Many Requests",     desc:"You're sending requests too fast. Wait for the seconds shown in the Retry-After header before sending more." },
                { code:"500", color:"var(--red)",    title:"Server Error",          desc:"Something went wrong on our end. Your wallet was NOT charged. It's safe to retry with the same idempotencyKey. If it keeps happening, contact us." },
              ].map(e => (
                <div key={e.code} className="dw-err-row">
                  <div className="dw-err-code" style={{color:e.color}}>{e.code}</div>
                  <div className="dw-err-body">
                    <p>{e.title}</p>
                    <p>{e.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <h3 className="dw-h3">What an error response looks like</h3>
            <Code lang="json" code={`{
  "success": false,
  "message": "Insufficient wallet balance",   // always read this
  "code":    "INSUFFICIENT_BALANCE",           // machine-readable code
  "required":   5000.00,                       // how much you need
  "available":  1200.00                        // how much you have
}`}/>
          </div>

          {/* ════════════════════════════════════════════════
              FAQ
          ════════════════════════════════════════════════ */}
          <div className="dw-section" id="faq">
            <h2 className="dw-h2">Frequently Asked Questions</h2>

            <FAQ q="My request failed halfway. Was my customer charged?">
              No. If the transaction fails at any point — even after your wallet was debited — the money is <strong>automatically refunded</strong> to your wallet within seconds. Your customer was not charged.
            </FAQ>

            <FAQ q="What does 'PENDING' mean? Should I try again?">
              PENDING means the provider received your request but hasn't sent the confirmation yet. <strong>Do not retry</strong> — this usually resolves to SUCCESS within 30–60 seconds. Check the transaction history with the reference number to see the final status.
            </FAQ>

            <FAQ q="I'm not sure if my request went through. Can I try again?">
              Yes — just retry with the exact same <code className="ic">idempotencyKey</code> you used the first time. If the first request already succeeded, you'll get that original result back without being charged again. If it failed, the retry will attempt a fresh purchase.
            </FAQ>

            <FAQ q="My signature is being rejected with 401. What's wrong?">
              The most common causes are: (1) Your system clock is wrong — the timestamp must be within 5 minutes of our server time. (2) You're signing the wrong thing — make sure you're signing the exact body object you're sending. (3) You're using milliseconds instead of seconds for the timestamp.
            </FAQ>

            <FAQ q="Can I use this API from a browser / frontend app?">
              No. Never put your API key or secret in frontend code — anyone can see it in the browser. Always make API calls from your <strong>backend server</strong>, where credentials are hidden.
            </FAQ>

            <FAQ q="How do I check my wallet balance before a purchase?">
              Call <code className="ic">GET /reseller/v1/balance</code> to get your current balance. Or check the <code className="ic">available</code> field in a 402 error response.
            </FAQ>

            <FAQ q="What networks are supported for airtime?">
              MTN, Airtel, Glo, and 9mobile. Use lowercase in the <code className="ic">network</code> field: <code className="ic">mtn</code>, <code className="ic">airtel</code>, <code className="ic">glo</code>, <code className="ic">9mobile</code>.
            </FAQ>

            <FAQ q="How do I set prices for my customers?">
              Use the <code className="ic">PUT /reseller/v1/pricing</code> endpoint (or the Pricing page in your dashboard) to add a markup per service type. Your customers will see the marked-up price in <code className="ic">GET /plans</code>.
            </FAQ>
          </div>

          {/* ════════════════════════════════════════════════
              FOOTER CTA
          ════════════════════════════════════════════════ */}
          <div style={{borderTop:"1px solid var(--line)",paddingTop:40,marginTop:16}}>
            <p style={{fontFamily:"var(--head)",fontSize:22,fontWeight:800,color:"var(--text)",marginBottom:8}}>Ready to start building?</p>
            <p style={{fontSize:15,color:"var(--text2)",marginBottom:24,lineHeight:1.7}}>
              Contact us to get your API credentials, then follow the Quick Start guide above.
            </p>
            <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
              <Link to="/reseller/dashboard"><button className="dw-cta" style={{padding:"11px 22px",fontSize:15}}>Open Your Dashboard →</button></Link>
              <a href="mailto:support@paystar.com.ng"><button style={{padding:"11px 22px",fontSize:15,fontFamily:"var(--head)",fontWeight:600,background:"var(--bg3)",color:"var(--text)",border:"1px solid var(--line2)",borderRadius:"var(--r)",cursor:"pointer"}}>📧 Email Support</button></a>
            </div>
            <p style={{fontSize:13,color:"var(--text3)",marginTop:28}}>
              © {new Date().getFullYear()} PayStar Technologies Ltd · <a href="/reseller" style={{color:"var(--text3)"}}>Reseller Programme</a> · <a href="/" style={{color:"var(--text3)"}}>Home</a>
            </p>
          </div>

        </main>
      </div>
    </div>
  );
}

// ── Default Export Wrapper with Guard ──────────────────────
export default function DeveloperDocs() {
  return (
    <DocErrorBoundary>
      <DeveloperDocsContent />
    </DocErrorBoundary>
  );
}
