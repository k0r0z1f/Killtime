# What's New — Changelog Système RP & Plateforme Codex (`v0.10.0`)

> **Version actuelle : [`v0.10.0`](VERSION)** *(2026-12-14)* · **Baseline mécanique archivée :** commit [`6f497f7`](https://github.com/k0r0z1f/Killtime/commit/6f497f72c92b6d89dc7840fa7dbb92c28a947cdf) ([docs/mecaniques_systeme_rp_6f497f7.md](docs/mecaniques_systeme_rp_6f497f7.md)).  
> Depuis le `2026-11-26`, le Codex et la plateforme `killtime.studio` suivent un **numéro de version unifié `MAJEUR.MINEUR.PATCH`** piloté depuis la source unique [`VERSION`](VERSION) (synchronisé automatiquement sur les `23` pages via [`js/sidebar.js`](js/sidebar.js) & [`tools/build_nav.py`](tools/build_nav.py) et tagué en Git).

## Convention de versionnage (`MAJEUR.MINEUR.PATCH`)

| Composant | Règle d'incrément | Portée |
| :--- | :--- | :--- |
| **`MAJEUR`** (`X.0.0`) | Changement d'édition ou rupture de compatibilité des fiches PJ | `0.x.y` = Bêta publique · `1.0.0` = 1re édition officielle figée · `2.0.0` = future refonte |
| **`MINEUR`** (`0.Y.0`) | Nouveau module majeur ou passe d'audit mécanique modifiant règles/stats | Ex. Créateur PJ v3, VTT Web complet, Appendice C, passe d'audit d'un Livre |
| **`PATCH`** (`0.9.Z`) | Correctifs ciblés, typos, ajustements UI/VTT/SEO/infra sans changement de règles | Ex. fix CSS/VTT, balises SEO, liens/ancres, reformulations |

## Sommaire

- [`v0.10.0` (2026-12-14) — Appendice D (Compendium PNJ & Bestiaire), Barre Latérale Unifiée, Fix Ancres & Refonte Mission 1](#v0100--2026-12-14--appendice-d-compendium-pnj--bestiaire-barre-latérale-unifiée-fix-ancres--refonte-mission-1)
- [`v0.9.0` (2026-12-05) — Refonte Créateur PJ v3, Livre VII `E0–E5`, Combat Live & Passerelle VTT v3](#v090--2026-12-05--refonte-créateur-pj-v3-livre-vii-e0e5-combat-live--passerelle-vtt-v3)
- [`v0.8.0` (2026-11-26) — VTT Web complet, Pilotage Markdown, SEO/SSR & Versionnage SemVer](#v080--2026-11-26--vtt-web-complet-pilotage-markdown-seossr--versionnage-semver)
- [`v0.7.0` (2026-11-25) — Audits F2/F5, Livres III–V, Appendice C Objets & Infra (`6f497f7` ➔ `6fd7604`)](#v070--2026-11-25--audits-f2f5-livres-iiiv-appendice-c-objets--infra-6f497f7--6fd7604)
  - [Vue d'ensemble (`6f497f7` ➔ `6fd7604`)](#vue-densemble--avant-6f497f7--maintenant-6fd7604)
  - [1. Commit `6fd7604` — Livre IV Passe P2 & Livre V `§20.4` (`RP-185`, `RP-186`, `RP-218`)](#1-commit-6fd7604--livre-iv-passe-p2--livre-v-204-rp-185-rp-186-rp-218)
  - [2. Commit `5146306` — Livre III Passe P1 (`RP-181`, `RP-182`, `RP-136`, `RP-183`, `RP-015`)](#2-commit-5146306--livre-iii-passe-p1-rp-181-rp-182-rp-136-rp-183-rp-015)
  - [3. Commit `2a867a6` — Audits F2 & F5, Livre II `§8` & Livre III `§12.1` (`RP-241`, `RP-244`, `RP-131`, `RP-180`)](#3-commit-2a867a6--audits-f2--f5-livre-ii-8--livre-iii-121-rp-241-rp-244-rp-131-rp-180)
  - [4. Commit `76e6dcf` — Appendice C Objets, Board VTT Web & Infra (`RP-250`, `RP-251`, `RP-252`, `VTT-001..045`)](#4-commit-76e6dcf--appendice-c-objets-board-vtt-web--infra-rp-250-rp-251-rp-252-vtt-001045)
  - [5. État des écarts résiduels depuis `6f497f7`](#5-état-des-écarts-résiduels-depuis-6f497f7)

---

## `v0.10.0` — 2026-12-14 : Appendice D (Compendium PNJ & Bestiaire), Barre Latérale Unifiée, Fix Ancres & Refonte Mission 1

*Plage : commits `e3d66b5` ➔ `HEAD` · Tickets clôturés : `RP-259`, `RP-260`, `RP-261` (`board-revue-rp`) et `CAM-026` (`board-campagne-nadir`).*

- **Appendice D : Compendium des PNJ & Bestiaire (`RP-259`, [`appendice_npcs.html`](appendice_npcs.html), [`js/appendice_npcs.js`](js/appendice_npcs.js), [`data/appendice_npcs.json`](data/appendice_npcs.json), [`tools/build_appendice_npcs.py`](tools/build_appendice_npcs.py))** :
  - **Catalogue unifié (`38` profils)** agrégeant en une source unique les `14` entités du [Livre XII](livre_12.html) et les `24` profils des [Chroniques du Nadir](campagne_nadir.html) (`6` PNJ d'équipage, `5` pré-tirés PJ, `4` adversaires Mission 1 Morissherc, `4` adversaires Mission 2 Cargo Haman et `5` créatures Acte II de l'Avaleur de Mondes), classés en **`6` catégories (`D.1`–`D.6`)**.
  - **Recherche plein texte pondérée & filtres cumulables :** normalisation sans accent/ligatures (`œ→oe`, raccourci clavier `/`, paramètres `?q=&source=&cat=`), filtres par source/mission, rôle (`Adversaire` / `Allié` / `PJ`), rang de danger, espèce, tranche de PA, bascules `Avec fiche JSON` (`19` profils ouvrables en 1 clic dans `fiche_pj.html`) et `Arcanique / Magie`, 3 densités de cartes, télémétrie live et ancres profondes `#npc-<id>` / `#cat-<id>` avec bouton `🔗 Lien`.
  - Intégration dans le hub [`index.html`](index.html), la pagination d'[`appendice_objets.html`](appendice_objets.html), [`sitemap.xml`](sitemap.xml) et le garde-fou [`tools/check_liens.py`](tools/check_liens.py) (`336` textes vérifiés).
- **Enrichissement du Livre XII (`Bestiaire & Menaces`, `#chap-49` / `#chap-52`)** :
  - Ajout de la sous-section **`49.1` Adversaires de Campagne — Échoppe Morissherc** dans [`data/livre_12.json`](data/livre_12.json) (*Dan Morissherc*, *Herc*, *Moriss*, *Homme de main*) avec badge source **`Campagne du Nadir`**, support d'`id` et `scroll-margin-top` sur `.bestiary-card` ([`js/livre.js`](js/livre.js), [`css/style.css`](css/style.css)), et filtre `Campagne du Nadir (4)` dans le sélecteur interactif du chapitre 52 (`19` entités répertoriées).
- **Barre latérale unifiée & Correctif rechargement par ancre (`RP-260`)** :
  - Suppression des `23` menus latéraux HTML dupliqués (`~33 Ko` allégés par page) au profit du composant JS synchrone unique [`js/sidebar.js`](js/sidebar.js) généré depuis les JSON canoniques par [`tools/build_nav.py`](tools/build_nav.py) (`19` groupes `◆`, `00`, `L.I–L.XII`, `A.I–A.IV`, `C.I`).
  - Correctif du scrollspy dans [`js/codex.js`](js/codex.js) (ignorait les sections `hidden` et écrasait `location.hash` avant le rendu asynchrone JSON) et réalignement post-rendu/images/polices dans [`js/livre.js`](js/livre.js) & [`js/campagne_nadir.js`](js/campagne_nadir.js) pour restaurer fidèlement la position au rechargement (`#camp-mission-1`, `#npc-...`).
- **Chroniques du Nadir — Refonte Mission 1 & Acte 0 (`CAM-026`, [`v0.1.6`](chroniques_nadir/WHATS_NEW_CAMPAGNE.md))** :
  - Détail complet dans [`chroniques_nadir/WHATS_NEW_CAMPAGNE.md`](chroniques_nadir/WHATS_NEW_CAMPAGNE.md) : briefing narratif MJ d'ouverture en Mission 1, inversion `6.1` Ordres / `6.2` Carte + carte `PNJ & Relations — Échoppe Morissherc` liée directement à l'Appendice D, migration de la carte d'équipage en Section V (`Acte 0`) et retrait des blocs redondants.

---

## `v0.9.0` — 2026-12-05 : Refonte Créateur PJ v3, Livre VII `E0–E5`, Combat Live & Passerelle VTT v3

### Complément Plateforme & Campagne I — 2026-12-05 (Post-release `v0.9.0`)
*Infrastructure Campagnes, renommage canonique et extension Kanban `board-campagne-nadir` (`CAM-001..006`, `008`, `009`, `015`, `017`, `018` clôturés — détail narratif complet dans [`chroniques_nadir/WHATS_NEW_CAMPAGNE.md`](chroniques_nadir/WHATS_NEW_CAMPAGNE.md)).*

- **Système de Livres Campagne & Navigation Codex (`CAM-015`)** :
  - Ajout de la page dédiée [`campagne_nadir.html`](campagne_nadir.html), support `data-src` dans [`js/livre.js`](js/livre.js) et cible `--build chroniques_nadir` / `--check chroniques_nadir` dans [`tools/build_livres.py`](tools/build_livres.py) (`15` textes synchronisés).
  - Extension de [`tools/build_nav.py`](tools/build_nav.py) et [`css/style.css`](css/style.css) pour injecter la section **Campagnes (`C.I`)** après les Appendices sur l'ensemble des **`22` pages** du site, plus ajout de l'onglet et lien Pilotage **What's New (Campagne Nadir)** dans [`doc_viewer.html`](doc_viewer.html), [`js/doc_viewer.js`](js/doc_viewer.js), [`tools/check_liens.py`](tools/check_liens.py) (`319` textes vérifiés) et [`index.html`](index.html).
- **Tableau Kanban Campagne (`board-campagne-nadir`)** : création et suivi complet dans [`data/kanban_rp.json`](data/kanban_rp.json) (`CAM-001` à `CAM-018`) couvrant assets originaux, équipage, pré-tirés, adversaires, vaisseau, scénarios, table VTT et playtest Montréal.
- **Alignement Canonique Codex & Atlas (`Le Nadir` & `Avaleur de Mondes`)** :
  - Renommage global *Aeschylus* ➔ ***Le Nadir* (ex-*INS Tacitus*)** dans [`data/livre_5.json`](data/livre_5.json), [`livre_11.html`](livre_11.html), [`data/livre_11.json`](data/livre_11.json), [`content/livre_11/`](content/livre_11/), [`atlas_mondes.html`](atlas_mondes.html), [`atlas_3d.html`](atlas_3d.html) et [`Killtime/Killtime/lore/timelines/hybris_history.html`](Killtime/Killtime/lore/timelines/hybris_history.html).
  - Expansion cosmologique de l'**Avaleur de Mondes** dans [`data/atlas_mondes.json`](data/atlas_mondes.json) (`avaleur` et `lieu-ventre-avaleur`) : échelle petite galaxie, 7 zones, noir absolu, gravité sur les parois, Zéro-G central (*Train de Débris*), pluies de débris permanentes et poussée digestive vers les intestins.

*Plage : commits `04b6a11` ➔ `HEAD` · Tickets clôturés : `PJ-001..PJ-027` (`27/27` sur `board-createur-pj`), `RP-187..RP-190`, `RP-224`, `RP-258` (et volets Fiche PJ de `RP-207`, `RP-222`, `RP-223`).*

- **Créateur de Fiche PJ v3 complet (`PJ-001..PJ-027`, [`fiche_pj.html`](fiche_pj.html), [`livre_9.html`](livre_9.html)#chap-33, [`js/tools.js`](js/tools.js))** :
  - **Fondations & Migration (`PJ-001..009`, `PJ-023`)** : correctifs pré-refonte, schéma JSON `v: 3` avec migration douce `v1/v2 → v3` (`window.CodexSheetMigrate` sans mutation, purge d'`eru`, conservation de `_rev` et des `6` blocs `v3`), bascule **Création / Évolution en jeu** (attributs `1–10`), cases d'entraînement `4–6` débloquées dès `2d6+`, et indicateur `2e attaque / tour`.
  - **Grimoire Arcanique (`PJ-010..012`)** : portée des sorts calculée en direct (`MAG + MAG × E`), importation directe depuis l'Atelier de Sorts (`#chap-34`) vers le Grimoire de la fiche, et sélection parmi les **`330`** spécialisations arcaniques (`data/livre_4.json`).
  - **Progression Organique & XP (`PJ-013..015`)** : pistes `ticks / base` par compétence, plafond anti-farm `5 + base` sans conversion forcée, assistant d'achat (`liés 1:1 ➔ libre 1:1 ➔ croisés 2:1`) avec journal historisé (`#csXpBox`).
  - **Spécialisations Martiales & Équipement (`PJ-016..020`)** : sélecteur des **`198`** spécialisations martiales & profanes (`data/livre_3.json`), catalogue complet **`140`** objets Appendice C & `6` Kits de départ `[E0–E5]` (`#csEquipBox`), gestion armures/boucliers/champs d'absorption et bonus raciaux (*Derek Maître-Fondeur* `+1` Prot, *Mikyai Technicien-Guerrier* `−1` Encombrement PA).
  - **Mode « Jeu en cours » & Combat Live (`PJ-021..022`, `RP-224`)** : réserves PA courants + réaction gratuite, Essoufflement PE (auto-application *À Terre* + *Inconscient* au dépassement + action *Reprendre son souffle* `1 PA → −1 PE`), Points de Miracle, Absorption armure, tracker **6 zones corporelles** (seuils `Encaissement CAP = CON×2 + don`, test de *Choc diff 3 + surplus*, alerte *Seuil Létal CON×5* et rappel don Vardien *Ne Lâche Rien*), **`19`+`7`** états & **`4`** DOTs appliqués sur le Torse en début de tour, avec annulation mutuelle `Accéléré ↔ Ralenti`.
- **Passerelle VTT Web v3 (`PJ-025`)** :
  - [`js/vtt-rules.js`](js/vtt-rules.js) (`sheetToTokenData`, `computeDerivedStats` incluant `MAG > 0` + dons raciaux + `capBonus`, `evaluateBodyDamage`), [`users/vtt_state.js`](users/vtt_state.js), [`js/vtt-compendium.js`](js/vtt-compendium.js) (import asynchrone avec Appendice C + correctif Humain *Endurance Coloniale* `gift === 0`), [`js/vtt-ui.js`](js/vtt-ui.js) & [`tables.html`](tables.html) (affichage mode `Évolution`, encombrement, absorption, portée de sorts, sorts & spécialisations sur le pion).
- **Architecture, Mobile & Tests QA (`PJ-024`, `PJ-026`, `PJ-027`)** :
  - Source unique de markup entre [`fiche_pj.html`](fiche_pj.html) et [`livre_9.html`](livre_9.html)#chap-33 via [`tools/sync_fiche_pj.py`](tools/sync_fiche_pj.py) (`--sync` / `--check`).
  - Ergonomie mobile `360–430 px` & cibles tactiles `≥ 44×44 px` dans [`css/style.css`](css/style.css).
  - Extraction du moteur pur `window.CodexSheetCore` dans [`js/tools.js`](js/tools.js) et création de [`users/tests/character_sheet.test.js`](users/tests/character_sheet.test.js) (**`80/80`** tests `node --test` verts).
- **Passe P3 Outils Web & P4-1 Livre VII (`f4ebb80`, `RP-187..190`)** :
  - Fabrique modulaire M6 Hybride & Atelier Sorts/Lanceur synchronisés ; refonte du Livre VII en `6` Enfances (`d6`) et `8` Métiers (`d8`) par époque `E0–E5` répercutée dans le Créateur PJ.

---

## `v0.8.0` — 2026-11-26 : VTT Web complet, Pilotage Markdown, SEO/SSR & Versionnage SemVer

*Plage : commits `6f7f63e` ➔ `04b6a11` · Tickets clôturés : `RP-253`, `RP-254`, `RP-255`, `RP-256`, `RP-257` et `VTT-006..045` (`45/45` sur `board-vtt-web`).*

- **Versionnage SemVer unifié (`v0.8.0`, `RP-257`)** :
  - Création du fichier racine [`VERSION`](VERSION) (`0.8.0`) comme source unique de vérité et pose du tag Git annoté `v0.8.0`.
  - Extension de [`tools/build_nav.py`](tools/build_nav.py) et [`tools/build_appendice_objets.py`](tools/build_appendice_objets.py) pour synchroniser automatiquement les badges `Codex v0.8.0`, les tampons d'appendices et les versions JSON (remplacement de l'ancien libellé figé `v2.4` sur les pages HTML, [`js/tools.js`](js/tools.js), [`tactics_index.html`](tactics_index.html), [`js/doc_viewer.js`](js/doc_viewer.js), [`README.md`](README.md) et Appendices A/B/C).
- **SEO Search Console & Pré-rendu Serveur SSR (`755c8aa`, `RP-256`)** :
  - Ajout de `<link rel="canonical">` sur les `19` pages du Codex listées au sitemap et correction du canonical cassé dans [`Killtime/index.html`](Killtime/index.html) ; normalisation des liens internes `index.html` ➔ `/` sur `20` pages (dont [`doc_viewer.html`](doc_viewer.html) et [`atlas_3d.html`](atlas_3d.html)).
  - Redirections HTTP `301` dans [`users/server.js`](users/server.js) (`/index.html` ➔ `/`, `www.killtime.studio` ➔ `https://killtime.studio`), resserrage de [`robots.txt`](robots.txt) (exclusion `doc_viewer.html`, `*.docx`, `chatgpt/`, `lore/`, `manuscripts/` tout en gardant `/data/` ouvert) et mise à jour de [`sitemap.xml`](sitemap.xml) (`20` URLs).
  - Création de [`users/ssr_codex.js`](users/ssr_codex.js) : pré-rendu serveur sans duplication avec cache invalidé par `mtime` pour les `11` Livres JSON et les `3` Appendices, plus `8` nouveaux tests ([`canonical_redirect.test.js`](users/tests/canonical_redirect.test.js), [`ssr_codex.test.js`](users/tests/ssr_codex.test.js) — `68/68` tests `node --test` verts).
- **VTT Web SysRP complet (`e477e4d`, `VTT-006..045` & `RP-255`)** :
  - Moteur de règles partagé [`js/vtt-rules.js`](js/vtt-rules.js), persistance anti-maphack [`users/vtt_state.js`](users/vtt_state.js), politique d'autorité MJ [`users/vtt_hub_policy.js`](users/vtt_hub_policy.js) et routes WebSocket/REST dans [`users/server.js`](users/server.js).
  - Interface VTT complète intégrée à [`tables.html`](tables.html), [`js/tables.js`](js/tables.js) et au dock global [`js/table-dock.js`](js/table-dock.js) : canvas 2D HiDPI 7 couches ([`js/vtt-canvas.js`](js/vtt-canvas.js)), client WS ([`js/vtt-client.js`](js/vtt-client.js)), compendiums ([`js/vtt-compendium.js`](js/vtt-compendium.js)), duels Face-à-Face / réactions / handouts ([`js/vtt-combat.js`](js/vtt-combat.js)), horloge / défis / sorts / audio ([`js/vtt-extras.js`](js/vtt-extras.js)), panneau Chat↔VTT / 6 zones corporelles / DLPH / véhicules / mobile ([`js/vtt-ui.js`](js/vtt-ui.js), [`css/vtt.css`](css/vtt.css)), et mise à jour de [`README.md`](README.md).
- **Lecteur Markdown Pilotage (`bb7f208` & `6f7f63e`, `RP-253`, `RP-254`)** :
  - Création de [`doc_viewer.html`](doc_viewer.html) + [`js/doc_viewer.js`](js/doc_viewer.js), copie versionnée [`docs/mecaniques_systeme_rp_6f497f7.md`](docs/mecaniques_systeme_rp_6f497f7.md), et synchronisation des 3 liens *What's New*, *Mécaniques de Base (6f497f7)* et *README Projet* dans le groupe Pilotage sur les `21` pages.

---

## `v0.7.0` — 2026-11-25 : Audits F2/F5, Livres III–V, Appendice C Objets & Infra (`6f497f7` ➔ `6fd7604`)

> **Plage couverte :** Tout ce qui s'est ajouté ou modifié **après** le commit [`6f497f7`](https://github.com/k0r0z1f/Killtime/commit/6f497f72c92b6d89dc7840fa7dbb92c28a947cdf) jusqu'au commit [`6fd7604`](https://github.com/k0r0z1f/Killtime/commit/6fd760482aa3c20e5a616f1ce39b24bc11cdb67e) (**3 commits d'audit mécanique `sysrp`** `6fd7604`, `5146306`, `2a867a6` précédés du **commit plateforme & compendium objets** `76e6dcf`).

### Vue d'ensemble — Avant (`6f497f7`) ➔ Maintenant (`6fd7604`)

| Domaine / Règle | Baseline (`6f497f7`) | État actuel (`6fd7604`) | Commit |
| :--- | :--- | :--- | :---: |
| **Attributs & Budget Éveil** | `7` attributs majeurs + `Magie` séparée (`+2` pts secondaires si éveillé : `23 / 22 / 13`) | **`8` Attributs Majeurs** (`MAG` dans le budget unique : **`21 / 20 / 11`**, `0` toléré en `MAG` seul, autorisée en Pilier) | `2a867a6` |
| **Formule des PA** | `Max(AGI, INT) + RAP + Min(7 attributs)` | **`Max(AGI, INT) + RAP + Min(attributs > 0)`** (`Magie = 0` exclue) | `2a867a6` |
| **Plafond Anti-Farm XP lié** | `niveau + 2` avec conversion forcée `2:1` en XP libre | **`5 + niveau de base`**, **zéro conversion** en XP libre | `2a867a6` |
| **Jets physiques Livre III `§12.1`** | Plusieurs renvois à des jets de « Force brute » + seuil FOR sur armures lourdes | Tout passe par **`Athlétisme`**, **`Endurance Physique`** ou **`Lutte` (`§20.8`)** ; armures lourdes régies uniquement par l'Encombrement (`§32.1`) | `2a867a6` |
| **Compendium Spés Livre III (`§14`)** | `166` spécialisations (plusieurs compétences à `0` spé) | **`198` spécialisations** (`+35` ajouts, `-3` renommages/fusions, `44` parentés normalisées, `15+` révisions d'effets) | `5146306` |
| **Fabrique Livre III (`§15`)** | `C3/C4` notés `1/round` ; renvois `Livre IV §20` ; `D7`/`U12` anciens | `C3/C4` unifiés en **`1/cycle`**, renvois `Livre IV §19`, `D7` & `U12` (*Réserve d'urgence* `+2 PA / 1 PE`) révisés | `5146306` |
| **Compendium Arcanes Livre IV (`§19.4`)** | `329` entrées (`nb_specialisations: 46` erroné), `37` mentions d'`hex`, coût PA implicite | **`330` entrées** (`+Souffle Ardent` 33e Feu), `nb_specialisations: 330`, **`0` `hex`** (`cases`), coût **`2 PA` par défaut** explicite | `6fd7604` |
| **Atelier Sorts Livre IV & Livre IX** | Module `1 pt` *Cible Débalancée* ; `3 pts` `+2 Résistance Résiduelle` ; ex. *Écrasement* incohérent | `1 pt` = **`−1 à sa prochaine défense`** ; `3 pts` = **`Réduction Résiduelle (−2 dégâts résiduels)`** ; ex. *Écrasement* recomposé (`+2` dir. + *À Terre*) | `6fd7604` |
| **Livre V `§20.4`** | `9` effets spéciaux gratuits déclenchés sur différentiel `Δ` | **`2` manœuvres dédiées à `2 PA`** (*Bousculer / Repousser* & *Attirer*) + renvois propres sans doublon | `6fd7604` |
| **Appendice B (Glossaire)** | `300` termes | **`296` termes** (`4` doublons `effet-*` supprimés, `6` entrées renommées/recalées) | `6fd7604` |
| **Appendice C (Objets)** | Absent | **[`appendice_objets.html`](appendice_objets.html)** : **`140` fiches `DLPH`** (`10` catégories `C.1–C.10`, `6` kits `E0–E5`) | `76e6dcf` |
| **Kanban & Infrastructure** | `board-revue-rp` seul, tunnel `ngrok`, sans SEO | **`+board-vtt-web`** (`45` tâches `VTT-001..045`), tunnel **`cloudflared` (`killtime.studio`)**, `robots.txt` / `sitemap.xml` | `76e6dcf` |

---

## 1. Commit `6fd7604` — Livre IV Passe P2 & Livre V `§20.4` (`RP-185`, `RP-186`, `RP-218`)

*Date : 2026-11-25 20:44 · Tickets Kanban clôturés : `RP-185`, `RP-186`, `RP-218`.*  
*Fichiers clés : [livre_4.json](data/livre_4.json), [livre_5.json](data/livre_5.json), [livre_9.html](livre_9.html), [appendice_actions.json](data/appendice_actions.json), [appendice_glossaire.json](data/appendice_glossaire.json).*

### 1.1 Refonte du Livre V `§20.4` — Manœuvres de Déplacement Forcé (`2 PA`)
- L'ancienne section *« Les Effets Spéciaux Déclenchés sur Épreuve »* (9 effets gratuits sur différentiel `Δ`) est remplacée par ***« Manœuvres de Déplacement Forcé & Renvois d'Effets »*** :
  - **Bousculer / Repousser (`2 PA`)** : au contact — Face-à-Face *Athlétisme vs Athlétisme* (ou *Défense Corporelle*). Sur réussite (`Δ ≥ 0`), repousse la cible d'`1` case (`+1` case supplémentaire si `Δ ≥ 3`). Contre un obstacle infranchissable : état *Déstabilisé*. **Ne se déclenche jamais gratuitement sur une attaque normale.**
  - **Attirer (`2 PA`)** : nécessite grappin, chaîne ou télékinésie — Face-à-Face *Athlétisme* (ou *Magie de l'Esprit*) vs *Athlétisme* (ou *Esquive*). Sur réussite (`Δ ≥ 0`), attire la cible d'`1` case (`+1` case supplémentaire si `Δ ≥ 3`).
- Tous les autres effets tactiques renvoient désormais sans doublon vers leur règle dédiée :
  - *Refoulement* (Arts Martiaux) ➔ `§22.2` (reste gratuit sur choc `> CON×2`, critique ou `Δ ≥ 4`) ;
  - *Assommer*, *Désarmer*, *Saignement ciblé* ➔ Visée Niveau 2 (`§22.1`) et spécialisations Livre III `§14` ;
  - *Dégâts résiduels* (*Saignement*, *En Feu*, *Empoisonné*, *Asphyxie*) ➔ `Livre VI §24.2` (`−1/tour`) ;
  - *Contrôle mental* ➔ Télépathie (`Livre IV §19.4`) ; *Lutte, traînée, étranglement* ➔ `§20.8`.

### 1.2 Synchronisation des Appendices A & B
- **Appendice A (`appendice_actions.json`, `101` actions maintenues)** : `5` entrées mises à jour (`effet-repousser-refoulement` passe à `2 PA (Bousculer §20.4) / 0 PA (Refoulement §22.2)` en *Manœuvre / Action* ; `effet-attirer` passe à `2 PA` en *Manœuvre / Action* ; précisions de renvoi sur `effet-desarmer`, `effet-assommer`, `effet-saigner-bruler`).
- **Appendice B (`appendice_glossaire.json`, `300 ➔ 296` termes)** :
  - `4` entrées redondantes supprimées : `effet-saigner`, `effet-bruler`, `effet-posseder`, `effet-desintegrer`.
  - `6` entrées renommées/actualisées : `effets-speciaux-epreuve` ➔ *Manœuvres de Déplacement Forcé (§20.4)*, `effet-repousser` ➔ *Bousculer / Repousser*, `effet-attirer`, `effet-desarmer`, `effet-assommer`, `effet-refoulement`.

### 1.3 Livre IV `§19.4` — Compendium Arcanes (`330` spécialisations, `0` `hex`, `2 PA` par défaut)
- **Effectif corrigé et complété (`329 ➔ 330`)** : `nb_specialisations` passe de `46` à **`330`**, avec ajout d'une 33e spécialisation en *Feu* : **`Souffle Ardent`** (parente : *Incinération Pyrocinétique*, `Offensif` — cône de `2` cases devant soi, `4` dégâts de brûlure + *En Feu*).
- **3 renommages anti-homonymie** : `Pistage ➔ Pistage Tellurique`, `Sens de la Pierre ➔ Écho Lithique` (évite la collision avec le don Derek), `Anticipation ➔ Prescience Tactique`.
- **Coût en PA explicite en tête de compendium** : activer une spécialisation arcanique en combat coûte **`2 PA` par défaut** (action principale standard ; **`0 PA`** pour un effet passif pur ; coûts réduits ou renforcés `1 PA` / `3 PA` explicités sur la ligne).
- **Normalisation géométrique & filière** : toutes les occurrences d'`hex` (`37 ➔ 0`) sont converties en `cases` / `cases contiguës` ; `parente` ajoutée proprement dans `specialisations_par_nom` ; réécriture harmonisée au tutoiement.

### 1.4 Livre IV `§19.2–§19.3` & `livre_9.html` — Atelier Modulaire `XP = PA`
- **Module offensif `1 pt`** : *Cible Débalancée (1 tour)* ➔ **`La cible subit −1 à sa prochaine défense (parade ou esquive avant ton prochain tour)`** (cumulable ; aligné également dans le calculateur Chap. 34 de [`livre_9.html`](livre_9.html)).
- **Module défensif/utilitaire `3 pts`** : *+2 Résistance Résiduelle* ➔ **`Réduction Résiduelle (−2 dégâts résiduels) pendant 1 tour`** (durée cumulable ; aligné dans [`livre_9.html`](livre_9.html)).
- **Exemple *Écrasement de Matière* (`3 XP / 3 PA`) corrigé** : n'utilise plus *2 Dégâts Absolus* (qui coûtait 3 pts par créature à `1` case), mais **`+2 Dégâts directs (1 pt)` + `Cible À Terre (2 pts)`** (`1 + 2 = 3 XP / 3 PA`).

---

## 2. Commit `5146306` — Livre III Passe P1 (`RP-181`, `RP-182`, `RP-136`, `RP-183`, `RP-015`)

*Date : 2026-11-25 20:24 · Tickets clôturés : `RP-181`, `RP-182`, `RP-136`, `RP-183` (`RP-015` annoté `in_progress`).*  
*Fichiers clés : [livre_3.json](data/livre_3.json), [js/fabrique.js](js/fabrique.js), [appendice_actions.json](data/appendice_actions.json), `content/livre_3/`.*

### 2.1 Synchronisation Arbres `§12–§13` ↔ Compendium `§14` (`166 ➔ 198` spécialisations)
- **Ajout de `35` nouvelles spécialisations** (et `3` remplacements/renommages) pour doter toutes les compétences jusque-là orphelines et éclater les chaînes regroupées :
  - *Athlétisme* (scissions) : **`Second Souffle`** & **`Cœur de Marathon`** (sous *Course d'Endurance*) ; **`Escalade Assurée`** & **`Nage de Combat`** (sous *Franchissement*).
  - *Artisanat / Connaissance* : **`Fabriquer`**, **`Forger`**, **`Sculpter`**, **`Enseigner`** ; renommage *Acier de Maître d'Hybris* ➔ **`Acier de Maître`**.
  - *Écoute* : **`Perception des bruits lointains`**, **`Écho acoustique`**, **`Auscultation`**.
  - *Nature & Survie* : **`Traque`**, **`Orientation`**, **`Botanique sauvage`**, **`Construction d'abris`**.
  - *Acrobatie* : **`Saut acrobatique`**, **`Équilibre`**, **`Se balancer`**, **`Chute contrôlée`**.
  - *Conduite & Pilotage* : **`Véhicules terrestres`**, **`Pods arcaniques`**, **`Vaisseaux`**, **`Montures`**.
  - *Subterfuge Manuel* : **`Crochetage mécanique`**, **`Vol à la tire`**, **`Sabotage`**.
  - *Académie* : **`Histoire des mondes`**, **`Linguistique`**, **`Économie impériale`**.
  - *Premiers Soins* : **`Stabilisation d'urgence`**, **`Pose de garrot`**, **`Soins de terrain`**.
  - *Mains Nues* : *Paume de Brum'korath* ➔ **`Paume Brise-Roc`** (`RP-136`).
  - *Maniement d'Arme* : *Fissure Causal* ➔ **`Fissure Causale`**.
- Normalisation des liens `parente` directs sur `44` entrées du JSON.

### 2.2 Révisions mécaniques de spécialisations (`RP-182`, `RP-136`) & Sync Appendice A
| Spécialisation | Avant (`6f497f7`) | Maintenant (`5146306`) |
| :--- | :--- | :--- |
| **Bouclier Vivant** | Interpose son corps pour un allié adjacent | *Prise de coup* possible jusqu'à **`2` cases** (pas de côté inclus) ; la Posture Préventive **n'impose plus `-1` attaque** |
| **Interposition Réflexe** | Coûte `1 PA` au lieu de `2` | S'interposer coûte **`0 PA`** (+ Réaction Libre) et donne **`+1` à la parade** lors de l'interposition |
| **Course d'Endurance / Franchissement** | Portaient *Second Souffle*, *Cœur de Marathon*, *Escalade Assurée*, *Nage de Combat* en bloc | Réduites à leur effet de palier 1 ; les 4 évolutions deviennent des spécialisations à part entière |
| **Poussée Cardiovasculaire** | Force `1 PA` contre `1` Essoufflement | Plafond d'Essoufflement **`CON + 1`**, et `1×/combat` **`+1 PA` d'urgence sans PE** |
| **Redline Stabilisé** | Plafond d'essoufflement sans *Ralenti* | `1×/combat`, encaisse **`1` PE au-delà du plafond** sans tomber *À Terre* ni *Inconscient* |
| **Clairvoyance du Vétéran** | Immunité embuscades et « attaques de dos » | Immunité surprise/embuscades : agit dès le tour d'embuscade et **garde la Réaction Libre** |
| **Sphère de Résonance** | Immunité attaques de dos & embuscades (`3` cases) | Dans un rayon de **`3` cases**, détection automatique des cibles *Dissimulées/Cachées* **sans dépenser `1 PA` d'*Observation*** |
| **Perception Panoramique 360°** | Mention vague de « bonus de surprise permanent » | Immunité embuscades, **`+2` *Observation active*** vs *Caché*/couvert, **ignore malus d'attaques multiples / encerclement** |
| **Pistolet & Tir Rapide** | *À Terre* sur « `5` ou `6` au dé » | *À Terre* sur **`Δ ≥ 3` ou critique** |
| **Analyse de Faille** | Prochain coup ignore l'**Encaissement** adverse | Prochain coup ignore l'**armure** adverse (+ sync `analyser-faille` en Appendice A) |
| **Feinte Oratoire** | `1 PA` : « ennemi tourne le dos jusqu'au tour suivant » | `1 PA` Face-à-Face *Communication vs Intuition* : cible distraite, **`−2` à sa prochaine défense** (+ sync `action-sociale` en Appendice A) |
| **Paralysie Psychologique** | *Paralysé 1 tour* si « Volonté < CHA » | *Paralysé 1 tour* sur **`Δ ≥ 3` ou `INS < CHA`** (+ sync `intimider-menacer` en Appendice A) |
| **Acier de Maître** *(ex-d'Hybris)* | Critique dès `11` ou `12` | Critique dès **`max − 1`** sur le dé utilisé (+ sync `artisanat-forger-affuter` en Appendice A) |

### 2.3 Fabrique de Techniques Maison (`§15` & `js/fabrique.js`, `RP-183`)
- **Pièce `D7` (*Immunité embuscade*)** : suppression de « et dos » ➔ garde la Réaction Libre en embuscade et ignore le bonus d'attaque cachée.
- **Pièce `U12` (*Réserve d'urgence*, ex-*Force contre essoufflement*)** : devient **`1×/combat`, `+2 PA` d'action contre `1` point d'Essoufflement** (au lieu de `1 PA` contre `1` PE).
- **Cadence unifiée** : les ensembles **`C3` (Réaction)** et **`C4` (Opportunité)** passent de `1/round` à **`1/cycle`** dans `livre_3.json`, `content/livre_3/`, `js/fabrique.js` et `appendice_actions.json`.
- **Cohérence & ton** : correction des renvois obsolètes `Livre IV §20 ➔ Livre IV §19` dans `C3` et `M6`, et passage intégral des chapitres `11–15` au **tutoiement**.

---

## 3. Commit `2a867a6` — Audits F2 & F5, Livre II `§8` & Livre III `§12.1` (`RP-241`, `RP-244`, `RP-131`, `RP-180`)

*Date : 2026-11-25 19:59 · Tickets clôturés : `RP-241`, `RP-244`, `RP-131`, `RP-180`.*  
*Fichiers clés : [livre_1.json](data/livre_1.json), [livre_2.json](data/livre_2.json), [livre_3.json](data/livre_3.json), [livre_5.json](data/livre_5.json), [js/livre_1.js](js/livre_1.js), [js/tools.js](js/tools.js), [livre_9.html](livre_9.html), [fiche_pj.html](fiche_pj.html), Appendices A & B.*

### 3.1 Audit F2 — `8` Attributs Majeurs, Budget Unique & PA `Min(attributs > 0)` (`RP-241`)
- **Suppression du bonus gratuit `+2` pts d'Éveil** : la **Magie (`MAG`)** redevient le **8e Attribut Majeur** dans le même budget de départ unique :
  - **Héros PJ** : Piliers `5` et `4` + **`12` pts** sur les **`6` autres caractéristiques** (`21` pts total au lieu de `21 / 23`).
  - **PNJ d'Élite / Vétéran** : Piliers `4` et `4` + **`12` pts** sur les **`6` autres** (`20` pts total au lieu de `20 / 22`).
  - **PNJ Sbire / Fretin** : **`11` pts** sur l'ensemble des **`8` caractéristiques** (`11` pts total au lieu de `11 / 13`).
- **Règles de `MAG` à la création** : seule caractéristique pouvant être laissée à **`0`** (personnage non éveillé) ; **`Magie` autorisée en Pilier** (`5` ou `4`).
- **Nouvelle formule PA** : **`Max(AGI, INT) + RAP + Min(attributs > 0)`** (`Magie` exclue si elle vaut `0`, et hors Perceptions).
- **Mise à jour code & outils** : `CORE7 ➔ CORE8` dans [`js/tools.js`](js/tools.js) (suppression des budgets `14 / 13` d'Éveil), suppression de la colonne *Option Éveillé* dans [`js/livre_1.js`](js/livre_1.js), et synchronisation des libellés dans [`livre_9.html`](livre_9.html), [`fiche_pj.html`](fiche_pj.html) et `appendice_glossaire.json` (`8 attributs`).

### 3.2 Audit F5 — Plafond Anti-Farm `5 + niveau` Sans Conversion (`RP-244`)
- La réserve d'XP lié d'une compétence est désormais plafonnée à **`5 + niveau de base`** (au lieu de `niveau + 2`).
- **Suppression de la conversion forcée `2:1` en XP libre** : une fois la réserve au plafond (ex. `8 XP` pour base `3`), aucun XP lié supplémentaire ne s'accumule tant que le joueur n'en dépense pas à `1:1` (dans la compétence ou son attribut lié) ou `×2` ailleurs.
- Synchronisé dans `livre_1.json` (`content/livre_1/sections/chap-5/bloc-08.md`), `appendice_actions.json` (`entrainer-compagnons`) et `appendice_glossaire.json` (`plafond-anti-farm`, `xp-libre`).

### 3.3 Livre II `§8` — Environnements, Dangers & Nuit (`RP-131`)
- **Climat léger (`§8.1`)** : précise que le don Nain *Sang des Forges* ignore le climat chaud léger (en plus d'*Endurance Coloniale* Humain).
- **Chutes (`§8.2`)** : l'exemple ajoute le statut *Souffrant* en cas d'échec d'Encaissement aux jambes.
- **Souterrain (`§8.3`)** : *Gaz inflammables* applique **`4` dégâts de zone + `En Feu 2`** (*Esquive* seuil `4` pour éviter l'embrasement si abri possible) ; *Éboulement* inflige `3` dégâts contondants (`−2` via *Mémoire des Cages* Nain) avec un **seuil MJ gradué (`4` Moyen, `7` Difficile, `10` Très Difficile)** au lieu du seuil fixe `4`.
- **Terrains difficiles (`§8.4`)** : ajout du cumul avec *Accroupi*, ajout de *Pas des Crêtes* (Nain, escarpé/neige/glace), remplacement de *Sprint* par *Course*, et bascule des épreuves de nage/escalade agitée de *Force* vers **`Athlétisme`**.
- **Nuit & Lumière (`§8.6`)** : structuration complète dans `livre_2.json` (`nuit_lumiere`) ; *Nuit noire* étend le **`−1` à tous les jets visuels** (tirs, *Observation*, visée, conduite sans phares) ; *Lampe allumée* borne la suppression du malus jusqu'à **`10` cases** (`Livre VIII §32.4`).

### 3.4 Livre III `§12.1` — Suppression des Jets de « Force Brute » (`RP-180`)
- Plus aucun jet de Force brute isolé (alignement avec la Règle d'Or `§1` et Livre V) :
  - *Courir / Nager / Escalader* ➔ épreuve d'**`Athlétisme`** (`livre_3`, `livre_5`, `appendice_actions` `nager-escalader`) ;
  - *Pousser / Soulever* ➔ épreuve d'**`Athlétisme`** (effort explosif) ou d'**`Endurance Physique`** (effort prolongé), opposition en **`Athlétisme vs Athlétisme`** (`appendice_actions` `pousser-soulever`, `ouvrir-fermer-porte`) ;
  - *Agripper* ➔ renvoi direct vers la **`Lutte` (`Livre V §20.8`)** (`2 PA`, *Athlétisme / Mains Nues vs Athlétisme / Défense Corporelle*) ;
  - *Porter une Armure Lourde* ➔ **suppression du seuil de Force minimal** et du jet toutes les 10 minutes ; seul l'**`Encombrement` (`+1 PA` Prot 3–5, `+2 PA` Prot 6–7, réduit de `1` via *Technicien-Guerrier*)** et *Endurance Physique* en marche prolongée s'appliquent.

---

## 4. Commit `76e6dcf` — Appendice C Objets, Board VTT Web & Infra (`RP-250`, `RP-251`, `RP-252`, `VTT-001..045`)

*Date : 2026-11-25 03:56 · Commit intermédiaire entre la baseline `6f497f7` et la série des 3 audits `sysrp`.*

- **Appendice C : Compendium interactif des Objets (`RP-250`)** :
  - Nouveaux fichiers : [`appendice_objets.html`](appendice_objets.html), [`data/appendice_objets.json`](data/appendice_objets.json), [`js/appendice_objets.js`](js/appendice_objets.js) et générateur [`tools/build_appendice_objets.py`](tools/build_appendice_objets.py) (source canonique : `data/livre_8.json`).
  - Contient **`140` fiches d'objets** normalisées en code `DLPH` (`49` clés JSON par fiche) réparties en **`10` catégories (`C.1–C.10`)** : *C.1 Mêlée Lames & Fines (14)*, *C.2 Choc, Haches & Capture (9)*, *C.3 Trait & Jet (8)*, *C.4 Balistique à Poudre (10)*, *C.5 Laser & Confinement Plasma (14)*, *C.6 Armes Lourdes, Grenades & Explosifs (18)*, *C.7 Munitions, Nytharite & Implants (17)*, *C.8 Armures, Boucliers & Champs de Force (21)*, *C.9 Pharmacopée, Soins & Rations (17)*, *C.10 Terrain & Survie (12)*.
  - Inclut `13` propriétés, **`6` presets de kits de départ `[E0–E5]`**, comparateur côte-à-côte, calculateur d'encombrement/budget de kit, intégration globale au menu (`A.III` via [`tools/build_nav.py`](tools/build_nav.py)) et contrôle d'ancres (`#cat-*`, `#obj-*`) dans [`tools/check_liens.py`](tools/check_liens.py).
- **Tableau Kanban `board-vtt-web` (*VTT Web & Salle Joueurs*)** :
  - Ajouté dans [`data/kanban_rp.json`](data/kanban_rp.json) avec **`45` cartes (`VTT-001` à `VTT-045`)** dont `5` déjà marquées `done` (`VTT-001` chat SSE & tables, `VTT-002` voix WebRTC mesh, `VTT-003` dock chat global, `VTT-004` hub WebSocket `/ws/vtt`, `VTT-005` filtre serveur de visibilité `360°` anti-maphack) et `40` en `todo`.
- **Tunnel `cloudflared`, SEO & Admin locale (`RP-251`, `RP-252`)** :
  - [`start_all.sh`](start_all.sh) migre de `ngrok` vers **`cloudflared`** (`https://killtime.studio`).
  - Ajout de [`robots.txt`](robots.txt) et [`sitemap.xml`](sitemap.xml) (+ MIME `.txt`/`.xml` dans [`users/server.js`](users/server.js)).
  - Correctif admin locale (`127.0.0.1:3100`) dans [`users/server.js`](users/server.js) pour servir `/css/themes.css`, `/js/theme-init.js`, `/js/theme.js`, `/favicon.ico` et `/data/archives/`.

---

## 5. État des écarts résiduels depuis `6f497f7`

Suivi par rapport au tableau des écarts recensés dans la baseline `6f497f7` :

- **Corrigés entre `6f497f7` et `6fd7604` :**
  - `livre_4.json` : `nb_specialisations` recalé (`46 ➔ 330`), module *Cible Débalancée* remplacé par *−1 à la prochaine défense*, exemple *Écrasement de Matière* recomposé, `37` mentions d'`hex` remplacées par `cases`.
  - `livre_3.json` & `js/fabrique.js` : renvois `Livre IV §20 ➔ §19`, `1/round ➔ 1/cycle`, synchronisation complète des arbres `§12–§13` avec le compendium `§14` (`166 ➔ 198`) et suppression des jets de Force brute en `§12.1`.
  - `livre_5.json` : suppression des 9 effets gratuits de `§20.4` au profit de *Bousculer* / *Attirer* (`2 PA`) et renvois propres vers `§22.1`, `§22.2`, `§24.2`, `§20.8`, `L.IV §19.4`.
- **Toujours présents au commit `6fd7604` :**
  - `livre_1.json` (`especes_par_nom["Vardien / Frontaliers"].dons[0]` & `progression.xp_total`) et `tools.js` `giftMechanics` (`+1 ESS` Vardien don A, absence du `-1 CAP` Cléien don A).
  - `livre_3` (`calcul_rang_base` citant `§10.1` ; *Premiers Soins* sous l'arbre `INT` / *Artisanat* notant `SAG, INT`), `livre_4.json` (clé orpheline `stades_neuronaux` ; module *Ralenti* disant encore « double PA » sans `+1 PA/case`), `livre_8.json` (*Mains Nues* `1D` au `§30`, `Aveuglé` dans `grenades_tactiques`), `livre_9.html`/`tools.js` (`initDiceRoller` `"Impact dévié"` sur `Δ=0`, texte chap. 35/37 & pied `11 LIVRES`), `livre_11.json` (tech `1–6`), `livre_12.json` (`nb_creatures: 14` vs UI `15+` et fiches Bestiaire historiques non encore réauditées).
