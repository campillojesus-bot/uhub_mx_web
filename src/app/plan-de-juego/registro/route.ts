import { createHash } from "node:crypto";
import { activo, ensayo, mismoSitio, noCache } from "../control";
import { validar, registrar } from "./kit";
const reply = (status: number, payload: object = { ok: false }) =>
  Response.json(payload, { status, headers: noCache });
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const ipCounts = new Map<string, { n: number; until: number }>();
const recent = new Map<
  string,
  { until: number; result: ReturnType<typeof registrar> }
>();
function prune(map: Map<string, { until: number }>) {
  const now = Date.now();
  for (const [k, v] of map) if (v.until < now) map.delete(k);
}
export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  if (ensayo || !activo()) return reply(503);
  if (!mismoSitio(req)) return reply(403);
  const size = Number(req.headers.get("content-length"));
  if (!size || size > 4096) return reply(413);
  prune(ipCounts);
  prune(recent);
  const ip = hash(
    req.headers.get("x-vercel-forwarded-for") ||
      req.headers.get("x-real-ip") ||
      "local",
  );
  const counter = ipCounts.get(ip) || { n: 0, until: Date.now() + 60000 };
  if (++counter.n > 10 || ipCounts.size > 5000 || recent.size > 5000)
    return reply(429);
  ipCounts.set(ip, counter);
  const data = validar(await req.json().catch(() => null));
  if (!data) return reply(400);
  // Agrupa el mismo envío localmente. Entre instancias, Kit deduplica por correo, formulario y etiqueta.
  const key = hash(data.email_address + ":" + data.lunes);
  try {
    const result =
      recent.get(key)?.result ??
      registrar(
        data,
        {
          key: process.env.PDJ_KIT_API_KEY!,
          form: process.env.PDJ_KIT_FORM!,
          tag: process.env.PDJ_KIT_TAG!,
        },
        fetch,
      );
    recent.set(key, { until: Date.now() + 60000, result });
    const value = await result;
    return reply(value.ok ? 200 : 202, value);
  } catch {
    recent.delete(key);
    return reply(502);
  }
}
