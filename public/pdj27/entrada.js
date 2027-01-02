async function abrirEnsayo() {
  const [destino, pase] = location.hash.slice(1).split("~");
  if (!pase) return;
  const estado = document.getElementById("estado");
  estado.textContent = "Abriendo el ensayo privado…";
  history.replaceState(
    null,
    "",
    location.pathname + location.search + (destino ? "#" + destino : ""),
  );
  try {
    const resp = await fetch("/plan-de-juego/ensayo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pase }),
    });
    if (resp.ok) {
      location.reload();
      return;
    }
  } catch {
    /* El enlace se puede volver a abrir. */
  }
  estado.textContent =
    "No se pudo abrir el ensayo. Revisa tu conexión y vuelve a abrir la liga original.";
}
window.addEventListener("hashchange", abrirEnsayo);
void abrirEnsayo();
