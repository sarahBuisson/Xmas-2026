# Plan – Christmas 2026 (jeu R3F : panier + objets qui tombent)

Ordre non décidé : chaque incrément est indépendant. Statut : ☐ à faire / ◐ en cours / ☑ fait.
Fait en local : panier contrôlable + objets qui tombent.

## Incréments
### 1. Système de niveaux ☑
Selon le niveau atteint, tout change :
- Décor différent
- Musique différente
- Panier différent
- Objets qui tombent différents
- Niveaux en nombre fixe, définis à la main par vous dans un fichier JSON (contenu à définir plus tard)
- Contenu prévu :
  - Niveau 1 : panier = paquet cadeau ouvert, zone interne = cube, objets = divers jouets
  - Niveau 2 : panier = traîneau du Père Noël, objets = divers cadeaux (chargement du traîneau)
  - Niveau 3 : panier = chaussette, objets = bonbons (remplir la chaussette)
- Avant chaque niveau, une phrase propre à ce niveau s'affiche (texte stocké dans le JSON du niveau)
- Le JSON d'un niveau pourra regrouper décor, musique, panier, objets et mélodie (cf. incrément 3)
- Trois niveaux configurés dans `src/config/levels.json` avec ambiance, panier, objets, phrase d'introduction et motif musical distincts
- Une boucle musicale synthétisée en Web Audio joue le motif défini dans le JSON
- Passage au niveau suivant après 45 secondes (durée configurable par niveau); écran de fin après le troisième niveau
- Idées :

### 2. Silhouette d'avertissement + orientations aléatoires ☑
- Silhouette de l'objet projetée au sol, qui grandit avant la chute (indique où il tombera)
- Elle suit la forme et la rotation réelles de l'objet
- Elle apparaît toute petite au moment où l'objet apparaît, puis grandit pendant la chute
- Les objets apparaissent à 12 unités de haut pour prolonger leur chute
- Orientation aléatoire de chaque objet
- La silhouette reprend le modèle et la rotation physique de l'objet; les modèles varient selon le niveau
- Idées :

### 3. Chute selon une mélodie ☑
- Les objets apparaissent selon une mélodie stockée dans les données du niveau
- La note correspondante est jouée quand l'objet est ramassé
- Chaque niveau définit les notes et les couloirs d'apparition; une note manquée est sautée
- Lien avec l'incrément 1 (niveaux)
- Format suggéré : JSON `[{ "time": 0.5, "note": "C4", "duration": 0.25, "lane": 2 }, ...]` (`lane` optionnelle = position d'apparition), éditable à la main et versionné dans chaque niveau
- Alternative : importer un fichier MIDI et le convertir en JSON avec `@tonejs/midi`
- Lecture des notes avec Tone.js
- À EXPÉRIMENTER (2 variantes pour une note non ramassée, à comparer) :
  - A : la note est sautée (silence)
  - B : la note est jouée à la place de la suivante
- Idées :

### 4. Panier complexe (2 parties) ☑
- Partie extérieure : pousse les objets en contact, sans les attraper
- Partie intérieure : attrape les objets
  - Forme géométrique simple (cylindre, demi-sphère…), visible uniquement en mode debug
  - Les objets qui tombent dedans continuent à bouger et s'entrechoquent, mais ne peuvent pas en sortir
- Physique Rapier (`@react-three/rapier`); l'affichage des colliders intérieurs se bascule avec F3
- Idées :

### 5. Rebonds entre objets ☑
- Les objets qui tombent rebondissent les uns sur les autres
- Lien avec l'incrément 4 (même moteur physique)
- Restitution physique des objets augmentée pour rendre les rebonds visibles
- Idées :

### 6. Mode debug ☑
- Formes de collision visibles (intérieur du panier, cf. incrément 4)
- FPS, réglage de la gravité
- Affichage Rapier et réglage de la gravité disponibles avec F3
- Idées :

### 7. Power-ups ☐
- Aimant, panier plus grand, ralenti, bouclier
- Idées :

### 8. Objets pièges ☐
- Charbon, boule qui explose et repousse le panier
- Idées :

### 9. Feedback visuel ☑
- Particules et flash en forme de l'objet au ramassage
- Effet visuel sur les combos
- Éclat de particules, halo de l'objet attrapé et animation du combo au ramassage
- Idées :

### 10. Score ☑
- Calcul du score, combos et multiplicateurs
- Meilleur score
- 100 points par prise, combo dans les 3 secondes, multiplicateur +1 tous les 5 objets; meilleur score sauvegardé localement
- Idées :

### 11. Fin de niveau : pluie finale + écran de score ☑
- À la fin d'un niveau, une pluie d'objets tombe d'un coup (purement visuelle, ne compte pas dans le score)
- Une fois la chute terminée, une fenêtre affiche le détail du calcul du score
- Liens : incréments 1 (niveaux), 10 (score), 5 (rebonds)
- La pluie dure jusqu'à la fin de la chute, puis les résultats détaillés permettent de continuer ou de rejouer
- Idées :

### 12. Génération d'objets 3D depuis un SVG ☐
- À partir d'un fichier SVG contenant plusieurs formes ou groupes distincts
- Génération d'un objet 3D pour chaque forme ou groupe
- Idées :

### 13. Remplissage liquide du panier ☑
- Pour certains niveaux, il faut ramasser des gouttes de liquide
- Un objet à l'intérieur du panier imite le liquide et grandit peu à peu à mesure que le panier se remplit
- Lien avec l'incrément 4 (zone intérieure du panier) et 1 (niveaux)
- Idées :

### 14. Surface du liquide épousant les objets ☑
- Chaque objet devient invisible en entrant dans le panier
- Les points de la face supérieure du liquide sont à la hauteur de l'objet le plus haut empilé sous chaque point
- Lien avec l'incrément 13 (remplissage liquide)
- En mode debug, les objets restent visibles dans le liquide
- Lien avec l'incrément 6 (mode debug)
- Idées :
