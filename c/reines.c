/**
 * @file reines.c
 * @brief Placement de N caméras sur un parking N x N (problème des N reines).
 *
 * Une caméra par ligne, jamais deux sur la même colonne ni la même diagonale.
 * Trois backtrackings qui explorent le même arbre, dans le même ordre.
 * Seul le test « case libre ? » change :
 *     naif       reparcourt les caméras déjà posées   O(ligne)   fiche E1
 *     tableaux   trois tableaux d'occupation          O(1)       fiche E2
 *     bits       trois masques de bits                O(1)       optimisation
 *
 * Utilisation :
 *     ./reines <algorithme> <N>          cherche un placement
 *     ./reines <algorithme> <N> tout     compte tous les placements
 *
 * Sortie :
 *     SOLUTION 1 3 0 2     colonne de la caméra de chaque ligne
 *     AUCUNE_SOLUTION      aucun placement n'existe
 *     SOLUTIONS 92         option tout : nombre de placements
 *     NOEUDS 8             caméras posées pendant la recherche
 *     TEMPS_MS 0.002       temps de l'algorithme (sur stderr)
 *
 * Compilation : make (dans le dossier c/).
 */

#include <stdio.h>     /* printf */
#include <stdlib.h>    /* abs */
#include <string.h>    /* strlen, strcmp */
#include "commun.h"    /* kit : erreur, chrono_ms, afficher_temps */

/** Plus grand N accepté : taille de colonne_de. */
#define N_MAX 1000

/** Plus grand N pour bits : un unsigned int a 32 bits. */
#define N_MAX_BITS 32

/* État partagé par les trois algorithmes. */
int n;                       /**< Taille du parking : N lignes, N colonnes. */
int colonne_de[N_MAX];       /**< colonne_de[l] = colonne de la caméra de la ligne l. */
long noeuds = 0;             /**< Caméras posées pendant la recherche. */
long nombre_solutions = 0;   /**< Placements complets trouvés (option tout). */
int mode_tout = 0;           /**< 1 = compter tous les placements. */
int trouve = 0;              /**< Passe à 1 au premier placement complet. */

/* Tableaux d'occupation de placer_tableaux (fiche E2) : 1 = pris, 0 = libre.
   Globaux, donc à 0 au démarrage. Il y a 2N - 1 diagonales dans chaque sens. */
int colonne_occupee[N_MAX];
int diag1_occupee[2 * N_MAX];   /**< Diagonales montantes (/). */
int diag2_occupee[2 * N_MAX];   /**< Diagonales descendantes (\). */

/**
 * @brief Dit si une caméra déjà posée attaque la case (fiche E1).
 *
 * Reparcourt les lignes du dessus : O(ligne) par test.
 *
 * @return 1 si la case est attaquée, 0 sinon.
 */
int attaquee(int ligne, int colonne)
{
    for (int l = 0; l < ligne; l++) {
        int c = colonne_de[l];

        if (c == colonne) {
            return 1;
        }
        if (abs(c - colonne) == ligne - l) {
            return 1;
        }
    }
    return 0;
}

/**
 * @brief Backtracking naïf (fiche E1).
 *
 * Pose une caméra sur la ligne, puis se rappelle sur la suivante. Si aucune
 * colonne ne convient, on revient à la ligne du dessus : retour arrière.
 */
void placer_naif(int ligne)
{
    if (ligne == n) {
        if (mode_tout == 1) {
            nombre_solutions++;
        } else {
            trouve = 1;
        }
        return;
    }

    for (int colonne = 0; colonne < n; colonne++) {
        if (attaquee(ligne, colonne) == 0) {
            colonne_de[ligne] = colonne;
            noeuds++;
            placer_naif(ligne + 1);

            if (trouve == 1) {
                return;
            }
        }
    }
}

/**
 * @brief Backtracking avec tableaux d'occupation (fiche E2).
 *
 * Même recherche que placer_naif, mais le test « case libre ? » se fait en
 * O(1) : une colonne, une diagonale montante (ligne + colonne) et une
 * descendante (ligne - colonne + N - 1).
 */
void placer_tableaux(int ligne)
{
    if (ligne == n) {
        if (mode_tout == 1) {
            nombre_solutions++;
        } else {
            trouve = 1;
        }
        return;
    }

    for (int colonne = 0; colonne < n; colonne++) {
        int d1 = ligne + colonne;
        int d2 = ligne - colonne + n - 1;

        if (colonne_occupee[colonne] == 0 && diag1_occupee[d1] == 0 && diag2_occupee[d2] == 0) {
            colonne_de[ligne] = colonne;
            noeuds++;

            colonne_occupee[colonne] = 1;
            diag1_occupee[d1] = 1;
            diag2_occupee[d2] = 1;

            placer_tableaux(ligne + 1);

            colonne_occupee[colonne] = 0;
            diag1_occupee[d1] = 0;
            diag2_occupee[d2] = 0;

            if (trouve == 1) {
                return;
            }
        }
    }
}

/**
 * @brief Backtracking avec masques de bits (optimisation).
 *
 * Même recherche, les trois tableaux deviennent trois entiers : le bit c
 * vaut 1 si la colonne c est interdite sur la ligne. D'une ligne à la
 * suivante, les diagonales se décalent d'un bit (>> 1 et << 1).
 *
 * @param ligne    Ligne à remplir.
 * @param colonnes Colonnes déjà prises.
 * @param diag1    Colonnes interdites par une diagonale montante.
 * @param diag2    Colonnes interdites par une diagonale descendante.
 */
void placer_bits(int ligne, unsigned int colonnes, unsigned int diag1, unsigned int diag2)
{
    if (ligne == n) {
        if (mode_tout == 1) {
            nombre_solutions++;
        } else {
            trouve = 1;
        }
        return;
    }

    unsigned int interdites = colonnes | diag1 | diag2;

    for (int colonne = 0; colonne < n; colonne++) {
        unsigned int bit = 1u << colonne;

        if ((interdites & bit) == 0) {
            colonne_de[ligne] = colonne;
            noeuds++;

            placer_bits(ligne + 1, colonnes | bit, (diag1 | bit) >> 1, (diag2 | bit) << 1);

            if (trouve == 1) {
                return;
            }
        }
    }
}

/**
 * @brief Convertit l'argument N en entier entre 1 et N_MAX, sinon arrête le programme.
 */
int lire_n(char texte[])
{
    int valeur = 0;
    int longueur = strlen(texte);

    for (int i = 0; i < longueur; i++) {
        char caractere = texte[i];

        if (caractere < '0' || caractere > '9') {
            erreur("N doit etre un entier superieur ou egal a 1");
        }

        valeur = valeur * 10 + (caractere - '0');

        if (valeur > N_MAX) {
            erreur("N est trop grand (maximum %d)", N_MAX);
        }
    }

    if (valeur < 1) {
        erreur("N doit etre un entier superieur ou egal a 1");
    }
    return valeur;
}

/**
 * @brief Lit les arguments, chronomètre l'algorithme choisi, affiche le résultat.
 */
int main(int argc, char *argv[])
{
    if (argc != 3 && argc != 4) {
        erreur("utilisation : reines <algorithme> <N> [tout]");
    }

    int algorithme = 0;
    if (strcmp(argv[1], "naif") == 0) {
        algorithme = 1;
    } else if (strcmp(argv[1], "tableaux") == 0) {
        algorithme = 2;
    } else if (strcmp(argv[1], "bits") == 0) {
        algorithme = 3;
    } else {
        erreur("algorithme inconnu : %s", argv[1]);
    }

    n = lire_n(argv[2]);

    if (algorithme == 3 && n > N_MAX_BITS) {
        erreur("l'algorithme bits accepte N jusqu'a %d", N_MAX_BITS);
    }

    if (argc == 4) {
        if (strcmp(argv[3], "tout") != 0) {
            erreur("option inconnue : %s", argv[3]);
        }
        mode_tout = 1;
    }

    double debut = chrono_ms();
    if (algorithme == 1) {
        placer_naif(0);
    } else if (algorithme == 2) {
        placer_tableaux(0);
    } else {
        placer_bits(0, 0, 0, 0);
    }
    double duree = chrono_ms() - debut;

    if (mode_tout == 1) {
        printf("SOLUTIONS %ld\n", nombre_solutions);
    } else if (trouve == 1) {
        printf("SOLUTION");
        for (int ligne = 0; ligne < n; ligne++) {
            printf(" %d", colonne_de[ligne]);
        }
        printf("\n");
    } else {
        printf("AUCUNE_SOLUTION\n");
    }
    printf("NOEUDS %ld\n", noeuds);

    afficher_temps("TEMPS_MS", duree);

    return 0;
}
