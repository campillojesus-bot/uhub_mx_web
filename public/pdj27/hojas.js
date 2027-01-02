// Solo en el ensayo: los archivos seleccionados no salen de esta pestaña.
const huellas = {
  auto: "fe84e27795f0d2e508898b59acefa24a6e6ecab76bfb84bab76a83380f2ff682",
  inter: "0455930d0ea4c730a70e96f65fb981abdd8033e68199f38cbd78672a78a73b40",
  intra: "04c63f89d4cc7a32ba6e173faaa704e645e7a05b35ed59fe26c69c1e73c8a5dc",
  re: "9723f981d168f214f7210b7145d2b3a5134ba01aac1d7f4a2709cd8c43695ac6",
};
const originales = new Map();
async function leerHoja(blob) {
  if (blob.size > 220000) return;
  const digest = await crypto.subtle.digest(
    "SHA-256",
    await blob.arrayBuffer(),
  );
  const hex = Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
  for (const [id, hash] of Object.entries(huellas)) {
    if (hash === hex)
      originales.set(id, new Blob([blob], { type: "application/pdf" }));
  }
}
// El ZIP aprobado tiene cabeceras locales con longitudes y compresión Deflate.
// Ignorar todos los demás ficheros y limitar tamaño, salidas y cantidad.
async function cargarOriginal(file) {
  if (file.size > 12 * 1024 * 1024) throw Error();
  if (/\.pdf$/i.test(file.name)) return leerHoja(file);
  const bytes = await file.arrayBuffer(),
    v = new DataView(bytes);
  let pos = 0;
  for (
    let i = 0;
    i < 120 &&
    pos + 30 <= v.byteLength &&
    v.getUint32(pos, true) === 0x04034b50;
    i++
  ) {
    const len = v.getUint32(pos + 18, true),
      plain = v.getUint32(pos + 22, true),
      mode = v.getUint16(pos + 8, true);
    const n = v.getUint16(pos + 26, true),
      start = pos + 30 + n + v.getUint16(pos + 28, true);
    const name = new TextDecoder().decode(bytes.slice(pos + 30, pos + 30 + n));
    pos = start + len;
    if (!/Motor\/[^/]+\.pdf$/i.test(name) || len > 220000 || plain > 220000)
      continue;
    const b = file.slice(start, pos);
    if (mode === 0) await leerHoja(b);
    if (mode === 8) {
      const stream = b
          .stream()
          .pipeThrough(new DecompressionStream("deflate-raw"))
          .getReader(),
        chunks = [];
      let total = 0;
      for (;;) {
        const { done, value } = await stream.read();
        if (done) break;
        total += value.length;
        if (total > 220000) {
          await stream.cancel();
          throw Error();
        }
        chunks.push(value);
      }
      await leerHoja(new Blob(chunks));
    }
  }
}
export async function preparar(id) {
  if (originales.has(id)) return originales.get(id);
  return new Promise((resolve) => {
    const m = document.getElementById("modal");
    const output = document.getElementById("inside");
    output.innerHTML =
      '<h2 id="modalTitle">Tu hoja del Motor</h2><p>En este ensayo privado, elige el ZIP original del Plan de Juego o el PDF de tu situación. Se abrirá solo en este dispositivo.</p><div class="stack"><label>Archivo original<input type="file" accept=".pdf,.zip" id="cargar"></label><p role="status" id="resultado"></p><button class="btn" id="listo" disabled>Descargar mi hoja completa</button></div>';
    const input = document.getElementById("cargar"),
      estado = document.getElementById("resultado"),
      listo = document.getElementById("listo");
    input.onchange = async () => {
      if (!input.files?.length) return;
      try {
        await cargarOriginal(input.files[0]);
      } catch {
        estado.textContent = "Prueba con el PDF individual de tu situación.";
        return;
      }
      listo.disabled = !originales.has(id);
      estado.textContent = listo.disabled
        ? "Elige el archivo original que corresponde a tu situación."
        : "Hoja verificada · 2 páginas.";
    };
    listo.onclick = () => {
      resolve(originales.get(id));
      m.close();
    };
    m.addEventListener("close", () => resolve(null), { once: true });
    m.showModal();
  });
}
