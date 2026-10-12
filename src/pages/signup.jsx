import SEO from "../components/ui/seo.jsx";
import React, { useRef, useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import axios from "axios";
import { User, Mail, Phone, Lock, Eye, EyeOff, ArrowRight, CheckCircle2, XCircle, RefreshCw, AlertTriangle } from "lucide-react";
import { getAuthToken } from "../api/utilities.jsx";

const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;

const Signup = () => {
  const baseURL  = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();
  const hasRun   = useRef(false);

  const [searchParams] = useSearchParams();
  const refCode = searchParams.get("ref") || "";

  const [loading, setLoading]           = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess]           = useState(false);
  const [error, setError]               = useState("");

  const [firstName,   setFirstName]   = useState("");
  const [lastName,    setLastName]    = useState("");
  const [email,       setEmail]       = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password,    setPassword]    = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileStatus, setTurnstileStatus] = useState("loading"); // loading | ready | error | disabled
  const [retryCount, setRetryCount] = useState(0);
  const turnstileRef = useRef(null);

  // ── Cloudflare Turnstile: load script once, render widget into turnstileRef ──
  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) {
      setTurnstileStatus("disabled");
      return;
    }

    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      setTurnstileStatus((prev) => (prev === "ready" ? prev : "error"));
    }, 10000); // 10s — generous for slow connections before showing a retry option

    const renderWidget = () => {
      if (window.turnstile && turnstileRef.current && !turnstileRef.current.hasChildNodes()) {
        window.turnstile.render(turnstileRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          callback: (token) => { setTurnstileToken(token); setTurnstileStatus("ready"); },
          "expired-callback": () => { setTurnstileToken(""); setTurnstileStatus("error"); },
          "error-callback": () => { setTurnstileToken(""); setTurnstileStatus("error"); },
        });
      }
    };

    if (window.turnstile) {
      renderWidget();
    } else {
      // Guard against appending a duplicate <script> tag — can happen on
      // retry or re-render. Reuse the existing tag's load if present.
      const existing = document.querySelector('script[src="https://challenges.cloudflare.com/turnstile/v0/api.js"]');
      if (existing) {
        existing.addEventListener("load", renderWidget, { once: true });
      } else {
        const script = document.createElement("script");
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
        script.async = true;
        script.defer = true;
        script.onload = renderWidget;
        script.onerror = () => setTurnstileStatus("error");
        document.body.appendChild(script);
      }
    }

    return () => clearTimeout(timeoutId);
  }, [retryCount]);

  const retryTurnstile = () => {
    setTurnstileStatus("loading");
    setTurnstileToken("");
    if (turnstileRef.current) turnstileRef.current.innerHTML = "";
    setRetryCount((c) => c + 1);
  };


  // field-level errors, shown live as user types
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched]         = useState({});

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;
    const checkAuth = async () => {
      const token = getAuthToken();
      if (!token) { setCheckingAuth(false); return; }
      try {
        const res = await axios.get(`${baseURL}/api/check`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
        if (res.status === 200 && res.data.user) { navigate("/app"); return; }
      } catch {}
      setCheckingAuth(false);
    };
    checkAuth();
  }, [navigate, baseURL]);

  // --- Validation helpers ---

  const normalizePhone = (raw) => {
    let digits = raw.replace(/\D/g, ""); // strip everything except numbers
    if (digits.startsWith("234")) digits = "0" + digits.slice(3);
    if (digits.length === 10 && !digits.startsWith("0")) digits = "0" + digits;
    return digits;
  };

  const isValidNigerianPhone = (raw) => {
    const digits = normalizePhone(raw);
    return /^0[789][01]\d{8}$/.test(digits); // 0 + 7/8/9 + 0/1 + 8 digits = 11 total
  };

  const passwordChecks = {
    length: password.length >= 8,
    hasLetter: /[a-zA-Z]/.test(password),
    hasNumber: /\d/.test(password),
  };
  const passwordValid = passwordChecks.length && passwordChecks.hasLetter && passwordChecks.hasNumber;

  const validateField = (field, value) => {
    switch (field) {
      case "firstName":
        return value.trim().length < 2 ? "Please enter your first name" : "";
      case "lastName":
        return value.trim().length < 2 ? "Please enter your last name" : "";
      case "email":
        return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "Please enter a valid email address" : "";
      case "phoneNumber":
        return !isValidNigerianPhone(value)
          ? "Enter a valid Nigerian number (e.g. 08012345678)"
          : "";
      case "password":
        return !passwordValid ? "Password doesn't meet the requirements below" : "";
      default:
        return "";
    }
  };

  const handleBlur = (field, value) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setFieldErrors((f) => ({ ...f, [field]: validateField(field, value) }));
  };

  const handleChange = (field, value, setter) => {
    setter(value);
    if (touched[field]) {
      setFieldErrors((f) => ({ ...f, [field]: validateField(field, value) }));
    }
  };

  const runFullValidation = () => {
    const errors = {
      firstName: validateField("firstName", firstName),
      lastName: validateField("lastName", lastName),
      email: validateField("email", email),
      phoneNumber: validateField("phoneNumber", phoneNumber),
      password: validateField("password", password),
    };
    setFieldErrors(errors);
    setTouched({ firstName: true, lastName: true, email: true, phoneNumber: true, password: true });
    return Object.values(errors).every((e) => !e);
  };

  // --- Friendly error mapping for backend responses ---

  const getFriendlyError = (err) => {
    const raw = (err.response?.data?.message || err.message || "").toLowerCase();
    const status = err.response?.status;

    if (raw.includes("email") && (raw.includes("exist") || raw.includes("already") || raw.includes("duplicate") || raw.includes("taken"))) {
      return "This email is already registered. Try logging in instead, or use a different email.";
    }
    if (raw.includes("phone") && (raw.includes("exist") || raw.includes("already") || raw.includes("duplicate") || raw.includes("taken"))) {
      return "This phone number is already registered. Try logging in instead.";
    }
    if (raw.includes("password") && (raw.includes("weak") || raw.includes("short") || raw.includes("length"))) {
      return "Your password is too weak. Please use at least 8 characters with a letter and a number.";
    }
    if (raw.includes("phone") && (raw.includes("invalid") || raw.includes("format"))) {
      return "That phone number doesn't look right. Please double-check and try again.";
    }
    if (raw.includes("verification") && raw.includes("failed")) {
      return "Verification check failed. Please retry the challenge below.";
    }
    if (raw.includes("complete the verification")) {
      return "Please complete the verification challenge before submitting.";
    }
    if (status === 503 && raw.includes("verification")) {
      return "Verification service is temporarily unavailable. Please try again shortly.";
    }
    if (status === 429) {
      return "Too many attempts. Please wait a moment and try again.";
    }
    if (status >= 500) {
      return "Something went wrong on our end. Please try again in a moment.";
    }
    if (!err.response) {
      return "Couldn't connect. Please check your internet connection and try again.";
    }
    // fallback: still show something readable rather than raw backend text
    return "We couldn't create your account. Please check your details and try again.";
  };

  const formSubmission = useCallback(async () => {
    try {
      const response = await axios.post(`${baseURL}/create`, {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phoneNumber: normalizePhone(phoneNumber),
        password,
        ref: refCode,
        turnstileToken,
      });
      if (response.status === 200 || response.status === 201) {
        setSuccess(true);
        setTimeout(() => navigate("/login"), 1800);
      }
    } catch (err) {
      const rawMsg = (err.response?.data?.message || "").toLowerCase();
      if (rawMsg.includes("verification")) { retryTurnstile(); }
      setError(getFriendlyError(err));
    } finally { setLoading(false); }
  }, [firstName, lastName, email, phoneNumber, password, refCode, navigate, baseURL]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    if (!runFullValidation()) return;
    setLoading(true);
    formSubmission();
  };

  if (checkingAuth) return null;

  const showFieldError = (field) => touched[field] && fieldErrors[field];

  return (
    <>
      <SEO
        title="Create Free DataSmart Account | Join 500,000+ Nigerians Buying Cheap Data"
        description="Sign up for a free DataSmart account in 60 seconds. Get a ₦200 welcome bonus instantly. Buy the cheapest data bundles, airtime and pay all your bills. No hidden charges, no minimum deposit."
        canonical="https://datasmart.com.ng/accounts/create"
        keywords="create DataSmart account, sign up VTU Nigeria, free VTU account Nigeria, register DataSmart, open VTU account Nigeria, buy cheap data Nigeria signup, start buying data Nigeria, DataSmart registration 2025"
        schema={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Create Free DataSmart Account – Start Buying Cheap Data Nigeria",
            url: "https://datasmart.com.ng/accounts/create",
            description: "Free sign-up in 60 seconds. ₦200 welcome bonus. Buy cheap data, airtime, pay bills instantly.",
            breadcrumb: { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: "https://datasmart.com.ng" }, { "@type": "ListItem", position: 2, name: "Sign Up", item: "https://datasmart.com.ng/accounts/create" }] }
          }
        ]}
      />
      <div style={{ minHeight:"100vh", display:"flex", background:"var(--bg)", fontFamily:"var(--font-body)" }}>

        {/* Left panel */}
        <div style={{ display:"none", flex:"0 0 42%", background:"linear-gradient(150deg, var(--primary) 0%, #C2410C 100%)", position:"relative", overflow:"hidden" }}
          className="signup-panel">
          <div style={{ position:"absolute", top:"-10%", right:"-15%", width:300, height:300, background:"rgba(255,255,255,0.07)", borderRadius:"50%" }} />
          <div style={{ position:"absolute", bottom:"-8%", left:"-10%", width:240, height:240, background:"rgba(255,255,255,0.05)", borderRadius:"50%" }} />
          <div style={{ position:"absolute", top:"32%", left:"8%", right:"8%" }}>
            <div style={{ fontSize:"2rem", fontWeight:800, color:"#fff", fontFamily:"var(--font-display)", lineHeight:1.25, marginBottom:"1rem" }}>
              Join 500K+<br/>DataSmart users
            </div>
            <p style={{ color:"rgba(255,255,255,0.75)", fontSize:"0.95rem", lineHeight:1.7 }}>
              The easiest way to buy data, airtime, pay bills and more across Nigeria.
            </p>
            <div style={{ marginTop:"2rem", display:"flex", flexDirection:"column", gap:"0.75rem" }}>
              {["Free to create an account", "Instant transactions, 24/7", "Earn on every referral"].map((t,i) => (
                <div key={i} style={{ display:"flex", alignItems:"center", gap:"0.65rem" }}>
                  <div style={{ width:22, height:22, borderRadius:"50%", background:"rgba(255,255,255,0.2)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"0.7rem", color:"#fff", fontWeight:700 }}>✓</div>
                  <span style={{ color:"rgba(255,255,255,0.88)", fontSize:"0.88rem" }}>{t}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: form */}
        <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", padding:"2rem 1.5rem" }}>
          <motion.div initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }}
            transition={{ duration:0.45, ease:[0.22,1,0.36,1] }} style={{ width:"100%", maxWidth:"420px" }}>

            <div style={{ marginBottom:"1.75rem" }}>
              <div style={{ display:"inline-flex", alignItems:"center", gap:"0.5rem", marginBottom:"1.25rem" }}>
                <div style={{ width:36, height:36, background:"linear-gradient(135deg, var(--primary), var(--primary-dark))", borderRadius:"10px", display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 4px 12px var(--primary-glow)" }}>
                  <span style={{ color:"#fff", fontWeight:900, fontSize:"1rem", fontFamily:"var(--font-display)" }}>P</span>
                </div>
                <span style={{ fontFamily:"var(--font-display)", fontWeight:800, fontSize:"1.1rem", color:"var(--text)" }}>DataSmart</span>
              </div>
              <h1 style={{ fontFamily:"var(--font-display)", fontWeight:800, fontSize:"1.7rem", color:"var(--text)", margin:"0 0 0.3rem", letterSpacing:"-0.5px" }}>
                Create your account 🚀
              </h1>
              <p style={{ color:"var(--text3)", fontSize:"0.88rem" }}>It's free and takes less than a minute</p>

              {/* Referral banner */}
              {refCode && (
                <motion.div
                  initial={{ opacity:0, y:-8 }} animate={{ opacity:1, y:0 }}
                  style={{ marginTop:"0.85rem", display:"flex", alignItems:"center", gap:"0.5rem",
                    background:"rgba(234,179,8,0.08)", border:"1px solid rgba(234,179,8,0.25)",
                    borderRadius:"var(--r)", padding:"0.6rem 0.9rem",
                    fontSize:"0.8rem", color:"#ca8a04" }}>
                  🎁 <span>You were invited! You'll get a <strong>₦100 welcome bonus</strong> after your first deposit.</span>
                </motion.div>
              )}
            </div>

            <AnimatePresence>
              {success && (
                <motion.div initial={{ opacity:0, y:-6 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
                  style={{ background:"var(--success-bg)", border:"1.5px solid #BBF7D0", borderRadius:"var(--r)", padding:"0.75rem 1rem", marginBottom:"1.25rem", color:"var(--success)", fontSize:"0.85rem", display:"flex", alignItems:"center", gap:"0.5rem" }}>
                  <CheckCircle2 size={16}/> Account created! Taking you to login...
                </motion.div>
              )}
            </AnimatePresence>
            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity:0, y:-6 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
                  style={{ background:"var(--error-bg)", border:"1.5px solid #FECACA", borderRadius:"var(--r)", padding:"0.75rem 1rem", marginBottom:"1.25rem", color:"var(--error)", fontSize:"0.85rem", display:"flex", alignItems:"center", gap:"0.5rem" }}>
                  ⚠️ {error}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} style={{ display:"flex", flexDirection:"column", gap:"1rem" }} noValidate>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.75rem" }}>
                <div>
                  <label className="input-label">First Name</label>
                  <div style={{ position:"relative" }}>
                    <User size={15} style={{ position:"absolute", left:11, top:"50%", transform:"translateY(-50%)", color:"var(--text3)", pointerEvents:"none" }} />
                    <input className="input" type="text" placeholder="Amara" required value={firstName}
                      onChange={e=>handleChange("firstName", e.target.value, setFirstName)}
                      onBlur={e=>handleBlur("firstName", e.target.value)}
                      style={{ paddingLeft:34, fontSize:"0.88rem", borderColor: showFieldError("firstName") ? "#FCA5A5" : undefined }} />
                  </div>
                  {showFieldError("firstName") && <p style={{ color:"var(--error)", fontSize:"0.72rem", marginTop:4 }}>{fieldErrors.firstName}</p>}
                </div>
                <div>
                  <label className="input-label">Last Name</label>
                  <div style={{ position:"relative" }}>
                    <User size={15} style={{ position:"absolute", left:11, top:"50%", transform:"translateY(-50%)", color:"var(--text3)", pointerEvents:"none" }} />
                    <input className="input" type="text" placeholder="Okafor" required value={lastName}
                      onChange={e=>handleChange("lastName", e.target.value, setLastName)}
                      onBlur={e=>handleBlur("lastName", e.target.value)}
                      style={{ paddingLeft:34, fontSize:"0.88rem", borderColor: showFieldError("lastName") ? "#FCA5A5" : undefined }} />
                  </div>
                  {showFieldError("lastName") && <p style={{ color:"var(--error)", fontSize:"0.72rem", marginTop:4 }}>{fieldErrors.lastName}</p>}
                </div>
              </div>

              <div>
                <label className="input-label">Email Address</label>
                <div style={{ position:"relative" }}>
                  <Mail size={16} style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"var(--text3)", pointerEvents:"none" }} />
                  <input className="input" type="email" autoComplete="email" placeholder="you@example.com" required value={email}
                    onChange={e=>handleChange("email", e.target.value, setEmail)}
                    onBlur={e=>handleBlur("email", e.target.value)}
                    style={{ paddingLeft:38, borderColor: showFieldError("email") ? "#FCA5A5" : undefined }} />
                </div>
                {showFieldError("email") && <p style={{ color:"var(--error)", fontSize:"0.72rem", marginTop:4 }}>{fieldErrors.email}</p>}
              </div>

              <div>
                <label className="input-label">Phone Number</label>
                <div style={{ position:"relative" }}>
                  <Phone size={16} style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"var(--text3)", pointerEvents:"none" }} />
                  <input className="input" type="tel" inputMode="numeric" placeholder="08012345678" required value={phoneNumber}
                    onChange={e=>handleChange("phoneNumber", e.target.value, setPhoneNumber)}
                    onBlur={e=>handleBlur("phoneNumber", e.target.value)}
                    style={{ paddingLeft:38, borderColor: showFieldError("phoneNumber") ? "#FCA5A5" : undefined }} />
                </div>
                {showFieldError("phoneNumber")
                  ? <p style={{ color:"var(--error)", fontSize:"0.72rem", marginTop:4 }}>{fieldErrors.phoneNumber}</p>
                  : <p style={{ color:"var(--text3)", fontSize:"0.72rem", marginTop:4 }}>e.g. 08012345678 or +2348012345678</p>}
              </div>

              <div>
                <label className="input-label">Password</label>
                <div style={{ position:"relative" }}>
                  <Lock size={16} style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"var(--text3)", pointerEvents:"none" }} />
                  <input className="input" type={showPassword ? "text" : "password"} autoComplete="new-password"
                    placeholder="Create a password" required value={password}
                    onChange={e=>handleChange("password", e.target.value, setPassword)}
                    onBlur={e=>handleBlur("password", e.target.value)}
                    style={{ paddingLeft:38, paddingRight:42, borderColor: showFieldError("password") ? "#FCA5A5" : undefined }} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:"var(--text3)", padding:0, display:"flex" }}>
                    {showPassword ? <EyeOff size={16}/> : <Eye size={16}/>}
                  </button>
                </div>

                {/* Live password requirements checklist */}
                {(password.length > 0 || touched.password) && (
                  <div style={{ marginTop:6, display:"flex", flexDirection:"column", gap:3 }}>
                    {[
                      { ok: passwordChecks.length, label: "At least 8 characters" },
                      { ok: passwordChecks.hasLetter, label: "Contains a letter" },
                      { ok: passwordChecks.hasNumber, label: "Contains a number" },
                    ].map((c, i) => (
                      <div key={i} style={{ display:"flex", alignItems:"center", gap:6, fontSize:"0.72rem", color: c.ok ? "var(--success)" : "var(--text3)" }}>
                        {c.ok ? <CheckCircle2 size={12}/> : <XCircle size={12}/>}
                        {c.label}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <p style={{ fontSize:"0.75rem", color:"var(--text3)", margin:"0.1rem 0" }}>
                By signing up you agree to our{" "}
                <Link to="/terms" style={{ color:"var(--primary)", fontWeight:600 }}>Terms</Link>{" "}
                and{" "}
                <Link to="/privacy" style={{ color:"var(--primary)", fontWeight:600 }}>Privacy Policy</Link>.
              </p>

              {TURNSTILE_SITE_KEY && (
                <div style={{ margin: "0.4rem 0" }}>
                  <div ref={turnstileRef} />
                  {turnstileStatus === "loading" && (
                    <p style={{ fontSize: "0.75rem", color: "var(--text3)", display: "flex", alignItems: "center", gap: 6 }}>
                      <span className="spinner" style={{ width: 12, height: 12 }} /> Loading verification…
                    </p>
                  )}
                  {turnstileStatus === "error" && (
                    <div style={{
                      display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem",
                      background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)",
                      borderRadius: 12, padding: "0.75rem 0.9rem", marginTop: "0.4rem",
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <AlertTriangle size={16} style={{ color: "#ef4444", flexShrink: 0 }} />
                        <span style={{ fontSize: "0.8rem", color: "var(--danger, #ef4444)", fontWeight: 500 }}>
                          Verification didn't load. Check your connection.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={retryTurnstile}
                        style={{
                          display: "flex", alignItems: "center", gap: "0.4rem", flexShrink: 0,
                          background: "#ef4444", color: "#fff", border: "none", borderRadius: 8,
                          padding: "0.5rem 0.9rem", fontSize: "0.8rem", fontWeight: 700, cursor: "pointer",
                          minHeight: 36,
                        }}
                      >
                        <RefreshCw size={14} /> Try Again
                      </button>
                    </div>
                  )}
                </div>
              )}

              <motion.button type="submit" disabled={loading || (TURNSTILE_SITE_KEY && !turnstileToken)}
                whileHover={!loading ? { translateY:-1 } : {}} whileTap={!loading ? { scale:0.98 } : {}}
                className="btn btn-primary btn-lg" style={{ width:"100%", justifyContent:"center" }}>
                {loading ? <><span className="spinner"/> Creating Account...</> : <>Create Account <ArrowRight size={16}/></>}
              </motion.button>
            </form>

            <div style={{ display:"flex", alignItems:"center", gap:"0.75rem", margin:"1.4rem 0" }}>
              <div style={{ flex:1, height:1, background:"var(--border)" }}/>
              <span style={{ color:"var(--text3)", fontSize:"0.78rem" }}>Already have an account?</span>
              <div style={{ flex:1, height:1, background:"var(--border)" }}/>
            </div>

            <Link to="/login" className="btn btn-ghost" style={{ width:"100%", justifyContent:"center" }}>
              Sign In Instead
            </Link>

            <p style={{ textAlign:"center", color:"var(--text3)", fontSize:"0.72rem", marginTop:"1.5rem" }}>
              🔒 Secured with 256-bit SSL encryption
            </p>
          </motion.div>
        </div>
      </div>
      <style>{`@media (min-width: 768px) { .signup-panel { display: flex !important; } }`}</style>
    </>
  );
};

export default Signup;