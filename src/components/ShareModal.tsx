import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { X, Copy, Check, QrCode, FileDown } from "lucide-react";
import type { BulletinState } from "../types";
import { buildShareUrl, QR_SAFE_LIMIT } from "../lib/share";

export function ShareModal({ open, state, onClose, onExport }: { open: boolean; state: BulletinState; onClose: () => void; onExport: () => void }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [tooBig, setTooBig] = useState(false);
  const [offline, setOffline] = useState(false);
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState("");

  useEffect(() => {
    if (!open) return;
    setCopied(false);
    const u = buildShareUrl(state);
    if (!u) { setOffline(true); setDataUrl(null); setTooBig(false); setUrl(""); return; }
    setOffline(false); setUrl(u);
    if (u.length > QR_SAFE_LIMIT) { setTooBig(true); setDataUrl(null); return; }
    setTooBig(false);
    QRCode.toDataURL(u, { errorCorrectionLevel: "L", margin: 1, width: 280, color: { dark: "#1d1530", light: "#ffffff" } })
      .then(setDataUrl).catch(() => { setTooBig(true); setDataUrl(null); });
  }, [open, state]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* */ }
  };

  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="glass modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3><QrCode size={18} style={{ verticalAlign: "-3px", marginRight: 6 }} /> Transférer vers un autre appareil</h3>
          <button className="btn btn--ghost btn--icon" onClick={onClose} aria-label="Fermer"><X size={18} /></button>
        </div>

        {offline ? (
          <>
            <p className="muted" style={{ fontSize: 13, lineHeight: 1.55, marginTop: 8 }}>
              Le transfert par QR nécessite la version en ligne de l'app (un téléphone ne peut pas ouvrir un fichier local de ton ordinateur).
              En attendant, utilise la sauvegarde JSON pour passer d'un appareil à l'autre.
            </p>
            <button className="btn btn--primary" style={{ width: "100%", justifyContent: "center", marginTop: 14 }} onClick={() => { onExport(); onClose(); }}>
              <FileDown size={16} /> Exporter en JSON
            </button>
          </>
        ) : (
          <>
            <p className="muted" style={{ fontSize: 13, lineHeight: 1.5, marginTop: 6 }}>
              Scanne ce QR avec l'appareil photo de ton téléphone : le bulletin s'importe automatiquement à l'ouverture du lien.
            </p>
            {dataUrl && !tooBig && (
              <div style={{ display: "grid", placeItems: "center", margin: "14px 0" }}>
                <img src={dataUrl} alt="QR code de transfert" width={260} height={260} style={{ borderRadius: 14, border: "1px solid var(--stroke)" }} />
              </div>
            )}
            {tooBig && (
              <p className="warn-text" style={{ fontSize: 13, margin: "14px 0", lineHeight: 1.5 }}>
                Bulletin trop volumineux pour un QR (beaucoup de modules personnalisés). Utilise le lien ci-dessous ou l'export JSON.
              </p>
            )}
            <button className="btn btn--outline" style={{ width: "100%", justifyContent: "center" }} onClick={copy}>
              {copied ? <><Check size={16} /> Lien copié</> : <><Copy size={16} /> Copier le lien de transfert</>}
            </button>
            <p className="muted" style={{ fontSize: 11, marginTop: 8 }}>Le lien encode tes notes (compressées). Aucune donnée n'est envoyée sur un serveur.</p>
          </>
        )}
      </div>
    </div>
  );
}
