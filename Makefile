# Makefile principal du projet N reines
#
# Depuis le dossier principal du projet :
#
#   make             compile les programmes C (dossier c/)
#   make tests       lance tous les tests
#   make mesures     lance toutes les mesures et écrit les CSV dans results/ (environ 10 minutes)
#   make graphiques  trace les graphiques dans results/ à partir des CSV
#   make clean       supprime les programmes compilés
#
# Un Makefile sert seulement à donner un nom à des commandes. Les mêmes
# commandes sont écrites une par une dans README.md.

# Sous Windows, la commande s'appelle parfois "python" : make tests PYTHON=python
PYTHON ?= python3

# Préfixe facultatif placé devant les commandes de mesure.
# Exemple sous Linux, pour garder toutes les mesures sur le même cœur du processeur :
#   make mesures PREFIXE="taskset -c 4"
PREFIXE ?=

C  = c/reines
JS = node javascript/reines.js

.PHONY: tout compiler tests mesures graphiques clean

tout: compiler

compiler:
	$(MAKE) -C c

# --------------------------------------------------------------------
# Tests
# --------------------------------------------------------------------
tests: compiler
	@echo "=== 1. C contre JavaScript"
	$(PYTHON) scripts/comparer.py --cmd1 "$(C)" --cmd2 "$(JS)" --cas tests/cas_tests.txt
	@echo "=== 2. Naif contre tableaux, en C"
	$(PYTHON) scripts/comparer.py --cmd1 "$(C) naif" --cmd2 "$(C) tableaux" --cas tests/cas_entre_algos.txt
	@echo "=== 3. Naif contre tableaux, en JavaScript"
	$(PYTHON) scripts/comparer.py --cmd1 "$(JS) naif" --cmd2 "$(JS) tableaux" --cas tests/cas_entre_algos.txt
	@echo "=== 4. Tableaux contre bits, en C"
	$(PYTHON) scripts/comparer.py --cmd1 "$(C) tableaux" --cmd2 "$(C) bits" --cas tests/cas_entre_algos.txt
	@echo "=== 5. Tableaux contre bits, en JavaScript"
	$(PYTHON) scripts/comparer.py --cmd1 "$(JS) tableaux" --cmd2 "$(JS) bits" --cas tests/cas_entre_algos.txt

# --------------------------------------------------------------------
# Mesures
# --------------------------------------------------------------------
# On repart de fichiers vides : mesurer.py AJOUTE ses lignes à la fin du CSV.
# Node reçoit 3 exécutions d'échauffement, comme le demande la roadmap.
mesures: compiler
	rm -f results/mesures.csv results/memoire_base.csv results/noeuds.csv
	$(PREFIXE) $(PYTHON) scripts/mesurer.py --cmd "c/vide" --langage C --cas bench/cas_vide.txt --sortie results/memoire_base.csv
	$(PREFIXE) $(PYTHON) scripts/mesurer.py --cmd "node javascript/vide.js" --langage JavaScript --cas bench/cas_vide.txt --sortie results/memoire_base.csv --echauffement 3
	$(PREFIXE) $(PYTHON) scripts/mesurer.py --cmd "$(C)" --langage C --cas bench/cas_tout.txt --sortie results/mesures.csv
	$(PREFIXE) $(PYTHON) scripts/mesurer.py --cmd "$(JS)" --langage JavaScript --cas bench/cas_tout.txt --sortie results/mesures.csv --echauffement 3
	$(PREFIXE) $(PYTHON) scripts/mesurer.py --cmd "$(C)" --langage C --cas bench/cas_un_placement.txt --sortie results/mesures.csv
	$(PREFIXE) $(PYTHON) scripts/mesurer.py --cmd "$(JS)" --langage JavaScript --cas bench/cas_un_placement.txt --sortie results/mesures.csv --echauffement 3
	$(PYTHON) scripts/compter_noeuds.py

graphiques:
	$(PYTHON) scripts/tracer.py

clean:
	$(MAKE) -C c clean
