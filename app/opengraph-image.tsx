import { ImageResponse } from "next/og";
import { PORTFOLIO_CONFIG } from "@/data/portfolio-config";

export const alt = "Portfolio Preview Card";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function Image() {
  const { intro, meta } = PORTFOLIO_CONFIG;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          backgroundColor: "#fafaf9",
          color: "#1c1917",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        {/* Top bar trace summary */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: "20px",
              fontFamily: "monospace",
              color: "#78716c",
              border: "1px solid #e7e5e4",
              padding: "8px 16px",
              borderRadius: "9999px",
              backgroundColor: "#f5f5f4",
            }}
          >
            <span
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "9999px",
                backgroundColor: "#22c55e",
              }}
            />
            Thought for 3s // {meta.author}
          </div>

          <div
            style={{
              fontSize: "18px",
              fontFamily: "monospace",
              color: "#a8a29e",
            }}
          >
            AI CHAT PORTFOLIO
          </div>
        </div>

        {/* Center Main Typography */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            maxWidth: "900px",
          }}
        >
          <h1
            style={{
              fontSize: "56px",
              fontWeight: 800,
              lineHeight: 1.15,
              margin: 0,
              letterSpacing: "-0.02em",
            }}
          >
            Hi, I’m {intro.name}
          </h1>

          <p
            style={{
              fontSize: "28px",
              color: "#57534e",
              margin: 0,
              lineHeight: 1.4,
            }}
          >
            A {intro.role} based in {intro.location}.
          </p>

          <p
            style={{
              fontSize: "22px",
              color: "#78716c",
              margin: 0,
              lineHeight: 1.4,
            }}
          >
            Currently {intro.currentPosition} at {intro.company}.
          </p>
        </div>

        {/* Bottom tags */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            fontSize: "16px",
            fontFamily: "monospace",
            color: "#44403c",
          }}
        >
          <div
            style={{
              backgroundColor: "#e7e5e4",
              padding: "6px 14px",
              borderRadius: "8px",
            }}
          >
            Next.js 16
          </div>
          <div
            style={{
              backgroundColor: "#e7e5e4",
              padding: "6px 14px",
              borderRadius: "8px",
            }}
          >
            React 19
          </div>
          <div
            style={{
              backgroundColor: "#e7e5e4",
              padding: "6px 14px",
              borderRadius: "8px",
            }}
          >
            Tailwind CSS v4
          </div>
          <div
            style={{
              backgroundColor: "#e7e5e4",
              padding: "6px 14px",
              borderRadius: "8px",
            }}
          >
            Simulated AI Chat
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
