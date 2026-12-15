import { ImageResponse } from "next/og"

const size = { width: 1200, height: 630 }


// Green Roamer brand: --primary green, --accent gold, near-black ground.
export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: 80,
          background: "#0a0a0a",
          color: "#fafafa",
          borderTop: "16px solid #16a34a",
        }}
      >
        <div style={{ fontWeight: 800, fontSize: 92, lineHeight: 1, letterSpacing: -3 }}>
          SAHAN SACHINTHA
        </div>
        <div style={{ marginTop: 28, fontSize: 40, color: "#a3a3a3" }}>
          Full-stack software engineer · Web and mobile
        </div>
        <div
          style={{
            marginTop: "auto",
            display: "flex",
            justifyContent: "space-between",
            fontSize: 26,
            color: "#e6c164",
          }}
        >
          <span>sahansachintha.vercel.app</span>
          <span>greenroamer.vercel.app/developer</span>
        </div>
      </div>
    ),
    size,
  )
}
