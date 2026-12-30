import { round2 } from "./calc";

/** Affiche une note "/20" à la française (virgule), ou — si absente. */
export function fmtGrade(v: number | null | undefined): string {
  if (typeof v !== "number" || !Number.isFinite(v)) return "—";
  return round2(v).toFixed(2).replace(".", ",");
}

/** Affiche un coeff sans décimale superflue (12,50 -> 12,5 ; 25,00 -> 25). */
export function fmtCoeff(v: number): string {
  const r = round2(v);
  return (Number.isInteger(r) ? String(r) : r.toFixed(2).replace(/0$/, "")).replace(".", ",");
}
