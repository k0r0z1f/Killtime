# What's New — Campagne I : *Chroniques du Nadir* (`v0.1.6`)

> **Date : `2026-12-14`** · **Système :** SysRP [`v0.10.0`](../WHATS_NEW.md) · **Livre Campagne :** [`campagne_nadir.html`](../campagne_nadir.html)  
> **Kanban Campagne :** [`kanban_rp.html`](../kanban_rp.html) (`board-campagne-nadir` — `CAM-001..CAM-026`)

---

## `v0.1.6` — 2026-12-14 : Refonte Mission 1 & Acte 0 + Compendium PNJ (`CAM-026`)

- **Structuration Narrative & Ergonomie MJ de la Mission 1 ([`campagne_nadir.html#camp-mission-1`](../campagne_nadir.html#camp-mission-1)) :**
  - Inversion de **`6.1` Ordres Reçus & Objectifs des PJ** et **`6.2` Carte Tactique Originale — Échoppe de Dan Morissherc** pour placer les consignes opérationnelles en tête de mission.
  - Ajout d'un **Briefing Narratif du MJ** (état des lieux à bord et à terre, urgence de l'acheteur à l'aube, fil narratif complet sans redondance avec la visite d'introduction).
  - Séparation des relations PNJ : carte **`PNJ & Relations — Équipage du Nadir`** déplacée en **Section V (`#camp-acte-0`)**, et carte **`PNJ & Relations — Échoppe Morissherc & Tiers`** intégrée dans **`6.2`** avec liens individuels sur chaque nom vers leur fiche dans le nouveau Compendium PNJ.
  - Suppression de l'ancien Conducteur MJ redondant et déport des fiches adversaires M1 hors du Livre Campagne (centralisées dans [Livre XII §49.1](../livre_12.html#sec-49-1) et [Appendice D](../appendice_npcs.html#cat-humanoides)).
- **Intégration au Compendium des PNJ ([`appendice_npcs.html`](../appendice_npcs.html)) & Correctifs Codex :**
  - Les `24` profils de *Chroniques du Nadir* (équipage, pré-tirés, M1 Morissherc, M2 Cargo Haman, faune Acte II Avaleur) sont désormais indexés dans l'**Appendice D (`A.IV`)** avec recherche plein texte, filtres par mission/source et ancres directes (`#npc-dan-morissherc`, `#npc-herc`, `#npc-moriss`, `#npc-homme-de-main-morissherc`).
  - Correctif du rechargement par ancre URL (`campagne_nadir.html#camp-mission-1`) et unification du menu latéral via [`js/sidebar.js`](../js/sidebar.js).

---

## `v0.1.5` — 2026-12-12 : Refonte & Organisation Complète de *Chroniques du Nadir* (`CAM-024`, `CAM-025`)

- **Réorganisation disque par rôle et par Acte (`CAM-025`) :**
  - Séparation des dossiers [`lore/`](lore/arc_campagne.md), [`archives/`](archives/notes_archives_maptool.md), [`scenarios/`](scenarios/acte_0_prologue/00_introduction_recrutes.md) (`acte_0_prologue` à `acte_4_but_ultime`), [`plans/`](plans/vaisseaux/nadir_vue_ensemble.svg) (`vaisseaux/`, `secteur/`, `missions/`) et [`fiches/adversaires/`](fiches/adversaires/m1_morissherc/dan_morissherc.json) (`m1_morissherc/`, `m2_cargo_haman/`).
  - Création du squelette canonique [`02_mission_2_cargo_haman.md`](scenarios/acte_1_contrebande/02_mission_2_cargo_haman.md) pour combler l'écart `M1 ➔ M3` et préparer `CAM-010`.
  - Création du manifeste central [`manifest.json`](manifest.json) indexant les 5 Actes, 20 documents, 9 plans SVG et 19 fiches JSON.
- **Ergonomie MJ du Livre Campagne ([`campagne_nadir.html`](../campagne_nadir.html)) :**
  - Démêlage complet des sections **VII (`Mission 2 : Cargo Haman`)** et **VIII (`Acte II : L'Avaleur & Missions`)** tout en préservant les ancres existantes (`27` textes compilés, `22` pages synchronisées).
  - Barre de **7 vues rapides** (`Vue d'ensemble`, `Vaisseau & Équipage`, `Actes 0 & I`, `Acte II : Avaleur`, `Actes III & IV`, `⚙ Boîte à outils MJ`, `Tout afficher`) et **Boîte à outils MJ** dynamique (matrice des missions filtrable, galerie des 9 plans, annuaire des 19 fiches, guides).
- **Lecture directe des scénarios & ouverture 1 clic des fiches :**
  - Intégration des `20` documents de [`manifest.json`](manifest.json) dans [`doc_viewer.html`](../doc_viewer.html) (`?doc=nadir:...`) avec sommaire live, navigation **Précédent / Suivant**, panneau **Ressources Liées** et mode impression.
  - Support `?preset=chroniques_nadir/fiches/...json` dans [`fiche_pj.html`](../fiche_pj.html) et boutons **🪪 Ouvrir dans Fiche PJ** sur l'ensemble des 19 fiches du Livre Campagne, du lecteur et de la Boîte à outils MJ.
- **Introduction & Carte du Secteur (`CAM-024`, 2026-12-09) :** Refonte du `doc-lead` dans `entete/bloc-00.md` et création du 9e plan vectoriel original [`plans/secteur/secteur_chroniques_nadir.svg`](plans/secteur/secteur_chroniques_nadir.svg) (7 systèmes de Zone 02, déchirure Avaleur, zoom orbital Système de Janus).

---

## `v0.1.4` — 2026-12-08 : Nouveau Monde *Serralis* & But Ultime Actes III–IV (`CAM-021`)

- **Nouveau système & monde canonique (`Serral / Serralis`) :** Ajout dans `data/atlas_mondes.json` et `atlas_mondes.html` du système classifié **Serral** (`Serral-Prime`, planète **Serralis**, espèce `Dryades de Serralis`) en marge secrète de la **Zone 02 (Capricius)** : monde non technologique riche en eau, forêts et végétation où la **5e Force** jaillit nativement, assujetti en secret par l'Empire (chasse aux Dryades pour l'esclavage exotique).
- **Passé Capitaine / Darena / John :** Le **Capitaine balafré** a libéré **Darena** de son esclavagisme bien avant le vol de l'*INS Tacitus* sur Ferron, et a navigué dans sa jeunesse sur le même équipage que **John** (*Starlight Voyager*).
- **Acte III & Acte IV séparés avec tableaux brouillon ([`acte_3_janus_serralis.md`](scenarios/acte_3_janus_serralis/acte_3_janus_serralis.md) & [`acte_4_but_ultime.md`](scenarios/acte_4_but_ultime/acte_4_but_ultime.md)) :**
  - **Acte III (Section IX `#camp-acte-3`) :** Tableaux brouillon `M10–M13` (*Fantômes de Janus*, *Convoi Fantôme de Voryn*, *Brumes de Serralis*, *Piste de Tiber-Gard*) et `S11–S15` (dont *Le Jardin dans le Noir* pour préparer le Sanctuaire).
  - **Acte IV (Section X `#camp-but-ultime`) :** Tableaux brouillon `M14–M16` (*Brèche de Tiber-Gard*, *Cages de Voryn*, *Un Seul Coup, Deux Buts*) et `S16–S19` (dont *La Fenêtre de John*) contre le **Sénateur Malen Voryn** et le **Général-Commodore Kaelen Vance**, avec option **Sanctuaire de l'Avaleur (`Route C`)** et pont subtil vers **Vardis** (*Killtime* 1775 HSC).
- **Livre Campagne & Fiches :** Sections **IX (`#camp-acte-3`)** et **X (`#camp-but-ultime`)** dans [`campagne_nadir.html`](../campagne_nadir.html) et `chroniques_nadir/livre_campagne.json`, mise à jour de `darena.json`, `capitaine.json`, `arc_campagne.md`, `00_introduction_recrutes.md`, `09_mission_9_point_non_retour.md`, `S8/S9` et `data/kanban_rp.json` (`CAM-021`).

---

## `v0.1.3` — 2026-12-08 : Vaisseau auxiliaire embarqué *Le Vesper* (ex-*INS-T4*) (`CAM-008`)

- **Nouveau vaisseau auxiliaire canonique :** La « navette d'assaut » générique du `Pont 4 #3` devient ***Le Vesper*** (ex-***INS-T4***, corvette-navette furtive d'assaut `21 m × 12 m` construite sur Ferron avec l'*INS Tacitus* : `1–2` pilotes + `6–8` passagers, soute `4 t`, `6` scaphandres EVA, pince magnétique d'abordage, autonomie `7 j`, mode *Blackout* `20–30 min`, **sans moteur Warp**).
- **Fiche Véhicule SysRP v0.9.0 (`Livre V §22`) :** Palier `51–1 000 dégâts` (`Coque & Cockpit 900 PV`, `Propulseurs 500 PV`, `Bouclier 300 PV`, `Tourelle laser bi-tube 250 PV`, `Furtivité/Senseurs 200 PV`, `Pince & Sas EVA 200 PV`).
- **8e plan SVG original & Intégration complète :** Création de [`plans/vaisseaux/vesper_corvette_auxiliaire.svg`](plans/vaisseaux/vesper_corvette_auxiliaire.svg), mise à jour de [`plans/vaisseaux/nadir_pont_4_soute_serre.svg`](plans/vaisseaux/nadir_pont_4_soute_serre.svg) et [`plans/vaisseaux/nadir_vue_ensemble.svg`](plans/vaisseaux/nadir_vue_ensemble.svg), ajout de la section `2.3` dans [`campagne_nadir.html`](../campagne_nadir.html), alignement de tous les scénarios (`M1`, `M2`, `M3`, `M6`, `M7`, `M8`), de `data/atlas_mondes.json` et de `data/kanban_rp.json`.

---

## `v0.1.2` — 2026-12-06 : Rédaction complète des 17 missions de l'Acte II (`M3–M9` & `S1–S10`) (`CAM-020`)

- **7 Main Quests complètes prêtes à jouer (SysRP `v0.9.0`) :** [`03_mission_3_lendemain_crash.md`](scenarios/acte_2_avaleur/03_mission_3_lendemain_crash.md), [`04_mission_4_ombre_verins.md`](scenarios/acte_2_avaleur/04_mission_4_ombre_verins.md), [`05_mission_5_prix_nytharite.md`](scenarios/acte_2_avaleur/05_mission_5_prix_nytharite.md), [`06_mission_6_boite_noire_train.md`](scenarios/acte_2_avaleur/06_mission_6_boite_noire_train.md), [`07_mission_7_archives_du_fond.md`](scenarios/acte_2_avaleur/07_mission_7_archives_du_fond.md), [`08_mission_8_derniere_piece_traque.md`](scenarios/acte_2_avaleur/08_mission_8_derniere_piece_traque.md) et [`09_mission_9_point_non_retour.md`](scenarios/acte_2_avaleur/09_mission_9_point_non_retour.md) (briefing, défis `§10` étape par étape, scènes tactiques `3 vs 4 PJ`, blocs adversaires, et les 3 branches finales dont le **Portail / Trou de Ver réversible Z7**).
- **2 Playbooks Side Quests (`10` scénarios complets) :** [`side_quests_s1_s5_strategiques.md`](scenarios/acte_2_avaleur/side_quests_s1_s5_strategiques.md) (`S1–S5`) et [`side_quests_s6_s10_exploration_equipage.md`](scenarios/acte_2_avaleur/side_quests_s6_s10_exploration_equipage.md) (`S6–S10`).
- **Jauges MJ transversales & Intégration Codex :** Tableau des `3` jauges d'Acte II (Réparations `0/4➔4/4`, Intel `I-Gueule / I-Fond / I-Bonus`, Alerte `0➔5`) dans [`guide_acte_2_avaleur.md`](scenarios/acte_2_avaleur/guide_acte_2_avaleur.md), `7` fiches dépliables `M3–M9` + `2` playbooks dépliables `S1–S10` dans le Livre Campagne ([`#camp-missions-avaleur`](../campagne_nadir.html#camp-missions-avaleur)) et suivi `CAM-020`.

---

## `v0.1.1` — 2026-12-06 : Arc Acte II complet (*Missions, Gangs, XP & Évasion Réversible*) (`CAM-019`)

- **Nouveau guide scénaristique & section VIII du Livre Campagne :** [`guide_acte_2_avaleur.md`](scenarios/acte_2_avaleur/guide_acte_2_avaleur.md) et section [`#camp-missions-avaleur`](../campagne_nadir.html#camp-missions-avaleur) intégrés dans `chroniques_nadir/livre_campagne.json` (`20` textes compilés, menus des `22` pages synchronisés).
- **Postulat post-crash & 5 gangs de Havre-Vérin :** *Le Nadir* reste habitable mais cloué au sol (`4` composants manquants) ; progression en double compteur (Réparations + Intel d'Évasion) face aux `5` gangs urbains (*Grappins Rouges*, *Syndicat du Flux*, *Brise-Vérins*, *Gueules-Noires*, *Écoutants du Fond*).
- **Catalogue de quêtes, XP SysRP v0.9.0 & Temps de jeu :** `7` Main Quests (`M3–M9`) et `10` Side Quests (`S1–S10`) calibrées sur le moteur `Livre I §5` (`9–11 séances / ~30–36 h / ~50–58 XP Total` en ligne droite ; `12–15 séances / ~40–50 h / ~62–75 XP Total` en campagne riche sur `4–8 semaines` in-game).
- **3 voies d'évasion & Sortie Réversible (`M9`) :** **Route A** (*La Gueule Z1*, aller simple brutal), **Route B** (*Évent Intestinal Z6*, aller simple aléatoire) et **Route C** (*Portail / Trou de Ver du Cœur Z7*, exigeant `M6 + M7` + intel bonus `S3/S5` + convertisseur Warp réparé — seule sortie permettant au *Nadir* de **revenir** dans l'Avaleur en Acte III).
- **Données synchronisées :** Mise à jour de [`lore_avaleur_de_mondes.md`](lore/lore_avaleur_de_mondes.md), [`arc_campagne.md`](lore/arc_campagne.md), `data/atlas_mondes.json` et `data/kanban_rp.json` (`CAM-019`).

---

## `v0.1.0` — 2026-12-05 : Fondation complète de *Chroniques du Nadir*

### 1. Identité Canonique & Propreté Commerciale (`CAM-001`, `CAM-002`, `CAM-015`)
- **Renommage du vaisseau & de la campagne :** Abandon définitif du nom provisoire *Aeschylus* au profit du croiseur furtif Warp impérial ***INS Tacitus*** (construit sur **Ferron**), volé à la livraison par le Capitaine balafré et rebaptisé ***Le Nadir***.
- **Zéro asset tiers :** Purge complète des `25` images récupérées de 2015 (`0` image `.jpg`/`.png`/`.webp`/`.gif` dans `chroniques_nadir/`) ; tous les plans tactiques et coupes sont produits en **`.svg` vectoriels 100 % originaux** (`7` SVG validés XML).
- **Livre Campagne intégré au Codex :** Rédaction des sources Markdown (`chroniques_nadir/content/sections/`), compilation vers [`livre_campagne.json`](livre_campagne.json) (`15` textes synchronisés), publication sur [`campagne_nadir.html`](../campagne_nadir.html) et section **Campagnes (`C.I`)** dans le menu des `22` pages.

### 2. Le Vaisseau *Le Nadir* — 4 Ponts Écrits & 5 Plans SVG (`CAM-008`)
- Plan d'ensemble longitudinal (`115 m × 54 m`) et **4 plans de ponts tactiques (`1 case = 1,5 m`)** :
  - [`plans/vaisseaux/nadir_vue_ensemble.svg`](plans/vaisseaux/nadir_vue_ensemble.svg)
  - [`plans/vaisseaux/nadir_pont_1_commandement.svg`](plans/vaisseaux/nadir_pont_1_commandement.svg) (passerelle furtive de Babushka, centre holo, brouillage arcanique, tourelles escamotables)
  - [`plans/vaisseaux/nadir_pont_2_quartiers.svg`](plans/vaisseaux/nadir_pont_2_quartiers.svg) (salle de conférence `#1`, quartiers clos du Capitaine `#2`, Sara `#3`, cabines PJ `#4`, mess `#5`, armurerie `#6`)
  - [`plans/vaisseaux/nadir_pont_3_operations.svg`](plans/vaisseaux/nadir_pont_3_operations.svg) (ingénierie de Max `#1`, **convertisseur Warp instable `#2`**, infirmerie de Gunther `#4`, 6 capsules)
  - [`plans/vaisseaux/nadir_pont_4_soute_serre.svg`](plans/vaisseaux/nadir_pont_4_soute_serre.svg) (**serre hydroponique de Darena `#1`**, soute, navette d'abordage `#3`, cales anti-scan).

### 3. `19` Fiches JSON `v3` Validées SysRP `v0.9.0` (`CAM-003`, `CAM-004`, `CAM-005`, `CAM-006`)
Toutes les fiches passent `CodexSheetCore.validateSheetBudget`, le catalogue `appendice_objets.json` et `vttRules.sheetToTokenData` (`19/19` valides) :
- **Équipage PNJ (`fiches/equipage/`, `6` fiches) :** `Le Capitaine`, `Sara`, `Max`, `Gunther`, `Babushka` et `Darena` *(historique canonique complet : dryade de longévité séculaire/millénaire, sauvée jadis par le Capitaine avec promesse de l'aider à retrouver ses proches durant sa vie humaine à lui)*.
- **Recrues Pré-tirées PJ (`fiches/pretires/`, `5` fiches) :** `Korr` (Gros bras Vardien), `Renzo` (Tireur d'élite Humain), `Nyx` (Infiltratrice Cléienne), `Soraïa` (Arcaniste Mikyai) et `Moreau` (Médic/Face Humain).
- **Adversaires M1 & M2 (`fiches/adversaires/`, `8` fiches) + Bestiaire Acte II :**
  - *Mission 1 :* `Dan Morissherc`, `Herc`, `Moriss`, `Homme de main` (`goon_morissherc`).
  - *Mission 2 (Cargo Haman) :* `Jack Blyss`, `Westbrooke`, `Niki`, `Garde Haman`.
  - *Bestiaire Acte II :* tableau étalonné v0.9.0 (*Motsiko*, *Slime / Slimey*, *SaleLamandre*, *Swarm de Glace / de Feu*, *Spaceworm*).

### 4. Acte 0 & Mission 1 — Playtest `3 h` chez Dan Morissherc (`CAM-009`)
- **Acte 0 — *Recrutés* ([`00_introduction_recrutes.md`](scenarios/acte_0_prologue/00_introduction_recrutes.md)) :** Sara engage les **héros des joueurs** (`Pont 2 #1`). Visite guidée complète avec **Max** rencontrant **tous les PNJ à leur poste sauf le Capitaine** (retiré porte close dans ses quartiers `#2`) : Babushka, Sara, Gunther, Max (`Pont 3 #2` — **épreuve rapide supervisée sans toucher** ➔ **rendez-vous privé** sur le convertisseur Warp évitant le pire crash possible dans l'Avaleur si réussi, sans impact si échoué), puis découverte surprise de **Darena** (`Pont 4 #1`).
- **Mission 1 — Le Prêteur sur Gages ([`01_mission_1_morissherc.md`](scenarios/acte_1_contrebande/01_mission_1_morissherc.md) + [`mission_1_echoppe_morissherc.svg`](plans/missions/mission_1_echoppe_morissherc.svg)) :** One-Shot `3 h` prêt à jouer pour `3–4` PJ (sans révéler l'Avaleur de Mondes) : récupération du régulateur de flux nytharite, `3` voies d'approche (`4/6/8`), alarme silencieuse Tour `4` et reddition de Dan dès la chute d'Herc.

### 5. Acte II — L'Avaleur de Mondes (`7` Zones) & Les `3` Sites de Crash (`CAM-017`)
- **Dossier complet & Coupe SVG originale :** [`lore_avaleur_de_mondes.md`](lore/lore_avaleur_de_mondes.md) & [`plans/secteur/avaleur_de_mondes_coupe.svg`](plans/secteur/avaleur_de_mondes_coupe.svg).
- **Cosmologie & Lois Physiques (`7` Zones) :**
  - Créature hyperdimensionnelle de la **taille d'une petite galaxie** avalant des planètes entières qui explosent en **Zone 1** ; *Le Nadir* crashe en **Zone 2**.
  - **Noir absolu interne** (tout feu/lumière visible au loin), **gravité radiale sur les parois**, **Zéro-G au centre** parcouru en ligne droite par le **Train de Débris**, **pluies de débris permanentes** (pires quand le ver mange, avec chutes parfois lourdes) et **poussée digestive vers les intestins** (millions d'années au total, mais bouleversements rapides forçant villes et villages à repousser le terrain ou déplacer leurs installations).
  - **Impératif de furtivité :** le **scavenging** étant l'économie la plus efficace à court/moyen terme, garder *Le Nadir* caché est vital pour éviter d'en faire la cible n° 1 du secteur.
- **3 Sites de Crash en Zone 2 (Défi d'Atterrissage `Livre II §10` + bonus défi Max `5.1`) :**
  1. **Havre-Vérin (Cité de Survivants)** — `4 500–6 000` hab., multiethnique à majorité humaine, sur vérins géants ; scavenging + minage/industrie coûteux (`[E3/E4]`) ; sûre dans l'urgence mais contraignante à moyen terme (`4` PNJ : *Mara Vane*, *Borin Keld*, *Lyra Solis*, *Drak Hoss*).
  2. **La Faille Muette & Les Veilleurs d'Ombre (Canyon)** — `120–180` hab., tribu secrète en blackout intégral + capteurs sismiques ; terrain dangereux mais **vaisseau caché** et aide possible via Darena (`3` PNJ : *Ancienne Naeva*, *Kael*, *Tikk*).
  3. **Ranch Kallor (Pire Crash)** — `60–90` hab., remorques chenillées (`[E2/E3]`) ; plusieurs locaux tués à l'impact, **ennemis immédiats au débarquement** et **épave non caché** dans le noir absolu (`3` PNJ : *Harlen Kallor*, *Jora Kallor*, *Mekka*).

---

## Prochaines étapes (`board-campagne-nadir`)

- `CAM-007` : Recenser l'équipement spécifique de campagne `[E3/E4]` dans `appendice_objets.json`.
- `CAM-010` : Détailler le scénario tactique **Mission 2 — Cargo Haman** (+ plan original).
- `CAM-011..012` : Importer scènes/jetons dans la Table VTT (`tables.html`) et fiche Quickstart 1 page.
- `CAM-013..014` : Annonce de recrutement playtest Montréal `H2G` & grille post-playtest.
- `CAM-016` : Portraits/tokens originaux des PNJ & adversaires dans `chroniques_nadir/tokens/`.
