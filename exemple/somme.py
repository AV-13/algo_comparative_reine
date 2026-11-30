"""
somme.py - Le même programme d'exemple que c/exemple.c, écrit en Python.

Il montre comment respecter l'interface commune dans un autre langage :
  - le résultat sur la sortie standard (stdout) ;
  - le temps sur la sortie d'erreur (stderr), au format TEMPS_MS ;
  - en cas d'entrée invalide : ERREUR sur stderr et code de sortie 1.

Lancement :
    python exemple/somme.py somme <fichier>
"""

import sys
import time


def erreur(message):
    """Affiche ERREUR + message sur stderr, puis arrête avec le code 1."""
    print("ERREUR " + message, file=sys.stderr)
    sys.exit(1)


def texte_vers_entier(texte):
    """Renvoie l'entier écrit dans texte, ou None s'il n'est pas valide."""
    try:
        return int(texte)
    except ValueError:
        return None


def lire_donnees(chemin):
    """Lit le fichier et renvoie la liste des valeurs."""
    try:
        with open(chemin, encoding="utf-8") as fichier:
            lignes = fichier.read().splitlines()
    except OSError:
        erreur("impossible d'ouvrir le fichier " + chemin)

    if not lignes:
        erreur("fichier vide")

    mots = lignes[0].split()
    n = texte_vers_entier(mots[0]) if len(mots) == 1 else None
    if n is None or n < 0:
        erreur("la ligne 1 doit contenir un entier positif ou nul")

    valeurs = []
    for i in range(n):
        if i + 1 >= len(lignes):
            erreur(f"il manque des valeurs : {n} annoncees, {i} lues")
        mots = lignes[i + 1].split()
        valeur = texte_vers_entier(mots[0]) if len(mots) == 1 else None
        if valeur is None:
            erreur(f"la ligne {i + 2} ne contient pas un entier valide")
        valeurs.append(valeur)
    return valeurs


def somme(valeurs):
    """L'algorithme : renvoie (total, nombre d'opérations)."""
    total = 0
    operations = 0
    for valeur in valeurs:
        total += valeur
        operations += 1
    return total, operations


def main():
    if len(sys.argv) != 3:
        erreur("utilisation : somme.py <algorithme> <fichier>")
    if sys.argv[1] != "somme":
        erreur("algorithme inconnu : " + sys.argv[1])

    valeurs = lire_donnees(sys.argv[2])

    # Le chronomètre entoure UNIQUEMENT l'algorithme.
    debut = time.perf_counter()
    total, operations = somme(valeurs)
    duree_ms = (time.perf_counter() - debut) * 1000

    print(f"SOMME {total}")
    print(f"OPERATIONS {operations}")
    print(f"TEMPS_MS {duree_ms:.3f}", file=sys.stderr)


main()
