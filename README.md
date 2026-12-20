# Electron Three Boilerplate

Boilerplate React + Three.js en TypeScript pour demarrer rapidement un prototype gameplay.

## Stack

- React + Vite + TypeScript
- Three.js + `@react-three/fiber` + `@react-three/drei`
- Post-processing: `@react-three/postprocessing` + `postprocessing`
- Desktop packaging: Electron + electron-builder

## Structure

```text
src/
  App.tsx
  components/
    gameplay/
    menu/
    ui/
  services/
    game/
    storage/
    utils/
  config/
  types/
  utils/
```

## Flux UI par defaut

1. Ecran titre
2. Menu 3D avec hover (souris + clavier)
3. Surcouche 2D "Regles"
4. Nouvelle partie : attrapez les objets en chute pour marquer des points. Les niveaux sont configurés dans `src/config/levels.json`, avec un décor, un panier, des objets et un motif musical différents. Lancez chaque niveau depuis son écran d'introduction; une fois le dernier terminé, consultez votre score et rejouez ou retournez au menu. Les objets ratés restent au sol, peuvent etre pousses hors du terrain et disparaissent lorsque leur nombre devient trop important.

Dans le niveau Boule de neige, chaque boule attrapée agrandit le panier, tandis que les carottes, chapeaux et écharpes restent collés à sa surface et tournent avec lui lorsqu'il roule. Les boules ratées s'accumulent au sol et les déplacements laissent des traces persistantes dans la neige. La surface déformée est visuelle : les collisions avec le sol restent planes.

Dans la partie, deplacez le panier avec les fleches ou ZQSD ; le mouvement suit l'orientation de la camera. Faites glisser la souris pour tourner la vue et utilisez la molette pour zoomer. Appuyez sur F3 pour afficher les colliders de la zone intérieure.

Depuis le menu, « Choisir un niveau » permet de commencer directement au niveau de son choix. « Nouvelle Partie » démarre toujours au premier niveau.

Chaque niveau choisit la forme de son terrain dans `src/config/levels.json` avec `fieldShape` : `square` pour un carré ou `circle` pour un cercle.

Le décor de chaque niveau est défini dans `scenery` : `floor` choisit le sol (`default`, `tablecloth` ou `snow`), `wall` les objets disposés sur deux cercles (`silhouette`, `tree`, `house`), et `sky` les objets du ciel (`star`, `moon`). `obstacles` contient les types d'obstacles placés aléatoirement avant le départ (actuellement `champagneGlass`) ; une liste vide désactive les obstacles. Ils bloquent le panier et interagissent avec les objets en chute.

Les illustrations de `src/assets/objets-noel.svg` sont aussi disponibles dans `wall` et `sky` : `svgStar`, `svgMoon`, `svgCloud`, `svgHouse`, `svgSantaHouse`, `svgTree`, `svgChristmasTree`, `svgCupboard`, `svgWindow`, `svgSilhouette`, `svgTable` et `svgArmchair`. Elles sont affichées comme des images plates ; les décors existants restent disponibles. La disposition en grille du SVG est utilisée pour isoler chaque illustration.

Le paquet cadeau possède deux rabats ouverts. Le four possède quatre ouvertures rondes par lesquelles les objets peuvent entrer.

Les niveaux utilisent des airs de Noël traditionnels, dont « Vive le vent », « Mon beau sapin » et « Douce nuit ». Chaque objet ramassé joue la note suivante ; si un objet est manqué, la note attend le prochain ramassage.
Chaque niveau choisit aussi son instrument synthétisé avec `music.instrument` dans `src/config/levels.json` : `flute`, `bell`, `musicBox`, `trumpet`, `clarinet`, `guitar` ou `celesta`.

## Commandes

```bash
npm install
npm run dev
npm run build:web
npm run dist:win
npm run test:relief
```

Les tests du relief SVG et des biscuits utilisent Chromium via Playwright. Si le navigateur est absent, installez-le avec `npx playwright install chromium`.

## CI/CD

Workflow: `.github/workflows/ci.yml`

- Trigger auto: `push` sur `main`
- Trigger manuel: `workflow_dispatch`
- Job web: build + deploy GitHub Pages
- Job Windows: build `.exe` portable et upload artifact
- Retention: les 3 derniers artifacts `win-portable-main-*` sont conserves
- Exclusion retention: artifacts `release-win-*`

## Alias imports

- `@components/*`
- `@services/*`
- `@config/*`
- `@models/*` (types de données)
- `@utils/*`

## Notes

- Le portable `.exe` n'est pas signe (MVP), Windows peut afficher SmartScreen.
- `ElectronFileAdapter` est un stub pour future persistance desktop par IPC.
