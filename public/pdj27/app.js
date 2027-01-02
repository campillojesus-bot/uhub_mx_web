"use strict";
const $ = (id) => document.getElementById(id),
  cfg = window.PDJ,
  demo = cfg.ensayo;
const icon = (n) => '<svg aria-hidden="true"><use href="#' + n + '"/></svg>';
const active = () => cfg.abierto;
if (location.hash.includes("~"))
  history.replaceState(
    null,
    "",
    location.pathname + location.search + location.hash.split("~")[0],
  );
const originValue =
  new URLSearchParams(location.search).get("origen") || "directo";
$("source").value = /^[a-z0-9_-]{1,64}$/i.test(originValue)
  ? originValue
  : "directo";
const key = "uhub.pdj.2027.tarjeta",
  titles = {
    pendiente: "Estado del registro",
    inicio: "Plan de Juego 2027",
    registro: "Aparta tu lugar",
    gracias: "Confirmación",
    motor: "Mi Motor",
    porque: "Los cinco porqués",
    tarjeta: "Mi tarjeta",
    seguimiento: "Cómo voy",
  };
const invite =
  "Voy a entrar al Plan de Juego 2027 de uHüb. Es gratis y empieza el 13 de enero. ¿Le entras conmigo? " +
  cfg.base +
  "?origen=invitacion";
let failed = false,
  nameEntered = "",
  idx = -1,
  step = 0,
  remember = false,
  legacy = false,
  toastTimer,
  view = "",
  registered = false;
const reasons = Array(6).fill("");
let card = Array(6).fill("");
try {
  const v = JSON.parse(localStorage.getItem(key));
  if (
    Array.isArray(v) &&
    v.every((x) => typeof x === "string" && x.length <= 180)
  ) {
    if (v.length === 3) {
      legacy = true;
      card = ["", v[0], "", "", v[1], v[2]];
    }
    if (v.length === 6) {
      card = v;
      remember = true;
    }
  }
} catch {
  /* Almacenamiento no disponible. */
}
function toast(msg) {
  $("toast").textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("toast").textContent = ""), 4600);
}
function dialog(title, body) {
  $("inside").innerHTML = '<h2 id="modalTitle">' + title + "</h2>" + body;
  if (!$("modal").open) $("modal").showModal();
}
function closeDialog() {
  if ($("modal").open) $("modal").close();
}
$("close").onclick = closeDialog;
$("modal").onclick = (e) => {
  if (e.target === $("modal")) {
    const r = $("modal").getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      closeDialog();
  }
};
const agenda = [
  ["13 ene", "¿Qué te mueve?", "Zoom · 60 minutos", "Elige tu primera acción."],
  [
    "15 ene",
    "Pide un apoyo concreto",
    "WhatsApp · 10 min",
    "Contacta a una persona que pueda orientarte.",
  ],
  [
    "18 ene",
    "Prueba un hábito",
    "WhatsApp · 10 min",
    "Hazlo durante diez minutos y elige cuándo repetirlo.",
  ],
  [
    "20 ene",
    "Decide cómo seguir",
    "Zoom · 30 minutos",
    "Comparte lo que pasó y elige tu siguiente paso.",
  ],
];
function openDialog(k) {
  if (k === "agenda")
    dialog(
      "Tu semana de juego",
      "<p>Del 13 al 20 de enero de 2027. <br><b class=agenda-time>7 pm Chihuahua capital · 6 pm Ciudad Juárez</b></p>" +
        agenda
          .map(
            (r) =>
              '<div class="item"><b>' +
              r[0] +
              "</b><div><strong>" +
              r[1] +
              "</strong><span>" +
              r[2] +
              "</span>" +
              r[3] +
              "</div></div>",
          )
          .join("") +
        '<div class="stack">' +
        (cfg.hojas || demo
          ? "<p><strong>Te llevas tu hoja del Motor completa.</strong> Son dos páginas para completar. La tarjeta es el resumen que tú eliges guardar.</p>"
          : "") +
        '<p class="note">110 minutos en total. La mesa de trabajo del 27 de enero es adicional.</p>' +
        (view === "inicio"
          ? '<a href="#registro" class="btn">Apartar mi lugar gratis</a>'
          : '<button id="agendaClose" class="btn">Entendido</button>') +
        "</div>",
    );
  if (k === "demo" && demo) {
    dialog(
      "Prueba el recorrido",
      '<p>Vista privada. Sin envíos, cobros ni altas reales. Puedes entrar directamente a cualquier paso.</p><div class="stack">' +
        [
          ["inicio", "Portada"],
          ["registro", "Registro con datos de ejemplo"],
          ["gracias", "Confirmación e invitación"],
          ["motor", "El Motor y los cinco porqués"],
          ["tarjeta", "Crear mi tarjeta"],
          ["seguimiento", "Seguimiento de febrero y marzo"],
        ]
          .map(
            ([id, t]) =>
              '<button class="outline" data-go="' + id + '">' + t + "</button>",
          )
          .join("") +
        '<label class="tick"><input id="fakeError" type="checkbox" ' +
        (failed ? "checked" : "") +
        '>Simular un error en el próximo registro</label><small id="src"></small></div>',
    );
    $("fakeError").onchange = (e) => (failed = e.target.checked);
    $("src").textContent =
      "Origen de esta visita · " +
      $("source").value +
      " · Etiqueta prevista · plan-de-juego-2027";
  }
  if ($("agendaClose")) $("agendaClose").onclick = closeDialog;
}
function go(id) {
  closeDialog();
  const qs = new URLSearchParams();
  if (location.search && new URLSearchParams(location.search).has("origen"))
    qs.set("origen", $("source").value);
  if (id === "gracias" && demo && !registered) qs.set("prueba", "1");
  const to =
    "/plan-de-juego" +
    (id === "gracias" ? "/gracias" : "") +
    (qs.size ? "?" + qs : "") +
    (["inicio", "gracias"].includes(id) ? "" : "#" + id);
  history.pushState(null, "", to);
  render();
}
document.addEventListener("click", (e) => {
  let b = e.target.closest('[data-go],[data-dialog],a[href^="#"]');
  if (!b) return;
  if (b.dataset.dialog) {
    openDialog(b.dataset.dialog);
    return;
  }
  e.preventDefault();
  go(b.dataset.go || b.hash.slice(1));
});
document.body.classList.toggle("live", !demo);
$("test").hidden = !demo;
document.querySelectorAll(".sim").forEach((x) => (x.hidden = !demo));
$("navmotor").hidden = !active();
$("send").disabled = false;
$("fill").onclick = () => {
  $("first").value = "Sofía";
  $("country").value = "+52";
  phoneFormat();
  $("phone").value = "0000000000";
  $("mail").value = "sofia@example.com";
  $("phone").setCustomValidity("");
  $("privacy").focus();
};
function phoneFormat(code = $("country").value) {
  const other = code === "other";
  const mx = code === "+52";
  $("phone").setCustomValidity("");
  $("phone").placeholder = other ? "+50612345678" : mx ? "6140000000" : "Número local";
  $("phone").inputMode = other ? "tel" : "numeric";
  $("phone").autocomplete = other ? "tel" : "tel-national";
  $("phone-note").textContent = mx
    ? "Escribe los 10 dígitos de tu número."
    : other ? "Incluye el signo + y la clave de país." : "Escribe tu número sin la clave de país.";
}
$("country").onchange = () => phoneFormat();
$("signup").onreset = () => phoneFormat("+52");
$("phone").oninput = () => {
  const field = $("phone");
  field.setCustomValidity("");
  if ($("country").value === "+52") {
    field.value = field.value.replace(/[ ()-]/g, "").replace(/^\+52/, "");
  }
};
$("signup").onsubmit = async (e) => {
  e.preventDefault();
  if ($("send").disabled || $("web").value) return;
  const code = $("country").value;
  const local = $("phone").value.replace(/[ ()-]/g, "");
  const tel = code === "other" ? local : code + local;
  if (!/^\+[1-9]\d{9,14}$/.test(tel) ||
      (code === "+52" && !/^\d{10}$/.test(local)) ||
      (code === "other" && tel.startsWith("+52") && tel.length !== 13)) {
    $("phone").setCustomValidity(code === "+52"
      ? "Escribe exactamente 10 dígitos después de +52."
      : "Revisa la clave de país y el número de WhatsApp.");
    $("phone").reportValidity();
    return;
  }
  $("error").hidden = true;
  $("send").disabled = true;
  $("send").textContent = "Confirmando…";
  const body = {
    first_name: $("first").value.trim(),
    email_address: $("mail").value.trim(),
    whatsapp: tel,
    origen_pdj27: $("source").value,
    datos: $("privacy").checked,
    lunes: $("lunes").checked,
    web: $("web").value,
  };
  try {
    if (demo) {
      await new Promise((r) => setTimeout(r, 260));
      if (failed) {
        failed = false;
        throw Error("simulado");
      }
    } else {
      if (!cfg.registro || !/^\/(?!\/)/.test(cfg.registro))
        throw Error("config");
      const res = await fetch(cfg.registro, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(15000),
      });
      const result = await res.json();
      if (result.verify) {
        $("signup").reset();
        $("source").value = body.origen_pdj27;
        dialog(
          "Revisa tu correo",
          "<p>Abre el mensaje de confirmación para completar tu registro. Si no lo encuentras, revisa el correo no deseado.</p>",
        );
        return;
      }
      if (!res.ok || result.ok !== true) throw Error("registro");
    }
    registered = true;
    const nombre = body.first_name.split(/\s/)[0];
    nameEntered = nombre.length > 14 ? "" : nombre;
    $("signup").reset();
    $("source").value = body.origen_pdj27;
    go("gracias");
  } catch (err) {
    $("error").hidden = false;
    $("error").textContent =
      err.message === "config"
        ? "El registro todavía no está abierto."
        : (demo ? "Error de prueba. " : "") +
          "No pudimos confirmar tu lugar. Tus datos siguen aquí. Vuelve a intentarlo.";
  } finally {
    $("send").disabled = false;
    $("send").textContent = "Confirmar mi lugar gratis";
  }
};
function confirmView() {
  $("welcome").textContent =
    demo && !registered
      ? "Así se verá tu confirmación"
      : nameEntered
        ? "¡Ya estás dentro, " + nameEntered + "!"
        : "¡Ya estás dentro!";
  $("confirmed").textContent = demo
    ? "Ensayo · Sin inscripción real"
    : "Plan de Juego 2027";
  $("delivery").textContent = demo
    ? "No se enviaron correos. Puedes probar el calendario sin los accesos."
    : "Busca en tu correo los accesos a Zoom y la invitación al grupo de WhatsApp.";
}
function download(blob, name) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
const sessions = [
  ["14", "010000", "020000", "¿Qué te mueve?"],
  ["21", "010000", "013000", "Cierre y siguiente paso"],
];
function ics(rows) {
  let lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//uHub//Plan de Juego 2027//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];
  const stamp =
    new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  for (const [day, start, end, title] of rows) {
    lines.push(
      "BEGIN:VEVENT",
      "UID:pdj2027-" + day + (demo ? "-prueba" : "") + "@uhub.mx",
      "DTSTAMP:" + stamp,
      "DTSTART:202701" + day + "T" + start + "Z",
      "DTEND:202701" + day + "T" + end + "Z",
      "SUMMARY:" + (demo ? "[Ensayo] " : "") + "uHüb · " + title,
      "LOCATION:Zoom",
      "DESCRIPTION:" + "Consulta tu correo antes de la sesión.",
      "BEGIN:VALARM",
      "TRIGGER:-PT15M",
      "ACTION:DISPLAY",
      "DESCRIPTION:Plan de Juego 2027",
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return (
    lines
      .map((l) => {
        let r = "",
          len = 0;
        for (const c of l) {
          let n = new TextEncoder().encode(c).length;
          if (len + n > 74) {
            r += "\r\n ";
            len = 1;
          }
          r += c;
          len += n;
        }
        return r;
      })
      .join("\r\n") + "\r\n"
  );
}
$("ics").onclick = () => {
  dialog(
    "Agrega las dos sesiones",
    '<p>Elige el archivo para Apple, Outlook u otro calendario, o agrega cada encuentro en Google.</p><div class="stack"><button class="btn" id="dl">' +
      icon("down") +
      "Descargar las dos fechas (.ics)</button>" +
      sessions
        .map(
          ([day, start, end, title], i) =>
            '<a class="outline" target="_blank" rel="noopener" href="https://calendar.google.com/calendar/render?' +
            new URLSearchParams({
              action: "TEMPLATE",
              text: (demo ? "[Ensayo] " : "") + "uHüb · " + title,
              dates:
                "202701" +
                day +
                "T" +
                start +
                "Z/202701" +
                day +
                "T" +
                end +
                "Z",
              details: "Revisa tu correo",
              location: "Zoom",
            }).toString() +
            '">Google Calendar · ' +
            (i ? "20" : "13") +
            " de enero</a>",
        )
        .join("") +
      "<small>Al abrir el archivo, elige importar o guardar. Revisa ambas fechas en tu calendario.</small></div>",
  );
  $("dl").onclick = () =>
    download(
      new Blob([ics(sessions)], { type: "text/calendar;charset=utf-8" }),
      "Plan-de-Juego-2027.ics",
    );
};
$("group").onclick = () =>
  dialog(
    "Grupo temporal de WhatsApp",
    demo
      ? '<p>Ensayo · Aquí abrirás la invitación privada para recibir las actividades y los recordatorios. No se abrirá ningún grupo.</p><div class="stack"><button class="btn" data-go="motor">Probar el ejercicio</button></div>'
      : "<p>Abre la invitación al grupo en tu correo de confirmación. Si prefieres no entrar, recibirás las actividades por correo.</p>",
  );
$("invite").onclick = () => {
  dialog(
    "Invita a alguien",
    "<p>" +
      (demo
        ? "Ensayo · Vista previa del mensaje. La liga pública aún no está lista para compartir."
        : "Se abrirá WhatsApp y tú eliges a quién enviarlo.") +
      '</p><div class="msg" id="textInvite"></div><div class="stack"><button id="copy" class="outline">Copiar mensaje</button>' +
      (demo
        ? ""
        : '<a class="btn" href="https://wa.me/?text=' +
          encodeURIComponent(invite) +
          '" target="_blank" rel="noopener">Abrir WhatsApp</a>') +
      "</div>",
  );
  $("textInvite").textContent = invite;
  $("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(invite);
      $("copy").textContent = "Mensaje copiado";
    } catch {
      let r = document.createRange();
      r.selectNodeContents($("textInvite"));
      getSelection().removeAllRanges();
      getSelection().addRange(r);
      $("copy").textContent = "Selecciona Copiar en tu dispositivo";
    }
  };
};

const situations = [
  [
    "Quiero empezar algo mío",
    "¿Por qué quiero algo mío?",
    "Si esta idea no funcionara, ¿qué seguiría queriendo?",
    "Poder vivir de mi repostería y decidir mis horarios.",
    "Una vecina. Hoy le preguntaré qué pediría para su próxima reunión.",
    "Después del desayuno, dedicar 10 minutos a responder cotizaciones.",
  ],
  [
    "Ya lo intenté y quiero volver",
    "¿Por qué quiero volver a intentarlo?",
    "¿Qué me movía la vez pasada? ¿Eso cambió?",
    "Recuperar el gusto por diseñar y volver a tener clientes.",
    "Mi primera clienta. Hoy le pediré su opinión sobre una propuesta.",
    "De lunes a viernes, dedicar 10 minutos después del café a retomar contactos.",
  ],
  [
    "Trabajo y estoy armando lo mío",
    "¿Para qué quiero lo mío, si ya tengo un trabajo?",
    "¿Qué me da mi trabajo que no quiero perder?",
    "Probar mi servicio de fotografía sin dejar mi empleo.",
    "Una amiga que ya vende servicios. Le pediré que revise mis paquetes.",
    "Al terminar de cenar, dedicar 10 minutos a preparar mi portafolio.",
  ],
  [
    "Tengo ideas en mi trabajo",
    "¿Por qué quiero que esto cambie donde trabajo?",
    "¿A quién de mi trabajo le serviría?",
    "Que mi equipo deje de perder pedidos al cambiar de turno.",
    "La responsable del turno de la tarde. Le preguntaré qué información le falta.",
    "Antes de salir, dedicar 10 minutos a probar una lista de entrega de turno.",
  ],
];
const profiles = ["Auto", "Re", "Inter", "Intra"];
function botonPDF() {
  if (idx < 0) return "";
  return (
    '<button class="outline" id="hoja">' +
    icon("down") +
    "Descargar mi hoja completa</button><small>Motor · " +
    profiles[idx] +
    "emprendedor · PDF de dos páginas para completar. La tarjeta es tu resumen.</small>"
  );
}
function vincularPDF() {
  const b = $("hoja");
  if (!b) return;
  b.onclick = async () => {
    b.disabled = true;
    const profile = profiles[idx],
      id = profile.toLowerCase();
    try {
      let pdf;
      if (cfg.hojas) {
        const res = await fetch("/plan-de-juego/hoja/" + id);
        if (
          !res.ok ||
          !res.headers.get("content-type")?.includes("application/pdf")
        )
          throw Error();
        pdf = await res.blob();
      } else if (demo) {
        const { preparar } = await import("/pdj27/hojas.js");
        pdf = await preparar(id);
      } else throw Error();
      if (pdf) download(pdf, "Mi-Motor-2027-" + profile + "emprendedor.pdf");
    } catch {
      toast(
        "No se pudo descargar la hoja. Vuelve a intentarlo en unos minutos.",
      );
    } finally {
      b.disabled = false;
    }
  };
}
function motor() {
  if (!active()) {
    $("motor").innerHTML =
      '<h2>Nos vemos el 13 de enero</h2><p>El ejercicio abre durante la primera sesión a las 7 pm Chihuahua capital · 6 pm Ciudad Juárez.</p><div class="stack"><a class="btn" href="#inicio">Volver al inicio</a></div>';
    return;
  }
  $("motor").innerHTML =
    '<div class="eyebrow">' +
    icon("fire") +
    ' Fuego · Descubrir</div><h2>¿Qué te mueve?</h2><p>Tu motor es lo que te mueve cuando se acaban las ganas. No es “ganar dinero”: es para qué lo quieres.</p><p>Piensa en un proyecto y elige tu situación de hoy.</p><div class="choices">' +
    situations
      .map(
        (s, i) =>
          '<button class="choice" data-idx="' +
          i +
          '" aria-pressed="' +
          (idx === i) +
          '"><span>' +
          s[0] +
          "<small>" +
          profiles[i] +
          "emprendedor</small></span></button>",
      )
      .join("") +
    '</div><div class="stack"><a class="outline" href="#tarjeta">' +
    (card.some(Boolean)
      ? "Retomar mi tarjeta"
      : "Ya sé qué me mueve · Ir a mi tarjeta") +
    '</a></div><p class="note quiet">' +
    icon("lock") +
    " Tus razones son privadas. No se guardan ni se envían.</p>";
  $("motor")
    .querySelectorAll("[data-idx]")
    .forEach(
      (b) =>
        (b.onclick = () => {
          const n = +b.dataset.idx;
          const start = () => {
            if (n !== idx) {
              clearWhy();
            }
            idx = n;
            go("porque");
          };
          if (n !== idx && reasons.some(Boolean)) {
            dialog(
              "¿Cambiar de situación?",
              '<p>Se borrarán tus reflexiones de esta sesión. Los cuatro renglones de tu tarjeta se conservan.</p><div class="stack"><button class="btn" id="change">Cambiar de situación</button><button class="plain" id="keep">Cancelar</button></div>',
            );
            $("change").onclick = start;
            $("keep").onclick = closeDialog;
          } else start();
        }),
    );
}
function why() {
  const last = step === 5,
    current = situations[idx];
  $("porque").innerHTML =
    '<div class="row"><div class="eyebrow">Mi Motor</div><small>' +
    (last ? "Reflexión final" : "Porqué " + (step + 1) + " de 5") +
    '</small></div><div class="progress">' +
    Array.from(
      { length: 6 },
      (_, i) => '<span class="' + (i <= step ? "done" : "") + '"></span>',
    ).join("") +
    '</div><p class="note">' +
    current[0] +
    " · " +
    profiles[idx] +
    'emprendedor</p><blockquote id="last" hidden></blockquote><h2><label for="answer">' +
    (last ? current[2] : step ? "¿Y eso por qué?" : current[1]) +
    '</label></h2><textarea rows="3" id="answer" autocomplete="off" maxlength="180" spellcheck="false" placeholder="Escribe lo que te venga a la mente…"></textarea><div class="row"><small>También puedes responder en papel.</small><small id="len"></small></div><div class="stack"><div class="row"><button class="plain" id="back">Atrás</button><button class="btn" id="next">' +
    (last ? "Crear mi tarjeta" : "Siguiente") +
    '</button></div><a class="link" href="#tarjeta" id="skipWhy">Ya sé qué me mueve</a>' +
    botonPDF() +
    '</div><p class="note quiet">' +
    icon("lock") +
    " Solo tú lees esto. Tus reflexiones se borran al cerrar esta página. Decide qué quieres escribir en tu tarjeta.</p>";
  vincularPDF();
  if (!last && step) {
    $("last").textContent =
      reasons[step - 1].trim() || "Piensa en tu respuesta anterior.";
    $("last").hidden = false;
  }
  let a = $("answer");
  a.value = reasons[step];
  a.oninput = () => {
    reasons[step] = a.value;
    $("len").textContent = a.value.length + " / 180";
  };
  a.oninput();
  if (last) {
    $("skipWhy").hidden = true;
    const box = document.createElement("div");
    box.innerHTML =
      '<details class="notes"><summary>Releer mis cinco respuestas</summary><ol></ol></details>';
    $("porque").insertBefore(box, $("porque").querySelector(".stack"));
    reasons.slice(0, 5).forEach((v) => {
      const li = document.createElement("li");
      li.textContent = v.trim() || "En papel o sin respuesta";
      box.querySelector("ol").append(li);
    });
  }
  $("back").onclick = () => {
    if (step === 0) go("motor");
    else {
      step--;
      why();
      focusMain();
    }
  };
  $("next").onclick = () => {
    if (last) {
      go("tarjeta");
    } else {
      step++;
      why();
      focusMain();
    }
  };
}
function clearWhy() {
  reasons.fill("");
  step = 0;
  $("porque").replaceChildren();
}
function persist() {
  try {
    if (remember) localStorage.setItem(key, JSON.stringify(card));
    else localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
const fieldNames = [
    "Quiero",
    "para",
    "Mi primer paso es",
    "el día",
    "Cuento con",
    "Mi hábito es",
  ],
  prompts = [
    "¿Qué quieres lograr?",
    "No tiene que sonar bonito, tiene que ser cierto.",
    "Elige una acción que puedas empezar esta semana.",
    "¿Cuándo darás ese paso?",
    "¿A quién pedirás apoyo y qué le vas a pedir?",
    "¿Qué harás durante 10 minutos y cuándo lo repetirás?",
  ];
function cardView() {
  const route = idx < 0 ? 0 : idx,
    s = situations[route],
    sample = [
      [
        "abrir mi repostería",
        "retomar mis diseños",
        "ofrecer sesiones de fotografía",
        "mejorar la entrega de turno",
      ][route],
      [
        "decidir mis horarios",
        "recuperar el gusto por diseñar",
        "probar mi idea sin dejar el empleo",
        "evitar que se pierdan pedidos",
      ][route],
      [
        "preguntar a dos vecinos qué comprarían",
        "enviar una propuesta a mi primera clienta",
        "elegir tres fotos para mi portafolio",
        "preguntar qué falta en el reporte",
      ][route],
      "",
      s[4],
      s[5],
    ];
  $("tarjeta").innerHTML =
    '<div class="cardpage"><div><div class="eyebrow">Plan de Juego 2027 · uHüb</div><h2>Mi plan de juego</h2><p class="intro">Quiero ___ para ___. Elige qué compartir en estos cuatro renglones. Puedes descargar un borrador y completar el resto durante la semana.</p>' +
    (legacy
      ? '<p class="hint">Recuperamos tu borrador anterior. Revisa “para” y agrega tu meta, el paso y la fecha. El original se conserva hasta que decidas guardar o borrar.</p>'
      : "") +
    '<div class="fields">' +
    fieldNames
      .map(
        (t, i) =>
          '<div><label for="f' +
          i +
          '">' +
          t +
          "<small>" +
          prompts[i] +
          "</small></label>" +
          (i === 3
            ? '<input id="f3" type="date" max="9999-12-31">'
            : '<textarea rows="3" id="f' +
              i +
              '" autocomplete="off" maxlength="180" placeholder="Ej. ' +
              sample[i] +
              '"></textarea><div class="row"><small id="l' +
              i +
              '"></small></div>') +
          "</div>",
      )
      .join("") +
    '<label class="tick"><input type="checkbox" id="remember"><span>Guardar mi tarjeta en este dispositivo<small>Solo estos cuatro renglones en este navegador. Si usas otro dispositivo, descarga una copia.</small></span></label><div class="row"><a href="#motor" class="plain">Volver al Motor</a><button class="link" id="erase">Borrar lo guardado</button></div></div></div><div class="sheet"><canvas width="1080" height="1440" id="card" role="img" aria-label="Vista previa de los cuatro renglones de tu tarjeta"></canvas><button class="btn" id="download"></button><p class="note" id="saved" role="status"></p>' +
    botonPDF() +
    '<button id="mesa" class="link" hidden>Ya completé mi plan. Quiero ir a la mesa del 27</button><button id="continue" class="outline">¿Cómo le doy seguimiento?</button></div></div>';
  vincularPDF();
  $("mesa").onclick = () =>
    dialog(
      "Mesa de trabajo del 27",
      "<p>Ensayo · Aquí podrás enviar un mensaje privado al equipo para expresar tu interés. No se envió tu tarjeta ni se reservó un lugar.</p>",
    );
  $("remember").checked = remember;
  function state() {
    $("saved").textContent = remember
      ? "Tu tarjeta se guarda en este navegador."
      : "Sin guardado automático. Descárgala antes de cerrar.";
  }
  function sync() {
    if (!persist()) {
      remember = false;
      $("remember").checked = false;
      $("saved").textContent =
        "El navegador no permite guardar o borrar. Descarga tu tarjeta y revisa el almacenamiento del navegador.";
    } else {
      legacy = false;
      state();
    }
  }
  $("remember").onchange = () => {
    remember = $("remember").checked;
    sync();
  };
  $("erase").onclick = () => {
    dialog(
      "¿Borrar mi tarjeta?",
      '<p>Se borrarán los cuatro renglones de esta pantalla y de este navegador. Las copias descargadas seguirán en tu dispositivo.</p><div class="stack"><button class="btn" id="yesErase">Borrar tarjeta</button><button class="plain" id="cancelErase">Cancelar</button></div>',
    );
    $("cancelErase").onclick = closeDialog;
    $("yesErase").onclick = () => {
      remember = false;
      legacy = false;
      card.fill("");
      closeDialog();
      cardView();
      toast(
        persist()
          ? "Tarjeta borrada."
          : "No se pudo verificar el borrado. Revisa los datos del navegador.",
      );
    };
  };
  card.forEach((v, i) => {
    const t = $("f" + i);
    t.value = v;
    if (i !== 3) $("l" + i).textContent = v.length + " / 180";
    t.oninput = () => {
      card[i] = t.value;
      if (i !== 3) $("l" + i).textContent = t.value.length + " / 180";
      if (remember) sync();
      paint();
    };
  });
  $("download").onclick = () => {
    let cv = $("card");
    cv.toBlob((blob) => {
      if (blob) {
        download(blob, "Mi-Plan-de-Juego-2027.png");
        $("saved").textContent =
          "Se generó tu imagen. Si tu teléfono la abre, mantén presionado para guardarla.";
      } else toast("Usa una captura de la tarjeta para conservarla.");
    }, "image/png");
  };
  $("continue").onclick = () => go("seguimiento");
  state();
  paint();
  document.fonts.ready.then(() => {
    if ($("card")) paint();
  });
}
function paint() {
  const cv = $("card"),
    c = cv.getContext("2d");
  const value = card.map((x) => x.trim().replace(/\s+/g, " "));
  const complete = [[0, 1], [2, 3], [4], [5]].map((row) =>
    row.every((i) =>
      i === 3 ? value[i] && $("f3").validity.valid : !!value[i],
    ),
  );
  const count = complete.filter(Boolean).length;
  const chosen = value.map((x) => x || "___");
  if (value[3] && $("f3").validity.valid)
    chosen[3] = new Intl.DateTimeFormat("es-MX", {
      dateStyle: "long",
      timeZone: "UTC",
    }).format(new Date(value[3] + "T00:00Z"));
  else chosen[3] = "___";
  const rows = [[0, 1], [2, 3], [4], [5]].map((set) =>
    set.map((i) => fieldNames[i] + " " + chosen[i]).join(" "),
  );
  cv.setAttribute("aria-label", rows.join(". "));
  // El lienzo crece con el texto. No recortar las palabras largas sin espacios.
  const size = Math.max(...rows.map((x) => x.length)) > 155 ? 34 : 42;
  const lineHeight = Math.round(size * 1.37);
  const blocks = rows.map((text) => {
    c.font = "650 " + size + "px Mulish, sans-serif";
    const lines = [];
    let line = "";
    for (const w of text.split(" ")) {
      const full = line ? line + " " + w : w;
      if (c.measureText(full).width <= 920) {
        line = full;
        continue;
      }
      if (line) lines.push(line);
      line = "";
      for (const ch of w) {
        if (c.measureText(line + ch).width > 920) {
          lines.push(line);
          line = "";
        }
        line += ch;
      }
    }
    if (line) lines.push(line);
    return lines;
  });
  const heights = blocks.map((lines) =>
    Math.max(236, lines.length * lineHeight + 114),
  );
  cv.height = heightSum(heights) + 496;
  function heightSum(values) {
    return values.reduce((sum, x) => sum + x, 0);
  }
  const write = (
    t,
    x,
    y,
    sz,
    col = "#282831",
    weight = 800,
    font = "Mulish",
  ) => {
    c.font = weight + " " + sz + "px " + font + ", sans-serif";
    c.fillStyle = col;
    c.fillText(t, x, y, 925);
  };
  c.fillStyle = "#fff";
  c.fillRect(0, 0, 1080, cv.height);
  const bg = c.createLinearGradient(0, 0, 1080, 270);
  bg.addColorStop(0, "#781522");
  bg.addColorStop(1, "#B81632");
  c.fillStyle = bg;
  c.fillRect(0, 0, 1080, 257);
  write("uHüb    /    FUEGO", 74, 81, 36, "#FFDFDC", 900);
  write("Mi plan de juego 2027", 70, 191, 83, "white", 950);
  let y = 275;
  blocks.forEach((lines, i) => {
    write(
      ["MI MOTOR", "MI PRIMERA ACCIÓN", "MI APOYO", "MIS 10 MINUTOS"][i],
      74,
      y + 60,
      28,
      "#b81632",
      900,
    );
    lines.forEach((l, j) =>
      write(l, 74, y + 88 + (j + 0.72) * lineHeight, size, "#282831", 650),
    );
    y += heights[i];
    c.fillStyle = "#e4e3e6";
    c.fillRect(74, y, 932, 2);
  });
  write(
    "Nadie emprende solo.",
    72,
    cv.height - 82,
    69,
    "#781522",
    600,
    "Caveat",
  );
  write("uhub.mx", 835, cv.height - 86, 34, "#781522");
  $("download").disabled = !value.some(Boolean);
  $("download").innerHTML =
    icon("down") +
    (count === 4
      ? "Descargar mi tarjeta"
      : "Descargar borrador (" + count + "/4)");
  $("mesa").hidden = !demo || count !== 4;
}
function review() {
  $("seguimiento").innerHTML =
    '<div class="eyebrow">Mi avance · Plan de Juego 2027</div><h2>¿Cómo va tu proyecto?</h2><p>El 15 de febrero y el 1 de marzo, vuelve a tu plan. Piensa en la última acción que hiciste, aunque haya sido pequeña.</p><div class="choices">' +
    ["Sigo avanzando", "Lo estoy ajustando", "Necesito ayuda para retomarlo"]
      .map(
        (s, i) =>
          '<button class="choice" data-response="' +
          i +
          '" aria-pressed="false">' +
          s +
          "</button>",
      )
      .join("") +
    '</div><div class="review" id="tip" hidden aria-live="polite"></div><p class="note quiet">Esta reflexión es privada. No se envía a uHüb.</p><div class="stack"><a class="outline" href="#tarjeta">Revisar mi tarjeta</a></div>';
  const tips = [
    "¿Qué funcionó? Elige un día y una hora para repetirlo.",
    "Conserva lo que te mueve. Haz más pequeño el próximo paso, por ejemplo, escribirle a una sola persona.",
    "Piensa en alguien de confianza. Prueba con este mensaje. “Quiero retomar mi proyecto y hay algo que me frena. ¿Tienes diez minutos para platicar?”",
  ];
  $("seguimiento")
    .querySelectorAll("button")
    .forEach(
      (b) =>
        (b.onclick = () => {
          for (let x of $("seguimiento").querySelectorAll("button"))
            x.setAttribute("aria-pressed", String(b === x));
          $("tip").textContent = tips[+b.dataset.response];
          $("tip").hidden = false;
        }),
    );
}
function focusMain() {
  $("page").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function render() {
  closeDialog();
  let id =
    location.hash.slice(1) ||
    (location.pathname.endsWith("/gracias") ? "gracias" : "inicio");
  if (!Object.hasOwn(titles, id)) id = "inicio";
  if (
    (["porque", "tarjeta", "seguimiento"].includes(id) && !active()) ||
    (id === "porque" && idx === -1)
  )
    id = "motor";
  if (
    id === "gracias" &&
    !registered &&
    !(
      demo &&
      location.pathname.endsWith("/gracias") &&
      new URLSearchParams(location.search).get("prueba") === "1"
    )
  )
    id = "pendiente";
  if (location.hash.includes("~")) {
    history.replaceState(
      null,
      "",
      location.pathname +
        location.search +
        "#" +
        location.hash.split("~")[0].slice(1),
    );
    return render();
  }
  if (view === "porque" && id !== "porque") $("porque").replaceChildren();
  if (view === "tarjeta" && id !== "tarjeta") $("tarjeta").replaceChildren();
  view = id;
  document.title = titles[id] + " · uHüb";
  $("navmotor").hidden = !active();
  document.querySelectorAll(".screen").forEach((s) => (s.hidden = s.id !== id));
  if (id === "gracias") confirmView();
  if (id === "motor") motor();
  if (id === "porque") why();
  if (id === "tarjeta") cardView();
  if (id === "seguimiento") review();
  focusMain();
}
window.addEventListener("popstate", render);
window.addEventListener("pagehide", () => {
  clearWhy();
  if (!remember) card.fill("");
  $("tarjeta").replaceChildren();
  $("signup").reset();
  nameEntered = "";
  registered = false;
  $("welcome").textContent = "Revisa tu correo";
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted) render();
});
render();

if (!active() && cfg.espera <= 2147483000)
  setTimeout(() => {
    if (view === "motor") location.reload();
    else {
      $("navmotor").hidden = false;
      $("navmotor").onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        location.hash = "motor";
        location.reload();
      };
    }
  }, cfg.espera + 1500);
