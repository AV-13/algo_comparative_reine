"""
generer.py - Exemple de générateur de données avec une graine fixe.

Avec la même graine, le générateur produit TOUJOURS le même fichier.
Vos mesures sont ainsi reproductibles.

Lancement :
    python exemple/generer.py <nombre_de_valeurs> <graine> <fichier_de_sortie>

Exemple :
    python exemple/generer.py 100000 42 exemple/donnees/n100000.txt
"""

import random
import sys

if len(sys.argv) != 4:
    print("utilisation : generer.py <nombre_de_valeurs> <graine> <fichier_de_sortie>")
    sys.exit(1)

nombre = int(sys.argv[1])
graine = int(sys.argv[2])
sortie = sys.argv[3]

# Un générateur de hasard qui dépend uniquement de la graine.
hasard = random.Random(graine)

# newline="\n" : mêmes fins de ligne sous Windows, macOS et Linux.
with open(sortie, "w", encoding="utf-8", newline="\n") as fichier:
    fichier.write(f"{nombre}\n")
    for _ in range(nombre):
        fichier.write(f"{hasard.randint(-1000, 1000)}\n")

print(f"Fichier {sortie} créé ({nombre} valeurs, graine {graine}).")
