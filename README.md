# lcharvol.github.io

Mon site : https://lcharvol.github.io/

[![La page d'accueil : six projets emboîtés comme des tétrominos](home/partage.png)](https://lcharvol.github.io/)

La page d'accueil est un [Fillit](https://github.com/Lcharvol/Fillit) résolu. Six projets, six tétrominos, un rectangle rempli sans tourner une seule pièce. Le bouton « Réagencer les pièces » passe à la solution suivante : il y en a 12 en 6 × 4 sur ordinateur, et 8 en 4 × 6 sur téléphone.

## Les jeux

- [2048](https://lcharvol.github.io/2048/2048.html) : flèches du clavier, ou balayage du doigt
- [Tetris](https://lcharvol.github.io/tetris/tetris.html) : flèches du clavier, ou boutons à l'écran

Tous deux codés en 2017, en JavaScript sans bibliothèque.

## Lancer le site en local

Pas de dépendance ni d'étape de build :

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000.

## Organisation

| Dossier | Contenu |
|---|---|
| `index.html`, `home/` | La page d'accueil. Le solveur est dans `home/solveur.js` |
| `2048/`, `tetris/` | Les deux jeux |
| `jeux/` | Le style et les contrôles tactiles communs aux jeux |
| `gontran/` | La page de Gontran, générée ailleurs : ne pas la modifier ici |

Chaque push sur `master` met le site en ligne.

## Ajouter ou changer une pièce

Dans `index.html`, chaque projet porte sa forme dans `data-shape` (`###/..#` pour un J) et sa position de départ dans `--x`, `--y` (ordinateur) et `--mx`, `--my` (téléphone). Les six formes doivent pouvoir remplir les deux rectangles, sinon le plateau n'a aucune solution.
