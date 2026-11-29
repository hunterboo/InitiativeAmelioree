# Traductions du contenu (monstres et sorts)

Les fichiers anglais d'origine (`ogl_creatures.json`, `ogl_spells.json`) ne sont pas modifiés. Au démarrage,
le serveur remplace chaque fiche par sa version française si elle existe :

- `creatures.fr.json` : profils traduits, indexés par nom anglais (205 monstres de FP 0 à 4).
- `sorts.fr.json` : sorts traduits (à venir).

L'identifiant d'une fiche reste celui du nom anglais : les rencontres déjà enregistrées retrouvent leurs
créatures. La recherche fonctionne avec le nom français comme avec le nom anglais.

## Corriger une traduction

1. Modifier le texte dans `lots/creatures/frNN.txt` (une fiche commence par `### Nom anglais => Nom français`,
   puis une ligne par trait `[T]`, action `[A]`, réaction `[R]` ou action légendaire `[L]` : `Nom :: Texte`).
2. Lancer `python outils/assembler.py` : il vérifie que les formules de dés et les bonus au toucher sont
   identiques à l'anglais, qu'il ne reste aucune distance en pieds, puis régénère `creatures.fr.json`.

Les champs à formules (type, CA, vitesses, sens, langues, compétences, dégâts) sont traduits automatiquement
par `outils/champs_structures.py`.

## Dictionnaire de l'interface

`outils/termes.py` contient les libellés de l'interface ; `python outils/generer.py` régénère
`client/Traduction/Dictionnaire.ts`.
