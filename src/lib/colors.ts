import type { SpecKey, UeKind } from "../types";

export interface Accent {
  main: string; // aplats / barres / jauge
  deep: string; // texte lisible
  soft: string; // fonds teintés
}

/**
 * Accent d'une UE selon sa catégorie :
 * - tronc commun -> violet (couleur de coque)
 * - spé méca -> or/ambre
 * - spé aéro -> bleu
 */
export function accentFor(kind: UeKind, specKey: SpecKey): Accent {
  if (kind === "TRONC") {
    return { main: "var(--violet-2)", deep: "var(--violet-deep, var(--accent-deep))", soft: "var(--violet-soft)" };
  }
  if (specKey === "aero") {
    return { main: "var(--blue)", deep: "var(--blue-deep)", soft: "var(--blue-soft)" };
  }
  return { main: "var(--gold)", deep: "var(--gold-deep)", soft: "var(--gold-soft)" };
}

/** Variables CSS à poser en style inline pour teinter un sous-arbre. */
export function accentVars(kind: UeKind, specKey: SpecKey): React.CSSProperties {
  const a = accentFor(kind, specKey);
  return { ["--accent" as string]: a.main, ["--accent-deep" as string]: a.deep, ["--accent-soft" as string]: a.soft };
}
