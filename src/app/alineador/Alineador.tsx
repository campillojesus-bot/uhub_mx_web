"use client";
import { useState } from "react";

const levels = [0, 1, 2, 3, 4, 5];
const fields = [
  ["reto", "¿Qué quiero lograr?", "Ej. Diseñar una experiencia de aprendizaje para mi grupo."],
  ["habilidad", "¿Qué habilidad necesito entrenar?", "Ej. Facilitar una entrevista sin dar todas las respuestas."],
  ["habito", "¿Qué hábito o rutina necesito construir?", "Ej. Practicar una entrevista cada semana."],
  ["apoyo", "¿Qué apoyo o recurso necesito?", "Ej. Un compañero con quien practicar."],
  ["accion", "¿Cuál será mi siguiente acción concreta?", "Ej. Probar la dinámica con dos personas antes del viernes."],
] as const;

export function Alineador() {
  const [skill, setSkill] = useState(2);
  const [challenge, setChallenge] = useState(5);
  const [showNext, setShowNext] = useState(true);
  const [answers, setAnswers] = useState({ reto: "", habilidad: "", habito: "", apoyo: "", accion: "" });
  const [date, setDate] = useState("");
  const [feedback, setFeedback] = useState("");
  const gap = challenge - skill;
  const status = gap > 0 ? "El reto supera la habilidad" : gap < 0 ? "La habilidad supera el reto" : "Reto y habilidad alineados";
  const atTop = skill === 5 && challenge === 5;
  const tip = atTop ? "Prueba esta habilidad en otro contexto o enséñala a alguien. ¿Qué podrías aprender al hacerlo?" : gap > 0 ? "Divide el reto, entrena la habilidad que falta o busca apoyo. No necesitas renunciar a tu meta." : gap < 0 ? "Aumenta gradualmente el desafío o prueba algo nuevo para seguir aprendiendo." : "Actúa, observa lo que aprendes y consolida tu habilidad antes de aumentar el reto.";
  const color = gap > 0 ? "#B81632" : gap < 0 ? "#80601F" : "#277A48";
  const x = (v: number) => 64 + v * 70;
  const y = (v: number) => 390 - v * 70;
  const nextSkill = gap >= 0 ? Math.min(skill + 1, 5) : skill;
  const nextChallenge = gap > 0 ? nextSkill : Math.min(challenge + 1, 5);
  const showStep = showNext && !atTop;
  const stepText = `Un paso posible: habilidad ${nextSkill}/5 · reto ${nextChallenge}/5.`;
  function selectExample(s: number, r: number) { setSkill(s); setChallenge(r); setFeedback(""); }
  function summary() {
    return ["MI SIGUIENTE ESCALÓN · uHüb", "Habilidad actual: " + skill + "/5", "Reto: " + challenge + "/5", status, tip, ...(showStep ? [stepText] : []),
      ...fields.map(([key, label]) => label + "\n" + (answers[key] || "—")), "Fecha: " + (date || "—")].join("\n\n");
  }
  async function copyPlan() {
    try { await navigator.clipboard.writeText(summary()); setFeedback("Plan copiado."); }
    catch { setFeedback("No fue posible copiar. Puedes descargar tu plan."); }
  }
  function downloadPlan() {
    const url = URL.createObjectURL(new Blob([summary()], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = "mi-siguiente-escalon-uhub.txt"; a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setFeedback("Tu plan está listo para guardar.");
  }
  return (
    <div className="al-shell">
      <p className="al-kicker">TIERRA · HERRAMIENTAS DEL MODELO uHüb</p>
      <h1>Alineador Reto-Habilidad</h1>
      <p className="al-lead">Piensa en un reto concreto. Mueve los dos controles del 1 al 5 para comparar su dificultad con tu habilidad actual.</p>
      <div className="al-panel">
        <div className="al-graph">
          <svg viewBox="0 0 460 452" role="img" aria-label={`Gráfica de reto y habilidad: habilidad ${skill} de 5, reto ${challenge} de 5. ${status}.`}>
            <path d="M64 390 V40 H414 Z" fill="#F8E4E8"/>
            <path d="M64 390 H414 V40 Z" fill="#FFF1D1"/>
            <path d="M64 390 L64 355 L379 40 H414 V75 L99 390 Z" fill="#DCEDE2"/>
            {levels.map(n => <g key={n} fontSize="16" fill="#474855">
              <path d={`M${x(n)} 40 V390 M64 ${y(n)} H414`} stroke="#D7D5DA" strokeOpacity=".75" fill="none"/>
              <text x={x(n)} y="410" textAnchor="middle">{n}</text>
              <text x="52" y={y(n)+4} textAnchor="end">{n}</text>
            </g>)}
            <path d="M64 40 V390 H414" stroke="#474855" strokeWidth="2" fill="none"/>
            <path d="M64 390 L414 40" stroke="#277A48" strokeWidth="3" strokeDasharray="7 5" fill="none"/>
            <path d="M64 390 H134 V320 H204 V250 H274 V180 H344 V110 H414 V40" stroke="#B81632" strokeWidth="2.5" fill="none"/>
            <path d={`M64 ${y(challenge)} H${x(skill)} V390`} stroke={color} strokeDasharray="4 4" fill="none"/>
            {showStep && <g>
              <path d={`M${x(skill)} ${y(challenge)} H${x(nextSkill)} V${y(nextChallenge)}`} stroke="#474855" strokeWidth="3" strokeDasharray="4 4" fill="none"/>
              <circle cx={x(nextSkill)} cy={y(nextChallenge)} r="9" fill="#fff" stroke="#474855" strokeWidth="3"/>
            </g>}
            <circle cx={x(skill)} cy={y(challenge)} r="10" fill={color} stroke="#fff" strokeWidth="2.5"/>
            <g fontWeight="800" fontSize="18" paintOrder="stroke" strokeWidth="5" strokeLinejoin="round">
              <text x="77" y="80" fill="#98152B" stroke="#F8E4E8">Reto mayor</text>
              <text x="401" y="365" textAnchor="end" fill="#785812" stroke="#FFF1D1">Habilidad mayor</text>
            </g>
            <text x="64" y="23" fontSize="17" fontWeight="800" fill="#474855">NIVEL DE RETO ↑</text>
            <text x="414" y="440" fontSize="17" fontWeight="800" fill="#474855" textAnchor="end">NIVEL DE HABILIDAD →</text>
          </svg>
          <div className="al-legend">
            <span>Alineación</span><span>Escalones</span>
            <span>Tu posición</span>{showStep && <span>Paso posible</span>}
          </div>
        </div>
        <div className="al-controls">
          <label htmlFor="al-skill">Habilidad actual <strong>{skill}/5</strong></label>
          <input id="al-skill" type="range" min="1" max="5" step="1" value={skill} onChange={e => { setSkill(Number(e.target.value)); setFeedback(""); }} />
          <p className="al-note">1: necesito mucho apoyo · 5: puedo hacerlo con autonomía.</p>
          <label htmlFor="al-challenge">Dificultad del reto <strong>{challenge}/5</strong></label>
          <input id="al-challenge" type="range" min="1" max="5" step="1" value={challenge} onChange={e => { setChallenge(Number(e.target.value)); setFeedback(""); }} />
          <p className="al-note">1: muy sencillo · 5: muy exigente.</p>
          <div className="al-status" style={{ borderLeftColor: color }} aria-live="polite"><strong style={{color}}>{status}</strong><p>{tip}</p>{showStep && <p className="al-step">{stepText}</p>}</div>
          {!atTop && <label className="al-check"><input type="checkbox" checked={showNext} onChange={e => {setShowNext(e.target.checked); setFeedback("");}} /> Mostrar un siguiente escalón posible</label>}
          <p className="al-note">Prueba otros escenarios:</p>
          <div className="al-examples">
            <button type="button" onClick={() => selectExample(2,5)}>Sobrecarga</button>
            <button type="button" onClick={() => selectExample(3,3)}>Alineación</button>
            <button type="button" onClick={() => selectExample(5,2)}>Poco desafío</button>
          </div>
        </div>
      </div>
      <p className="al-note">Herramienta de reflexión del Modelo uHüb. Escala orientativa, no una evaluación psicológica ni un diagnóstico validado. La gráfica es una representación didáctica del concepto de Rodrigo Campillo.</p>
      <section className="al-plan" aria-labelledby="al-plan-title">
        <p className="al-kicker">DE LA REFLEXIÓN A LA ACCIÓN</p>
        <h2 id="al-plan-title">Mi siguiente escalón</h2>
        <p>Define qué necesitas entrenar, cómo lo harás y cuándo revisarás tu avance.</p>
        {fields.map(([key,label,placeholder]) => <div className="al-field" key={key}>
          <label htmlFor={"al-"+key}>{label}</label>
          <textarea id={"al-"+key} rows={2} value={answers[key]} placeholder={placeholder} onChange={e => {setAnswers(prev => ({...prev,[key]:e.target.value})); setFeedback("");}} />
        </div>)}
        <div className="al-field"><label htmlFor="al-date">Fecha de revisión</label><input id="al-date" type="date" value={date} onChange={e => {setDate(e.target.value); setFeedback("");}} /></div>
        <div className="al-examples"><button type="button" className="al-primary" onClick={copyPlan}>Copiar mi plan</button><button type="button" onClick={downloadPlan}>Descargar mi plan</button></div>
        <p aria-live="polite" className="al-note">{feedback}</p>
        <p className="al-note">No necesitas registrarte. Tus respuestas no se envían a uHüb. Copia o descarga tu plan antes de recargar o cerrar la página para que no se pierda.</p>
      </section>
      <p className="al-end">Emprender no es lo que haces. Es en quién te conviertes.</p>
    </div>
  );
}
