import { Practica } from "../practica";
import { pageMetadata, contactFor, InstitutionalNextStep } from "../institutional";
import { Arrow, SiteFooter, SiteHeader } from "../components";

export const metadata = pageMetadata("Competencias emprendedoras para toda la vida · Universidades", "uHub: Formación docente para acompañar proyectos reales, desarrollar competencias emprendedoras y reunir evidencias de aprendizaje con tus estudiantes.", "/universidades");
const contact = contactFor("Hola, represento una universidad y quiero solicitar la propuesta de formación docente de uHüb.");

export default function UniversidadesPage() {
  return <>
    <SiteHeader />
    <main id="contenido" className="service-page">
      <section className="inner-hero">
        <div><p className="eyebrow">uHüb para universidades</p><h1>Competencias emprendedoras para toda la vida.</h1><p>Identificar oportunidades, probar ideas, colaborar y tomar decisiones son habilidades que tus estudiantes pueden usar en un negocio, en su trabajo o en su comunidad.</p><p>Acompañamos a los docentes para que lleven ese aprendizaje al aula, con experiencias prácticas y preguntas que despierten iniciativa.</p><a className="button button-primary" href={contact} target="_blank" rel="noreferrer">Solicita la propuesta para tus docentes <Arrow external /></a></div>
        <aside className="inner-quote"><span>Sembrar posibilidades</span><strong>Lo que aprenden hoy puede abrirles caminos años después.</strong></aside>
      </section>
      <section className="inner-section">
        <div className="section-kicker"><p className="eyebrow">Distintos futuros, competencias compartidas</p><h2>¿Para qué le sirve a tu estudiante?</h2></div>
        <ol className="service-life-paths">
          <li><h3>Para explorar su futuro</h3><p>Conocer el emprendimiento como una posibilidad, observar necesidades y desarrollar confianza para probar ideas cuando decida hacerlo.</p></li>
          <li><h3>Para emprender ahora</h3><p>Identificar a quienes ya quieren iniciar, ayudarles a dar una primera prueba y conectarlos con las opciones de incubación y acompañamiento pertinentes.</p></li>
          <li><h3>Para innovar en su trabajo</h3><p>Aprender a proponer mejoras, resolver problemas y colaborar dentro de una empresa o institución, desde cualquier disciplina.</p></li>
        </ol>
      </section>
      <section className="inner-section" id="formacion-docente">
        <div className="section-kicker"><p className="eyebrow">Una primera colaboración concreta</p><h2>Entrénate para Emprender.</h2></div>
        <div className="service-detail"><p>Un programa de actualización docente en el que las y los profesores experimentan actividades que después pueden facilitar con sus estudiantes.</p><ul><li><strong>Formato de referencia:</strong> dos días presenciales de trabajo práctico, con un grupo sugerido de 15 docentes.</li><li><strong>Qué se trabaja:</strong> retos, herramientas para explorar y probar ideas, y el rol del docente como mentor y guía.</li><li><strong>Qué se llevan:</strong> materiales de trabajo, constancia de participación y recomendaciones para aplicar lo aprendido en su siguiente ciclo escolar.</li><li><strong>Capacidad que buscamos desarrollar:</strong> que cada docente pueda facilitar un reto emprendedor, guiar una primera prueba y acompañar la reflexión de sus estudiantes sobre lo aprendido.</li><li><strong>Cómo se adapta:</strong> acordamos el temario, los recursos y el alcance a partir del perfil de tus docentes y el calendario de tu institución.</li></ul><div className="route-actions"><a className="text-link" href="/downloads/uhub-universidades.pdf" target="_blank" rel="noreferrer">Descargar ficha para tu comité · PDF <Arrow /></a><a className="text-link" href="mailto:rodrigo@uhub.mx?subject=Formaci%C3%B3n%20docente%20uHub">Escribir a Rodrigo</a></div></div>
        <div className="service-evidence"><div><span className="service-evidence-label">Una opción para tu universidad</span><h3>Acompañamiento a proyectos reales.</h3><p>Podemos trabajar con tus docentes para elegir un reto del campus o de la comunidad, definir qué competencias practicar y acordar cómo acompañar a los equipos y revisar su aprendizaje.</p></div><div><span className="service-evidence-label">Posibilidad de continuidad</span><h3>Un nodo en tu universidad.</h3><p>La colaboración puede evolucionar hacia un nodo que conecte docentes, estudiantes y mentores. La operación acompañada se diseña con la universidad. La transferencia para que una institución opere el modelo por su cuenta sigue en desarrollo.</p></div></div>
      </section>
      <section className="inner-section">
        <div className="service-detail">
          <p className="eyebrow">Cómo se hace visible el aprendizaje</p>
          <h2>Observar, probar y reflexionar.</h2>
          <p>Un proyecto permite observar cómo tus estudiantes escuchan, colaboran y toman decisiones. Con sus docentes acuerdan qué evidencias reunir y cómo explicar lo que aprendieron, aun si la primera idea no funciona.</p>
          <a className="text-link" href="/nosotros">Conoce de dónde viene nuestro modelo <Arrow /></a>
        </div>
        <Practica
          id="proyecto"
          titulo="¿Por qué se hace fila en la cafetería?"
          contexto="Un equipo quiere reducir la espera entre clases. El docente le pide distinguir lo que supone de lo que puede comprobar."
          pasos={[
            ["Escuchar y observar", "El equipo conversa con estudiantes y personal de la cafetería. Dibuja el recorrido de un pedido y marca dónde se acumula la espera."],
            ["Planificar una prueba", "Con permiso del personal, el grupo ensaya una fila para recoger pedidos. Acuerda quién observa, quién mide el tiempo y cómo compararlo con el recorrido habitual."],
            ["Explicar la decisión", "El docente pregunta: «¿Qué vieron que les hizo cambiar de opinión?». El equipo presenta su mapa, el registro de tiempos y una reflexión sobre qué conservaría o cambiaría y por qué."],
          ]}
        />
      </section>
      <section className="inner-closing"><div><p className="eyebrow">Empecemos con tus docentes</p><h2>¿Qué oportunidades quieres abrir para tus estudiantes?</h2><InstitutionalNextStep /></div><a className="button button-primary" href={contact} target="_blank" rel="noreferrer">Solicita la propuesta para tus docentes <Arrow external /></a></section>
    </main><SiteFooter />
  </>;
}
