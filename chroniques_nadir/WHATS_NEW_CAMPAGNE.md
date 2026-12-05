# What's New — Campagne I : *Chroniques du Nadir* (`v0.1.0`)

> **Date : `2026-12-05`** · **Système :** SysRP [`v0.9.0`](../WHATS_NEW.md) · **Livre Campagne :** [`campagne_nadir.html`](../campagne_nadir.html)  
> **Kanban Campagne :** [`kanban_rp.html`](../kanban_rp.html) (`board-campagne-nadir` — `CAM-001..CAM-018`)

---

## `v0.1.0` — 2026-12-05 : Fondation complète de *Chroniques du Nadir*

### 1. Identité Canonique & Propreté Commerciale (`CAM-001`, `CAM-002`, `CAM-015`)
- **Renommage du vaisseau & de la campagne :** Abandon définitif du nom provisoire *Aeschylus* au profit du croiseur furtif Warp impérial ***INS Tacitus*** (construit sur **Ferron**), volé à la livraison par le Capitaine balafré et rebaptisé ***Le Nadir***.
- **Zéro asset tiers :** Purge complète des `25` images récupérées de 2015 (`0` image `.jpg`/`.png`/`.webp`/`.gif` dans `chroniques_nadir/`) ; tous les plans tactiques et coupes sont produits en **`.svg` vectoriels 100 % originaux** (`7` SVG validés XML).
- **Livre Campagne intégré au Codex :** Rédaction des sources Markdown (`chroniques_nadir/content/sections/`), compilation vers [`livre_campagne.json`](livre_campagne.json) (`15` textes synchronisés), publication sur [`campagne_nadir.html`](../campagne_nadir.html) et section **Campagnes (`C.I`)** dans le menu des `22` pages.

### 2. Le Vaisseau *Le Nadir* — 4 Ponts Écrits & 5 Plans SVG (`CAM-008`)
- Plan d'ensemble longitudinal (`115 m × 54 m`) et **4 plans de ponts tactiques (`1 case = 1,5 m`)** :
  - [`plans/nadir_vue_ensemble.svg`](plans/nadir_vue_ensemble.svg)
  - [`plans/nadir_pont_1_commandement.svg`](plans/nadir_pont_1_commandement.svg) (passerelle furtive de Babushka, centre holo, brouillage arcanique, tourelles escamotables)
  - [`plans/nadir_pont_2_quartiers.svg`](plans/nadir_pont_2_quartiers.svg) (salle de conférence `#1`, quartiers clos du Capitaine `#2`, Sara `#3`, cabines PJ `#4`, mess `#5`, armurerie `#6`)
  - [`plans/nadir_pont_3_operations.svg`](plans/nadir_pont_3_operations.svg) (ingénierie de Max `#1`, **convertisseur Warp instable `#2`**, infirmerie de Gunther `#4`, 6 capsules)
  - [`plans/nadir_pont_4_soute_serre.svg`](plans/nadir_pont_4_soute_serre.svg) (**serre hydroponique de Darena `#1`**, soute, navette d'abordage `#3`, cales anti-scan).

### 3. `19` Fiches JSON `v3` Validées SysRP `v0.9.0` (`CAM-003`, `CAM-004`, `CAM-005`, `CAM-006`)
Toutes les fiches passent `CodexSheetCore.validateSheetBudget`, le catalogue `appendice_objets.json` et `vttRules.sheetToTokenData` (`19/19` valides) :
- **Équipage PNJ (`fiches/equipage/`, `6` fiches) :** `Le Capitaine`, `Sara`, `Max`, `Gunther`, `Babushka` et `Darena` *(historique canonique complet : dryade de longévité séculaire/millénaire, sauvée jadis par le Capitaine avec promesse de l'aider à retrouver ses proches durant sa vie humaine à lui)*.
- **Recrues Pré-tirées PJ (`fiches/pretires/`, `5` fiches) :** `Korr` (Gros bras Vardien), `Renzo` (Tireur d'élite Humain), `Nyx` (Infiltratrice Cléienne), `Soraïa` (Arcaniste Mikyai) et `Moreau` (Médic/Face Humain).
- **Adversaires M1 & M2 (`fiches/adversaires/`, `8` fiches) + Bestiaire Acte II :**
  - *Mission 1 :* `Dan Morissherc`, `Herc`, `Moriss`, `Homme de main` (`goon_morissherc`).
  - *Mission 2 (Cargo Haman) :* `Jack Blyss`, `Westbrooke`, `Niki`, `Garde Haman`.
  - *Bestiaire Acte II :* tableau étalonné v0.9.0 (*Motsiko*, *Slime / Slimey*, *SaleLamandre*, *Swarm de Glace / de Feu*, *Spaceworm*).

### 4. Acte 0 & Mission 1 — Playtest `3 h` chez Dan Morissherc (`CAM-009`)
- **Acte 0 — *Recrutés* ([`00_introduction_recrutes.md`](scenarios/00_introduction_recrutes.md)) :** Sara engage les **héros des joueurs** (`Pont 2 #1`). Visite guidée complète avec **Max** rencontrant **tous les PNJ à leur poste sauf le Capitaine** (retiré porte close dans ses quartiers `#2`) : Babushka, Sara, Gunther, Max (`Pont 3 #2` — **épreuve rapide supervisée sans toucher** ➔ **rendez-vous privé** sur le convertisseur Warp évitant le pire crash possible dans l'Avaleur si réussi, sans impact si échoué), puis découverte surprise de **Darena** (`Pont 4 #1`).
- **Mission 1 — Le Prêteur sur Gages ([`01_mission_1_morissherc.md`](scenarios/01_mission_1_morissherc.md) + [`mission_1_echoppe_morissherc.svg`](plans/mission_1_echoppe_morissherc.svg)) :** One-Shot `3 h` prêt à jouer pour `3–4` PJ (sans révéler l'Avaleur de Mondes) : récupération du régulateur de flux nytharite, `3` voies d'approche (`4/6/8`), alarme silencieuse Tour `4` et reddition de Dan dès la chute d'Herc.

### 5. Acte II — L'Avaleur de Mondes (`7` Zones) & Les `3` Sites de Crash (`CAM-017`)
- **Dossier complet & Coupe SVG originale :** [`lore_avaleur_de_mondes.md`](scenarios/lore_avaleur_de_mondes.md) & [`plans/avaleur_de_mondes_coupe.svg`](plans/avaleur_de_mondes_coupe.svg).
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
