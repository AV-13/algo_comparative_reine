/*
 * reines.js - Placement de caméras (problème des N reines) - V0
 *
 * Étape 1 de la roadmap : "le programme vide qui dit non".
 * Pas encore d'algorithme. Le programme lit ses arguments et refuse
 * les mauvais. C'est le même programme que c/reines.c, écrit en JavaScript.
 *
 * Utilisation :
 *     node javascript/reines.js naif <N>          (plus tard : cherche un placement)
 *     node javascript/reines.js naif <N> tout     (plus tard : compte tous les placements)
 */

"use strict";

// Plus grand N accepté.
const N_MAX = 1000;

let n;                  // taille du parking : N lignes et N colonnes
let modeTout = false;   // true si l'option "tout" est présente

// Affiche "ERREUR ..." sur la sortie d'erreur et arrête le programme avec le code 1.
// (En C, cette fonction est fournie par le kit.)
function erreur(message) {
    console.error("ERREUR " + message);
    process.exit(1);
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

// process.argv contient "node", le chemin du fichier, puis nos arguments.
// On enlève les deux premiers. Pour "node reines.js naif 8 tout" :
//     args[0] = "naif", args[1] = "8", args[2] = "tout"
const args = process.argv.slice(2);

// Il faut 2 arguments (algorithme, N) ou 3 (avec l'option).
if (args.length !== 2 && args.length !== 3) {
    erreur("utilisation : reines <algorithme> <N> [tout]");
}

if (args[0] !== "naif") {
    erreur("algorithme inconnu : " + args[0]);
}

n = lireN(args[1]);

// S'il y a un troisième argument, ce doit être "tout".
if (args.length === 3) {
    if (args[2] !== "tout") {
        erreur("option inconnue : " + args[2]);
    }
    modeTout = true;
}

// Les arguments sont bons. L'algorithme arrive à l'étape 3.
