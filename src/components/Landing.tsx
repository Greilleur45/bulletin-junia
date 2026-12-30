import { useEffect, useRef, useState } from "react";
import { FolderOpen, Undo2 } from "lucide-react";
import type { SpecKey } from "../types";
import { JuniaWordmark } from "../icons/BrandIcons";
import { MAQUETTE_LABEL, SPEC_LABELS } from "../data/structures";
import { accentVars } from "../lib/colors";
import { PlaneArt } from "./intro/PlaneArt";
import { RobotArt } from "./intro/RobotArt";
import { reducedMotion } from "./intro/motion";

/** Premier écran : on choisit son bulletin en cliquant sur le robot ou l'avion. */
export function Landing({ onCreate, onImport, onUndo }: { onCreate: (spec: SpecKey) => void; onImport: (file: File) => void; onUndo: (() => void) | null }) {
  const [picked, setPicked] = useState<SpecKey | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const create = useRef(onCreate); create.current = onCreate;

  // Le robot quitte sa carte avant d'arriver dans l'interface ; l'avion a sa propre scène.
  useEffect(() => {
    if (!picked) return;
    const t = setTimeout(() => create.current(picked), picked === "meca" && !reducedMotion() ? 750 : 0);
    return () => clearTimeout(t);
  }, [picked]);

  return (
    <main className={`landing${picked ? ` is-leaving picked-${picked}` : ""}`}>
      <header>
        <JuniaWordmark />
        <h1>Choisis ton bulletin</h1>
        <p className="muted">Suivi de notes et validation des UE, {MAQUETTE_LABEL}</p>
      </header>
      <div className="landing__choices">
        {(["meca", "aero"] as SpecKey[]).map((s) => (
          <button key={s} className={`choice choice--${s}`} style={accentVars("SPEC", s)} disabled={!!picked} onClick={() => setPicked(s)}>
            <span className="choice__stage">{s === "meca" ? <RobotArt /> : <PlaneArt />}</span>
            <span className="choice__name">{SPEC_LABELS[s]}</span>
          </button>
        ))}
      </div>
      <footer>
        {onUndo && <button className="btn btn--primary" disabled={!!picked} onClick={onUndo}><Undo2 size={17} /> Annuler et retrouver mes notes</button>}
        <button className="btn" disabled={!!picked} onClick={() => fileRef.current?.click()}><FolderOpen size={17} /> Importer une sauvegarde</button>
        <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) onImport(f); e.target.value = ""; }} />
        <p className="muted">Tes notes restent sur cet appareil.</p>
      </footer>
    </main>
  );
}
