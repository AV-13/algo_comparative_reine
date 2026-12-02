/*
 * reines.js - Placement de caméras (problème des N reines)
 *
 * On pose N caméras sur un parking de N x N places, une par ligne.
 * Deux caméras ne doivent jamais être sur la même colonne ni sur la même
 * diagonale. Trois approches sont codées :
 *     naif       backtracking naïf (fiche E1 du sujet)
 *     tableaux   backtracking avec tableaux d'occupation (fiche E2)
 *     bits       backtracking avec masques de bits (l'optimisation)
 * C'est le même programme que c/reines.c.
 *
 * Utilisation :
 *     node javascript/reines.js <algorithme> <N>          cherche un placement
 *     node javascript/reines.js <algorithme> <N> tout     compte tous les placements
 *
 * Ce que le programme affiche :
 *     SOLUTION 1 3 0 2     la colonne de la caméra de chaque ligne
 *     AUCUNE_SOLUTION      s'il n'existe aucun placement
 *     SOLUTIONS 92         avec l'option tout : le nombre de placements
 *     NOEUDS 8             le nombre de caméras posées pendant la recherche
 *     TEMPS_MS 0.002       le temps de l'algorithme (sur la sortie d'erreur)
 */

"use strict";

// Chronomètre en millisecondes. On le prend dans le module perf_hooks :
// avant Node 16, performance n'existe pas tout seul (erreur "performance is not defined").
const { performance } = require("perf_hooks");

// Plus grand N accepté (le même qu'en C).
const N_MAX = 1000;

// Plus grand N accepté par l'algorithme bits : JavaScript fait ses
// opérations sur les bits avec des entiers de 32 bits (comme en C).
const N_MAX_BITS = 32;

// Les variables ci-dessous sont visibles par toutes les fonctions du fichier.
let n;                      // taille du parking : N lignes et N colonnes
const colonneDe = [];       // colonneDe[2] = 5 : la caméra de la ligne 2 est en colonne 5
let noeuds = 0;             // nombre de caméras posées pendant la recherche
let nombreSolutions = 0;    // nombre de placements complets (option tout)
let modeTout = false;       // true si l'option "tout" est présente
let trouve = false;         // passe à true quand un placement complet est trouvé

// Les trois tableaux d'occupation (fiche E2), utilisés par placerTableaux.
// Chaque case vaut true si la colonne ou la diagonale est déjà prise, false sinon.
// Ils sont remplis de false plus bas, une fois N connu.
// Un parking de N lignes a 2N - 1 diagonales dans chaque sens.
const colonneOccupee = [];
const diag1Occupee = [];    // diagonales qui montent vers la droite
const diag2Occupee = [];    // diagonales qui descendent vers la droite

// Affiche "ERREUR ..." sur la sortie d'erreur et arrête le programme avec le code 1.
// (En C, cette fonction est fournie par le kit.)
function erreur(message) {
    console.error("ERREUR " + message);
    process.exit(1);
}

// ATTAQUEE (fiche E1).
// Renvoie true si la case (ligne, colonne) est attaquée par une caméra déjà
// posée sur une ligne au-dessus, et false si la case est libre.
function attaquee(ligne, colonne) {
    // On regarde les caméras déjà posées : celles des lignes 0 à ligne - 1.
    for (let l = 0; l < ligne; l++) {
        const c = colonneDe[l];

        // Même colonne.
        if (c === colonne) {
            return true;
        }
        // Même diagonale : on s'est décalé d'autant de colonnes que de lignes.
        // Math.abs enlève le signe : Math.abs(-2) vaut 2.
        if (Math.abs(c - colonne) === ligne - l) {
            return true;
        }
    }
    return false;
}

// PLACER (fiche E1).
// Pose une caméra sur la ligne donnée, puis s'appelle elle-même pour la
// ligne suivante. Quand plus aucune colonne ne convient, la fonction se
// termine : la ligne du dessus essaie alors sa colonne suivante.
// C'est le retour arrière (backtracking).
function placerNaif(ligne) {
    // On a dépassé la dernière ligne : les N caméras sont posées.
    if (ligne === n) {
        if (modeTout) {
            nombreSolutions++;
        } else {
            trouve = true;
        }
        return;
    }

    // On essaie les colonnes de gauche à droite, comme le demande le sujet.
    for (let colonne = 0; colonne < n; colonne++) {
        if (!attaquee(ligne, colonne)) {
            colonneDe[ligne] = colonne;   // on pose la caméra
            noeuds++;
            placerNaif(ligne + 1);        // on passe à la ligne suivante

            // On cherchait un seul placement et on l'a : on arrête tout.
            if (trouve) {
                return;
            }
        }
    }
}

// PLACER avec tableaux d'occupation (fiche E2).
// C'est la même recherche que placerNaif, dans le même ordre. Une seule
// chose change : pour savoir si une case est libre, on ne repasse plus sur
// toutes les caméras. On regarde trois cases de tableau.
//
// Comment reconnaître une diagonale :
//   - sur une diagonale qui monte vers la droite, ligne + colonne ne
//     change pas. Exemple : (2,0), (1,1) et (0,2) donnent tous 2.
//   - sur une diagonale qui descend vers la droite, ligne - colonne ne
//     change pas. Exemple : (0,1), (1,2) et (2,3) donnent tous -1.
//     Un numéro de case ne peut pas être négatif : on ajoute N - 1.
function placerTableaux(ligne) {
    // On a dépassé la dernière ligne : les N caméras sont posées.
    if (ligne === n) {
        if (modeTout) {
            nombreSolutions++;
        } else {
            trouve = true;
        }
        return;
    }

    // On essaie les colonnes de gauche à droite, comme le demande le sujet.
    for (let colonne = 0; colonne < n; colonne++) {
        const d1 = ligne + colonne;           // numéro de la diagonale qui monte
        const d2 = ligne - colonne + n - 1;   // numéro de la diagonale qui descend

        // La case est libre si sa colonne et ses deux diagonales sont libres.
        if (!colonneOccupee[colonne] && !diag1Occupee[d1] && !diag2Occupee[d2]) {
            colonneDe[ligne] = colonne;       // on pose la caméra
            noeuds++;

            // On note que la colonne et les deux diagonales sont prises.
            colonneOccupee[colonne] = true;
            diag1Occupee[d1] = true;
            diag2Occupee[d2] = true;

            placerTableaux(ligne + 1);        // on passe à la ligne suivante

            // On retire la caméra : la colonne et les diagonales redeviennent
            // libres. Sans cela, les essais suivants les croiraient prises.
            colonneOccupee[colonne] = false;
            diag1Occupee[d1] = false;
            diag2Occupee[d2] = false;

            // On cherchait un seul placement et on l'a : on arrête tout.
            if (trouve) {
                return;
            }
        }
    }
}

// PLACER avec masques de bits (l'optimisation).
// C'est encore la même recherche, dans le même ordre. On remplace les trois
// tableaux d'occupation par trois nombres entiers, appelés masques.
//
// Un entier est stocké comme une suite de bits (des 0 et des 1). On se sert
// de chaque bit comme d'une case de tableau : le bit numéro 3 vaut 1 si la
// colonne 3 est interdite. Il y a 32 bits, d'où la limite N <= 32.
//
// Les trois masques décrivent la ligne où on se trouve :
//     colonnes   colonnes déjà prises par une caméra
//     diag1      colonnes interdites par une diagonale qui monte vers la droite
//     diag2      colonnes interdites par une diagonale qui descend vers la droite
//
// Les opérations sur les bits utilisées ici :
//     1 << c     le nombre dont seul le bit c vaut 1
//     a | b      "ou" : les bits qui valent 1 dans a ou dans b
//     a & b      "et" : les bits qui valent 1 dans a et dans b
//     a >>> 1    décale tous les bits d'un cran : le bit 5 devient le bit 4
//     a << 1     décale dans l'autre sens : le bit 5 devient le bit 6
// En JavaScript il faut écrire >>> et non >> : avec >>, le bit 31 serait
// recopié au lieu de laisser un 0, et le calcul serait faux pour N = 32.
// (En C, le type unsigned int règle ce problème.)
//
// Pourquoi décaler : une diagonale qui monte vers la droite interdit la
// colonne c sur cette ligne, puis la colonne c - 1 sur la ligne suivante.
// Décaler diag1 d'un cran donne donc le masque de la ligne suivante.
// Pour diag2, c'est la colonne c + 1 : on décale dans l'autre sens.
//
// Il n'y a rien à remettre à zéro après l'appel : les masques sont des
// paramètres, chaque appel de la fonction a les siens.
function placerBits(ligne, colonnes, diag1, diag2) {
    // On a dépassé la dernière ligne : les N caméras sont posées.
    if (ligne === n) {
        if (modeTout) {
            nombreSolutions++;
        } else {
            trouve = true;
        }
        return;
    }

    // Toutes les colonnes interdites sur cette ligne, en un seul nombre.
    const interdites = colonnes | diag1 | diag2;

    // On essaie les colonnes de gauche à droite, comme le demande le sujet.
    for (let colonne = 0; colonne < n; colonne++) {
        const bit = 1 << colonne;         // le bit de cette colonne

        // La case est libre si son bit vaut 0 dans le masque des interdites.
        if ((interdites & bit) === 0) {
            colonneDe[ligne] = colonne;   // on pose la caméra
            noeuds++;

            // On passe à la ligne suivante, avec les masques mis à jour.
            placerBits(ligne + 1, colonnes | bit, (diag1 | bit) >>> 1, (diag2 | bit) << 1);

            // On cherchait un seul placement et on l'a : on arrête tout.
            if (trouve) {
                return;
            }
        }
    }
}

// Transforme le texte tapé par l'utilisateur en nombre entier.
// Si le texte n'est pas un entier entre 1 et N_MAX, on affiche une erreur
// et le programme s'arrête.
//
// Refusés par exemple : "0", "-3", "abc", "8.5", "8abc".
function lireN(texte) {
    let valeur = 0;

    // On lit le texte caractère par caractère, de gauche à droite.
    for (let i = 0; i < texte.length; i++) {
        const caractere = texte[i];

        // Tout ce qui n'est pas un chiffre est refusé : lettre, point, signe moins.
        if (caractere < "0" || caractere > "9") {
            erreur("N doit etre un entier superieur ou egal a 1");
        }

        // On ajoute le chiffre à droite du nombre : "8" puis "2" donne 82.
        valeur = valeur * 10 + Number(caractere);

        if (valeur > N_MAX) {
            erreur("N est trop grand (maximum " + N_MAX + ")");
        }
    }

    // Ici valeur vaut 0 si le texte est vide ou si N vaut 0.
    if (valeur < 1) {
        erreur("N doit etre un entier superieur ou egal a 1");
    }
    return valeur;
}

// ---- 1. Lire les arguments ----

// process.argv contient "node", le chemin du fichier, puis nos arguments.
// On enlève les deux premiers. Pour "node reines.js naif 8 tout" :
//     args[0] = "naif", args[1] = "8", args[2] = "tout"
const args = process.argv.slice(2);

// Il faut 2 arguments (algorithme, N) ou 3 (avec l'option).
if (args.length !== 2 && args.length !== 3) {
    erreur("utilisation : reines <algorithme> <N> [tout]");
}

let algorithme = 0;   // 1 = naif, 2 = tableaux, 3 = bits
if (args[0] === "naif") {
    algorithme = 1;
} else if (args[0] === "tableaux") {
    algorithme = 2;
} else if (args[0] === "bits") {
    algorithme = 3;
} else {
    erreur("algorithme inconnu : " + args[0]);
}

n = lireN(args[1]);

// L'algorithme bits range les colonnes dans les 32 bits d'un entier.
if (algorithme === 3 && n > N_MAX_BITS) {
    erreur("l'algorithme bits accepte N jusqu'a " + N_MAX_BITS);
}

// S'il y a un troisième argument, ce doit être "tout".
if (args.length === 3) {
    if (args[2] !== "tout") {
        erreur("option inconnue : " + args[2]);
    }
    modeTout = true;
}

// On remplit les tableaux d'occupation de false : tout est libre au départ.
// (En C, c'est automatique : les tableaux commencent remplis de 0.)
for (let i = 0; i < n; i++) {
    colonneOccupee[i] = false;
}
for (let i = 0; i < 2 * n - 1; i++) {
    diag1Occupee[i] = false;
    diag2Occupee[i] = false;
}

// ---- 2. Lancer l'algorithme, en le chronométrant ----

// Le chronomètre n'entoure que l'algorithme : ni la lecture des
// arguments, ni l'affichage. performance.now() donne l'heure en millisecondes.
const debut = performance.now();
if (algorithme === 1) {
    placerNaif(0);
} else if (algorithme === 2) {
    placerTableaux(0);
} else {
    // Au départ rien n'est interdit : les trois masques valent 0.
    placerBits(0, 0, 0, 0);
}
const duree = performance.now() - debut;

// ---- 3. Afficher le résultat ----

if (modeTout) {
    console.log("SOLUTIONS " + nombreSolutions);
} else if (trouve) {
    // join(" ") colle les colonnes avec un espace entre elles : "1 3 0 2".
    console.log("SOLUTION " + colonneDe.join(" "));
} else {
    console.log("AUCUNE_SOLUTION");
}
console.log("NOEUDS " + noeuds);

// Le temps part sur la sortie d'erreur, pour ne pas gêner la comparaison.
// toFixed(3) garde 3 chiffres après la virgule, comme en C.
console.error("TEMPS_MS " + duree.toFixed(3));
