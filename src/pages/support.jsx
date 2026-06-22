import SEO from "../components/ui/seo.jsx";
import React, { useState } from "react";
import {
  ArrowLeft, MessageCircle, Mail, Phone, Clock,
  ChevronDown, ChevronUp, Send, CheckCircle2, Headphones,
  ExternalLink
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { BottomNav } from "../components/dashboard/BottomNav.jsx";

const FAQS = [
  {
    q: "How long does data delivery take?",
    a: "Data is delivered instantly — usually within 30 seconds of a successful transaction.",
  },
  {
    q: "What if my transaction was debited but not delivered?",
    a: "Your wallet is refunded automatically within 5 minutes. No manual request needed.",
  },
  {
    q: "How do I fund my wallet?",
    a: "Tap 'Add Money' on your dashboard and pay via bank transfer to your unique account number. Funding reflects in seconds.",
  },
  {
    q: "Can I buy data or airtime for another number?",
    a: "Yes — enter any valid Nigerian phone number in the phone number field when purchasing.",
  },
  {
    q: "What is the minimum purchase amount?",
    a: "Minimum airtime is ₦50. Data plans start from ₦80 depending on the network and plan type.",
  },
  {
    q: "How does the referral program work?",
    a: "Share your referral link. When a friend signs up and funds their wallet, you both earn a cash bonus credited directly to your wallet.",
  },
];

const FaqItem = ({ q, a, isOpen, onToggle }) => (
  <div
    style={{
      borderBottom: "1px solid var(--border)",
    }}
  >
    <button
      onClick={onToggle}
      style={{
        width: "100%", background: "none", border: "none",
        padding: "1rem 1.25rem", cursor: "pointer",
        display: "flex", justifyContent: "space-between",
        alignItems: "center", gap: "0.75rem", textAlign: "left",
      }}
    >
      <span style={{
        fontSize: "0.875rem", fontWeight: 600,
        color: "var(--text)", lineHeight: 1.4, flex: 1,
      }}>
        {q}
      </span>
      <div style={{ flexShrink: 0, color: isOpen ? "var(--primary)" : "var(--text3)" }}>
        {isOpen ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
      </div>
    </button>
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.22 }}
          style={{ overflow: "hidden" }}
        >
          <p style={{
            fontSize: "0.85rem", color: "var(--text2)",
            padding: "0 1.25rem 1rem",
            lineHeight: 1.65,
          }}>
            {a}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

const SupportSection = () => {
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState(null);
  const [message, setMessage] = useState("");
  const [sent, setSent]       = useState(false);
  const [sending, setSending] = useState(false);

  const handleSend = () => {
    if (!message.trim()) return;
    setSending(true);
    setTimeout(() => {
      setSending(false);
      setSent(true);
      setMessage("");
      setTimeout(() => setSent(false), 4000);
    }, 800);
  };

  const contactMethods = [
    {
      icon: <MessageCircle size={18}/>,
      label: "WhatsApp",
      value: "Chat now — fast reply",
      color: "bg-emerald-50 text-emerald-600",
      action: () => window.open("https://wa.me/2348080891605?text=Hello%20PayStar%20Support", "_blank"),
      cta: "Open WhatsApp",
    },
    {
      icon: <Mail size={18}/>,
      label: "Email",
      value: "support@paystar.com.ng",
      color: "bg-blue-50 text-blue-600",
      action: () => window.open("mailto:support@paystar.com.ng"),
      cta: "Send Email",
    },
    {
      icon: <Phone size={18}/>,
      label: "Call Us",
      value: "+234 808 089 1605",
      color: "bg-orange-50 text-orange-600",
      action: () => window.open("tel:+2348080891605"),
      cta: "Call Now",
    },
    {
      icon: <Clock size={18}/>,
      label: "Availability",
      value: "24 hours, 7 days",
      color: "bg-purple-50 text-purple-600",
      action: null,
      cta: null,
    },
  ];

  return (
    <>
      <SEO
        title="PayStar Help Centre | 24/7 VTU Support Nigeria"
        description="Get instant help with your PayStar account. 24/7 support for data, airtime, cable TV and wallet issues."
        canonical="https://paystar.com.ng/support"
        keywords="PayStar support, PayStar help centre, VTU help Nigeria"
        schema={[
          {
            "@context": "https://schema.org",
            "@type": "ContactPage",
            name: "PayStar Help Centre",
            url: "https://paystar.com.ng/support",
          },
        ]}
      />

      <div style={{ minHeight: "100vh", background: "var(--bg)", paddingBottom: 80 }}>

        <div className="page-header">
          <button
            onClick={() => navigate(-1)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text2)", padding: 4 }}
          >
            <ArrowLeft size={20}/>
          </button>
          <div>
            <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem" }}>
              Support
            </p>
            <p style={{ fontSize: "0.72rem", color: "var(--text3)" }}>We're here 24/7</p>
          </div>
        </div>

        <div style={{ maxWidth: 480, margin: "0 auto", padding: "1.25rem" }}>

          {/* Hero */}
          <div style={{
            background: "linear-gradient(135deg, var(--primary), #C2410C)",
            borderRadius: "var(--r-xl)", padding: "1.5rem",
            marginBottom: "1.25rem", color: "#fff", textAlign: "center",
            position: "relative", overflow: "hidden",
          }}>
            <div style={{
              position: "absolute", top: "-40%", right: "-20%",
              width: 160, height: 160,
              background: "rgba(255,255,255,0.08)",
              borderRadius: "50%", pointerEvents: "none",
            }} />
            <div style={{
              width: 52, height: 52,
              background: "rgba(255,255,255,0.2)",
              borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 0.75rem",
            }}>
              <Headphones size={22}/>
            </div>
            <p style={{
              fontFamily: "var(--font-display)", fontWeight: 700,
              fontSize: "1.1rem", marginBottom: "0.2rem",
            }}>
              How can we help?
            </p>
            <p style={{ fontSize: "0.82rem", opacity: 0.85 }}>
              Average response time: under 10 minutes
            </p>
          </div>

          {/* Contact Methods */}
          <div style={{
            display: "grid", gridTemplateColumns: "1fr 1fr",
            gap: "0.6rem", marginBottom: "1.25rem",
          }}>
            {contactMethods.map(c => (
              <button
                key={c.label}
                onClick={c.action || undefined}
                disabled={!c.action}
                style={{
                  background: "var(--bg2)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--r-lg)",
                  padding: "1rem",
                  textAlign: "left",
                  cursor: c.action ? "pointer" : "default",
                  transition: "all 0.2s",
                  display: "flex", flexDirection: "column", gap: "0.5rem",
                }}
                onMouseEnter={e => {
                  if (c.action) {
                    e.currentTarget.style.borderColor = "var(--border2)";
                    e.currentTarget.style.background = "var(--primary-dim)";
                  }
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = "var(--border)";
                  e.currentTarget.style.background = "var(--bg2)";
                }}
              >
                <div
                  className={c.color}
                  style={{
                    width: 36, height: 36, borderRadius: "var(--r-sm)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}
                >
                  {c.icon}
                </div>
                <div>
                  <p style={{ fontWeight: 700, fontSize: "0.82rem", color: "var(--text)", marginBottom: "0.15rem" }}>
                    {c.label}
                  </p>
                  <p style={{ fontSize: "0.72rem", color: "var(--text3)", lineHeight: 1.35 }}>
                    {c.value}
                  </p>
                </div>
                {c.cta && (
                  <div style={{
                    display: "flex", alignItems: "center", gap: "0.25rem",
                    color: "var(--primary)", fontSize: "0.72rem", fontWeight: 600,
                    marginTop: "0.25rem",
                  }}>
                    {c.cta} <ExternalLink size={10}/>
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* Quick Message */}
          <div style={{
            background: "var(--bg2)", border: "1px solid var(--border)",
            borderRadius: "var(--r-xl)", padding: "1.25rem", marginBottom: "1.25rem",
          }}>
            <p style={{
              fontFamily: "var(--font-display)", fontWeight: 700,
              fontSize: "0.9rem", marginBottom: "0.875rem",
            }}>
              Send a Quick Message
            </p>
            <textarea
              className="input"
              rows={3}
              placeholder="Describe your issue — e.g. 'My data purchase of ₦490 was deducted but not delivered to 08012345678'"
              value={message}
              onChange={e => setMessage(e.target.value)}
              style={{ resize: "none", marginBottom: "0.875rem" }}
            />
            <AnimatePresence>
              {sent && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  style={{
                    marginBottom: "0.75rem",
                    display: "flex", alignItems: "center", gap: "0.4rem",
                    color: "var(--success)", fontSize: "0.82rem", fontWeight: 600,
                  }}
                >
                  <CheckCircle2 size={15}/>
                  Message sent! We'll respond within 10 minutes.
                </motion.div>
              )}
            </AnimatePresence>
            <button
              onClick={handleSend}
              disabled={sending || !message.trim()}
              className="btn btn-primary"
              style={{ width: "100%", justifyContent: "center" }}
            >
              {sending
                ? <><span className="spinner"/> Sending…</>
                : <><Send size={14}/> Send Message</>
              }
            </button>
          </div>

          {/* FAQ */}
          <div style={{
            background: "var(--bg2)", border: "1px solid var(--border)",
            borderRadius: "var(--r-xl)", overflow: "hidden",
            marginBottom: "1.25rem",
          }}>
            <p style={{
              fontFamily: "var(--font-display)", fontWeight: 700,
              fontSize: "0.9rem", padding: "1rem 1.25rem 0.75rem",
              borderBottom: "1px solid var(--border)",
            }}>
              Frequently Asked Questions
            </p>
            {FAQS.map((faq, i) => (
              <FaqItem
                key={i}
                q={faq.q}
                a={faq.a}
                isOpen={openFaq === i}
                onToggle={() => setOpenFaq(openFaq === i ? null : i)}
              />
            ))}
          </div>
        </div>

        <BottomNav active="support" />
      </div>
    </>
  );
};

export default SupportSection;
