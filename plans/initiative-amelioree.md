# Initiative Améliorée : version française et locale

Fork d'Improved Initiative (MIT) pour un usage en local, en français, par un MJ en présentiel.

## Étape 1 : serveur local et lanceur (validée le 29/11/2026)

- [x] `HOST` : adresse d'écoute (127.0.0.1 = local, 0.0.0.0 = réseau).
- [x] Pas de base de données par défaut (`IN_MEMORY_DB=1` rétablit MongoDB en mémoire).
- [x] Pas de téléchargement de MongoDB à l'installation (`config.mongodbMemoryServer.disablePostinstall`).
- [x] Script `copy-fonts` compatible Windows.
- [x] Lanceur Windows (`lanceur/Lanceur.cs`) : Activation locale / réseau / Arrêter, voyant d'état.
- [x] `Installer.bat` : npm install, build, compilation du lanceur.
- [x] Validation sur le PC de l'utilisateur.

## Étape 2 : interface en français (en cours)

Choix : traduction à l'affichage, sans modifier les 164 composants (fusion facile des mises à jour
d'Improved Initiative, risque de compilation minimal).

- `client/Traduction/Dictionnaire.ts` : termes anglais -> français (vocabulaire officiel D&D 5e) et
  motifs pour les messages contenant des noms ou des nombres.
- `client/Traduction/TraduireInterface.ts` : MutationObserver qui traduit les textes et attributs
  (placeholder, title, aria-label, alt) correspondant exactement à une entrée. N'altère jamais les
  données ni les champs de saisie. Masque aussi la bannière Epic et le bouton de connexion Patreon.
- Branché au début de `window.onload` (`client/Index.ts`).
- [ ] Validation à l'écran, puis relevé des textes restés en anglais.

## Étape 3 : contenus (en cours)

- [x] Chargement hors ligne des règles de base (ogl_creatures.json, ogl_spells.json) côté client.
- [x] Mécanisme de traduction côté serveur (`traductions/*.fr.json`, identifiants stables, recherche FR/EN).
- [x] Monstres FP 0 à 4 : 205 fiches (lots contrôlés automatiquement).
- [x] Monstres FP 5 et plus (112 fiches) : les 317 monstres sont traduits.
- [x] Sorts de niveau 0 à 4 : 200 fiches (`traductions/sorts.fr.json`, lots contrôlés automatiquement).
- [x] Sorts de niveau 5 et plus (119 fiches) : les 319 sorts sont traduits.
- [x] Liens vers les sorts compatibles avec les noms accentués (`concatenatedStringRegex`).

## Étape 4 : livres de consultation

- [x] Livre des monstres et Livre des sorts en bas du menu (`client/Livres/`) : liste à gauche, fiche en
  grand à la place des colonnes de combat, aucun ajout à la rencontre. Un sort cliqué dans une fiche
  s'ouvre dans le Livre des sorts.
- [ ] Validation à l'écran.
