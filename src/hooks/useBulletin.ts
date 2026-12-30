import { useCallback, useEffect, useRef, useState } from "react";
import type { BulletinState, SpecKey } from "../types";
import { clamp, MIN_GRADE, PASS_MARK, SCALE } from "../lib/calc";
import { createFreshState, exportJSON, saveState } from "../lib/storage";
import { deepClone } from "../data/structures";

function uid(prefix: string): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(16).slice(2, 6)}`;
}

export function useBulletin(initial: BulletinState) {
  const [state, setState] = useState<BulletinState>(initial);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    saveState(state);
  }, [state]);

  const mutate = useCallback((fn: (draft: BulletinState) => void) => {
    setState((prev) => { const d = deepClone(prev); fn(d); return d; });
  }, []);

  const setGrade = useCallback((id: string, v: number | null) => mutate((d) => {
    if (v == null) delete d.grades[id]; else d.grades[id] = clamp(v, MIN_GRADE, SCALE);
  }), [mutate]);

  const setCoeff = useCallback((id: string, v: number | null) => mutate((d) => {
    if (v == null || v <= 0) delete d.coeffOverrides[id]; else d.coeffOverrides[id] = v;
  }), [mutate]);

  const setTarget = useCallback((ueId: string, v: number | null) => mutate((d) => {
    if (v == null || v <= PASS_MARK) delete d.targets[ueId];
    else d.targets[ueId] = clamp(v, PASS_MARK, SCALE);
  }), [mutate]);

  const findUe = (d: BulletinState, ueId: string) => d.structure.ues.find((u) => u.id === ueId);
  const findMod = (d: BulletinState, ueId: string, mId: string) => findUe(d, ueId)?.modules.find((m) => m.id === mId);

  const addModule = useCallback((ueId: string, name: string, teacher: string) => mutate((d) => {
    const ue = findUe(d, ueId); if (!ue) return; d.dirty = true;
    const mId = uid(`${ueId}-M`);
    ue.modules.push({ id: mId, name: name.trim() || "Nouveau module", teacher: teacher.trim(),
      assessments: [{ id: uid(`${mId}-A`), name: "Évaluation", coeff: 100 }] });
  }), [mutate]);

  const editModule = useCallback((ueId: string, mId: string, name: string, teacher: string) => mutate((d) => {
    const m = findMod(d, ueId, mId); if (!m) return; d.dirty = true;
    if (name.trim()) m.name = name.trim();
    m.teacher = teacher.trim();
  }), [mutate]);

  const deleteModule = useCallback((ueId: string, mId: string) => mutate((d) => {
    const ue = findUe(d, ueId); if (!ue) return; d.dirty = true;
    ue.modules.find((x) => x.id === mId)?.assessments.forEach((a) => {
      delete d.grades[a.id]; delete d.coeffOverrides[a.id];
    });
    ue.modules = ue.modules.filter((x) => x.id !== mId);
  }), [mutate]);

  const addAssessment = useCallback((ueId: string, mId: string, name: string, coeff: number) => mutate((d) => {
    const m = findMod(d, ueId, mId); if (!m) return; d.dirty = true;
    m.assessments.push({ id: uid(`${mId}-A`), name: name.trim() || "Nouvelle épreuve", coeff: coeff > 0 ? coeff : 1 });
  }), [mutate]);

  const editAssessment = useCallback((ueId: string, mId: string, aId: string, name: string, coeff: number) => mutate((d) => {
    const a = findMod(d, ueId, mId)?.assessments.find((x) => x.id === aId); if (!a) return; d.dirty = true;
    if (name.trim()) a.name = name.trim();
    if (coeff > 0) a.coeff = coeff;
  }), [mutate]);

  const deleteAssessment = useCallback((ueId: string, mId: string, aId: string) => mutate((d) => {
    const m = findMod(d, ueId, mId); if (!m) return; d.dirty = true;
    delete d.grades[aId]; delete d.coeffOverrides[aId];
    m.assessments = m.assessments.filter((x) => x.id !== aId);
  }), [mutate]);

  const reset = useCallback((specKey: SpecKey) => setState(createFreshState(specKey)), []);
  const replace = useCallback((next: BulletinState) => setState(next), []);
  const exportNow = useCallback(() => exportJSON(state), [state]);

  return {
    state, setGrade, setCoeff, setTarget,
    addModule, editModule, deleteModule,
    addAssessment, editAssessment, deleteAssessment,
    reset, replace, exportNow,
  };
}

export type BulletinApi = ReturnType<typeof useBulletin>;
