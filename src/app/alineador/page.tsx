import type { Metadata } from "next";
import { SiteHeader, SiteFooter } from "../components";
import { Alineador } from "./Alineador";
import "./alineador.css";

export const metadata: Metadata = {
  title: "Alineador Reto-Habilidad",
  description: "Herramienta gratuita de uHub para identificar la relación entre un reto y tus habilidades y definir tu siguiente paso.",
  alternates: { canonical: "/alineador" },
};

export default function AlineadorPage() {
  return <><SiteHeader /><main id="contenido" className="al-page"><Alineador /></main><SiteFooter /></>;
}
