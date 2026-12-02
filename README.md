# N reines : placement de caméras (Sujet D)

Projet final d'algorithmie comparative. On place N caméras sur un parking de
N × N places, une par ligne, sans que deux caméras partagent une colonne ou
une diagonale. C'est le problème des N reines.

Le même programme est écrit en **C** et en **JavaScript (Node)**, avec deux
approches :

| Nom à taper | Approche |
|---|---|
| `naif` | backtracking naïf (fiche E1) |
| `tableaux` | backtracking avec tableaux d'occupation (fiche E2) |

Les deux approches font la même recherche, dans le même ordre : elles
affichent donc la même solution et le même nombre de nœuds. Seule la façon
de savoir si une case est libre change, et `tableaux` est plus rapide.

## Avancement dans la roadmap

| Étape | Contenu | État |
|---|---|---|
| 0 | Installer et ranger (dossiers, kit) | validée |
| 1 | Le programme vide qui dit non (lecture des arguments) | validée |
| 2 | Backtracking naïf en C | validée |
| 3 | Backtracking naïf en JavaScript | validée |
| 4 | Backtracking avec tableaux d'occupation | validée |
| 5 | Les tests | validée |
| 6 | Les mesures | à faire |
| 8 | L'optimisation | à faire |
| 9 | Le rapport | à faire |
| 10 | L'oral | à faire |

## Les fichiers à lire

```
c/reines.c             le programme en C
javascript/reines.js   le même programme en JavaScript
tests/cas_tests.txt          les cas de test, C contre JavaScript
tests/cas_entre_algos.txt    les cas de test, naïf contre tableaux
```

Les deux programmes ont les mêmes fonctions, dans le même ordre :
`attaquee`, `placer_naif`, `placer_tableaux`, `lire_n`, puis le programme
principal. En JavaScript, les noms s'écrivent `placerNaif`, `placerTableaux`
et `lireN`. On peut lire les deux fichiers côte à côte.

Le reste vient du kit du professeur : `c/commun.c`, `c/commun.h`,
`c/exemple.c`, `c/lanceur_memoire.c`, `scripts/`, `exemple/`.
Son mode d'emploi est dans `docs/kit_README.md`.

## Compiler

Depuis le dossier principal du projet :

```
make -C c
```

Sans `make`, depuis le dossier `c/` :

```
gcc -std=c11 -O2 -Wall -Wextra -o reines reines.c commun.c
```

Le JavaScript ne se compile pas.

## Lancer

```
c/reines naif 8                        cherche un placement
c/reines naif 8 tout                   compte tous les placements
c/reines tableaux 8                    même chose avec les tableaux d'occupation
node javascript/reines.js naif 8
node javascript/reines.js tableaux 8 tout
```

Exemple :

```
$ c/reines naif 4
SOLUTION 1 3 0 2
NOEUDS 8
TEMPS_MS 0.001
```

`SOLUTION 1 3 0 2` veut dire : caméra de la ligne 0 en colonne 1, ligne 1 en
colonne 3, ligne 2 en colonne 0, ligne 3 en colonne 2.

Une mauvaise entrée (`0`, `-3`, `abc`, `8.5`, `8abc`, une option autre que
`tout`) affiche `ERREUR ...` et le programme s'arrête avec le code 1.
N est limité à 1000.

## Tester

C contre JavaScript :

```
python3 scripts/comparer.py --cmd1 "c/reines" --cmd2 "node javascript/reines.js" --cas tests/cas_tests.txt
```

Naïf contre tableaux, en C puis en JavaScript :

```
python3 scripts/comparer.py --cmd1 "c/reines naif" --cmd2 "c/reines tableaux" --cas tests/cas_entre_algos.txt
python3 scripts/comparer.py --cmd1 "node javascript/reines.js naif" --cmd2 "node javascript/reines.js tableaux" --cas tests/cas_entre_algos.txt
```

Le script lance les deux commandes sur chaque ligne du fichier de cas et
vérifie qu'elles affichent exactement la même chose.
Résultats attendus : `47 cas identiques sur 47`, puis `25 cas identiques sur 25` deux fois.
