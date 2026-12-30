import type { Assessment, BulletinState, Module, Ue, UeStatus, Verdict } from "../types";

export const SCALE = 20;
export const PASS_MARK = 10;
export const MIN_GRADE = 0.5; // 0 = éliminatoire, plancher de saisie à 0,5

export function round2(x: number): number {
  return Math.round(x * 100) / 100;
}
/** Arrondi au centième supérieur : un minimum arrondi vers le bas ne suffirait pas. */
export function ceil2(x: number): number {
  return Math.ceil(x * 100 - 1e-6) / 100;
}
export function clamp(x: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, x));
}

/** Convertit une saisie texte ("12,5") en nombre, sinon null. */
export function parseGrade(v: string): number | null {
  if (v === "" || v == null) return null;
  const n = Number(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

/** Coeff effectif : override > 0 prioritaire, sinon coeff maquette. */
export function coeffOf(state: BulletinState, a: Assessment): number {
  const ov = state.coeffOverrides[a.id];
  if (typeof ov === "number" && Number.isFinite(ov) && ov > 0) return ov;
  return Number(a.coeff);
}

interface Weighted {
  doneW: number;
  doneSum: number;
  totalW: number;
}

function weighUe(state: BulletinState, ue: Ue): Weighted {
  let doneW = 0, doneSum = 0, totalW = 0;
  for (const m of ue.modules) {
    for (const a of m.assessments) {
      const w = coeffOf(state, a);
      if (!(w > 0)) continue; // coeff 0 (DOM, conférences…) hors moyenne
      totalW += w;
      const g = state.grades[a.id];
      if (typeof g === "number") { doneW += w; doneSum += g * w; }
    }
  }
  return { doneW, doneSum, totalW };
}

export function ueAverage(state: BulletinState, ue: Ue): number | null {
  const { doneW, doneSum } = weighUe(state, ue);
  return doneW > 0 ? doneSum / doneW : null;
}

export function moduleAverage(state: BulletinState, mod: Module): number | null {
  let doneW = 0, sum = 0;
  for (const a of mod.assessments) {
    const w = coeffOf(state, a);
    if (!(w > 0)) continue;
    const g = state.grades[a.id];
    if (typeof g === "number") { doneW += w; sum += g * w; }
  }
  return doneW > 0 ? sum / doneW : null;
}

/** Moyenne générale : moyennes d'UE pondérées par leurs ECTS. */
export function globalAverage(state: BulletinState): number | null {
  let weight = 0, sum = 0;
  for (const ue of state.structure.ues) {
    const avg = ueAverage(state, ue);
    if (avg == null) continue;
    const w = ue.ects ?? 1;
    weight += w; sum += avg * w;
  }
  return weight > 0 ? sum / weight : null;
}

export function ectsSummary(state: BulletinState): { earned: number; total: number } {
  let earned = 0, total = 0;
  for (const ue of state.structure.ues) {
    const e = ue.ects ?? 0;
    total += e;
    if (isPassed(ueStatus(state, ue).verdict)) earned += e;
  }
  return { earned, total };
}

export function isPassed(v: Verdict): boolean {
  return v === "validated" || v === "secured";
}

/** "DOM 1 : Robotique II" -> code "DOM 1", titre "Robotique II". */
export function splitUeName(ue: Ue): { code: string; title: string } {
  const i = ue.name.indexOf(":");
  return i < 0 ? { code: "", title: ue.name } : { code: ue.name.slice(0, i).trim(), title: ue.name.slice(i + 1).trim() };
}

export function ueGoal(state: BulletinState, ue: Ue): number {
  const g = state.targets[ue.id];
  return typeof g === "number" && g >= PASS_MARK ? g : PASS_MARK;
}

/** Statut complet d'une UE + prédiction (note mini pour atteindre l'objectif). */
export function ueStatus(state: BulletinState, ue: Ue): UeStatus {
  const { doneW, doneSum, totalW } = weighUe(state, ue);
  const remainingW = totalW - doneW;
  const goal = ueGoal(state, ue);

  let totalAssessments = 0, filled = 0;
  for (const m of ue.modules) {
    for (const a of m.assessments) {
      if (!(coeffOf(state, a) > 0)) continue;
      totalAssessments += 1;
      if (typeof state.grades[a.id] === "number") filled += 1;
    }
  }

  const avg = ueAverage(state, ue);
  const base: Omit<UeStatus, "verdict" | "minNeeded" | "goalOutOfReach" | "bestCase" | "worstCase"> = {
    avg, doneW, totalW, remainingW, coeffSum: totalW, filled, totalAssessments, goal,
  };

  if (totalW <= 0) {
    return { ...base, minNeeded: null, goalOutOfReach: false, bestCase: null, worstCase: null, verdict: "empty" };
  }
  if (doneW <= 0) {
    return { ...base, minNeeded: round2(goal), goalOutOfReach: false, bestCase: null, worstCase: null, verdict: "empty" };
  }

  if (remainingW <= 0) {
    const finalAvg = doneSum / totalW;
    return {
      ...base, minNeeded: null, goalOutOfReach: finalAvg < goal, bestCase: round2(finalAvg), worstCase: round2(finalAvg),
      verdict: finalAvg >= PASS_MARK ? "validated" : "failed",
    };
  }

  const bestCase = (doneSum + SCALE * remainingW) / totalW;
  const worstCase = (doneSum + MIN_GRADE * remainingW) / totalW;
  const minForGoal = (goal * totalW - doneSum) / remainingW;

  let verdict: Verdict;
  if (worstCase >= PASS_MARK) verdict = "secured";
  else if (bestCase < PASS_MARK) verdict = "impossible";
  else verdict = "inProgress";

  return {
    ...base,
    minNeeded: ceil2(clamp(minForGoal, MIN_GRADE, SCALE)),
    goalOutOfReach: minForGoal > SCALE,
    bestCase: round2(bestCase),
    worstCase: round2(worstCase),
    verdict,
  };
}

export type UeGroup = "retake" | "watch" | "ongoing" | "passed" | "empty";

/**
 * Groupe d'affichage. "À surveiller" = moyenne actuelle sous 10, ce qui équivaut
 * à devoir faire plus de 10 sur le restant pour valider.
 */
export function ueGroup(st: UeStatus): UeGroup {
  if (st.verdict === "empty") return "empty";
  if (isPassed(st.verdict)) return "passed";
  if (st.verdict === "failed" || st.verdict === "impossible") return "retake";
  return (st.avg ?? 0) < PASS_MARK ? "watch" : "ongoing";
}

/** Intégrité maquette : somme des coeffs censée valoir 100 (hors UE à coeff nul). */
export function coeffWarning(coeffSum: number): boolean {
  return coeffSum > 0 && Math.abs(coeffSum - 100) > 1;
}

/** Classe de couleur d'une note : de quel côté de 10 elle tombe. */
export function side(grade: number | null | undefined): string {
  return typeof grade !== "number" ? "" : grade >= PASS_MARK ? "is-ok" : "is-bad";
}

/** Rattrapages proposés d'office : les épreuves notées sous 10. */
export function defaultRetakes(state: BulletinState, ue: Ue): string[] {
  return ue.modules.flatMap((m) => m.assessments)
    .filter((a) => coeffOf(state, a) > 0 && typeof state.grades[a.id] === "number" && state.grades[a.id] < PASS_MARK)
    .map((a) => a.id);
}

/**
 * Note minimum aux épreuves repassées pour valider l'UE (10). La note de rattrapage
 * remplace l'ancienne : l'épreuve redevient à passer. Celles sans note comptent aussi.
 */
export function retakePlan(state: BulletinState, ue: Ue, ids: string[]): { count: number; min: number | null; outOfReach: boolean; best: number | null } {
  const grades = { ...state.grades }, targets = { ...state.targets };
  ids.forEach((id) => delete grades[id]);
  delete targets[ue.id];
  const st = ueStatus({ ...state, grades, targets }, ue);
  return { count: st.totalAssessments - st.filled, min: st.minNeeded, outOfReach: st.goalOutOfReach, best: st.bestCase };
}
