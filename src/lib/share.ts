import LZString from "lz-string";
import type { BulletinState } from "../types";
import { normalizeState } from "./storage";
import { buildStructure, MAQUETTE } from "../data/structures";

const HASH_KEY = "import";
// Capacité QR en correction L (plus permissive), rendu grand : marge large.
export const QR_SAFE_LIMIT = 2800;

/** v3 = maquette HEI5 : les liens v2 indexaient l'ancienne maquette. */
const PAYLOAD_VERSION = 3;

/** Ids des épreuves dans l'ordre canonique de la maquette (pour l'indexation). */
function canonicalIds(specKey: BulletinState["specKey"]): string[] {
  const ids: string[] = [];
  for (const ue of buildStructure(specKey).ues)
    for (const m of ue.modules) for (const a of m.assessments) ids.push(a.id);
  return ids;
}

interface Payload {
  v: number;
  s: BulletinState["specKey"];
  t: BulletinState["targets"];
  sel: string | null;
  gi?: Record<string, number>; // notes indexées (maquette intacte)
  ci?: Record<string, number>; // coeffs indexés
  g?: Record<string, number>; // notes par id (cas personnalisé / résiduel)
  c?: Record<string, number>;
  full?: BulletinState["structure"]; // structure complète si personnalisée
}

function indexMap(src: Record<string, number>, ids: string[]): { idx: Record<string, number>; rest: Record<string, number> } {
  const pos = new Map(ids.map((id, i) => [id, i]));
  const idx: Record<string, number> = {}, rest: Record<string, number> = {};
  for (const [id, v] of Object.entries(src)) {
    const i = pos.get(id);
    if (i === undefined) rest[id] = v; else idx[i] = v;
  }
  return { idx, rest };
}

export function encodeState(state: BulletinState): string {
  const payload: Payload = { v: PAYLOAD_VERSION, s: state.specKey, t: state.targets, sel: state.selectedUE };
  if (state.dirty || state.structure.maquette !== MAQUETTE) {
    payload.full = state.structure;
    payload.g = state.grades;
    payload.c = state.coeffOverrides;
  } else {
    const ids = canonicalIds(state.specKey);
    const g = indexMap(state.grades, ids);
    const c = indexMap(state.coeffOverrides, ids);
    payload.gi = g.idx; payload.ci = c.idx;
    if (Object.keys(g.rest).length) payload.g = g.rest;
    if (Object.keys(c.rest).length) payload.c = c.rest;
  }
  return LZString.compressToEncodedURIComponent(JSON.stringify(payload));
}

export function decodeState(encoded: string): BulletinState {
  const json = LZString.decompressFromEncodedURIComponent(encoded);
  if (!json) throw new Error("Lien illisible ou corrompu.");
  const p = JSON.parse(json) as Payload;
  if (!p.full && (p.v ?? 0) < PAYLOAD_VERSION) throw new Error("Ce lien a été généré avec l'ancienne maquette.");
  const structure = p.full ?? buildStructure(p.s);
  const grades: Record<string, number> = { ...(p.g ?? {}) };
  const coeffOverrides: Record<string, number> = { ...(p.c ?? {}) };
  if (!p.full) {
    const ids = canonicalIds(p.s);
    for (const [i, v] of Object.entries(p.gi ?? {})) { const id = ids[Number(i)]; if (id) grades[id] = v; }
    for (const [i, v] of Object.entries(p.ci ?? {})) { const id = ids[Number(i)]; if (id) coeffOverrides[id] = v; }
  }
  const draft = {
    specKey: p.s, structure, grades, coeffOverrides,
    targets: p.t ?? {}, selectedUE: p.sel ?? null, dirty: Boolean(p.full),
  };
  return normalizeState(draft, p.s);
}

/** Base du lien de transfert ; null en file:// (un téléphone ne peut pas l'ouvrir). */
function shareBase(): string | null {
  if (location.protocol === "file:") return null;
  return `${location.origin}${location.pathname}`;
}

export function buildShareUrl(state: BulletinState): string | null {
  const base = shareBase();
  return base ? `${base}#${HASH_KEY}=${encodeState(state)}` : null;
}

export function consumeImportHash(): BulletinState | null {
  const hash = location.hash.startsWith("#") ? location.hash.slice(1) : location.hash;
  if (!hash.startsWith(`${HASH_KEY}=`)) return null;
  const encoded = hash.slice(HASH_KEY.length + 1);
  const clean = `${location.origin}${location.pathname}`;
  try {
    const state = decodeState(encoded);
    history.replaceState(null, "", clean);
    return state;
  } catch {
    history.replaceState(null, "", clean);
    return null;
  }
}
