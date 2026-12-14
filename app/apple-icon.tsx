import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: "#0A0A0C",
        }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 512 512"
          width="180"
          height="180"
          fill="none"
        >
          <rect width="512" height="512" fill="#0A0A0C" />
          <rect x="20" y="20" width="472" height="472" stroke="#27272A" strokeWidth="4" />
          <rect x="36" y="36" width="8" height="8" fill="#FF5A36" />
          <rect x="468" y="36" width="8" height="8" fill="#27272A" />
          <rect x="36" y="468" width="8" height="8" fill="#27272A" />
          <rect x="468" y="468" width="8" height="8" fill="#756A9F" />
          <path
            d="M229 114L349 398H299L229 224L159 398H109L229 114Z"
            fill="#FFFFFF"
          />
          <rect x="166" y="294" width="126" height="36" fill="#FFFFFF" />
          <rect x="358" y="340" width="44" height="58" fill="#FF5A36" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
