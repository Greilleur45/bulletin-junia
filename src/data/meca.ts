import type { Ue } from "../types";

// Domaine Mécatronique-Robotique 2026-2027 (source : « Maquette H5 méca.pdf »).
export const MECA_SPEC_UES: Ue[] = [
  {
    kind: "SPEC",
    id: "DOM1",
    name: "DOM 1 : Robotique II",
    ects: 4,
    modules: [
      {
        id: "DOM1-M1",
        code: "ROB4",
        name: "Conception et pilotage des robots",
        teacher: "N. AMARI",
        assessments: [
          { id: "DOM1-M1-A1", name: "Rapport", coeff: 35 },
          { id: "DOM1-M1-A2", name: "Soutenance", coeff: 30 },
        ],
      },
      {
        id: "DOM1-M2",
        code: "ROB5",
        name: "Modélisation dynamique",
        teacher: "K. BELHARET",
        assessments: [{ id: "DOM1-M2-A1", name: "Rapport", coeff: 35 }],
      },
    ],
  },
  {
    kind: "SPEC",
    id: "DOM2",
    name: "DOM 2 : Outils pour l'industrie du futur II",
    ects: 4,
    modules: [
      {
        id: "DOM2-M1",
        code: "OIF4",
        name: "Sûreté de fonctionnement",
        teacher: "D. DELOUCHE",
        assessments: [{ id: "DOM2-M1-A1", name: "Rapport", coeff: 40 }],
      },
      {
        id: "DOM2-M2",
        code: "OIF5",
        name: "Internet des objets industriels",
        teacher: "P. JOUFFROY",
        assessments: [{ id: "DOM2-M2-A1", name: "Projet", coeff: 60 }],
      },
    ],
  },
  {
    kind: "SPEC",
    id: "DOM3",
    name: "DOM 3 : Outils pour l'industrie du futur III",
    ects: 4,
    modules: [
      {
        id: "DOM3-M1",
        code: "OIF6",
        name: "Actionneurs et dimensionnement des actionneurs",
        teacher: "R. LAMAMY",
        assessments: [{ id: "DOM3-M1-A1", name: "Épreuve finale", coeff: 40 }],
      },
      {
        id: "DOM3-M2",
        code: "OIF7",
        name: "Maintenance prédictive",
        teacher: "F. KRATZ",
        assessments: [{ id: "DOM3-M2-A1", name: "Épreuve finale", coeff: 40 }],
      },
      {
        id: "DOM3-M3",
        code: "OIF8",
        name: "CEM",
        teacher: "I. THOMAS",
        assessments: [{ id: "DOM3-M3-A1", name: "Épreuve finale", coeff: 20 }],
      },
    ],
  },
  {
    kind: "SPEC",
    id: "DOM4",
    name: "DOM 4 : Challenge",
    ects: 4,
    modules: [
      {
        id: "DOM4-M1",
        code: "CHA1",
        name: "Bureau d'étude",
        teacher: "K. BELHARET",
        assessments: [{ id: "DOM4-M1-A1", name: "Projet", coeff: 55 }],
      },
      {
        id: "DOM4-M2",
        code: "CHA2",
        name: "Défi robotique",
        teacher: "D. DELOUCHE",
        assessments: [{ id: "DOM4-M2-A1", name: "Projet", coeff: 45 }],
      },
    ],
  },
  {
    kind: "SPEC",
    id: "DOM5",
    name: "DOM 5 : Robotique avancée",
    ects: 4,
    modules: [
      { id: "DOM5-M1", name: "Robotique mobile", teacher: "K. BELHARET", assessments: [{ id: "DOM5-M1-A1", name: "Projet", coeff: 65 }] },
      { id: "DOM5-M2", name: "ROS", teacher: "D. DELOUCHE", assessments: [{ id: "DOM5-M2-A1", name: "Projet", coeff: 35 }] },
    ],
  },
];
