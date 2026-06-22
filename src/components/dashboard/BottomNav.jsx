import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BOTTOM_TABS } from "./dashboardConstants.jsx";

/**
 * Bottom nav with a sliding pill behind the active icon.
 * Uses framer-motion's layoutId — when the same layoutId mounts under a
 * different tab after navigation, framer-motion animates the pill from
 * its old position to its new one automatically (a "shared layout"
 * transition). This is one of the few spots in the app where reaching
 * for framer-motion over plain CSS is worth the cost: CSS can't animate
 * "move to wherever the active tab now is" without manually tracking
 * DOM positions yourself.
 */
export const BottomNav = ({ active = "home" }) => (
  <div className="bottom-nav">
    {BOTTOM_TABS.map((t) => {
      const isActive = active === t.id;
      return (
        <Link
          key={t.id}
          to={t.nav}
          className={`nav-tab${isActive ? " active" : ""}`}
          onClick={() => navigator.vibrate?.(8)}
        >
          <div className="nav-icon" style={{ position: "relative" }}>
            {isActive && (
              <motion.div
                layoutId="bottom-nav-indicator"
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
                style={{
                  position: "absolute",
                  inset: -6,
                  borderRadius: "999px",
                  background: "var(--primary-dim)",
                  zIndex: -1,
                }}
              />
            )}
            {t.icon}
          </div>
          {t.label}
        </Link>
      );
    })}
  </div>
);
