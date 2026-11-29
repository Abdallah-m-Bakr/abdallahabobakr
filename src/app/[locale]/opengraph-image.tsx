import { ImageResponse } from "next/og";

export const alt = "Abdallah Abo Bakr — Full-stack Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return [{ locale: "ar" }, { locale: "en" }];
}

/** Dunes-styled OpenGraph card, generated at build time (latin text). */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#191713",
          color: "#FFF7E9",
          padding: "72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 32,
              background: "#F3B674",
              color: "#19120B",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
              fontWeight: 700,
            }}
          >
            AB
          </div>
          <div
            style={{
              fontSize: 22,
              color: "#C8BBAB",
              letterSpacing: 2,
              textTransform: "uppercase",
            }}
          >
            Portfolio
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.1 }}>
            Abdallah Abo Bakr
          </div>
          <div style={{ fontSize: 34, color: "#F3B674" }}>
            Full-stack Developer · Frontend focus
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            fontSize: 22,
            color: "#C8BBAB",
          }}
        >
          <div style={{ display: "flex", gap: 24 }}>
            <span>Next.js</span>
            <span>·</span>
            <span>TypeScript</span>
            <span>·</span>
            <span>NestJS</span>
            <span>·</span>
            <span>React</span>
          </div>
          <div style={{ width: 420, height: 6, borderRadius: 3, background: "#F3B674" }} />
        </div>
      </div>
    ),
    size
  );
}
