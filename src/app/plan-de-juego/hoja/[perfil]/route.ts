import { createHash } from "node:crypto";
import { acceso, noCache, motorAbierto, cerrado } from "../../control";
const originales: Record<string, string> = {
  auto: "fe84e27795f0d2e508898b59acefa24a6e6ecab76bfb84bab76a83380f2ff682",
  inter: "0455930d0ea4c730a70e96f65fb981abdd8033e68199f38cbd78672a78a73b40",
  intra: "04c63f89d4cc7a32ba6e173faaa704e645e7a05b35ed59fe26c69c1e73c8a5dc",
  re: "9723f981d168f214f7210b7145d2b3a5134ba01aac1d7f4a2709cd8c43695ac6",
};
export const dynamic = "force-dynamic";
export async function GET(
  _r: Request,
  ctx: { params: Promise<{ perfil: string }> },
) {
  const { perfil } = await ctx.params;
  const host = process.env.PDJ_BLOB_HOST,
    token = process.env.PDJ_BLOB_TOKEN || process.env.VERCEL_OIDC_TOKEN;
  if (
    !motorAbierto() ||
    !(await acceso()) ||
    !Object.hasOwn(originales, perfil) ||
    !token ||
    !host ||
    !/^[a-z0-9-]+\.private\.blob\.vercel-storage\.com$/i.test(host)
  )
    return cerrado();
  try {
    const res = await fetch("https://" + host + "/pdj27/" + perfil + ".pdf", {
      headers: { Authorization: "Bearer " + token },
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
      redirect: "error",
    });
    if (!res.ok) return cerrado();
    const bytes = await res.arrayBuffer();
    if (
      createHash("sha256").update(Buffer.from(bytes)).digest("hex") !==
      originales[perfil]
    )
      return cerrado();
    return new Response(bytes, {
      headers: {
        ...noCache,
        "Content-Type": "application/pdf",
        "Content-Disposition":
          "attachment; filename=Motor-2027-" + perfil + ".pdf",
      },
    });
  } catch {
    return cerrado();
  }
}
