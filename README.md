# Safari Malin 🦊

Jeu éducatif Android pour enfants d'environ 5 ans, en français et en arabe standard, entièrement guidé par la voix (aucune lecture nécessaire).
Fonctionne hors ligne, sans publicité, sans achat, sans aucune permission.

**Installer :** copier `dist/SafariMalin.apk` sur le téléphone ou la tablette (Android 7 ou plus), l'ouvrir et accepter l'installation.

## Contenu
| Île | Jeux |
|---|---|
| Énigmes | suites logiques, l'intrus, paires (mémoire), grille magique (mini-sudoku en images) |
| Nombres | compter, plus ou moins, additions et soustractions, train des nombres |
| Couleurs | ballons, mélanges de peinture, tri par couleur, mélodie (mémoire) |
| Animaux | ombres, cris, repas, maisons |

- 16 jeux × 10 niveaux ; la difficulté monte ou descend selon la réussite.
- Récompenses : étoiles, cadeaux, collection de 60 animaux (avec une anecdote parlée), parc à décorer.
- Jusqu'à 4 joueurs. Espace parents (protégé par une multiplication) : temps de jeu quotidien, musique, niveaux, progression.

## Développement
Le jeu est en HTML/CSS/JS sans dépendance (`app/src/main/assets/www`), affiché par une seule activité Java.

```sh
./gradlew assembleRelease                      # APK (signé si keystore.properties est présent)
(cd app/src/main/assets/www && python3 -m http.server 8123) &
node tools/fuzz.js                             # tous les jeux × niveaux × 3 formats d'écran
node tools/bot.js /tmp/captures 800 360 1      # joue chaque jeu jusqu'au bout
```
Les textes parlés sont dans `js/data.js` ; après modification, supprimer les `.ogg` concernés et relancer `tools/build_voices.py`.

Version arabe : textes vocalisés dans `js/data-ar.js`, voix dans `voice/ar/`, créées et contrôlées par `tools/build_voices_ar.py`
(ajouter les identifiants séparés par des virgules pour refaire certaines phrases). La langue se choisit sur l'écran titre ou dans l'espace parents.
`LANGUE=ar` devant `node tools/bot.js` ou `node tools/screens.js` teste le jeu en arabe.

Pour qu'une mise à jour s'installe par-dessus l'ancienne version, l'APK doit être signé avec **la même clé**
(`safari-malin.jks` + `keystore.properties`, à la racine, non versionnés).
