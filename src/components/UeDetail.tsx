import { AlertTriangle, ArrowLeft, ChevronLeft, ChevronRight, Plus, Target } from "lucide-react";
import type { BulletinState, Ue, UeStatus } from "../types";
import { coeffWarning, PASS_MARK, splitUeName, ueGroup, ueStatus } from "../lib/calc";
import { fmtCoeff, fmtGrade } from "../lib/format";
import { ModuleCard, type ModuleActions } from "./ModuleCard";
import { Simulator } from "./Simulator";

function Verdict({ st }: { st: UeStatus }) {
  const custom = st.goal > PASS_MARK;
  const goal = fmtCoeff(st.goal);
  const rest = st.doneW > 0 ? `sur les ${Math.round((st.remainingW / st.totalW) * 100)} % restants` : "partout";
  const towardsGoal = st.goalOutOfReach
    ? <>Objectif {goal} hors d'atteinte (au mieux {fmtGrade(st.bestCase)}).</>
    : <>Vise <strong className="mono">{fmtGrade(st.minNeeded)}</strong> {rest} pour {custom ? `atteindre ${goal}` : "valider"}.</>;

  switch (st.verdict) {
    case "inProgress": return towardsGoal;
    case "secured": return <>Validée quoi qu'il arrive.{custom && <> {towardsGoal}</>}</>;
    case "validated": return <>UE validée.{custom && (st.goalOutOfReach ? ` Objectif ${goal} manqué.` : ` Objectif ${goal} atteint.`)}</>;
    case "failed": return <>Sous 10 : rattrapage à prévoir.</>;
    case "impossible": return <>10 hors d'atteinte (au mieux {fmtGrade(st.bestCase)}) : rattrapage à prévoir.</>;
    default: return st.totalW > 0 ? towardsGoal : <>Cette UE ne compte pas dans la moyenne.</>;
  }
}

interface Props {
  ue: Ue;
  /** Matière ouverte depuis la recherche. */
  highlight: string | null;
  state: BulletinState;
  actions: ModuleActions;
  onBack: () => void;
  onOpen: (id: string) => void;
  onEditTarget: () => void;
  onAddModule: () => void;
}

export function UeDetail({ ue, highlight, state, actions, onBack, onOpen, onEditTarget, onAddModule }: Props) {
  const st = ueStatus(state, ue);
  const { code, title } = splitUeName(ue);
  const min = st.goalOutOfReach || (st.verdict === "secured" && st.goal <= PASS_MARK) ? null : st.minNeeded;
  const ues = state.structure.ues;
  const i = ues.findIndex((u) => u.id === ue.id);
  const prev = ues[i - 1], next = ues[i + 1];

  return (
    <>
      <nav className="ue-nav" aria-label="Navigation entre UE">
        <button className="btn btn--ghost btn--mini" onClick={onBack}><ArrowLeft size={15} /> Toutes les UE</button>
        <span>
          <button className="btn btn--ghost btn--icon" disabled={!prev} onClick={() => onOpen(prev.id)} aria-label="UE précédente"><ChevronLeft size={18} /></button>
          <button className="btn btn--ghost btn--icon" disabled={!next} onClick={() => onOpen(next.id)} aria-label="UE suivante"><ChevronRight size={18} /></button>
        </span>
      </nav>

      <header className={`glass ue-header ue-group--${ueGroup(st)}`}>
        <div className="ue-header__top">
          <div>
            <div className="ue-row__meta">{[code, ue.ects ? `${ue.ects} ECTS` : ""].filter(Boolean).join(" · ")}</div>
            <h1>{title}</h1>
          </div>
          <div className="ue-header__avg mono">{fmtGrade(st.avg)}<small>/20</small></div>
        </div>
        <div className="ue-header__foot">
          <p><Verdict st={st} /></p>
          <button className="btn btn--outline btn--mini" onClick={onEditTarget}>
            <Target size={14} /> Objectif {fmtCoeff(st.goal)}
          </button>
          <button className="btn btn--outline btn--mini adv-only" onClick={onAddModule}><Plus size={14} /> Module</button>
        </div>
        {coeffWarning(st.coeffSum) && (
          <div className="warn-text adv-only"><AlertTriangle size={13} /> La somme des coefficients vaut {fmtCoeff(st.coeffSum)} au lieu de 100.</div>
        )}
      </header>

      {ue.modules.map((m) => <ModuleCard key={m.id} ue={ue} mod={m} state={state} actions={actions} min={min} highlight={m.id === highlight} />)}
      <Simulator key={ue.id} state={state} ue={ue} />
    </>
  );
}
