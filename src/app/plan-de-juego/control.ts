import { createHash } from "node:crypto";
import { cookies } from "next/headers";

export const ensayo =
  process.env.VERCEL_ENV === "preview" ||
  (!process.env.VERCEL_ENV && process.env.PDJ_MODO === "ensayo");
export const apertura = Date.parse("2027-01-13T19:00:00-06:00");
export const motorAbierto = () => ensayo || Date.now() >= apertura;
export const noCache = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};
export const cerrado = () =>
  new Response(null, { status: 404, headers: noCache });
export const activo = () =>
  process.env.VERCEL_ENV === "production" &&
  process.env.PDJ_MODO === "activo" &&
  process.env.PDJ_AVISO_VALIDADO === "si" &&
  process.env.PDJ_KIT_VALIDADO === "si" &&
  !!process.env.PDJ_KIT_API_KEY &&
  /^[1-9]\d*$/.test(process.env.PDJ_KIT_FORM || "") &&
  process.env.PDJ_KIT_FORM !== "9946011" &&
  /^[1-9]\d*$/.test(process.env.PDJ_KIT_TAG || "");
export const paseValido = (token: string) =>
  /^[\w-]{32}$/.test(token) &&
  createHash("sha256").update(token).digest("hex") ===
    (process.env.PDJ_ENSAYO_SHA256 ||
      "39ae2fac72fc22084261991d670160314b4fc134232692fa0aec46cc8fcfba2e");
export async function acceso() {
  if (!ensayo) return activo();
  return paseValido((await cookies()).get("pdj_ensayo")?.value || "");
}
export function mismoSitio(r: Request) {
  // Next normaliza 127.0.0.1 a localhost en request.url. Host conserva la autoridad real.
  const url = new URL(r.url);
  const origin = r.headers.get("origin");
  const expected = url.protocol + "//" + (r.headers.get("host") || url.host);
  return (
    origin === expected &&
    r.headers.get("content-type")?.split(";")[0] === "application/json"
  );
}
