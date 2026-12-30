import { useState } from "react";
import { ArrowRight, ArrowLeft, Check, ClipboardEdit, Target, QrCode } from "lucide-react";
import type { SpecKey } from "../types";
import { accentVars } from "../lib/colors";

const STEPS = [
  { Icon: ClipboardEdit, title: "Saisis tes notes", text: "Cherche une matière ou ouvre son UE, puis entre tes notes. Tout est enregistré automatiquement sur cet appareil." },
  { Icon: Target, title: "Vois où tu en es", text: "Les UE à rattraper ou à surveiller sont en haut, avec la note à viser pour valider. Dans une UE, suppose une note et le minimum à avoir sur les autres se recalcule." },
  { Icon: QrCode, title: "Le reste est dans le menu ⋯", text: "Transfert vers ton téléphone, sauvegarde, impression en PDF, et modification de la maquette si un coefficient a changé." },
];

export function WelcomeTour({ specKey, onClose }: { specKey: SpecKey; onClose: () => void }) {
  const [i, setI] = useState(0);
  const step = STEPS[i];
  const last = i === STEPS.length - 1;

  return (
    <div className="modal-backdrop">
      <div className="glass modal tour" style={accentVars("SPEC", specKey)}>
        <div className="tour__art"><step.Icon size={56} strokeWidth={1.5} /></div>
        <div className="tour__title">{step.title}</div>
        <div className="tour__text">{step.text}</div>
        <div className="tour__dots">
          {STEPS.map((_, k) => <span key={k} className={`tour__dot${k === i ? " active" : ""}`} />)}
        </div>
        <div className="tour__nav">
          {i > 0 ? <button className="btn btn--ghost" onClick={() => setI(i - 1)}><ArrowLeft size={16} /> Retour</button> : <button className="btn btn--ghost" onClick={onClose}>Passer</button>}
          {last
            ? <button className="btn btn--primary" onClick={onClose}><Check size={16} /> C'est parti</button>
            : <button className="btn btn--primary" onClick={() => setI(i + 1)}>Suivant <ArrowRight size={16} /></button>}
        </div>
      </div>
    </div>
  );
}
