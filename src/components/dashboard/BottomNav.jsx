import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BOTTOM_TABS } from "./dashboardConstants.jsx";

export const BottomNav = ({ active = "home" }) => (
  <nav aria-label="Main navigation" className="bottom-nav">
    {BOTTOM_TABS.map((t) => {
      const isActive = active === t.id;
      return (
        <Link
          key={t.id}
          to={t.nav}
          className={`nav-tab${isActive ? " active" : ""}`}
          aria-current={isActive ? "page" : undefined}
          aria-label={t.label}
          onClick={() => navigator.vibrate?.(8)}
        >
          <div className="nav-icon" style={{ position: "relative" }}>
            {isActive && (
              <motion.div
                layoutId="bottom-nav-indicator"
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
                style={{
                  position: "absolute", inset: -6, borderRadius: "999px",
                  background: "var(--primary-dim)", zIndex: -1,
                }}
              />
            )}
            {t.icon}
          </div>
          {t.label}
        </Link>
      );
    })}
  </nav>
);
