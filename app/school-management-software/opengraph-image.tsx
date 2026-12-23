import { ImageResponse } from "next/og";
import { VENDOR } from "@/lib/vendor";

export const alt = `${VENDOR.brand}: school management software for Pakistan`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Preview image when the product page is shared on WhatsApp, Facebook, LinkedIn… */
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          color: "white",
          background: "linear-gradient(135deg, #0b1f4d 0%, #12307a 60%, #1d4ed8 100%)",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: "#f5c451", display: "flex" }} />
          <div style={{ fontSize: 40, fontWeight: 700 }}>{VENDOR.brand}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.1 }}>School Management Software</div>
          <div style={{ fontSize: 32, marginTop: 20, color: "rgba(255,255,255,0.8)" }}>
            Fees · Attendance · Results · Multi-campus · Parent portal
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#f5c451" }}>
          Free live demo · WhatsApp {VENDOR.phoneDisplay}
        </div>
      </div>
    ),
    size
  );
}
