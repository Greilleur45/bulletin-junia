# Bulletin JUNIA HEI5 (FISA 2026-2027)

Suivi de notes et validation des UE, spécialités Mécatronique-Robotique et Aéronautique.
React + Vite + TypeScript, 100 % local : les notes restent dans le navigateur (localStorage).

## Développer
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # vérifie les types, compile, puis remplace index.html à la racine
```

**`index.html` à la racine est généré.** Ne pas l'éditer : modifier `src/`, puis relancer
`npm run build`. C'est lui que GitHub Pages sert, et il s'ouvre aussi par double-clic.
Même règle pour `sw.js`, `manifest.webmanifest` et les images : leurs sources sont dans `src/public/`.

## Organisation
- `src/data/` : les maquettes. `common.ts` (tronc commun), `meca.ts`, `aero.ts`.
- `src/lib/calc.ts` : moyennes, note à viser, statut et groupe d'une UE.
- `src/components/UeList.tsx` : accueil. `UeDetail.tsx` : page d'une UE.

Nouvelle année : mettre à jour `src/data/` et changer `MAQUETTE` et `MAQUETTE_YEAR` dans
`structures.ts`. Les anciens bulletins gardent leurs UE et leurs notes, avec un
bandeau qui propose d'en commencer un nouveau. Augmenter aussi `PAYLOAD_VERSION` dans `share.ts`.

## Calcul
- Moyenne d'UE pondérée par les coefficients. Les épreuves à coefficient 0 ne comptent pas.
- Moyenne générale : moyennes d'UE pondérées par les ECTS.
- UE validée si moyenne ≥ 10. « À surveiller » = moyenne actuelle sous 10 mais 10 encore atteignable.
- Saisie bornée entre 0,5 et 20.
- La note de rattrapage remplace l'ancienne.
