import Image from "next/image";
import Link from "next/link";
import { NetworkStats } from "@/components/marketing/NetworkStats";
import { contacto, egresadas } from "@/data/uhub";
import { Arrow, SiteFooter, SiteHeader } from "../components";
import { pageMetadata } from "../institutional";
import "../home-paraguas.css";
import { MentorCycle } from "./MentorCycle";
import s from "./mentores.module.css";

export const metadata = pageMetadata(
  "Red de Mentores | Formación y registro",
  "Comparte tu experiencia o aprende a acompañar en la Red de Mentores uHüb (uHub). Conoce las formas de participar. Próxima formación: regístrate y te avisamos la fecha.",
  "/mentores",
);

// El formulario solo interpreta «origen». No enviar perfiles ni datos por URL.
const registro = "https://emprende-diario.vercel.app/mentores/unirme?origen=uhub_mx";
const dudas = contacto.whatsapp + "?text=" + encodeURIComponent("Hola, tengo una duda sobre la Red de Mentores uHüb.");
const historia = egresadas.find(persona => persona.id === "cynthia-pinon" && persona.autorizada);

const caminos = [
  {
    titulo: "Mentor base",
    clave: "Dar continuidad",
    icono: <><path d="M21 11a9 9 0 0 1-9 9H4l1.4-4A9 9 0 1 1 21 11Z" /><path d="M8 10h8m-8 4h4" /></>,
    texto: "Acompañas a una persona o a un grupo. Escuchas, ayudas a definir objetivos y haces preguntas para que cada persona decida qué probar. Registras los acuerdos, revisas avances y reconoces cuándo sumar a un especialista.",
    perfil: "Buscamos escucha activa, empatía, organización y disposición para aprender a acompañar un proceso.",
    requisito: "Requiere formación en el Modelo uHüb.",
    accion: "Quiero ser mentor base",
  },
  {
    titulo: "Mentor especializado",
    clave: "Resolver un reto",
    icono: <><circle cx="11" cy="11" r="8" /><path d="m17 17 5 5M7 11l3 3 5-6" /></>,
    texto: "Compartes tu experiencia profesional o empresarial ante un reto concreto. Por ejemplo, ayudas a revisar qué costos faltan en el precio de un producto.",
    perfil: "Puedes aportar en ventas, finanzas, costos, marketing, tecnología, operaciones, temas legales, liderazgo, innovación o desarrollo de productos, según tu experiencia y disponibilidad.",
    requisito: "Requiere una inducción a nuestra forma de acompañar y a sus principios.",
    accion: "Quiero aportar mi especialidad",
  },
  {
    titulo: "Quiero aprender a ser mentor",
    clave: "Formarme primero",
    icono: <><path d="M12 6C9 4 6 4 2 4v14c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2Zm0 0v14" /></>,
    texto: "Quizá ya te buscan para pedirte consejo y quieres aprender a escuchar antes de proponer una solución. Puedes practicar cómo hacer preguntas, facilitar conversaciones y ejercer tu liderazgo.",
    perfil: "Puedes expresar tu interés en la formación aunque todavía no quieras asumir una mentoría.",
    requisito: "Próxima formación: regístrate y te avisamos la fecha",
    accion: "Conocer la formación",
    formacion: true,
  },
];

const beneficios = [
  ["Aprender a acompañar", "Practicas una metodología, desarrollas tu escucha y liderazgo y accedes a herramientas para preparar conversaciones y dar seguimiento."],
  ["Aprender con otros mentores", "Conoces otras formas de abordar un reto, compartes lo que te ha funcionado y colaboras en experiencias de aprendizaje."],
  ["Participar en nuevos espacios", "Según tu perfil y disponibilidad, puedes colaborar en programas, comunidades, universidades y proyectos."],
  ["Ver qué pasó después", "Contribuyes al desarrollo de otra persona. Si decide compartir sus resultados, puedes conocer qué probó y qué aprendió a partir de la conversación."],
];

const pasos = [
  ["Registro", "Nos cuentas qué has hecho y cómo te gustaría participar."],
  ["Conversación", "Hablamos de tus intereses, experiencia y disponibilidad."],
  ["Orientación o formación", "Revisamos la preparación que corresponde a tu forma de participar."],
  ["Validación del perfil", "Valoramos juntos si el rol y las condiciones encajan contigo."],
  ["Participación", "Cuando hay una oportunidad afín, conversamos sobre el proyecto y una posible asignación."],
];

const preguntas = [
  ["¿Necesito haber emprendido?", "También puedes aportar desde tu experiencia profesional o acompañando equipos. Conversaremos sobre los retos en los que podrías contribuir."],
  ["¿Necesito ser egresado de uHüb?", "No. Puedes acercarte a la Red aunque sea tu primer contacto con uHüb."],
  ["¿Puedo participar desde otra ciudad?", "Puedes registrarte desde otra ciudad. La modalidad y las posibilidades de colaboración dependen de cada programa."],
  ["¿Cuánto tiempo necesito dedicar?", "Un mentor base da seguimiento durante un proceso. Un especialista interviene ante un reto concreto. Antes de participar acordamos el tiempo y la frecuencia contigo."],
  ["¿Puedo participar únicamente como especialista?", "Sí. Cuéntanos en qué temas puedes aportar. Antes de colaborar tendrás una inducción a nuestros principios de acompañamiento."],
  ["¿Puedo capacitarme sin asumir una mentoría?", "Sí. Puedes manifestar interés solo en la formación. Tú decides después si quieres acompañar a alguien."],
  ["¿Puedo participar como invitado?", "Sí. Puedes proponer una MentorClass, un taller o una conversación puntual sin asumir el seguimiento de un proceso."],
  ["¿La colaboración es voluntaria o remunerada?", "Depende del programa y de la actividad. Antes de participar acordamos contigo las condiciones, incluida la remuneración cuando corresponda."],
  ["¿Puedo participar en Business y en la A.C.?", "Puedes expresar interés en ambos espacios. uHüb Business y uHüb A.C. tienen programas y condiciones distintos. La participación se acuerda por separado en cada caso."],
];

function Registro({ children, light = false }: { children: string; light?: boolean }) {
  return <a className={`button ${light ? "button-light" : "button-primary"} ${s.cta}`} href={registro}>
    {children} <Arrow external />
  </a>;
}

export default function MentoresPage() {
  return (
    <>
      <SiteHeader />
      <main id="contenido" className={s.page}>
        <section className={s.hero} id="inicio" aria-labelledby="titulo">
          <div className={s.wrap}>
            <div className={s.intro}>
              <p className={s.label}>Red de Mentores uHüb</p>
              <h1 id="titulo">Lo que aprendiste <em>puede abrir camino.</em></h1>
              <p className={s.lead}>Comparte tu experiencia, aprende a acompañar y forma parte de una comunidad que ayuda a otras personas a emprender.</p>
              <div className={s.actions}>
                <Registro light>Quiero ser mentor</Registro>
                <a className={s.link} href="#formacion">Quiero aprender a acompañar <Arrow /></a>
              </div>
              <p className={s.date}>Próxima formación: regístrate y te avisamos la fecha</p>
              <p className={s.current}>¿Ya acompañas en la Red? En el registro marca «Ya soy mentor/a de uHüb».</p>
            </div>
          </div>
          <Image className={s.cover} src="/images/mentoria-uno-a-uno-004.webp"
            alt="Dos personas conversan en uHüb con una libreta y una computadora sobre la mesa."
            width={1200} height={675} unoptimized priority />
        </section>

        <section className={s.wrap + " " + s.split} aria-labelledby="por-que">
          <div className={s.copy}>
            <p className={s.label}>Por qué existe la Red</p>
            <h2 id="por-que">Nadie emprende solo.</h2>
            <p>A veces tienes una idea y nadie cerca a quien preguntarle cómo empezar. Una persona que te escucha, comparte lo que aprendió o te presenta a alguien puede cambiar lo que creías posible.</p>
            <p>En uHüb queremos que puedas construir tu futuro sin que las circunstancias en las que te tocó vivir determinen tus posibilidades.</p>
            <p>Como mentor, ayudas a cada persona a construir su propio ecosistema: referentes y mentores, conocimientos que pone en práctica, hábitos de organización y autodisciplina, y una comunidad con la que puede conectar y colaborar.</p>
            <p><strong>Así se desarrollan competencias emprendedoras para toda la vida.</strong></p>
          </div>
          <NetworkStats />
        </section>

        <section className={s.paper} id="participar" aria-labelledby="caminos">
          <div className={s.wrap}>
            <p className={s.label}>Formas de participar</p>
            <h2 id="caminos">¿Cómo te gustaría acompañar?</h2>
            <div className={s.paths}>
              {caminos.map(camino => (
                <article key={camino.titulo}>
                  <div className={s.key}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{camino.icono}</svg>
                    {camino.clave}
                  </div>
                  <h3>{camino.titulo}</h3>
                  <p>{camino.texto}</p>
                  <p>{camino.perfil}</p>
                  <strong>{camino.requisito}</strong>
                  <a className={s.link} href={camino.formacion ? "#formacion" : registro}>
                    {camino.accion} <Arrow external={!camino.formacion} />
                  </a>
                </article>
              ))}
            </div>
            <p className={s.hint}>En el registro, incluye en <strong>«Tu trayectoria»</strong> cómo te gustaría participar. Por ejemplo: «Quisiera apoyar como especialista en ventas».</p>

            <aside id="invitado" className={s.guest} aria-labelledby="puntual">
              <h3 id="puntual">¿Prefieres participar como invitado?</h3>
              <div>
                <p>Si eres especialista, empresario, profesionista o referente en tu comunidad, puedes compartir una experiencia en una MentorClass, un taller o una conversación puntual. Ser invitado no te convierte automáticamente en mentor de uHüb.</p>
                <p>Escribe en «Tu trayectoria» qué tema propones y que te interesa una sola actividad. Si no puedes indicar horas al mes, <a className={s.inline} href={dudas}>consúltanos por WhatsApp</a>.</p>
                <a className={s.link} href={registro}>Proponer una participación <Arrow external /></a>
              </div>
            </aside>
          </div>
        </section>

        <section className={s.story} aria-labelledby="egresados">
          <div className={s.wrap + " " + s.portrait}>
            <div className={s.copy}>
              <p className={s.label}>De egresado a mentor</p>
              <h2 id="egresados">Quien un día recibió acompañamiento, hoy puede ofrecerlo.</h2>
              {historia && <div className={s.bio}>
                <h3>{historia.nombre}</h3>
                <p>{historia.proyecto} · {historia.ciudad}</p>
                <p>{historia.texto}</p>
                <p>{historia.atribucion}</p>
              </div>}
              <p>Si egresaste de un programa, ya sabes lo que significa estar del otro lado de la conversación. Según tu experiencia y preparación, puedes ser mentor base o especializado.</p>
            </div>
            {historia && <Image src={historia.foto} alt={historia.alt} width={historia.width} height={historia.height} sizes="(min-width: 800px) 320px, 180px" />}
          </div>
        </section>

        <section className={s.wrap + " " + s.benefits} id="comunidad" aria-labelledby="valor">
          <div>
            <p className={s.label}>Ser parte de la Red</p>
            <h2 id="valor">Tú también creces cuando acompañas.</h2>
            <Image src="/images/practica-en-equipo-007.webp" alt="Un grupo en uHüb revisa ideas frente a un pizarrón."
              width={1280} height={720} sizes="(min-width: 850px) 39vw, 100vw" />
          </div>
          <dl>{beneficios.map(([nombre, detalle]) =>
            <div key={nombre}><dt>{nombre}</dt><dd>{detalle}</dd></div>
          )}</dl>
        </section>

        <section id="modelo" className={s.model} aria-labelledby="modelo-titulo">
          <div className={s.wrap}>
            <p className={s.label}>Cómo acompañamos</p>
            <h2 id="modelo-titulo">¿Qué preguntarías en cada etapa?</h2>
            <p>La persona decide. Tú le ayudas a pensar, probar y revisar. Elige una etapa del ciclo para explorar una conversación posible.</p>
            <MentorCycle />
            <p>Se puede volver a cualquiera de las cuatro etapas según lo que se necesite. <strong>Volver no es retroceder.</strong></p>
          </div>
        </section>

        <section className={s.wrap + " " + s.split} aria-labelledby="diario">
          <div className={s.copy}>
            <p className={s.label}>Emprende Diario</p>
            <h2 id="diario">La conversación continúa entre sesiones.</h2>
            <p>Emprende Diario es la plataforma de uHüb para dar seguimiento al acompañamiento. Según tu rol, puedes preparar la sesión, revisar retos compartidos y retomar recomendaciones.</p>
            <p>Cuando hace falta otra mirada, la Red ayuda a buscar una conexión pertinente. Al volver al reto, puedes revisar con la persona lo que probó y qué necesita ahora.</p>
          </div>
          <aside className={s.example} aria-label="Ejemplo de seguimiento">
            <p className={s.label}>Un ejemplo de seguimiento</p>
            <dl>
              <div><dt>Reto</dt><dd>Vendo más, pero no sé si estoy ganando.</dd></div>
              <div><dt>Conexión</dt><dd>El mentor base busca apoyo de alguien con experiencia en costos.</dd></div>
              <div><dt>Próxima conversación</dt><dd>¿Qué descubriste al incluir tu tiempo en el costo de cada pedido?</dd></div>
            </dl>
          </aside>
        </section>

        <section id="formacion" className={s.training} aria-labelledby="enero" tabIndex={-1}>
          <div className={s.wrap + " " + s.split}>
            <div className={s.copy}>
              <p className={s.label}>Próxima formación: regístrate y te avisamos la fecha</p>
              <h2 id="enero">Formación de mentores</h2>
              <p>El Módulo A y el Módulo B forman parte de la preparación del mentor base. Aprendes a acompañar y a aplicar el Modelo uHüb para dar seguimiento a un proceso. Para participar como especialista, la preparación es una inducción a nuestra manera de acompañar.</p>
            </div>
            <div className={s.copy}>
              <h3>¿Por ahora solo quieres aprender?</h3>
              <p>Puedes expresar tu interés desde hoy, sin asumir una mentoría. En «Tu trayectoria» escribe que solo buscas formación y marca «Sí» en «¿Te interesa formarte en el Modelo uHüb?».</p>
              <Registro light>Me interesa la formación</Registro>
              <p className={s.small}>¿Todavía no puedes indicar horas al mes? <a className={s.inline} href={dudas}>Consulta por WhatsApp</a>.</p>
            </div>
          </div>
        </section>

        <section className={s.wrap} aria-labelledby="pasos">
          <p className={s.label}>Incorporación a la Red</p>
          <h2 id="pasos">¿Qué pasa después de registrarte?</h2>
          <ol className={s.steps} role="list">{pasos.map(([titulo, texto], i) =>
            <li key={titulo}><span aria-hidden="true">{i + 1}</span><h3>{titulo}</h3><p>{texto}</p></li>
          )}</ol>
          <p className={s.note}>El registro no garantiza tu incorporación ni una asignación automática.</p>
        </section>

        <section id="preguntas" className={s.paper} aria-labelledby="faq">
          <div className={s.wrap + " " + s.faq}>
            <div>
              <p className={s.label}>Antes de decidir</p>
              <h2 id="faq">Preguntas frecuentes</h2>
            </div>
            <div>{preguntas.map(([titulo, texto]) =>
              <details key={titulo}>
                <summary>{titulo}<span aria-hidden="true">+</span></summary>
                <p>{texto}</p>
              </details>
            )}</div>
          </div>
        </section>

        <section className={s.wrap + " " + s.end} id="registro" aria-labelledby="registro-titulo">
          <p className={s.label}>Red de Mentores uHüb</p>
          <h2 id="registro-titulo">Emprender no es lo que haces. Es en quién te conviertes.</h2>
          <p>En el registro de Emprende Diario, cuéntanos cómo te gustaría participar. Si ya eres mentor, selecciona «Ya soy mentor/a de uHüb».</p>
          <Registro>Quiero ser mentor</Registro>
          <p className={s.notice}>En el formulario das permiso para que te contactemos. Compartir tus datos entre uHüb Business y uHüb A.C. es opcional. <Link className={s.inline} href="/aviso-de-privacidad">Aviso de privacidad <Arrow /></Link></p>
          <p className={s.help}>¿Tienes dudas o ninguna opción de horas al mes refleja tu disponibilidad?</p>
          <a className={s.link} href={dudas}>Consultar por WhatsApp <Arrow external /></a>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
