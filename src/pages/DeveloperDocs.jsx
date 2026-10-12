// ═══════════════════════════════════════════════════════════
// DataSmart — Developer Documentation v2
// Clean, accurate, newbie-friendly. Every detail matches the backend.
// Key fix: serviceId is an OPAQUE CODE from GET /plans — never hardcoded.
// ═══════════════════════════════════════════════════════════
import React, { useState, useEffect, useCallback, useRef, Component } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import {
  Copy, CheckCheck, ChevronRight, Zap, Shield, AlertCircle,
  CheckCircle2, Clock, Key, Wifi, Phone, Tv,
  Wallet, BarChart3, Settings, RefreshCw, HelpCircle,
  BookOpen, Terminal, Star, ChevronDown, Menu, X,
  Info, AlertTriangle, ThumbsUp, Globe, Bell, ArrowRight,
  Layers, Code2, PlayCircle, Hash, Database, Lock
} from "lucide-react";

/* ── Error Boundary ─────────────────────────────────────── */
class DocErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(e, i) { console.error("Docs Error:", e, i); }
  render() {
    if (this.state.hasError) return (
      <div style={{ padding: 40, textAlign: "center", background: "#080C18", color: "#fff", height: "100vh" }}>
        <h2>Something went wrong loading the docs.</h2>
        <button onClick={() => window.location.reload()}
          style={{ marginTop: 20, padding: "10px 22px", background: "#FF6B35", border: "none", color: "#fff", borderRadius: 8, cursor: "pointer", fontWeight: 700 }}>
          Reload
        </button>
      </div>
    );
    return this.props.children;
  }
}

/* ══════════════════════════════════════════════════════════
   STYLES
══════════════════════════════════════════════════════════ */
const DS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap');

:root {
  --bg:      #080C18;
  --bg2:     #0C1120;
  --bg3:     #10172A;
  --bg4:     #141E30;
  --card:    #111827;
  --line:    rgba(255,255,255,0.06);
  --line2:   rgba(255,255,255,0.10);
  --orange:  #FF6B35;
  --orange2: #FF8C5A;
  --odim:    rgba(255,107,53,0.10);
  --oborder: rgba(255,107,53,0.22);
  --green:   #22C55E;
  --gdim:    rgba(34,197,94,0.08);
  --gborder: rgba(34,197,94,0.20);
  --blue:    #60A5FA;
  --bdim:    rgba(96,165,250,0.08);
  --bborder: rgba(96,165,250,0.20);
  --yellow:  #FBBF24;
  --ydim:    rgba(251,191,36,0.08);
  --yborder: rgba(251,191,36,0.20);
  --red:     #F87171;
  --rdim:    rgba(248,113,113,0.08);
  --rborder: rgba(248,113,113,0.20);
  --purple:  #A78BFA;
  --pdim:    rgba(167,139,250,0.08);
  --text:    #E2E8F0;
  --text2:   #94A3B8;
  --text3:   #4B5563;
  --text4:   #374151;
  --head:    'Inter', sans-serif;
  --mono:    'JetBrains Mono', monospace;
  --r:       6px;
  --r2:      12px;
  --r3:      16px;
}

.dw * { box-sizing: border-box; margin: 0; padding: 0; }
.dw a { color: var(--orange); text-decoration: none; }
.dw a:hover { text-decoration: underline; }
.dw button { font-family: var(--head); cursor: pointer; }
.dw { background: var(--bg); color: var(--text); font-family: var(--head); font-size: 15px; line-height: 1.7; min-height: 100vh; }

/* ── NAV ── */
.dw-nav {
  position: sticky; top: 0; z-index: 100;
  background: rgba(8,12,24,0.95); backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--line);
  padding: 0 24px; height: 58px;
  display: flex; align-items: center; justify-content: space-between;
}
.dw-logo { display: flex; align-items: center; gap: 10px; font-size: 16px; font-weight: 800; color: var(--text); text-decoration: none !important; }
.dw-logo-mark { width: 28px; height: 28px; background: linear-gradient(135deg, #FF6B35, #FF2E7E); border-radius: 7px; display: flex; align-items: center; justify-content: center; font-size: 14px; color: #fff; font-weight: 900; }
.dw-logo span { color: var(--orange); }
.dw-logo-tag { font-family: var(--mono); font-size: 10px; color: var(--text3); margin-left: 4px; }
.dw-nav-links { display: flex; align-items: center; gap: 4px; }
.dw-nav-btn { padding: 6px 12px; border-radius: var(--r); font-size: 13px; font-weight: 500; color: var(--text2); background: transparent; border: none; transition: all .15s; }
.dw-nav-btn:hover { color: var(--text); background: rgba(255,255,255,.05); }
.dw-nav-cta { padding: 7px 16px; background: var(--orange); color: #fff; border-radius: var(--r); font-size: 13px; font-weight: 700; border: none; transition: all .15s; }
.dw-nav-cta:hover { background: var(--orange2); }
.dw-ham { display: none; background: none; border: none; color: var(--text2); padding: 4px; }
@media(max-width:880px) { .dw-ham { display: flex; } .dw-nav-links { display: none; } }

/* ── HERO ── */
.dw-hero {
  padding: 56px 52px 48px;
  border-bottom: 1px solid var(--line);
  background: linear-gradient(180deg, rgba(255,107,53,.04) 0%, transparent 100%);
}
.dw-hero-badge {
  display: inline-flex; align-items: center; gap: 7px;
  padding: 4px 12px; border-radius: 20px;
  background: var(--gdim); border: 1px solid var(--gborder);
  font-size: 11.5px; font-weight: 600; color: var(--green);
  margin-bottom: 20px; letter-spacing: 0.3px;
}
.dw-hero-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--green); animation: pulse-dot 2s ease-in-out infinite; }
@keyframes pulse-dot { 0%,100% { opacity:1; } 50% { opacity:.4; } }
.dw-h1 { font-size: 40px; font-weight: 900; color: var(--text); letter-spacing: -1px; line-height: 1.15; margin-bottom: 16px; }
.dw-lead { font-size: 16px; color: var(--text2); line-height: 1.8; max-width: 600px; margin-bottom: 32px; }
.dw-hero-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; max-width: 680px; }
.dw-hero-card { padding: 16px 18px; background: var(--bg3); border: 1px solid var(--line2); border-radius: var(--r2); }
.dw-hero-card-icon { color: var(--orange); margin-bottom: 8px; }
.dw-hero-card-title { font-size: 13px; font-weight: 700; color: var(--text); margin-bottom: 3px; }
.dw-hero-card-desc { font-size: 12px; color: var(--text2); line-height: 1.5; }
@media(max-width:640px) { .dw-hero { padding: 32px 20px 28px; } .dw-h1 { font-size: 28px; } .dw-hero-cards { grid-template-columns: 1fr; } }

/* ── LAYOUT ── */
.dw-body { display: flex; min-height: calc(100vh - 58px); }

/* ── SIDEBAR ── */
.dw-sidebar {
  width: 240px; flex-shrink: 0;
  background: var(--bg2); border-right: 1px solid var(--line);
  padding: 20px 0 60px;
  position: sticky; top: 58px;
  height: calc(100vh - 58px); overflow-y: auto;
}
.dw-sidebar::-webkit-scrollbar { width: 3px; }
.dw-sidebar::-webkit-scrollbar-thumb { background: var(--line2); border-radius: 2px; }
.dw-sb-group { margin-bottom: 4px; }
.dw-sb-label { font-size: 10px; font-weight: 700; color: var(--text3); letter-spacing: 1.2px; text-transform: uppercase; padding: 16px 18px 6px; }
.dw-sb-btn {
  display: flex; align-items: center; gap: 9px;
  width: 100%; padding: 8px 18px;
  background: none; border: none; border-left: 2px solid transparent;
  font-size: 13px; font-weight: 500; color: var(--text2);
  text-align: left; transition: all .12s;
}
.dw-sb-btn:hover { color: var(--text); background: rgba(255,255,255,.03); }
.dw-sb-btn.on { color: var(--orange); border-left-color: var(--orange); background: var(--odim); font-weight: 600; }
.dw-sb-divider { height: 1px; background: var(--line); margin: 8px 0; }
@media(max-width:880px) { .dw-sidebar { display: none; } }

/* ── MOBILE SIDEBAR ── */
.dw-mob-sidebar {
  position: fixed; inset: 0 auto 0 0; width: 252px; z-index: 400;
  background: var(--bg2); border-right: 1px solid var(--line2);
  padding: 0 0 40px; transform: translateX(-100%);
  transition: transform .22s; overflow-y: auto;
}
.dw-mob-sidebar.open { transform: translateX(0); }
.dw-mob-overlay { display: none; position: fixed; inset: 0; background: rgba(0,0,0,.7); z-index: 399; }
.dw-mob-overlay.open { display: block; }
.dw-mob-header { display: flex; justify-content: space-between; align-items: center; padding: 16px 18px; border-bottom: 1px solid var(--line); margin-bottom: 8px; }

/* ── CONTENT ── */
.dw-content { flex: 1; padding: 48px 52px 80px; max-width: 820px; overflow-x: hidden; }
.dw-content::-webkit-scrollbar { width: 4px; }
@media(max-width:880px) { .dw-content { padding: 28px 20px 60px; } }

/* ── SECTION ── */
.dw-section { margin-bottom: 72px; scroll-margin-top: 78px; }

/* ── TYPOGRAPHY ── */
.dw-h2 { font-size: 24px; font-weight: 800; color: var(--text); letter-spacing: -0.4px; margin-bottom: 10px; }
.dw-h3 { font-size: 16px; font-weight: 700; color: var(--text); margin-bottom: 8px; margin-top: 28px; }
.dw-h4 { font-size: 14px; font-weight: 700; color: var(--text); margin-bottom: 6px; margin-top: 20px; }
.dw-p { color: var(--text2); margin-bottom: 14px; line-height: 1.8; font-size: 14.5px; }
.ic { font-family: var(--mono); font-size: 12px; background: rgba(255,255,255,.07); border: 1px solid var(--line2); padding: 2px 6px; border-radius: 4px; color: var(--orange); }

/* ── ENDPOINT BADGE ── */
.dw-ep { display: flex; align-items: center; gap: 10px; padding: 12px 16px; background: var(--bg3); border: 1px solid var(--line2); border-radius: var(--r2); margin: 14px 0; font-family: var(--mono); font-size: 13px; }
.dw-ep-method { font-weight: 700; font-size: 11px; padding: 3px 8px; border-radius: 5px; }
.dw-ep-method.get  { background: var(--bdim); color: var(--blue); border: 1px solid var(--bborder); }
.dw-ep-method.post { background: var(--gdim); color: var(--green); border: 1px solid var(--gborder); }
.dw-ep-method.put  { background: var(--ydim); color: var(--yellow); border: 1px solid var(--yborder); }
.dw-ep-path { color: var(--text); flex: 1; }
.dw-ep-base { color: var(--text3); }

/* ── CODE BLOCK ── */
.dw-code-wrap { position: relative; margin: 12px 0; border-radius: var(--r2); overflow: hidden; border: 1px solid var(--line2); }
.dw-code-top { display: flex; align-items: center; justify-content: space-between; padding: 9px 14px; background: rgba(255,255,255,.025); border-bottom: 1px solid var(--line); }
.dw-code-lang { font-family: var(--mono); font-size: 10.5px; color: var(--text3); text-transform: uppercase; letter-spacing: 0.8px; }
.dw-copy-btn { display: flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 5px; background: rgba(255,255,255,.05); border: 1px solid var(--line2); font-family: var(--mono); font-size: 10.5px; color: var(--text2); transition: all .12s; }
.dw-copy-btn:hover { background: rgba(255,255,255,.09); color: var(--text); }
.dw-code-body { background: #060A14; padding: 18px 20px; font-family: var(--mono); font-size: 12.5px; line-height: 1.9; color: #C9D1D9; overflow-x: auto; white-space: pre; }
.dw-code-body::-webkit-scrollbar { height: 4px; }
.dw-code-body::-webkit-scrollbar-thumb { background: var(--line2); border-radius: 2px; }

/* ── LANG TABS ── */
.dw-tab-bar { display: flex; gap: 0; background: rgba(255,255,255,.02); border-bottom: 1px solid var(--line); padding: 0 16px; }
.dw-tab { padding: 8px 14px; font-family: var(--mono); font-size: 11px; font-weight: 600; background: transparent; border: none; color: var(--text3); cursor: pointer; border-bottom: 2px solid transparent; transition: all .12s; }
.dw-tab.on { color: var(--orange); border-bottom-color: var(--orange); }

/* ── PARAMS TABLE ── */
.dw-table { width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 13.5px; }
.dw-table th { text-align: left; padding: 9px 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: var(--text3); border-bottom: 1px solid var(--line2); }
.dw-table td { padding: 10px 12px; border-bottom: 1px solid var(--line); vertical-align: top; }
.dw-table tr:last-child td { border-bottom: none; }
.dw-table td:first-child { font-family: var(--mono); font-size: 12px; color: var(--orange); white-space: nowrap; }
.dw-table td:nth-child(2) { font-family: var(--mono); font-size: 11px; color: var(--blue); }
.dw-table td:nth-child(3) { font-size: 12px; color: var(--text3); font-weight: 700; }
.dw-table td:nth-child(4) { font-size: 13px; color: var(--text2); line-height: 1.6; }
.dw-req-yes { color: var(--orange) !important; }
.dw-req-no  { color: var(--text3) !important; }

/* ── CALLOUT BOXES ── */
.dw-box { display: flex; gap: 12px; padding: 14px 16px; border-radius: var(--r2); margin: 16px 0; font-size: 13.5px; line-height: 1.7; }
.dw-box-icon { flex-shrink: 0; margin-top: 1px; }
.dw-box.info   { background: var(--bdim); border: 1px solid var(--bborder); color: #93C5FD; }
.dw-box.tip    { background: var(--gdim); border: 1px solid var(--gborder); color: #86EFAC; }
.dw-box.warn   { background: var(--ydim); border: 1px solid var(--yborder); color: #FDE68A; }
.dw-box.danger { background: var(--rdim); border: 1px solid var(--rborder); color: #FCA5A5; }

/* ── STEPS ── */
.dw-step { display: flex; gap: 14px; padding: 14px 16px; background: var(--bg3); border: 1px solid var(--line); border-radius: var(--r2); }
.dw-step-num { width: 26px; height: 26px; border-radius: 50%; background: var(--odim); border: 1px solid var(--oborder); color: var(--orange); font-size: 12px; font-weight: 800; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.dw-step-title { font-size: 14px; font-weight: 700; color: var(--text); margin-bottom: 3px; }
.dw-steps { display: flex; flex-direction: column; gap: 8px; margin: 16px 0; }

/* ── RESPONSE TABS ── */
.dw-resp-wrap { border: 1px solid var(--line2); border-radius: var(--r2); overflow: hidden; margin: 14px 0; }
.dw-resp-tabs { display: flex; background: var(--bg3); border-bottom: 1px solid var(--line); }
.dw-resp-tab { padding: 8px 14px; font-size: 12px; font-weight: 600; background: none; border: none; color: var(--text3); cursor: pointer; transition: all .12s; border-bottom: 2px solid transparent; }
.dw-resp-tab.on { color: var(--text); border-bottom-color: var(--text3); }

/* ── ERROR TABLE ── */
.dw-err-row { display: flex; gap: 16px; padding: 14px 0; border-bottom: 1px solid var(--line); align-items: flex-start; }
.dw-err-row:last-child { border-bottom: none; }
.dw-err-code { font-family: var(--mono); font-size: 14px; font-weight: 700; min-width: 40px; margin-top: 1px; }
.dw-err-title { font-size: 14px; font-weight: 600; color: var(--text); margin-bottom: 3px; }
.dw-err-desc { font-size: 13px; color: var(--text2); line-height: 1.6; }

/* ── FAQ ── */
.dw-faq-item { border: 1px solid var(--line); border-radius: var(--r2); margin: 8px 0; overflow: hidden; }
.dw-faq-q { display: flex; justify-content: space-between; align-items: center; width: 100%; padding: 14px 16px; background: none; border: none; text-align: left; font-size: 14px; font-weight: 600; color: var(--text); cursor: pointer; transition: background .12s; gap: 12px; }
.dw-faq-q:hover { background: rgba(255,255,255,.025); }
.dw-faq-a { padding: 0 16px 14px; font-size: 13.5px; color: var(--text2); line-height: 1.8; }

/* ── SERVICE ID EXPLORER ── */
.dw-explorer { border: 1px solid var(--oborder); border-radius: var(--r3); overflow: hidden; margin: 16px 0; background: var(--bg3); }
.dw-explorer-header { padding: 16px 20px; background: var(--odim); border-bottom: 1px solid var(--oborder); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; }
.dw-explorer-title { font-size: 14px; font-weight: 700; color: var(--orange); display: flex; align-items: center; gap: 8px; }
.dw-explorer-subtitle { font-size: 12px; color: var(--text2); margin-top: 2px; }
.dw-explorer-controls { display: flex; gap: 8px; flex-wrap: wrap; }
.dw-explorer-select { padding: 6px 12px; background: var(--bg4); border: 1px solid var(--line2); border-radius: var(--r); font-size: 12.5px; color: var(--text); font-family: var(--head); cursor: pointer; }
.dw-explorer-btn { padding: 6px 14px; background: var(--orange); color: #fff; border: none; border-radius: var(--r); font-size: 12.5px; font-weight: 700; font-family: var(--head); cursor: pointer; transition: background .12s; display: flex; align-items: center; gap: 6px; }
.dw-explorer-btn:hover { background: var(--orange2); }
.dw-explorer-btn:disabled { background: var(--text4); cursor: not-allowed; }
.dw-explorer-body { padding: 16px 20px; }
.dw-explorer-note { font-size: 12.5px; color: var(--text2); margin-bottom: 12px; line-height: 1.6; }
.dw-explorer-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
.dw-explorer-table th { text-align: left; padding: 7px 10px; font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.7px; color: var(--text3); border-bottom: 1px solid var(--line2); }
.dw-explorer-table td { padding: 9px 10px; border-bottom: 1px solid var(--line); vertical-align: middle; }
.dw-explorer-table tr:last-child td { border-bottom: none; }
.dw-explorer-table tr:hover td { background: rgba(255,255,255,.02); }
.dw-sid { font-family: var(--mono); color: var(--orange); background: var(--odim); border: 1px solid var(--oborder); padding: 2px 7px; border-radius: 4px; font-size: 11.5px; cursor: pointer; transition: background .12s; }
.dw-sid:hover { background: rgba(255,107,53,.18); }
.dw-sid-copied { background: var(--gdim) !important; border-color: var(--gborder) !important; color: var(--green) !important; }
.dw-explorer-empty { text-align: center; padding: 24px; color: var(--text3); font-size: 13px; }
.dw-explorer-error { padding: 12px 16px; background: var(--rdim); border: 1px solid var(--rborder); border-radius: var(--r); font-size: 13px; color: var(--red); }
.dw-network-badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 700; }
.dw-network-MTN     { background: rgba(255,204,0,.12); color: #FACC15; }
.dw-network-AIRTEL  { background: rgba(239,68,68,.12); color: #F87171; }
.dw-network-GLO     { background: rgba(34,197,94,.12); color: #4ADE80; }
.dw-network-9MOBILE { background: rgba(96,165,250,.12); color: var(--blue); }
.dw-network-DSTV    { background: rgba(167,139,250,.12); color: var(--purple); }
.dw-network-GOTV    { background: rgba(251,191,36,.12); color: var(--yellow); }
.dw-network-STARTIMES { background: rgba(34,197,94,.12); color: #4ADE80; }
.dw-price-tag { font-family: var(--mono); font-size: 12px; color: var(--green); }
.dw-loading-dots::after { content: ''; animation: loading-dots 1.2s steps(4, end) infinite; }
@keyframes loading-dots { 0%{content:''} 25%{content:'.'} 50%{content:'..'} 75%{content:'...'} 100%{content:''} }
.dw-spinner { display: inline-block; width: 14px; height: 14px; border: 2px solid rgba(255,255,255,.2); border-top-color: #fff; border-radius: 50%; animation: spin .7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* ── WEBHOOK PAYLOAD ── */
.dw-webhook-flow { display: flex; flex-direction: column; gap: 0; margin: 16px 0; }
.dw-webhook-step { display: flex; gap: 14px; }
.dw-webhook-line { display: flex; flex-direction: column; align-items: center; }
.dw-webhook-dot { width: 10px; height: 10px; border-radius: 50%; background: var(--orange); border: 2px solid var(--bg3); flex-shrink: 0; margin-top: 5px; }
.dw-webhook-bar { width: 2px; flex: 1; background: var(--line2); margin: 2px 0; }
.dw-webhook-content { padding: 0 0 20px; flex: 1; }
.dw-webhook-label { font-size: 12px; font-weight: 700; color: var(--orange); margin-bottom: 3px; }
.dw-webhook-text { font-size: 13px; color: var(--text2); }

/* ── FOOTER ── */
.dw-footer { border-top: 1px solid var(--line); padding-top: 40px; margin-top: 8px; }
.dw-footer-title { font-size: 20px; font-weight: 800; color: var(--text); margin-bottom: 8px; }
.dw-footer-sub { font-size: 14px; color: var(--text2); margin-bottom: 24px; line-height: 1.7; }
.dw-footer-btns { display: flex; gap: 10px; flex-wrap: wrap; }
.dw-btn-primary { padding: 10px 22px; font-size: 14px; font-weight: 700; background: var(--orange); color: #fff; border: none; border-radius: var(--r); cursor: pointer; font-family: var(--head); transition: background .12s; }
.dw-btn-primary:hover { background: var(--orange2); }
.dw-btn-ghost { padding: 10px 22px; font-size: 14px; font-weight: 600; background: var(--bg3); color: var(--text); border: 1px solid var(--line2); border-radius: var(--r); cursor: pointer; font-family: var(--head); transition: all .12s; }
.dw-btn-ghost:hover { background: var(--bg4); }
.dw-footer-legal { font-size: 12px; color: var(--text3); margin-top: 28px; }
.dw-footer-legal a { color: var(--text3); }
.dw-footer-legal a:hover { color: var(--text2); text-decoration: none; }

/* ── DIVIDER ── */
.dw-divider { height: 1px; background: var(--line); margin: 32px 0; }

/* ── RESPONSIVE ── */
@media(max-width:640px) {
  .dw-ep { flex-direction: column; align-items: flex-start; gap: 6px; }
  .dw-table { font-size: 12px; }
  .dw-table th, .dw-table td { padding: 7px 8px; }
}
`;

/* ══════════════════════════════════════════════════════════
   SMALL UTILITY COMPONENTS
══════════════════════════════════════════════════════════ */
function CopyBtn({ text, label = "Copy" }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <button className="dw-copy-btn" onClick={copy}>
      {copied ? <CheckCheck size={11} /> : <Copy size={11} />}
      {copied ? "Copied!" : label}
    </button>
  );
}

function Code({ lang = "javascript", label, code }) {
  return (
    <div className="dw-code-wrap">
      <div className="dw-code-top">
        <span className="dw-code-lang">{label || lang}</span>
        <CopyBtn text={code} />
      </div>
      <pre className="dw-code-body">{code}</pre>
    </div>
  );
}

function LangCode({ tabs }) {
  const [active, setActive] = useState(0);
  return (
    <div className="dw-code-wrap">
      <div className="dw-tab-bar">
        {tabs.map((t, i) => (
          <button key={i} className={`dw-tab ${active === i ? "on" : ""}`} onClick={() => setActive(i)}>
            {t.lang}
          </button>
        ))}
      </div>
      <div className="dw-code-top" style={{ borderTop: 0, borderTopLeftRadius: 0, borderTopRightRadius: 0 }}>
        <span className="dw-code-lang">{tabs[active].lang}</span>
        <CopyBtn text={tabs[active].code} />
      </div>
      <pre className="dw-code-body">{tabs[active].code}</pre>
    </div>
  );
}

function RespTabs({ tabs }) {
  const [active, setActive] = useState(0);
  return (
    <div className="dw-resp-wrap">
      <div className="dw-resp-tabs">
        {tabs.map((t, i) => (
          <button key={i} className={`dw-resp-tab ${active === i ? "on" : ""}`} onClick={() => setActive(i)}>
            {t.label}
          </button>
        ))}
      </div>
      <pre className="dw-code-body" style={{ borderRadius: 0 }}>{tabs[active].code}</pre>
    </div>
  );
}

function Ep({ method, path }) {
  const m = method.toLowerCase();
  return (
    <div className="dw-ep">
      <span className={`dw-ep-method ${m}`}>{method}</span>
      <span className="dw-ep-path">
        <span className="dw-ep-base">https://datasmart.com.ng/api</span>
        {path}
      </span>
      <CopyBtn text={`https://datasmart.com.ng/api${path}`} label="Copy URL" />
    </div>
  );
}

function Params({ rows }) {
  return (
    <table className="dw-table">
      <thead>
        <tr>
          <th>Parameter</th>
          <th>Type</th>
          <th>Required</th>
          <th>Description</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(r => (
          <tr key={r.name}>
            <td>{r.name}</td>
            <td>{r.type}</td>
            <td className={r.req ? "dw-req-yes" : "dw-req-no"}>{r.req ? "Yes" : "No"}</td>
            <td>{r.desc}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Box({ type = "info", children }) {
  const icons = { info: <Info size={15} />, tip: <CheckCircle2 size={15} />, warn: <AlertTriangle size={15} />, danger: <AlertCircle size={15} /> };
  return (
    <div className={`dw-box ${type}`}>
      <span className="dw-box-icon">{icons[type]}</span>
      <div>{children}</div>
    </div>
  );
}

function FAQ({ q, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="dw-faq-item">
      <button className="dw-faq-q" onClick={() => setOpen(o => !o)}>
        <span>{q}</span>
        <ChevronDown size={15} style={{ flexShrink: 0, transition: "transform .2s", transform: open ? "rotate(180deg)" : "none" }} />
      </button>
      {open && <div className="dw-faq-a">{children}</div>}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   LIVE SERVICE ID EXPLORER
   Hits GET /api/reseller/v1/plans (public, no auth needed for
   docs display — adjust if your route is auth-gated)
══════════════════════════════════════════════════════════ */
function ServiceIdExplorer() {
  const [type, setType] = useState("data");
  const [network, setNetwork] = useState("");
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fetched, setFetched] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const BASE = typeof window !== "undefined"
    ? (import.meta?.env?.VITE_API_URL || "")
    : "";

  const fetchPlans = async () => {
    setLoading(true);
    setError(null);
    setPlans([]);
    try {
      const params = new URLSearchParams({ type });
      if (type === "data" && network) params.set("network", network);
      // Use the public plans endpoint (no auth). If your setup requires auth,
      // this falls back gracefully with a clear error message.
      const res = await fetch(`${BASE}/api/reseller/v1/plans?${params}`);
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setPlans(json.data || []);
        setFetched(true);
      } else {
        setError(json.message || `Error ${res.status}. Make sure you are logged in to the reseller dashboard, or this endpoint may require authentication.`);
      }
    } catch (e) {
      setError("Network error — make sure the DataSmart backend is running and accessible.");
    }
    setLoading(false);
  };

  const copyId = (id) => {
    navigator.clipboard.writeText(id).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const networkClass = (n) => {
    if (!n) return "";
    const key = String(n).toUpperCase().replace(/\s/g, "");
    return `dw-network-${key}`;
  };

  return (
    <div className="dw-explorer">
      <div className="dw-explorer-header">
        <div>
          <div className="dw-explorer-title"><Hash size={15} /> Live serviceId Explorer</div>
          <div className="dw-explorer-subtitle">Fetch real serviceId codes from your DataSmart account</div>
        </div>
        <div className="dw-explorer-controls">
          <select className="dw-explorer-select" value={type} onChange={e => { setType(e.target.value); setNetwork(""); setPlans([]); setFetched(false); }}>
            <option value="data">Data plans</option>
            <option value="cable">Cable TV plans</option>
          </select>
          {type === "data" && (
            <select className="dw-explorer-select" value={network} onChange={e => setNetwork(e.target.value)}>
              <option value="">All networks</option>
              <option value="MTN">MTN</option>
              <option value="Airtel">Airtel</option>
              <option value="Glo">Glo</option>
              <option value="9mobile">9mobile</option>
            </select>
          )}
          <button className="dw-explorer-btn" onClick={fetchPlans} disabled={loading}>
            {loading ? <span className="dw-spinner" /> : <PlayCircle size={13} />}
            {loading ? "Loading" : "Fetch Plans"}
          </button>
        </div>
      </div>
      <div className="dw-explorer-body">
        <p className="dw-explorer-note">
          Click any <strong>serviceId</strong> to copy it. Use the copied value directly in your <code className="ic">POST /v1/data</code> or <code className="ic">POST /v1/cable</code> request body.{" "}
          <strong>Never hardcode a serviceId</strong> — always fetch fresh from this endpoint because IDs change when plans are updated.
        </p>

        {error && <div className="dw-explorer-error">⚠️ {error}</div>}

        {!fetched && !loading && !error && (
          <div className="dw-explorer-empty">
            <Database size={24} style={{ color: "var(--text3)", marginBottom: 8 }} /><br />
            Click <strong>Fetch Plans</strong> to load live serviceIds from your account
          </div>
        )}

        {fetched && !error && plans.length === 0 && (
          <div className="dw-explorer-empty">No plans found for these filters.</div>
        )}

        {plans.length > 0 && (
          <div style={{ overflowX: "auto" }}>
            <table className="dw-explorer-table">
              <thead>
                <tr>
                  <th>serviceId (click to copy)</th>
                  {type === "data" && <th>Network</th>}
                  {type === "cable" && <th>Provider</th>}
                  <th>{type === "data" ? "Plan" : "Package"}</th>
                  {type === "data" && <th>Validity</th>}
                  <th>Your Price</th>
                </tr>
              </thead>
              <tbody>
                {plans.map((p, i) => (
                  <tr key={i}>
                    <td>
                      <span
                        className={`dw-sid ${copiedId === p.serviceID ? "dw-sid-copied" : ""}`}
                        onClick={() => copyId(p.serviceID)}
                        title="Click to copy">
                        {copiedId === p.serviceID ? "✓ Copied!" : p.serviceID}
                      </span>
                    </td>
                    {type === "data" && (
                      <td><span className={`dw-network-badge ${networkClass(p.network)}`}>{p.network}</span></td>
                    )}
                    {type === "cable" && (
                      <td><span className={`dw-network-badge ${networkClass(p.provider)}`}>{p.provider}</span></td>
                    )}
                    <td style={{ color: "var(--text)", fontSize: 12 }}>{type === "data" ? p.dataPlan : p.planName}</td>
                    {type === "data" && <td style={{ color: "var(--text3)", fontSize: 12 }}>{p.validity || "—"}</td>}
                    <td><span className="dw-price-tag">₦{Number(p.resellerPrice).toFixed(2)}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p style={{ fontSize: 11.5, color: "var(--text3)", marginTop: 10 }}>
              {plans.length} plan{plans.length !== 1 ? "s" : ""} returned · Prices include your configured markup
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   CODE SNIPPETS
══════════════════════════════════════════════════════════ */
const C = {
signJS: `const crypto = require("crypto");

const API_KEY    = process.env.DATASMART_API_KEY;    // psk_...
const API_SECRET = process.env.DATASMART_API_SECRET; // pss_...

/**
 * signRequest — call this before every POST/PUT/GET request.
 *
 * How it works (plain English):
 *  1. Hash the request body so no one can tamper with it in transit.
 *  2. Build a string: apiKey + ":" + timestamp + ":" + bodyHash
 *  3. Hash your secret (we store it hashed, so you sign with the hash).
 *  4. HMAC that string using your hashed secret as the key.
 *
 * ⚠️  Important: The secret is sha256-hashed before use as the HMAC key.
 *     This is intentional and different from most APIs — don't skip step 3.
 */
function signRequest(body = {}) {
  const timestamp  = Math.floor(Date.now() / 1000).toString(); // seconds, not ms
  const bodyHash   = crypto.createHash("sha256").update(JSON.stringify(body)).digest("hex");
  const payload    = \`\${API_KEY}:\${timestamp}:\${bodyHash}\`;
  const secretHash = crypto.createHash("sha256").update(API_SECRET).digest("hex"); // step 3
  const signature  = crypto.createHmac("sha256", secretHash).update(payload).digest("hex");

  return {
    "Content-Type":         "application/json",
    "x-api-key":            API_KEY,
    "x-timestamp":          timestamp,
    "x-datasmart-signature":  signature,
  };
}

// ── Helper: make any signed API call ─────────────────────
async function callDataSmart(path, method = "GET", body = null) {
  const payload = body || {};
  const res = await fetch(\`https://datasmart.com.ng/api/reseller/v1\${path}\`, {
    method,
    headers: signRequest(payload),
    body: method === "GET" ? undefined : JSON.stringify(payload),
  });
  return res.json();
}`,

signPy: `import hashlib, hmac, time, json
import requests

API_KEY    = os.environ["DATASMART_API_KEY"]    # psk_...
API_SECRET = os.environ["DATASMART_API_SECRET"] # pss_...

def sign_request(body: dict = {}) -> dict:
    """Returns the three headers needed for every DataSmart request."""
    timestamp   = str(int(time.time()))
    body_str    = json.dumps(body, separators=(",", ":"))  # compact JSON, same as JS
    body_hash   = hashlib.sha256(body_str.encode()).hexdigest()
    payload     = f"{API_KEY}:{timestamp}:{body_hash}"
    secret_hash = hashlib.sha256(API_SECRET.encode()).hexdigest()   # hash first!
    signature   = hmac.new(secret_hash.encode(), payload.encode(), hashlib.sha256).hexdigest()
    return {
        "Content-Type":        "application/json",
        "x-api-key":           API_KEY,
        "x-timestamp":         timestamp,
        "x-datasmart-signature": signature,
    }

def call_datasmart(path: str, method: str = "GET", body: dict = None) -> dict:
    url     = f"https://datasmart.com.ng/api/reseller/v1{path}"
    payload = body or {}
    resp    = requests.request(method, url, headers=sign_request(payload),
                               json=payload if method != "GET" else None)
    return resp.json()`,

signPHP: `<?php
function signRequest(array $body = []): array {
    $apiKey    = getenv("DATASMART_API_KEY");
    $apiSecret = getenv("DATASMART_API_SECRET");
    $timestamp = (string) time();

    // Compact JSON — must match what you actually send in the body
    $bodyStr    = json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    $bodyHash   = hash("sha256", $bodyStr);
    $payload    = "{$apiKey}:{$timestamp}:{$bodyHash}";
    $secretHash = hash("sha256", $apiSecret); // hash the secret first!
    $signature  = hash_hmac("sha256", $payload, $secretHash);

    return [
        "Content-Type"         => "application/json",
        "x-api-key"            => $apiKey,
        "x-timestamp"          => $timestamp,
        "x-datasmart-signature"  => $signature,
    ];
}

function callDataSmart(string $path, string $method = "GET", array $body = []): array {
    $url     = "https://datasmart.com.ng/api/reseller/v1{$path}";
    $headers = signRequest($body);

    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST  => $method,
        CURLOPT_HTTPHEADER     => array_map(
            fn($k, $v) => "$k: $v", array_keys($headers), $headers
        ),
        CURLOPT_POSTFIELDS => $method !== "GET" ? json_encode($body) : null,
    ]);
    $result = json_decode(curl_exec($ch), true);
    curl_close($ch);
    return $result;
}`,

balanceCode: `// Check your wallet balance before making purchases
const balance = await callDataSmart("/balance");

console.log("Balance:", balance.data.balance);    // e.g. 15230.50
console.log("Profit:", balance.data.totalProfit); // total profit earned
console.log("Currency:", balance.data.currency);  // NGN`,

balanceResp: `{
  "success": true,
  "data": {
    "balance":      15230.50,   // your current wallet balance in Naira
    "totalProfit":  4210.00,    // cumulative profit across all transactions
    "currency":     "NGN"
  }
}`,

plansCode: `// ── Step 1: Fetch available plans ───────────────────────────
// Always call this FIRST. The serviceId values in the response
// are what you use when buying — do NOT hardcode them.

// Get all MTN data plans
const mtnPlans = await callDataSmart("/plans?type=data&network=MTN");

// Get all data plans (all networks)
const allPlans = await callDataSmart("/plans?type=data");

// Get cable TV plans (DSTV, GOtv, Startimes)
const cablePlans = await callDataSmart("/plans?type=cable");

console.log(mtnPlans.data);
// [
//   {
//     "serviceID":     "207",             // ← this is the serviceId you use when buying
//     "network":       "MTN",
//     "dataPlan":      "500MB - 30 Days",
//     "baseCost":      97,
//     "resellerPrice": 117,               // what you charge your customer (includes your markup)
//     "currency":      "NGN"
//   },
//   { "serviceID": "208", "network": "MTN", "dataPlan": "1GB - 30 Days", ... },
//   ...
// ]

// ── Step 2: Let your customer pick a plan ────────────────────
const chosen = mtnPlans.data.find(p => p.dataPlan.includes("1GB"));
console.log("Customer selected:", chosen.dataPlan, "— serviceId:", chosen.serviceID);
// → "Customer selected: 1GB - 30 Days — serviceId: 208"`,

plansResp: `// Data plans response
{
  "success": true,
  "count":   8,
  "data": [
    {
      "serviceID":     "207",           // ← opaque code, not a human-readable slug
      "network":       "MTN",
      "dataPlan":      "500MB - 30 Days",
      "validity":      "30 Days",
      "baseCost":      97,              // DataSmart's cost to you
      "resellerPrice": 117,             // your selling price (base + markup)
      "currency":      "NGN"
    },
    {
      "serviceID":     "208",
      "network":       "MTN",
      "dataPlan":      "1GB - 30 Days",
      "validity":      "30 Days",
      "baseCost":      199,
      "resellerPrice": 219,
      "currency":      "NGN"
    }
  ]
}

// Cable plans response
{
  "success": true,
  "count":   12,
  "data": [
    {
      "serviceID":     "DSTV-COMPACT-MONTHLY",
      "provider":      "DSTV",
      "planName":      "DStv Compact",
      "baseCost":      9000,
      "resellerPrice": 9100,
      "currency":      "NGN"
    }
  ]
}`,

buyDataCode: `// ── Buy data for a customer ─────────────────────────────────
const { randomUUID } = require("crypto"); // built-in to Node.js — no install needed

// STEP 1: Get fresh plans (never hardcode a serviceId)
const plans = await callDataSmart("/plans?type=data&network=MTN");
const plan  = plans.data.find(p => p.dataPlan.includes("1GB")); // let your customer choose

if (!plan) throw new Error("No matching plan found — fetch plans and retry");

// STEP 2: Buy it
const body = {
  serviceId:      plan.serviceID,     // ← from GET /plans, not hardcoded
  phoneNumber:    "08012345678",      // your customer's number
  idempotencyKey: randomUUID(),       // unique per purchase attempt (see note below)
};

const result = await callDataSmart("/data", "POST", body);

if (result.success && result.status === "SUCCESS") {
  console.log("✅ Data sent! Ref:", result.reference);
} else if (result.status === "PENDING") {
  console.log("⏳ Still processing. Ref:", result.reference, "— check back in ~60s");
} else {
  console.log("❌ Failed:", result.message);
  // Your wallet was automatically refunded — no money lost
}`,

buyDataResp: `// ✅ SUCCESS — data delivered (HTTP 200)
{
  "success":           true,
  "status":            "SUCCESS",
  "message":           "Data bundle sent successfully",
  "reference":         "RS-DAT-1746123456-A1B2C",  // store this for records
  "providerReference": "INL-9876543"
}`,

buyDataPending: `// ⏳ PENDING — provider is still processing (HTTP 202)
// DO NOT retry with a new request. The transaction is live.
// Poll GET /transactions?serviceType=data in ~60 seconds,
// or listen for a webhook event (see Webhooks section).
{
  "success":   true,
  "status":    "PENDING",
  "message":   "Processing — check back shortly",
  "reference": "RS-DAT-1746123456-A1B2C"
}`,

buyDataFailed: `// ❌ FAILED — did not go through (HTTP 400/500)
// 💸 Your wallet is AUTOMATICALLY REFUNDED within seconds.
// Your customer was not charged.
{
  "success": false,
  "status":  "FAILED",
  "message": "Number not active on this network",
  "error":   { "code": "BAD_REQUEST" }
}`,

buyAirtimeCode: `// Airtime — no serviceId needed, just network name + amount
const { randomUUID } = require("crypto");

const body = {
  network:        "mtn",         // mtn | airtel | glo | 9mobile  (must be lowercase)
  phoneNumber:    "08012345678",
  amount:         500,           // Naira — minimum ₦50, maximum ₦50,000
  idempotencyKey: randomUUID(),
};

const result = await callDataSmart("/airtime", "POST", body);
console.log(result.status); // "SUCCESS"`,

buyCableCode: `// ── Subscribe to a cable TV plan ───────────────────────────
const { randomUUID } = require("crypto");

// STEP 1: Get cable plans
const plans = await callDataSmart("/plans?type=cable");
const plan  = plans.data.find(p => p.planName.includes("DStv Compact"));

// STEP 2: Subscribe
const body = {
  serviceID:      plan.serviceID,   // from GET /plans?type=cable
  cardNumber:     "1234567890",     // customer's IUC / smart card number (digits only)
  idempotencyKey: randomUUID(),
};

const result = await callDataSmart("/cable", "POST", body);
console.log(result.status); // "SUCCESS"`,

txCode: `// Transaction history — paginated, filterable
const all     = await callDataSmart("/transactions?page=1&limit=20");
const failed  = await callDataSmart("/transactions?status=failed");
const dataOnly = await callDataSmart("/transactions?serviceType=data");
const combined = await callDataSmart("/transactions?status=success&serviceType=data&page=2");`,

txResp: `{
  "success": true,
  "data": [
    {
      "serviceType":   "data",
      "recipient":     "08012345678",
      "amountCharged": 219.00,       // what you charged your customer
      "profit":        20.00,        // your profit on this transaction
      "status":        "success",
      "reference":     "RS-DAT-1746...",
      "createdAt":     "2025-05-01T10:23:45.000Z"
    }
  ],
  "pagination": {
    "page": 1, "limit": 20, "total": 347, "pages": 18
  }
}`,

dashCode: `// Dashboard summary — wallet, last-30-day stats, recent transactions
const dash = await callDataSmart("/dashboard");

console.log(dash.data.account.walletBalance);          // current balance
console.log(dash.data.last30Days.totalVolume);         // revenue last 30 days
console.log(dash.data.last30Days.totalProfit);         // profit last 30 days
console.log(dash.data.last30Days.transactionCount);    // number of transactions
console.log(dash.data.recentTransactions);             // last 10 transactions`,

pricingCode: `// Set your markup — how much profit you make per service
// Formula: customer pays = baseCost + flatMarkup + (baseCost × percentMarkup / 100)
//
// Example with flatMarkup only:
//   baseCost ₦199 + flatMarkup ₦20 = customer pays ₦219 → you profit ₦20
//
// Example with percentMarkup only:
//   baseCost ₦199 + 5% = customer pays ₦208.95 → you profit ₦9.95

const body = {
  rules: [
    { serviceType: "data",    flatMarkup: 20,  percentMarkup: 0 },   // ₦20 flat per data tx
    { serviceType: "airtime", flatMarkup: 0,   percentMarkup: 2 },   // 2% on airtime
    { serviceType: "cable",   flatMarkup: 100, percentMarkup: 0 },   // ₦100 flat on cable
  ],
};

const result = await callDataSmart("/pricing", "PUT", body);
// Rules are upserted: sending one rule leaves other service types unchanged.`,

rotateCode: `// Rotate API key — do this if your credentials were accidentally exposed
// (e.g. pushed to GitHub, sent in an email by mistake)
//
// Your OLD key remains valid for 10 minutes after rotation
// so in-flight requests don't fail while you deploy the new key.

const result = await callDataSmart("/auth/rotate-key", "POST");
// ⚠️ Save the new credentials immediately — the secret is shown ONCE
const newKey    = result.credentials?.apiKey;
const newSecret = result.credentials?.apiSecret;
console.log("New key:", newKey, "— update your .env file now!");`,

webhookCode: `// ── Receiving a webhook ─────────────────────────────────────
// DataSmart POSTs to your URL when a PENDING transaction resolves.
// You must verify the HMAC signature to reject forged requests.

const crypto = require("crypto");
const express = require("express");
const app = express();

// ⚠️ Must use raw body for signature verification
app.use("/webhook/datasmart", express.raw({ type: "application/json" }));

app.post("/webhook/datasmart", (req, res) => {
  const rawBody    = req.body;               // Buffer
  const incomingSig = req.headers["x-datasmart-signature"];
  const timestamp  = req.headers["x-timestamp"];
  const secret     = process.env.DATASMART_WEBHOOK_SECRET;

  // 1. Verify timestamp (replay protection — same 5-min window)
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) {
    return res.status(400).send("Timestamp too old");
  }

  // 2. Verify signature
  const secretHash = crypto.createHash("sha256").update(secret).digest("hex");
  const bodyHash   = crypto.createHash("sha256").update(rawBody).digest("hex");
  const payload    = \`\${timestamp}:\${bodyHash}\`;
  const expected   = crypto.createHmac("sha256", secretHash).update(payload).digest("hex");

  if (!crypto.timingSafeEqual(Buffer.from(incomingSig, "hex"), Buffer.from(expected, "hex"))) {
    return res.status(401).send("Invalid signature");
  }

  // 3. Parse + handle the event
  const event = JSON.parse(rawBody.toString());
  if (event.event === "transaction.updated") {
    const { reference, status, amountCharged } = event.data;
    if (status === "SUCCESS") {
      console.log("Transaction", reference, "confirmed! ₦", amountCharged, "charged.");
      // Update your order/delivery record here
    } else if (status === "FAILED") {
      console.log("Transaction", reference, "failed — wallet was refunded.");
      // Mark order as failed in your system
    }
  }

  // 4. Always respond 200 quickly (DataSmart retries non-200 responses)
  res.status(200).json({ received: true });
});`,

webhookPayload: `// What DataSmart sends to your webhook URL
{
  "event": "transaction.updated",
  "data": {
    "reference":         "RS-DAT-1746123456-A1B2C",  // matches what you got when buying
    "status":            "SUCCESS",                    // or "FAILED"
    "providerReference": "INL-9876543",
    "amountCharged":     219.00                        // Naira charged to your wallet
  }
}

// DataSmart webhook headers (verify these)
// x-timestamp:          1746000300
// x-datasmart-signature:  a1b2c3d4...  (HMAC-SHA256 over body)`,

fullExample: `// ── Complete working example ────────────────────────────────
const crypto  = require("crypto");
const { randomUUID } = require("crypto");

const API_KEY    = process.env.DATASMART_API_KEY;
const API_SECRET = process.env.DATASMART_API_SECRET;
const BASE       = "https://datasmart.com.ng/api/reseller/v1";

// Sign any request
function sign(body = {}) {
  const ts   = Math.floor(Date.now() / 1000).toString();
  const bh   = crypto.createHash("sha256").update(JSON.stringify(body)).digest("hex");
  const pl   = \`\${API_KEY}:\${ts}:\${bh}\`;
  const sk   = crypto.createHash("sha256").update(API_SECRET).digest("hex");
  const sig  = crypto.createHmac("sha256", sk).update(pl).digest("hex");
  return { "Content-Type": "application/json", "x-api-key": API_KEY, "x-timestamp": ts, "x-datasmart-signature": sig };
}

// Generic API caller
async function api(path, method = "GET", body = null) {
  const payload = body || {};
  const r = await fetch(\`\${BASE}\${path}\`, {
    method,
    headers: sign(payload),
    body: method === "GET" ? undefined : JSON.stringify(payload),
  });
  return r.json();
}

// Main: check balance, pick a plan, buy data
(async () => {
  // 1. Check balance
  const { data: wallet } = await api("/balance");
  console.log("Wallet balance: ₦" + wallet.balance);

  // 2. Get available plans
  const { data: plans } = await api("/plans?type=data&network=MTN");
  const plan = plans.find(p => p.dataPlan.includes("1GB"));
  if (!plan) return console.log("No 1GB MTN plan available right now");
  console.log("Buying:", plan.dataPlan, "for ₦" + plan.resellerPrice, "| serviceId:", plan.serviceID);

  // 3. Buy (wallet must have enough balance)
  const result = await api("/data", "POST", {
    serviceId:      plan.serviceID, // always from GET /plans — never hardcoded
    phoneNumber:    "08012345678",
    idempotencyKey: randomUUID(),   // unique per attempt
  });

  switch (result.status) {
    case "SUCCESS": console.log("✅ Done! Ref:", result.reference); break;
    case "PENDING": console.log("⏳ Processing. Ref:", result.reference); break;
    default:        console.log("❌ Failed:", result.message);
  }
})();`,
};

/* ══════════════════════════════════════════════════════════
   NAVIGATION
══════════════════════════════════════════════════════════ */
const NAV = [
  { section: "Getting Started", items: [
    { id: "intro",       label: "What is this API?",    icon: <BookOpen size={13}/> },
    { id: "get-keys",    label: "Get your API keys",    icon: <Key size={13}/> },
    { id: "quickstart",  label: "Quick start",          icon: <Zap size={13}/> },
  ]},
  { section: "Authentication", items: [
    { id: "signing",     label: "How signing works",    icon: <Shield size={13}/> },
    { id: "sign-code",   label: "Signing code",         icon: <Terminal size={13}/> },
  ]},
  { section: "API Endpoints", items: [
    { id: "balance",     label: "Check balance",        icon: <Wallet size={13}/> },
    { id: "service-ids", label: "serviceId explained",  icon: <Hash size={13}/> },
    { id: "plans",       label: "Get plans",            icon: <BarChart3 size={13}/> },
    { id: "buy-data",    label: "Buy data",             icon: <Wifi size={13}/> },
    { id: "buy-airtime", label: "Buy airtime",          icon: <Phone size={13}/> },
    { id: "buy-cable",   label: "Buy cable TV",         icon: <Tv size={13}/> },
    { id: "transactions",label: "Transaction history",  icon: <Clock size={13}/> },
    { id: "dashboard",   label: "Dashboard summary",    icon: <Layers size={13}/> },
    { id: "pricing",     label: "Set your prices",      icon: <Settings size={13}/> },
    { id: "rotate",      label: "Rotate API key",       icon: <RefreshCw size={13}/> },
  ]},
  { section: "Advanced", items: [
    { id: "webhooks",    label: "Webhooks",             icon: <Bell size={13}/> },
    { id: "idempotency", label: "Idempotency",          icon: <Shield size={13}/> },
  ]},
  { section: "Reference", items: [
    { id: "errors",      label: "Error codes",          icon: <AlertCircle size={13}/> },
    { id: "rate-limits", label: "Rate limits",          icon: <Clock size={13}/> },
    { id: "faq",         label: "FAQ",                  icon: <HelpCircle size={13}/> },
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
    if (el) { el.scrollIntoView({ behavior: "smooth", block: "start" }); setActive(id); setMobOpen(false); }
  }, []);

  useEffect(() => {
    const ids = NAV.flatMap(g => g.items.map(i => i.id));
    const handler = () => {
      for (const id of [...ids].reverse()) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 100) { setActive(id); break; }
      }
    };
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const SidebarContent = () => (
    <>
      {NAV.map(g => (
        <div key={g.section} className="dw-sb-group">
          <p className="dw-sb-label">{g.section}</p>
          {g.items.map(item => (
            <button key={item.id} className={`dw-sb-btn ${active === item.id ? "on" : ""}`} onClick={() => scrollTo(item.id)}>
              {item.icon} {item.label}
            </button>
          ))}
          <div className="dw-sb-divider" />
        </div>
      ))}
    </>
  );

  return (
    <div className="dw">
      <style>{DS}</style>
      <Helmet>
        <title>DataSmart Developer API Docs — Easy VTU API for Nigeria</title>
        <meta name="description" content="Step-by-step documentation for the DataSmart Reseller API. Buy data, airtime and cable TV for Nigerian customers. Working code examples in JavaScript, Python and PHP." />
        <link rel="canonical" href="https://datasmart.com.ng/developers" />
      </Helmet>

      {/* ── Nav ── */}
      <header className="dw-nav">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="dw-ham" onClick={() => setMobOpen(true)}><Menu size={19} /></button>
          <Link to="/" className="dw-logo">
            <div className="dw-logo-mark">P</div>
            Pay<span>Star</span>
            <span className="dw-logo-tag">/ docs</span>
          </Link>
        </div>
        <div className="dw-nav-links">
          <button className="dw-nav-btn" onClick={() => scrollTo("quickstart")}>Quick Start</button>
          <button className="dw-nav-btn" onClick={() => scrollTo("service-ids")}>serviceIds</button>
          <button className="dw-nav-btn" onClick={() => scrollTo("errors")}>Errors</button>
          <Link to="/reseller/dashboard"><button className="dw-nav-cta">Dashboard →</button></Link>
        </div>
      </header>

      {/* ── Mobile sidebar ── */}
      <div className={`dw-mob-overlay ${mobOpen ? "open" : ""}`} onClick={() => setMobOpen(false)} />
      <nav className={`dw-mob-sidebar ${mobOpen ? "open" : ""}`}>
        <div className="dw-mob-header">
          <span style={{ fontWeight: 700, fontSize: 14 }}>Documentation</span>
          <button onClick={() => setMobOpen(false)} style={{ background: "none", border: "none", color: "var(--text2)", display: "flex" }}><X size={17} /></button>
        </div>
        <SidebarContent />
      </nav>

      {/* ── Hero ── */}
      <div className="dw-hero">
        <div className="dw-hero-badge"><div className="dw-hero-dot" /> API v1 · Live</div>
        <h1 className="dw-h1">DataSmart Reseller API<br /><span style={{ color: "var(--orange)" }}>Documentation</span></h1>
        <p className="dw-lead">
          Everything you need to sell data, airtime and cable TV from your own app.
          Works with any language that can make HTTP requests.
        </p>
        <div className="dw-hero-cards">
          {[
            { icon: <Zap size={16} />, title: "5-minute setup", desc: "Working code examples for every endpoint." },
            { icon: <Hash size={16} />, title: "Live serviceId explorer", desc: "Fetch real plan codes from your account." },
            { icon: <ThumbsUp size={16} />, title: "Newbie-friendly", desc: "Plain English everywhere, no jargon." },
          ].map(c => (
            <div key={c.title} className="dw-hero-card">
              <div className="dw-hero-card-icon">{c.icon}</div>
              <div className="dw-hero-card-title">{c.title}</div>
              <div className="dw-hero-card-desc">{c.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Layout ── */}
      <div className="dw-body">
        <nav className="dw-sidebar"><SidebarContent /></nav>

        <main className="dw-content">

          {/* ═══ INTRO ═══ */}
          <div className="dw-section" id="intro">
            <h2 className="dw-h2">What is this API?</h2>
            <p className="dw-p">
              The DataSmart Reseller API lets you build applications that buy <strong>data bundles</strong>, <strong>airtime</strong>, and <strong>cable TV subscriptions</strong> for Nigerian phone numbers — automatically, from your code.
            </p>
            <p className="dw-p">
              Fund your DataSmart wallet, then call our API to deliver services to your customers. DataSmart handles everything with the network providers behind the scenes.
            </p>
            <h3 className="dw-h3">What can I build?</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, margin: "10px 0" }}>
              {[
                "A VTU website where customers buy data online",
                "A WhatsApp or Telegram bot for airtime top-ups",
                "Automated data for employees or students",
                "A mobile app that resells data bundles",
                "A web dashboard for sub-resellers",
                "Bulk data purchases via scheduled scripts",
              ].map(t => (
                <div key={t} style={{ display: "flex", gap: 9, padding: "11px 13px", background: "var(--bg3)", borderRadius: "var(--r)", border: "1px solid var(--line)", fontSize: 13, color: "var(--text2)", lineHeight: 1.5 }}>
                  <CheckCircle2 size={14} color="var(--green)" style={{ flexShrink: 0, marginTop: 1 }} /> {t}
                </div>
              ))}
            </div>
            <h3 className="dw-h3">How does it work?</h3>
            <div className="dw-steps">
              {[
                { n: "1", t: "Fund your wallet", d: "Transfer money to your DataSmart virtual account from your reseller dashboard." },
                { n: "2", t: "Your code calls the API", d: "Send a signed HTTP request with the service details (phone, plan, etc.)." },
                { n: "3", t: "DataSmart processes it", d: "We charge your wallet and deliver the data/airtime to your customer instantly." },
                { n: "4", t: "You get a response", d: 'Your code sees "SUCCESS", "PENDING", or "FAILED" and tells your customer what happened.' },
              ].map(s => (
                <div key={s.n} className="dw-step">
                  <div className="dw-step-num">{s.n}</div>
                  <div>
                    <div className="dw-step-title">{s.t}</div>
                    <p style={{ fontSize: 13.5, color: "var(--text2)" }}>{s.d}</p>
                  </div>
                </div>
              ))}
            </div>
            <Box type="info">
              <strong>Base URL:</strong> <code className="ic">https://datasmart.com.ng/api/reseller/v1</code><br />
              All reseller API endpoints start with this prefix.
            </Box>
          </div>

          {/* ═══ GET KEYS ═══ */}
          <div className="dw-section" id="get-keys">
            <h2 className="dw-h2">Get your API keys</h2>
            <p className="dw-p">
              API credentials are issued through your reseller account. Register on the reseller portal, wait for admin approval, then retrieve your key from the dashboard.
            </p>
            <div className="dw-steps">
              {[
                { n: "1", t: "Register a reseller account", d: 'Go to /reseller and sign up. You will receive an API key + secret immediately after registration.' },
                { n: "2", t: "Wait for admin approval", d: 'New accounts start as "pending". A DataSmart admin activates your account — this usually takes less than 24 hours. API calls to /v1/* return 403 until then.' },
                { n: "3", t: "Save your credentials", d: 'Your API Key starts with psk_ and your API Secret starts with pss_. The secret is shown ONCE — save it to a secure place immediately.' },
                { n: "4", t: "Add them to your environment", d: 'Never put credentials in source code. Use environment variables (.env file).' },
              ].map(s => (
                <div key={s.n} className="dw-step">
                  <div className="dw-step-num">{s.n}</div>
                  <div>
                    <div className="dw-step-title">{s.t}</div>
                    <p style={{ fontSize: 13.5, color: "var(--text2)" }}>{s.d}</p>
                  </div>
                </div>
              ))}
            </div>
            <h3 className="dw-h3">What your credentials look like</h3>
            <Code lang="text" label="example credentials" code={`API Key:    psk_a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6\nAPI Secret: pss_x9y8z7w6v5u4x9y8z7w6v5u4x9y8z7w6v5u4x9y8z7w6v5u4x9y8z7w6v5u4`} />
            <Code lang="bash" label=".env file" code={`DATASMART_API_KEY=psk_a1b2c3...\nDATASMART_API_SECRET=pss_x9y8z7...`} />
            <Box type="danger">
              <strong>Never share your API Secret.</strong> Anyone with both your key and secret can drain your wallet. Never put secrets in frontend JavaScript, GitHub, or chat messages. Use environment variables only.
            </Box>
          </div>

          {/* ═══ QUICKSTART ═══ */}
          <div className="dw-section" id="quickstart">
            <h2 className="dw-h2">Quick start</h2>
            <p className="dw-p">Buy 1GB of MTN data for a customer in under 20 lines of code.</p>
            <Box type="tip">
              Make sure your DataSmart wallet has enough balance first. Log in to your <Link to="/reseller/dashboard">reseller dashboard</Link> and fund it before running this.
            </Box>
            <Code lang="javascript" label="Node.js — complete working example" code={C.fullExample} />
            <h3 className="dw-h3">Run it</h3>
            <Code lang="bash" label="terminal" code={`# 1. Create a .env file with your credentials
# 2. Save the code above as index.js
# 3. Run:
node index.js

# Expected output:
# Wallet balance: ₦15230.50
# Buying: 1GB - 30 Days for ₦219 | serviceId: 208
# ✅ Done! Ref: RS-DAT-1746123456-A1B2C`} />
          </div>

          {/* ═══ HOW SIGNING WORKS ═══ */}
          <div className="dw-section" id="signing">
            <h2 className="dw-h2">How signing works</h2>
            <p className="dw-p">
              Every request must be "signed" so DataSmart can verify it's genuinely from you and hasn't been tampered with. Think of it like a tamper-evident seal: it proves you sent it and that nobody changed it on the way.
            </p>
            <h3 className="dw-h3">Three headers on every request</h3>
            <table className="dw-table">
              <thead><tr><th>Header</th><th>Example</th><th>Required</th><th>Description</th></tr></thead>
              <tbody>
                {[
                  { h: "x-api-key", v: "psk_a1b2c3...", d: "Your API key. Identifies your account." },
                  { h: "x-timestamp", v: "1746000000", d: "Current Unix time in seconds (not milliseconds). Must be within 5 minutes of the server clock." },
                  { h: "x-datasmart-signature", v: "a1b2c3d4...", d: "64-character HMAC-SHA256 proving the request is genuine. Computed from your secret." },
                ].map(r => (
                  <tr key={r.h}>
                    <td>{r.h}</td>
                    <td>{r.v}</td>
                    <td className="dw-req-yes">Yes</td>
                    <td>{r.d}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <h3 className="dw-h3">The 4-step signature formula</h3>
            <div style={{ background: "var(--bg3)", border: "1px solid var(--line2)", borderRadius: "var(--r2)", padding: "18px 20px", margin: "14px 0", fontFamily: "var(--mono)", fontSize: 12.5, lineHeight: 2.3 }}>
              <div style={{ color: "var(--text3)" }}>{"// Step 1 — hash the request body"}</div>
              <div><span style={{ color: "#C084FC" }}>bodyHash</span> = <span style={{ color: "var(--green)" }}>SHA256</span>(<span style={{ color: "var(--orange)" }}>JSON.stringify(body)</span>)</div>
              <div style={{ marginTop: 6, color: "var(--text3)" }}>{"// Step 2 — build the string to sign"}</div>
              <div><span style={{ color: "#C084FC" }}>payload</span> = <span style={{ color: "var(--orange)" }}>apiKey</span> + ":" + <span style={{ color: "var(--blue)" }}>timestamp</span> + ":" + <span style={{ color: "#C084FC" }}>bodyHash</span></div>
              <div style={{ marginTop: 6, color: "var(--text3)" }}>{"// Step 3 — hash your secret (DataSmart stores a hash, not the raw secret)"}</div>
              <div><span style={{ color: "#C084FC" }}>signingKey</span> = <span style={{ color: "var(--green)" }}>SHA256</span>(<span style={{ color: "var(--orange)" }}>apiSecret</span>)</div>
              <div style={{ marginTop: 6, color: "var(--text3)" }}>{"// Step 4 — compute the HMAC signature"}</div>
              <div><span style={{ color: "#C084FC" }}>signature</span> = <span style={{ color: "var(--green)" }}>HMAC-SHA256</span>(<span style={{ color: "#C084FC" }}>signingKey</span>, <span style={{ color: "#C084FC" }}>payload</span>)</div>
            </div>
            <Box type="warn">
              <strong>The most common integration mistake:</strong> Most APIs have you sign with your raw secret. DataSmart signs with <code className="ic">sha256(secret)</code> as the HMAC key — not the secret itself. Get this one detail right and everything works.
            </Box>
            <Box type="tip">
              Don't worry about understanding every step here. Just copy the <code className="ic">signRequest</code> function from the next section and call it. You never need to think about the formula again.
            </Box>
          </div>

          {/* ═══ SIGNING CODE ═══ */}
          <div className="dw-section" id="sign-code">
            <h2 className="dw-h2">Signing code</h2>
            <p className="dw-p">Copy the function for your language. Every code example on this page calls it.</p>
            <LangCode tabs={[
              { lang: "JavaScript (Node.js)", code: C.signJS },
              { lang: "Python", code: C.signPy },
              { lang: "PHP", code: C.signPHP },
            ]} />
            <Box type="warn">
              <strong>Common mistakes to avoid:</strong><br />
              • Using <code className="ic">Date.now()</code> directly — that's milliseconds. You need <code className="ic">Math.floor(Date.now() / 1000)</code> for seconds.<br />
              • Signing an object but sending a string (or vice versa). Always <code className="ic">JSON.stringify</code> the body before signing and sending.<br />
              • Forgetting <code className="ic">Content-Type: application/json</code>.
            </Box>
          </div>

          {/* ═══ BALANCE ═══ */}
          <div className="dw-section" id="balance">
            <h2 className="dw-h2">Check your balance</h2>
            <p className="dw-p">Check how much money is in your wallet before making purchases. GET request — no body needed.</p>
            <Ep method="GET" path="/reseller/v1/balance" />
            <Code lang="javascript" code={C.balanceCode} />
            <h3 className="dw-h3">Response</h3>
            <Code lang="json" code={C.balanceResp} />
          </div>

          {/* ═══ SERVICE IDs EXPLAINED ═══ */}
          <div className="dw-section" id="service-ids">
            <h2 className="dw-h2">Understanding serviceId</h2>
            <p className="dw-p">
              <code className="ic">serviceId</code> is the identifier you use when buying data or cable TV. It connects a specific plan (like "MTN 1GB – 30 days") to the API.
            </p>
            <Box type="danger">
              <strong>Never hardcode a serviceId.</strong> These are opaque codes (like <code className="ic">207</code>, <code className="ic">208</code>) synced from our upstream provider — they are not human-readable slugs. They change when plans are updated. Always fetch them fresh from <code className="ic">GET /plans</code> and use the value you get back.
            </Box>
            <h3 className="dw-h3">Where serviceId comes from</h3>
            <div style={{ background: "var(--bg3)", border: "1px solid var(--line2)", borderRadius: "var(--r2)", padding: "18px 20px", margin: "14px 0 18px" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 14 }}>
                <div style={{ background: "var(--bdim)", border: "1px solid var(--bborder)", borderRadius: "var(--r)", padding: "3px 9px", fontSize: 11.5, color: "var(--blue)", fontFamily: "var(--mono)", flexShrink: 0 }}>STEP 1</div>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--text)", marginBottom: 3 }}>Call <code className="ic">GET /plans</code> to fetch live plans</div>
                  <div style={{ fontSize: 13, color: "var(--text2)" }}>You get back a list of plans. Each plan has a <code className="ic">serviceID</code> field — that's the code you need.</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <div style={{ background: "var(--gdim)", border: "1px solid var(--gborder)", borderRadius: "var(--r)", padding: "3px 9px", fontSize: 11.5, color: "var(--green)", fontFamily: "var(--mono)", flexShrink: 0 }}>STEP 2</div>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--text)", marginBottom: 3 }}>Pass that <code className="ic">serviceID</code> value into your purchase request</div>
                  <div style={{ fontSize: 13, color: "var(--text2)" }}>Send it as <code className="ic">serviceId</code> in the POST /data body (or <code className="ic">serviceID</code> for cable). That's it.</div>
                </div>
              </div>
            </div>
            <h3 className="dw-h3">Live serviceId Explorer</h3>
            <p className="dw-p">Use this tool to see the actual serviceId codes for your account right now. Click any code to copy it.</p>
            <ServiceIdExplorer />
            <Box type="info">
              If you cache plan lists in your own app's UI, refresh that cache at least once a day. Treat a <code className="ic">404 Plan not found</code> response as a signal to re-fetch <code className="ic">GET /plans</code> and try again with a fresh serviceId.
            </Box>
          </div>

          {/* ═══ PLANS ═══ */}
          <div className="dw-section" id="plans">
            <h2 className="dw-h2">Get plans</h2>
            <p className="dw-p">
              Returns all data or cable plans with your reseller price (base cost + your markup). Always call this before buying to get current serviceId values.
            </p>
            <Ep method="GET" path="/reseller/v1/plans?type=data&network=MTN" />
            <Params rows={[
              { name: "type",    type: "string", req: true,  desc: 'Required. "data" for mobile data plans, "cable" for DSTV/GOtv/Startimes.' },
              { name: "network", type: "string", req: false, desc: "Data plans only. Filter by network: MTN, Airtel, Glo, or 9mobile. Omit to get all networks." },
            ]} />
            <Code lang="javascript" code={C.plansCode} />
            <h3 className="dw-h3">Response</h3>
            <Code lang="json" code={C.plansResp} />
          </div>

          {/* ═══ BUY DATA ═══ */}
          <div className="dw-section" id="buy-data">
            <h2 className="dw-h2">Buy data</h2>
            <p className="dw-p">
              Purchase a data bundle for a customer. Your wallet is charged at the reseller price. If the purchase fails for any reason, your wallet is <strong>automatically refunded</strong>.
            </p>
            <Ep method="POST" path="/reseller/v1/data" />
            <Params rows={[
              { name: "serviceId",      type: "string", req: true, desc: "The serviceID of the plan you want to buy. Get this from GET /plans — do not guess or hardcode it." },
              { name: "phoneNumber",    type: "string", req: true, desc: "Your customer's Nigerian phone number. e.g. 08012345678" },
              { name: "idempotencyKey", type: "string", req: true, desc: "A unique string you generate per purchase attempt (UUID recommended). Prevents double charges on retry." },
            ]} />
            <Code lang="javascript" code={C.buyDataCode} />
            <h3 className="dw-h3">Possible responses</h3>
            <RespTabs tabs={[
              { label: "✅ Success (200)",  code: C.buyDataResp },
              { label: "⏳ Pending (202)",  code: C.buyDataPending },
              { label: "❌ Failed (400)",   code: C.buyDataFailed },
            ]} />
          </div>

          {/* ═══ BUY AIRTIME ═══ */}
          <div className="dw-section" id="buy-airtime">
            <h2 className="dw-h2">Buy airtime</h2>
            <p className="dw-p">
              Top up airtime on any Nigerian network. Airtime doesn't use serviceId — just specify the network name and amount.
            </p>
            <Ep method="POST" path="/reseller/v1/airtime" />
            <Params rows={[
              { name: "network",        type: "string", req: true, desc: 'Network in lowercase. Exactly one of: "mtn", "airtel", "glo", "9mobile".' },
              { name: "phoneNumber",    type: "string", req: true, desc: "Customer's Nigerian phone number." },
              { name: "amount",         type: "number", req: true, desc: "Amount in Naira. Minimum ₦50." },
              { name: "idempotencyKey", type: "string", req: true, desc: "Unique string per purchase attempt." },
            ]} />
            <Code lang="javascript" code={C.buyAirtimeCode} />
            <Box type="info">
              Airtime does not use <code className="ic">serviceId</code>. You just specify the network name — no need to call <code className="ic">GET /plans</code> first.
            </Box>
          </div>

          {/* ═══ BUY CABLE ═══ */}
          <div className="dw-section" id="buy-cable">
            <h2 className="dw-h2">Buy cable TV</h2>
            <p className="dw-p">
              Subscribe or renew a DSTV, GOtv, or Startimes package. Same two-step flow as data: fetch plans to get the serviceID, then use it to subscribe.
            </p>
            <Ep method="POST" path="/reseller/v1/cable" />
            <Params rows={[
              { name: "serviceID",      type: "string", req: true, desc: "Plan serviceID from GET /plans?type=cable. Note the capital D — matches the field name in the plans response." },
              { name: "cardNumber",     type: "string", req: true, desc: "Customer's IUC (DSTV) or smart card number. Digits only, 10 or more characters." },
              { name: "idempotencyKey", type: "string", req: true, desc: "Unique string per purchase attempt." },
            ]} />
            <Code lang="javascript" code={C.buyCableCode} />
          </div>

          {/* ═══ TRANSACTIONS ═══ */}
          <div className="dw-section" id="transactions">
            <h2 className="dw-h2">Transaction history</h2>
            <p className="dw-p">Paginated list of all purchases on your reseller account. You only see your own transactions.</p>
            <Ep method="GET" path="/reseller/v1/transactions" />
            <Params rows={[
              { name: "page",        type: "number", req: false, desc: "Page number. Default: 1." },
              { name: "limit",       type: "number", req: false, desc: "Results per page. Default: 20, maximum: 100." },
              { name: "status",      type: "string", req: false, desc: '"success", "failed", or "pending".' },
              { name: "serviceType", type: "string", req: false, desc: '"data", "airtime", "cable", or "electricity".' },
            ]} />
            <Code lang="javascript" code={C.txCode} />
            <h3 className="dw-h3">Response</h3>
            <Code lang="json" code={C.txResp} />
          </div>

          {/* ═══ DASHBOARD ═══ */}
          <div className="dw-section" id="dashboard">
            <h2 className="dw-h2">Dashboard summary</h2>
            <p className="dw-p">
              Returns wallet balance, last-30-day volume and profit, status breakdown, your 10 most recent transactions, and your current pricing rules — all in one call.
            </p>
            <Ep method="GET" path="/reseller/v1/dashboard" />
            <Code lang="javascript" code={C.dashCode} />
            <Box type="tip">
              Use this as your app's home screen data fetch. One request gives you everything you need to display a summary view.
            </Box>
          </div>

          {/* ═══ PRICING ═══ */}
          <div className="dw-section" id="pricing">
            <h2 className="dw-h2">Set your prices</h2>
            <p className="dw-p">
              Add a markup on top of DataSmart's base cost. Your customers pay the marked-up price; you keep the difference as profit.
            </p>
            <p className="dw-p">
              <strong>Formula:</strong> Customer price = Base cost + Flat markup + (Base cost × Percent markup ÷ 100)
            </p>
            <Ep method="PUT" path="/reseller/v1/pricing" />
            <Params rows={[
              { name: "rules",               type: "array",  req: true, desc: "Array of markup rules, one per service type." },
              { name: "rules[].serviceType", type: "string", req: true, desc: '"data", "airtime", "cable", or "electricity".' },
              { name: "rules[].flatMarkup",  type: "number", req: false, desc: "Fixed Naira amount added to every transaction. Default: 0." },
              { name: "rules[].percentMarkup",type:"number", req: false, desc: "Percentage of base cost to add. 0–100. Default: 0." },
            ]} />
            <Code lang="javascript" code={C.pricingCode} />
            <Box type="info">
              Rules are <strong>upserted</strong> per service type — sending one rule leaves other service types unchanged. You can also set pricing visually from your <Link to="/reseller/dashboard">dashboard</Link>.
            </Box>
          </div>

          {/* ═══ ROTATE KEY ═══ */}
          <div className="dw-section" id="rotate">
            <h2 className="dw-h2">Rotate your API key</h2>
            <p className="dw-p">
              If your credentials were accidentally exposed (pushed to GitHub, sent in a message), rotate them immediately. The old key stays valid for <strong>10 minutes</strong> after rotation — enough time to deploy the new one without downtime.
            </p>
            <Ep method="POST" path="/reseller/auth/rotate-key" />
            <p className="dw-p" style={{ fontSize: 13.5, color: "var(--text3)" }}>Auth: <code className="ic">Authorization: Bearer &lt;jwt&gt;</code> (your dashboard session token, not the API key)</p>
            <Code lang="javascript" code={C.rotateCode} />
            <Box type="danger">
              The new API secret is shown <strong>only once</strong> in the response. Copy it and save it immediately. If you lose it, you will need to contact DataSmart support to reissue credentials.
            </Box>
          </div>

          {/* ═══ WEBHOOKS ═══ */}
          <div className="dw-section" id="webhooks">
            <h2 className="dw-h2">Webhooks</h2>
            <p className="dw-p">
              Some purchases return <code className="ic">PENDING</code> — the provider received your request but hasn't confirmed delivery yet. Instead of polling every few seconds, configure a webhook URL in your dashboard and DataSmart will notify you the moment the status resolves.
            </p>
            <h3 className="dw-h3">How webhooks work</h3>
            <div className="dw-webhook-flow">
              {[
                { label: "You buy data", text: "Your app calls POST /data. You get back status: PENDING and a reference." },
                { label: "DataSmart waits for provider", text: "The provider (MTN, Airtel, etc.) confirms delivery. This can take seconds to a minute." },
                { label: "DataSmart POSTs to your URL", text: "We send a POST request to the webhook URL you configured in your dashboard, with the final status." },
                { label: "Your server handles it", text: 'Verify the HMAC signature, update your order status, notify your customer — done.' },
              ].map((s, i, arr) => (
                <div key={i} className="dw-webhook-step">
                  <div className="dw-webhook-line">
                    <div className="dw-webhook-dot" />
                    {i < arr.length - 1 && <div className="dw-webhook-bar" style={{ minHeight: 40 }} />}
                  </div>
                  <div className="dw-webhook-content">
                    <div className="dw-webhook-label">{s.label}</div>
                    <div className="dw-webhook-text">{s.text}</div>
                  </div>
                </div>
              ))}
            </div>
            <h3 className="dw-h3">Webhook payload</h3>
            <Code lang="json" label="what DataSmart sends to your URL" code={C.webhookPayload} />
            <h3 className="dw-h3">Verifying + handling webhooks (Node.js)</h3>
            <Code lang="javascript" code={C.webhookCode} />
            <Box type="warn">
              <strong>Always respond 200 immediately.</strong> DataSmart retries deliveries that don't receive a 200 response, with exponential backoff. Process the event asynchronously after sending the 200.
            </Box>
          </div>

          {/* ═══ IDEMPOTENCY ═══ */}
          <div className="dw-section" id="idempotency">
            <h2 className="dw-h2">Idempotency</h2>
            <p className="dw-p">
              Every purchase request (<code className="ic">POST /data</code>, <code className="ic">POST /airtime</code>, <code className="ic">POST /cable</code>) requires an <code className="ic">idempotencyKey</code> in the body. This protects your customers from being charged twice when a network error causes you to retry.
            </p>
            <h3 className="dw-h3">The rules</h3>
            <div className="dw-steps">
              {[
                { n: "1", t: "Generate a new key per purchase attempt", d: "Use crypto.randomUUID() in Node.js, or any UUID v4 library. Each new customer purchase gets a new key." },
                { n: "2", t: "If you're not sure a request went through — retry with the SAME key", d: "If your internet cuts out mid-request, retry with the exact same idempotencyKey. DataSmart will return the original result instead of charging twice." },
                { n: "3", t: "Never reuse a key for a different purchase", d: "One key = one purchase. Using the same key for a different customer or a different plan is wrong — it will return the original purchase's result." },
              ].map(s => (
                <div key={s.n} className="dw-step">
                  <div className="dw-step-num">{s.n}</div>
                  <div>
                    <div className="dw-step-title">{s.t}</div>
                    <p style={{ fontSize: 13.5, color: "var(--text2)" }}>{s.d}</p>
                  </div>
                </div>
              ))}
            </div>
            <Code lang="javascript" label="generating idempotency keys" code={`// Node.js (built-in, no install needed)
const { randomUUID } = require("crypto");
const key = randomUUID(); // "f47ac10b-58cc-4372-a567-0e02b2c3d479"

// Or store it before the request so you can retry with the same key
const purchaseKey = randomUUID();
// ... attempt purchase with purchaseKey ...
// ... if it fails/times out, retry with purchaseKey again ...`} />
            <Box type="info">
              If you accidentally send the same <code className="ic">idempotencyKey</code> twice for the same purchase, you get back a <code className="ic">409 DUPLICATE_REQUEST</code> with the original result in the <code className="ic">data</code> field. You were not charged twice.
            </Box>
          </div>

          {/* ═══ ERRORS ═══ */}
          <div className="dw-section" id="errors">
            <h2 className="dw-h2">Error codes</h2>
            <p className="dw-p">Every error response follows the same shape. Always read the <code className="ic">message</code> field — it tells you exactly what went wrong.</p>
            <Code lang="json" label="error response shape" code={`{
  "success": false,
  "message": "Insufficient wallet balance",   // human-readable — read this
  "error":   { "code": "INSUFFICIENT_BALANCE" }, // machine-readable
  "required":   5000.00,                       // (only on 402) amount you need
  "available":  1200.00                        // (only on 402) amount you have
}`} />
            <div className="dw-divider" />
            {[
              { code: "400", color: "var(--yellow)", title: "Bad Request",        desc: "A required field is missing or has an invalid value. The message field will name the exact field. Fix it and resend." },
              { code: "401", color: "var(--red)",    title: "Unauthorized",       desc: "Your signature is wrong, your API key is invalid, or your timestamp is more than 5 minutes old. Recheck your signing function — especially step 3 (hash the secret first)." },
              { code: "402", color: "var(--orange)", title: "Insufficient Balance",desc: "Your wallet doesn't have enough Naira. Fund it from your dashboard, then retry. The response includes how much you need vs. how much you have." },
              { code: "403", color: "var(--red)",    title: "Account Suspended",  desc: "Your account is pending or suspended. API calls will be rejected until a DataSmart admin activates it. Check your email or contact support." },
              { code: "404", color: "var(--text2)",  title: "Plan Not Found",     desc: "The serviceId you used doesn't exist. This usually means the plan was updated. Re-fetch GET /plans to get current serviceId values and retry." },
              { code: "409", color: "var(--blue)",   title: "Duplicate Request",  desc: "Same idempotencyKey, same request — already processed. The original result is in the data field. You were not charged twice." },
              { code: "429", color: "var(--yellow)", title: "Rate Limited",       desc: "You sent more than 60 requests per minute. Check the Retry-After header for how many seconds to wait before trying again." },
              { code: "500", color: "var(--red)",    title: "Server Error",       desc: "Something went wrong on DataSmart's end. Your wallet was not charged. Safe to retry with the same idempotencyKey. If it persists, contact support." },
            ].map(e => (
              <div key={e.code} className="dw-err-row">
                <div className="dw-err-code" style={{ color: e.color }}>{e.code}</div>
                <div>
                  <div className="dw-err-title">{e.title}</div>
                  <div className="dw-err-desc">{e.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* ═══ RATE LIMITS ═══ */}
          <div className="dw-section" id="rate-limits">
            <h2 className="dw-h2">Rate limits</h2>
            <p className="dw-p">
              The API allows <strong>60 requests per minute</strong> per reseller account across all <code className="ic">/v1/*</code> endpoints. If you exceed this, you receive a <code className="ic">429 Too Many Requests</code> response.
            </p>
            <Code lang="json" label="429 response" code={`{
  "success": false,
  "message": "Rate limit exceeded",
  "error": { "code": "RATE_LIMITED" },
  "retryAfter": 23   // seconds to wait before retrying
}`} />
            <Box type="tip">
              If you need to process large batches (bulk purchases for many customers), space your requests out or add a small delay between calls. The 60 req/min limit is generous for typical single-customer use cases.
            </Box>
          </div>

          {/* ═══ FAQ ═══ */}
          <div className="dw-section" id="faq">
            <h2 className="dw-h2">FAQ</h2>
            <FAQ q="My request failed halfway. Was my customer charged?">
              No. If a transaction fails at any point — even after your wallet was initially debited — the money is <strong>automatically refunded</strong> within seconds. You can verify this by checking <code className="ic">GET /transactions</code> or your dashboard.
            </FAQ>
            <FAQ q="What does PENDING mean? Should I retry?">
              PENDING means the provider received your request but hasn't confirmed delivery yet. <strong>Do not retry</strong> — doing so wastes your wallet balance. Instead, wait 60–120 seconds and check the status via <code className="ic">GET /transactions</code> using the reference you received. Or configure a webhook to be notified automatically.
            </FAQ>
            <FAQ q="What's the correct serviceId to use?">
              Always fetch it from <code className="ic">GET /plans</code>. The <code className="ic">serviceID</code> field in the response is what you pass as <code className="ic">serviceId</code> when buying. Do not guess, construct, or hardcode it — the IDs are opaque codes from our upstream provider and they change when plans are updated.
            </FAQ>
            <FAQ q="My signature is being rejected with a 401. What's wrong?">
              The most common causes: (1) You're using the raw apiSecret as the HMAC key instead of <code className="ic">sha256(apiSecret)</code>. (2) Your timestamp is in milliseconds — use seconds: <code className="ic">Math.floor(Date.now() / 1000)</code>. (3) Your system clock is wrong — sync with NTP. (4) You're signing a different body object than what you send.
            </FAQ>
            <FAQ q="Can I call this API from a browser / frontend app?">
              No. Your API key and secret must <strong>never</strong> appear in frontend code — anyone can view the browser's source. Always make DataSmart API calls from your backend server, where credentials are hidden from users.
            </FAQ>
            <FAQ q="How do I fund my wallet?">
              Your dashboard shows a dedicated virtual account number. Transfer any amount from your bank to that account — it credits automatically, usually within seconds. No API call needed.
            </FAQ>
            <FAQ q="I registered but my account is still pending. What do I do?">
              Accounts are manually reviewed for quality. Approval normally takes less than 24 hours. If it's been longer, email <a href="mailto:support@datasmart.com.ng">support@datasmart.com.ng</a> with your registered email.
            </FAQ>
            <FAQ q="Can I set different prices for different customers?">
              Not currently at the API level — your markup rules apply to all transactions uniformly. You can build per-customer pricing logic in your own app by computing the difference between your <code className="ic">resellerPrice</code> and what you charge each customer.
            </FAQ>
          </div>

          {/* ═══ FOOTER ═══ */}
          <div className="dw-footer">
            <div className="dw-footer-title">Ready to start building?</div>
            <p className="dw-footer-sub">Register a reseller account to get your API credentials, then follow the Quick Start guide above. Most developers are making live calls within 15 minutes.</p>
            <div className="dw-footer-btns">
              <Link to="/reseller/dashboard"><button className="dw-btn-primary">Open Dashboard →</button></Link>
              <Link to="/reseller"><button className="dw-btn-ghost">Learn about Reseller</button></Link>
              <a href="mailto:support@datasmart.com.ng"><button className="dw-btn-ghost">📧 Email Support</button></a>
            </div>
            <p className="dw-footer-legal">
              © {new Date().getFullYear()} DataSmart Technologies Ltd ·{" "}
              <Link to="/privacy">Privacy</Link> · <Link to="/terms">Terms</Link> · <Link to="/">Home</Link>
            </p>
          </div>

        </main>
      </div>
    </div>
  );
}

export default function DeveloperDocs() {
  return (
    <DocErrorBoundary>
      <DeveloperDocsContent />
    </DocErrorBoundary>
  );
}
