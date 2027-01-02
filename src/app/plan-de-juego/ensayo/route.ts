import { ensayo, mismoSitio, noCache, cerrado, paseValido } from "../control";
export async function POST(r: Request) {
  if (
    !ensayo ||
    !mismoSitio(r) ||
    Number(r.headers.get("content-length")) > 128
  )
    return cerrado();
  const pase = (await r.json().catch(() => null))?.pase;
  if (typeof pase !== "string" || !paseValido(pase)) return cerrado();
  const secure = new URL(r.url).protocol === "https:" ? "; Secure" : "";
  return new Response(null, {
    status: 204,
    headers: {
      ...noCache,
      "Set-Cookie":
        "pdj_ensayo=" +
        pase +
        "; Path=/plan-de-juego; HttpOnly; SameSite=Lax; Max-Age=43200" +
        secure,
    },
  });
}
