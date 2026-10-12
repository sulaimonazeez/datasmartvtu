import SEO from "../components/ui/seo.jsx";
import { useState } from "react";
import { Link } from "react-router-dom";

// ── Data ──────────────────────────────────────────────────

const networkData: Record<string, [string, string, string, string, boolean?, boolean?][]> = {
  mtn: [
    ["500MB","30 days","₦130","SME"],
    ["1GB","30 days","₦270","SME"],
    ["2GB","30 days","₦490","SME",true],
    ["3GB","30 days","₦720","SME"],
    ["5GB","30 days","₦1,150","SME",false,true],
    ["10GB","30 days","₦2,200","SME"],
    ["20GB","30 days","₦4,100","Corporate"],
    ["50GB","30 days","₦9,800","Corporate"],
  ],
  airtel: [
    ["500MB","30 days","₦140","SME"],
    ["1GB","30 days","₦280","SME"],
    ["2GB","30 days","₦520","SME",true],
    ["5GB","30 days","₦1,180","SME",false,true],
    ["10GB","30 days","₦2,300","SME"],
    ["20GB","30 days","₦4,300","Corporate"],
  ],
  glo: [
    ["500MB","30 days","₦120","SME"],
    ["1GB","30 days","₦250","SME"],
    ["2GB","30 days","₦470","SME",true],
    ["5GB","30 days","₦1,100","SME",false,true],
    ["10GB","30 days","₦2,100","SME"],
    ["20GB","30 days","₦3,900","Corporate"],
  ],
  "9mobile": [
    ["500MB","30 days","₦140","SME"],
    ["1GB","30 days","₦280","SME"],
    ["2GB","30 days","₦520","SME",true],
    ["5GB","30 days","₦1,200","SME",false,true],
    ["10GB","30 days","₦2,350","SME"],
  ],
};

const faqs = [
  { q: "Can I start with the free plan and upgrade later?", a: "Yes! Your free account is permanent. You can upgrade to Pro or Elite at any time and your wallet balance carries over. Upgrades are instant — no waiting, no new account needed." },
  { q: "What happens if a transaction fails?", a: "Failed transactions are automatically refunded to your wallet. Free users: up to 24 hours. Pro users: up to 2 hours. Elite users: within 30 seconds, guaranteed. We've processed over ₦2 billion in transactions with a 99.97% success rate." },
  { q: "What is SME data and how is it different?", a: "SME (Small & Medium Enterprise) data is bulk data purchased directly from network aggregators. It's the same data — same speed, same coverage — but bought at wholesale prices. The savings are passed to you. It works on all phones and all data types (4G, 5G)." },
  { q: "Is there a minimum balance to maintain?", a: "No minimum balance. Your wallet can sit at ₦0 and your account remains active. You only fund what you need. Pro and Elite subscribers also get a 24-hour credit facility of up to ₦50,000 (₦200,000 for Elite) if your wallet runs low during peak hours." },
  { q: "How do sub-resellers work?", a: "You create sub-reseller accounts and fund their wallets from yours. You set the prices they charge (must be above your cost). They earn from their sales, you earn from the spread. Pro allows 50 sub-resellers, Elite allows unlimited. Each sub-reseller gets their own dashboard." },
  { q: "Can I use the API to build my own VTU app?", a: "Absolutely. Elite subscribers get full REST API access with sandbox environment, webhooks, and code samples in Node.js, Python, and PHP. You can build your own app on top of DataSmart's infrastructure." },
  { q: "Are rates fixed or do they change?", a: "Airtime discount rates are tied to network wholesale prices and may change with 7 days notice. SME data rates fluctuate with supply but we notify you before changes. Elite subscribers get a 30-day rate-lock on confirmed orders — your margin is protected even if wholesale prices increase." },
  { q: "How do I cancel my subscription?", a: "You can cancel anytime from your dashboard. Your plan stays active until end of billing period. No penalty, no questions. Your account reverts to Free plan — all transactions history and wallet balance are preserved. We don't believe in trapping customers." },
];

const testimonials = [
  { body: "I was using another platform paying ₦98 per ₦100 airtime. DataSmart Pro gives me ₦95 — that's ₦3 pure profit per recharge. I do 300+ recharges a day. Do the maths.", name: "Tunde Adeyemi", role: "Pro Reseller · Lagos Island", initials: "T", gradient: "linear-gradient(135deg,#FF5B2E,#FF2E7E)" },
  { body: "The WhatsApp bot is a game-changer. My customers just message me, the bot handles everything, and the profit lands in my wallet. I sleep and earn.", name: "Amina Yusuf", role: "Elite Reseller · Abuja FCT", initials: "A", gradient: "linear-gradient(135deg,#22D882,#00A8CC)" },
  { body: "My sub-resellers in 3 states. I fund their wallets at Pro rates, they resell at slightly higher. DataSmart basically runs my VTU empire for ₦8,500 a month.", name: "Chidera Okafor", role: "Elite Business · Port Harcourt", initials: "C", gradient: "linear-gradient(135deg,#9B6DFF,#5B3FD9)" },
];

// ── Styles (injected) ─────────────────────────────────────

const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');
:root{--orange:#FF5B2E;--orange-light:#FF7A50;--orange-glow:rgba(255,91,46,0.18);--gold:#FFB830;--dark:#0A0A0F;--card:#111118;--card2:#16161F;--border:rgba(255,255,255,0.07);--border2:rgba(255,255,255,0.12);--text:#F0EEF5;--muted:#7A7890;--dim:#4A4860;--green:#22D882;--blue:#4B9EFF;--purple:#9B6DFF;}
.ps-body{background:var(--dark);color:var(--text);font-family:'DM Sans',sans-serif;font-size:15px;line-height:1.65;overflow-x:hidden;min-height:100vh;}
.ps-body *{box-sizing:border-box;}
.ps-noise{position:fixed;inset:0;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)' opacity='0.03'/%3E%3C/svg%3E");pointer-events:none;z-index:0;opacity:.4;}
.ps-nav{position:sticky;top:0;z-index:100;display:flex;align-items:center;justify-content:space-between;padding:18px 48px;background:rgba(10,10,15,0.85);backdrop-filter:blur(20px);border-bottom:1px solid var(--border);}
.ps-logo{display:flex;align-items:center;gap:10px;font-family:'Syne',sans-serif;font-size:22px;font-weight:800;color:var(--text);text-decoration:none;}
.ps-logo span{color:var(--orange);}
.logo-icon{width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,var(--orange),#FF2E7E);display:flex;align-items:center;justify-content:center;font-size:18px;}
.ps-nav-links{display:flex;align-items:center;gap:32px;}
.ps-nav-links a{color:var(--muted);text-decoration:none;font-size:14px;font-weight:500;transition:color .2s;}
.ps-nav-links a:hover,.ps-nav-links a.active{color:var(--text);}
.ps-nav-cta{padding:9px 22px;background:var(--orange);color:#fff;border-radius:10px;font-size:14px;font-weight:600;text-decoration:none;transition:background .2s,transform .15s;}
.ps-nav-cta:hover{background:var(--orange-light);transform:translateY(-1px);}
.ps-hero{padding:100px 48px 60px;text-align:center;position:relative;overflow:hidden;}
.hero-glow{position:absolute;top:-80px;left:50%;transform:translateX(-50%);width:600px;height:400px;background:radial-gradient(ellipse,rgba(255,91,46,0.12) 0%,transparent 70%);pointer-events:none;}
.hero-tag{display:inline-flex;align-items:center;gap:8px;padding:7px 16px;border-radius:100px;background:var(--orange-glow);border:1px solid rgba(255,91,46,0.25);font-size:13px;font-weight:500;color:var(--orange);margin-bottom:28px;}
.hero-dot{width:7px;height:7px;border-radius:50%;background:var(--orange);animation:ps-pulse 2s ease-in-out infinite;}
@keyframes ps-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(.8)}}
.ps-h1{font-family:'Syne',sans-serif;font-size:clamp(42px,6vw,72px);font-weight:800;line-height:1.05;letter-spacing:-1.5px;margin-bottom:20px;}
.ps-h1 em{font-style:normal;color:var(--orange);}
.hero-sub{font-size:17px;color:var(--muted);max-width:560px;margin:0 auto 48px;font-weight:300;}
.toggle-wrap{display:inline-flex;align-items:center;gap:14px;background:var(--card);border:1px solid var(--border);border-radius:14px;padding:5px;margin-bottom:64px;}
.toggle-opt{padding:10px 24px;border-radius:10px;cursor:pointer;font-size:14px;font-weight:500;color:var(--muted);transition:all .25s;user-select:none;}
.toggle-opt.active{background:var(--card2);color:var(--text);box-shadow:0 2px 8px rgba(0,0,0,.3);}
.badge-save{padding:3px 9px;background:rgba(34,216,130,.15);border-radius:100px;font-size:11px;font-weight:600;color:var(--green);}
.section-lbl{font-family:'Syne',sans-serif;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:var(--orange);margin-bottom:16px;}
.section-ttl{font-family:'Syne',sans-serif;font-size:clamp(28px,4vw,40px);font-weight:800;line-height:1.15;letter-spacing:-0.5px;margin-bottom:16px;}
.pricing-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;max-width:1100px;margin:0 auto;padding:0 48px;position:relative;z-index:1;}
.ps-card{background:var(--card);border:1px solid var(--border);border-radius:24px;padding:36px 32px;position:relative;overflow:hidden;transition:border-color .3s,transform .3s;animation:ps-fadeUp .6s ease both;}
@keyframes ps-fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
.ps-card:hover{border-color:rgba(255,91,46,0.3);transform:translateY(-4px);}
.ps-card.featured{border-color:var(--orange);background:linear-gradient(145deg,#1a1118,#16101a);}
.ps-card.featured::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,var(--orange),#FF2E7E,var(--gold));}
.card-badge{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:100px;font-size:11px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;margin-bottom:24px;}
.badge-starter{background:rgba(75,158,255,.12);color:var(--blue);}
.badge-pro{background:rgba(255,91,46,.15);color:var(--orange);}
.badge-elite{background:rgba(155,109,255,.15);color:var(--purple);}
.plan-name{font-family:'Syne',sans-serif;font-size:22px;font-weight:800;margin-bottom:6px;}
.plan-desc{font-size:13px;color:var(--muted);margin-bottom:28px;line-height:1.5;}
.price-row{display:flex;align-items:baseline;gap:4px;margin-bottom:4px;}
.currency{font-size:22px;font-weight:700;color:var(--muted);margin-top:6px;}
.amount{font-family:'Syne',sans-serif;font-size:56px;font-weight:800;line-height:1;letter-spacing:-2px;}
.period{font-size:14px;color:var(--muted);}
.price-note{font-size:12px;color:var(--dim);margin-bottom:28px;}
.divider{height:1px;background:var(--border);margin:24px 0;}
.feature-list{list-style:none;display:flex;flex-direction:column;gap:13px;margin-bottom:32px;padding:0;}
.feature-list li{display:flex;align-items:flex-start;gap:10px;font-size:14px;color:var(--muted);}
.feature-list li.included{color:var(--text);}
.feature-list li.excluded{opacity:.4;text-decoration:line-through;}
.check{width:20px;height:20px;border-radius:6px;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:11px;margin-top:1px;}
.check-yes{background:rgba(34,216,130,.15);color:var(--green);}
.check-no{background:rgba(255,255,255,.05);color:var(--dim);}
.check-star{background:rgba(255,184,48,.15);color:var(--gold);}
.plan-btn{display:block;width:100%;padding:15px;border-radius:12px;font-size:15px;font-weight:600;text-align:center;text-decoration:none;cursor:pointer;border:none;font-family:'DM Sans',sans-serif;transition:all .2s;}
.btn-outline{background:transparent;color:var(--text);border:1px solid var(--border2);}
.btn-outline:hover{background:rgba(255,255,255,.05);border-color:var(--orange);color:var(--orange);}
.btn-primary{background:var(--orange);color:#fff;}
.btn-primary:hover{background:var(--orange-light);transform:translateY(-1px);box-shadow:0 8px 24px rgba(255,91,46,.35);}
.btn-premium{background:linear-gradient(135deg,var(--purple),#5B3FD9);color:#fff;}
.btn-premium:hover{box-shadow:0 8px 24px rgba(155,109,255,.35);transform:translateY(-1px);}
.compare-row{text-align:center;padding:40px 0 0;color:var(--muted);font-size:14px;}
.compare-row a{color:var(--orange);text-decoration:none;}
.ps-section{padding:80px 48px;max-width:1200px;margin:0 auto;}
.rates-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;}
.network-card{background:var(--card);border:1px solid var(--border);border-radius:20px;padding:28px 24px;text-align:center;transition:all .3s;}
.network-card:hover{border-color:rgba(255,91,46,.2);transform:translateY(-3px);}
.network-icon{width:56px;height:56px;border-radius:16px;margin:0 auto 16px;display:flex;align-items:center;justify-content:center;font-size:26px;}
.mtn{background:rgba(255,204,0,.12);}
.airtel-bg{background:rgba(255,0,0,.1);}
.glo{background:rgba(0,196,0,.1);}
.nmobile{background:rgba(0,100,255,.1);}
.network-name{font-family:'Syne',sans-serif;font-weight:700;margin-bottom:16px;}
.rate-item{display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid var(--border);font-size:13px;}
.rate-item:last-child{border-bottom:none;}
.rate-label{color:var(--muted);}
.rate-val{font-weight:600;color:var(--green);}
.data-tabs{display:flex;gap:8px;margin-bottom:28px;flex-wrap:wrap;}
.data-tab{padding:8px 18px;border-radius:100px;cursor:pointer;font-size:13px;font-weight:500;border:1px solid var(--border);background:transparent;color:var(--muted);font-family:'DM Sans',sans-serif;transition:all .2s;}
.data-tab.active,.data-tab:hover{background:var(--orange);border-color:var(--orange);color:#fff;}
.data-plans-table{background:var(--card);border:1px solid var(--border);border-radius:20px;overflow:hidden;}
.data-table-head{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;padding:14px 24px;background:rgba(255,255,255,.03);border-bottom:1px solid var(--border);font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.8px;color:var(--muted);}
.data-row-g{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;padding:14px 24px;border-bottom:1px solid var(--border);font-size:14px;transition:background .2s;}
.data-row-g:last-child{border-bottom:none;}
.data-row-g:hover{background:rgba(255,255,255,.02);}
.data-size{font-weight:600;}
.data-valid{color:var(--muted);}
.data-price{color:var(--green);font-weight:600;}
.data-type{color:var(--muted);font-size:12px;}
.best-badge{display:inline-block;padding:2px 8px;border-radius:100px;background:rgba(255,91,46,.15);color:var(--orange);font-size:11px;font-weight:600;margin-left:8px;}
.compare-table-wrap{background:var(--card);border:1px solid var(--border);border-radius:24px;overflow:hidden;}
.compare-table{width:100%;border-collapse:collapse;}
.compare-table th,.compare-table td{padding:16px 20px;text-align:left;font-size:14px;border-bottom:1px solid var(--border);}
.compare-table tr:last-child td{border-bottom:none;}
.compare-table th{font-family:'Syne',sans-serif;font-size:13px;font-weight:700;background:rgba(255,255,255,.02);}
.th-plan{width:200px;}
.compare-table td:not(:first-child),.compare-table th:not(:first-child){text-align:center;}
.th-featured{color:var(--orange);}
.cat-row td{background:rgba(255,255,255,.02);font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:var(--muted);padding:10px 20px;}
.checkmark{color:var(--green);font-size:17px;}
.crossmark{color:var(--dim);font-size:17px;}
.faq-list{display:flex;flex-direction:column;gap:12px;}
.faq-item{background:var(--card);border:1px solid var(--border);border-radius:16px;overflow:hidden;transition:border-color .2s;}
.faq-item:hover{border-color:var(--border2);}
.faq-q{display:flex;justify-content:space-between;align-items:center;padding:20px 24px;cursor:pointer;user-select:none;font-weight:500;font-size:15px;}
.faq-icon{width:28px;height:28px;border-radius:8px;background:rgba(255,91,46,.12);color:var(--orange);display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;transition:transform .3s;}
.faq-icon.open{transform:rotate(45deg);}
.faq-a{overflow:hidden;transition:max-height .4s ease,padding .3s;color:var(--muted);font-size:14px;line-height:1.7;max-height:0;padding:0 24px;}
.faq-a.open{max-height:200px;padding-bottom:20px;}
.test-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;}
.testimonial{background:var(--card);border:1px solid var(--border);border-radius:20px;padding:28px;transition:all .3s;}
.testimonial:hover{border-color:rgba(255,91,46,.2);transform:translateY(-3px);}
.test-stars{color:var(--gold);font-size:14px;margin-bottom:14px;letter-spacing:2px;}
.test-body{font-size:14px;color:var(--muted);line-height:1.7;margin-bottom:20px;}
.test-user-row{display:flex;align-items:center;gap:12px;}
.test-avatar{width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:16px;flex-shrink:0;}
.test-name{font-weight:600;font-size:14px;}
.test-role{font-size:12px;color:var(--dim);}
.addons-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;}
.addon-card{background:var(--card);border:1px solid var(--border);border-radius:18px;padding:24px;transition:all .3s;}
.addon-card:hover{border-color:rgba(255,91,46,.2);transform:translateY(-3px);}
.addon-icon{width:48px;height:48px;border-radius:14px;background:var(--orange-glow);color:var(--orange);display:flex;align-items:center;justify-content:center;font-size:22px;margin-bottom:16px;}
.addon-name{font-weight:700;font-size:15px;margin-bottom:6px;}
.addon-desc{font-size:13px;color:var(--muted);margin-bottom:14px;line-height:1.5;}
.addon-price{font-family:'Syne',sans-serif;font-weight:800;color:var(--orange);font-size:20px;}
.pay-methods{display:flex;flex-wrap:wrap;gap:12px;align-items:center;padding:28px;background:var(--card);border:1px solid var(--border);border-radius:20px;}
.pay-badge{padding:8px 18px;border-radius:10px;background:var(--card2);border:1px solid var(--border);font-size:13px;font-weight:500;}
.cta-section{margin:0 48px 80px;padding:64px 56px;background:linear-gradient(135deg,#1a0e12,#110e1a);border:1px solid rgba(255,91,46,.2);border-radius:32px;text-align:center;position:relative;overflow:hidden;}
.cta-glow{position:absolute;top:-100px;left:50%;transform:translateX(-50%);width:500px;height:300px;background:radial-gradient(ellipse,rgba(255,91,46,.1) 0%,transparent 70%);}
.cta-title{font-family:'Syne',sans-serif;font-size:clamp(28px,4vw,44px);font-weight:800;margin-bottom:14px;}
.cta-sub{font-size:16px;color:var(--muted);margin-bottom:36px;}
.cta-btns{display:flex;gap:14px;justify-content:center;}
.btn-big{padding:16px 36px;border-radius:14px;font-size:16px;font-weight:600;text-decoration:none;transition:all .2s;display:inline-block;}
.btn-big-primary{background:var(--orange);color:#fff;}
.btn-big-primary:hover{background:var(--orange-light);transform:translateY(-2px);box-shadow:0 12px 32px rgba(255,91,46,.4);}
.btn-big-ghost{background:rgba(255,255,255,.06);color:var(--text);border:1px solid var(--border2);}
.btn-big-ghost:hover{background:rgba(255,255,255,.1);}
.trust-strip{display:flex;justify-content:center;gap:48px;padding:32px 48px;flex-wrap:wrap;}
.trust-item{text-align:center;}
.trust-val{font-family:'Syne',sans-serif;font-size:32px;font-weight:800;color:var(--orange);}
.trust-lbl{font-size:13px;color:var(--muted);margin-top:4px;}
.ps-footer{padding:28px 48px;display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--border);color:var(--dim);font-size:13px;flex-wrap:wrap;gap:12px;}
.ps-footer a{color:var(--muted);text-decoration:none;}
.ps-footer a:hover{color:var(--orange);}
@media(max-width:900px){.ps-nav{padding:16px 24px;}.ps-nav-links{display:none;}.ps-hero{padding:60px 24px 40px;}.pricing-grid,.rates-grid,.test-grid,.addons-grid{grid-template-columns:1fr;padding:0 24px;}.ps-section{padding:60px 24px;}.cta-section{margin:0 24px 60px;padding:40px 28px;}.cta-btns{flex-direction:column;align-items:stretch;}.trust-strip{gap:28px;padding:24px;}.ps-footer{padding:20px 24px;flex-direction:column;align-items:flex-start;}.data-table-head,.data-row-g{grid-template-columns:2fr 1fr 1fr 1fr;}}
`;

// ── Component ─────────────────────────────────────────────

export default function PricingPage() {
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");
  const [activeNetwork, setActiveNetwork] = useState<string>("mtn");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const proPrice = billing === "monthly" ? "3,500" : "2,800";
  const elitePrice = billing === "monthly" ? "8,500" : "6,800";
  const priceNote = billing === "monthly" ? "Per month · Billed monthly" : "Per month · Billed annually";

  return (
    <>
      <SEO
        title="DataSmart Pricing 2025 | Nigeria's Cheapest VTU Rates – Data, Airtime & Bills"
        description="DataSmart has Nigeria's most affordable VTU rates. MTN 1GB at ₦270, Airtel 2GB at ₦520, instant airtime top-up, DSTV and GOtv subscriptions. Free plan available. Pro resellers earn up to 5% on every transaction."
        canonical="https://datasmart.com.ng/pricing"
        keywords="DataSmart pricing, cheapest data bundle Nigeria 2025, VTU rates Nigeria, MTN data price, Airtel data cheap, Glo data bundle price, cheapest airtime Nigeria, VTU reseller rates, data reseller profit Nigeria, DataSmart free plan, DataSmart pro plan"
        schema={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "DataSmart Pricing – Nigeria's Cheapest VTU Rates 2025",
            url: "https://datasmart.com.ng/pricing",
            description: "Nigeria's most affordable VTU rates for data bundles, airtime, cable TV and bill payments. Free to start.",
            breadcrumb: { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: "https://datasmart.com.ng" }, { "@type": "ListItem", position: 2, name: "Pricing", item: "https://datasmart.com.ng/pricing" }] }
          },
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: "DataSmart VTU Pricing Plans Nigeria",
            provider: { "@type": "Organization", name: "DataSmart", url: "https://datasmart.com.ng" },
            serviceType: "Virtual Top-Up Platform",
            areaServed: { "@type": "Country", name: "Nigeria" },
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: "DataSmart Plans",
              itemListElement: [
                { "@type": "Offer", name: "Free Plan", price: "0", priceCurrency: "NGN", description: "Free VTU account — buy data, airtime and pay bills at standard rates" },
                { "@type": "Offer", name: "Pro Reseller Plan", price: "3500", priceCurrency: "NGN", description: "5% bonus on airtime, SME data at 70% market price, manage up to 50 sub-resellers" },
                { "@type": "Offer", name: "Elite Business Plan", price: "8500", priceCurrency: "NGN", description: "Absolute best VTU rates, unlimited sub-resellers, API access, white-label branding" },
              ]
            }
          }
        ]}
      />
      <style>{STYLES}</style>
      <div className="ps-body">
        <div className="ps-noise" />

        {/* Nav */}
        <nav className="ps-nav">
          <a href="#" className="ps-logo">
            <div className="logo-icon">⚡</div>
            Pay<span>Star</span>
          </a>
          <div className="ps-nav-links">
            <a href="#pricing" className="active">Pricing</a>
            <a href="#data">Data Plans</a>
            <a href="#compare">Compare</a>
            <a href="#faq">FAQ</a>
            <Link to="/reseller">Start a VTU Business</Link>
          </div>
          <Link to="/accounts/create/" className="ps-nav-cta">Get Started Free</Link>
        </nav>

        {/* Hero */}
        <div className="ps-hero">
          <div className="hero-glow" />
          <div className="hero-tag"><span className="hero-dot" />Simple, transparent pricing</div>
          <h1 className="ps-h1">Recharge Cheaper.<br /><em>Earn More.</em></h1>
          <p className="hero-sub">Nigeria's most trusted VTU platform. Buy airtime, data, cable TV, electricity and earn cashback — all in one place.</p>
          <div className="toggle-wrap">
            <div className={`toggle-opt ${billing === "monthly" ? "active" : ""}`} onClick={() => setBilling("monthly")}>Monthly</div>
            <div className={`toggle-opt ${billing === "annual" ? "active" : ""}`} onClick={() => setBilling("annual")}>Annual <span className="badge-save">Save 20%</span></div>
          </div>
        </div>

        {/* Pricing cards */}
        <div className="pricing-grid">
          {/* Free */}
          <div className="ps-card" style={{ animationDelay: ".1s" }}>
            <div className="card-badge badge-starter">🟦 Starter</div>
            <div className="plan-name">Free</div>
            <div className="plan-desc">For individuals who just need to recharge quickly and earn a little back.</div>
            <div className="price-row"><span className="currency">₦</span><span className="amount">0</span></div>
            <div className="price-note">Forever free · No credit card needed</div>
            <div className="divider" />
            <ul className="feature-list">
              {[["check-yes","All networks: MTN, Airtel, Glo, 9mobile"],["check-yes","Instant airtime at standard rates"],["check-yes","Data plans — SME & Direct"],["check-yes","DSTV, GOTV, Startimes"],["check-yes","Electricity (NEPA) bills"],["check-yes","2% cashback on airtime"],["check-yes","₦200 welcome bonus"],].map(([c, t]) => <li key={t as string} className="included"><span className={`check ${c}`}>{c === "check-yes" ? "✓" : "✗"}</span>{t}</li>)}
              {[["check-no","Reseller discounts"],["check-no","API access"],["check-no","Sub-reseller management"],["check-no","Bulk purchase discounts"]].map(([c, t]) => <li key={t as string} className="excluded"><span className={`check ${c}`}>✗</span>{t}</li>)}
            </ul>
            <a href="#" className="plan-btn btn-outline">Create Free Account</a>
          </div>

          {/* Pro */}
          <div className="ps-card featured" style={{ animationDelay: ".2s" }}>
            <div className="card-badge badge-pro">🔥 Most Popular</div>
            <div className="plan-name">Pro Reseller</div>
            <div className="plan-desc">For entrepreneurs making real income from VTU. Lowest rates, highest margins.</div>
            <div className="price-row"><span className="currency">₦</span><span className="amount">{proPrice}</span></div>
            <div className="price-note">{priceNote}</div>
            <div className="divider" />
            <ul className="feature-list">
              {[["check-yes","Everything in Free, plus:"],["check-yes","5% bonus on airtime (sell at face value)"],["check-yes","SME data at 70% of market price"],["check-yes","Cable TV at cost + ₦100 profit/sub"],["check-yes","Manage up to 50 sub-resellers"],["check-yes","Auto-funded wallet (bank transfer)"],["check-yes","Transaction history & reports"],["check-yes","Branded dashboard (your name)"],["check-star","WhatsApp transaction bot"],["check-star","Priority support (1hr response)"]].map(([c, t]) => <li key={t as string} className="included"><span className={`check ${c}`}>{c === "check-star" ? "★" : "✓"}</span>{t}</li>)}
              {[["check-no","API access"],["check-no","Unlimited sub-resellers"]].map(([c, t]) => <li key={t as string} className="excluded"><span className={`check ${c}`}>✗</span>{t}</li>)}
            </ul>
            <a href="#" className="plan-btn btn-primary">Start Pro — ₦{proPrice}/mo</a>
          </div>

          {/* Elite */}
          <div className="ps-card" style={{ animationDelay: ".3s" }}>
            <div className="card-badge badge-elite">💎 Elite</div>
            <div className="plan-name">Elite Business</div>
            <div className="plan-desc">For businesses doing heavy volume or building their own VTU brand on top of DataSmart.</div>
            <div className="price-row"><span className="currency">₦</span><span className="amount">{elitePrice}</span></div>
            <div className="price-note">{priceNote}</div>
            <div className="divider" />
            <ul className="feature-list">
              {[["check-yes","Everything in Pro, plus:"],["check-yes","Absolute best VTU rates in Nigeria"],["check-yes","Full REST API access + webhooks"],["check-yes","Unlimited sub-resellers"],["check-yes","Bulk recharge (CSV upload)"],["check-yes","Custom domain (yourname.com)"],["check-yes","White-label branding"],["check-star","Dedicated account manager"],["check-star","Monthly profit report"],["check-star","Paystack integration for customers"],["check-star","SLA: 99.9% uptime guarantee"]].map(([c, t]) => <li key={t as string} className="included"><span className={`check ${c}`}>{c === "check-star" ? "★" : "✓"}</span>{t}</li>)}
            </ul>
            <a href="#" className="plan-btn btn-premium">Get Elite — ₦{elitePrice}/mo</a>
          </div>
        </div>
        <div className="compare-row"><a href="#compare">See full feature comparison ↓</a></div>

        {/* Trust strip */}
        <div style={{ maxWidth: 1100, margin: "64px auto 0", padding: "0 48px" }}>
          <div className="trust-strip" style={{ borderRadius: 20, border: "1px solid var(--border)" }}>
            {[["47k+","Active Users"],["₦2.1B+","Transactions Processed"],["99.97%","Uptime SLA"],["4 secs","Avg Transaction Time"],["3,200+","Resellers Earning Daily"]].map(([v, l]) => (
              <div className="trust-item" key={l}><div className="trust-val">{v}</div><div className="trust-lbl">{l}</div></div>
            ))}
          </div>
        </div>

        {/* Airtime rates */}
        <div className="ps-section" id="pricing">
          <div className="section-lbl">Airtime Discount Rates</div>
          <div className="section-ttl">Buy Less. Earn More.<br />On Every Network.</div>
          <p style={{ color: "var(--muted)", marginBottom: 36, maxWidth: 500 }}>You buy at our discounted rate and sell at face value — the difference is your profit. Instant, automated, zero risk.</p>
          <div className="rates-grid">
            {[
              { icon: "🟡", cls: "mtn", name: "MTN Nigeria", rates: [["Free tier","Standard"],["Pro tier","95% face value"],["Elite tier","93.5% face value"],["Min. buy","₦50"]] },
              { icon: "🔴", cls: "airtel-bg", name: "Airtel Nigeria", rates: [["Free tier","Standard"],["Pro tier","95% face value"],["Elite tier","93.5% face value"],["Min. buy","₦50"]] },
              { icon: "🟢", cls: "glo", name: "Glo Nigeria", rates: [["Free tier","Standard"],["Pro tier","95.5% face value"],["Elite tier","94% face value"],["Min. buy","₦50"]] },
              { icon: "🔵", cls: "nmobile", name: "9mobile (Etisalat)", rates: [["Free tier","Standard"],["Pro tier","95% face value"],["Elite tier","93.5% face value"],["Min. buy","₦50"]] },
            ].map(n => (
              <div className="network-card" key={n.name}>
                <div className={`network-icon ${n.cls}`}>{n.icon}</div>
                <div className="network-name">{n.name}</div>
                {n.rates.map(([l, v]) => <div className="rate-item" key={l}><span className="rate-label">{l}</span><span className="rate-val">{v}</span></div>)}
              </div>
            ))}
          </div>
          <p style={{ marginTop: 20, fontSize: 13, color: "var(--dim)" }}>* Rates update weekly. Elite members get price-lock guarantee for 30 days on confirmed orders.</p>
        </div>

        {/* Data plans */}
        <div className="ps-section" id="data">
          <div className="section-lbl">Data Plans</div>
          <div className="section-ttl">SME & Corporate Data<br />at Unbeatable Prices.</div>
          <p style={{ color: "var(--muted)", marginBottom: 28, maxWidth: 500 }}>Our SME data rates are 20-40% cheaper than buying directly. No throttle. No expiry tricks.</p>
          <div className="data-tabs">
            {[["mtn","MTN Data"],["airtel","Airtel Data"],["glo","Glo Data"],["9mobile","9mobile Data"]].map(([key, label]) => (
              <button key={key} className={`data-tab ${activeNetwork === key ? "active" : ""}`} onClick={() => setActiveNetwork(key)}>{label}</button>
            ))}
          </div>
          <div className="data-plans-table">
            <div className="data-table-head"><span>Size</span><span>Validity</span><span>Our Price</span><span>Type</span></div>
            {(networkData[activeNetwork] || networkData.mtn).map(([size, valid, price, type, best, pop]) => (
              <div className="data-row-g" key={size}>
                <span className="data-size">{size}</span>
                <span className="data-valid">{valid}</span>
                <span className="data-price">{price}{best && <span className="best-badge">Best Value</span>}{pop && <span className="best-badge">Popular</span>}</span>
                <span className="data-type">{type}</span>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 12, fontSize: 13, color: "var(--dim)" }}>* SME data works on all phones. Corporate data = direct from network. Pro & Elite subscribers get an extra 5% off.</p>
        </div>

        {/* Bills */}
        <div className="ps-section">
          <div className="section-lbl">Bills & Subscriptions</div>
          <div className="section-ttl">Pay Every Bill in Nigeria.<br />From One Wallet.</div>
          <div className="addons-grid">
            {[["📺","Cable TV","DSTV, GOTV, Startimes — all bouquets, instant activation. Pay at cost + your markup.","From ₦2,150"],["⚡","Electricity","NEPA/PHCN tokens for all DisCos. IKEDC, EKEDC, EEDC, AEDC and more. Instant token delivery.","Any amount"],["🎓","WAEC / NECO / NABTEB","Result checker PINs delivered instantly to your phone.","₦850 / PIN"],["🏠","NIN Slip Printing","NIMC NIN slip retrieval. Download and print with one click.","₦250 / slip"],["🚗","Vehicle Registration","Lagos and Abuja vehicle renewal stickers and remita payments.","At cost"],["💳","International Airtime","Send airtime to family abroad — UK, USA, Canada, Europe, Ghana, Kenya.","Live FX rates"]].map(([icon, name, desc, price]) => (
              <div className="addon-card" key={name as string}>
                <div className="addon-icon">{icon}</div>
                <div className="addon-name">{name}</div>
                <div className="addon-desc">{desc}</div>
                <div className="addon-price">{price}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Add-ons */}
        <div className="ps-section">
          <div className="section-lbl">Power-Ups</div>
          <div className="section-ttl">Upgrade Your Business<br />with Add-ons.</div>
          <div className="addons-grid">
            {[["🤖","WhatsApp Bot","Your customers send a WhatsApp message and get instant recharge. No app download needed.","₦1,500","/mo"],["🔌","API Access","Integrate DataSmart into your own website or app. REST API, sandbox, webhooks, SDKs.","₦2,500","/mo"],["🌐","Custom Domain","Serve your reseller portal from yourname.com. SSL included. DNS handled for you.","₦1,000","/mo"],["📊","Advanced Analytics","See which sub-reseller earns you the most. Daily/weekly profit reports. CSV exports.","₦800","/mo"],["💬","SMS Notifications","Auto-SMS to your customers confirming every transaction. Build trust automatically.","₦5","/SMS"],["🔒","Transaction Insurance","Failed transactions refunded in 30 seconds guaranteed. Zero loss, zero stress.","Included in Elite",""]].map(([icon, name, desc, price, per]) => (
              <div className="addon-card" key={name as string}>
                <div className="addon-icon">{icon}</div>
                <div className="addon-name">{name}</div>
                <div className="addon-desc">{desc}</div>
                <div className="addon-price">{price}<span style={{ fontSize: 14, fontWeight: 400, color: "var(--muted)" }}>{per}</span></div>
              </div>
            ))}
          </div>
        </div>

        {/* Compare table */}
        <div className="ps-section" id="compare">
          <div className="section-lbl">Feature Comparison</div>
          <div className="section-ttl">Everything, Side by Side.</div>
          <div className="compare-table-wrap">
            <table className="compare-table">
              <thead>
                <tr>
                  <th className="th-plan">Feature</th>
                  <th>Free</th>
                  <th className="th-featured">Pro ₦{proPrice}/mo</th>
                  <th>Elite ₦{elitePrice}/mo</th>
                </tr>
              </thead>
              <tbody>
                <tr className="cat-row"><td colSpan={4}>Core Services</td></tr>
                {[["All network airtime (MTN, Airtel, Glo, 9mobile)","✓","✓","✓"],["Data bundles (SME + Direct)","✓","✓","✓"],["Cable TV subscriptions","✓","✓","✓"],["Electricity tokens","✓","✓","✓"],["Exam result checkers","✓","✓","✓"]].map(([f, a, b, c]) => <tr key={f as string}><td>{f}</td><td><span className="checkmark">{a}</span></td><td><span className="checkmark">{b}</span></td><td><span className="checkmark">{c}</span></td></tr>)}
                <tr className="cat-row"><td colSpan={4}>Pricing & Earnings</td></tr>
                {[["Airtime cashback","2%","5%","6.5%"],["SME data discount vs market","Standard","Up to 30% off","Up to 40% off"],["Rate-lock guarantee","✗","7 days","30 days"],["Bulk purchase discounts","✗","✓","✓"]].map(([f, a, b, c]) => <tr key={f as string}><td>{f}</td><td>{a === "✗" ? <span className="crossmark">✗</span> : a === "✓" ? <span className="checkmark">✓</span> : a}</td><td>{b === "✗" ? <span className="crossmark">✗</span> : b === "✓" ? <span className="checkmark">✓</span> : b}</td><td>{c === "✗" ? <span className="crossmark">✗</span> : c === "✓" ? <span className="checkmark">✓</span> : c}</td></tr>)}
                <tr className="cat-row"><td colSpan={4}>Reseller Features</td></tr>
                {[["Sub-resellers","0","Up to 50","Unlimited"],["Sub-reseller price control","✗","✓","✓"],["Branded reseller dashboard","✗","✓","✓"],["Custom domain","✗","Add-on ₦1k","✓ Included"],["White-label (no DataSmart branding)","✗","✗","✓"],["Bulk CSV recharge upload","✗","✗","✓"]].map(([f, a, b, c]) => <tr key={f as string}><td>{f}</td><td>{a === "✗" ? <span className="crossmark">✗</span> : a === "✓" ? <span className="checkmark">✓</span> : a}</td><td>{b === "✗" ? <span className="crossmark">✗</span> : b === "✓" ? <span className="checkmark">✓</span> : b}</td><td>{c === "✗" ? <span className="crossmark">✗</span> : c.startsWith("✓") ? <span className="checkmark">✓</span> : c}</td></tr>)}
                <tr className="cat-row"><td colSpan={4}>Support & SLA</td></tr>
                {[["Support channel","Email (24hr)","WhatsApp (1hr)","Dedicated manager"],["Uptime SLA","Best effort","99.5%","99.9%"],["Failed transaction refund","Up to 24hrs","Up to 2hrs","30 seconds"],["Monthly profit report","✗","✗","✓"]].map(([f, a, b, c]) => <tr key={f as string}><td>{f}</td><td>{a === "✗" ? <span className="crossmark">✗</span> : a}</td><td>{b === "✗" ? <span className="crossmark">✗</span> : b}</td><td>{c === "✗" ? <span className="crossmark">✗</span> : c === "✓" ? <span className="checkmark">✓</span> : c}</td></tr>)}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payment methods */}
        <div className="ps-section" style={{ paddingTop: 0 }}>
          <div className="section-lbl">Payment Methods</div>
          <div className="section-ttl">Fund Your Wallet<br />Your Way.</div>
          <div className="pay-methods">
            {["🏦 Bank Transfer","💳 Debit Card (Paystack)","📱 USSD (*737#, *901#...)","🏧 ATM (NIBSS)","📲 Opay / Palmpay","🏛 GTBank QR","🔄 Wallet-to-Wallet","📊 Bank POS"].map(m => <div className="pay-badge" key={m}>{m}</div>)}
          </div>
          <p style={{ marginTop: 16, fontSize: 13, color: "var(--dim)" }}>Funds are credited to your DataSmart wallet within 60 seconds of bank confirmation. No hidden charges on deposits.</p>
        </div>

        {/* Testimonials */}
        <div className="ps-section" style={{ paddingTop: 0 }}>
          <div className="section-lbl">What Our Resellers Say</div>
          <div className="section-ttl">Real People.<br />Real Earnings.</div>
          <div className="test-grid">
            {testimonials.map(t => (
              <div className="testimonial" key={t.name}>
                <div className="test-stars">★★★★★</div>
                <div className="test-body">"{t.body}"</div>
                <div className="test-user-row">
                  <div className="test-avatar" style={{ background: t.gradient }}>{t.initials}</div>
                  <div><div className="test-name">{t.name}</div><div className="test-role">{t.role}</div></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="ps-section" id="faq">
          <div className="section-lbl">Frequently Asked Questions</div>
          <div className="section-ttl">Got Questions?<br />We've Got Answers.</div>
          <div className="faq-list">
            {faqs.map((f, i) => (
              <div className="faq-item" key={i}>
                <div className="faq-q" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                  {f.q}
                  <span className={`faq-icon ${openFaq === i ? "open" : ""}`}>+</span>
                </div>
                <div className={`faq-a ${openFaq === i ? "open" : ""}`}>{f.a}</div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="cta-section">
          <div className="cta-glow" />
          <div className="cta-title" style={{ position: "relative" }}>Start Earning Today.<br />No Experience Needed.</div>
          <div className="cta-sub" style={{ position: "relative" }}>Join 47,000+ Nigerians already earning daily from VTU. Free account. Instant activation.</div>
          <div className="cta-btns" style={{ position: "relative" }}>
            <Link to="/accounts/create/" className="btn-big btn-big-primary">Create Free Account →</Link>
            <a href="#pricing" className="btn-big btn-big-ghost">Compare Plans</a>
          </div>
        </div>

        {/* Footer */}
        <footer className="ps-footer">
          <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 17, color: "var(--text)" }}>Pay<span style={{ color: "var(--orange)" }}>Star</span></div>
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            <a href="/">Home</a><a href="#pricing">Pricing</a><Link to="/reseller">Own a VTU Business</Link>
            <a href="#">API Docs</a><a href="#">Privacy Policy</a><a href="#">Terms</a>
            <a href="mailto:support@datasmart.ng">Contact</a>
          </div>
          <div>© 2025 DataSmart. Built with ❤️ in Nigeria.</div>
        </footer>
      </div>
    </>
  );
}
