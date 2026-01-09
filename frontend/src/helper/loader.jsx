// import React from "react";
// import InlineLoader from "./InlineLoader";

// export default function Loader({ text = "Loading...", size = 50 }) {
//   return (
//     <div
//       style={{
//         display: "flex",
//         justifyContent: "center",
//         alignItems: "center",
//         height: "70vh", // full-page vertically centered
//       }}
//     >
//       <InlineLoader text={text} size={size} />
//     </div>
//   );
// }












import React from "react";

export default function Loader({ text = "Processing...", size = 60 }) {
  return (
    <div
      style={{
        width: "100%",
        height: "70vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        background: "rgba(255,255,255,0.6)",
        backdropFilter: "blur(3px)",
      }}
    >
      <div
        style={{
          width: size,
          height: size,
          border: "6px solid #ddd",
          borderTop: "6px solid #007bff",
          borderRadius: "50%",
          animation: "spin 1s linear infinite",
        }}
      />

      <p
        style={{
          marginTop: "15px",
          fontSize: "18px",
          fontWeight: "600",
          color: "#333",
        }}
      >
        {text}
      </p>

      {/* Spinner Animation */}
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
