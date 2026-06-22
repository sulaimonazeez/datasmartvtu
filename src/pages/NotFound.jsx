// src/pages/NotFound.jsx
import { Link, useNavigate } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        
        <div style={styles.emoji}>🚫</div>

        <h1 style={styles.title}>404</h1>
        <p style={styles.subtitle}>
          Oops! The page you're looking for doesn't exist.
        </p>

        <div style={styles.actions}>
          <button
            onClick={() => navigate(-1)}
            style={styles.buttonSecondary}
          >
            Go Back
          </button>

          <Link to="/" style={styles.buttonPrimary}>
            Go Home
          </Link>
        </div>

        <p style={styles.smallText}>
          If you think this is a mistake, contact support.
        </p>
      </div>
    </div>
  );
};

const styles = {
  wrapper: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg, #0f172a, #1e293b)",
    padding: 20,
    color: "#fff",
  },
  card: {
    textAlign: "center",
    maxWidth: 420,
    padding: 30,
    borderRadius: 16,
    background: "rgba(255,255,255,0.05)",
    backdropFilter: "blur(12px)",
    border: "1px solid rgba(255,255,255,0.1)",
  },
  emoji: {
    fontSize: 50,
    marginBottom: 10,
  },
  title: {
    fontSize: 80,
    margin: 0,
    fontWeight: "bold",
    color: "#F97316",
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.8,
    marginBottom: 20,
  },
  actions: {
    display: "flex",
    gap: 10,
    justifyContent: "center",
    marginBottom: 15,
  },
  buttonPrimary: {
    padding: "10px 16px",
    background: "#F97316",
    color: "#fff",
    borderRadius: 8,
    textDecoration: "none",
    fontWeight: 600,
  },
  buttonSecondary: {
    padding: "10px 16px",
    background: "transparent",
    border: "1px solid #fff",
    color: "#fff",
    borderRadius: 8,
    cursor: "pointer",
  },
  smallText: {
    fontSize: 12,
    opacity: 0.6,
  },
};

export default NotFound;