import { useCallback, useEffect, useState } from "react";

interface Place { ue: string | null; mod: string | null }
const current = (): Place => ({ ue: history.state?.ue ?? null, mod: history.state?.mod ?? null });

/** Id HTML de la carte d'une matière, cible du défilement depuis la recherche. */
export const moduleDomId = (modId: string) => `mod-${modId}`;

/**
 * UE ouverte, portée par l'historique du navigateur : le bouton Retour du
 * téléphone ramène à la liste au lieu de quitter l'app.
 */
export function useOpenUe() {
  const [place, setPlace] = useState<Place>(current);

  useEffect(() => {
    const onPop = () => setPlace(current());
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
    setPlace({ ue, mod });
  }, []);
  const close = useCallback(() => { if (current().ue) history.back(); else setPlace({ ue: null, mod: null }); }, []);

  return { ueId: place.ue, modId: place.mod, open, close };
}
