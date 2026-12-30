import { useEffect, useState } from "react";
import type { SpecKey } from "./types";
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

export function App() {
  const { setSpec } = useTheme();
  const [initial] = useState(() => imported ?? loadState());
  const [phase, setPhase] = useState<"landing" | "app">(initial ? "app" : "landing");
  const [showTour, setShowTour] = useState(() => !!initial && localStorage.getItem(TOUR_KEY) === "1");
  const [takeoff, setTakeoff] = useState(false);
  const api = useBulletin(initial ?? createFreshState("meca"));

  useEffect(() => { if (imported) api.replace({ ...imported }); /* eslint-disable-next-line */ }, []);
  useEffect(() => { setSpec(api.state.specKey); }, [api.state.specKey, setSpec]);

  const finishTour = () => { localStorage.removeItem(TOUR_KEY); setShowTour(false); };

  const enter = (spec: SpecKey) => { api.reset(spec); localStorage.setItem(TOUR_KEY, "1"); setPhase("app"); };
  const handleCreate = (spec: SpecKey) => {
    if (spec === "aero" && !reducedMotion()) { setTakeoff(true); return; }
    enter(spec); setShowTour(true);
  };
  const handleReset = () => { clearState(); localStorage.removeItem(TOUR_KEY); setPhase("landing"); };
  const handleImport = async (file: File) => {
    try { const next = await importJSON(file); api.replace(next); setPhase("app"); }
    catch (e) { alert(`Import impossible : ${(e as Error).message}`); }
  };

  return (
    <>
      <div className="bg-ambient" aria-hidden><i /><i /><i /></div>
      <div className="bg-noise" aria-hidden />
      {phase === "app"
        ? <Dashboard api={api} onImport={handleImport} onReset={handleReset} onReplayTour={() => setShowTour(true)} />
        : <Landing onCreate={handleCreate} onImport={handleImport} />}
      {takeoff && <Takeoff onCovered={() => enter("aero")} onDone={() => { setTakeoff(false); setShowTour(true); }} />}
      {showTour && <Guide specKey={api.state.specKey} onClose={finishTour} />}
    </>
  );
}
