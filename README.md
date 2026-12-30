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
4. Nouvelle partie : attrapez les objets en chute pour marquer des points. Chaque niveau dure 30 secondes et se termine par une pluie d'objets. Les niveaux sont configurés dans `src/config/levels.json`, avec un décor, un panier, des objets et un motif musical différents. Lancez chaque niveau depuis son écran d'introduction; une fois le dernier terminé, consultez votre score et rejouez ou retournez au menu. Les objets ratés restent au sol, peuvent etre pousses hors du terrain et disparaissent lorsque leur nombre devient trop important.

En arrière-plan du titre et du menu, des lots d'objets de chaque niveau défilent continuellement. Pour activer le flou des objets éloignés, définir `MENU_BACKGROUND_BLUR_ENABLED` à `true` dans `src/App.tsx` ; il est désactivé par défaut.

Une version synthétisée au carillon de « Vive le vent » accompagne le titre et les menus en boucle, sans interruption entre les deux écrans. Si le navigateur bloque la lecture automatique, la musique démarre à la première interaction. Elle s'arrête dès l'entrée sur la page du niveau, avant sa musique.

Dans le niveau Boule de neige, chaque boule attrapée agrandit le panier, tandis que les carottes, chapeaux, écharpes, têtes et bras en branches restent collés à sa surface et tournent avec lui lorsqu'il roule. Les boules ratées s'accumulent au sol et les déplacements laissent des traces persistantes dans la neige. La surface déformée est visuelle : les collisions avec le sol restent planes.

Le mode souris est sélectionné par défaut sur ordinateur et le mode tactile sur mobile ; le sélecteur permet aussi de choisir le clavier avant la première partie. En mode clavier, déplacez le panier avec les flèches ou ZQSD ; le mouvement suit l'orientation de la caméra. Faites glisser la souris pour tourner la vue et utilisez la molette pour zoomer. Appuyez sur F3 pour afficher les colliders de la zone intérieure.

Depuis le menu, « Choisir un niveau » permet de commencer directement au niveau de son choix. « Nouvelle Partie » démarre toujours au premier niveau.

Chaque niveau choisit la forme de son terrain dans `src/config/levels.json` avec `fieldShape` : `square` pour un carré ou `circle` pour un cercle.

Le message affiché avant la liste des objets attrapés se configure pour chaque niveau avec `completionMessage`.

Le décor de chaque niveau est défini dans `scenery` : `floor` choisit le sol (`default`, `tablecloth` ou `snow`), `wall` les objets disposés sur deux cercles (`silhouette`, `tree`, `house`), et `sky` les objets du ciel (`star`, `moon`). `obstacles` contient les types d'obstacles placés aléatoirement avant le départ (actuellement `champagneGlass`) ; une liste vide désactive les obstacles. Ils bloquent le panier et interagissent avec les objets en chute.

Les illustrations de `src/assets/objets-noel.svg` sont aussi disponibles dans `wall` et `sky` : `svgStar`, `svgMoon`, `svgCloud`, `svgHouse`, `svgSantaHouse`, `svgTree`, `svgChristmasTree`, `svgCupboard`, `svgWindow`, `svgSilhouette`, `svgTable` et `svgArmchair`. Elles sont affichées comme des images plates ; les décors existants restent disponibles. La disposition en grille du SVG est utilisée pour isoler chaque illustration.

Le paquet cadeau possède deux rabats ouverts. Le four possède quatre ouvertures rondes par lesquelles les objets peuvent entrer.

Les niveaux utilisent des airs de Noël traditionnels, dont « Vive le vent », « Mon beau sapin » et « Douce nuit ». La mélodie commence sur l'écran de présentation et la partie peut démarrer sans attendre sa fin. Si le navigateur bloque la lecture automatique, elle commence à la prochaine interaction avec le bouton de démarrage. Chaque objet attrapé ou tombé au sol joue la note suivante : les notes manquées utilisent un autre instrument. Un objet ramassé après être tombé ne rejoue pas sa note.
Chaque niveau choisit aussi son instrument synthétisé avec `music.instrument` dans `src/config/levels.json` : `flute`, `bell`, `carillon`, `musicBox`, `trumpet`, `clarinet`, `guitar`, `violin` ou `celesta`.

Le champ `ambience` choisit le fond sonore du niveau : `water`, `crowd`, `fire` ou `wind`. Il commence au démarrage de la partie et s'arrête à la fin du niveau ou lorsqu'on quitte la partie. Les enregistrements distribués avec le jeu sont sous [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) :

- `crowd.mp3` : [Busy Room Ambience](https://freesound.org/people/Breviceps/sounds/457043/), Breviceps.
- `fire.mp3` : [Fireplace Fire Crackling](https://freesound.org/people/RyanKingArt/sounds/717579/), RyanKingArt.
- `wind.mp3` : [Winter wind](https://freesound.org/people/Elanor1995/sounds/688841/), Elanor1995.
- `water.mp3` : [Relaxing, Mountains, Rivers, Streams, Running Water](https://freesound.org/people/INNORECORDS/sounds/469009/), INNORECORDS.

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
