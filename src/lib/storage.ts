import type { BulletinState, SpecKey, Structure, TargetMap, Ue, ValueMap } from "../types";
import { buildStructure, MAQUETTE, specKeyFromLabel } from "../data/structures";

const STATE_KEY = "junia_bulletin_v2";
const VERSION = 2;

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try { return JSON.parse(raw) as T; } catch { return null; }
}
function isMap(x: unknown): x is Record<string, number> {
  return !!x && typeof x === "object";
}

/** Normalise une structure d'import (V1 `type` -> V2 `kind`). */
function normalizeStructure(raw: any, fallbackSpec: SpecKey): Structure {
  if (!raw || !Array.isArray(raw.ues)) return buildStructure(fallbackSpec);
  const ues: Ue[] = raw.ues.map((u: any) => ({
    id: String(u.id),
    name: String(u.name),
    kind: (u.kind ?? (String(u.type).toUpperCase() === "TRONC" ? "TRONC" : "SPEC")) as Ue["kind"],
    ...(Number(u.ects) > 0 ? { ects: Number(u.ects) } : {}),
    modules: (u.modules ?? []).map((m: any) => ({
      id: String(m.id),
      ...(m.code ? { code: String(m.code) } : {}),
      name: String(m.name ?? "Module"),
      teacher: String(m.teacher ?? ""),
      assessments: (m.assessments ?? []).map((a: any) => ({
        id: String(a.id), name: String(a.name ?? "Évaluation"), coeff: Number(a.coeff ?? 0),
      })),
    })),
  }));
  const specialization = String(raw.specialization ?? "");
  return { specKey: specKeyFromLabel(specialization) || fallbackSpec, specialization, maquette: raw.maquette ? String(raw.maquette) : undefined, ues };
}

export function createFreshState(specKey: SpecKey): BulletinState {
  const structure = buildStructure(specKey);
  return {
    version: VERSION, specKey, structure,
    grades: {}, coeffOverrides: {}, targets: {},
    selectedUE: structure.ues[0]?.id ?? null, dirty: false,
  };
}

export function normalizeState(raw: any, fallbackSpec: SpecKey): BulletinState {
  const incoming = raw?.state ?? raw ?? {};
  const structure = normalizeStructure(incoming.structure, fallbackSpec);
  const specKey: SpecKey = incoming.specKey ?? structure.specKey ?? fallbackSpec;
  return {
    version: VERSION, specKey, structure,
    grades: isMap(incoming.grades) ? (incoming.grades as ValueMap) : {},
    coeffOverrides: isMap(incoming.coeffOverrides) ? (incoming.coeffOverrides as ValueMap) : {},
    targets: isMap(incoming.targets) ? (incoming.targets as TargetMap) : {},
    selectedUE: incoming.selectedUE ?? structure.ues[0]?.id ?? null,
    dirty: Boolean(incoming.dirty),
  };
}

/** Bulletin d'une autre maquette : il garde ses propres UE et reste utilisable. */
export function isOutdated(state: BulletinState): boolean {
  return state.structure.maquette !== MAQUETTE;
}

export function loadState(): BulletinState | null {
  const raw = safeParse<any>(localStorage.getItem(STATE_KEY));
  if (!raw) return null;
  return normalizeState(raw, specKeyFromLabel(raw?.structure?.specialization));
}
export function saveState(state: BulletinState): void {
  try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); }
  catch (e) { console.warn("Sauvegarde impossible (localStorage plein ?)", e); }
}
export function clearState(): void { localStorage.removeItem(STATE_KEY); }

export function exportJSON(state: BulletinState): void {
  const now = new Date();
  const stamp = now.toISOString().slice(0, 16).replace(/[T:]/g, "-");
  const payload = {
    meta: { app: "junia-bulletin", version: VERSION, exportedAt: now.toISOString(), specialization: state.structure.specialization },
    state,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `Bulletin_JUNIA_${stamp}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

export async function importJSON(file: File): Promise<BulletinState> {
  const text = await file.text();
  const parsed = safeParse<any>(text);
  const structure = parsed?.state?.structure ?? parsed?.structure;
  // Sans ce contrôle, un JSON quelconque donnerait un bulletin vide à la place des notes.
  if (!Array.isArray(structure?.ues)) throw new Error("ce fichier n'est pas une sauvegarde de bulletin.");
  const specLabel = parsed?.meta?.specialization ?? parsed?.state?.structure?.specialization ?? parsed?.structure?.specialization;
  return normalizeState(parsed, specKeyFromLabel(specLabel));
}
