import {
  acceso,
  ensayo,
  cerrado,
  noCache,
  motorAbierto,
  apertura,
} from "../control";
export const dynamic = "force-dynamic";
export async function GET() {
  if (!(await acceso())) return cerrado();
  const config = {
    ensayo,
    registro: "/plan-de-juego/registro",
    base: "https://uhub.mx/plan-de-juego",
    abierto: motorAbierto(),
    espera: Math.max(0, apertura - Date.now()),
    hojas: !!(
      process.env.PDJ_BLOB_HOST &&
      (process.env.PDJ_BLOB_TOKEN || process.env.VERCEL_OIDC_TOKEN)
    ),
  };
  return new Response(
    "window.PDJ=Object.freeze(" + JSON.stringify(config) + ");",
    {
      headers: {
        ...noCache,
        "Content-Type": "application/javascript; charset=utf-8",
      },
    },
  );
}
