# Mission 1 — Le Prêteur sur Gages (*Dan Morissherc*)

> **Format :** Scénario One-Shot & Ouverture de Campagne (*Playtest SysRP v0.9.0*)  
> **Durée cible :** 3 h 00 de jeu (+ 30 min de débriefing playtest) · **Joueurs :** 3 à 4 PJ (héros créés par les joueurs ou pré-tirés `chroniques_nadir/fiches/pretires/`)  
> **Carte tactique originale :** `chroniques_nadir/plans/missions/mission_1_echoppe_morissherc.svg` (`1 case = 1,5 m`)  
> **Fiches adversaires v3 :** `chroniques_nadir/fiches/adversaires/m1_morissherc/` (`dan_morissherc.json`, `herc.json`, `moriss.json`, `goon_morissherc.json`)

---

## 0. Pitch & Enjeux (Notes du MJ)

*Le Nadir* (ex-***INS Tacitus***, croiseur furtif Warp volé sur les chantiers impériaux de Ferron) vient tout juste d'intégrer de nouvelles recrues choisies par **Sara** (le bras droit aux cheveux pourpres du **Capitaine balafré**). Le vaisseau tourne au ralenti dans un système frontalier hors juridiction impériale : son circuit auxiliaire de puissance manque d'un **régulateur de flux nytharite** capable de stabiliser l'alimentation entre les réacteurs subluminiques et le bloc Warp.

Un receleur local nommé **Dan Morissherc**, tenancier d'un prêteur sur gages fortifié sur l'avant-poste marchand voisin, garde précisément cette pièce militaire sous coffre et la négocie au prix fort auprès d'acheteurs sans scrupules. Le Capitaine veut la pièce **avant demain** — de préférence discrètement, sans déclencher la milice locale, et sans attirer les patrouilles de Ferron dans le secteur.

> **Règle d'or de ce One-Shot (Spoiler / Rythme) :**  
> On ne révèle **PAS encore l'Avaleur de Mondes** dans cette mission. Les PJ découvrent d'abord l'équipage du *Nadir*, les failles techniques du vaisseau (le convertisseur Warp capricieux montré par Max) et le rythme de combat tactique en Points d'Action de **SysRP v0.9.0**.

---

## 1. Chronométrage de la Séance (3 h 00)

| Acte | Durée | Focus Mécanique & Narratif |
| :--- | :---: | :--- |
| **Acte I — *Recrutés* à bord du *Nadir*** | 35 min | Briefing du Capitaine (`Pont 2 #1`), visite technique avec Max (`Pont 3 #2` — fusil de Tchekhov Warp), rencontre surprise de **Darena** (`Pont 4 #1` Hydroponics) |
| **Acte II — Reconnaissance & Approche** | 50 min | Observation de la rue et de la ruelle (`Zone #1–#2`), **Défis Hors-Combat** (Livre II §7 : **Facile 4 / Standard 6 / Difficile 8**) : Voie A (Bluff), Voie B (Infiltration) ou Voie C (Assaut) |
| **Acte III — Escarmouche chez Morissherc** | 75 min | Combat en tours de **10 s / PA** (§20), couverts (`+1`/`+2`), compte à rebours d'alarme (**Tour 4**), reddition conditionnelle de Dan dès que **Herc** tombe |
| **Épilogue — Débrief, Paie & Hameçon** | 20 min | Installation du régulateur par Max (rémission provisoire du Warp), avis de recherche Ferron (*ex-INS Tacitus*), amorce de la **Mission 2 : Le Cargo Haman** |

---

## 2. Acte I — *Recrutés* (35 min)

### Scène 1.1 — Briefing en Salle de Conférence (`Pont 2 #1`)
Utiliser l'ouverture de [`00_introduction_recrutes.md`](../acte_0_prologue/00_introduction_recrutes.md) : **Sara** fait entrer les PJ dans la salle de conférence sombre du Pont 2. Le **Capitaine balafré** présente le contrat en termes secs :
- Récupérer le **régulateur de flux nytharite** détenu par **Dan Morissherc** (prêteur sur gages dans le quartier bas du port frontalier).
- **Budget initial proposé :** **600 crédits / recrue** (négociable à **850–1 000 cr** sur test social **Standard 6** face à Sara ou au Capitaine, ou **1 200 cr** si zéro alerte et prise intacte), plus ce qu'ils prélèvent sur place tant que la pièce maîtresse reste intacte.
- **Équipement de prêt (si un PJ manque de matériel) :** **Max** ou **Gunther** peut prêter 1 grenade flash (`grenade-etourdissante-flash`), 1 seringue de soins (`seringue-de-soins-5-degats`) et un communicateur chiffré.

### Scène 1.2 — Visite du Vaisseau avec Max & Découverte de Darena (`Pont 1` ➔ `Pont 4`)
Avant d'embarquer dans ***Le Vesper*** (`Pont 4 #3`, corvette-navette furtive d'assaut de `21 m`), **Max** fait visiter les quatre ponts du *Nadir* aux recrues. **Tous les PNJ sont rencontrés à leur poste pendant ce tour, à l'exception du Capitaine**, qui reste retiré derrière la porte close de ses quartiers (`Pont 2 #2`) :
- **Pont 1 #1 (Passerelle furtive) :** Courte rencontre avec **Babushka** aux commandes, occupée à vérifier les trajectoires et la signature furtive du navire.
- **Pont 2 #4 / #6 (Cabines & Armurerie) :** Max montre la porte close du Capitaine (`#2`, interdiction d'entrer sans convocation), puis **Sara** attribue les quartiers des recrues et valide leur dotation à l'armurerie.
- **Pont 3 #4 (Infirmerie) :** **Gunther** accueille le groupe dans son laboratoire pour un scan médical express et prépare d'éventuelles seringues de secours.
- **Pont 3 #2 (Convertisseur Warp) :** Max peste contre un sifflement haute fréquence dans le **convertisseur du warp drive** *(« Ce machin impérial tient avec du fil de cuivre et une prière depuis notre départ de Ferron — tant qu'on ne saute pas en urgence, ça tiendra. »)*. Si une recrue pense être assez compétente pour réparer le convertisseur ou aider Max, elle peut tenter rapidement de le confirmer par une **épreuve supervisée sans toucher** à la machine (**Ingénierie Standard 6**) : en cas de **succès**, elle comprend que le régulateur de Morissherc stabilisera les sous-systèmes auxiliaires sans réparer la faille du bloc Warp, et **Max lui demande discrètement de venir le retrouver plus tard en privé** pour tenter de réparer les problèmes (**Difficile 8**). **Un succès à ce défi privé évitera au *Nadir* le pire crash possible dans l'Avaleur de Mondes (Mission 2) ; un échec ne change rien.**
- **Pont 4 #1 (Hydroponics) :** Le Capitaine n'a mentionné que **5** membres d'équipage à table (lui-même, Sara, Max, Gunther et Babushka la pilote). En passant à la proue inférieure du Pont 4, les PJ découvrent une serre luxuriante cachée — et **Darena**, dryade et mage arcanique discrète qui entretient l'oxygène et les plantes médicinales du bord *(occasion de lier un premier contact roleplay entre un PJ arcaniste/empathique et l'équipage caché du vaisseau)*.

---

## 3. Acte II — Reconnaissance & Approche chez Morissherc (50 min)

***Le Vesper*** (piloté par **Babushka** en vol silencieux) dépose discrètement les PJ à deux pâtés de maisons du prêteur sur gages. Depuis le coin sud-ouest (**Zone #1**), les joueurs observent le dispositif :
- **Zone #1 (Rue principale & façade) :** Un glisseur garé (`couvert lourd +2`) et des caisses de livraison devant la vitrine blindée. **Goon 2** (`G2`) monte la garde dehors près des caisses, fusil/revolver à portée.
- **Zone #2 (Ruelle de service ouest) :** Étroite, éclairée par un néon clignotant, encombrée d'une benne métallique (`couvert lourd +2`) et de piles de caisses (`couvert léger +1`). **Goon 1** (`G1`) fume près de la benne ; une **porte de service blindée** mène directement à l'**Arrière-boutique (`Zone #4`)**.
- **Zone #3 (Salle de vente & comptoir) :** Vitrines de receleur (`couvert léger`), grand **comptoir blindé** (`couvert lourd +2`) derrière lequel se tient **Dan Morissherc** (`DA`). Son colosse **Herc** (`HE`) bloque l'arche menant à la salle arrière.
- **Zone #4 (Arrière-boutique & coffre) :** Rayonnages et coffre-fort renforcé contenant le **régulateur de flux nytharite**.
- **Zone #5 (Couloir est, sortie de secours & alarme) :** **Moriss** (`MO`) vérifie les registres près de l'arche entre `#4` et `#5`, à 2 cases du **boîtier d'alarme silencieuse (`ALARME T+4`)**.

### Seuils des Défis Hors-Combat (Livre II §7 — Base + Dés)

| Voie d'approche | Épreuves clés & Seuils (Livre II §7) | Conséquence tactique immédiate |
| :--- | :--- | :--- |
| **A. Bluff / Négociation** | **Observation** (**Facile 4**) pour repérer la caméra morte ; **Communication / Subterfuge** (**Standard 6**) pour se faire passer pour des livreurs / courtiers ou marchander le régulateur | Dan baisse le rideau et autorise 1–2 PJ à entrer jusqu'au comptoir (`Zone #3`). On peut tenter un rachat ruineux (~2 500 cr), un échange truqué ou déclencher l'embuscade à bout portant (initiative surprise gratuite pour les PJ à l'intérieur !). |
| **B. Infiltration Ruelle** | **Discrétion** (**Standard 6**) pour traverser `Zone #2` sans alerter `G1` ; **Subterfuge ou Ingénierie** (**Difficile 8**) pour crocheter/pirater la **porte de service** et couper le **boîtier d'alarme (`Zone #5`)** | Permet d'entrer directement dans `Zone #4`, d'ouvrir le coffre (**Ingénierie / Subterfuge Difficile 8**, ou en récupérant le badge sur Dan/Moriss) et d'empêcher tout renfort de la milice. Sur 1 échec critique au crochetage, `Moriss` entend le déclic et va vérifier avec `G1`. |
| **C. Assaut Coordonné** | **Observation / Stratégie** (**Facile 4**) pour synchroniser l'attaque entre Rue (`#1`) et Ruelle (`#2`) | Un PJ distrait `G2` ou tire sur la vitrine pendant que le reste contourne par la ruelle. Confère **+1d** au jet d'Initiative du 1er tour pour les PJ synchronisés. |

---

## 4. Acte III — L'Escarmouche chez Morissherc (75 min)

### Rappel Express Combat SysRP v0.9.0 (§20)
- **Tour = 10 secondes**, ordre décroissant par **Initiative** (`max(RAP, AGI, INT)` — dé selon tableau).
- **Déplacement :** `1 PA / case` (`1,5 m`), terrain encombré = `2 PA / case`.
- **Couvert :** **Léger** (`vitrines`, `piles de caisses`) = `+1` Défense ; **Lourd** (`comptoir blindé`, `glisseur`, `benne`, `murs`) = `+2` Défense.
- **Étalonnage 3 PJ vs 4 PJ :**
  - **Table à 3 PJ :** `Dan Morissherc` + `Herc` + `Moriss` + **1** `Homme de main` (`G1` dans la ruelle ; retirer `G2` de la rue).
  - **Table à 4 PJ :** `Dan Morissherc` + `Herc` + `Moriss` + **2** `Hommes de main` (`G1` en ruelle, `G2` en rue).

### Blocs Tactiques & Comportement des Adversaires

1. **Dan Morissherc** (*Élite* — `dan_morissherc.json` · **9 PA** · **CAP 4 / MAX 10** · **Armure 2** · **Init `1d4 (AGI 4)`**)  
   - **Armes :** *Pistolet Lourd* (`4` dégâts), *Grenade Étourdissante Flash* (`Zone`, étourdit / aveugle 1 tour).  
   - **Tactique :** Reste derrière le **comptoir blindé (`+2` Déf.)** tant que possible. S'il est débordé en corps à corps ou si l'alarme est coupée, il lance sa grenade flash vers l'entrée et recule vers `#4` / `#5`.
2. **Herc** (*Élite* — `herc.json` · **7 PA** · **CAP 8 / MAX 20** · **ESS 5** · **Armure 1** · **Init `1d4 (AGI 3)`**)  
   - **Arme :** *Gourdin / Matraque lourd* (calibré 2–4 selon assaut puissant / mêlée à deux mains).  
   - **Tactique :** Verrouille l'arche entre `#3` et `#4` ou charge le PJ le plus proche dès que la vitrine vole en éclats. Encaisse énormément grâce à sa `CAP 8 / MAX 20`.
3. **Moriss** (*Sbire* — `moriss.json` · **5 PA** · **CAP 2 / MAX 5** · **Armure 1** · **Init `1d2 (RAP 2)`**)  
   - **Arme :** *Pistolet Léger / Revolver* (`3` dégâts).  
   - **Priorité absolue au Tour 1 :** Courir au **boîtier d'alarme (`Zone #5`)** pour le déclencher (coût `2 PA` d'interaction + déplacement). Fragile (`CAP 2 / MAX 5`) : un seul tir précis le met hors de combat ou le fait fuir par la sortie de secours.
4. **Hommes de main (`G1`, `G2`)** (*Sbire* — `goon_morissherc.json` · **4 PA** · **CAP 4 / MAX 10** · **Armure 1** · **Init `1d2 (AGI 2)`**)  
   - **Armes :** *Gourdin/Matraque* + *Pistolet Léger*.  
   - **Tactique :** Harcèlent les flancs depuis les caisses (`#1` et `#2`).

### Compte à Rebours d'Alarme & Reddition Non-Létale
- **Alarme Silencieuse (`Zone #5`) :** Si Moriss (ou Dan) déclenche le boîtier au **Tour 1** (ou ultérieurement) et que personne ne le désactive au terminal (`Ingénierie / Subterfuge Standard 6`), des **sirènes de la milice frontalière** approchent au Tour 3 et **2 Gardes locaux** *(utiliser le profil `goon_morissherc.json` armé)* arrivent en **Zone #1** à la fin du **Tour 4**. L'extraction vers ***Le Vesper*** devient alors une course sous pression !
- **Reddition de Dan (Condition de Fin Rapide) :** Dès que **Herc** subit une blessure grave (`À Terre` / `Inconscient`) OU si Dan perd `>= 5` dégâts en un tour sans couvert et se retrouve isolé, **Dan lâche son pistolet**, crie grâce et donne volontiers le **code du coffre (`Zone #4`)** en échange de sa vie *(opportunité de test d'Intimidation ou de négociation express, idéal pour clore le combat sans rallonger le nettoyage de fin)*.

---

## 5. Épilogue & Hameçon vers la Mission 2 (20 min)

1. **Installation au Pont 3 (`#1–#2`) :** Max installe le régulateur nytharite dans la soirée. Les systèmes auxiliaires du *Nadir* repassent au vert, mais le journal diagnostic note une **oscillation de phase persistante sur le convertisseur Warp** *(rappel discret pour les joueurs)*.
2. **Récompense :**
   - Rétribution standard : **600 crédits** par recrue (jusqu'à **1 200 cr** si prise rapide sans déclencher l'alarme de la milice), plus les armes/crédits récupérés dans l'échoppe.
   - Premier point de confiance auprès de **Sara**, **Max** et du **Capitaine**.
3. **L'Hameçon : Avis de Recherche & Cargo Haman :** Au petit matin, le canal subspatial du port diffuse un avis de prime impérial de **Ferron** recherchant un **croiseur furtif sans transpondeur (ex-*INS Tacitus*)**. Simultanément, le Capitaine et Sara convoquent les PJ pour le vrai gros coup qui financera le ravitaillement complet du bord : l'abordage du **Cargo Haman** *(Mission 2)*.

---

## 6. Grille d'Observation Playtest (30 min post-séance)

- **Lisibilité des PA (tours de 10 s) :** Les joueurs calculaient-ils instinctivement le coût déplacement (`1 PA/case`) + attaque + mise à couvert / réaction ?
- **Létalité & Armure :** `CAP 4 / MAX 10` (Dan / Goons) vs `CAP 8 / MAX 20` (Herc) ont-ils offert la sensation voulue entre sbires rapides à tomber et colosse tenace ?
- **Défis Hors-Combat (Livre II §7) :** Les seuils `4 / 6 / 8` à l'approche (`Zone #2`, alarme `#5`, coffre `#4`) étaient-ils bien calibrés pour des PJ création v0.9.0 ?
