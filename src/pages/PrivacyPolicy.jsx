import SEO from "../components/ui/seo.jsx";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const Section = ({ title, children }) => (
  <div style={{ marginBottom: "2rem" }}>
    <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.1rem", color: "var(--text)", marginBottom: "0.75rem" }}>
      {title}
    </h2>
    <div style={{ fontSize: "0.88rem", color: "var(--text2)", lineHeight: 1.8 }}>
      {children}
    </div>
  </div>
);

export default function PrivacyPolicy() {
  const navigate = useNavigate();
  const lastUpdated = "June 2025";

  return (
    <>
      <SEO
        title="Privacy Policy – DataSmart"
        description="How DataSmart collects, uses, and protects your personal information in compliance with NDPR and CBN regulations."
        canonical="https://datasmart.com.ng/privacy"
      />
      <div style={{ minHeight: "100vh", background: "var(--bg)", fontFamily: "var(--font-body)" }}>
        <div style={{ background: "linear-gradient(135deg, var(--primary), var(--primary-dark))", padding: "1.25rem 1.5rem" }}>
          <div style={{ maxWidth: 720, margin: "0 auto" }}>
            <button onClick={() => navigate(-1)} aria-label="Go back"
              style={{ background: "rgba(255,255,255,0.15)", border: "none", borderRadius: "var(--r-sm)", padding: "0.5rem", cursor: "pointer", color: "#fff", display: "flex", marginBottom: "1rem" }}>
              <ArrowLeft size={18} />
            </button>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.6rem", color: "#fff", margin: "0 0 0.3rem" }}>
              Privacy Policy
            </h1>
            <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.85rem" }}>Last updated: {lastUpdated}</p>
          </div>
        </div>

        <div style={{ maxWidth: 720, margin: "0 auto", padding: "2rem 1.5rem" }}>

          <Section title="1. Introduction">
            <p>DataSmart ("we", "us", "our") is committed to protecting your personal information. This Privacy Policy explains how we collect, use, share, and safeguard your data when you use our platform at datasmart.com.ng and our mobile application.</p>
            <p style={{ marginTop: "0.75rem" }}>We comply with the Nigeria Data Protection Regulation (NDPR) 2019 and guidelines issued by the National Information Technology Development Agency (NITDA) and the Central Bank of Nigeria (CBN).</p>
          </Section>

          <Section title="2. Information We Collect">
            <p><strong>Account information:</strong> Name, email address, phone number, and password when you create an account.</p>
            <p style={{ marginTop: "0.5rem" }}><strong>Transaction data:</strong> Records of all purchases, wallet funding, and service transactions on your account.</p>
            <p style={{ marginTop: "0.5rem" }}><strong>Device information:</strong> IP address, device type, browser type, and operating system for security and fraud prevention.</p>
            <p style={{ marginTop: "0.5rem" }}><strong>Usage data:</strong> How you interact with our platform, pages visited, and features used, to improve our services.</p>
            <p style={{ marginTop: "0.5rem" }}><strong>KYC data:</strong> Where required by CBN regulations, we may request identity verification documents.</p>
          </Section>

          <Section title="3. How We Use Your Information">
            <p>We use your information to:</p>
            <ul style={{ paddingLeft: "1.25rem", marginTop: "0.5rem" }}>
              <li style={{ marginBottom: "0.35rem" }}>Process your transactions and deliver purchased services</li>
              <li style={{ marginBottom: "0.35rem" }}>Maintain and secure your wallet</li>
              <li style={{ marginBottom: "0.35rem" }}>Send transaction receipts and account notifications</li>
              <li style={{ marginBottom: "0.35rem" }}>Comply with CBN anti-money laundering (AML) requirements</li>
              <li style={{ marginBottom: "0.35rem" }}>Detect and prevent fraud and unauthorised access</li>
              <li style={{ marginBottom: "0.35rem" }}>Improve our platform and personalise your experience</li>
              <li>Respond to your support requests</li>
            </ul>
          </Section>

          <Section title="4. Data Sharing">
            <p>We do not sell your personal data. We share your information only with:</p>
            <ul style={{ paddingLeft: "1.25rem", marginTop: "0.5rem" }}>
              <li style={{ marginBottom: "0.35rem" }}><strong>Payment processors</strong> (e.g. Paystack) to process wallet funding</li>
              <li style={{ marginBottom: "0.35rem" }}><strong>Telecom providers</strong> to fulfil airtime, data, and cable purchases</li>
              <li style={{ marginBottom: "0.35rem" }}><strong>Regulatory authorities</strong> where required by law (CBN, EFCC, FIRS)</li>
              <li>Cloud infrastructure providers operating under strict data processing agreements</li>
            </ul>
          </Section>

          <Section title="5. Data Security">
            <p>Your data is encrypted in transit using TLS 1.3 and at rest using AES-256 encryption. We implement access controls, audit logs, and regular security reviews. However, no internet transmission is 100% secure — please use a strong password and enable two-factor authentication.</p>
          </Section>

          <Section title="6. Data Retention">
            <p>We retain your account data for the duration of your account and for 7 years thereafter as required by Nigerian financial regulations. Transaction records are retained for a minimum of 5 years per CBN requirements.</p>
          </Section>

          <Section title="7. Your Rights">
            <p>Under the NDPR, you have the right to:</p>
            <ul style={{ paddingLeft: "1.25rem", marginTop: "0.5rem" }}>
              <li style={{ marginBottom: "0.35rem" }}>Access the personal data we hold about you</li>
              <li style={{ marginBottom: "0.35rem" }}>Request correction of inaccurate data</li>
              <li style={{ marginBottom: "0.35rem" }}>Request deletion of your data (subject to legal retention requirements)</li>
              <li>Withdraw consent for marketing communications at any time</li>
            </ul>
            <p style={{ marginTop: "0.75rem" }}>To exercise these rights, contact us at <strong>privacy@datasmart.com.ng</strong>.</p>
          </Section>

          <Section title="8. Cookies">
            <p>We use essential cookies for session management and authentication. We do not use third-party advertising cookies. You can disable cookies in your browser, but this may affect platform functionality.</p>
          </Section>

          <Section title="9. Changes to This Policy">
            <p>We may update this policy from time to time. We will notify you of significant changes via email or an in-app notification at least 14 days before the change takes effect.</p>
          </Section>

          <Section title="10. Contact Us">
            <p>For privacy-related questions or complaints:</p>
            <p style={{ marginTop: "0.5rem" }}>
              <strong>Email:</strong> privacy@datasmart.com.ng<br/>
              <strong>WhatsApp:</strong> Available via the Support page<br/>
              <strong>Address:</strong> Lagos, Nigeria
            </p>
          </Section>

          <div style={{ background: "var(--primary-dim)", border: "1px solid var(--border2)", borderRadius: "var(--r)", padding: "1rem 1.25rem", fontSize: "0.82rem", color: "var(--text2)" }}>
            This policy was last reviewed in {lastUpdated} and complies with the Nigeria Data Protection Regulation (NDPR) 2019 and CBN Consumer Protection Framework.
          </div>
        </div>
      </div>
    </>
  );
}
