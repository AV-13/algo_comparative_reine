/*
 * reines.c - Placement de caméras (problème des N reines)
 *
 * On pose N caméras sur un parking de N x N places, une par ligne.
 * Deux caméras ne doivent jamais être sur la même colonne ni sur la même
 * diagonale. Deux approches sont codées :
 *     naif       backtracking naïf (fiche E1 du sujet)
 *     tableaux   backtracking avec tableaux d'occupation (fiche E2)
 *
 * Utilisation :
 *     ./reines <algorithme> <N>          cherche un placement
 *     ./reines <algorithme> <N> tout     compte tous les placements
 *
 * Ce que le programme affiche :
 *     SOLUTION 1 3 0 2     la colonne de la caméra de chaque ligne
 *     AUCUNE_SOLUTION      s'il n'existe aucun placement
 *     SOLUTIONS 92         avec l'option tout : le nombre de placements
 *     NOEUDS 8             le nombre de caméras posées pendant la recherche
 *     TEMPS_MS 0.002       le temps de l'algorithme (sur la sortie d'erreur)
 *
 * Compilation (dans le dossier c/) :
 *     make
 */

#include <stdio.h>     /* printf */
#include <stdlib.h>    /* abs */
#include <string.h>    /* strlen, strcmp */
#include "commun.h"    /* fonctions du kit : erreur, chrono_ms, afficher_temps */

/* Plus grand N accepté : c'est la taille du tableau colonne_de. */
#define N_MAX 1000

/* Les variables ci-dessous sont visibles par toutes les fonctions du fichier. */
int n;                       /* taille du parking : N lignes et N colonnes */
int colonne_de[N_MAX];       /* colonne_de[2] = 5 : la caméra de la ligne 2 est en colonne 5 */
long noeuds = 0;             /* nombre de caméras posées pendant la recherche */
long nombre_solutions = 0;   /* nombre de placements complets (option tout) */
int mode_tout = 0;           /* 1 si l'option "tout" est présente, 0 sinon */
int trouve = 0;              /* passe à 1 quand un placement complet est trouvé */

/* Les trois tableaux d'occupation (fiche E2), utilisés par placer_tableaux.
   Chaque case vaut 1 si la colonne ou la diagonale est déjà prise, 0 sinon.
   En C, un tableau déclaré ici est rempli de 0 au démarrage du programme.
   Un parking de N lignes a 2N - 1 diagonales dans chaque sens. */
int colonne_occupee[N_MAX];
int diag1_occupee[2 * N_MAX];   /* diagonales qui montent vers la droite */
int diag2_occupee[2 * N_MAX];   /* diagonales qui descendent vers la droite */

/*
 * ATTAQUEE (fiche E1).
 * Renvoie 1 si la case (ligne, colonne) est attaquée par une caméra déjà
 * posée sur une ligne au-dessus, et 0 si la case est libre.
 */
int attaquee(int ligne, int colonne)
{
    /* On regarde les caméras déjà posées : celles des lignes 0 à ligne - 1. */
    for (int l = 0; l < ligne; l++) {
        int c = colonne_de[l];

        /* Même colonne. */
        if (c == colonne) {
            return 1;
        }
        /* Même diagonale : on s'est décalé d'autant de colonnes que de lignes.
           abs enlève le signe : abs(-2) vaut 2. */
        if (abs(c - colonne) == ligne - l) {
            return 1;
        }
    }
    return 0;
}

/*
 * PLACER (fiche E1).
 * Pose une caméra sur la ligne donnée, puis s'appelle elle-même pour la
 * ligne suivante. Quand plus aucune colonne ne convient, la fonction se
 * termine : la ligne du dessus essaie alors sa colonne suivante.
 * C'est le retour arrière (backtracking).
 */
void placer_naif(int ligne)
{
    /* On a dépassé la dernière ligne : les N caméras sont posées. */
    if (ligne == n) {
        if (mode_tout == 1) {
            nombre_solutions++;
        } else {
            trouve = 1;
        }
        return;
    }

    /* On essaie les colonnes de gauche à droite, comme le demande le sujet. */
    for (int colonne = 0; colonne < n; colonne++) {
        if (attaquee(ligne, colonne) == 0) {
            colonne_de[ligne] = colonne;   /* on pose la caméra */
            noeuds++;
            placer_naif(ligne + 1);        /* on passe à la ligne suivante */

            /* On cherchait un seul placement et on l'a : on arrête tout. */
            if (trouve == 1) {
                return;
            }
        }
    }
}

/*
 * PLACER avec tableaux d'occupation (fiche E2).
 * C'est la même recherche que placer_naif, dans le même ordre. Une seule
 * chose change : pour savoir si une case est libre, on ne repasse plus sur
 * toutes les caméras. On regarde trois cases de tableau.
 *
 * Comment reconnaître une diagonale :
 *   - sur une diagonale qui monte vers la droite, ligne + colonne ne
 *     change pas. Exemple : (2,0), (1,1) et (0,2) donnent tous 2.
 *   - sur une diagonale qui descend vers la droite, ligne - colonne ne
 *     change pas. Exemple : (0,1), (1,2) et (2,3) donnent tous -1.
 *     Un numéro de case ne peut pas être négatif : on ajoute N - 1.
 */
void placer_tableaux(int ligne)
{
    /* On a dépassé la dernière ligne : les N caméras sont posées. */
    if (ligne == n) {
        if (mode_tout == 1) {
            nombre_solutions++;
        } else {
            trouve = 1;
        }
        return;
    }

    /* On essaie les colonnes de gauche à droite, comme le demande le sujet. */
    for (int colonne = 0; colonne < n; colonne++) {
        int d1 = ligne + colonne;           /* numéro de la diagonale qui monte */
        int d2 = ligne - colonne + n - 1;   /* numéro de la diagonale qui descend */

        /* La case est libre si sa colonne et ses deux diagonales sont libres. */
        if (colonne_occupee[colonne] == 0 && diag1_occupee[d1] == 0 && diag2_occupee[d2] == 0) {
            colonne_de[ligne] = colonne;    /* on pose la caméra */
            noeuds++;

            /* On note que la colonne et les deux diagonales sont prises. */
            colonne_occupee[colonne] = 1;
            diag1_occupee[d1] = 1;
            diag2_occupee[d2] = 1;

            placer_tableaux(ligne + 1);     /* on passe à la ligne suivante */

            /* On retire la caméra : la colonne et les diagonales redeviennent
               libres. Sans cela, les essais suivants les croiraient prises. */
            colonne_occupee[colonne] = 0;
            diag1_occupee[d1] = 0;
            diag2_occupee[d2] = 0;

            /* On cherchait un seul placement et on l'a : on arrête tout. */
            if (trouve == 1) {
                return;
            }
        }
    }
}

/*
 * Transforme le texte tapé par l'utilisateur en nombre entier.
 * Si le texte n'est pas un entier entre 1 et N_MAX, on affiche une erreur
 * et le programme s'arrête (c'est la fonction erreur du kit qui l'arrête).
 *
 * Refusés par exemple : "0", "-3", "abc", "8.5", "8abc".
 */
int lire_n(char texte[])
{
    int valeur = 0;
    int longueur = strlen(texte);

    /* On lit le texte caractère par caractère, de gauche à droite. */
    for (int i = 0; i < longueur; i++) {
        char caractere = texte[i];

        /* Tout ce qui n'est pas un chiffre est refusé : lettre, point, signe moins. */
        if (caractere < '0' || caractere > '9') {
            erreur("N doit etre un entier superieur ou egal a 1");
        }

        /* On ajoute le chiffre à droite du nombre : "8" puis "2" donne 82.
           En C, caractere - '0' transforme le caractère '8' en nombre 8. */
        valeur = valeur * 10 + (caractere - '0');

        if (valeur > N_MAX) {
            erreur("N est trop grand (maximum %d)", N_MAX);
        }
    }

    /* Ici valeur vaut 0 si le texte est vide ou si N vaut 0. */
    if (valeur < 1) {
        erreur("N doit etre un entier superieur ou egal a 1");
    }
    return valeur;
}

/*
 * Le programme commence ici.
 * argc = nombre de mots sur la ligne de commande, nom du programme compris.
 * argv = ces mots. Pour "./reines naif 8 tout" :
 *     argv[0] = "./reines", argv[1] = "naif", argv[2] = "8", argv[3] = "tout"
 */
int main(int argc, char *argv[])
{
    /* ---- 1. Lire les arguments ---- */

    /* Il faut 2 arguments (algorithme, N) ou 3 (avec l'option). */
    if (argc != 3 && argc != 4) {
        erreur("utilisation : reines <algorithme> <N> [tout]");
    }

    /* En C, on compare deux textes avec strcmp, pas avec ==.
       strcmp renvoie 0 quand les deux textes sont identiques. */
    int avec_tableaux = 0;   /* 0 = algorithme naif, 1 = algorithme tableaux */
    if (strcmp(argv[1], "naif") == 0) {
        avec_tableaux = 0;
    } else if (strcmp(argv[1], "tableaux") == 0) {
        avec_tableaux = 1;
    } else {
        erreur("algorithme inconnu : %s", argv[1]);
    }

    n = lire_n(argv[2]);

    /* S'il y a un troisième argument, ce doit être "tout". */
    if (argc == 4) {
        if (strcmp(argv[3], "tout") != 0) {
            erreur("option inconnue : %s", argv[3]);
        }
        mode_tout = 1;
    }

    /* ---- 2. Lancer l'algorithme, en le chronométrant ---- */

    /* Le chronomètre n'entoure que l'algorithme : ni la lecture des
       arguments, ni l'affichage. */
    double debut = chrono_ms();
    if (avec_tableaux == 1) {
        placer_tableaux(0);
    } else {
        placer_naif(0);
    }
    double duree = chrono_ms() - debut;

    /* ---- 3. Afficher le résultat ---- */

    /* Dans printf : %d est remplacé par un int, %ld par un long,
       et \n est le retour à la ligne. */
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

    /* Le temps part sur la sortie d'erreur, pour ne pas gêner la comparaison. */
    afficher_temps("TEMPS_MS", duree);

    return 0;
}
