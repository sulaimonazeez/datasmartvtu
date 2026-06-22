import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const ServicesGrid = ({ services }) => (
  <section style={{ marginTop: "1.75rem" }}>
    <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "0.9rem", color: "var(--text)", marginBottom: "0.75rem" }}>
      Services
    </p>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.6rem" }}>
      {services.map((s, i) => (
        <motion.div
          key={s.name}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: i * 0.03, duration: 0.2 }}
        >
          <Link to={s.nav} className="service-card" onClick={() => navigator.vibrate?.(6)}>
            <div className={`service-icon ${s.color}`}>{s.icon}</div>
            <span className="service-label">{s.name}</span>
          </Link>
        </motion.div>
      ))}
    </div>
  </section>
);

export default ServicesGrid;
