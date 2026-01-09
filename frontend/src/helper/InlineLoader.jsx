// src/helpers/InlineLoader.jsx
import React from "react";

export default function InlineLoader({ text = "Processing...", size = 20, color = "#007bff" }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
      <div
        style={{
          width: size,
          height: size,
          border: `${Math.ceil(size / 5)}px solid #ddd`,
          borderTop: `${Math.ceil(size / 5)}px solid ${color}`,
          borderRadius: "50%",
          animation: "spin 1s linear infinite",
        }}
      />
      <span style={{ fontSize: "14px", fontWeight: "500", color }}>{text}</span>

      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
}
