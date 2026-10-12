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

export default function TermsOfService() {
  const navigate = useNavigate();
  const lastUpdated = "June 2025";

  return (
    <>
      <SEO
        title="Terms of Service – DataSmart"
        description="Read DataSmart's Terms of Service. By using DataSmart you agree to these terms governing your use of our VTU and payment platform."
        canonical="https://datasmart.com.ng/terms"
      />
      <div style={{ minHeight: "100vh", background: "var(--bg)", fontFamily: "var(--font-body)" }}>
        <div style={{ background: "linear-gradient(135deg, var(--primary), var(--primary-dark))", padding: "1.25rem 1.5rem" }}>
          <div style={{ maxWidth: 720, margin: "0 auto" }}>
            <button onClick={() => navigate(-1)} aria-label="Go back"
              style={{ background: "rgba(255,255,255,0.15)", border: "none", borderRadius: "var(--r-sm)", padding: "0.5rem", cursor: "pointer", color: "#fff", display: "flex", marginBottom: "1rem" }}>
              <ArrowLeft size={18} />
            </button>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.6rem", color: "#fff", margin: "0 0 0.3rem" }}>
              Terms of Service
            </h1>
            <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.85rem" }}>Last updated: {lastUpdated}</p>
          </div>
        </div>

        <div style={{ maxWidth: 720, margin: "0 auto", padding: "2rem 1.5rem" }}>

          <Section title="1. Acceptance of Terms">
            <p>By creating an account or using the DataSmart platform ("Service"), you agree to be bound by these Terms of Service. If you do not agree, please do not use the Service. These terms constitute a legally binding agreement between you and DataSmart.</p>
          </Section>

          <Section title="2. Eligibility">
            <p>You must be at least 18 years old to use DataSmart. By using the Service, you confirm that you are of legal age and have the legal capacity to enter into this agreement. We reserve the right to terminate accounts of users who provide false information about their age.</p>
          </Section>

          <Section title="3. Account Responsibilities">
            <p>You are responsible for:</p>
            <ul style={{ paddingLeft: "1.25rem", marginTop: "0.5rem" }}>
              <li style={{ marginBottom: "0.35rem" }}>Keeping your password and transaction PIN confidential</li>
              <li style={{ marginBottom: "0.35rem" }}>All activity that occurs under your account</li>
              <li style={{ marginBottom: "0.35rem" }}>Notifying us immediately of any unauthorised access at <strong>support@datasmart.com.ng</strong></li>
              <li>Ensuring the accuracy of information on your account</li>
            </ul>
          </Section>

          <Section title="4. Wallet & Transactions">
            <p>Your DataSmart wallet is a stored-value account for use exclusively on the DataSmart platform. By funding your wallet, you acknowledge:</p>
            <ul style={{ paddingLeft: "1.25rem", marginTop: "0.5rem" }}>
              <li style={{ marginBottom: "0.35rem" }}>Wallet funds are not bank deposits and do not attract interest</li>
              <li style={{ marginBottom: "0.35rem" }}>Minimum deposit and transaction limits may apply per CBN guidelines</li>
              <li style={{ marginBottom: "0.35rem" }}>All transactions are final once processed; see our Refund Policy for failed transaction recovery</li>
              <li>We may place a hold on funds if we suspect fraudulent activity</li>
            </ul>
          </Section>

          <Section title="5. Prohibited Uses">
            <p>You must not use DataSmart to:</p>
            <ul style={{ paddingLeft: "1.25rem", marginTop: "0.5rem" }}>
              <li style={{ marginBottom: "0.35rem" }}>Engage in money laundering, fraud, or any illegal activity</li>
              <li style={{ marginBottom: "0.35rem" }}>Purchase services for resale without a Reseller account</li>
              <li style={{ marginBottom: "0.35rem" }}>Attempt to hack, reverse-engineer, or compromise our systems</li>
              <li>Violate any applicable Nigerian or international law</li>
            </ul>
          </Section>

          <Section title="6. Service Availability">
            <p>We strive for 99.9% uptime but do not guarantee uninterrupted access. Network failures, maintenance windows, and third-party telecom outages may affect transaction processing. We will notify users of planned maintenance via in-app notifications.</p>
          </Section>

          <Section title="7. Fees">
            <p>Service fees (if any) are displayed before you confirm each transaction. We reserve the right to introduce, modify, or remove fees with 14 days' notice to active users. Current pricing is always available on the Pricing page.</p>
          </Section>

          <Section title="8. Intellectual Property">
            <p>All content, branding, and software on DataSmart is owned by us or licensed to us. You may not copy, reproduce, or distribute any part of the Service without our written permission.</p>
          </Section>

          <Section title="9. Limitation of Liability">
            <p>To the maximum extent permitted by Nigerian law, DataSmart shall not be liable for indirect, incidental, or consequential damages arising from your use of the Service. Our total liability to you shall not exceed the amount of the disputed transaction.</p>
          </Section>

          <Section title="10. Termination">
            <p>We may suspend or terminate your account if you breach these Terms, engage in fraud, or if required by a regulatory authority. You may close your account at any time by contacting support. Any remaining wallet balance will be refunded to your registered bank account within 5–10 business days.</p>
          </Section>

          <Section title="11. Governing Law">
            <p>These Terms are governed by the laws of the Federal Republic of Nigeria. Any disputes shall be subject to the exclusive jurisdiction of the courts of Lagos State, Nigeria.</p>
          </Section>

          <Section title="12. Contact">
            <p>
              <strong>Email:</strong> legal@datasmart.com.ng<br/>
              <strong>Support:</strong> Available via the Support page
            </p>
          </Section>

          <div style={{ background: "var(--primary-dim)", border: "1px solid var(--border2)", borderRadius: "var(--r)", padding: "1rem 1.25rem", fontSize: "0.82rem", color: "var(--text2)" }}>
            These Terms were last reviewed in {lastUpdated}. Continued use of DataSmart after any update constitutes acceptance of the revised Terms.
          </div>
        </div>
      </div>
    </>
  );
}
