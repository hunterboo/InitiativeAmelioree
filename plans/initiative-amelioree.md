# Initiative Améliorée : version française et locale

Fork d'Improved Initiative (MIT) pour un usage en local, en français, par un MJ en présentiel.

## Étape 1 : serveur local et lanceur (en cours)

- [x] `HOST` : adresse d'écoute (127.0.0.1 = local, 0.0.0.0 = réseau).
- [x] Pas de base de données par défaut (`IN_MEMORY_DB=1` rétablit MongoDB en mémoire).
- [x] Pas de téléchargement de MongoDB à l'installation (`config.mongodbMemoryServer.disablePostinstall`).
- [x] Script `copy-fonts` compatible Windows.
- [x] Lanceur Windows (`lanceur/Lanceur.cs`) : Activation locale / réseau / Arrêter, voyant d'état.
- [x] `Installer.bat` : npm install, build, compilation du lanceur.
- [ ] Validation sur le PC de l'utilisateur.

## Étape 2 : interface en français

À cadrer : 164 fichiers `.tsx` sans système de traduction. Piste : un dictionnaire de chaînes
centralisé, appliqué écran par écran (combat d'abord, puis bibliothèque, puis réglages).

## Étape 3 : contenus (plus tard)

Monstres et sorts : traduction à la demande (PNJ du MJ et leurs sorts), la bibliothèque OGL complète
éventuellement ensuite.
