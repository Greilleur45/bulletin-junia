import type { Ue } from "../types";

// Domaine Aéronautique 2026-2027 (source : « Maquette H5 aero.pdf »).
export const AERO_SPEC_UES: Ue[] = [
  {
    kind: "SPEC",
    id: "DOM1",
    name: "DOM 1 : Aéronautique 4.0",
    ects: 4,
    modules: [
      { id: "DOM1-M1", name: "Réalité augmentée", teacher: "V. VITAL", assessments: [{ id: "DOM1-M1-A1", name: "Projet", coeff: 50 }] },
      { id: "DOM1-M2", name: "Cobotique", teacher: "N. AMARI", assessments: [{ id: "DOM1-M2-A1", name: "Projet", coeff: 30 }] },
      { id: "DOM1-M3", name: "IA & contrôle qualité", teacher: "V. VITAL", assessments: [{ id: "DOM1-M3-A1", name: "Projet", coeff: 20 }] },
    ],
  },
  {
    kind: "SPEC",
    id: "DOM2",
    name: "DOM 2 : Système avionique II",
    ects: 4,
    modules: [
      {
        id: "DOM2-M1",
        name: "24h de l'innovation de l'aéronautique",
        teacher: "N. AMARI",
        assessments: [{ id: "DOM2-M1-A1", name: "Projet", coeff: 40 }],
      },
      {
        id: "DOM2-M2",
        name: "Architecture avionique",
        teacher: "F. BONIOL",
        assessments: [{ id: "DOM2-M2-A1", name: "Épreuve finale", coeff: 30 }],
      },
      {
        id: "DOM2-M3",
        name: "Génie logiciel avionique",
        teacher: "F. BONIOL",
        assessments: [{ id: "DOM2-M3-A1", name: "Épreuve finale", coeff: 30 }],
      },
    ],
  },
  {
    kind: "SPEC",
    id: "DOM3",
    name: "DOM 3 : Outils pour l'industrie du futur II",
    ects: 4,
    modules: [
      {
        id: "DOM3-M1",
        name: "Sûreté de fonctionnement",
        teacher: "D. DELOUCHE",
        assessments: [{ id: "DOM3-M1-A1", name: "Rapport", coeff: 38 }],
      },
      {
        id: "DOM3-M2",
        name: "Internet des objets industriels",
        teacher: "P. JOUFFROY",
        assessments: [{ id: "DOM3-M2-A1", name: "Projet", coeff: 62 }],
      },
    ],
  },
  {
    kind: "SPEC",
    id: "DOM4",
    name: "DOM 4 : Ingénierie de Conception Aéronautique II",
    ects: 4,
    modules: [
      {
        id: "DOM4-M1",
        name: "Simulation numérique avancée",
        teacher: "M. SOUISSI",
        assessments: [{ id: "DOM4-M1-A1", name: "Rapport", coeff: 40 }],
      },
      {
        id: "DOM4-M2",
        name: "Ingénierie de surface des matériaux composites",
        teacher: "F. MEUNIER",
        assessments: [{ id: "DOM4-M2-A1", name: "Épreuve finale", coeff: 20 }],
      },
      {
        id: "DOM4-M3",
        name: "Qualité aéronautique",
        teacher: "Q. CHEVALIER",
        assessments: [{ id: "DOM4-M3-A1", name: "Rapport", coeff: 40 }],
      },
    ],
  },
  {
    kind: "SPEC",
    id: "DOM5",
    name: "DOM 5 : Challenge",
    ects: 4,
    modules: [
      {
        id: "DOM5-M1",
        name: "Bureau d'étude",
        teacher: "K. BELHARET",
        assessments: [
          { id: "DOM5-M1-A1", name: "Rapport", coeff: 27.5 },
          { id: "DOM5-M1-A2", name: "Soutenance", coeff: 27.5 },
        ],
      },
      { id: "DOM5-M2", name: "Challenge", teacher: "D. DELOUCHE", assessments: [{ id: "DOM5-M2-A1", name: "Projet", coeff: 45 }] },
    ],
  },
];
