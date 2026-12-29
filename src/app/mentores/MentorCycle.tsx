"use client";

import { useState } from "react";
import { CycleWheel } from "@/components/marketing/CycleWheel";
import s from "./mentores.module.css";

const etapas = [
  {
    titulo: "Fuego · Descubrir",
    competencia: "Autoconocimiento y propósito",
    pregunta: "¿Qué te importa tanto que quisieras cambiarlo?",
    practica: "Escucha qué quiere lograr la persona y por qué. Antes de sugerir una solución, pregúntale cómo sabría que algo cambió.",
  },
  {
    titulo: "Tierra · Aterrizar",
    competencia: "Habilidades y resiliencia",
    pregunta: "¿Qué aprendiste de ese intento y qué podrías probar en pequeño?",
    practica: "Ayúdale a reconocer lo que ya sabe hacer y a elegir una prueba posible, incluso después de un tropiezo.",
  },
  {
    titulo: "Agua · Adaptar",
    competencia: "Organización, planificación y hábitos",
    pregunta: "Con la semana que tienes, ¿cuándo podrías hacerlo?",
    practica: "Revisen qué se interpuso entre la intención y la acción. Invita a la persona a ajustar su plan y elegir cómo recordar el compromiso.",
  },
  {
    titulo: "Aire · Crecer",
    competencia: "Liderazgo y colaboración",
    pregunta: "¿Con quién podrías dar el siguiente paso?",
    practica: "Exploren qué apoyo hace falta, qué puede ofrecer la persona a cambio y cómo prepararía esa conversación.",
  },
];

export function MentorCycle() {
  const [active, setActive] = useState(0);
  return (
    <div className={s.cycle}>
      <div>
        <CycleWheel compact includeElementInLabel panelPrefix="red" selectedStage={active} onStageChange={setActive} />
      </div>
      {etapas.map((etapa, index) => (
        <div role="tabpanel" key={etapa.titulo} id={`red-panel-${index}`}
          aria-labelledby={`red-tab-${index}`} hidden={active !== index} tabIndex={0}>
          <h3>{etapa.titulo}</h3>
          <strong>{etapa.competencia}</strong>
          <p className={s.question}>{etapa.pregunta}</p>
          <p>{etapa.practica}</p>
        </div>
      ))}
    </div>
  );
}
