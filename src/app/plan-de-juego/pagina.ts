import { acceso, ensayo, noCache, cerrado } from "./control";
import { html, robots } from "./vista";
const entrada = `<!doctype html><html lang="es-MX"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ensayo privado · uHüb</title><link rel="stylesheet" href="/pdj27/style.css"><main class="wrap narrow"><img width="116" src="/pdj27/logo.png" alt="uHüb"><h2>Plan de Juego 2027</h2><p id="estado" role="status">Abre tu enlace privado de ensayo para continuar.</p></main><script src="/pdj27/entrada.js"></script></html>`;
export async function pagina(request: Request) {
  const ok = await acceso();
  if (!ok && !ensayo) return cerrado();
  const publicar = !ensayo && new URL(request.url).pathname === "/plan-de-juego";
  const contenido = publicar ? html.replace(robots, "") : html;
  return new Response(ok ? contenido : entrada, {
    headers: {
      ...noCache,
      ...(publicar && { "X-Robots-Tag": "index, follow" }),
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy":
        "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
    },
  });
}
