/*
 * reines.c - Placement de caméras (problème des N reines) - V0
 *
 * Étape 1 de la roadmap : "le programme vide qui dit non".
 * Pas encore d'algorithme. Le programme lit ses arguments et refuse
 * les mauvais.
 *
 * Utilisation :
 *     ./reines naif <N>          (plus tard : cherche un placement)
 *     ./reines naif <N> tout     (plus tard : compte tous les placements)
 *
 * Compilation (dans le dossier c/) :
 *     make
 */

#include <stdio.h>     /* printf */
#include <string.h>    /* strlen, strcmp */
#include "commun.h"    /* fonctions du kit : erreur */

/* Plus grand N accepté. */
#define N_MAX 1000

int n;                 /* taille du parking : N lignes et N colonnes */
int mode_tout = 0;     /* 1 si l'option "tout" est présente, 0 sinon */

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
    /* Il faut 2 arguments (algorithme, N) ou 3 (avec l'option). */
    if (argc != 3 && argc != 4) {
        erreur("utilisation : reines <algorithme> <N> [tout]");
    }

    /* En C, on compare deux textes avec strcmp, pas avec ==.
       strcmp renvoie 0 quand les deux textes sont identiques. */
    if (strcmp(argv[1], "naif") != 0) {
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

    /* Les arguments sont bons. L'algorithme arrive à l'étape 2. */
    return 0;
}
