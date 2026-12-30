import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { reducedMotion } from "./motion";
import { RobotArt } from "./RobotArt";

const STEPS = [
  { title: "Saisis tes notes", text: "Cherche une matière ou un prof, ou ouvre une UE, puis entre tes notes. Tout reste enregistré sur cet appareil." },
  { title: "Vois ce qu'il te faut", text: "Vert, tu es au-dessus de 10. Rouge, tu es en dessous. Le minimum à avoir s'affiche sur chaque épreuve sans note." },
  { title: "Le reste est dans le menu ⋯", text: "Transfert vers ton téléphone, sauvegarde, impression en PDF, et correction d'un coefficient s'il a changé." },
];

/** Tutoriel. Avec le robot : il arrive en jetpack, présente les étapes et repart. */
export function Guide({ robot, onClose }: { robot: boolean; onClose: () => void }) {
  const animated = robot && !reducedMotion();
  const [phase, setPhase] = useState<"in" | "talk" | "out">(animated ? "in" : "talk");
  const [i, setI] = useState(0);
  const main = useRef<HTMLButtonElement>(null);
  const close = useRef(onClose); close.current = onClose;
  const last = i === STEPS.length - 1;

  useEffect(() => {
    if (phase === "talk") { main.current?.focus({ preventScroll: true }); return; }
    const t = setTimeout(() => (phase === "in" ? setPhase("talk") : close.current()), phase === "in" ? 1250 : 800);
    return () => clearTimeout(t);
  }, [phase]);
  const leave = () => (animated ? setPhase("out") : onClose());

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") leave(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className={`guide is-${phase}`}>
      {robot && (
        <div className="guide__robot">
          <div className="guide__hover">
            <RobotArt />
            {[0, 1, 2, 3, 4, 5].map((k) => <span key={k} className="guide__smoke" style={{ left: k % 2 ? "74%" : "26%", animationDelay: `${k * -0.2}s` }} />)}
          </div>
        </div>
      )}
      {/* Toujours présente, pour que le robot ne se décale pas quand elle s'affiche. */}
      <div className={`guide__bubble${robot ? " has-robot" : ""}`} role="dialog" aria-modal="true" aria-labelledby="guide-title">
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
