import type { StageKey } from "@/lib/journey-context";

// Las etapas se pueden retomar en cualquier orden; no son niveles de acceso.
export const competencias = {
  fuego: "Autoconocimiento y propósito",
  tierra: "Habilidades y resiliencia",
  agua: "Organización, planificación y hábitos",
  aire: "Liderazgo y colaboración",
} as const satisfies Record<StageKey, string>;
