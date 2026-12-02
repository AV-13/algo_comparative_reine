"""
tracer.py - Trace les graphiques à partir des fichiers CSV.

Le script lit :
    results/mesures.csv        temps et mémoire (écrit par scripts/mesurer.py)
    results/memoire_base.csv   mémoire d'un programme vide (scripts/mesurer.py)
    results/noeuds.csv         nombre de nœuds (scripts/compter_noeuds.py)

Il écrit quatre images dans results/ :
    temps_un_placement.png   temps selon N, pour chercher un placement
    temps_tout.png           temps selon N, pour compter tous les placements
    noeuds.png               nombre de nœuds selon N
    memoire.png              pic de mémoire de chaque langage

Lancement (depuis le dossier principal du projet) :

    python3 scripts/tracer.py

Le script a besoin de matplotlib (pip install matplotlib, ou le paquet
python3-matplotlib sous Ubuntu).
"""

import csv
import math

import matplotlib
matplotlib.use("Agg")           # dessine dans un fichier, sans ouvrir de fenêtre
import matplotlib.pyplot as plt

DOSSIER = "results"
LANGAGES = ["C", "JavaScript"]
N_UN_PLACEMENT = [8, 12, 16, 20, 24, 28, 32]
N_TOUT = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]

# Une couleur et un marqueur par algorithme. Le marqueur et le nom écrit au
# bout de chaque courbe évitent de dépendre de la couleur seule.
ALGORITHMES = {
    "naif":     {"nom": "naïf",     "couleur": "#257de0", "marqueur": "o"},
    "tableaux": {"nom": "tableaux", "couleur": "#f47230", "marqueur": "s"},
    "bits":     {"nom": "bits",     "couleur": "#00b894", "marqueur": "^"},
}

GRIS = "#666666"

plt.rcParams.update({
    "font.size": 9,
    "axes.titlesize": 10,
    "axes.titleweight": "bold",
    "axes.labelcolor": GRIS,
    "axes.edgecolor": "#bbbbbb",
    "xtick.color": GRIS,
    "ytick.color": GRIS,
    "axes.spines.top": False,
    "axes.spines.right": False,
    "figure.dpi": 200,
    "savefig.bbox": "tight",
})


# ----------------------------------------------------------------------
# Lecture des fichiers CSV
# ----------------------------------------------------------------------

def lire_csv(chemin):
    """Renvoie les lignes du fichier, chacune sous forme de dictionnaire."""
    with open(chemin, encoding="utf-8", newline="") as fichier:
        return list(csv.DictReader(fichier))


def lire_mesures():
    """Renvoie un dictionnaire : (langage, algorithme, mode, N) -> ligne du CSV.

    La colonne "cas" contient les arguments du programme, par exemple
    "naif 8 tout" : on la découpe pour retrouver l'algorithme, N et le mode.
    """
    mesures = {}
    for ligne in lire_csv(DOSSIER + "/mesures.csv"):
        mots = ligne["cas"].split()
        if len(mots) == 3:
            mode = "tout"
        else:
            mode = "un_placement"
        mesures[(ligne["langage"], mots[0], mode, int(mots[1]))] = ligne
    return mesures


def lire_noeuds():
    """Renvoie un dictionnaire : (mode, N) -> nombre de nœuds.

    Tous les algorithmes posent les mêmes caméras : on garde une seule
    valeur par cas.
    """
    noeuds = {}
    for ligne in lire_csv(DOSSIER + "/noeuds.csv"):
        if ligne["noeuds"].isdigit():
            noeuds[(ligne["mode"], int(ligne["n"]))] = int(ligne["noeuds"])
    return noeuds


# ----------------------------------------------------------------------
# Outils de dessin
# ----------------------------------------------------------------------

def preparer_axe(axe, titre):
    """Réglages communs aux graphiques en courbes."""
    axe.set_title(titre, loc="left")
    axe.set_xlabel("N (taille du parking)")
    # Les valeurs vont de 0,001 à 100 000 : il faut une échelle logarithmique,
    # où chaque graduation vaut dix fois la précédente.
    axe.set_yscale("log")
    axe.grid(True, color="#e4e4e4", linewidth=0.6)
    axe.set_axisbelow(True)
    axe.tick_params(length=0)


def ecrire_noms(axe, fins):
    """Écrit le nom de chaque courbe à droite de son dernier point.

    fins : liste de (x, y, nom). Si deux noms tombent trop près l'un de
    l'autre, on remonte un peu le second pour qu'ils ne se chevauchent pas.
    """
    y_precedent = 0
    for x, y, nom in sorted(fins, key=lambda fin: fin[1]):
        if y < y_precedent * 2.8:
            y = y_precedent * 2.8
        # Le fond blanc garde le nom lisible quand un trait passe derrière.
        axe.annotate(nom, xy=(x, y), xytext=(6, 0), textcoords="offset points",
                     va="center", fontsize=8,
                     bbox={"facecolor": "white", "edgecolor": "none", "pad": 1})
        y_precedent = y


# ----------------------------------------------------------------------
# Graphiques 1 et 2 : temps selon N
# ----------------------------------------------------------------------

def tracer_temps(mesures, mode, valeurs_n, titre, fichier):
    """Un panneau par langage, une courbe par algorithme, même axe vertical."""
    figure, axes = plt.subplots(1, 2, figsize=(8.2, 3.3), sharey=True)

    for axe, langage in zip(axes, LANGAGES):
        preparer_axe(axe, langage)
        fins = []

        for algorithme, style in ALGORITHMES.items():
            xs = []
            ys = []
            for n in valeurs_n:
                ligne = mesures.get((langage, algorithme, mode, n))
                if ligne is None:
                    continue
                if ligne["statut"] == "OK":
                    xs.append(n)
                    # Le temps est affiché avec 3 chiffres après la virgule :
                    # un cas très court donne 0.000, impossible à placer sur
                    # une échelle logarithmique. On le trace à 0.001.
                    ys.append(max(float(ligne["mediane_ms"]), 0.001))
                else:
                    # DEPASSEMENT : pas de temps à tracer. On met une croix en
                    # haut du graphique, à la limite de 60 secondes.
                    axe.plot([n], [60000], marker="x", color=style["couleur"],
                             markersize=7, markeredgewidth=2)
                    axe.annotate(style["nom"] + " : plus de 60 s", xy=(n, 60000),
                                 xytext=(-6, 0), textcoords="offset points",
                                 ha="right", va="center", fontsize=7.5, color=GRIS)
            if xs:
                axe.plot(xs, ys, color=style["couleur"], marker=style["marqueur"],
                         linewidth=2, markersize=5.5, markeredgecolor="white",
                         label=style["nom"])
                fins.append((xs[-1], ys[-1], style["nom"]))

        ecrire_noms(axe, fins)

        # Le besoin du client : un placement en moins d'une seconde.
        axe.axhline(1000, color=GRIS, linewidth=0.8, linestyle="--")
        axe.annotate("1 seconde", xy=(valeurs_n[0], 1000), xytext=(0, 3),
                     textcoords="offset points", fontsize=7.5, color=GRIS)
        axe.set_xticks(valeurs_n)
        # On laisse de la place à droite pour les noms des courbes.
        largeur = valeurs_n[-1] - valeurs_n[0]
        axe.set_xlim(valeurs_n[0] - 0.5, valeurs_n[-1] + largeur * 0.22)

    axes[0].set_ylabel("temps médian (ms)")
    # En bas à droite : c'est le coin vide de ces graphiques.
    axes[0].legend(loc="lower right", frameon=False, fontsize=8)
    figure.suptitle(titre, x=0.01, ha="left", fontsize=11, fontweight="bold")
    figure.tight_layout()
    figure.savefig(DOSSIER + "/" + fichier)
    plt.close(figure)


# ----------------------------------------------------------------------
# Graphique 3 : nombre de nœuds selon N
# ----------------------------------------------------------------------

def tracer_noeuds(noeuds):
    """À gauche le mode tout, à droite la recherche d'un placement."""
    figure, axes = plt.subplots(1, 2, figsize=(8.2, 3.3))
    couleur = ALGORITHMES["naif"]["couleur"]

    # Panneau de gauche : compter tous les placements, comparé à N!.
    axe = axes[0]
    preparer_axe(axe, "Compter tous les placements")
    ys = [noeuds[("tout", n)] for n in N_TOUT]
    axe.plot(N_TOUT, ys, color=couleur, marker="o", linewidth=2, markersize=5.5,
             markeredgecolor="white", label="nœuds mesurés")
    # N! (factorielle de N) = nombre de façons de mettre une caméra par ligne
    # et par colonne, sans regarder les diagonales. C'est le repère théorique.
    factorielles = [math.factorial(n) for n in N_TOUT]
    axe.plot(N_TOUT, factorielles, color=GRIS, linewidth=1.2, linestyle="--",
             label="N! (repère théorique)")
    ecrire_noms(axe, [(N_TOUT[-1], ys[-1], "nœuds"), (N_TOUT[-1], factorielles[-1], "N!")])
    axe.set_xticks(N_TOUT)
    axe.set_xlim(3.5, 16.2)
    axe.set_ylabel("nombre de nœuds")
    axe.legend(loc="upper left", frameon=False, fontsize=8)

    # Panneau de droite : chercher un placement. La courbe n'est pas régulière.
    axe = axes[1]
    preparer_axe(axe, "Chercher un placement")
    ys = [noeuds[("un_placement", n)] for n in N_UN_PLACEMENT]
    axe.plot(N_UN_PLACEMENT, ys, color=couleur, marker="o", linewidth=2,
             markersize=5.5, markeredgecolor="white")
    # Peu de points : on écrit la valeur de chacun, en haut à gauche du point
    # pour ne pas écrire sur la courbe.
    for n, y in zip(N_UN_PLACEMENT, ys):
        texte = f"{y:,}".replace(",", " ")      # 3006298 -> "3 006 298"
        axe.annotate(texte, xy=(n, y), xytext=(-4, 5), textcoords="offset points",
                     ha="right", fontsize=7)
    axe.set_xticks(N_UN_PLACEMENT)
    axe.set_xlim(5, 33.5)
    axe.set_ylim(top=max(ys) * 6)

    figure.suptitle("Nombre de nœuds selon N (le même pour tous les algorithmes)",
                    x=0.01, ha="left", fontsize=11, fontweight="bold")
    figure.tight_layout()
    figure.savefig(DOSSIER + "/noeuds.png")
    plt.close(figure)


# ----------------------------------------------------------------------
# Graphique 4 : mémoire
# ----------------------------------------------------------------------

def tracer_memoire(mesures):
    """Barres horizontales : programme vide, puis plus grand pic mesuré.

    Nos algorithmes utilisent très peu de mémoire (quelques tableaux) :
    le pic mesuré est presque entièrement celui du langage lui-même.
    """
    base = {}
    for ligne in lire_csv(DOSSIER + "/memoire_base.csv"):
        base[ligne["langage"]] = int(ligne["memoire_pic_ko"])

    noms = []
    valeurs = []    # en Mo (1 Mo = 1024 Ko)
    for langage in LANGAGES:
        noms.append(langage + " - programme vide")
        valeurs.append(base[langage] / 1024)

        # Plus grand pic relevé pour ce langage, tous cas confondus.
        pics = []
        for (langage_du_cas, _, _, _), ligne in mesures.items():
            if langage_du_cas == langage and ligne["memoire_pic_ko"] != "":
                pics.append(int(ligne["memoire_pic_ko"]))
        noms.append(langage + " - N reines (pic le plus haut)")
        valeurs.append(max(pics) / 1024)

    # barh dessine de bas en haut : on retourne les listes pour garder l'ordre.
    noms.reverse()
    valeurs.reverse()

    figure, axe = plt.subplots(figsize=(8.2, 2.0))
    axe.barh(noms, valeurs, color=ALGORITHMES["naif"]["couleur"], height=0.55)
    for position, valeur in enumerate(valeurs):
        texte = f"{valeur:.1f} Mo".replace(".", ",")
        axe.annotate(texte, xy=(valeur, position), xytext=(5, 0),
                     textcoords="offset points", va="center", fontsize=8)
    axe.set_xlim(0, max(valeurs) * 1.15)
    axe.set_xlabel("pic de mémoire (Mo)")
    axe.grid(True, axis="x", color="#e4e4e4", linewidth=0.6)
    axe.set_axisbelow(True)
    axe.tick_params(length=0)
    axe.spines["left"].set_visible(False)
    axe.set_title("Pic de mémoire par langage", loc="left")
    figure.savefig(DOSSIER + "/memoire.png")
    plt.close(figure)


def main():
    mesures = lire_mesures()
    noeuds = lire_noeuds()

    tracer_temps(mesures, "un_placement", N_UN_PLACEMENT,
                 "Chercher un placement : temps selon N", "temps_un_placement.png")
    tracer_temps(mesures, "tout", N_TOUT,
                 "Compter tous les placements : temps selon N", "temps_tout.png")
    tracer_noeuds(noeuds)
    tracer_memoire(mesures)
    print("Graphiques écrits dans " + DOSSIER + "/")


main()
