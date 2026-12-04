/**
 * @file Placement de N caméras sur un parking N x N (problème des N reines).
 *
 * Une caméra par ligne, jamais deux sur la même colonne ni la même diagonale.
 * Trois backtrackings qui explorent le même arbre, dans le même ordre.
 * Seul le test « case libre ? » change :
 *     naif       reparcourt les caméras déjà posées   O(ligne)   fiche E1
 *     tableaux   trois tableaux d'occupation          O(1)       fiche E2
 *     bits       trois masques de bits                O(1)       optimisation
 * C'est le même programme que c/reines.c.
 *
 * Utilisation :
 *     node javascript/reines.js <algorithme> <N>          cherche un placement
 *     node javascript/reines.js <algorithme> <N> tout     compte tous les placements
 *
 * Sortie :
 *     SOLUTION 1 3 0 2     colonne de la caméra de chaque ligne
 *     AUCUNE_SOLUTION      aucun placement n'existe
 *     SOLUTIONS 92         option tout : nombre de placements
 *     NOEUDS 8             caméras posées pendant la recherche
 *     TEMPS_MS 0.002       temps de l'algorithme (sur stderr)
 */

"use strict";

// Chronomètre. Importé de perf_hooks : avant Node 16, performance n'est pas global.
const { performance } = require("perf_hooks");

/** Plus grand N accepté (le même qu'en C). */
const N_MAX = 1000;

/** Plus grand N pour bits : JavaScript fait ses opérations de bits sur 32 bits. */
const N_MAX_BITS = 32;

// État partagé par les trois algorithmes.

/**
 * Taille du parking : N lignes, N colonnes.
 * @type {number}
 */
let n;

/**
 * colonneDe[l] = colonne de la caméra de la ligne l.
 * @type {number[]}
 */
const colonneDe = [];

/** Caméras posées pendant la recherche. */
let noeuds = 0;

/** Placements complets trouvés (option tout). */
let nombreSolutions = 0;

/** true = compter tous les placements. */
let modeTout = false;

/** Passe à true au premier placement complet. */
let trouve = false;

// Tableaux d'occupation de placerTableaux (fiche E2) : true = pris, false = libre.
// Remplis de false plus bas, une fois N connu. Il y a 2N - 1 diagonales dans chaque sens.

/**
 * Colonnes prises.
 * @type {boolean[]}
 */
const colonneOccupee = [];

/**
 * Diagonales montantes (/) prises.
 * @type {boolean[]}
 */
const diag1Occupee = [];

/**
 * Diagonales descendantes (\) prises.
 * @type {boolean[]}
 */
const diag2Occupee = [];

/**
 * Affiche "ERREUR <message>" sur stderr et arrête le programme (code 1).
 *
 * @param {string} message
 * @returns {never}
 */
function erreur(message) {
    console.error("ERREUR " + message);
    process.exit(1);
}

/**
 * Dit si une caméra déjà posée attaque la case (fiche E1).
 * Reparcourt les lignes du dessus : O(ligne) par test.
 *
 * @param {number} ligne
 * @param {number} colonne
 * @returns {boolean}
 */
function attaquee(ligne, colonne) {
    for (let l = 0; l < ligne; l++) {
        const c = colonneDe[l];

        if (c === colonne) {
            return true;
        }
        if (Math.abs(c - colonne) === ligne - l) {
            return true;
        }
    }
    return false;
}

/**
 * Backtracking naïf (fiche E1).
 * Pose une caméra sur la ligne, puis se rappelle sur la suivante. Si aucune
 * colonne ne convient, on revient à la ligne du dessus : retour arrière.
 *
 * @param {number} ligne Ligne à remplir.
 */
function placerNaif(ligne) {
    if (ligne === n) {
        if (modeTout) {
            nombreSolutions++;
        } else {
            trouve = true;
        }
        return;
    }

    for (let colonne = 0; colonne < n; colonne++) {
        if (!attaquee(ligne, colonne)) {
            colonneDe[ligne] = colonne;
            noeuds++;
            placerNaif(ligne + 1);

            if (trouve) {
                return;
            }
        }
    }
}

/**
 * Backtracking avec tableaux d'occupation (fiche E2).
 * Même recherche que placerNaif, mais le test « case libre ? » se fait en
 * O(1) : une colonne, une diagonale montante (ligne + colonne) et une
 * descendante (ligne - colonne + N - 1).
 *
 * @param {number} ligne Ligne à remplir.
 */
function placerTableaux(ligne) {
    if (ligne === n) {
        if (modeTout) {
            nombreSolutions++;
        } else {
            trouve = true;
        }
        return;
    }

    for (let colonne = 0; colonne < n; colonne++) {
        const d1 = ligne + colonne;
        const d2 = ligne - colonne + n - 1;

        if (!colonneOccupee[colonne] && !diag1Occupee[d1] && !diag2Occupee[d2]) {
            colonneDe[ligne] = colonne;
            noeuds++;

            colonneOccupee[colonne] = true;
            diag1Occupee[d1] = true;
            diag2Occupee[d2] = true;

            placerTableaux(ligne + 1);

            colonneOccupee[colonne] = false;
            diag1Occupee[d1] = false;
            diag2Occupee[d2] = false;

            if (trouve) {
                return;
            }
        }
    }
}

/**
 * Backtracking avec masques de bits (optimisation).
 * Même recherche, les trois tableaux deviennent trois entiers : le bit c
 * vaut 1 si la colonne c est interdite sur la ligne. D'une ligne à la
 * suivante, les diagonales se décalent d'un bit (>>> 1 et << 1).
 * >>> et non >> : >> recopierait le bit 31, ce qui serait faux pour N = 32.
 *
 * @param {number} ligne Ligne à remplir.
 * @param {number} colonnes Colonnes déjà prises.
 * @param {number} diag1 Colonnes interdites par une diagonale montante.
 * @param {number} diag2 Colonnes interdites par une diagonale descendante.
 */
function placerBits(ligne, colonnes, diag1, diag2) {
    if (ligne === n) {
        if (modeTout) {
            nombreSolutions++;
        } else {
            trouve = true;
        }
        return;
    }

    const interdites = colonnes | diag1 | diag2;

    for (let colonne = 0; colonne < n; colonne++) {
        const bit = 1 << colonne;

        if ((interdites & bit) === 0) {
            colonneDe[ligne] = colonne;
            noeuds++;

            placerBits(ligne + 1, colonnes | bit, (diag1 | bit) >>> 1, (diag2 | bit) << 1);

            if (trouve) {
                return;
            }
        }
    }
}

/**
 * Convertit l'argument N en entier entre 1 et N_MAX, sinon arrête le programme.
 *
 * @param {string} texte
 * @returns {number}
 */
function lireN(texte) {
    let valeur = 0;

    for (let i = 0; i < texte.length; i++) {
        const caractere = texte[i];

        if (caractere < "0" || caractere > "9") {
            erreur("N doit etre un entier superieur ou egal a 1");
        }

        valeur = valeur * 10 + Number(caractere);

        if (valeur > N_MAX) {
            erreur("N est trop grand (maximum " + N_MAX + ")");
        }
    }

    if (valeur < 1) {
        erreur("N doit etre un entier superieur ou egal a 1");
    }
    return valeur;
}

// ---- 1. Lire les arguments ----

const args = process.argv.slice(2);

if (args.length !== 2 && args.length !== 3) {
    erreur("utilisation : reines <algorithme> <N> [tout]");
}

let algorithme = 0;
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

if (algorithme === 3 && n > N_MAX_BITS) {
    erreur("l'algorithme bits accepte N jusqu'a " + N_MAX_BITS);
}

if (args.length === 3) {
    if (args[2] !== "tout") {
        erreur("option inconnue : " + args[2]);
    }
    modeTout = true;
}

for (let i = 0; i < n; i++) {
    colonneOccupee[i] = false;
}
for (let i = 0; i < 2 * n - 1; i++) {
    diag1Occupee[i] = false;
    diag2Occupee[i] = false;
}

// ---- 2. Lancer l'algorithme, en le chronométrant ----

const debut = performance.now();
if (algorithme === 1) {
    placerNaif(0);
} else if (algorithme === 2) {
    placerTableaux(0);
} else {
    placerBits(0, 0, 0, 0);
}
const duree = performance.now() - debut;

// ---- 3. Afficher le résultat ----

if (modeTout) {
    console.log("SOLUTIONS " + nombreSolutions);
} else if (trouve) {
    console.log("SOLUTION " + colonneDe.join(" "));
} else {
    console.log("AUCUNE_SOLUTION");
}
console.log("NOEUDS " + noeuds);

console.error("TEMPS_MS " + duree.toFixed(3));
