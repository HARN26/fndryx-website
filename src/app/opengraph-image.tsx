import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";

// Site-wide share image (link previews on LinkedIn, iMessage, Slack...):
// the wordmark and the tagline on dark steel. No photo (Dec 2026 launch
// design). The Journal posts have their own share images and are untouched.
// The wordmark is the official FNDRYx SVG (asset pack), recolored for dark
// backgrounds: FNDRY in steel-100, x in orange #c2410c. Rebuilding it from
// fonts let the x collide with the Y, so don't.
export const alt = "FNDRYx: The data layer of the startup ecosystem";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const FILES = {
  syne700: new URL(
    "../../node_modules/@fontsource/syne/files/syne-latin-700-normal.woff",
    import.meta.url,
  ),
  wordmark: new URL("../lib/og/fndryx-wordmark-dark.svg", import.meta.url),
} as const;

async function load(label: string, fileUrl: URL): Promise<Buffer | null> {
  try {
    return await readFile(fileUrl);
  } catch (err) {
    console.error(`[opengraph-image] Failed to read ${label}:`, err);
    return null;
  }
}

const toArrayBuffer = (b: Buffer) =>
  b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;

export default async function Image() {
  const [syne700, wordmark] = await Promise.all([
    load("Syne 700", FILES.syne700),
    load("wordmark", FILES.wordmark),
  ]);

  const fonts: {
    name: string;
    data: ArrayBuffer;
    weight: 700;
    style: "normal";
  }[] = [];
  if (syne700)
    fonts.push({ name: "Syne", data: toArrayBuffer(syne700), weight: 700, style: "normal" });

  const wordmarkSrc = wordmark
    ? `data:image/svg+xml;base64,${wordmark.toString("base64")}`
    : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#0f172a",
          position: "relative",
        }}
      >
        {/* A steel line along the bottom with the orange x at its end */}
        <div
          style={{
            position: "absolute",
            left: 80,
            right: 80,
            bottom: 96,
            height: 3,
            background: "#334155",
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            width: 1040,
            height: "100%",
            paddingLeft: 80,
            paddingRight: 40,
            paddingBottom: 60,
          }}
        >
          {wordmarkSrc && (
            // The SVG has built-in side margins; -22px lines its F up with the text below.
            <img
              src={wordmarkSrc}
              alt="FNDRYx"
              width={520}
              height={97}
              style={{ width: 520, height: 97, marginLeft: -22 }}
            />
          )}
          <div
            style={{
              display: "flex",
              marginTop: 36,
              fontFamily: "Syne",
              fontWeight: 700,
              fontSize: 58,
              lineHeight: 1.12,
              color: "#f1f5f9",
              letterSpacing: "-0.01em",
            }}
          >
            The data layer of the startup ecosystem.
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 40,
              width: 72,
              height: 4,
              background: "#c2410c",
            }}
          />
        </div>
      </div>
    ),
    {
      ...size,
      fonts: fonts.length > 0 ? fonts : undefined,
    },
  );
}
