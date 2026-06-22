import React from "react";

// Inject the shimmer keyframes once, globally, instead of requiring a
// CSS file change. Static gray blocks read as "broken"; a moving
// gradient sweep reads as "loading" — small change, big perceived-speed win.
let stylesInjected = false;
function ensureShimmerKeyframes() {
  if (stylesInjected || typeof document === "undefined") return;
  const style = document.createElement("style");
  style.setAttribute("data-shimmer-keyframes", "true");
  style.textContent = `
    @keyframes ps-shimmer-sweep {
      0% { background-position: -200% 0; }
      100% { background-position: 200% 0; }
    }
  `;
  document.head.appendChild(style);
  stylesInjected = true;
}

export const Shimmer = ({ className = "", style = {} }) => {
  ensureShimmerKeyframes();
  return (
    <div
      className={className}
      style={{
        background:
          "linear-gradient(90deg, var(--border) 25%, var(--bg2) 50%, var(--border) 75%)",
        backgroundSize: "200% 100%",
        animation: "ps-shimmer-sweep 1.4s ease-in-out infinite",
        borderRadius: "var(--r-sm)",
        ...style,
      }}
    />
  );
};

export const ShimmerTxRow = () => (
  <div
    style={{
      display: "flex",
      gap: "0.75rem",
      padding: "0.85rem 0",
      borderBottom: "1px solid var(--border)",
    }}
  >
    <Shimmer style={{ width: 44, height: 44, borderRadius: "var(--r)", flexShrink: 0 }} />
    <div style={{ flex: 1 }}>
      <Shimmer style={{ height: 14, width: "60%", marginBottom: 8 }} />
      <Shimmer style={{ height: 11, width: "35%" }} />
    </div>
    <Shimmer style={{ height: 14, width: 56 }} />
  </div>
);
