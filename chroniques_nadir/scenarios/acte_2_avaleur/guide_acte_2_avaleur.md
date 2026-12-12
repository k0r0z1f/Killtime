# Missions de l'Acte II — Dans le Ventre de l'Avaleur de Mondes

> **Système cible :** SysRP v0.9.0 (`Livre I §5`, `Livre II §7 & §10`, `Livre V §20 & §22`)  
> **Références :** [`lore_avaleur_de_mondes.md`](../../lore/lore_avaleur_de_mondes.md) · [`arc_campagne.md`](../../lore/arc_campagne.md) · [`avaleur_de_mondes_coupe.svg`](../../plans/secteur/avaleur_de_mondes_coupe.svg)  
> **Durée cible (Acte II seul) :** `9–15 séances` (`~30–50 h` de jeu, `4–8 semaines` in-game) · **Échelle :** `7` Main Quests (`M3–M9`) + `10` Side Quests (`S1–S10`)

---

## 0. Postulat Post-Crash & Double Compteur de Progression

Le crash de la fin de **Mission 2** en **Zone 2 (*Gosier & Terrasses*)** laisse ***Le Nadir*** (ex-*INS Tacitus*) **habitable** — la serre hydroponique de **Darena**, l'infirmerie de **Gunther** et l'atelier de **Max** restent opérationnels comme base avancée — mais **hors d'état de vol** (coque endommagée, propulseurs arrachés, convertisseur Warp hors service).

Pour s'échapper de l'Avaleur de Mondes, l'équipage doit faire progresser **deux fronts en parallèle** :

1. **Remettre *Le Nadir* en état de vol (4 composants critiques manquants) :**
   - **Pièce 1 :** Injecteurs / bobines subluminiques *(pour quitter la paroi et naviguer entre zones)*.
   - **Pièce 2 :** Matrice nytharite / régulateur auxiliaire *(pour stabiliser les boucliers et l'énergie de vol)*.
   - **Pièce 3 :** Composant terminal adapté à la voie d'évasion choisie *(surchargeur de poussée/bouclier pour la Gueule **ou** blindage anti-acide & stabilisateur 5e Force pour les zones profondes)*.
   - **Pièce 4 :** Réparation complète et calibrage du **convertisseur Warp** (`Pont 3 #2`) *(indispensable pour la sortie ultime par Portail / Trou de Ver)*.
   - **Statut du *Vesper* (`Pont 4 #3`) :** Protégé dans sa baie durant l'impact, le vaisseau auxiliaire furtif survit intact mais sa rampe arrière est coincée et ses condensateurs subluminiques sont à sec en `M3`. Une fois la baie dégagée et l'alimentation rétablie (`P1–P2`), ***Le Vesper*** redevient le vecteur d'opération idéal en Zéro-G (`M6`) et zones profondes (`M7`, `S6–S7`) sans exposer *Le Nadir* — mais, dépourvu de moteur Warp et trop léger pour la Zone 1 ou les Zones 5–7, il ne peut pas évacuer l'équipage hors du ver.
2. **Collecter l'Intel d'Évasion (le vrai verrou de l'arc) :**
   - En Zone 2, presque personne ne croit qu'une évasion soit possible. Les rares données fiables sont fragmentées entre factions hostiles, épaves du **Train de Débris** et zones profondes (`Zones 4–7`).
   - Le **noircissement complet (*blackout*)** autour du *Nadir* reste vital tout au long de l'arc : dès que les gangs ou les autorités de **Havre-Vérin** localisent un croiseur furtif impérial intact, ils tentent de le saisir ou de le désosser.

### Tableau Récapitulatif des Jauges d'Acte II (Suivi MJ)

| Jauge | Échelle | Comment ça progresse | Seuil Critique |
| :--- | :---: | :--- | :--- |
| **Réparations du *Nadir*** | `0/4` ➔ `4/4` | **`P1`** Injecteurs (`M4`), **`P2`** Matrice (`M5`), **`P3`** Composant Route (`M8`), **`P4`** Convertisseur Warp (`M8`). | `2/4` : vols courts Z2–Z3.<br>`4/4` : évasion (`M9`). |
| **Intel d'Évasion** | `3` clés | **`I-Gueule`** (`M6`), **`I-Fond`** (`M7`), **`I-Bonus`** (`S3` *Capteurs Tikk* ou `S5` *Cartographe Fou*). | `I-Gueule` ➔ Route A.<br>`I-Fond` ➔ Route B.<br>`Tout + P4` ➔ **Route C**. |
| **Jauge d'Alerte / Visibilité** | `0` ➔ `5` | Crash Site A (`+1`) / C (`+2`), feux/projecteurs non maîtrisés (`+1`), ébruitement `M4–M7` (`+1`). Réduit par `S2` (`-2`), `S3` (`-1`), `S9` (`-1`). | À **`5/5`**, *Le Nadir* est localisé ➔ déclenche **`M8`** (*Le Siège*). |

---

## 1. Les 5 Gangs de Havre-Vérin

En complément des quatre pouvoirs établis dans [`lore_avaleur_de_mondes.md`](../../lore/lore_avaleur_de_mondes.md) (**Intendante Mara Vane** du Conseil des Vérins, **Maître-Vérin Borin Keld** de la Guilde d'Ancrage, **Sœur-Courtière Lyra Solis** du marché noir et **Capitaine-Prévôt Drak Hoss** de la Milice), **cinq gangs majeurs** se disputent la cité sur vérins et ses pièces détachées :

| Gang | Territoire & Profil | Activités & Ressources | Lien avec les Missions |
| :--- | :--- | :--- | :--- |
| **1. Les Grappins Rouges** | Bordures extérieures & rampes de largage · Scavengers brutaux | Moissonnent le **Train de Débris** et les épaves fraîches ; rackettent les équipes indépendantes. | Disputent la Pièce 1 (`M4`), l'épave scientifique (`M6`) et raident le Ranch Kallor (`S4`). |
| **2. Le Syndicat du Flux** | Quartiers techniques & caches étanches · Contrebandiers `[E4]` | Trafiquent cellules nytharites, avionique et pièces Warp hors Dîme ; guerre froide avec **Lyra Solis**. | Détiennent/négocient la Pièce 2 (`M5`), en guerre contre les Gueules-Noires (`S2`). |
| **3. Les Brise-Vérins** | Tunnels sous-plateformes & fondations · Ex-mineurs endettés | Saboteurs et prolétaires armés qui contrôlent les galeries de maintenance sous la cité. | Peuvent aider ou bloquer l'accès aux alliages lourds (`S1`) et aux passages clandestins (`M4`). |
| **4. Les Gueules-Noires** | Docks, entrepôts & fosses · Mercenaires & racketteurs | Tiennent les entrepôts portuaires, le trafic d'armes lourdes et les arènes clandestines ; bras armé officieux des élites. | Gardes/hommes de main en cité (`M4`, `M8`), rivaux du Syndicat (`S2`), organisateurs de l'Arène (`S10`). |
| **5. Les Écoutants du Fond** | Bas-fonds & fissures chaudes · Culte fanatique du Ver | Vénèrent l'Avaleur et ses radiations ; méprisés en cité, mais détiennent des **mythes et archives étrangement exacts** sur les cycles digestifs et les Zones 5–7. | Piste clé vers le **Jabot (`M7`)** et le **Cartographe Fou (`S5`)**. |

---

## 2. Trame Principale — 7 Main Quests (`M3` à `M9`)

### Phase I — Survie & État des lieux (`Zone 2`)

- **M3 — [*Lendemain de Crash*](03_mission_3_lendemain_crash.md)** (`Main — Ouverture`)
  - **Scénario complet :** [`03_mission_3_lendemain_crash.md`](03_mission_3_lendemain_crash.md)
  - **Durée / Seuils / XP :** `1 séance (3 h)` · Seuils `Facile 4 / Standard 6` · `~2 XP liés + 2 XP libres`
  - **Objectifs :** Sécuriser et **camoufler *Le Nadir*** dans le noir absolu, gérer la conséquence immédiate du site d'impact (**Site A** Havre-Vérin / **Site B** Faille Muette / **Site C** Ranch Kallor), et dresser avec **Max** l'inventaire des 4 composants manquants.
  - **Hameçon :** Premier contact avec la réalité physique du ver (pluie de débris, secousses du terrain) et constat brutal que personne en Zone 2 ne connaît de sortie viable.

### Phase II — Pièces Critiques & Panier de Crabes en Cité (`Zone 2`)

- **M4 — [*L'Ombre sur les Vérins*](04_mission_4_ombre_verins.md)** (`Main — Infiltration / Diplomatie urbaine`)
  - **Scénario complet :** [`04_mission_4_ombre_verins.md`](04_mission_4_ombre_verins.md)
  - **Durée / Seuils / XP :** `1–2 séances (4–5 h)` · Seuils `Standard 6 / Difficile 8` · `~3 XP liés + 2 XP libres`
  - **Objectifs :** Entrer dans **Havre-Vérin** incognito (sans trahir l'existence d'un croiseur impérial intact) pour localiser et récupérer la **Pièce 1** *(injecteurs / bobines subluminiques)* accaparée par les **Grappins Rouges** / **Gueules-Noires** ou mise sous scellés par le **Prévôt Hoss**.
  - **Débouché :** Premières manœuvres dans les guerres de gangs et découverte d'une rumeur crédible : un ancien équipage scientifique aurait cartographié les cycles du ver avant de disparaître dans l'axe Zéro-G.

- **M5 — [*Le Prix du Nytharite*](05_mission_5_prix_nytharite.md)** (`Main — Braquage / Guerre de Gangs`)
  - **Scénario complet :** [`05_mission_5_prix_nytharite.md`](05_mission_5_prix_nytharite.md)
  - **Durée / Seuils / XP :** `1–2 séances (4–5 h)` · Seuils `Standard 6 / Difficile 8` · `~3 XP liés + 3 XP libres`
  - **Objectifs :** Mettre la main sur la **Pièce 2** *(matrice nytharite / régulateur auxiliaire)* au cœur d'une confrontation triangulaire entre le **Syndicat du Flux**, **Lyra Solis** et la **Milice du Dôme**.
  - **Débouché :** Alliances ou trahisons durables en cité. *Le Nadir* retrouve la capacité d'effectuer des **vols courts à basse altitude** en Zone 2–3 (risqués à cause du blackout lumineux), mais **ne peut toujours pas quitter le ver**.

### Phase III — La Chasse à l'Intel d'Évasion *(Verrou Narratif de l'Arc)*

*Pour trouver un moyen d'évasion fiable, l'équipage doit recouper **au moins deux sources majeures** (`M6` et `M7`), voire y ajouter une **intel bonus** (`S3` ou `S5`) pour débloquer la meilleure sortie possible.*

- **M6 — [*La Boîte Noire du Train de Débris*](06_mission_6_boite_noire_train.md)** (`Main — Expédition Zéro-G, Zones 2–3`)
  - **Scénario complet :** [`06_mission_6_boite_noire_train.md`](06_mission_6_boite_noire_train.md)
  - **Durée / Seuils / XP :** `1 séance (3–4 h)` · Seuil `Difficile 8` · `~2 XP liés + 3 XP libres`
  - **Objectifs :** S'élancer à bord du ***Vesper*** (en mode *Blackout*) puis au grappin EVA vers le **Train de Débris** central (Zéro-G, pluies de blocs) pour atteindre l'épave d'un ancien vaisseau éclaireur/scientifique avant que les **Grappins Rouges** ne la découpent.
  - **Intel obtenue :** Modèle des **cycles de repas du Ver** — permet de prédire *quand* la **Gueule (`Zone 1`)** s'ouvre, mais révèle la violence des explosions planétaires : sortir par la bouche exige un timing à la seconde près et une poussée/défense maximale.

- **M7 — [*Les Archives du Fond*](07_mission_7_archives_du_fond.md)** (`Main — Enquête / Survie, Havre-Vérin ➔ Zone 4 Jabot`)
  - **Scénario complet :** [`07_mission_7_archives_du_fond.md`](07_mission_7_archives_du_fond.md)
  - **Durée / Seuils / XP :** `1–2 séances (4–5 h)` · Seuils `Difficile 8 / Très Difficile 10` · `~3 XP liés + 3 XP libres`
  - **Objectifs :** Remonter la piste d'une relique ou d'un survivant des **Écoutants du Fond** jusque dans le **Jabot (`Zone 4`)**, cimetière de fragments continentaux peuplé de faune alien (*Motsikos*, *Slimeys*, *SaleLamandres*).
  - **Intel obtenue :** Preuve qu'il existe **d'autres issues vers le bas** — des **fissures digestives / puits de 5e Force (`Zone 6`)** et la **singularité du Cœur (`Zone 7`)** où l'Avaleur ouvre ses brèches dimensionnelles.

- **M8 — [*La Dernière Pièce & La Traque*](08_mission_8_derniere_piece_traque.md)** (`Main — Crise / Siège du Vaisseau`)
  - **Scénario complet :** [`08_mission_8_derniere_piece_traque.md`](08_mission_8_derniere_piece_traque.md)
  - **Durée / Seuils / XP :** `1–2 séances (4–5 h)` · Seuils `Difficile 8–10` · `~3 XP liés + 3 XP libres`
  - **Objectifs :** Une faction rivale (gang trahi, Prévôt **Drak Hoss** ou **Mara Vane**) finit par **localiser *Le Nadir***. Il faut simultanément arracher la **Pièce 3** *(correspondant à la voie d'évasion préparée)* et défendre ou évacuer d'urgence le site du vaisseau sous feu ennemi.

### Phase IV — Le Choix & L'Évasion

- **M9 — [*Point de Non-Retour*](09_mission_9_point_non_retour.md)** (`Main — Finale à Embranchement`)
  - **Scénario complet :** [`09_mission_9_point_non_retour.md`](09_mission_9_point_non_retour.md)
  - **Durée / Seuils / XP :** `1–2 séances (4–6 h)` · Seuils `Difficile 10–12` · `~3 XP liés + 5 XP libres`
  - **Objectifs :** Selon l'intel accumulée et l'état technique du *Nadir*, le Capitaine et les PJ choisissent et exécutent l'une des **3 voies d'évasion** (*cf. section 5*) face aux menaces ultimes du ver (**Spaceworm**, radiations de trou noir / 5e Force, assauts finaux).

---

## 3. Quêtes Secondaires — 10 Side Quests (`S1` à `S10`)

En moyenne, une table joue **3 à 5 side quests** selon ses besoins (pièces, camouflage, crédits, alliés, intel bonus ou histoires d'équipage).

### A. Side Quests Stratégiques *(Playbook : [`side_quests_s1_s5_strategiques.md`](side_quests_s1_s5_strategiques.md))*

| Code | Titre | Faction / Lieu | Durée & XP | Récompense Stratégique |
| :--- | :--- | :--- | :---: | :--- |
| **S1** | ***Les Vérins qui Cèdent*** | **Borin Keld** & **Brise-Vérins** · Sous-plateformes | `½–1 séance (2–3 h)`<br>`~1–2 XP liés + 2 XP libres` | Accès à des **plaques de blindage lourd** et soudures militaires hors Dîme. |
| **S2** | ***Guerre dans les Tunnels*** | **Gueules-Noires** vs **Syndicat du Flux** · Tunnels | `½–1 séance (2–3 h)`<br>`~1–2 XP liés + 2 XP libres` | Faux laissez-passer, effacement de prime (`Alerte -2`) ou diversion contre un gang rival. |
| **S3** | ***Le Silence de la Faille*** | **Veilleurs d'Ombre** (**Naeva**, **Kael**, **Tikk**) · Canyon / **Darena** | `½–1 séance (2–3 h)`<br>`~1–2 XP liés + 2 XP libres` | **Camouflage thermique/lumineux** pour *Le Nadir* + **capteurs sismiques de Tikk** (**Intel Bonus** requise pour Route C). |
| **S4** | ***Dette de Sang aux Cratères*** | **Ranch Kallor** (**Harlen**, **Jora**, **Mekka**) · Contre raid Grappins Rouges | `½–1 séance (2–3 h)`<br>`~1–2 XP liés + 2 XP libres` | Vivres durables, refuge secondaire et accès au **relais radio longue portée**. |
| **S5** | ***Le Cartographe Fou*** | **Écoutants du Fond** / Geôles du **Prévôt Hoss** | `½–1 séance (2–3 h)`<br>`~1–2 XP liés + 2 XP libres` | Croquis de cicatrice / raccourci `Zone 3 ➔ Zone 5` (**Intel Bonus** requise pour Route C). |

### B. Side Quests d'Exploration, Faune & Équipage *(Playbook : [`side_quests_s6_s10_exploration_equipage.md`](side_quests_s6_s10_exploration_equipage.md))*

| Code | Titre | Faction / Lieu | Durée & XP | Récompense & Enjeu |
| :--- | :--- | :--- | :---: | :--- |
| **S6** | ***Chasse au Spaceworm*** | Contrat **Lyra Solis** · `Zones 3–4` | `½–1 séance (2–3 h)`<br>`~1–2 XP liés + 1–2 XP libres` | Prime massive + **composants organiques/minéraux anti-acide** (atout majeur pour Zones 5–6). |
| **S7** | ***L'Épave de l'Autre Empire*** | `Zone 4` · *Slimeys* & *Swarms Glace/Feu* | `½–1 séance (2–3 h)`<br>`~1–2 XP liés + 1–2 XP libres` | Loot `[E4/E5]` + indice d'un ancien destroyer impérial de **Ferron** jadis englouti. |
| **S8** | ***Les Racines dans le Noir*** | Quête **Darena** · Fragment forestier `Z2–Z3` | `½–1 séance (2–3 h)`<br>`~1–2 XP liés + 1–2 XP libres` | Sauve la serre hydroponique ; renforce le lien avec **Darena** et l'autonomie du bord. |
| **S9** | ***Le Secret du Capitaine / Dette de Sara*** | **Havre-Vérin** · Chantage *INS Tacitus* | `½–1 séance (2–3 h)`<br>`~1–2 XP liés + 1–2 XP libres` | Évite la fuite d'identité du Capitaine/Sara avant l'alerte générale en cité. |
| **S10** | ***L'Arène des Basses-Plateformes*** | **Gueules-Noires** · Docks clandestins | `½–1 séance (2–3 h)`<br>`~1–2 XP liés + 1–2 XP libres` | Crédits rapides, contacts dans la pègre et test tactique SysRP. |

---

## 4. Courbe de Progression XP (SysRP v0.9.0) & Temps de Jeu

### Rappel du Moteur XP (`Livre I §5`)
- **Création :** `0 XP Total` *(les 3–5 entraînements du Bagage valent 0 XP)*.
- **Tarifs normaux (1:1) :** `+1 Entraînement` = **5 XP** · `Spécialisation` = **5 XP** · `Pouvoir arcanique` = **X XP = X PA** · `+1 Caractéristique` = **score d'arrivée** (`N + 1` XP). *(Tout achat hors domaine / voie coûte **×2** en XP lié non pertinent).*
- **Flux cible par séance de `3 h` :** ~**1 à 3 XP liés** (cases cochées sur pistes de longueur = base, plus **max 1 XP/semaine in-game** via drills entre compagnons à bord du *Nadir*) + **+1 à +3 XP libres** attribués par le MJ en fin de mission (`+4 à +5 XP` au final) ➔ **~3 à 5 XP / séance**, soit **1 amélioration majeure toutes les 1 à 2 séances**.

### Tableau Récapitulatif (Acte I + Acte II)

| Phase / Parcours | Séances estimées | Heures de jeu | XP Lié (est.) | XP Libre (MJ) | Cumul XP Total / PJ |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Acte I — M1 (*Dan Morissherc*)** | `1 séance` | `3 h` | `~2 XP` | `+2 XP` | **~4 XP** *(1er achat imminent)* |
| **Acte I — M2 (*Cargo Haman & Crash*)** | `1–2 séances` | `4–5 h` | `~3 XP` | `+3 XP` | **~10 XP** *(1–2 achats effectués)* |
| **Acte II — Main Quests (`M3` à `M9`)** | `7–11 séances` | `24–33 h` | `~19 XP` | `+21 XP` | **~50 XP** *(base trame principale)* |
| **Acte II — Side Quests (`2 à 5 jouées`)** | `2–4 séances` | `6–15 h` | `~3–8 XP` | `+3–9 XP` | **+6 à +17 XP** *(selon exploration)* |
| **Bilan : Ligne Droite** *(`Main + 2 Sides`)* | **`9–11 séances`** *(Acte II)* | **`~30–36 h`** *(Acte II)* | `~22 XP` | `~24 XP` | **`~50–58 XP Total`** *(Vétérans confirmés)* |
| **Bilan : Campagne Riche** *(`Main + 5 Sides`)* | **`12–15 séances`** *(Acte II)* | **`~40–50 h`** *(Acte II)* | `~27 XP` | `~30 XP` | **`~62–75 XP Total`** *(Élite aguerrie)* |

- **Temps écoulé in-game :** **`4 à 8 semaines`** entre le crash en Zone 2 et l'évasion — assez long pour subir 2–4 cycles tectoniques du ver, exploiter les **drills** de bord et maintenir la tension autour de la cachette du *Nadir*.
- **Palier atteint en sortie :**
  - *Ligne droite (`~50–58 XP`) :* 2–3 entraînements (`1d10–1d12`), 1–2 spécialisations, +1 à +2 points d'attribut (ou 3–4 sorts complets).
  - *Campagne riche (`~62–75 XP`) :* début d'accès aux `2d6` sur la compétence signature, prêts pour affronter les escadres de **Ferron** en Acte III.

---

## 5. Les 3 Voies d'Évasion & La Sortie Réversible (Portail / Trou de Ver)

Toutes les sorties ne se valent pas. Trouver comment **sortir** demande déjà une enquête ardue ; trouver comment **revenir** dans l'Avaleur exige d'élucider son secret le plus profond.

| Voie d'Évasion (`M9`) | Prérequis Techniques & Intel | Déroulement & Dangers | Conséquence Acte III (Retour ?) |
| :--- | :--- | :--- | :--- |
| **Route A — La Gueule** *(`Zone 1`)* | **Intel :** `M6` *(cycles de repas)*<br>**Pièces :** Propulseurs + boucliers réparés | Remonter vers l'avant en phase calme, se glisser dans l'ombre d'un astre happé, encaisser les flashs thermiques/débris et forcer les mâchoires à la seconde exacte d'ouverture. | **Aller simple brutal :** *Le Nadir* sort très endommagé dans un secteur aléatoire. **Impossible de revenir** par la gueule (suicide garanti face aux planètes broyées). |
| **Route B — Évent Intestinal** *(`Zone 6`)* | **Intel :** `M7` *(archives du fond)*<br>**Pièces :** Blindage anti-acide & protections 5e Force | Plonger à travers l'Estomac acide (`Z5`) et les Intestins (`Z6`) au milieu des *Spaceworms* et radiations de trou noir pour chevaucher un rejet gravitationnel de **5e Force**. | **Aller simple aléatoire :** Expulsion vers un secteur lointain/inconnu de la galaxie. **Pas de retour possible** (évent instable à sens unique). |
| **Route C — Le Portail / Trou de Ver du Cœur** *(`Zone 7` — Sortie Secrète)* | **Intel complète :** `M6` + `M7` + **Intel Bonus** (`S3` *Capteurs de Tikk* ou `S5` *Cartographe Fou*)<br>**Pièces :** **Convertisseur Warp réparé** & calibré sur la **5e Force** | Descendre jusqu'au **Cœur Hyperdimensionnel (`Zone 7`)** et synchroniser le convertisseur Warp du *Nadir* avec la singularité mouvante au moment où l'entité ouvre ses brèches dimensionnelles. | **Sortie maîtrisée & RÉVERSIBLE :** *Le Nadir* ouvre un **trou de ver stable** vers la destination choisie **et enregistre sa fréquence de résonance**. En Acte III, il devient le **seul vaisseau connu capable d'y revenir** — faisant de l'Avaleur son **repaire imprenable** face à l'Empire de Ferron. |
