// Modèle de données du bulletin.

export type SpecKey = "meca" | "aero";
export type UeKind = "SPEC" | "TRONC";

export interface Assessment {
  id: string;
  name: string;
  coeff: number;
}

export interface Module {
  id: string;
  code?: string;
  name: string;
  teacher: string;
  assessments: Assessment[];
}

export interface Ue {
  id: string;
  name: string;
  kind: UeKind;
  ects?: number;
  modules: Module[];
}

export interface Structure {
  specKey: SpecKey;
  specialization: string;
  maquette?: string;
  ues: Ue[];
}

/** assessmentId -> valeur */
export type ValueMap = Record<string, number>;
/** ueId -> objectif (note moyenne visée) */
export type TargetMap = Record<string, number>;

export interface BulletinState {
  version: number;
  specKey: SpecKey;
  structure: Structure;
  grades: ValueMap; // notes réelles
  coeffOverrides: ValueMap; // coeff modifiés (réalité ≠ maquette)
  targets: TargetMap; // objectif par UE (défaut 10)
  selectedUE: string | null;
  dirty: boolean; // true dès qu'un module/épreuve est ajouté/édité/supprimé
}

export type Verdict =
  | "empty" // pas d'épreuve / coeff total nul
  | "validated" // complet, moyenne >= 10
  | "failed" // complet, moyenne < 10
  | "secured" // validation acquise même au pire (>= 10 garanti)
  | "inProgress" // il reste une note mini atteignable
  | "impossible"; // moyenne 10 hors d'atteinte -> rattrapage

export interface UeStatus {
  avg: number | null; // moyenne réelle (épreuves notées)
  doneW: number;
  totalW: number;
  remainingW: number;
  coeffSum: number; // somme des coeffs effectifs (intégrité)
  filled: number; // épreuves notées, coeff 0 exclu
  totalAssessments: number; // épreuves qui comptent, coeff 0 exclu
  goal: number; // objectif visé (>= 10)
  minNeeded: number | null; // note mini uniforme sur le restant pour atteindre l'objectif
  goalOutOfReach: boolean; // objectif inatteignable même avec 20 partout
  bestCase: number | null; // si 20 partout sur le restant
  worstCase: number | null; // si 0.5 partout sur le restant
  verdict: Verdict; // validation institutionnelle (seuil 10)
}
