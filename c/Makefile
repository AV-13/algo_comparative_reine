# Makefile du kit, avec une règle en plus pour notre programme "reines"
#
# Tapez "make" dans le dossier c/ pour compiler notre programme (reines),
# le programme vide (vide), le programme d'exemple du kit et le lanceur de
# mesure de la mémoire.
# Tapez "make clean" pour supprimer les programmes compilés.

CC = gcc
CFLAGS = -std=c11 -O2 -Wall -Wextra

tout: reines vide exemple lanceur_memoire

# Notre programme. Il utilise les fonctions du kit (commun.c).
reines: reines.c commun.c commun.h
	$(CC) $(CFLAGS) -o reines reines.c commun.c

# Le programme vide : il sert à mesurer la mémoire de base du langage C.
vide: vide.c
	$(CC) $(CFLAGS) -o vide vide.c

exemple: exemple.c commun.c commun.h
	$(CC) $(CFLAGS) -o exemple exemple.c commun.c

# Lanceur utilisé par scripts/mesurer.py pour mesurer la mémoire
# (Linux, macOS et WSL uniquement, inutile sous Windows).
lanceur_memoire: lanceur_memoire.c
	$(CC) $(CFLAGS) -o lanceur_memoire lanceur_memoire.c

clean:
	rm -f reines reines.exe vide vide.exe exemple exemple.exe lanceur_memoire
