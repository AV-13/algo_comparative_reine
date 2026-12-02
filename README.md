# N reines : placement de caméras (Sujet D)

Projet final d'algorithmie comparative. On place N caméras sur un parking de
N × N places, une par ligne, sans que deux caméras partagent une colonne ou
une diagonale. C'est le problème des N reines.

Le même programme est écrit en **C** et en **JavaScript (Node)**, avec trois
approches :

| Nom à taper | Approche |
|---|---|
| `naif` | backtracking naïf (fiche E1) |
| `tableaux` | backtracking avec tableaux d'occupation (fiche E2) |
| `bits` | backtracking avec masques de bits (l'optimisation, N jusqu'à 32) |

Les trois approches font la même recherche, dans le même ordre : elles
affichent donc la même solution et le même nombre de nœuds. Seule la façon
de savoir si une case est libre change : `tableaux` est plus rapide que
`naif`, et `bits` est plus rapide que `tableaux`.

## Avancement dans la roadmap

| Étape | Contenu | État |
|---|---|---|
| 0 | Installer et ranger (dossiers, kit) | validée |
| 1 | Le programme vide qui dit non (lecture des arguments) | validée |
| 2 | Backtracking naïf en C | validée |
| 3 | Backtracking naïf en JavaScript | validée |
| 4 | Backtracking avec tableaux d'occupation | validée |
| 5 | Les tests | validée |
| 6 | Les mesures | validée |
| 8 | L'optimisation (masques de bits) | validée |
| 9 | Le rapport | à faire |
| 10 | L'oral | à faire |

## Les fichiers à lire

```
c/reines.c                  le programme en C
javascript/reines.js        le même programme en JavaScript
tests/cas_tests.txt         les cas de test, C contre JavaScript
tests/cas_entre_algos.txt   les cas de test, un algorithme contre un autre
bench/                      les listes des cas à mesurer
scripts/compter_noeuds.py   relève le nombre de nœuds de chaque cas
scripts/tracer.py           trace les graphiques
results/                    les CSV, les graphiques et la description de la machine
c/vide.c, javascript/vide.js   programmes vides, pour la mémoire de base
```

Les deux programmes ont les mêmes fonctions, dans le même ordre :
`attaquee`, `placer_naif`, `placer_tableaux`, `placer_bits`, `lire_n`, puis
le programme principal. En JavaScript, les noms s'écrivent `placerNaif`,
`placerTableaux`, `placerBits` et `lireN`. On peut lire les deux fichiers
côte à côte.

Le reste vient du kit du professeur : `c/commun.c`, `c/commun.h`,
`c/exemple.c`, `c/lanceur_memoire.c`, `scripts/comparer.py`,
`scripts/mesurer.py`, `exemple/`.
Son mode d'emploi est dans `docs/kit_README.md`.

## Compiler

Depuis le dossier principal du projet :

```
make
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
c/reines bits 8                        même chose avec les masques de bits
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
N est limité à 1000, et à 32 pour `bits` (un entier a 32 bits).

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

Tableaux contre bits, en C puis en JavaScript :

```
python3 scripts/comparer.py --cmd1 "c/reines tableaux" --cmd2 "c/reines bits" --cas tests/cas_entre_algos.txt
python3 scripts/comparer.py --cmd1 "node javascript/reines.js tableaux" --cmd2 "node javascript/reines.js bits" --cas tests/cas_entre_algos.txt
```

Le script lance les deux commandes sur chaque ligne du fichier de cas et
vérifie qu'elles affichent exactement la même chose.
Résultats attendus : `72 cas identiques sur 72`, puis `25 cas identiques sur 25` quatre fois.

Les cinq commandes d'un coup : `make tests`.

## Mesurer

```
make mesures
make graphiques
```

`make mesures` dure environ dix minutes. Il efface les anciens CSV, puis écrit :

- `results/memoire_base.csv` : mémoire d'un programme vide, en C et en Node ;
- `results/mesures.csv` : temps et mémoire de chaque cas de `bench/` ;
- `results/noeuds.csv` : nombre de nœuds de chaque cas.

Sous Linux, pour garder toutes les mesures sur le même cœur du processeur :

```
make mesures PREFIXE="taskset -c 4"
```

`make graphiques` lit ces CSV et écrit quatre images dans `results/` :
temps pour un placement, temps pour tous les placements, nombre de nœuds,
mémoire. Il a besoin de matplotlib (`sudo apt install python3-matplotlib`).

Un cas qui dure plus de 60 secondes est noté `DEPASSEMENT` dans le CSV :
c'est un résultat, pas une erreur. Aucun cas ne dépasse dans les mesures fournies.

La machine et les conditions des mesures fournies sont décrites dans
`results/machine.md`.

### Ce que montrent les mesures fournies

Temps médian de l'algorithme, en millisecondes :

| Cas | C naïf | C tableaux | C bits | JS naïf | JS tableaux | JS bits |
|---|---|---|---|---|---|---|
| un placement, N = 28 | 440 | 172 | 66 | 876 | 348 | 157 |
| un placement, N = 32 | 15 452 | 5 221 | 2 110 | 31 845 | 10 951 | 4 840 |
| tous les placements, N = 14 | 2 168 | 1 107 | 436 | 3 654 | 2 080 | 829 |

- `tableaux` est 2 à 3 fois plus rapide que `naif`, pour le même nombre de nœuds.
- Le C est 1,7 à 2,4 fois plus rapide que le JavaScript.
- Un placement en moins d'une seconde : tenu jusqu'à N = 28, plus à N = 32,
  quelle que soit l'approche.
- Mémoire : 1,6 Mo en C, 48 Mo avec Node, dont 39 Mo pour Node tout seul.

### L'optimisation : les masques de bits (étape 8)

`bits` remplace les trois tableaux d'occupation par trois nombres entiers.
Chaque bit d'un entier joue le rôle d'une case de tableau. La recherche ne
change pas : même solution, même nombre de nœuds, tous les tests passent.

Gain mesuré de `bits` par rapport à `tableaux`, dans la même série de mesures :

| Cas | C | JavaScript |
|---|---|---|
| tous les placements, N = 14 | 1 107 → 436 ms, 2,5 fois plus rapide | 2 080 → 829 ms, 2,5 fois plus rapide |
| un placement, N = 32 | 5 221 → 2 110 ms, 2,5 fois plus rapide | 10 951 → 4 840 ms, 2,3 fois plus rapide |

Le prix à payer : `bits` ne marche que jusqu'à N = 32.

Sans `make`, les commandes de mesure sont écrites une par une dans le
`Makefile` principal, sous la cible `mesures`.
