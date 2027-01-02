import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { registrar, validar } from "../src/app/plan-de-juego/registro/kit";
const ficha = {
  first_name: "Alba",
  email_address: "alba@example.invalid",
  datos: true,
  lunes: false,
  origen_pdj27: "egresados",
  whatsapp: "+52 123 456 7890",
} as const;
const config = { key: "mock", form: "1122", tag: "3445" };
test("Kit: solo el evento, nuevo pendiente y previo activo, sin borrar preferencias", async () => {
  for (const nuevo of [true, false]) {
    const subscriber = {
      id: 42,
      email_address: ficha.email_address,
      state: nuevo ? "inactive" : "active",
    };
    const llamadas: string[] = [];
    const resultado = await registrar(
      { ...ficha, lunes: nuevo },
      config,
      async (url, opciones) => {
        const path = String(url).split("/v4/")[1];
        llamadas.push(path.split("?")[0]);
        if (path.startsWith("subscribers?"))
          return Response.json({ subscribers: nuevo ? [] : [subscriber] });
        if (path.startsWith("subscribers")) {
          const persona = JSON.parse(String(opciones?.body));
          expect(persona.fields.origen_pdj27).toBe("egresados");
          if (nuevo) {
            expect(persona.fields.lunes_pdj27).toBe("si");
            expect(persona.state).toBe("inactive");
          } else {
            expect(persona.fields).not.toHaveProperty("lunes_pdj27");
            expect(persona).not.toHaveProperty("state");
            expect(persona).not.toHaveProperty("first_name");
          }
        }
        return Response.json({ subscriber });
      },
    );
    expect(llamadas).toEqual([
      "subscribers",
      nuevo ? "subscribers" : "subscribers/42",
      "forms/1122/subscribers/42",
      "tags/3445/subscribers/42",
    ]);
    expect(resultado).toEqual(
      nuevo ? { ok: false, verify: true } : { ok: true },
    );
  }
});
test("Rechaza altas ambiguas, datos ajenos y el formulario del boletín", async () => {
  for (const bad of [
    { datos: false },
    { lunes: "no" },
    { whatsapp: "678" },
    { whatsapp: "+52614123456" },
    { whatsapp: "+5261412345678" },
    { porque: "privado" },
    { web: "bot" },
  ])
    expect(validar({ ...ficha, ...bad })).toBeNull();
  expect(validar({ ...ficha, origen_pdj27: undefined })?.origen_pdj27).toBe(
    "directo",
  );
  await expect(
    registrar(ficha, { ...config, form: "9946011" }, async () => {
      throw Error("red");
    }),
  ).rejects.toThrow("config");
  await expect(
    registrar(ficha, config, async () =>
      Response.json({ status: "quarantined" }),
    ),
  ).rejects.toThrow("consulta");
  await expect(
    registrar(ficha, config, async () => Response.json({}, { status: 422 })),
  ).rejects.toThrow("Kit");
});
const host = process.env.PDJ_TEST_ORIGIN || "http://127.0.0.1:3000";
const path = host + "/plan-de-juego";
const horario = "7 pm Chihuahua capital · 6 pm Ciudad Juárez";
const pase = process.env.PDJ_TEST_PASE;
const key = "uhub.pdj.2027.tarjeta";
async function abrir(page: Page, vista = "", url = path) {
  await page.goto(url + "#" + vista + "~" + pase);
  await expect(page.locator("#test")).toBeVisible({ timeout: 10000 });
}
test.describe("ensayo con pase de prueba", () => {
  test.skip(
    !pase,
    "Configura PDJ_TEST_PASE únicamente para el entorno de ensayo.",
  );
  test.beforeEach(async ({ page }) => {
    await page.route("**/*", async (r) => {
      if (new URL(r.request().url()).origin === host) await r.continue();
      else await r.abort();
    });
  });
  test("un enlace directo no equivale a un registro", async ({ page }) => {
    await page.goto(path + "/gracias");
    await expect(page.locator("#estado")).toBeVisible();
    expect((await page.request.get(path + "/hoja/auto")).status()).toBe(404);
    expect(
      (await page.request.post(path + "/registro", { data: ficha })).status(),
    ).toBe(503);
    await abrir(page, "", path + "/gracias");
    await expect(page.locator("#pendiente")).toBeVisible();
    await expect(page.locator("#group")).toBeHidden();
    await page.goto(path + "/gracias?prueba=1");
    await expect(page.locator("#confirmed")).toContainText(
      "Sin inscripción real",
    );
  });
  for (const width of [360, 390, 1440]) {
    test("registro, programa y calendario " + width, async ({ page }) => {
      await page.setViewportSize({ width, height: 820 });
      let envios = 0;
      page.on("request", (r) => {
        if (r.method() === "POST" && !r.url().endsWith("/ensayo")) envios++;
      });
      await abrir(page, "", path + "?origen=egresados");
      await expect(page.locator(".meta")).toContainText(horario);
      expect(
        await page
          .locator("[id]")
          .evaluateAll(
            (els) => els.length - new Set(els.map((el) => el.id)).size,
          ),
      ).toBe(0);
      for (const how of ["x", "escape", "fuera"]) {
        await page.locator("[data-dialog=agenda]").click();
        await expect(page.locator("dialog")).toContainText(horario);
        if (how === "x") await page.locator("#close").click();
        else if (how === "escape") await page.keyboard.press("Escape");
        else await page.mouse.click(3, 3);
        await expect(page.locator("dialog")).toBeHidden();
      }
      await page.locator(".cta .btn").click();
      await expect(page.locator("#registro")).toContainText(horario);
      await page.locator("#fill").click();
      await expect(page.locator("#lunes")).not.toBeChecked();
      await expect(page.locator("#privacy")).not.toBeChecked();
      await page.locator("#send").click();
      await expect(page.locator("#registro")).toBeVisible();
      await page.locator("#privacy").check();
      await page.locator("#test").click();
      await page.locator("#fakeError").check();
      await page.locator("#close").click();
      await page.locator("#send").click();
      await expect(page.locator("#error")).toBeVisible();
      await expect(page.locator("#mail")).toHaveValue("sofia@example.com");
      await page.locator("#send").dblclick();
      await expect(page.locator("#gracias")).toBeVisible();
      await expect(page).toHaveURL(path + "/gracias?origen=egresados");
      await expect(page.locator("#gracias")).toContainText(horario);
      await page.locator("#group").click();
      await expect(page.locator("dialog")).toContainText("Ensayo");
      await page.locator("#close").click();
      await page.locator("#ics").click();
      const downloading = page.waitForEvent("download");
      await page.locator("#dl").click();
      const calendar = await readFile(await (await downloading).path(), "utf8");
      expect(calendar.match(/BEGIN:VEVENT/g)).toHaveLength(2);
      for (const t of ["14T010000", "14T020000", "21T010000", "21T013000"])
        expect(calendar).toContain("202701" + t + "Z");
      expect(calendar).not.toMatch(/https:|sofia|@example/);
      await page.locator("#close").click();
      await page.locator("#invite").click();
      await expect(page.locator("#textInvite")).toHaveText(
        "Voy a entrar al Plan de Juego 2027 de uHüb. Es gratis y empieza el 13 de enero. ¿Le entras conmigo? https://uhub.mx/plan-de-juego?origen=invitacion",
      );
      expect(envios).toBe(0);
    });
  }

  const cases = [
    [
      "¿Por qué quiero algo mío?",
      "Si esta idea no funcionara, ¿qué seguiría queriendo?",
      "Auto",
    ],
    [
      "¿Por qué quiero volver a intentarlo?",
      "¿Qué me movía la vez pasada? ¿Eso cambió?",
      "Re",
    ],
    [
      "¿Para qué quiero lo mío, si ya tengo un trabajo?",
      "¿Qué me da mi trabajo que no quiero perder?",
      "Inter",
    ],
    [
      "¿Por qué quiero que esto cambie donde trabajo?",
      "¿A quién de mi trabajo le serviría?",
      "Intra",
    ],
  ];
  for (const [index, [pregunta, final, perfil]] of cases.entries()) {
    test("Motor y tarjeta: " + perfil, async ({ page }) => {
      await page.setViewportSize({
        width: [360, 390, 1440, 390][index],
        height: 840,
      });
      await abrir(page, "motor");
      const posts: string[] = [];
      page.on("request", (r) => posts.push(r.url() + (r.postData() || "")));
      await page.locator("[data-idx='" + index + "']").click();
      await expect(page.locator("#porque h2")).toHaveText(pregunta);
      if (process.env.PDJ_TEST_ZIP) {
        await page.locator("#hoja").click();
        await page.locator("#cargar").setInputFiles(process.env.PDJ_TEST_ZIP);
        const down = page.waitForEvent("download");
        await page.locator("#listo").click();
        const pdf = await down;
        expect(pdf.suggestedFilename()).toContain(perfil + "emprendedor");
        expect(
          (await readFile(await pdf.path())).subarray(0, 5).toString(),
        ).toBe("%PDF-");
      }
      for (let n = 0; n < 5; n++) {
        await page.locator("#answer").fill("privada-" + n);
        await page.locator("#next").click();
        if (n < 4) {
          await expect(page.locator("#porque h2")).toHaveText(
            "¿Y eso por qué?",
          );
          await expect(page.locator("#last")).toHaveText("privada-" + n);
        }
      }
      await expect(page.locator("#porque h2")).toHaveText(final);
      await page.locator("#answer").fill("privada-final");
      await page.locator("#next").click();
      await expect(page.locator("#mesa")).toBeHidden();
      for (const [i, val] of [
        "W".repeat(180),
        "crear empleo",
        "preguntar",
        "2027-01-14",
        "mi hermano",
        "llamar 10 minutos",
      ].entries())
        await page.locator("#f" + i).fill(val);
      await expect(page.locator("#mesa")).toBeVisible();
      expect(
        await page.evaluate((k) => localStorage.getItem(k), key),
      ).toBeNull();
      await page.locator("#remember").check();
      expect(
        await page.evaluate(() =>
          JSON.stringify([localStorage, sessionStorage]),
        ),
      ).not.toContain("privada");
      const down = page.waitForEvent("download");
      await page.locator("#download").click();
      const png = await readFile(await (await down).path());
      expect(png.readUInt32BE(16)).toBe(1080);
      expect(png.readUInt32BE(20)).toBeGreaterThan(1440);
      await page.locator("#mesa").click();
      await expect(page.locator("dialog")).toContainText("Ensayo");
      await page.locator("#close").click();
      await page.locator('.fields a[href="#motor"]').click();
      await page.locator("[data-idx='" + ((index + 1) % 4) + "']").click();
      await expect(page.locator("#change")).toBeVisible();
      await page.locator("#change").click();
      await expect(page.locator("#answer")).toHaveValue("");
      await page.locator("#skipWhy").click();
      await page.reload();
      await expect(page.locator("#f0")).toHaveValue("W".repeat(180));
      await page.locator("#erase").click();
      await page.locator("#yesErase").click();
      expect(
        await page.evaluate((k) => localStorage.getItem(k), key),
      ).toBeNull();
      expect(posts.join(" ")).not.toContain("privada");
    });
  }
  test("borrador previo: no inventa la meta ni sobreescribe sin permiso", async ({
    page,
  }) => {
    await abrir(page);
    const prev = JSON.stringify(["motivo", "apoyo", "hábito"]);
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, prev]);
    await page.goto(path + "?origen=demo#tarjeta");
    await expect(page.locator("#f0")).toHaveValue("");
    await expect(page.locator("#f1")).toHaveValue("motivo");
    await expect(page.locator("#f4")).toHaveValue("apoyo");
    await expect(page.locator("#f5")).toHaveValue("hábito");
    await page.locator("#f0").fill("prueba");
    expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe(prev);
  });
});
