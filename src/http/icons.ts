import { readFileSync } from "node:fs";
import type { FastifyInstance } from "fastify";

/** Billo's icons, from /assets (copied into the image next to dist/). Read once at startup. */
const dir = new URL("../../assets/", import.meta.url);
const ICONS = [
  { path: "/favicon.svg", file: "favicon.svg", type: "image/svg+xml" },
  { path: "/favicon.ico", file: "favicon-32.png", type: "image/png" }, // browsers ask for this by default
  { path: "/apple-touch-icon.png", file: "apple-touch-icon.png", type: "image/png" },
] as const;

/** <link> tags for page heads. */
export const ICON_LINKS =
  `<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="32x32">` +
  `<link rel="apple-touch-icon" href="/apple-touch-icon.png">`;

export function registerIcons(app: FastifyInstance) {
  for (const icon of ICONS) {
    const body = readFileSync(new URL(icon.file, dir));
    app.get(icon.path, async (_req, reply) =>
      reply
        .type(icon.type)
        .header("Cache-Control", "public, max-age=86400")
        .header("X-Content-Type-Options", "nosniff")
        // An SVG opened directly is a document; this keeps it from ever running script.
        .header("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'")
        .send(body),
    );
  }
}
