import type { BulletinState, Module, Ue } from "../types";

/** Minuscules sans accents : « ingenierie » trouve « Ingénierie ». */
function fold(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, " ").toLowerCase();
}

/** Matières dont le nom, le code, l'intervenant ou l'UE contiennent tous les mots cherchés. */
export function searchModules(state: BulletinState, query: string): { ue: Ue; mod: Module }[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const hits = state.structure.ues.flatMap((ue) => ue.modules.map((mod) => ({ ue, mod, name: fold(mod.name) })))
    .filter(({ ue, mod, name }) => {
      const text = `${name} ${fold(`${mod.code ?? ""} ${mod.teacher} ${ue.name}`)}`;
      return words.every((w) => text.includes(w));
    });
  // Les matières dont le nom correspond passent avant celles trouvées par leur UE ou leur prof.
  const byName = (h: { name: string }) => (words.every((w) => h.name.includes(w)) ? 0 : 1);
  return hits.sort((a, b) => byName(a) - byName(b)).map(({ ue, mod }) => ({ ue, mod }));
}
