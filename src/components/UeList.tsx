import { useState } from "react";
import { ChevronRight, Search, X } from "lucide-react";
import type { BulletinState, Ue, UeStatus } from "../types";
import { defaultRetakes, ectsSummary, globalAverage, isPassed, moduleAverage, PASS_MARK, retakePlan, splitUeName, side, ueGroup, ueStatus, type UeGroup } from "../lib/calc";
import { fmtCoeff, fmtGrade } from "../lib/format";
import { ueTransition } from "../hooks/useOpenUe";
import { GradeTile } from "./GradeTile";
import { searchModules } from "../lib/search";

const GROUPS: { id: UeGroup; label: string }[] = [
  { id: "retake", label: "Rattrapage" },
  { id: "watch", label: "À surveiller" },
  { id: "ongoing", label: "En cours" },
  { id: "passed", label: "Validées" },
  { id: "empty", label: "Sans note" },
];

function need(state: BulletinState, ue: Ue, st: UeStatus): string | null {
  if (ueGroup(st) === "retake") {
    const plan = retakePlan(state, ue, defaultRetakes(state, ue));
    return plan.min == null || plan.outOfReach ? null : `rattrape à ${fmtGrade(plan.min)}`;
  }
  const custom = st.goal > PASS_MARK;
  if (st.verdict !== "inProgress" && !(st.verdict === "secured" && custom)) return null;
  if (st.goalOutOfReach) return `objectif ${fmtCoeff(st.goal)} hors d'atteinte`;
  return `vise ${fmtGrade(st.minNeeded)}${custom ? ` pour ${fmtCoeff(st.goal)}` : ""}`;
}

function UeRow({ state, ue, st, onOpen }: { state: BulletinState; ue: Ue; st: UeStatus; onOpen: (id: string) => void }) {
  const { code, title } = splitUeName(ue);
  const target = need(state, ue, st);
  const meta = [code, ue.ects ? `${ue.ects} ECTS` : "", st.filled > 0 && st.filled < st.totalAssessments ? `${st.filled}/${st.totalAssessments} notes` : ""];
  return (
    <button className="ue-row" style={ueTransition(ue.id)} onClick={() => onOpen(ue.id)}>
      <span className="ue-row__main">
        <span className="ue-row__title">{title}</span>
        <span className="ue-row__meta">{meta.filter(Boolean).join(" · ")}</span>
        <span className="ue-row__mods">{ue.modules.map((m) => m.name).join(", ")}</span>
      </span>
      <span className="ue-row__nums mono">
        <GradeTile st={st} />
        {target && <span className="ue-row__need">{target}</span>}
      </span>
      <ChevronRight size={16} className="ue-row__go" aria-hidden />
    </button>
  );
}

/** Largeur d'un groupe sur grand écran : autant de colonnes que de cartes, dans la limite de la grille. */
const spanVars = (n: number) => ({ "--n2": Math.max(1, Math.min(n, 2)), "--n3": Math.max(1, Math.min(n, 3)) }) as React.CSSProperties;

/** Résultats : une ligne par matière, avec l'UE à laquelle elle appartient. */
function Results({ state, query, onOpen }: { state: BulletinState; query: string; onOpen: (ueId: string, modId: string) => void }) {
  const hits = searchModules(state, query);
  return (
    <section className="ue-group" style={spanVars(hits.length)}>
      <h2 className="ue-group__title" role="status">{hits.length === 0 ? "Aucune matière trouvée" : <>Matières <span className="mono">{hits.length}</span></>}</h2>
      {hits.length > 0 && (
        <div className="ue-group__rows">
          {hits.map(({ ue, mod }) => (
            <button key={mod.id} className="ue-row" onClick={() => onOpen(ue.id, mod.id)}>
              <span className="ue-row__main">
                <span className="ue-row__title">{mod.name}</span>
                <span className="ue-row__in">{ue.name}</span>
                <span className="ue-row__meta">{[mod.code, mod.teacher].filter(Boolean).join(" · ")}</span>
              </span>
              <span className="ue-row__nums mono"><span className={`ue-row__avg ${side(moduleAverage(state, mod))}`}>{fmtGrade(moduleAverage(state, mod))}</span></span>
              <ChevronRight size={16} className="ue-row__go" aria-hidden />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

/** Accueil : chaque UE apparaît une seule fois, rangée par ce qu'elle demande. */
export function UeList({ state, onOpen }: { state: BulletinState; onOpen: (ueId: string, modId?: string) => void }) {
  const [query, setQuery] = useState("");
  const searching = query.trim() !== "";
  const rows = state.structure.ues.map((ue) => ({ ue, st: ueStatus(state, ue) }));
  const counted = rows.filter((r) => r.st.totalW > 0);
  const passed = counted.filter((r) => isPassed(r.st.verdict)).length;
  const ects = ectsSummary(state);

  return (
    <>
      <div className="home-head">
        <section className="summary" aria-label="Résumé">
          <div><strong key={passed} className="mono tick">{passed}<small>/{counted.length}</small></strong><span>UE validées</span></div>
          {ects.total > 0 && <div><strong key={ects.earned} className="mono tick">{ects.earned}<small>/{ects.total}</small></strong><span>ECTS acquis</span></div>}
          <div><strong className="mono">{fmtGrade(globalAverage(state))}</strong><span>Moyenne générale</span></div>
        </section>

        <div className="search" role="search">
          <Search size={17} aria-hidden />
          <input type="text" inputMode="search" enterKeyHint="search" placeholder="Matière, prof ou UE…" aria-label="Chercher une matière, un prof ou une UE"
            value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") setQuery(""); if (e.key === "Enter") e.currentTarget.blur(); }} />
          {searching && <button className="btn btn--ghost btn--icon" aria-label="Effacer la recherche" onClick={() => setQuery("")}><X size={16} /></button>}
        </div>
      </div>

      <div className="ue-groups">
        {searching && <Results state={state} query={query} onOpen={onOpen} />}

        {!searching && GROUPS.map(({ id, label }) => {
          const list = rows.filter((r) => ueGroup(r.st) === id);
          if (list.length === 0) return null;
          if (id === "watch" || id === "ongoing") list.sort((a, b) => (b.st.minNeeded ?? 0) - (a.st.minNeeded ?? 0));
          return (
            <section key={id} className="ue-group" style={spanVars(list.length)}>
              <h2 className="ue-group__title">{label} <span className="mono">{list.length}</span></h2>
              <div className="ue-group__rows">
                {list.map(({ ue, st }) => <UeRow key={ue.id} state={state} ue={ue} st={st} onOpen={onOpen} />)}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
