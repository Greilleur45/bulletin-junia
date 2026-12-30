import type { Ue } from "../types";

// Tronc commun HEI5 FISA (source : « Maquette H5 TC.pdf »).
export const TRONC_COMMUN: Ue[] = [
  {
    kind: "TRONC",
    id: "TC-UE1-OME1",
    name: "UE1 : OME 1 (Organisation et Management des Entreprises)",
    ects: 3,
    modules: [
      {
        id: "TC-UE1-OME1-M1",
        code: "OME1",
        name: "Gestion de production",
        teacher: "M. TESTU",
        assessments: [{ id: "TC-UE1-OME1-M1-A1", name: "Épreuve finale", coeff: 55 }],
      },
      {
        id: "TC-UE1-OME1-M2",
        code: "OME2",
        name: "Recherche opérationnelle",
        teacher: "O. BIAU",
        assessments: [{ id: "TC-UE1-OME1-M2-A1", name: "Épreuve finale", coeff: 15 }],
      },
      {
        id: "TC-UE1-OME1-M3",
        code: "OME3",
        name: "Simulation d'entreprise",
        teacher: "Y. GIRAUDEAU",
        assessments: [{ id: "TC-UE1-OME1-M3-A1", name: "Épreuve finale", coeff: 30 }],
      },
    ],
  },
  {
    kind: "TRONC",
    id: "TC-UE2-OME2",
    name: "UE2 : OME 2 (Organisation et Management des Entreprises)",
    ects: 3,
    modules: [
      {
        id: "TC-UE2-OME2-M1",
        code: "OME4",
        name: "Culture managériale",
        teacher: "C. MAIGNAN",
        assessments: [{ id: "TC-UE2-OME2-M1-A1", name: "Épreuve finale", coeff: 50 }],
      },
      {
        id: "TC-UE2-OME2-M2",
        code: "OME5",
        name: "GRH et droit du travail",
        teacher: "À définir",
        assessments: [{ id: "TC-UE2-OME2-M2-A1", name: "Épreuve finale", coeff: 30 }],
      },
      {
        id: "TC-UE2-OME2-M3",
        name: "Comptabilité analytique et contrôle de gestion",
        teacher: "À définir",
        assessments: [{ id: "TC-UE2-OME2-M3-A1", name: "Épreuve finale", coeff: 20 }],
      },
    ],
  },
  {
    kind: "TRONC",
    id: "TC-UE3-HL",
    name: "UE3 : HL (Humanité Langues)",
    ects: 4,
    modules: [
      {
        id: "TC-UE3-HL-M1",
        code: "FH1",
        name: "Anglais",
        teacher: "À définir",
        assessments: [{ id: "TC-UE3-HL-M1-A1", name: "Évaluation", coeff: 100 }],
      },
      {
        id: "TC-UE3-HL-M2",
        name: "Gestion de son insertion professionnelle",
        teacher: "S. TRIQUET",
        assessments: [{ id: "TC-UE3-HL-M2-A1", name: "Évaluation", coeff: 0 }],
      },
    ],
  },
  {
    kind: "TRONC",
    id: "TC-UE7-ENT",
    name: "UE7 : Entreprise",
    ects: 30,
    modules: [
      {
        id: "TC-UE7-ENT-M1",
        name: "Période en entreprise",
        teacher: "M. BRODA",
        assessments: [{ id: "TC-UE7-ENT-M1-A1", name: "Évaluation", coeff: 100 }],
      },
    ],
  },
];
