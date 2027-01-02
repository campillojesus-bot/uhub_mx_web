export type Registro = {
  first_name: string;
  email_address: string;
  whatsapp: string;
  origen_pdj27: string;
  datos: true;
  lunes: boolean;
};
export function validar(data: unknown): Registro | null {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  const obj = data as Record<string, unknown>;
  if (
    Object.keys(obj).some(
      (k) =>
        ![
          "first_name",
          "email_address",
          "whatsapp",
          "origen_pdj27",
          "datos",
          "lunes",
          "web",
        ].includes(k),
    )
  )
    return null;
  if (obj.web || obj.datos !== true || typeof obj.lunes !== "boolean")
    return null;
  if (
    typeof obj.first_name !== "string" ||
    typeof obj.email_address !== "string" ||
    typeof obj.whatsapp !== "string"
  )
    return null;
  const nombre = obj.first_name.trim(),
    email = obj.email_address.trim().toLowerCase(),
    whatsapp = obj.whatsapp.trim().replace(/[ ()-]/g, "");
  const origen = obj.origen_pdj27 ?? "directo";
  if (
    !nombre ||
    nombre.length > 70 ||
    /[\r\n<>]/.test(nombre) ||
    email.length > 180 ||
    !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
    !/^\+[1-9]\d{9,14}$/.test(whatsapp) ||
    (whatsapp.startsWith("+52") && whatsapp.length !== 13) ||
    typeof origen !== "string" ||
    !/^[-a-zA-Z0-9_]{1,64}$/.test(origen)
  )
    return null;
  return {
    first_name: nombre,
    email_address: email,
    whatsapp,
    origen_pdj27: origen,
    datos: true,
    lunes: obj.lunes,
  };
}

// API v4. Las altas y etiquetas son del evento, no del boletín.
// Configurar el envío de accesos solo después de la confirmación en Kit.
export async function registrar(
  r: Registro,
  config: { key: string; form: string; tag: string },
  send: typeof fetch,
) {
  if (
    !config.key ||
    config.form === "9946011" ||
    ![config.form, config.tag].every((x) => /^[1-9]\d*$/.test(x))
  )
    throw Error("config");
  const signal = AbortSignal.timeout(12500);
  async function api(path: string, method = "GET", data?: object) {
    const resp = await send("https://api.kit.com/v4/" + path, {
      method,
      signal,
      redirect: "error",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        "X-Kit-Api-Key": config.key,
      },
      body: data ? JSON.stringify(data) : undefined,
    });
    if (![200, 201].includes(resp.status)) throw Error("Kit");
    return resp.json();
  }
  const fields = {
    whatsapp_pdj27: r.whatsapp,
    origen_pdj27: r.origen_pdj27,
    datos_pdj27: "si",
    fecha_pdj27: new Date().toISOString(),
    ...(r.lunes ? { lunes_pdj27: "si" } : {}),
  };
  const query = new URLSearchParams({
    status: "all",
    email_address: r.email_address,
  });
  const list = await api("subscribers?" + query);
  if (!Array.isArray(list?.subscribers) || list.subscribers.length > 1)
    throw Error("consulta");
  const current = list.subscribers[0];
  function validarPersona(
    s: { id: number; email_address: string; state: string },
    id?: number,
  ) {
    if (
      !Number.isSafeInteger(s?.id) ||
      s.id <= 0 ||
      (id && s.id !== id) ||
      s.email_address?.toLowerCase() !== r.email_address ||
      !["active", "inactive"].includes(s.state)
    )
      throw Error("estado");
  }
  if (current) validarPersona(current);
  const saved = current
    ? await api("subscribers/" + current.id, "PUT", { fields })
    : await api("subscribers", "POST", {
        first_name: r.first_name,
        email_address: r.email_address,
        state: "inactive",
        fields,
      });
  validarPersona(saved.subscriber, current?.id);
  const id = saved.subscriber.id;
  const form = await api(
    "forms/" + config.form + "/subscribers/" + id,
    "POST",
    { referrer: "https://uhub.mx/plan-de-juego" },
  );
  validarPersona(form.subscriber, id);
  const tag = await api("tags/" + config.tag + "/subscribers/" + id, "POST");
  validarPersona(tag.subscriber, id);
  return form.subscriber.state === "active" && tag.subscriber.state === "active"
    ? { ok: true }
    : { ok: false, verify: true };
}
