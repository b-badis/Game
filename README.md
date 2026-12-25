# Safari Malin 🦊

Jeu éducatif Android pour enfants d'environ 5 ans, en français et en arabe standard, entièrement guidé par la voix (aucune lecture nécessaire).
Fonctionne hors ligne, sans publicité, sans achat. Internet sert uniquement aux mises à jour, depuis l'espace parents.

**Installer :** copier `dist/SafariMalin.apk` sur le téléphone ou la tablette (Android 7 ou plus), l'ouvrir et accepter l'installation.

## Contenu
| Île | Jeux |
|---|---|
| Mots | premiers sons, rimes et syllabes à l'oreille ; lettres, premiers mots ; vocabulaire en français et en arabe |
| Énigmes | suites logiques (images, tailles, couleurs, quantités), l'intrus, paires (image, ombre, nombre et points), grille magique, formes et puzzles, le chemin (guider le renard avec des flèches) |
| Nombres | compter, comparer et ranger, additions, soustractions et nombre manquant, train des nombres (jusqu'à 100), multiplication (paquets → lignes → tables → partage), « Trouve x » (balance → égalités → lettre x) |
| Couleurs | ballons, atelier de mélanges (15 recettes, teintes claires et foncées), tri par couleur et par famille, mélodie (mémoire) |
| Animaux | ombres, cris, repas, maisons |
| Ma journée | émotions, moments de la journée et heure, marchand (payer, rendre la monnaie) |

- Défi du jour : trois questions de trois îles différentes, choisies là où l'enfant réussit le moins, puis un cadeau.
- Chaque carte a un haut-parleur qui dit le nom du jeu ; le jeu le moins avancé de l'île brille.
- 26 jeux × 20 niveaux, avec de nouvelles règles au fil des niveaux ; la difficulté monte ou descend selon la réussite.
- Mini-leçon animée à chaque nouvelle notion : le renard explique, montre un exemple, puis l'enfant joue (toucher l'écran pour passer).
- La première question d'une partie révise le niveau précédent.
- Mon atelier (monde Couleurs) : peinture libre avec 5 pots. L'enfant verse, mélange au doigt et remplit un carnet de 19 couleurs, qu'il peut rejouer. Recettes : `LAB` dans `js/data.js` ; animation : `js/vat.js`.
- Une mémoire par joueur évite de reposer les questions récentes.
- Récompenses : étoiles, cadeaux, collection de 60 animaux (avec une anecdote parlée), parc à décorer.
- Jusqu'à 4 joueurs. Espace parents (protégé par une multiplication) : temps de jeu quotidien, musique, niveaux, progression.

## Développement
Le jeu est en HTML/CSS/JS sans dépendance (`app/src/main/assets/www`), affiché par une seule activité Java.

```sh
./gradlew assembleRelease                      # APK (signé si keystore.properties est présent)
(cd app/src/main/assets/www && python3 -m http.server 8123) &
node tools/fuzz.js                             # tous les jeux × niveaux × 3 formats d'écran
node tools/bot.js /tmp/captures 800 360 1      # joue chaque jeu jusqu'au bout
node tools/juste.js                            # vérifie les réponses des jeux de nombres
node tools/juste2.js                           # vérifie les mots, heures, prix, émotions et chemins
node tools/defi.js                             # joue le défi du jour dans les deux langues
node tools/labo.js                            # atelier : toutes les combinaisons, affichage, touchers au hasard
node tools/repet.js                            # compte les questions répétées
```
`LANGUE=ar` devant `node tools/bot.js` ou `node tools/screens.js` teste le jeu en arabe. La table des niveaux est en tête de chaque jeu (`js/games.js`, `js/games2.js`).

Textes parlés : `js/data.js` (français) et `js/data-ar.js` (arabe vocalisé) ; `js/data-plus.js` contient les nouveaux jeux, les deux langues côte à côte. Les voix sont créées et contrôlées par `tools/build_voices.py` ;
en arabe, l'outil vérifie aussi que la fin des mots est bien prononcée. Après avoir changé un texte, supprimer le `.ogg` concerné et relancer l'outil.

Pour qu'une mise à jour s'installe par-dessus l'ancienne version, l'APK doit être signé avec **la même clé**
(`safari-malin.jks` + `keystore.properties`, à la racine, non versionnés).

**Publier une mise à jour :** augmenter `versionCode` et `versionName` dans `app/build.gradle`, lancer `tools/publier.sh "nouveautés" "الجديد"`, puis envoyer
`dist/SafariMalin.apk` et `dist/version.json` ensemble sur la branche par défaut. Les téléphones la proposent alors dans l'espace parents (`Updater.java`).
