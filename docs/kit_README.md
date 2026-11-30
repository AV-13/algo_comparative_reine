# Kit du projet d'algorithmie comparative

Ce kit ne contient aucun algorithme des sujets. Il vous évite de perdre du temps sur la lecture de fichiers, la mesure du temps et l'écriture de scripts. Vous pouvez ainsi vous concentrer sur les algorithmes et leur comparaison.

## Contenu

```
c/commun.h            déclarations des fonctions utilitaires, avec leur mode d'emploi
c/commun.c            code des fonctions utilitaires (à ne pas modifier)
c/exemple.c           programme d'exemple qui montre comment utiliser le kit
c/lanceur_memoire.c   petit programme utilisé pour mesurer la mémoire (Linux, macOS, WSL)
c/Makefile            compilation de l'exemple et du lanceur
exemple/somme.py      le même programme d'exemple, écrit en Python
exemple/generer.py    exemple de générateur de données avec une graine fixe
exemple/cas_tests.txt liste de cas pour le script de comparaison
exemple/cas_mesures.txt liste de cas pour le script de mesure
exemple/donnees/      petits fichiers de test pour l'exemple
scripts/comparer.py   compare les sorties de deux programmes
scripts/mesurer.py    mesure le temps et la mémoire, et écrit un fichier CSV
```

## Étape 1 : installer les outils

Vous avez besoin d'un compilateur C (gcc) et de Python 3.

Sous Linux (Ubuntu, Debian) ou WSL :

```
sudo apt install gcc make python3
```

Sous macOS :

```
xcode-select --install
```

Python 3 est souvent déjà installé. Sinon, téléchargez-le sur python.org.

Sous Windows, deux possibilités :

‐    Installer WSL (recommandé) : ouvrez PowerShell en administrateur, tapez `wsl --install`, redémarrez, puis suivez les instructions Linux ci-dessus dans le terminal Ubuntu ;
‐    installer MSYS2 (msys2.org), puis taper dans le terminal "MSYS2 UCRT64" : `pacman -S mingw-w64-ucrt-x86_64-gcc make`. Installez aussi Python depuis python.org .

Selon votre système, la commande Python s'appelle `python3` ou `python`. Dans la suite, remplacez `python` par `python3` si nécessaire.

## Étape 2 : compiler l'exemple

Depuis le dossier `c/` :

```
make
```

Si `make` n'est pas disponible, compilez à la main :

```
gcc -std=c11 -O2 -Wall -Wextra -o exemple exemple.c commun.c
gcc -std=c11 -O2 -Wall -Wextra -o lanceur_memoire lanceur_memoire.c
```

Le lanceur de mémoire ne compile pas sous Windows natif : c'est normal, il n'y est pas utile.

## Étape 3 : lancer l'exemple

Depuis le dossier principal du kit :

```
c/exemple somme exemple/donnees/petit.txt
python exemple/somme.py somme exemple/donnees/petit.txt
```

Les deux commandes affichent la même chose :

```
SOMME 15
OPERATIONS 5
TEMPS_MS 0.001
```

La ligne `TEMPS_MS` est écrite sur la sortie d'erreur. Sa valeur change à chaque exécution.

## Étape 4 : comparer les deux versions

```
python scripts/comparer.py --cmd1 "c/exemple" --cmd2 "python exemple/somme.py" --cas exemple/cas_tests.txt
```

Chaque cas affiche `[OK]` si les deux sorties sont identiques, et `[DIFFERENT]` sinon, avec la première ligne qui diffère.

## Étape 5 : mesurer

Créez d'abord des fichiers de données de tailles différentes :

```
python exemple/generer.py 10000 42 exemple/donnees/n10000.txt
python exemple/generer.py 100000 42 exemple/donnees/n100000.txt
python exemple/generer.py 1000000 42 exemple/donnees/n1000000.txt
```

Puis mesurez chaque version dans le même fichier CSV :

```
python scripts/mesurer.py --cmd "c/exemple" --langage C --cas exemple/cas_mesures.txt --sortie results/mesures.csv
python scripts/mesurer.py --cmd "python exemple/somme.py" --langage Python --cas exemple/cas_mesures.txt --sortie results/mesures.csv
```

Pour Java, C# ou Node, ajoutez `--echauffement 3`.

Le fichier CSV contient, pour chaque cas : la médiane, le minimum et le maximum du temps, la durée totale de l'exécution et le pic de mémoire en kilo-octets.

## Étape 6 : adapter le kit à votre sujet

‐    Copiez `commun.h`, `commun.c` et `lanceur_memoire.c` dans le dossier `c/` de votre projet, et `scripts/` à la racine ;
‐    inspirez-vous de `exemple.c` : lecture des données, chronomètre autour de l'algorithme, affichage du résultat ;
‐    écrivez votre propre fichier de cas de test et votre propre fichier de cas de mesure ;
‐    écrivez votre générateur de données en vous inspirant de `generer.py` .
