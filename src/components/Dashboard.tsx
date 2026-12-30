import { useState } from "react";
import { Pencil } from "lucide-react";
import type { BulletinApi } from "../hooks/useBulletin";
import { useIdle } from "../hooks/useIdle";
import { useOpenUe } from "../hooks/useOpenUe";
import { parseGrade, ueGoal } from "../lib/calc";
import { fmtGrade } from "../lib/format";
import { useTheme } from "../theme/ThemeProvider";
import { TopBar } from "./TopBar";
import { UeList } from "./UeList";
import { UeDetail } from "./UeDetail";
import { PrintDoc } from "./PrintDoc";
import { InstallModal } from "./InstallModal";
import { MAQUETTE_YEAR, maquetteYear } from "../data/structures";
import { isOutdated } from "../lib/storage";
import { ShareModal } from "./ShareModal";
import type { ModuleActions } from "./ModuleCard";
import { FormModal, ConfirmModal, type Field } from "./Modal";

type FormState = { title: string; fields: Field[]; submit: (v: Record<string, string>) => void } | null;
type ConfirmState = { title: string; message: string; danger?: boolean; confirm: () => void } | null;

interface Props {
  api: BulletinApi;
  onImport: (f: File) => void;
  onReset: () => void;
  onReplayTour: () => void;
}

export function Dashboard({ api, onImport, onReset, onReplayTour }: Props) {
  const { state } = api;
  const { mode, setMode } = useTheme();
  useIdle();
  const { ueId, modId, open, close } = useOpenUe();
  const [share, setShare] = useState(false);
  const [install, setInstall] = useState(false);
  const [form, setForm] = useState<FormState>(null);
  const [confirm, setConfirm] = useState<ConfirmState>(null);

  const findUe = (id: string | null) => state.structure.ues.find((u) => u.id === id);
  const ue = findUe(ueId);
  const closeForm = () => setForm(null);

  const actions: ModuleActions = {
    setGrade: api.setGrade,
    setCoeff: api.setCoeff,
    editModule: (ueId, modId) => {
      const m = findUe(ueId)?.modules.find((x) => x.id === modId); if (!m) return;
      setForm({ title: "Modifier le module",
        fields: [{ key: "name", label: "Nom du module", value: m.name }, { key: "teacher", label: "Intervenant", value: m.teacher, placeholder: "Optionnel" }],
        submit: (v) => { api.editModule(ueId, modId, v.name, v.teacher); closeForm(); } });
    },
    deleteModule: (ueId, modId, name) => setConfirm({ title: "Supprimer le module", message: `« ${name} » et ses notes seront supprimés.`, danger: true, confirm: () => api.deleteModule(ueId, modId) }),
    addAssessment: (ueId, modId) => setForm({ title: "Ajouter une épreuve",
      fields: [{ key: "name", label: "Nom de l'épreuve", placeholder: "DS, TP, Projet…" }, { key: "coeff", label: "Coefficient", value: "1" }],
      submit: (v) => { api.addAssessment(ueId, modId, v.name, parseGrade(v.coeff) ?? 1); closeForm(); } }),
    editAssessment: (ueId, modId, aId) => {
      const a = findUe(ueId)?.modules.find((m) => m.id === modId)?.assessments.find((x) => x.id === aId); if (!a) return;
      setForm({ title: "Modifier l'épreuve",
        fields: [{ key: "name", label: "Nom de l'épreuve", value: a.name }, { key: "coeff", label: "Coefficient (maquette)", value: String(a.coeff).replace(".", ",") }],
        submit: (v) => { api.editAssessment(ueId, modId, aId, v.name, parseGrade(v.coeff) ?? a.coeff); closeForm(); } });
    },
    deleteAssessment: (ueId, modId, aId, name) => setConfirm({ title: "Supprimer l'épreuve", message: `« ${name} » et sa note seront supprimées.`, danger: true, confirm: () => api.deleteAssessment(ueId, modId, aId) }),
  };

  const addModule = () => { if (!ue) return; setForm({ title: "Ajouter un module",
    fields: [{ key: "name", label: "Nom du module", placeholder: "Ex : Aérodynamique" }, { key: "teacher", label: "Intervenant", placeholder: "Optionnel" }],
    submit: (v) => { api.addModule(ue.id, v.name, v.teacher); closeForm(); } }); };

  const editTarget = () => { if (!ue) return; setForm({ title: "Objectif de l'UE",
    fields: [{ key: "goal", label: "Note moyenne visée (10 à 20)", value: fmtGrade(ueGoal(state, ue)) }],
    submit: (v) => { api.setTarget(ue.id, parseGrade(v.goal)); closeForm(); } }); };

  const requestReset = () => setConfirm({ title: "Réinitialiser le bulletin", danger: true,
    message: "Tes notes sont effacées et tu choisis à nouveau ta spécialité. Tu peux annuler tant que tu n'as pas choisi.",
    confirm: () => { history.replaceState(null, ""); onReset(); } });

  return (
    <div className="app-shell">
      <TopBar specKey={state.specKey} specialization={state.structure.specialization} year={maquetteYear(state.structure.maquette)} onExport={api.exportNow} onImport={onImport}
        onShare={() => setShare(true)} onReset={requestReset} onReplayTour={onReplayTour} onInstallHelp={() => setInstall(true)} />

      <main className="content">
        {isOutdated(state) && (
          <div className="notice">
            <span>Ce bulletin suit une autre maquette que celle de {MAQUETTE_YEAR}. Tes notes sont intactes. Sauvegarde-le avant d'en commencer un nouveau.</span>
            <button className="btn btn--mini" onClick={api.exportNow}>Sauvegarder</button>
            <button className="btn btn--mini" onClick={requestReset}>Nouveau bulletin</button>
          </div>
        )}
        {mode === "advanced" && (
          <div className="edit-banner">
            <Pencil size={16} />
            <span><strong>Mode édition</strong> : {ue ? "change les coefficients, les modules et les épreuves." : "ouvre une UE pour changer ses coefficients, modules ou épreuves."}</span>
            <button className="btn btn--mini" onClick={() => setMode("simple")}>Terminer</button>
          </div>
        )}
        {ue
          ? <UeDetail ue={ue} highlight={modId} state={state} actions={actions} onBack={close} onOpen={open} onEditTarget={editTarget} onAddModule={addModule} />
          : <UeList state={state} onOpen={open} />}
      </main>

      <FormModal open={!!form} title={form?.title ?? ""} fields={form?.fields ?? []} onSubmit={(v) => form?.submit(v)} onClose={closeForm} />
      <ConfirmModal open={!!confirm} title={confirm?.title ?? ""} message={confirm?.message ?? ""} danger={confirm?.danger} onConfirm={() => confirm?.confirm()} onClose={() => setConfirm(null)} />
      <InstallModal open={install} onClose={() => setInstall(false)} onExport={api.exportNow} />
      <ShareModal open={share} state={state} onClose={() => setShare(false)} onExport={api.exportNow} />
      <PrintDoc state={state} />
    </div>
  );
}
