"""
compter_noeuds.py - Relève le nombre de nœuds de chaque cas de mesure.

mesurer.py (kit) enregistre le temps et la mémoire, mais pas la ligne NOEUDS.
Ce script lance donc le programme C une fois par cas, lit sa sortie standard
et écrit le nombre de nœuds dans results/noeuds.csv.

Le nombre de nœuds ne dépend ni du langage ni de la machine : les tests
vérifient que C et JavaScript affichent exactement la même ligne NOEUDS.
Une seule exécution, en C, suffit donc.

Lancement (depuis le dossier principal du projet) :

    python3 scripts/compter_noeuds.py
"""

import csv
import subprocess

PROGRAMME = "c/reines"
FICHIERS_DE_CAS = ["bench/cas_tout.txt", "bench/cas_un_placement.txt"]
SORTIE = "results/noeuds.csv"
LIMITE_SECONDES = 120


def lire_cas(chemin):
    """Renvoie la liste des cas : une liste d'arguments par cas."""
    cas = []
    with open(chemin, encoding="utf-8") as fichier:
        for ligne in fichier:
            ligne = ligne.strip()
            if ligne and not ligne.startswith("#"):
                cas.append(ligne.split())
    return cas


def main():
    with open(SORTIE, "w", newline="", encoding="utf-8") as fichier_csv:
        ecrivain = csv.writer(fichier_csv)
        ecrivain.writerow(["algorithme", "mode", "n", "solutions", "noeuds"])

        for chemin in FICHIERS_DE_CAS:
            for arguments in lire_cas(chemin):
                algorithme = arguments[0]
                n = arguments[1]
                mode = "tout" if len(arguments) == 3 else "un_placement"
                print(f"{' '.join(arguments)} ...", end=" ", flush=True)

                try:
                    resultat = subprocess.run([PROGRAMME] + arguments, capture_output=True,
                                              text=True, timeout=LIMITE_SECONDES)
                except subprocess.TimeoutExpired:
                    print("DEPASSEMENT")
                    ecrivain.writerow([algorithme, mode, n, "", "DEPASSEMENT"])
                    continue

                # Sortie attendue : "SOLUTIONS 92" (ou SOLUTION ...) puis "NOEUDS 2056".
                lignes = resultat.stdout.splitlines()
                solutions = lignes[0].split()[1] if mode == "tout" else ""
                noeuds = lignes[1].split()[1]
                ecrivain.writerow([algorithme, mode, n, solutions, noeuds])
                print(noeuds)

    print(f"Résultats écrits dans {SORTIE}")


main()
