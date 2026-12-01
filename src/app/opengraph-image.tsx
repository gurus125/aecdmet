import { ImageResponse } from "next/og";

export const alt = "AEC-DMET — Association of Ex-Cadets of DMET Kolkata";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Branded preview image shown when the site is shared on WhatsApp, LinkedIn, Facebook etc. */
export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(180deg, #081726 0%, #102A43 60%, #1B4266 100%)",
          color: "white",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 3, height: 64, background: "#C6A15B" }} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 44, letterSpacing: 2 }}>AEC · DMET</div>
            <div style={{ fontSize: 16, letterSpacing: 5, color: "rgba(255,255,255,0.6)", fontFamily: "sans-serif" }}>ASSOCIATION OF EX-CADETS OF DMET KOLKATA</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, lineHeight: 1.05 }}>United by Heritage.</div>
          <div style={{ fontSize: 76, lineHeight: 1.05, fontStyle: "italic", color: "#C6A15B" }}>Connected by the Sea.</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "rgba(255,255,255,0.7)", fontFamily: "sans-serif", borderTop: "1px solid rgba(255,255,255,0.2)", paddingTop: 24 }}>
          <span>DMET since 10 August 1949</span>
          <span>DMET Day · 14 December</span>
        </div>
      </div>
    ),
    size,
  );
}
