import { ChevronRight } from "lucide-react";
import type { BulletinState, Ue, UeStatus } from "../types";
import { ectsSummary, globalAverage, isPassed, PASS_MARK, splitUeName, ueGroup, ueStatus, type UeGroup } from "../lib/calc";
import { fmtCoeff, fmtGrade } from "../lib/format";

const GROUPS: { id: UeGroup; label: string }[] = [
  { id: "retake", label: "Rattrapage" },
  { id: "watch", label: "À surveiller" },
  { id: "ongoing", label: "En cours" },
  { id: "passed", label: "Validées" },
  { id: "empty", label: "Sans note" },
];

function need(st: UeStatus): string | null {
  const custom = st.goal > PASS_MARK;
  if (st.verdict !== "inProgress" && !(st.verdict === "secured" && custom)) return null;
  if (st.goalOutOfReach) return `objectif ${fmtCoeff(st.goal)} hors d'atteinte`;
  return `vise ${fmtGrade(st.minNeeded)}${custom ? ` pour ${fmtCoeff(st.goal)}` : ""}`;
}

function UeRow({ ue, st, onOpen }: { ue: Ue; st: UeStatus; onOpen: (id: string) => void }) {
  const { code, title } = splitUeName(ue);
  const target = need(st);
  const meta = [code, ue.ects ? `${ue.ects} ECTS` : "", st.filled > 0 && st.filled < st.totalAssessments ? `${st.filled}/${st.totalAssessments} notes` : ""];
  return (
    <button className="ue-row" onClick={() => onOpen(ue.id)}>
      <span className="ue-row__main">
        <span className="ue-row__title">{title}</span>
        <span className="ue-row__meta">{meta.filter(Boolean).join(" · ")}</span>
      </span>
      <span className="ue-row__nums mono">
        <span className="ue-row__avg">{fmtGrade(st.avg)}</span>
        {target && <span className="ue-row__need">{target}</span>}
      </span>
      <ChevronRight size={16} className="ue-row__go" aria-hidden />
    </button>
  );
}

/** Accueil : chaque UE apparaît une seule fois, rangée par ce qu'elle demande. */
export function UeList({ state, onOpen }: { state: BulletinState; onOpen: (id: string) => void }) {
  const rows = state.structure.ues.map((ue) => ({ ue, st: ueStatus(state, ue) }));
  const counted = rows.filter((r) => r.st.totalW > 0);
  const passed = counted.filter((r) => isPassed(r.st.verdict)).length;
  const ects = ectsSummary(state);

  return (
    <>
      <section className="summary" aria-label="Résumé">
        <div><strong className="mono">{passed}<small>/{counted.length}</small></strong><span>UE validées</span></div>
        {ects.total > 0 && <div><strong className="mono">{ects.earned}<small>/{ects.total}</small></strong><span>ECTS acquis</span></div>}
        <div><strong className="mono">{fmtGrade(globalAverage(state))}</strong><span>Moyenne générale</span></div>
      </section>

      {GROUPS.map(({ id, label }) => {
        const list = rows.filter((r) => ueGroup(r.st) === id);
        if (list.length === 0) return null;
        if (id === "watch" || id === "ongoing") list.sort((a, b) => (b.st.minNeeded ?? 0) - (a.st.minNeeded ?? 0));
        return (
          <section key={id} className={`ue-group ue-group--${id}`}>
            <h2 className="ue-group__title">{label} <span className="mono">{list.length}</span></h2>
            <div className="ue-group__rows">
              {list.map(({ ue, st }) => <UeRow key={ue.id} ue={ue} st={st} onOpen={onOpen} />)}
            </div>
          </section>
        );
      })}
    </>
  );
}
