# Chroniques du Nadir

> **Campagne Pirate Spatiale & Playtest Présentiel** — *Système de Jeu RP v0.9.0*  
> **Secteur de test :** Montréal (Rosemont–La Petite-Patrie, H2G)  
> **Livre interactif Codex :** [campagne_nadir.html](../campagne_nadir.html)  
> **Suivi de préparation :** Onglet **`Chroniques du Nadir`** dans [kanban_rp.html](../kanban_rp.html)

---

## Vue d'ensemble

**Chroniques du Nadir** suit les **héros des joueurs**, fraîchement recrutés par **Sara** à bord du croiseur Warp furtif ***Le Nadir*** (construit sur le monde-forge impérial de **Ferron** sous le nom officiel ***INS Tacitus*** et volé à la livraison par le **Capitaine balafré**, traqué par les destroyers de Ferron et de **Tiber-Bastion** aux ordres du **Général-Commodore Kaelen Vance** et du **Sénateur Malen Voryn**). Après des premiers coups de contrebande et d'abordage sous la menace des patrouilles, un saut *Warp* d'urgence détraqué par le convertisseur défectueux projette l'équipage hors trajectoire — droit face à l'émergence d'un **Avaleur de Mondes** quittant sa dimension supérieure, avant l'**Acte III** en Ceinture de Janus auprès de **John** (*Starlight Voyager*) sur la piste de **Serralis** ([`scenarios/acte_3_janus_serralis.md`](scenarios/acte_3_janus_serralis.md)) et l'**Acte IV** (*Un seul coup, deux buts* — [`scenarios/acte_4_but_ultime.md`](scenarios/acte_4_but_ultime.md)).

- **Fil conducteur complet :** [`scenarios/arc_campagne.md`](scenarios/arc_campagne.md)
- **Scène d'ouverture :** [`scenarios/00_introduction_recrutes.md`](scenarios/00_introduction_recrutes.md)

---

## Le Vaisseau : *Le Nadir* (ex-*INS Tacitus*, 4 ponts)

Plans vectoriels SVG 100 % originaux (115 m × 54 m, grille tactique 1 case = 1,5 m) :

| Pont | Plan original | Zones clés |
| :--- | :--- | :--- |
| **Vue d'ensemble** | [`plans/nadir_vue_ensemble.svg`](plans/nadir_vue_ensemble.svg) | Silhouette furtive en flèche & coupe longitudinale des 4 ponts |
| **Pont 1 — Commandement** | [`plans/nadir_pont_1_commandement.svg`](plans/nadir_pont_1_commandement.svg) | Passerelle de Babushka, centre tactique holo, brouillage furtif, contrôle armement |
| **Pont 2 — Quartiers & Conférence** | [`plans/nadir_pont_2_quartiers.svg`](plans/nadir_pont_2_quartiers.svg) | **Salle de conférence du briefing Acte 0 (#1)**, quartiers Capitaine/Sara/équipage, mess, armurerie |
| **Pont 3 — Opérations & Warp** | [`plans/nadir_pont_3_operations.svg`](plans/nadir_pont_3_operations.svg) | Ingénierie de Max (#1), **Convertisseur Warp instable (#2)**, nacelles (#3), **Infirmerie de Gunther (#4)**, support vie, 6 capsules |
| **Pont 4 — Soute & Serre** | [`plans/nadir_pont_4_soute_serre.svg`](plans/nadir_pont_4_soute_serre.svg) | **Serre Hydroponique de Darena à la proue (#1)**, grande soute, baie du ***Vesper*** & rampe (`#3`), sas d'abordage, cales anti-scan |
| **Vaisseau auxiliaire — *Le Vesper*** | [`plans/vesper_corvette_auxiliaire.svg`](plans/vesper_corvette_auxiliaire.svg) | Corvette-navette furtive (`ex-INS-T4`, `21 m × 12 m`) embarquée en `Pont 4 #3` : cockpit biplace, escouade `6–8` places, soute `4 t`, racks EVA, sas/pince magnétique, mode *Blackout* ; **sans moteur Warp** |

---

## Équipage PNJ à bord

| Membre | Rôle | Note |
| :--- | :--- | :--- |
| **Le Capitaine** | Autorité absolue | Visage balafré et capuchonné, sérieux et mystérieux |
| **Sara** | Bras droit & recruteuse | A recruté les PJ ; très proche du Capitaine |
| **Max** | Mécanicien en chef | Connaît tout le vaisseau, bloqué sur le convertisseur du *warp drive* |
| **Gunther** | Médecin du bord | En sarrau et lunettes fumées, excentrique mais compétent |
| **Babushka** | Pilote | Femme blonde en tenue militaire, experte en gravité variable |
| **Darena** | Dryade (Hydroponics) | Non mentionnée au briefing ; originaire de **Serralis** (système classifié **Serral**, monde forestier/aquatique à 5e Force native assujetti en secret par l'Empire) ; pratique la magie (*Nature* & *Magie de l'Air*) dans la serre (`Pont 4 #1`). Libérée de l'esclavagisme impérial par le Capitaine **bien avant** le vol du *Tacitus* ; vit des siècles/millénaires et attend qu'il tienne durant sa vie humaine la promesse de retrouver ses proches. |

*(Note juridique : les anciens tokens/images tierces de 2015 ont été purgés du dépôt ; les portraits et cartes de mission 100 % originaux font l'objet de la tâche `CAM-016`.)*

---

## Structure du dossier

- [`content/`](content/) & [`livre_campagne.json`](livre_campagne.json) — Sources Markdown et JSON compilé du Livre Campagne
- [`plans/`](plans/) — 9 plans vectoriels SVG originaux : 5 plans du *Nadir* (ex-*INS Tacitus*), [`vesper_corvette_auxiliaire.svg`](plans/vesper_corvette_auxiliaire.svg) (*Le Vesper*, ex-*INS-T4*), [`secteur_chroniques_nadir.svg`](plans/secteur_chroniques_nadir.svg) (carte du secteur Zone 02 & zoom Système de Janus), [`mission_1_echoppe_morissherc.svg`](plans/mission_1_echoppe_morissherc.svg) et [`avaleur_de_mondes_coupe.svg`](plans/avaleur_de_mondes_coupe.svg)
- [`tokens/`](tokens/) — Répertoire réservé aux futurs portraits et tokens originaux (`equipage/`, `pnj/`, `ennemis/`)
- [`fiches/`](fiches/) — 19 fiches SysRP v0.9.0 validées (format JSON v3 compatible `fiche_pj.html` & VTT) :
  - `equipage/` (6 PNJ) : `capitaine.json`, `sara.json`, `max.json`, `gunther.json`, `babushka.json`, `darena.json`
  - `pretires/` (5 PJ) : `recrue_1_korr_gros_bras.json`, `recrue_2_renzo_tireur.json`, `recrue_3_nyx_infiltratrice.json`, `recrue_4_soraia_arcaniste.json`, `recrue_5_moreau_medic_face.json`
  - `adversaires/` (8 adversaires M1 & M2) : `dan_morissherc.json`, `herc.json`, `moriss.json`, `goon_morissherc.json`, `garde_haman.json`, `westbrooke.json`, `niki.json`, `jack_blyss.json`
- [`scenarios/`](scenarios/) — Scénario d'ouverture (`00_introduction_recrutes.md`), Playtest M1 (`01_mission_1_morissherc.md`), dossier cosmologique Avaleur ([`lore_avaleur_de_mondes.md`](scenarios/lore_avaleur_de_mondes.md)), guide Acte II ([`missions_avaleur_de_mondes.md`](scenarios/missions_avaleur_de_mondes.md)), **7 Main Quests complètes** (`03_mission_3_lendemain_crash.md` à `09_mission_9_point_non_retour.md`), **2 Playbooks Side Quests** (`side_quests_s1_s5_strategiques.md`, `side_quests_s6_s10_exploration_equipage.md`), dossiers brouillon **Acte III** ([`acte_3_janus_serralis.md`](scenarios/acte_3_janus_serralis.md), `M10–M13` + `S11–S15`) & **Acte IV / But Ultime** ([`acte_4_but_ultime.md`](scenarios/acte_4_but_ultime.md), `M14–M16` + `S16–S19`), arc complet et notes d'archives
- [`WHATS_NEW_CAMPAGNE.md`](WHATS_NEW_CAMPAGNE.md) — Changelog versionné dédié à *Chroniques du Nadir* (`v0.1.4`)
