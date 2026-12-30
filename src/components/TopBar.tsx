import { useEffect, useRef, useState } from "react";
import { FileDown, FileUp, MonitorDown, GraduationCap, Moon, MoreHorizontal, Pencil, Printer, QrCode, RotateCcw, Sun } from "lucide-react";
import type { SpecKey } from "../types";
import { promptInstall, useInstall } from "../lib/install";
import { useTheme } from "../theme/ThemeProvider";
import { Mascot } from "./Mascot";

interface Props {
  specKey: SpecKey;
  specialization: string;
  year: string;
  onExport: () => void;
  onImport: (file: File) => void;
  onShare: () => void;
  onReset: () => void;
  onReplayTour: () => void;
  onInstallHelp: () => void;
}

export function TopBar({ specKey, specialization, year, onExport, onImport, onShare, onReset, onReplayTour, onInstallHelp }: Props) {
  const { theme, toggle, mode, setMode } = useTheme();
  const fileRef = useRef<HTMLInputElement>(null);
  const [menu, setMenu] = useState(false);
  const editing = mode === "advanced";
  const themeLabel = theme === "light" ? "Passer en thème sombre" : "Passer en thème clair";
  const quick = [
    { label: "Transférer", Icon: QrCode, run: onShare },
    { label: "Sauvegarder", Icon: FileDown, run: onExport },
    { label: "Imprimer", Icon: Printer, run: () => window.print() },
  ];
  const install = useInstall();
  const run = (fn: () => void) => () => { setMenu(false); fn(); };

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menu]);

  return (
    <header className="topbar">
      <div className="topbar__flow" aria-hidden />
      <div className="brand">
        <Mascot specKey={specKey} />
        <div>
          <div className="brand__title"><span className="brand__junia">JUNIA</span> Bulletin HEI5</div>
          <div className="brand__sub">{specialization} · {year}</div>
        </div>
      </div>

      <input ref={fileRef} type="file" accept="application/json" hidden
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onImport(f); e.target.value = ""; }} />
      {/* Actions courantes dans l'en-tête ; faute de place, elles passent dans le menu. */}
      <div className="topbar__actions">
        {quick.map(({ label, Icon, run: act }) => (
          <button key={label} className="btn btn--ghost quick" title={label} aria-label={label} onClick={act}><Icon size={18} /> <span>{label}</span></button>
        ))}
        <button className="btn btn--ghost btn--icon" title={themeLabel} aria-label={themeLabel} onClick={toggle}>{theme === "light" ? <Moon size={18} /> : <Sun size={18} />}</button>
        <div className="menu-wrap">
          <button className="btn btn--ghost btn--icon" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}><MoreHorizontal size={20} /></button>
          {menu && (
            <>
              <div className="menu-shade" onClick={() => setMenu(false)} />
              <div className="menu">
                {quick.map(({ label, Icon, run: act }) => (
                  <button key={label} className="menu__item menu__item--quick" onClick={run(act)}><Icon size={16} /> {label}</button>
                ))}
                <button className="menu__item" onClick={run(() => fileRef.current?.click())}><FileUp size={16} /> Importer une sauvegarde</button>
                {install && <button className="menu__item" onClick={run(install === "prompt" ? promptInstall : onInstallHelp)}><MonitorDown size={16} /> Installer l'app</button>}
                <button className="menu__item" onClick={run(() => setMode(editing ? "simple" : "advanced"))}><Pencil size={16} /> {editing ? "Terminer l'édition" : "Modifier la maquette"}</button>
                <button className="menu__item" onClick={run(onReplayTour)}><GraduationCap size={16} /> Revoir le tutoriel</button>
                <div className="menu__sep" />
                <button className="menu__item danger" onClick={run(onReset)}><RotateCcw size={16} /> Réinitialiser le bulletin</button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
