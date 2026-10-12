import SEO from "../components/ui/seo.jsx";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Clock, AlertTriangle } from "lucide-react";

const InfoCard = ({ icon: Icon, color, title, body }) => (
  <div style={{ display: "flex", gap: "0.875rem", background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--r)", padding: "1rem 1.25rem", marginBottom: "1rem" }}>
    <div style={{ width: 36, height: 36, borderRadius: "var(--r-sm)", background: `${color}15`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <Icon size={18} style={{ color }} />
    </div>
    <div>
      <p style={{ fontWeight: 700, fontSize: "0.88rem", color: "var(--text)", marginBottom: "0.2rem", fontFamily: "var(--font-display)" }}>{title}</p>
      <p style={{ fontSize: "0.82rem", color: "var(--text2)", lineHeight: 1.6 }}>{body}</p>
    </div>
  </div>
);

export default function RefundPolicy() {
  const navigate = useNavigate();

  return (
    <>
      <SEO
        title="Refund Policy – DataSmart"
        description="DataSmart's refund policy for failed transactions. We automatically refund failed transactions within 5 minutes."
        canonical="https://datasmart.com.ng/refund"
      />
      <div style={{ minHeight: "100vh", background: "var(--bg)", fontFamily: "var(--font-body)" }}>
        <div style={{ background: "linear-gradient(135deg, var(--primary), var(--primary-dark))", padding: "1.25rem 1.5rem" }}>
          <div style={{ maxWidth: 720, margin: "0 auto" }}>
            <button onClick={() => navigate(-1)} aria-label="Go back"
              style={{ background: "rgba(255,255,255,0.15)", border: "none", borderRadius: "var(--r-sm)", padding: "0.5rem", cursor: "pointer", color: "#fff", display: "flex", marginBottom: "1rem" }}>
              <ArrowLeft size={18} />
            </button>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.6rem", color: "#fff", margin: "0 0 0.3rem" }}>
              Refund Policy
            </h1>
            <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.85rem" }}>Simple, automatic, no forms needed</p>
          </div>
        </div>

        <div style={{ maxWidth: 720, margin: "0 auto", padding: "2rem 1.5rem" }}>

          <div style={{ marginBottom: "2rem" }}>
            <InfoCard icon={CheckCircle2} color="var(--success)" title="Automatic Refunds"
              body="If your transaction fails after your wallet is debited, the amount is automatically returned to your DataSmart wallet within 5 minutes. No manual request is needed." />
            <InfoCard icon={Clock} color="var(--warning)" title="Maximum Refund Time"
              body="In rare cases involving third-party delays, refunds may take up to 24 hours. If it has been more than 24 hours, please contact our support team." />
            <InfoCard icon={AlertTriangle} color="var(--error)" title="Non-Refundable Transactions"
              body="Successfully delivered services (airtime credited, data activated, cable TV subscribed) cannot be reversed. Please double-check the phone number and network before confirming." />
          </div>

          <div style={{ fontSize: "0.88rem", color: "var(--text2)", lineHeight: 1.8 }}>

            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.1rem", color: "var(--text)", marginBottom: "0.75rem" }}>
              When are you eligible for a refund?
            </h2>
            <ul style={{ paddingLeft: "1.25rem", marginBottom: "1.5rem" }}>
              <li style={{ marginBottom: "0.4rem" }}>Your wallet was debited but the service was not delivered</li>
              <li style={{ marginBottom: "0.4rem" }}>Transaction showed as failed or pending for more than 15 minutes</li>
              <li style={{ marginBottom: "0.4rem" }}>You received a duplicate charge for a single transaction</li>
              <li>A technical error occurred on our platform</li>
            </ul>

            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.1rem", color: "var(--text)", marginBottom: "0.75rem" }}>
              How to check your refund status
            </h2>
            <p style={{ marginBottom: "1rem" }}>Go to <strong>Transaction History</strong> and check the status of the transaction. Refunded transactions will show "Refunded" with a green badge. Your wallet balance will reflect the credit.</p>

            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.1rem", color: "var(--text)", marginBottom: "0.75rem" }}>
              What about wallet top-up refunds?
            </h2>
            <p style={{ marginBottom: "1rem" }}>Wallet funding via Paystack is processed in real time. If you were charged by Paystack but your wallet was not credited, contact us immediately with your Paystack transaction reference. We will investigate and credit your wallet within 2 hours.</p>

            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.1rem", color: "var(--text)", marginBottom: "0.75rem" }}>
              Need help?
            </h2>
            <p>If an automatic refund has not been processed within 24 hours, contact us:</p>
            <p style={{ marginTop: "0.5rem" }}>
              <strong>Email:</strong> support@datasmart.com.ng<br/>
              <strong>WhatsApp:</strong> Available on the Support page<br/>
              <strong>Response time:</strong> Within 2 hours (business hours, 8am–9pm WAT)
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
