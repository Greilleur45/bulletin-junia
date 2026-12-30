import { useCallback, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { reducedMotion } from "../components/intro/motion";

interface Place { ue: string | null; mod: string | null }
const current = (): Place => ({ ue: history.state?.ue ?? null, mod: history.state?.mod ?? null });

/** Id HTML de la carte d'une matière, cible du défilement depuis la recherche. */
export const moduleDomId = (modId: string) => `mod-${modId}`;

/** Nom commun à la ligne d'une UE et à son en-tête : le navigateur fond l'une dans l'autre. */
export const ueTransition = (ueId: string) => ({ viewTransitionName: `ue-${CSS.escape(ueId)}` }) as React.CSSProperties;

type Transition = { ready: Promise<void>; finished: Promise<void> };
/** Change d'écran en fondu enchaîné quand le navigateur sait le faire, sinon directement. */
function transition(update: () => void) {
  const doc = document as unknown as { startViewTransition?: (cb: () => void) => Transition };
  if (!doc.startViewTransition || reducedMotion()) { update(); return; }
  const t = doc.startViewTransition(() => flushSync(update));
  t.ready.catch(() => {}); t.finished.catch(() => {});
}

/**
 * UE ouverte, portée par l'historique du navigateur : le bouton Retour du
 * téléphone ramène à la liste au lieu de quitter l'app.
 */
export function useOpenUe() {
  const [place, setPlace] = useState<Place>(current);

  useEffect(() => {
    const onPop = () => transition(() => setPlace(current()));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  useEffect(() => {
    const target = place.mod && document.getElementById(moduleDomId(place.mod));
    if (target) target.scrollIntoView({ block: "center" }); else window.scrollTo(0, 0);
  }, [place]);

  const open = useCallback((ue: string, mod: string | null = null) => {
    // D'une UE à l'autre on remplace l'entrée : Retour mène toujours à la liste.
    if (current().ue) history.replaceState({ ue, mod }, ""); else history.pushState({ ue, mod }, "");
    transition(() => setPlace({ ue, mod }));
  }, []);
  const close = useCallback(() => { if (current().ue) history.back(); else setPlace({ ue: null, mod: null }); }, []);

  return { ueId: place.ue, modId: place.mod, open, close };
}
