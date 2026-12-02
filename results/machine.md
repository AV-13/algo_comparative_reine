# Machine et conditions de mesure

Mesures du 02/12/2026.

| Élément | Valeur |
|---|---|
| Ordinateur | portable, branché sur secteur pendant les mesures |
| Processeur | Intel(R) Core(TM) Ultra 7 165H |
| Mémoire | 30 Go |
| Système | Ubuntu 24.04.4 LTS, noyau Linux 7.0.0-44-generic |
| Réglage du processeur | gouverneur `powersave` (réglage par défaut du système) |
| gcc | 13.3.0, options `-std=c11 -O2 -Wall -Wextra` |
| Node | v25.2.1 |
| Python (scripts de mesure) | 3.12.3 |

## Conditions

- Toutes les mesures sont lancées sur le même cœur du processeur, avec
  `make mesures PREFIXE="taskset -c 4"`. Ce processeur a des cœurs rapides et
  des cœurs lents : sans cela, le système peut déplacer le programme d'un cœur
  à l'autre et fausser la comparaison.
- Chaque cas est exécuté 5 fois ; le CSV garde la médiane, le minimum et le maximum.
- Node reçoit 3 exécutions d'échauffement avant les 5 exécutions mesurées.
- Limite de temps : 60 secondes par exécution. Au-delà, le CSV contient `DEPASSEMENT`.
- L'ordinateur n'était pas au repos complet (éditeur et navigateur ouverts).
