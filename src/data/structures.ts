import type { SpecKey, Structure } from "../types";
import { TRONC_COMMUN } from "./common";
import { MECA_SPEC_UES } from "./meca";
import { AERO_SPEC_UES } from "./aero";

/** Identifie la maquette. Un bulletin d'une autre année garde ses UE et ses notes. */
export const MAQUETTE = "HEI5-FISA-2026-2027";
export const MAQUETTE_YEAR = "2026-2027";
export const MAQUETTE_LABEL = `HEI5 FISA · ${MAQUETTE_YEAR}`;

/** Année d'un bulletin, lue dans l'identifiant de sa maquette. */
export function maquetteYear(maquette?: string): string {
  return maquette?.match(/\d{4}-\d{4}/)?.[0] ?? "ancienne maquette";
}

export const SPEC_LABELS: Record<SpecKey, string> = {
  meca: "Mécatronique-Robotique",
  aero: "Aéronautique",
};

export function deepClone<T>(obj: T): T {
  return typeof structuredClone === "function" ? structuredClone(obj) : JSON.parse(JSON.stringify(obj));
}

export function buildStructure(specKey: SpecKey): Structure {
  const specUes = specKey === "aero" ? AERO_SPEC_UES : MECA_SPEC_UES;
  return deepClone({
    specKey,
    specialization: SPEC_LABELS[specKey],
    maquette: MAQUETTE,
    ues: [...specUes, ...TRONC_COMMUN],
  });
}

export function specKeyFromLabel(label?: string | null): SpecKey {
  const s = (label || "").toLowerCase();
  return s.includes("aéro") || s.includes("aero") ? "aero" : "meca";
}
