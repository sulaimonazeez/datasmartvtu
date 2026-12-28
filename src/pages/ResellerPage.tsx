import SEO from "../components/ui/seo.jsx";
import { useState, FormEvent } from "react";
import { Link } from "react-router-dom";

const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Clash+Display:wght@400;500;600;700&family=Cabinet+Grotesk:wght@300;400;500;700;800&display=swap');
:root{--bg:#070810;--card:#0D0D1A;--card2:#111128;--border:rgba(255,255,255,0.06);--border2:rgba(255,255,255,0.12);--orange:#FF5B2E;--orange2:#FF7A50;--gold:#FFB830;--green:#22D882;--blue:#4B9EFF;--purple:#9B6DFF;--text:#EEECf5;--muted:#7A7890;--dim:#3D3B52;--font-head:'Clash Display','Syne',sans-serif;--font-body:'Cabinet Grotesk','DM Sans',sans-serif;}
.rs-body{background:var(--bg);color:var(--text);font-family:var(--font-body);font-size:15px;line-height:1.65;overflow-x:hidden;min-height:100vh;}
.rs-body *{box-sizing:border-box;}
.rs-noise{position:fixed;inset:0;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)' opacity='0.025'/%3E%3C/svg%3E");pointer-events:none;z-index:0;opacity:.5;}
.rs-nav{position:sticky;top:0;z-index:200;display:flex;align-items:center;justify-content:space-between;padding:18px 48px;background:rgba(7,8,16,0.9);backdrop-filter:blur(24px);border-bottom:1px solid var(--border);}
.rs-logo{display:flex;align-items:center;gap:10px;font-family:var(--font-head);font-size:22px;font-weight:700;color:var(--text);text-decoration:none;}
.rs-logo em{font-style:normal;color:var(--orange);}
.logo-icon{width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,var(--orange),#FF2E7E);display:flex;align-items:center;justify-content:center;font-size:18px;}
.rs-nav-links{display:flex;align-items:center;gap:28px;}
.rs-nav-links a{color:var(--muted);text-decoration:none;font-size:14px;font-weight:500;transition:color .2s;}
.rs-nav-links a:hover{color:var(--text);}
.rs-cta{padding:10px 22px;background:var(--orange);color:#fff;border-radius:10px;font-size:14px;font-weight:600;text-decoration:none;transition:all .2s;}
.rs-cta:hover{background:var(--orange2);transform:translateY(-1px);}
.rs-hero{min-height:92vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:80px 48px;text-align:center;position:relative;overflow:hidden;}
.hero-bg-mesh{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 80% 50% at 50% -10%,rgba(255,91,46,.08) 0%,transparent 60%),radial-gradient(ellipse 50% 60% at 80% 50%,rgba(155,109,255,.06) 0%,transparent 50%),radial-gradient(ellipse 50% 60% at 20% 60%,rgba(75,158,255,.05) 0%,transparent 50%);}
.hero-label{display:inline-flex;align-items:center;gap:8px;padding:7px 16px;border-radius:100px;background:rgba(255,91,46,.1);border:1px solid rgba(255,91,46,.25);font-size:13px;font-weight:500;color:var(--orange);margin-bottom:28px;position:relative;}
.live-dot{width:7px;height:7px;border-radius:50%;background:var(--orange);animation:rs-pulse 2s infinite;}
@keyframes rs-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(.8)}}
.rs-h1{font-family:var(--font-head);font-size:clamp(42px,7vw,82px);font-weight:700;line-height:1.03;letter-spacing:-2px;margin-bottom:24px;position:relative;}
.rs-h1 em{font-style:normal;color:var(--orange);}
.rs-h1 .line2{color:var(--muted);font-weight:500;}
.rs-hero-sub{font-size:18px;color:var(--muted);max-width:580px;font-weight:300;margin-bottom:44px;position:relative;}
.rs-ctas{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;position:relative;margin-bottom:60px;}
.btn-hero-primary{padding:16px 36px;background:var(--orange);color:#fff;border-radius:14px;font-size:16px;font-weight:700;text-decoration:none;transition:all .2s;font-family:var(--font-body);}
.btn-hero-primary:hover{background:var(--orange2);transform:translateY(-2px);box-shadow:0 12px 40px rgba(255,91,46,.4);}
.btn-hero-ghost{padding:16px 36px;border:1px solid var(--border2);color:var(--text);border-radius:14px;font-size:16px;font-weight:600;text-decoration:none;transition:all .2s;background:rgba(255,255,255,.04);}
.btn-hero-ghost:hover{background:rgba(255,255,255,.08);}
.hero-preview{position:relative;max-width:700px;width:100%;background:var(--card);border:1px solid var(--border);border-radius:20px;overflow:hidden;box-shadow:0 40px 80px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.05);}
.preview-bar{display:flex;align-items:center;gap:8px;padding:14px 20px;background:rgba(255,255,255,.03);border-bottom:1px solid var(--border);}
.dot{width:11px;height:11px;border-radius:50%;}
.preview-screen{padding:24px;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;}
.ps-stat{background:var(--card2);border:1px solid var(--border);border-radius:12px;padding:16px;}
.ps-stat-val{font-family:var(--font-head);font-size:22px;font-weight:700;}
.ps-stat-lbl{font-size:11px;color:var(--muted);margin-top:4px;}
.preview-trans{grid-column:span 4;background:var(--card2);border:1px solid var(--border);border-radius:12px;overflow:hidden;}
.trans-row{display:flex;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid var(--border);font-size:13px;}
.trans-row:last-child{border-bottom:none;}
.trans-icon{width:32px;height:32px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0;}
.trans-info{flex:1;}
.trans-name{font-weight:600;}
.trans-sub{color:var(--muted);font-size:12px;}
.trans-amt{font-weight:700;color:var(--green);}
.trans-dot{width:8px;height:8px;border-radius:50%;background:var(--green);animation:rs-pulse 2s infinite;}
.rs-section{padding:80px 48px;max-width:1200px;margin:0 auto;}
.section-lbl{font-family:var(--font-head);font-size:11px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:var(--orange);margin-bottom:14px;}
.section-ttl{font-family:var(--font-head);font-size:clamp(30px,4vw,48px);font-weight:700;line-height:1.1;letter-spacing:-1px;margin-bottom:16px;}
.section-sub{font-size:17px;color:var(--muted);max-width:520px;font-weight:300;margin-bottom:48px;}
.why-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;}
.why-card{background:var(--card);border:1px solid var(--border);border-radius:20px;padding:32px 28px;transition:all .3s;position:relative;overflow:hidden;}
.why-card::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:transparent;transition:background .3s;}
.why-card:hover{border-color:rgba(255,91,46,.25);transform:translateY(-4px);}
.why-card:hover::before{background:linear-gradient(90deg,var(--orange),transparent);}
.why-icon{width:52px;height:52px;border-radius:16px;background:rgba(255,91,46,.1);color:var(--orange);display:flex;align-items:center;justify-content:center;font-size:24px;margin-bottom:20px;}
.why-title{font-family:var(--font-head);font-weight:700;font-size:18px;margin-bottom:10px;}
.why-desc{font-size:14px;color:var(--muted);line-height:1.65;}
.get-grid{display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:start;}
.get-list{display:flex;flex-direction:column;gap:16px;}
.get-item{display:flex;align-items:flex-start;gap:16px;background:var(--card);border:1px solid var(--border);border-radius:16px;padding:20px 22px;transition:all .3s;}
.get-item:hover{border-color:rgba(255,91,46,.2);}
.get-num{width:32px;height:32px;border-radius:10px;flex-shrink:0;background:var(--orange);color:#fff;display:flex;align-items:center;justify-content:center;font-family:var(--font-head);font-size:14px;font-weight:700;margin-top:2px;}
.get-text-title{font-weight:700;font-size:15px;margin-bottom:4px;}
.get-text-desc{font-size:13px;color:var(--muted);line-height:1.5;}
.get-visual{background:var(--card);border:1px solid var(--border);border-radius:20px;padding:28px;height:100%;display:flex;flex-direction:column;gap:16px;}
.mockup-browser{background:var(--card2);border:1px solid var(--border);border-radius:14px;overflow:hidden;}
.mb-bar{display:flex;align-items:center;gap:8px;padding:10px 16px;background:rgba(255,255,255,.03);border-bottom:1px solid var(--border);}
.mb-url{flex:1;background:rgba(255,255,255,.05);border-radius:6px;padding:4px 10px;font-size:12px;color:var(--muted);text-align:center;}
.mb-content{padding:16px;display:flex;flex-direction:column;gap:8px;}
.mb-row{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.04);border-radius:8px;padding:10px 12px;}
.mb-icon{width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0;}
.mb-text{flex:1;font-size:12px;}
.mb-price{font-size:13px;font-weight:700;color:var(--green);}
.reseller-plans{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;}
.r-plan{background:var(--card);border:1px solid var(--border);border-radius:24px;padding:32px;position:relative;overflow:hidden;transition:all .3s;}
.r-plan:hover{border-color:rgba(255,91,46,.3);transform:translateY(-4px);}
.r-plan.r-featured{border-color:var(--orange);background:linear-gradient(145deg,#1a0e0a,#16101a);}
.r-plan.r-featured::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,var(--orange),var(--gold),var(--purple));}
.r-label{display:inline-block;padding:5px 12px;border-radius:100px;font-size:11px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;margin-bottom:20px;}
.r-label-starter{background:rgba(75,158,255,.12);color:var(--blue);}
.r-label-white{background:rgba(255,91,46,.15);color:var(--orange);}
.r-label-custom{background:rgba(155,109,255,.15);color:var(--purple);}
.r-name{font-family:var(--font-head);font-size:22px;font-weight:700;margin-bottom:6px;}
.r-desc{font-size:13px;color:var(--muted);margin-bottom:24px;line-height:1.5;}
.r-price{font-family:var(--font-head);font-size:42px;font-weight:700;letter-spacing:-1px;margin-bottom:4px;line-height:1;}
.r-price span{font-size:16px;color:var(--muted);letter-spacing:0;}
.r-period{font-size:12px;color:var(--dim);margin-bottom:24px;}
.r-divider{height:1px;background:var(--border);margin:20px 0;}
.r-features{list-style:none;display:flex;flex-direction:column;gap:11px;margin-bottom:28px;padding:0;}
.r-features li{display:flex;gap:10px;font-size:14px;color:var(--muted);}
.r-features li.on{color:var(--text);}
.r-check{width:18px;height:18px;border-radius:5px;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:10px;margin-top:2px;}
.rc-y{background:rgba(34,216,130,.15);color:var(--green);}
.rc-n{background:rgba(255,255,255,.05);color:var(--dim);}
.r-btn{display:block;width:100%;padding:14px;border-radius:12px;font-size:15px;font-weight:700;text-align:center;text-decoration:none;border:none;font-family:var(--font-body);cursor:pointer;transition:all .2s;}
.r-btn-outline{background:transparent;color:var(--text);border:1px solid var(--border2);}
.r-btn-outline:hover{border-color:var(--orange);color:var(--orange);}
.r-btn-primary{background:var(--orange);color:#fff;}
.r-btn-primary:hover{background:var(--orange2);box-shadow:0 8px 24px rgba(255,91,46,.35);transform:translateY(-1px);}
.r-btn-custom{background:linear-gradient(135deg,var(--purple),#4B24C9);color:#fff;}
.r-btn-custom:hover{box-shadow:0 8px 24px rgba(155,109,255,.35);transform:translateY(-1px);}
.steps-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:0;position:relative;}
.steps-grid::before{content:'';position:absolute;top:40px;left:10%;right:10%;height:1px;background:linear-gradient(90deg,transparent,var(--border2),transparent);}
.step-item{text-align:center;padding:0 16px;}
.step-num{width:64px;height:64px;border-radius:20px;margin:0 auto 20px;background:var(--card);border:2px solid var(--border2);display:flex;align-items:center;justify-content:center;font-family:var(--font-head);font-size:24px;font-weight:700;position:relative;z-index:1;transition:all .3s;}
.step-item:hover .step-num{border-color:var(--orange);color:var(--orange);}
.step-title{font-weight:700;font-size:16px;margin-bottom:8px;}
.step-desc{font-size:13px;color:var(--muted);line-height:1.6;}
.form-section-wrap{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:start;max-width:1100px;margin:0 auto;padding:80px 48px;}
.form-left h2{font-family:var(--font-head);font-size:clamp(28px,3.5vw,44px);font-weight:700;line-height:1.1;margin-bottom:16px;letter-spacing:-.5px;}
.form-left p{font-size:15px;color:var(--muted);margin-bottom:32px;line-height:1.7;}
.form-benefits{display:flex;flex-direction:column;gap:14px;}
.form-benefit{display:flex;align-items:flex-start;gap:12px;}
.benefit-icon{width:36px;height:36px;border-radius:10px;flex-shrink:0;background:rgba(255,91,46,.1);color:var(--orange);display:flex;align-items:center;justify-content:center;font-size:17px;}
.benefit-text strong{display:block;font-size:14px;margin-bottom:2px;}
.benefit-text span{font-size:13px;color:var(--muted);}
.form-card{background:var(--card);border:1px solid var(--border);border-radius:24px;padding:36px;}
.form-card h3{font-family:var(--font-head);font-size:22px;font-weight:700;margin-bottom:6px;}
.form-card p{font-size:13px;color:var(--muted);margin-bottom:28px;}
.form-group{margin-bottom:18px;}
.form-label{display:block;font-size:13px;font-weight:600;color:var(--muted);margin-bottom:7px;}
.form-input,.form-select,.form-textarea{width:100%;padding:12px 16px;background:var(--card2);border:1px solid var(--border2);border-radius:10px;color:var(--text);font-size:14px;font-family:var(--font-body);outline:none;transition:border-color .2s;}
.form-input:focus,.form-select:focus,.form-textarea:focus{border-color:var(--orange);box-shadow:0 0 0 3px rgba(255,91,46,.1);}
.form-input::placeholder,.form-textarea::placeholder{color:var(--dim);}
.form-select option{background:var(--card2);}
.form-textarea{resize:vertical;min-height:100px;}
.form-submit{width:100%;padding:15px;background:var(--orange);color:#fff;border:none;border-radius:12px;font-size:16px;font-weight:700;font-family:var(--font-body);cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:8px;}
.form-submit:hover{background:var(--orange2);transform:translateY(-1px);box-shadow:0 10px 32px rgba(255,91,46,.4);}
.form-submit:disabled{opacity:.6;cursor:not-allowed;transform:none;}
.form-note{font-size:12px;color:var(--dim);text-align:center;margin-top:14px;}
.form-success{text-align:center;padding:32px;}
.success-icon{width:72px;height:72px;border-radius:50%;background:rgba(34,216,130,.12);color:var(--green);display:flex;align-items:center;justify-content:center;font-size:32px;margin:0 auto 20px;}
.form-success h4{font-family:var(--font-head);font-size:22px;font-weight:700;margin-bottom:8px;}
.form-success p{font-size:14px;color:var(--muted);}
.test-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;}
.test-card{background:var(--card);border:1px solid var(--border);border-radius:20px;padding:28px;transition:all .3s;}
.test-card:hover{border-color:rgba(255,91,46,.2);transform:translateY(-3px);}
.test-stars{color:var(--gold);font-size:13px;letter-spacing:2px;margin-bottom:14px;}
.test-quote{font-size:14px;color:var(--muted);line-height:1.7;margin-bottom:20px;}
.test-user{display:flex;align-items:center;gap:12px;}
.test-av{width:42px;height:42px;border-radius:12px;flex-shrink:0;background:linear-gradient(135deg,var(--orange),#FF2E7E);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:17px;}
.test-name{font-weight:700;font-size:14px;}
.test-rev{font-size:12px;color:var(--green);font-weight:600;}
.rs-cta-section{margin:0 48px 80px;padding:64px;background:linear-gradient(135deg,#120a08,#0e0814,#080c1a);border:1px solid rgba(255,91,46,.2);border-radius:32px;text-align:center;position:relative;overflow:hidden;}
.cta-mesh{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 60% 50% at 30% 50%,rgba(255,91,46,.06) 0%,transparent 60%),radial-gradient(ellipse 50% 60% at 70% 50%,rgba(155,109,255,.05) 0%,transparent 50%);}
.cta-label{display:inline-block;padding:6px 14px;border-radius:100px;background:rgba(255,91,46,.1);border:1px solid rgba(255,91,46,.2);font-size:12px;font-weight:600;color:var(--orange);margin-bottom:20px;}
.cta-title{font-family:var(--font-head);font-size:clamp(28px,4vw,48px);font-weight:700;letter-spacing:-1px;margin-bottom:14px;position:relative;}
.cta-sub{font-size:16px;color:var(--muted);margin-bottom:36px;position:relative;}
.cta-btns{display:flex;gap:14px;justify-content:center;position:relative;}
.btn-cta-primary{padding:16px 36px;background:var(--orange);color:#fff;border-radius:14px;font-size:16px;font-weight:700;text-decoration:none;transition:all .2s;}
.btn-cta-primary:hover{background:var(--orange2);transform:translateY(-2px);box-shadow:0 12px 36px rgba(255,91,46,.4);}
.btn-cta-ghost{padding:16px 36px;border:1px solid var(--border2);color:var(--text);border-radius:14px;font-size:16px;font-weight:600;text-decoration:none;background:rgba(255,255,255,.04);transition:all .2s;}
.btn-cta-ghost:hover{background:rgba(255,255,255,.08);}
.rs-footer{padding:28px 48px;display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--border);color:var(--dim);font-size:13px;flex-wrap:wrap;gap:12px;}
.rs-footer a{color:var(--muted);text-decoration:none;}
.rs-footer a:hover{color:var(--orange);}
.rs-toast{position:fixed;bottom:28px;right:28px;z-index:999;padding:14px 22px;border-radius:14px;background:var(--card2);border:1px solid var(--border2);color:var(--text);font-size:14px;font-weight:500;box-shadow:0 8px 32px rgba(0,0,0,.5);display:flex;align-items:center;gap:10px;transition:all .4s;transform:translateY(100px);opacity:0;}
.rs-toast.show{transform:translateY(0);opacity:1;}
@keyframes rs-spin{to{transform:rotate(360deg)}}
@media(max-width:900px){.rs-nav{padding:14px 20px;}.rs-nav-links{display:none;}.rs-hero{padding:60px 24px;}.preview-screen{grid-template-columns:1fr 1fr;}.why-grid,.reseller-plans,.test-grid{grid-template-columns:1fr;padding:0 24px;}.steps-grid{grid-template-columns:1fr 1fr;row-gap:32px;}.steps-grid::before{display:none;}.get-grid{grid-template-columns:1fr;}.form-section-wrap{grid-template-columns:1fr;gap:36px;padding:60px 24px;}.rs-section{padding:60px 24px;}.rs-cta-section{margin:0 20px 60px;padding:40px 24px;}.cta-btns{flex-direction:column;align-items:stretch;}.rs-footer{padding:20px 24px;flex-direction:column;align-items:flex-start;}}
`;

interface FormData {
  fullname: string; email: string; phone: string; business: string;
  domain: string; plan: string; experience: string; message: string;
}

const INITIAL: FormData = { fullname: "", email: "", phone: "", business: "", domain: "", plan: "", experience: "", message: "" };

export default function ResellerPage() {
  const [form, setForm] = useState<FormData>(INITIAL);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [toast, setToast] = useState<{ msg: string; icon: string; show: boolean }>({ msg: "", icon: "✓", show: false });

  const showToast = (msg: string, icon = "✓", dur = 3500) => {
    setToast({ msg, icon, show: true });
    setTimeout(() => setToast(t => ({ ...t, show: false })), dur);
  };

  const update = (k: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const { fullname, email, phone, business, plan } = form;
    if (!fullname || !email || !phone || !business || !plan) { showToast("Please fill in all required fields", "⚠", 3000); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showToast("Please enter a valid email address", "⚠", 3000); return; }
    if (!/^(0|\+234)[7-9][01]\d{8}$/.test(phone.replace(/\s/g, ""))) { showToast("Please enter a valid Nigerian phone number", "⚠", 3000); return; }
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/reseller-application`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, submitted_at: new Date().toISOString(), source: "datasmart_reseller_page" }),
      });
      if (!res.ok) throw new Error("API unavailable");
      const data = await res.json();
      if (data.success) { setSubmitted(true); showToast("Application submitted! We'll be in touch 🎉", "🎉", 5000); }
      else throw new Error(data.message || "Submission failed");
    } catch {
      const subject = encodeURIComponent(`VTU Business Application — ${business}`);
      const body = encodeURIComponent(`New application from DataSmart reseller page:\n\nName: ${fullname}\nEmail: ${email}\nPhone: ${phone}\nBusiness: ${business}\nDomain: ${form.domain || "Not specified"}\nPlan: ${plan}\nExperience: ${form.experience || "Not specified"}\n\nMessage:\n${form.message || "None"}`);
      window.open(`mailto:hello@datasmart.ng?subject=${subject}&body=${body}`);
      setSubmitted(true);
      showToast("Application submitted! We'll be in touch 🎉", "🎉", 5000);
    } finally { setLoading(false); }
  }

  return (
    <>
      <SEO
        title="Start a VTU Business in Nigeria | Own a Data Reseller Website – DataSmart"
        description="Launch your own branded VTU website in 48 hours and start earning from data, airtime and bill payments. 400+ active resellers already earning monthly on DataSmart's white-label platform. Your brand, your prices, your profits."
        canonical="https://datasmart.com.ng/reseller"
        keywords="VTU reseller Nigeria, own VTU website Nigeria, data reseller business Nigeria, how to start VTU business Nigeria, white label VTU platform, data reselling profit Nigeria, DataSmart reseller, start data business Nigeria, sub-reseller VTU Nigeria, VTU business 2025 Nigeria"
        schema={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Start a VTU Business Nigeria – DataSmart White-Label",
            url: "https://datasmart.com.ng/reseller",
            description: "Launch your own VTU business on DataSmart's infrastructure. 48-hour setup. 400+ active resellers.",
            breadcrumb: { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: "https://datasmart.com.ng" }, { "@type": "ListItem", position: 2, name: "Own a VTU Business", item: "https://datasmart.com.ng/reseller" }] }
          },
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: "VTU Reseller Business Nigeria – DataSmart",
            provider: { "@type": "Organization", name: "DataSmart", url: "https://datasmart.com.ng" },
            serviceType: "White-Label VTU Platform",
            areaServed: { "@type": "Country", name: "Nigeria" },
            description: "Start your own VTU data reseller business on DataSmart. White-label platform, 48hr setup, earn from every transaction.",
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: "Reseller Plans",
              itemListElement: [
                { "@type": "Offer", name: "Starter Portal", price: "5000", priceCurrency: "NGN", description: "Your own branded VTU website on subdomain, up to 20 sub-resellers, all networks" },
                { "@type": "Offer", name: "White-Label Pro", price: "12000", priceCurrency: "NGN", description: "Custom domain, 100% white-label, unlimited sub-resellers, WhatsApp bot included" },
              ]
            }
          }
        ]}
      />
      <style>{STYLES}</style>
      <div className="rs-body">
        <div className="rs-noise" />

        {/* Nav */}
        <nav className="rs-nav">
          <Link to="/pricing" className="rs-logo">
            <div className="logo-icon">⚡</div>
            Pay<em>Star</em>
          </Link>
          <div className="rs-nav-links">
            <Link to="/pricing">Pricing</Link>
            <a href="#why">Why DataSmart</a>
            <a href="#plans">Business Plans</a>
            <a href="#process">How It Works</a>
            <a href="#apply">Apply Now</a>
          </div>
          <a href="/accounts/create/" className="rs-cta">Start Your Business</a>
          <a href="/reseller/dashboard" style={{marginLeft:'8px',padding:'10px 20px',background:'rgba(255,91,46,.12)',color:'var(--orange)',border:'1px solid rgba(255,91,46,.3)',borderRadius:'10px',fontSize:'14px',fontWeight:'600',textDecoration:'none',transition:'all .2s'}}>Dashboard</a>
          <a href="/developers" style={{marginLeft:'8px',padding:'10px 20px',background:'rgba(255,255,255,.04)',color:'var(--muted)',border:'1px solid var(--border)',borderRadius:'10px',fontSize:'14px',fontWeight:'500',textDecoration:'none',transition:'all .2s'}}>API Docs</a>
          <a href="/reseller/dashboard" style={{marginLeft:'10px',padding:'10px 22px',background:'rgba(255,91,46,.12)',color:'var(--orange)',border:'1px solid rgba(255,91,46,.3)',borderRadius:'10px',fontSize:'14px',fontWeight:'600',textDecoration:'none',transition:'all .2s'}}>Reseller Dashboard →</a>
        </nav>

        {/* Hero */}
        <section className="rs-hero">
          <div className="hero-bg-mesh" />
          <div className="hero-label"><span className="live-dot" />White-Label VTU Business</div>
          <h1 className="rs-h1">Launch Your Own<br /><em>VTU Business.</em><br /><span className="line2">We Power It.</span></h1>
          <p className="rs-hero-sub">Your brand. Your website. Your customers. Your profits. Built on Nigeria's most reliable VTU infrastructure — DataSmart powers it all behind the scenes.</p>
          <div className="rs-ctas">
            <a href="#apply" className="btn-hero-primary">Apply for White-Label ↓</a>
            <Link to="/pricing" className="btn-hero-ghost">View Pricing</Link>
          </div>
          <div className="hero-preview">
            <div className="preview-bar">
              <div className="dot" style={{ background: "#ff5f57" }} />
              <div className="dot" style={{ background: "#ffbd2e", margin: "0 4px" }} />
              <div className="dot" style={{ background: "#28ca41" }} />
              <div style={{ flex: 1, textAlign: "center", fontSize: 12, color: "var(--muted)" }}>yourname.ng/dashboard</div>
            </div>
            <div className="preview-screen">
              <div className="ps-stat"><div className="ps-stat-val" style={{ color: "var(--green)" }}>₦47,200</div><div className="ps-stat-lbl">Today's Sales</div></div>
              <div className="ps-stat"><div className="ps-stat-val" style={{ color: "var(--orange)" }}>312</div><div className="ps-stat-lbl">Transactions</div></div>
              <div className="ps-stat"><div className="ps-stat-val" style={{ color: "var(--blue)" }}>48</div><div className="ps-stat-lbl">Sub-Resellers</div></div>
              <div className="ps-stat"><div className="ps-stat-val" style={{ color: "var(--gold)" }}>₦8,640</div><div className="ps-stat-lbl">Your Profit</div></div>
              <div className="preview-trans">
                {[["🟡","rgba(255,204,0,.12)","MTN 5GB Data","0803 *** 1234 · 2 mins ago","₦1,150"],["🔴","rgba(255,0,0,.1)","Airtel ₦2,000 Airtime","0802 *** 5678 · 5 mins ago","₦2,000"],["📺","rgba(0,0,180,.1)","DSTV Compact","IUC 1234567890 · 8 mins ago","₦9,900"]].map(([icon, bg, name, sub, amt]) => (
                  <div className="trans-row" key={name as string}>
                    <div className="trans-icon" style={{ background: bg as string }}>{icon}</div>
                    <div className="trans-info"><div className="trans-name">{name}</div><div className="trans-sub">{sub}</div></div>
                    <div className="trans-amt">{amt}</div>
                    <div className="trans-dot" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Why */}
        <div className="rs-section" id="why">
          <div className="section-lbl">Why Choose DataSmart White-Label</div>
          <div className="section-ttl">You Build the Business.<br />We Handle the Technology.</div>
          <p className="section-sub">No servers to manage. No telco agreements. No fraud headaches. Just profits.</p>
          <div className="why-grid">
            {[["🚀","Launch in 48 Hours","From application to live website — 48 hours. We set up your domain, configure your brand, fund your wallet, and you're open for business."],["🏷️","100% Your Brand","Your logo. Your colours. Your domain. Your business name. Customers never know DataSmart exists. You build brand equity, we stay invisible."],["📡","Real-Time, All Networks","MTN, Airtel, Glo, 9mobile — all live, all instant. Our uptime is 99.97%. Your customers never see \"service unavailable\"."],["💸","You Set Your Prices","Buy at our rock-bottom wholesale rates. Sell at whatever price you choose. The markup is 100% yours to keep — weekly, straight to your bank."],["👥","Unlimited Sub-Resellers","Build a network beneath you. Your sub-resellers buy from your wallet at your rates. Their profit comes from you. Your profit comes from everywhere."],["🔒","Zero Technical Risk","We handle server maintenance, network API integrations, fraud detection, and transaction reversals. You just focus on sales and customers."]].map(([icon, title, desc]) => (
              <div className="why-card" key={title as string}>
                <div className="why-icon">{icon}</div>
                <div className="why-title">{title}</div>
                <div className="why-desc">{desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* What you get */}
        <div className="rs-section">
          <div className="section-lbl">Complete Package</div>
          <div className="section-ttl">Everything You Need<br />to Run a VTU Business.</div>
          <div className="get-grid">
            <div className="get-list">
              {[["Your Own Website & Dashboard","Beautiful, mobile-first website at yourname.ng. Customers register, fund wallet, and buy — all on your brand."],["Admin Panel (Full Control)","See every transaction, manage users, set prices, fund sub-reseller wallets, withdraw profit — all from one dashboard."],["Paystack Integration (Collect Money)","Your customers pay you via debit card, USSD, or bank transfer. Money lands in your DataSmart wallet automatically."],["WhatsApp Bot (Optional)","Customers WhatsApp your number, type \"buy 1GB\" and it's done. Most VTU business in Nigeria happens on WhatsApp."],["Sub-Reseller Network","Your sub-resellers get their own login. You fund them. They sell to their customers. You earn a spread on every transaction."],["Daily Profit Reports","See exactly what you earned, from which service, from which customer or sub-reseller. Daily emails + in-app reports."]].map(([title, desc], i) => (
                <div className="get-item" key={title as string}>
                  <div className="get-num">{i + 1}</div>
                  <div><div className="get-text-title">{title}</div><div className="get-text-desc">{desc}</div></div>
                </div>
              ))}
            </div>
            <div className="get-visual">
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, color: "var(--muted)", marginBottom: 4 }}>Your branded portal looks like</div>
              <div className="mockup-browser">
                <div className="mb-bar">
                  <div className="dot" style={{ background: "#ff5f57" }} /><div className="dot" style={{ background: "#ffbd2e", margin: "0 4px" }} /><div className="dot" style={{ background: "#28ca41" }} />
                  <div className="mb-url">rapiddataservices.ng</div>
                </div>
                <div className="mb-content">
                  {[["🟡","rgba(255,204,0,.15)","MTN Data Plans","SME · Corporate · Gifting"],["🔴","rgba(255,0,0,.12)","Airtel Airtime","Instant · All amounts"],["📺","rgba(0,100,180,.12)","DSTV / GOTV","All bouquets"]].map(([icon, bg, title, sub]) => (
                    <div className="mb-row" key={title as string}>
                      <div className="mb-icon" style={{ background: bg as string }}>{icon}</div>
                      <div className="mb-text"><div style={{ fontSize: 13, fontWeight: 600 }}>{title}</div><div style={{ fontSize: 11, color: "var(--muted)" }}>{sub}</div></div>
                    </div>
                  ))}
                  <div style={{ margin: "12px 0 4px", fontSize: 11, color: "var(--muted)" }}>Your wallet</div>
                  <div style={{ background: "rgba(34,216,130,.1)", border: "1px solid rgba(34,216,130,.2)", borderRadius: 10, padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div><div style={{ fontSize: 22, fontFamily: "var(--font-head)", fontWeight: 700, color: "var(--green)" }}>₦24,500</div><div style={{ fontSize: 11, color: "var(--muted)" }}>Available balance</div></div>
                    <button style={{ padding: "8px 14px", background: "var(--orange)", color: "#fff", border: "none", borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Fund Wallet</button>
                  </div>
                </div>
              </div>
              <div style={{ fontSize: 12, color: "var(--dim)", textAlign: "center" }}>Your logo, colours, and domain — fully customised</div>
            </div>
          </div>
        </div>

        {/* Plans */}
        <div className="rs-section" id="plans">
          <div className="section-lbl">Business Plans</div>
          <div className="section-ttl">Choose Your Level<br />of Ownership.</div>
          <p className="section-sub">Start small with your own portal, or go big with a fully white-labelled business empire.</p>
          <div className="reseller-plans">
            <div className="r-plan">
              <div className="r-label r-label-starter">Starter Portal</div>
              <div className="r-name">Your Own Site</div>
              <div className="r-desc">For individuals who want their own branded VTU website without the complexity.</div>
              <div className="r-price">₦5,000<span>/month</span></div>
              <div className="r-period">+ ₦15,000 setup fee (one-time)</div>
              <div className="r-divider" />
              <ul className="r-features">
                {[true,true,true,true,true,true].map((on, i) => (
                  <li key={i} className={on ? "on" : ""}><span className={`r-check ${on ? "rc-y" : "rc-n"}`}>{on ? "✓" : "✗"}</span>{["Branded website on subdomain","All network airtime + data","Cable TV + Electricity","Paystack payment collection","Up to 20 sub-resellers","Admin dashboard"][i]}</li>
                ))}
                {[false,false,false,false].map((on, i) => (
                  <li key={`n${i}`}><span className="r-check rc-n">✗</span>{["Custom domain (.ng)","WhatsApp bot","White-label (no DataSmart logo)","API access"][i]}</li>
                ))}
              </ul>
              <a href="#apply" className="r-btn r-btn-outline">Apply for Starter</a>
            </div>
            <div className="r-plan r-featured">
              <div className="r-label r-label-white">⭐ Most Popular</div>
              <div className="r-name">White-Label Pro</div>
              <div className="r-desc">Full white-label VTU business. Your brand, your domain, your rules. No DataSmart branding anywhere.</div>
              <div className="r-price">₦12,000<span>/month</span></div>
              <div className="r-period">+ ₦35,000 setup fee (one-time)</div>
              <div className="r-divider" />
              <ul className="r-features">
                {["Everything in Starter, plus:","Custom domain (.ng or .com)","100% white-label — no DataSmart logo","Unlimited sub-resellers","WhatsApp bot (included)","Custom colour scheme + logo","Bulk airtime CSV upload","Daily profit email reports","Priority support (2hr response)"].map(f => (
                  <li key={f} className="on"><span className="r-check rc-y">✓</span>{f}</li>
                ))}
                <li><span className="r-check rc-n">✗</span>API access</li>
              </ul>
              <a href="#apply" className="r-btn r-btn-primary">Apply for White-Label Pro</a>
            </div>
            <div className="r-plan">
              <div className="r-label r-label-custom">💎 Enterprise</div>
              <div className="r-name">Enterprise API</div>
              <div className="r-desc">Build your own app on top of DataSmart. Full API access for developers building VTU products at scale.</div>
              <div className="r-price">Custom</div>
              <div className="r-period">Pricing based on volume</div>
              <div className="r-divider" />
              <ul className="r-features">
                {["Everything in White-Label Pro","Full REST API + webhooks","Sandbox environment","SDK (Node.js, Python, PHP)","Dedicated account manager","99.9% SLA + failover","Custom integration support","Volume-based rate discounts","Monthly business review","Branded invoice generation"].map(f => (
                  <li key={f} className="on"><span className="r-check rc-y">✓</span>{f}</li>
                ))}
              </ul>
              <a href="#apply" className="r-btn r-btn-custom">Talk to Sales</a>
            </div>
          </div>
        </div>

        {/* Steps */}
        <div className="rs-section" id="process">
          <div className="section-lbl">The Process</div>
          <div className="section-ttl">Go Live in 4 Steps.</div>
          <div className="steps-grid">
            {[["01","Fill the Form Below","Tell us your business name, preferred domain, and contact details. Takes 3 minutes."],["02","We Review & Contact You","Our team reaches out within 24 hours to confirm your details and collect setup fee."],["03","We Build Your Platform","Your branded website, WhatsApp bot, and admin panel are ready within 48 hours of payment."],["04","Fund & Start Selling","Fund your wallet, set your prices, invite your first customers. Your VTU business is live."]].map(([num, title, desc]) => (
              <div className="step-item" key={num as string}>
                <div className="step-num">{num}</div>
                <div className="step-title">{title}</div>
                <div className="step-desc">{desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonials */}
        <div className="rs-section">
          <div className="section-lbl">Success Stories</div>
          <div className="section-ttl">People Who Built<br />Real Businesses.</div>
          <div className="test-grid">
            {[{q:"I launched QuickData.ng in 2 days. Within a week I had 12 sub-resellers. After 2 months, I'm clearing ₦85,000 monthly profit from margins alone.",n:"Bello Usman",r:"₦85k/month profit · Kano",i:"B",g:"linear-gradient(135deg,var(--orange),#FF2E7E)"},{q:"My WhatsApp bot handles 200+ orders a day while I focus on marketing. DataSmart's infrastructure never fails. My customers think I built everything myself.",n:"Fatima Ibrahim",r:"₦140k/month profit · Abuja",i:"F",g:"linear-gradient(135deg,#22D882,#007799)"},{q:"I'm a developer. DataSmart's API is clean and well-documented. I built a custom app in 3 weeks and now process ₦2M+ in transactions monthly. Best infrastructure in Nigeria.",n:"Kolade Alabi",r:"₦2M+/mo volume · Lagos",i:"K",g:"linear-gradient(135deg,#9B6DFF,#4B24C9)"}].map(t => (
              <div className="test-card" key={t.n}>
                <div className="test-stars">★★★★★</div>
                <div className="test-quote">"{t.q}"</div>
                <div className="test-user">
                  <div className="test-av" style={{ background: t.g }}>{t.i}</div>
                  <div><div className="test-name">{t.n}</div><div className="test-rev">{t.r}</div></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Application form */}
        <div className="form-section-wrap" id="apply">
          <div className="form-left">
            <div className="section-lbl">Apply Now</div>
            <h2>Start Your VTU Business Today.</h2>
            <p>Fill out the form and our team will reach out within <strong style={{ color: "var(--text)" }}>24 hours</strong> to discuss your setup, answer questions, and get you started.</p>
            <div className="form-benefits">
              {[["⚡","Live within 48 hours","From payment to your site being live — 48 hours"],["📞","Dedicated onboarding support","We walk you through every step via WhatsApp"],["🔄","30-day money-back guarantee","Not happy in 30 days? Full refund, no questions."],["🏆","400+ active white-label businesses","We've done this before. We'll do it right for you."]].map(([icon, title, sub]) => (
                <div className="form-benefit" key={title as string}>
                  <div className="benefit-icon">{icon}</div>
                  <div className="benefit-text"><strong>{title}</strong><span>{sub}</span></div>
                </div>
              ))}
            </div>
          </div>

          <div className="form-card">
            <h3>Application Form</h3>
            <p>Confidential. We'll never share your info.</p>
            {!submitted ? (
              <form onSubmit={handleSubmit}>
                {([["fullname","text","Full Name *","Your legal full name"],["email","email","Email Address *","you@example.com"],["phone","tel","WhatsApp Number *","08012345678"],["business","text","Business Name *","What will your VTU brand be called?"],["domain","text","Preferred Domain (optional)","e.g. rapiddata.ng or quickvtu.com"]] as [keyof FormData, string, string, string][]).map(([k, t, l, p]) => (
                  <div className="form-group" key={k}>
                    <label className="form-label">{l}</label>
                    <input className="form-input" type={t} placeholder={p} value={form[k]} onChange={update(k)} />
                  </div>
                ))}
                <div className="form-group">
                  <label className="form-label">Plan of Interest *</label>
                  <select className="form-select" value={form.plan} onChange={update("plan")} required>
                    <option value="" disabled>Select a plan...</option>
                    <option value="starter">Starter Portal — ₦5,000/mo</option>
                    <option value="whitelabel">White-Label Pro — ₦12,000/mo</option>
                    <option value="enterprise">Enterprise API — Custom pricing</option>
                    <option value="unsure">Not sure yet — I need advice</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">VTU Experience</label>
                  <select className="form-select" value={form.experience} onChange={update("experience")}>
                    <option value="" disabled>How long have you been in VTU?</option>
                    <option value="none">Brand new — just starting out</option>
                    <option value="lt6">Less than 6 months</option>
                    <option value="6-12">6 to 12 months</option>
                    <option value="1-3">1 to 3 years</option>
                    <option value="3plus">3+ years (I'm experienced)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Tell Us About Your Plans</label>
                  <textarea className="form-textarea" placeholder="e.g. I want to build a data reselling business in Ibadan targeting students. I have 30 potential customers already..." value={form.message} onChange={update("message")} />
                </div>
                <button type="submit" className="form-submit" disabled={loading}>
                  {loading ? (
                    <><span style={{ width: 18, height: 18, borderRadius: "50%", border: "2.5px solid rgba(255,255,255,.3)", borderTopColor: "#fff", animation: "rs-spin .8s linear infinite", display: "inline-block" }} /></>
                  ) : "Send Application →"}
                </button>
                <p className="form-note">By submitting, you agree to be contacted by our team via WhatsApp and email.</p>
              </form>
            ) : (
              <div className="form-success">
                <div className="success-icon">✓</div>
                <h4>Application Received! 🎉</h4>
                <p>We'll reach out to <strong>{form.email}</strong> within <strong>24 hours</strong>.</p>
                <p style={{ marginTop: 10 }}>Check your WhatsApp too — we'll send a confirmation there.</p>
              </div>
            )}
          </div>
        </div>

        {/* CTA */}
        <div className="rs-cta-section">
          <div className="cta-mesh" />
          <div className="cta-label">Ready to build?</div>
          <div className="cta-title">Nigeria Needs More<br />VTU Business Owners.</div>
          <div className="cta-sub">The market is huge. Every Nigerian recharges. Be the person they buy from.</div>
          <div className="cta-btns">
            <a href="#apply" className="btn-cta-primary">Apply Now — Free to Start</a>
            <Link to="/pricing" className="btn-cta-ghost">View Reseller Rates</Link>
          </div>
        </div>

        <footer className="rs-footer">
          <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 17, color: "var(--text)" }}>Pay<span style={{ color: "var(--orange)" }}>Star</span></div>
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            <Link to="/pricing">Pricing</Link>
            <a href="#">API Docs</a>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms</a>
            <a href="mailto:support@datasmart.ng">support@datasmart.ng</a>
          </div>
          <div>© 2025 DataSmart. Made in Nigeria. 🇳🇬</div>
        </footer>

        {/* Toast */}
        <div className={`rs-toast ${toast.show ? "show" : ""}`}>
          <span>{toast.icon}</span><span>{toast.msg}</span>
        </div>
      </div>
    </>
  );
}
