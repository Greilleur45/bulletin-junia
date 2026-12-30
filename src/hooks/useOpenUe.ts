import { useCallback, useEffect, useState } from "react";

const current = (): string | null => (history.state?.ue as string | undefined) ?? null;

/**
 * UE ouverte, portée par l'historique du navigateur : le bouton Retour du
 * téléphone ramène à la liste au lieu de quitter l'app.
 */
export function useOpenUe() {
  const [ueId, setUeId] = useState<string | null>(current);

  useEffect(() => {
    const onPop = () => setUeId(current());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [ueId]);

  const open = useCallback((id: string) => {
    // D'une UE à l'autre on remplace l'entrée : Retour mène toujours à la liste.
    if (current()) history.replaceState({ ue: id }, ""); else history.pushState({ ue: id }, "");
    setUeId(id);
  }, []);
  const close = useCallback(() => { if (current()) history.back(); else setUeId(null); }, []);

  return { ueId, open, close };
}
