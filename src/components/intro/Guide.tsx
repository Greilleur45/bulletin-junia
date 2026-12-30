import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { reducedMotion } from "./motion";
import type { SpecKey } from "../../types";
import { PlaneArt } from "./PlaneArt";
import { RobotArt } from "./RobotArt";

const STEPS = [
  { title: "Saisis tes notes", text: "Cherche une matière ou un prof, ou ouvre une UE, puis entre tes notes. Tout reste enregistré sur cet appareil." },
  { title: "Vois ce qu'il te faut", text: "Vert, tu es au-dessus de 10. Rouge, tu es en dessous. Le minimum à avoir s'affiche sur chaque épreuve sans note." },
  { title: "Garde ton bulletin avec toi", text: "En haut, tu peux le transférer vers ton téléphone, le sauvegarder ou l'imprimer. Le menu ⋯ sert aussi à corriger un coefficient." },
];

/** Durées d'arrivée et de départ, accordées à intro.css. */
const TIMES = { meca: { in: 1250, out: 800 }, aero: { in: 1750, out: 1100 } };

/** Tutoriel : le robot arrive en jetpack, ou l'avion se pose sous la bulle, puis repart à la fin. */
export function Guide({ specKey, onClose }: { specKey: SpecKey; onClose: () => void }) {
  const animated = !reducedMotion();
  const [phase, setPhase] = useState<"in" | "talk" | "out">(animated ? "in" : "talk");
  const [i, setI] = useState(0);
  const main = useRef<HTMLButtonElement>(null);
  const close = useRef(onClose); close.current = onClose;
  const last = i === STEPS.length - 1;

  useEffect(() => {
    if (phase === "talk") { main.current?.focus({ preventScroll: true }); return; }
    const t = setTimeout(() => (phase === "in" ? setPhase("talk") : close.current()), TIMES[specKey][phase]);
    return () => clearTimeout(t);
  }, [phase, specKey]);
  const leave = () => (animated ? setPhase("out") : onClose());

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") leave(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className={`guide guide--${specKey} is-${phase}`}>
      {specKey === "meca" ? (
        <div className="guide__robot">
          <div className="guide__hover">
            <RobotArt key={i} />
            {[0, 1, 2, 3, 4, 5].map((k) => <span key={k} className="guide__smoke" style={{ left: k % 2 ? "74%" : "26%", animationDelay: `${k * -0.2}s` }} />)}
          </div>
        </div>
      ) : (
        <div className="guide__runway">
          <div className="guide__plane"><PlaneArt /></div>
          {[0, 1, 2, 3].map((k) => <span key={k} className="guide__touch" style={{ left: `${20 + k * 5}%`, animationDelay: `${0.95 + k * 0.06}s` }} />)}
        </div>
      )}
      {/* Toujours présente, pour que le robot ne se décale pas quand elle s'affiche. */}
      <div className="guide__bubble" role="dialog" aria-modal="true" aria-labelledby="guide-title">
        <div key={i} className="guide__step" aria-live="polite">
          <h2 id="guide-title">{STEPS[i].title}</h2>
          <p>{STEPS[i].text}</p>
        </div>
        <div className="guide__nav">
          {i > 0
            ? <button className="btn btn--ghost btn--mini" onClick={() => setI(i - 1)}><ArrowLeft size={15} /> Retour</button>
            : <button className="btn btn--ghost btn--mini" onClick={leave}>Passer</button>}
          <span className="muted mono">{i + 1}/{STEPS.length}</span>
          <button ref={main} className="btn btn--primary" onClick={() => (last ? leave() : setI(i + 1))}>{last ? "C'est parti" : "Suivant"}</button>
        </div>
      </div>
    </div>
  );
}
