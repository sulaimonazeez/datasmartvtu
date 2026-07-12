import SEO from "../components/ui/seo.jsx";
import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, ArrowRight, User, IdCard, MapPin, CreditCard,
  Upload, CheckCircle2, AlertCircle, Loader2, X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../api/utilities.jsx";
import BottomNav from "../components/ui/bottomNav.jsx";

// ── Steps ──────────────────────────────────────────────────────────────
// 1. Personal info   (first_name, last_name, email, phone, dob)
// 2. Identity         (bvn, nin, image)
// 3. Address          (state, lga, street, postal_code)
// 4. Card preferences (brand, card_name, prefund_amount)
// ─────────────────────────────────────────────────────────────────────

const STEPS = [
  { key: "personal", label: "Personal", icon: User },
  { key: "identity",  label: "Identity",  icon: IdCard },
  { key: "address",   label: "Address",   icon: MapPin },
  { key: "card",      label: "Card",      icon: CreditCard },
];

const NIGERIAN_STATES = [
  "Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno",
  "Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","FCT","Gombe","Imo",
  "Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Lagos","Nasarawa",
  "Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto","Taraba",
  "Yobe","Zamfara",
];

const inputStyle = {
  width: "100%",
  padding: "0.8rem 1rem",
  borderRadius: "var(--r-lg)",
  border: "1.5px solid var(--border)",
  background: "var(--bg)",
  color: "var(--text)",
  fontSize: "0.9rem",
  fontFamily: "var(--font-body)",
  marginBottom: "1rem",
  outline: "none",
};

const labelStyle = {
  fontSize: "0.78rem",
  fontWeight: 600,
  color: "var(--text2)",
  marginBottom: "0.4rem",
  display: "block",
};

const Field = ({ label, children }) => (
  <div>
    <label style={labelStyle}>{label}</label>
    {children}
  </div>
);

// Reads the file, downsizes it to a max dimension via canvas, and
// re-encodes as JPEG at moderate quality. Keeps ID photos well under
// the backend's body-size limit without the user having to think about it.
const fileToCompressedBase64 = (file, maxDimension = 1280, quality = 0.72) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Could not load image"));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const scale = maxDimension / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        resolve(dataUrl.split(",")[1]);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

const CreateVirtualCardPage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [imageError, setImageError] = useState("");

  const [form, setForm] = useState({
    first_name: "", last_name: "", email: "", phone: "", dob: "",
    bvn: "", nin: "", image: "",
    state: "", lga: "", street: "", postal_code: "",
    brand: "VISA", card_name: "", prefund_amount: "3.00",
  });

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageError("");

    if (!["image/jpeg", "image/jpg", "image/png"].includes(file.type)) {
      setImageError("Please upload a JPEG or PNG image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageError("Image must be smaller than 5MB.");
      return;
    }

    try {
      const base64 = await fileToCompressedBase64(file);
      update("image", base64);
      setImagePreview(URL.createObjectURL(file));
    } catch {
      setImageError("Could not read that image. Try another file.");
    }
  };

  // ── Per-step validation ────────────────────────────────────────────
  const stepIsValid = () => {
    if (step === 0) {
      return form.first_name && form.last_name && form.email && form.phone && form.dob;
    }
    if (step === 1) {
      return form.bvn.length === 11 && form.nin.length === 11 && form.image;
    }
    if (step === 2) {
      return form.state && form.lga && form.street && form.postal_code;
    }
    if (step === 3) {
      return form.brand && (!form.prefund_amount || Number(form.prefund_amount) >= 3);
    }
    return false;
  };

  const goNext = () => {
    if (!stepIsValid()) {
      setError("Please fill in all required fields correctly.");
      return;
    }
    setError("");
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const goBack = () => {
    setError("");
    if (step === 0) navigate(-1);
    else setStep((s) => s - 1);
  };

  const handleSubmit = async () => {
    if (!stepIsValid()) {
      setError("Please complete all required fields.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await axiosInstance.post("/api/cards/create", form);
      navigate("/cards");
    } catch (err) {
      setError(err.response?.data?.message || "Card creation failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const progressPct = ((step + 1) / STEPS.length) * 100;

  return (
    <>
      <SEO
        title="Get a Virtual Dollar Card | PayStar"
        description="Complete KYC to get your PayStar USD virtual card — Visa or Mastercard."
        canonical="https://paystar.com.ng/cards/create"
        noIndex={true}
      />
      <div style={{ minHeight: "100vh", background: "var(--bg)", fontFamily: "var(--font-body)", paddingBottom: 80 }}>

        {/* Header */}
        <div className="page-header">
          <button onClick={goBack} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text2)", padding: 4 }}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem", color: "var(--text)" }}>
              Get Virtual Card
            </p>
            <p style={{ fontSize: "0.72rem", color: "var(--text3)" }}>
              Step {step + 1} of {STEPS.length} — {STEPS[step].label}
            </p>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ maxWidth: 480, margin: "0 auto", padding: "0 1.25rem" }}>
          <div style={{ height: 5, background: "var(--border)", borderRadius: 10, overflow: "hidden", marginTop: "0.5rem" }}>
            <motion.div
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              style={{ height: "100%", background: "var(--primary)", borderRadius: 10 }}
            />
          </div>

          {/* Step icons */}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.75rem", marginBottom: "0.5rem" }}>
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              const active = i === step;
              const done = i < step;
              return (
                <div key={s.key} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.3rem", flex: 1 }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: "50%",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: done ? "var(--primary)" : active ? "var(--primary-dim)" : "var(--bg2)",
                    border: `1.5px solid ${done ? "var(--primary)" : active ? "var(--primary)" : "var(--border)"}`,
                    color: done ? "#fff" : active ? "var(--primary)" : "var(--text3)",
                  }}>
                    {done ? <CheckCircle2 size={16} /> : <Icon size={15} />}
                  </div>
                  <span style={{ fontSize: "0.65rem", fontWeight: 600, color: active ? "var(--text)" : "var(--text3)" }}>
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ maxWidth: 480, margin: "0 auto", padding: "0.5rem 1.25rem 1.25rem" }}>

          {/* Error banner */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{
                  display: "flex", alignItems: "center", gap: "0.6rem",
                  padding: "0.85rem 1rem", borderRadius: "var(--r)", marginBottom: "1.25rem",
                  background: "var(--error-bg)", border: "1.5px solid #FECACA",
                  color: "var(--error)", fontSize: "0.85rem", fontWeight: 600,
                }}
              >
                <AlertCircle size={16} /> {error}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            key={step}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            style={{
              background: "var(--bg2)", border: "1px solid var(--border)",
              borderRadius: "var(--r-xl)", padding: "1.5rem",
            }}
          >
            {/* ── Step 1: Personal ── */}
            {step === 0 && (
              <>
                <Field label="First Name">
                  <input style={inputStyle} value={form.first_name}
                    onChange={(e) => update("first_name", e.target.value)} placeholder="e.g. Chidinma" />
                </Field>
                <Field label="Last Name">
                  <input style={inputStyle} value={form.last_name}
                    onChange={(e) => update("last_name", e.target.value)} placeholder="e.g. Okafor" />
                </Field>
                <Field label="Email">
                  <input style={inputStyle} type="email" value={form.email}
                    onChange={(e) => update("email", e.target.value)} placeholder="you@example.com" />
                </Field>
                <Field label="Phone Number">
                  <input style={inputStyle} value={form.phone}
                    onChange={(e) => update("phone", e.target.value)} placeholder="08031234567" />
                </Field>
                <Field label="Date of Birth">
                  <input style={{ ...inputStyle, marginBottom: 0 }} type="date" value={form.dob}
                    onChange={(e) => update("dob", e.target.value)} />
                </Field>
              </>
            )}

            {/* ── Step 2: Identity ── */}
            {step === 1 && (
              <>
                <Field label="BVN (11 digits)">
                  <input style={inputStyle} value={form.bvn} maxLength={11} inputMode="numeric"
                    onChange={(e) => update("bvn", e.target.value.replace(/\D/g, ""))} placeholder="12345678901" />
                </Field>
                <Field label="NIN (11 digits)">
                  <input style={inputStyle} value={form.nin} maxLength={11} inputMode="numeric"
                    onChange={(e) => update("nin", e.target.value.replace(/\D/g, ""))} placeholder="12345678901" />
                </Field>
                <Field label="Identity Document (JPEG or PNG)">
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      border: `1.5px dashed ${imageError ? "#FECACA" : "var(--border)"}`,
                      borderRadius: "var(--r-lg)", padding: "1.25rem",
                      textAlign: "center", cursor: "pointer", marginBottom: imageError ? "0.5rem" : 0,
                      background: "var(--bg)",
                    }}
                  >
                    {imagePreview ? (
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.75rem" }}>
                        <img src={imagePreview} alt="ID preview" style={{ width: 60, height: 60, borderRadius: 8, objectFit: "cover" }} />
                        <div style={{ textAlign: "left" }}>
                          <p style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text)" }}>Image selected</p>
                          <p style={{ fontSize: "0.72rem", color: "var(--text3)" }}>Tap to change</p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <Upload size={22} style={{ color: "var(--text3)", marginBottom: "0.4rem" }} />
                        <p style={{ fontSize: "0.82rem", color: "var(--text3)" }}>Tap to upload a valid ID (BVN/NIN slip, driver's license, etc.)</p>
                      </>
                    )}
                  </div>
                  {imageError && (
                    <p style={{ fontSize: "0.75rem", color: "var(--error)", marginBottom: "0.5rem" }}>{imageError}</p>
                  )}
                  <input ref={fileInputRef} type="file" accept="image/jpeg,image/png" onChange={handleImageSelect} style={{ display: "none" }} />
                </Field>
              </>
            )}

            {/* ── Step 3: Address ── */}
            {step === 2 && (
              <>
                <Field label="State">
                  <select style={inputStyle} value={form.state} onChange={(e) => update("state", e.target.value)}>
                    <option value="">Select state</option>
                    {NIGERIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </Field>
                <Field label="LGA">
                  <input style={inputStyle} value={form.lga}
                    onChange={(e) => update("lga", e.target.value)} placeholder="e.g. Ikeja" />
                </Field>
                <Field label="Street Address">
                  <input style={inputStyle} value={form.street}
                    onChange={(e) => update("street", e.target.value)} placeholder="e.g. 12 Allen Avenue" />
                </Field>
                <Field label="Postal Code">
                  <input style={{ ...inputStyle, marginBottom: 0 }} value={form.postal_code}
                    onChange={(e) => update("postal_code", e.target.value)} placeholder="e.g. 101233" />
                </Field>
              </>
            )}

            {/* ── Step 4: Card preferences ── */}
            {step === 3 && (
              <>
                <Field label="Card Brand">
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1rem" }}>
                    {["VISA", "MASTERCARD"].map((b) => (
                      <button
                        key={b}
                        onClick={() => update("brand", b)}
                        style={{
                          padding: "0.9rem", borderRadius: "var(--r-lg)",
                          border: `1.5px solid ${form.brand === b ? "var(--primary)" : "var(--border)"}`,
                          background: form.brand === b ? "var(--primary-dim)" : "var(--bg)",
                          color: form.brand === b ? "var(--primary)" : "var(--text2)",
                          fontWeight: 700, fontSize: "0.85rem", cursor: "pointer",
                        }}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label="Card Name (optional)">
                  <input style={inputStyle} value={form.card_name}
                    onChange={(e) => update("card_name", e.target.value)} placeholder={`${form.first_name} ${form.last_name}`.trim() || "e.g. My Shopping Card"} />
                </Field>
                <Field label="Prefund Amount (USD, min $3.00)">
                  <input style={{ ...inputStyle, marginBottom: 0 }} type="number" min="3" step="0.01"
                    value={form.prefund_amount} onChange={(e) => update("prefund_amount", e.target.value)} />
                </Field>
              </>
            )}
          </motion.div>

          {/* Navigation */}
          <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.25rem" }}>
            <button onClick={goBack} className="btn btn-ghost" style={{ flex: 1, justifyContent: "center" }}>
              {step === 0 ? "Cancel" : "Back"}
            </button>
            {step < STEPS.length - 1 ? (
              <button onClick={goNext} className="btn btn-primary" style={{ flex: 2, justifyContent: "center" }}>
                Next <ArrowRight size={16} />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="btn btn-primary"
                style={{ flex: 2, justifyContent: "center", opacity: submitting ? 0.7 : 1 }}
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="spin" /> Creating…
                  </>
                ) : (
                  <>
                    <CreditCard size={16} /> Create Card
                  </>
                )}
              </button>
            )}
          </div>

          <p style={{ fontSize: "0.72rem", color: "var(--text3)", textAlign: "center", marginTop: "1rem", lineHeight: 1.6 }}>
            Your BVN, NIN, and ID document are sent directly to our card partner for verification and are not stored on PayStar's servers.
          </p>
        </div>

        <BottomNav />
      </div>
    </>
  );
};

export default CreateVirtualCardPage;
