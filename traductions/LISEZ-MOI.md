# Traductions du contenu (monstres et sorts)

Les fichiers anglais d'origine (`ogl_creatures.json`, `ogl_spells.json`) ne sont pas modifiés. Au démarrage,
le serveur remplace chaque fiche par sa version française si elle existe :

- `creatures.fr.json` : les 317 monstres traduits, indexés par nom anglais.
- `sorts.fr.json` : les 319 sorts traduits, indexés par nom anglais.

L'identifiant d'une fiche reste celui du nom anglais : les rencontres déjà enregistrées retrouvent leurs
créatures. La recherche fonctionne avec le nom français comme avec le nom anglais.

`lots/glossaire-sorts.md` liste les noms français de sorts cités dans les fiches de monstres : un sort
renommé doit l'être aussi dans ces fiches pour que les liens fonctionnent.

## Corriger une traduction

1. Modifier le texte dans `lots/creatures/frNN.txt` (une fiche commence par `### Nom anglais => Nom français`,
   puis une ligne par trait `[T]`, action `[A]`, réaction `[R]` ou action légendaire `[L]` : `Nom :: Texte`).
2. Lancer `python outils/assembler.py` : il vérifie que les formules de dés et les bonus au toucher sont
   identiques à l'anglais, qu'il ne reste aucune distance en pieds, puis régénère `creatures.fr.json`.

Pour les sorts : modifier `lots/sorts/frNN.txt` (un sort commence par `### Nom anglais => Nom français`,
puis éventuellement une ligne `M: composante matérielle`, puis la description), et lancer
`python outils/assembler_sorts.py` (mêmes contrôles : formules de dés, distances, noms en double).
L'école, les classes, le temps d'incantation, la portée et la durée sont traduits automatiquement par
`outils/sorts_structures.py`. Les noms de sorts doivent rester ceux utilisés dans les fiches de monstres
(« soins », « éclair traçant »…) pour que les liens fonctionnent.

Les champs à formules (type, CA, vitesses, sens, langues, compétences, dégâts) sont traduits automatiquement
par `outils/champs_structures.py`.

## Dictionnaire de l'interface

`outils/termes.py` contient les libellés de l'interface ; `python outils/generer.py` régénère
`client/Traduction/Dictionnaire.ts`.
