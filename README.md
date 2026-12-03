# Gilded Rose — TypeScript

Ma solution au [Gilded Rose Refactoring Kata](https://github.com/emilybache/GildedRose-Refactoring-Kata) :
reprendre un code legacy sans le casser, le rendre lisible, puis y ajouter les objets « Conjured ».

## Lancer le projet

Prérequis : Node.js 22 ou plus récent.

```sh
npm install
npm test               # tests unitaires et golden master, avec la couverture
npm run test:mutation  # tests de mutation (Stryker), rapport HTML dans reports/mutation
```

## Démarche

Règle de base : ne jamais modifier le code sans filet de sécurité. L'historique Git suit cette
progression, un commit par étape, avec des tests au vert à chaque fois :

1. **Nettoyage** : un seul framework de test (Jest), TypeScript à jour.
2. **Golden master** : des tests d'approbation enregistrés sur le code d'origine, avant toute
   modification. Une simulation de 30 jours, plus toutes les combinaisons de nom, `sellIn` et
   `quality` aux valeurs limites (450 cas). Ils couvrent 100 % des lignes et des branches du code
   d'origine.
3. **Tests unitaires** : une règle métier par test, lisibles comme une spécification.
4. **Refactoring simple** : variable locale, constantes nommées, égalité stricte.
5. **Refactoring de structure** : une fonction de mise à jour par catégorie d'objet.
6. **Fonctionnalité Conjured**, tests écrits d'abord. Le golden master a été mis à jour
   volontairement, et seules les lignes « Conjured Mana Cake » ont changé.
7. **Tests de mutation** avec Stryker, pour vérifier que les tests détectent vraiment les erreurs.
8. **CI GitHub Actions** : tous les tests sont relancés à chaque push.

## Architecture

```
app/
  gilded-rose.ts       Item (inchangée) et GildedRose, qui applique la bonne règle à chaque objet
  item-updaters.ts     les règles métier, une fonction par catégorie d'objet
test/jest/
  gilded-rose.spec.ts  tests unitaires, un par règle métier
  approvals.spec.ts    golden master
```

- `GildedRose.updateQuality()` parcourt l'inventaire et applique à chaque objet la règle renvoyée
  par `updaterFor(item)`.
- Les limites de qualité (0 et 50) sont gérées à un seul endroit : `increaseQuality` et
  `decreaseQuality`.
- Objets normaux et Conjured partagent la même règle : `degradingBy(1)` et `degradingBy(2)`.
  « Deux fois plus vite » se lit directement dans le code.
- Ajouter une catégorie revient à écrire une fonction et à l'ajouter dans la table, sans toucher au
  reste.

J'ai choisi des fonctions plutôt qu'une hiérarchie de classes : la classe `Item` ne peut pas être
modifiée, et pour cinq comportements simples, des fonctions restent plus légères et aussi faciles à
tester.

## Décisions et points à valider avec le métier

La spécification laisse quelques zones floues. J'ai gardé le comportement existant chaque fois
qu'aucun changement n'était demandé :

- **Classe `Item`** : non modifiée, comme l'exige la consigne.
- **Reconnaissance des objets** : Aged Brie, Sulfuras et Backstage passes sont reconnus par leur nom
  exact, comme dans le code d'origine. Un autre concert que « TAFKAL80ETC » serait donc traité comme
  un objet normal. Point à valider.
- **Conjured** : reconnu par le préfixe `Conjured`, quel que soit le produit. Il perd 2 de qualité
  par jour, puis 4 une fois la date dépassée, sans descendre sous 0. Un « Conjured Aged Brie »
  serait traité comme un objet Conjured. Point à valider.
- **Qualité supérieure à 50 au départ** : elle n'est pas ramenée à 50 (comportement d'origine).
  Seul Sulfuras est censé valoir 80.
- **Données invalides** (une qualité négative par exemple) : comportement d'origine conservé, sans
  validation, puisque `Item` ne peut pas évoluer.

## Qualité

- Couverture : 100 % des lignes et des branches.
- Score de mutation : environ 95 %. Les 3 mutants survivants sont équivalents : ils ne changent
  aucun résultat pour des données valides (qualité entre 0 et 50).

## Pistes pour la suite

- Trancher avec le métier les points listés ci-dessus.
- Valider les données à l'entrée de `GildedRose` (qualité entre 0 et 50, Sulfuras à 80).
- Si le catalogue grossit, sortir la correspondance nom → catégorie dans une configuration.
