import { useEffect, useState } from "react";
import type { BulletinState, SpecKey } from "./types";
import { useTheme } from "./theme/ThemeProvider";
import { useBulletin } from "./hooks/useBulletin";
import { clearState, createFreshState, importJSON, loadState } from "./lib/storage";
import { consumeImportHash } from "./lib/share";
import { Landing } from "./components/Landing";
import { Dashboard } from "./components/Dashboard";
import { Guide } from "./components/intro/Guide";
import { Takeoff } from "./components/intro/Takeoff";
import { reducedMotion } from "./components/intro/motion";

/** Posé à la création d'un bulletin, retiré à la fin du tutoriel : interrompu, il reprend au chargement suivant. */
const TOUR_KEY = "junia_tour_pending";
const imported = consumeImportHash();
/** Bulletin déjà présent quand on ouvre un lien de transfert. */
const replaced = imported ? loadState() : null;
const hasGrades = (s: BulletinState | null) => !!s && Object.keys(s.grades).length > 0;

export function App() {
  const { setSpec } = useTheme();
  const [initial] = useState(() => imported ?? loadState());
  const [phase, setPhase] = useState<"landing" | "app">(initial ? "app" : "landing");
  const [showTour, setShowTour] = useState(() => !!initial && localStorage.getItem(TOUR_KEY) === "1");
  const [takeoff, setTakeoff] = useState(false);
  /** Dernier bulletin remplacé ou effacé, gardé en mémoire pour revenir en arrière. */
  const [previous, setPrevious] = useState(() => (hasGrades(replaced) ? replaced : null));
  const api = useBulletin(initial ?? createFreshState("meca"));

  useEffect(() => { if (imported) api.replace({ ...imported }); /* eslint-disable-next-line */ }, []);
  useEffect(() => { setSpec(api.state.specKey); }, [api.state.specKey, setSpec]);

  const finishTour = () => { localStorage.removeItem(TOUR_KEY); setShowTour(false); };

  const enter = (spec: SpecKey) => { setPrevious(null); api.reset(spec); localStorage.setItem(TOUR_KEY, "1"); setPhase("app"); };
  const handleCreate = (spec: SpecKey) => {
    if (spec === "aero" && !reducedMotion()) { setTakeoff(true); return; }
    enter(spec); setShowTour(true);
  };
  const handleReset = () => { setPrevious(hasGrades(api.state) ? api.state : null); clearState(); localStorage.removeItem(TOUR_KEY); setPhase("landing"); };
  const handleImport = async (file: File) => {
    try { const next = await importJSON(file); setPrevious(phase === "app" && hasGrades(api.state) ? api.state : null); api.replace(next); setPhase("app"); }
    catch (e) { alert(`Import impossible : ${(e as Error).message}`); }
  };

  // replace() recrée l'objet : sans changement d'identité, le bulletin ne serait pas réenregistré.
  const undo = () => { if (previous) { api.replace({ ...previous }); setPrevious(null); setPhase("app"); } };

  return (
    <>
      <div className="bg-ambient" aria-hidden><i /><i /><i /></div>
      <div className="bg-noise" aria-hidden />
      {phase === "app"
        ? <Dashboard api={api} onImport={handleImport} onReset={handleReset} onReplayTour={() => setShowTour(true)} />
        : <Landing onCreate={handleCreate} onImport={handleImport} onUndo={previous ? undo : null} />}
      {phase === "app" && previous && (
        <div className="toast" role="status">
          <span>Ce bulletin a remplacé le tien.</span>
          <button className="btn btn--mini" onClick={undo}>Reprendre le mien</button>
          <button className="btn btn--ghost btn--mini" onClick={() => setPrevious(null)}>OK</button>
        </div>
      )}
      {takeoff && <Takeoff onCovered={() => enter("aero")} onDone={() => { setTakeoff(false); setShowTour(true); }} />}
      {showTour && <Guide specKey={api.state.specKey} onClose={finishTour} />}
    </>
  );
}
