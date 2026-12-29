import { Arrow, SiteFooter, SiteHeader } from "../components";
import { pageMetadata } from "../institutional";
import Link from "next/link";
import { Suspense } from "react";
import { AccompanimentExplorer, JourneyExplorer } from "./journey-explorer";
import "./journey.css";
import { modelDefinition } from "../model-language";
import { ModelExplorer } from "../model-explorer";

export const metadata = pageMetadata(
  "Cómo lo hacemos · Modelo uHüb",
  "Explora el modelo de acompañamiento de uHub: cuatro etapas, una ruta o tu reto actual, mentores y acciones. Conoce cómo se vive en la membresía y en el programa A.C.",
  "/como-lo-hacemos",
);

const practice = [
  ["Partimos de tu situación", "Entendemos qué quieres hacer, con qué tiempo cuentas y quién puede ayudarte."],
  ["Eliges un reto real", "Trabajas en tu negocio, iniciativa o proyecto; no en un ejercicio inventado."],
  ["Acuerdas acciones", "Eliges de una a tres acciones que caben en tu semana. Acuerdas cuándo probarlas y qué evidencia vas a traer."],
  ["Lo revisas con alguien", "Mentores y comunidad te ayudan a mirar lo que pasó y a ajustar."],
  ["Dejas evidencia", "Registras lo que probaste y lo que aprendiste para decidir el siguiente paso."],
];

export default function HowPage() {
  return <><SiteHeader /><main id="contenido" className="journey-page">
    <section className="jr-hero jr-section">
      <div><p className="jr-eyebrow">El Modelo uHüb / Un recorrido que puedes explorar</p><h1>Tu camino puede cambiar. <em>El acompañamiento también.</em></h1><p className="jr-hero-intro">Partimos de lo que quieres lograr y de lo que hoy te lo dificulta. A veces necesitas practicar una habilidad. Otras veces necesitas tiempo, una conexión o alguien con quien revisar una decisión.</p><a className="button button-primary" href="#etapas">Explora las etapas <Arrow /></a><p className="jr-hero-intro" style={{fontSize:"0.94rem",marginTop:"18px"}}>¿Quieres ubicar tu punto de partida? <Link href="/brujula" style={{color:"#B81632",fontWeight:700}}>Explora la Brújula Emprendedora →</Link></p></div>
      <aside className="jr-hero-aside"><span className="jr-eyebrow">El modelo de acompañamiento</span><p>{modelDefinition}</p><div className="jr-hero-thread" aria-hidden="true"><span>Tu situación</span><i /><span>Tu siguiente acción</span><i /><span>Lo que aprendes</span><b>↺</b></div><small>El ciclo te ayuda a ubicar qué necesitas hoy. La ruta guiada propone actividades. Puedes retomarla o trabajar directamente sobre tu reto.</small></aside>
    </section>
    <section className="jr-section" id="ecosistema" aria-label="Tu contexto y tus apoyos">
      <details className="jr-practice-details">
        <summary>Explora la persona y su ecosistema <span aria-hidden="true">+</span></summary>
        <p className="model-diagram-context">Este diagrama muestra una parte del modelo: tú, los apoyos que construyes y las instituciones de tu entorno. Las etapas y la ruta se exploran más abajo.</p>
        <ModelExplorer />
      </details>
    </section>
    <Suspense fallback={<p className="jr-section">Preparando el recorrido…</p>}><JourneyExplorer /></Suspense>
    <AccompanimentExplorer />
    <section className="jr-section jr-continuity"><div className="jr-continuity-heading"><p className="jr-eyebrow">La práctica se repite</p><h2>El avance se construye en tu semana.</h2><p>Al revisar lo que probaste, también reconoces qué aprendiste a hacer por tu cuenta y qué apoyo necesitas. La frecuencia del acompañamiento depende de cada programa.</p></div>
      <figure className="jr-team-practice">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/practica-en-equipo-007.webp" alt="Tres personas se reúnen junto a un pizarrón con notas; una sostiene una computadora portátil." width="1280" height="720" loading="lazy" />
        <figcaption>Una sesión de trabajo en uHüb.</figcaption>
      </figure>
      <details className="jr-practice-details"><summary>Ver la dinámica de seguimiento <span aria-hidden="true">+</span></summary><ol>{practice.map(([title, text], i) => <li key={title}><span>0{i + 1}</span><div><h3>{title}</h3><p>{text}</p></div></li>)}</ol></details>
      <aside className="jr-evidence" aria-label="Referencia externa sobre mentoría">
        <p className="jr-eyebrow">Mentoría · Referencia externa</p>
        <p>Según SCORE (comunicado de enero de 2024), los emprendedores que trabajan con un mentor tienen cinco veces más probabilidades de iniciar un negocio.</p>
        <p className="jr-evidence-context">SCORE, Estados Unidos · 9 de enero de 2024. No es un resultado ni una garantía de uHüb.</p>
        <a className="jr-link" href="https://www.score.org/press-releases/mentorship-improves-odds-success-entrepreneurs/" target="_blank" rel="noreferrer">Leer el comunicado de SCORE <Arrow external /></a>
      </aside>
    </section>
    <section className="jr-closing"><div><p className="jr-eyebrow">El mismo modelo, distintas puertas</p><h2>Encuentra la que corresponde a tu contexto.</h2></div><Link className="jr-link" href="/#caminos">Encuentra tu camino <Arrow /></Link></section>
  </main><SiteFooter /></>;
}
