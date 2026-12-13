import { ImageResponse } from "next/og";
import { PROFILE } from "@/lib/portfolio-data";

export const alt = `${PROFILE.name} — ${PROFILE.role}`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const STACK_TAGS = [
  "TypeScript",
  "React",
  "Next.js",
  "Node.js",
  "PostgreSQL",
  "Docker",
  "Linux",
];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0A0A0C",
          color: "#FFFFFF",
          padding: "56px 64px",
          fontFamily: "monospace",
          border: "2px solid #27272A",
        }}
      >
        {/* Top Terminal Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #27272A",
            paddingBottom: "20px",
            fontSize: "22px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                display: "flex",
                backgroundColor: "#FF5A36",
                color: "#0A0A0C",
                padding: "6px 14px",
                fontWeight: 700,
              }}
            >
              {`[0:${PROFILE.handle}]`}
            </div>
            <div style={{ display: "flex", color: "#A1A1AA" }}>
              {"adityapraja.in // ~/portfolio"}
            </div>
          </div>

          <div
            style={{
              border: "1px solid #27272A",
              padding: "6px 14px",
              color: "#756A9F",
              fontSize: "20px",
              fontWeight: 700,
            }}
          >
            {PROFILE.role}
          </div>
        </div>

        {/* Center Hero Block */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: "28px",
              fontWeight: 700,
            }}
          >
            <span style={{ color: "#A1A1AA" }}>adityapraja</span>
            <span style={{ color: "#FF5A36" }}>$</span>
            <span style={{ color: "#FFFFFF" }}>whoami</span>
            <div
              style={{
                width: "16px",
                height: "28px",
                backgroundColor: "#FF5A36",
              }}
            />
          </div>

          <div
            style={{
              fontSize: "76px",
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1.04,
            }}
          >
            ADITYA PRAJAPATI
          </div>

          <div
            style={{
              fontSize: "24px",
              color: "#A1A1AA",
              lineHeight: 1.45,
              maxWidth: "960px",
            }}
          >
            {PROFILE.summary}
          </div>
        </div>

        {/* Bottom Stack & Status Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #27272A",
            paddingTop: "22px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {STACK_TAGS.map((tag) => (
              <div
                key={tag}
                style={{
                  border: "1px solid #27272A",
                  backgroundColor: "#111115",
                  padding: "6px 12px",
                  fontSize: "18px",
                  color: "#E4E4E7",
                }}
              >
                {tag}
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontSize: "20px",
              color: "#FF5A36",
              fontWeight: 700,
            }}
          >
            <span>exit 0</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
