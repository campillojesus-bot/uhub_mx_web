import styles from "./practica.module.css";

type PracticaProps = {
  id: string;
  titulo: string;
  contexto: string;
  pasos: readonly (readonly [titulo: string, descripcion: string])[];
};

export function Practica({ id, titulo, contexto, pasos }: PracticaProps) {
  return (
    <section id={id} className={styles.practica} aria-labelledby={id + "-titulo"}>
      <div>
        <p className={styles.etiqueta}>Ejemplo en la práctica</p>
        <h3 id={id + "-titulo"}>{titulo}</h3>
        <p>{contexto}</p>
      </div>
      <div className={styles.pasos}>
        {pasos.map(([nombre, descripcion], i) => (
          <details key={nombre} open={i === 0}>
            <summary>
              <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              {nombre}
              <span className={styles.signo} aria-hidden="true" />
            </summary>
            <p>{descripcion}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
