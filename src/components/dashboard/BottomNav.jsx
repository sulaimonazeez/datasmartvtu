import React from "react";
import { Link } from "react-router-dom";
import { BOTTOM_TABS } from "./dashboardConstants.jsx";

export const BottomNav = ({ active = "home" }) => {
  const activeIndex = BOTTOM_TABS.findIndex((t) => t.id === active);

  return (
    <nav aria-label="Main navigation" className="bottom-nav">
      {activeIndex !== -1 && (
        <div
          className="bottom-nav-indicator"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: `${100 / BOTTOM_TABS.length}%`,
            height: "100%",
            transform: `translateX(${activeIndex * 100}%)`,
            transition: "transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)",
            pointerEvents: "none",
            zIndex: 0,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: "-6px",
              margin: "auto",
              width: 40,
              height: 40,
              borderRadius: "999px",
              background: "var(--primary-dim)",
            }}
          />
        </div>
      )}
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
            style={{ position: "relative", zIndex: 1 }}
          >
            <div className="nav-icon">{t.icon}</div>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
};
