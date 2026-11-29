# Initiative Améliorée

Version française et locale d'[Improved Initiative](https://github.com/cynicaloptimist/improved-initiative),
le suivi de combat pour D&D 5e d'Evan Bailey (licence MIT, conservée dans le fichier `license`).

Elle tourne sur votre propre PC, sans compte et sans internet pendant la partie. Les données (monstres,
rencontres, héros) restent dans le navigateur, comme sur le site officiel.

## Installation (une seule fois par PC)

1. Installer **Node.js** (version LTS) depuis https://nodejs.org, options par défaut.
2. Récupérer ce dépôt (Visual Studio : **Git > Cloner**, ou télécharger le ZIP depuis GitHub).
3. Double-cliquer sur **`Installer.bat`**. Il faut internet pour cette étape (quelques minutes) :
   il installe les dépendances, construit l'application et compile le lanceur.

Après une mise à jour du dépôt (**Git > Tirer**), relancer `Installer.bat`.

## Utilisation

Double-cliquer sur **`Serveur InitiativeAmelioree.exe`** :

| Bouton | Effet |
| --- | --- |
| **Activation locale** | Le site n'est accessible que depuis ce PC : http://localhost:8080 |
| **Activation réseau** | Accessible aussi depuis une tablette, un téléphone ou un autre PC du même réseau, à l'adresse affichée (ex. http://192.168.1.20:8080) |
| **Arrêter** | Coupe le serveur (il s'arrête aussi en fermant la fenêtre) |

Le voyant indique l'état : gris = arrêté, orange = démarrage, vert = local, bleu = réseau.

- La première activation réseau, Windows demande l'autorisation pour « Node.js » dans le pare-feu :
  cocher **Réseaux privés** et accepter.
- Le port (8080 par défaut) se change dans la fenêtre quand le serveur est arrêté.
- Les données sont liées à l'adresse utilisée : `localhost:8080` et `192.168.1.20:8080` sont vues par le
  navigateur comme deux sites différents. Utilisez toujours la même adresse sur un appareil donné, et
  passez par **Settings > Account > Export / Import** pour transférer vos données.

## Livre des monstres et Livre des sorts

En bas du menu de gauche, sous un séparateur, deux livres de consultation :

- **Livre des monstres** : la liste des créatures (même filtre et mêmes regroupements que « Ajouter des
  combattants ») ; un clic sur un monstre affiche sa fiche en grand, sans l'ajouter au combat.
- **Livre des sorts** : même principe pour les sorts. Le bouton dossier les regroupe par niveau, école,
  classe ou type de dégâts ; un sort disponible pour plusieurs classes apparaît dans chacune. Le filtre
  accepte aussi un type de dégâts (« feu », « acide »…).

Dans une fiche, un clic sur un nom de sort ouvre ce sort dans le Livre des sorts, et un clic sur une
formule de dés lance les dés. La rencontre continue en arrière-plan : cliquer de nouveau sur le livre
(ou sur la croix) revient au combat.

## Traduction de l'interface

Les libellés de l'interface sont dans **`client/Traduction/Dictionnaire.ts`** : texte anglais à gauche,
traduction à droite. Pour changer un mot, modifiez la partie droite puis relancez `Installer.bat`.
Un texte resté en anglais n'a pas encore d'entrée : il suffit d'en ajouter une (le texte anglais doit
être recopié exactement).

## Différences avec la version officielle

- Pas de base de données ni de compte Patreon : tout reste dans le navigateur.
- Le contenu Open5e (monstres tiers chargés depuis internet) est désactivé pour fonctionner hors ligne.
  Les monstres et sorts OGL intégrés restent disponibles.
- Le serveur écoute sur l'adresse choisie par le lanceur (variable `HOST`).
- L'interface est traduite en français ; la bannière d'abonnement et le bouton Patreon sont masqués.
- Les 317 monstres et 319 sorts des règles de base traduits en français (voir `traductions/LISEZ-MOI.md`).
- Livre des monstres et Livre des sorts (consultation).
