import { Pencil, Plus, Trash2 } from "lucide-react";
import type { Assessment, BulletinState, Module, Ue } from "../types";
import { coeffOf, moduleAverage, side } from "../lib/calc";
import { fmtCoeff, fmtGrade } from "../lib/format";
import { moduleDomId } from "../hooks/useOpenUe";
import { KindChip } from "./KindChip";
import { NumInput } from "./NumInput";

export interface ModuleActions {
  setGrade: (id: string, v: number | null) => void;
  setCoeff: (id: string, v: number | null) => void;
  editModule: (ueId: string, modId: string) => void;
  deleteModule: (ueId: string, modId: string, name: string) => void;
  addAssessment: (ueId: string, modId: string) => void;
  editAssessment: (ueId: string, modId: string, aId: string) => void;
  deleteAssessment: (ueId: string, modId: string, aId: string, name: string) => void;
}

interface Props {
  ue: Ue;
  mod: Module;
  state: BulletinState;
  actions: ModuleActions;
  /** Note minimum sur chaque épreuve restante, null si rien à viser. */
  min: number | null;
  highlight?: boolean;
}

function AssessmentRow({ ue, mod, a, state, actions, min }: Props & { a: Assessment }) {
  const coeff = coeffOf(state, a);
  return (
    <div className="assessment">
      <div className="assessment__title">
        <KindChip name={a.name} />
        <span className="muted mono simple-only">{coeff > 0 ? `${fmtCoeff(coeff)} %` : "hors moyenne"}</span>
        <span className="coeff-edit adv-only">Coeff
          <NumInput value={coeff} ariaLabel={`Coefficient de ${mod.name}, ${a.name}`} onCommit={(v) => actions.setCoeff(a.id, v)} />
        </span>
        <span className="tools adv-only">
          <button className="btn btn--ghost btn--mini" aria-label={`Modifier l'épreuve ${a.name}`} onClick={() => actions.editAssessment(ue.id, mod.id, a.id)}><Pencil size={13} /></button>
          <button className="btn btn--ghost btn--mini" aria-label={`Supprimer l'épreuve ${a.name}`} onClick={() => actions.deleteAssessment(ue.id, mod.id, a.id, a.name)}><Trash2 size={13} /></button>
        </span>
      </div>
      {min != null && coeff > 0 && typeof state.grades[a.id] !== "number" && (
        <span className="assessment__min">min. <strong key={min} className="mono tick">{fmtGrade(min)}</strong></span>
      )}
      <NumInput live value={state.grades[a.id]} className={`input-note ${side(state.grades[a.id])}`} placeholder="—" ariaLabel={`Note de ${mod.name}, ${a.name}`} onCommit={(v) => actions.setGrade(a.id, v)} />
    </div>
  );
}

export function ModuleCard({ ue, mod, state, actions, min, highlight }: Props) {
  // Avec une seule note, la moyenne du module ne ferait que la répéter.
  const graded = mod.assessments.filter((a) => typeof state.grades[a.id] === "number" && coeffOf(state, a) > 0).length;
  return (
    <section id={moduleDomId(mod.id)} className={`glass module${highlight ? " is-target" : ""}`}>
      <div className="module__head">
        <div>
          <h2 className="module__name">{mod.name}</h2>
          <div className="module__meta">{[mod.code, mod.teacher].filter(Boolean).join(" · ")}</div>
        </div>
        {graded > 1 && <div className={`module__avg mono ${side(moduleAverage(state, mod))}`}><small>moy.</small> {fmtGrade(moduleAverage(state, mod))}</div>}
        <div className="tools adv-only">
          <button className="btn btn--outline btn--mini" onClick={() => actions.addAssessment(ue.id, mod.id)}><Plus size={13} /> Épreuve</button>
          <button className="btn btn--ghost btn--mini" aria-label={`Modifier le module ${mod.name}`} onClick={() => actions.editModule(ue.id, mod.id)}><Pencil size={13} /></button>
          <button className="btn btn--ghost btn--mini" aria-label={`Supprimer le module ${mod.name}`} onClick={() => actions.deleteModule(ue.id, mod.id, mod.name)}><Trash2 size={13} /></button>
        </div>
      </div>
      {mod.assessments.map((a) => <AssessmentRow key={a.id} ue={ue} mod={mod} a={a} state={state} actions={actions} min={min} />)}
    </section>
  );
}
