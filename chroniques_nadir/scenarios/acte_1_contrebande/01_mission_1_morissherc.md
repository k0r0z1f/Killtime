# Mission 1 — Le Prêteur sur Gages (*Dan Morissherc*)

> **Format :** Scénario One-Shot & Ouverture de Campagne (*Playtest SysRP v0.9.0*)  
> **Durée cible :** 3 h 00 de jeu (+ 30 min de débriefing playtest) · **Joueurs :** 3 à 4 PJ (héros créés par les joueurs ou pré-tirés `chroniques_nadir/fiches/pretires/`)  
> **XP cible :** `2–4 XP` (`1–2 XP liés` sur les défis/combats + `1–2 XP libres` en fin de séance)  
> **Carte tactique originale :** [`chroniques_nadir/plans/missions/mission_1_echoppe_morissherc.svg`](../../plans/missions/mission_1_echoppe_morissherc.svg) (`1 case = 1,5 m`)  
> **Fiches adversaires v3 :** `chroniques_nadir/fiches/adversaires/m1_morissherc/` (`dan_morissherc.json`, `herc.json`, `moriss.json`, `goon_morissherc.json`)  
> **Ouverture & suite :** [`00_introduction_recrutes.md`](../acte_0_prologue/00_introduction_recrutes.md) · [`02_mission_2_cargo_haman.md`](02_mission_2_cargo_haman.md)

---

## 0. Pitch, Enjeux & Objet de la Mission (Notes du MJ)

*Le Nadir* (ex-***INS Tacitus***, croiseur furtif Warp volé sur les chantiers impériaux de **Ferron**) vient tout juste d'intégrer de nouvelles recrues choisies par **Sara** (le bras droit aux cheveux pourpres du **Capitaine balafré**). Le vaisseau tourne au ralenti dans un système frontalier des Marges d'Aurion, hors juridiction impériale directe : son circuit auxiliaire de puissance manque d'un **régulateur de flux nytharite** capable de stabiliser l'alimentation entre les réacteurs subluminiques et les sous-systèmes du bloc Warp.

Un receleur local nommé **Dan Morissherc**, tenancier d'un prêteur sur gages fortifié dans le quartier bas de l'avant-poste marchand voisin, détient précisément cette pièce militaire sous coffre. Racheté à un ferrailleur de marge après le passage de convois impériaux, le régulateur est promis dès demain matin à un acheteur privé sans scrupules. Le Capitaine veut la pièce **avant l'aube** — et il confie l'opération aux recrues pour trois raisons : leurs visages sont encore inconnus sur le port, l'équipage historique doit rester à bord à préparer le départ, et c'est le baptême du feu idéal pour vérifier ce que les nouveaux ont dans le ventre.

### L'Objet Cible : Le Régulateur de Flux Nytharite
- **Aspect :** Cylindre blindé de `30 cm` de long pour `6 kg`, ceinturé d'ailettes de dissipation cuivrées et d'un cœur vitré où pulse une lueur bleu-ambre. Rangé dans une **mallette antichoc matelassée** avec sangles de portage ; le numéro de série impérial de Ferron a été grossièrement limé sur la collerette.
- **Fragilité :** Le boîtier encaisse les chocs courants d'un transport à dos ou en course, mais **tout explosif posé sur le coffre ou tir direct sur la mallette ouverte risque de fissurer les bobines** (ce qui annulerait l'usage immédiat sur *Le Nadir*).

> **Règle d'or de ce One-Shot (Spoiler / Rythme) :**  
> On ne révèle **PAS encore l'Avaleur de Mondes**, ni le complot **Malen Voryn / Serralis** dans cette mission. Les PJ découvrent d'abord l'équipage du *Nadir*, les failles techniques du vaisseau (le convertisseur Warp capricieux montré par Max), la mystérieuse **Darena** dans sa serre (sans révéler son passé d'esclave ni son monde d'origine) et le rythme de combat tactique en Points d'Action de **SysRP v0.9.0**.

---

## 1. Ordres Reçus, Buts de la Mission & Règles d'Engagement

### Ordre de Mission (À résumer ou remettre aux PJ après le briefing)

> **ORDRE D'OPÉRATION #01 — BORDEREAU TACTIQUE DU *NADIR***  
> - **Autorité :** Le Capitaine · **Officier de liaison :** Sara  
> - **Cible :** Échoppe *Morissherc — Prêts & Pièces*, quartier bas de l'avant-poste marchand  
> - **Objet à récupérer :** `1 × Régulateur de flux nytharite` (stocké en arrière-boutique, sous coffre)  
> - **Fenêtre d'action :** Ce soir, dès la tombée du quart de nuit — retour impératif **avant la relève de l'aube** (l'acheteur de Morissherc passe au matin).  
> - **Vecteur d'insertion & extraction :** Corvette-navette ***Le Vesper*** (pilote : **Babushka**, mode *Blackout*), dépose silencieuse à deux pâtés de maisons au sud-ouest de la rue principale (`Zone #1`).  
> - **Codes radio (canal chiffré *Vesper* / Sara) :**  
>   - **`« ÉCLIPSE »`** : Situation maîtrisée, approche calme — Babushka glisse jusqu'au point de rendez-vous sans allumer les projecteurs.  
>   - **`« CHAUD »`** : Poursuite ou milice en approche — extraction d'urgence moteurs allumés au bout de la ruelle ouest (`Zone #2`) ou sur la place sud (`30 s` pour embarquer).

### Buts & Objectifs de la Mission

| Priorité | Objectif | Condition de validation & Impact |
| :--- | :--- | :--- |
| **Principal** *(Obligatoire)* | **Récupérer le régulateur de flux nytharite intact** | Extraire la mallette de la `Zone #4` et la ramener à bord du *Vesper* sans fissure sur les bobines. Sans lui, *Le Nadir* reste bridé. |
| **Secondaire A** *(Discrétion)* | **Éviter l'intervention de la milice locale** | Ne pas déclencher l'alarme (`Zone #5`), la couper avant le **Tour 4**, ou disparaître avant l'arrivée des patrouilles → porte la prime à **1 200 cr / PJ**. |
| **Secondaire B** *(Propreté & Renseignement)* | **Aucune piste remontant au *Nadir*** | Zéro mention du *Nadir* ou de l'*INS Tacitus* ; bonus si les PJ prélèvent le **registre de receleur** de Dan (`Zone #4`) ou ses liquidités/armes. |
| **Objectif Bonus** *(À bord, Acte I)* | **Gagner la confiance technique de Max** | Réussir l'épreuve supervisée sans toucher sur le convertisseur Warp (`Ingénierie Std 6`) puis le rendez-vous privé (`Difficile 8`) pour atténuer le futur crash de la Mission 2. |
| **Lignes Rouges** *(Interdits)* | **Pas d'explosifs sur le coffre, pas de bavure civile** | Détruire la pièce = contrat raté. Massacrer des passants ou des miliciens en pleine rue = avis de recherche immédiat, patrouilles de Ferron alertées et prime coupée. |

### Rémunération & Dotation de Prêt
- **Solde de base :** **600 crédits / PJ** à la livraison du régulateur intact.
- **Négociation au briefing :** Peut être montée à **850–1 000 cr / PJ** sur test de **Communication / Subterfuge Standard 6** face à Sara ou au Capitaine.
- **Prime Fantôme :** **1 200 cr / PJ** si l'opération est bouclée **sans aucune alerte de milice** (ou avec alarme neutralisée avant `T+4` et zéro témoin identifiant l'équipe).
- **Matériel prêté avant le départ :** Si un PJ manque d'équipement, **Max** ou **Gunther** avance au groupe `1 × grenade flash` (`grenade-etourdissante-flash`), `1 × seringue de soins` (`seringue-de-soins-5-degats`) et des **communicateurs chiffrés** réglés sur la fréquence du *Vesper*.

---

## 2. Chronométrage de la Séance (3 h 00)

| Acte | Durée | Focus Mécanique & Narratif |
| :--- | :---: | :--- |
| **Acte I — *Recrutés* & Visite du *Nadir*** | 35–40 min | Briefing & remise des ordres (`Pont 2 #1`), tour des 4 ponts avec Max (`Pont 1 ➔ Pont 4`), fusil de Tchekhov Warp (`Pont 3 #2`), rencontre surprise de **Darena** (`Pont 4 #1`), embarquement sur ***Le Vesper*** (`Pont 4 #3`) |
| **Acte II — Reconnaissance & Approche** | 50 min | Observation de la rue et de la ruelle (`Zone #1–#2`), **Défis Hors-Combat** (Livre II §7 : **Facile 4 / Standard 6 / Difficile 8**) : Voie A (Bluff/Négo), Voie B (Infiltration), Voie C (Assaut) ou Plan D (Initiatives) |
| **Acte III — Escarmouche & Coffre chez Morissherc** | 70–75 min | Combat en tours de **10 s / PA** (§20), couverts (`+1`/`+2`), compte à rebours d'alarme (**Tour 4**), reddition conditionnelle de Dan dès que **Herc** tombe, ouverture du coffre & exfiltration |
| **Épilogue — Débrief, Paie & Hameçon** | 20 min | Installation du régulateur par Max (rémission provisoire + rendez-vous privé Warp), paie variable selon les 3 issues, avis de recherche Ferron (*ex-INS Tacitus*), amorce de la **Mission 2 : Le Cargo Haman** |

---

## 3. Acte I — *Recrutés*, Briefing & Visite du *Nadir* (35–40 min)

### Scène 1.1 — Briefing & Remise des Ordres (`Pont 2 #1`, Salle de Conférence)

Utiliser d'abord le texte d'ouverture canonique de [`00_introduction_recrutes.md`](../acte_0_prologue/00_introduction_recrutes.md) : **Sara** fait entrer les PJ dans la salle de conférence sombre du Pont 2, puis le **Capitaine balafré** présente l'équipage historique avant de laisser la parole tactique à son bras droit.

Avant de quitter la table, le Capitaine pose ses deux mains gantées sur le métal froid et s'adresse directement aux recrues :

> **Le Capitaine :**  
> « On m'a dit que vous saviez tenir une arme, forcer une serrure ou parler sans bégayer quand ça sent le roussi. Ce soir, on vérifie si Sara a eu le nez fin. Vous avez un premier contrat. Simple, propre, payé comptant au retour. Si vous revenez avec la pièce intacte et sans ramener la milice dans notre sillage, vous aurez gagné votre place sur ce pont. Si vous faites du bruit inutilement, vous apprendrez vite pourquoi personne ne discute mes ordres ici. Sara vous donne les détails. Max vous attend à la porte dans cinq minutes. »

Le Capitaine se lève sans attendre de réponse et sort vers ses quartiers (`Pont 2 #2`). **Sara** tapote son bracelet holoprojecteur : une maquette bleutée d'une façade de boutique et d'une ruelle étroite s'affiche au centre de la table.

> **Sara :**  
> « Asseyez-vous bien, les bleus. Notre cible s'appelle **Dan Morissherc**. Officiellement, c'est un prêteur sur gages du quartier bas de l'avant-poste. Officieusement, c'est un receleur qui achète ce qui tombe des docks militaires sans poser de questions. Il a récupéré une pièce qui appartient à notre salle des machines — ou disons qui va très vite lui appartenir : un **régulateur de flux nytharite**. Sans ce bijou, nos systèmes auxiliaires boitent dès qu'on pousse les moteurs.  
> Morissherc garde la pièce dans un coffre derrière son comptoir, à l'arrière-boutique. Il a déjà un acheteur qui passe demain matin, alors on la veut **cette nuit**. »

Sara fait glisser trois marqueurs rouges et un marqueur ambre sur l'hologramme.

> **Sara :**  
> « Comment vous entrez, c'est votre affaire. Vous pouvez jouer les clients riches, passer par la ruelle de service à l'ouest, ou casser sa vitrine si vous aimez la musique. Mais gardez trois règles en tête :  
> **Un :** ne faites pas sauter le coffre — une bobine fissurée et Max vous fait bouffer votre paie.  
> **Deux :** pas de carnage dans la rue. Je ne veux pas de patrouille impériale qui fouille le secteur demain matin.  
> **Trois :** vous ne prononcez jamais le nom du *Nadir* là-bas. Jamais.  
> **Babushka** vous dépose à deux rues de là avec *Le Vesper*. Base de paie : **600 crédits chacun**, plus ce que vous trouvez sur place qui n'abîme pas la marchandise. Si vous faites ça sans déclencher son alarme de milice, je double à **1 200**. Des questions avant que Max ne vous embarque pour le tour du propriétaire ? »

#### Réponses rapides de Sara (Questions fréquentes des PJ)

| Question des joueurs | Réponse de Sara (et règle associée) |
| :--- | :--- |
| *« Pourquoi ne pas simplement lui acheter la pièce ? »* | « Il en demande presque **3 000 crédits** parce qu'il sait qu'elle est militaire — et je n'ai pas envie de laisser notre trace bancaire sur ses registres. Mais si vous avez envie de le payer en faux jetons ou de le convaincre d'un rabais à bout portant, faites-vous plaisir. » |
| *« On a le droit de tuer Morissherc ou ses gars ? »* | « S'ils vous tirent dessus, défendez-vous. Mais Dan est un commerçant lâche, pas un fanatique. Faites tomber son gorille ou coincez-le, il vous ouvrira le coffre lui-même. Un receleur vivant qui a peur de nous attire toujours moins la milice qu'une boucherie. » |
| *« Combien de types sur place ? »* | « Deux gros bras à l'extérieur ou dans la ruelle selon l'heure, son garde du corps **Herc** devant l'arrière-boutique, un comptable nerveux nommé **Moriss** qui garde un œil sur l'alarme, et **Dan** derrière un comptoir blindé. » |
| *« 600 crédits c'est maigre, on veut plus ! »* | **Test Social (`Communication / Subterfuge Standard 6`) :** En cas de succès, Sara sourit en coin et cède : *« Disons **850 crédits** de base — ou **1 000** si vous m'impressionnez — et toujours **1 200** si aucune sirène ne chante. Ne me faites pas regretter ma générosité. »* |
| *« Qui vient nous chercher si ça tourne mal ? »* | « **Babushka** reste en attente silencieuse dans *Le Vesper* à deux pâtés de maisons. Mot-clé **“Éclipse”** pour rentrer calmement, **“Chaud”** si la milice vous colle aux bottes. » |

---

### Scène 1.2 — Visite du Vaisseau avec Max & Découverte de Darena (`Pont 1 ➔ Pont 4`)

**Max** attend devant la porte avec sa grosse clé à molette (*wrench*) calée sur l'épaule. Pendant ce tour des quatre ponts, **tous les membres de l'équipage sont rencontrés à leur poste, à la seule exception du Capitaine**, qui reste invisible derrière la porte close de ses quartiers (`Pont 2 #2`).

#### 1. Pont 1 #1 — Passerelle furtive (**Babushka**)
L'éclairage est bleu nuit, presque silencieux. **Babushka**, droite dans sa veste militaire usée, pianote sur les consoles de navigation furtive sans se retourner immédiatement.

> **Babushka :**  
> « Recrues. Bien. Écoutez une fois, je ne répète pas. Ce soir je vous pose à deux cents mètres au sud-ouest de Morissherc en mode *Blackout*. Pas de projecteurs, pas de bavardage radio inutile. Quand vous avez la caisse, vous dites **“Éclipse”** et je vous récupère à l'ombre. Si vous dites **“Chaud”**, je dégage la rue au ras des toits et vous avez **trente secondes** pour sauter dans la soute. N'oubliez pas d'attacher vos sangles au décollage, j'ai la main lourde quand on nous tire dessus. »

#### 2. Pont 2 #2, #4 & #6 — Quartiers, Cabines & Armurerie (**Max** & **Sara**)
En longeant la coursive du Pont 2, Max baisse d'un ton devant une porte blindée marquée d'un voyant ambre (`#2`).

> **Max :**  
> « Quartiers du Vieux — enfin, du Capitaine. Règle numéro un à bord : on n'y entre **jamais** sans convocation. Même Sara frappe avant d'ouvrir. Vos couchettes sont juste après, au `#4`. »

À l'armurerie (`#6`), **Sara** valide le casier des recrues et jette un Communicateur chiffré à chacun.

> **Sara :**  
> « Voici vos canaux chiffrés. Si vous manquez de matos léger, prenez une **grenade flash** sur le râtelier et voyez Gunther à l'infirmerie pour une seringue d'urgence. Ramenez-moi tout ça en un seul morceau. »

#### 3. Pont 3 #4 — Infirmerie (**Gunther**)
Derrière ses grosses lunettes fumées, **Gunther** essuie un scalpel sur son sarrau déjà taché, un sourire indéchiffrable aux lèvres.

> **Gunther :**  
> « Ah, la chair fraîche ! Approchez, je prends juste vos constantes de base avant que vous n'alliez jouer aux cibles mouvantes. Groupe sanguin, tolérance aux sédatifs… parfait. Prenez cette **seringue de soins** (`-5 dégâts`). Si vous revenez avec un trou dans le thorax, essayez de ne pas saigner sur mon lino tout propre, d'accord ? »

#### 4. Pont 3 #1–#2 — Ingénierie & Convertisseur Warp (**Max**)
Les coursives vibrent ici d'un bourdonnement grave — ponctué, toutes les six secondes, d'un **sifflement aigu et irrégulier** qui fait grimacer Max. Il frappe doucement le carter blindé du **convertisseur Warp** (`#2`) avec le dos de sa clé.

> **Max :**  
> « Et voilà la bête. Tout le reste de ce croiseur est une merveille d'horlogerie — même si les systèmes auxiliaires tirent la langue sans ce foutu **régulateur nytharite** que vous allez chercher ce soir. Mais *ça*… *(il pointe le convertisseur)* …c'est une plaie. Ce machin tient avec du fil de cuivre et une prière depuis notre départ de Ferron. Tant qu'on ne nous force pas à claquer un saut Warp en urgence, ça tiendra. Enfin, j'espère. »

> **Option PJ — Épreuve supervisée sans toucher (`Ingénierie Standard 6`) :**  
> Si une recrue prétend pouvoir aider ou montre qu'elle s'y connaît en moteurs/arcanotech, Max croise ses gros bras d'un air sceptique :  
> *« Ouais ? Tout le monde est mécano quand les voyants sont verts. Vas-y, approche pas les mains — dis-moi juste à l'oreille et aux relevés d'oscilloscope ce qui cloche sur la phase trois. »*
> - **Succès (`Standard 6`) :** Le PJ comprend immédiatement deux choses : **1)** le régulateur de Morissherc stabilisera les sous-systèmes auxiliaires mais **ne réparera pas** la faille centrale du convertisseur ; **2)** l'harmonique de dérive vient d'un désalignement des bobines internes. Max écarquille les yeux, jette un coup d'œil vers l'écoutille et baisse la voix :  
>   *« Pas mal… vraiment pas mal. Écoute : quand vous rentrez de chez Morissherc, passe me voir en privé ce soir, juste toi et moi. J'ai deux ou trois trucs que je n'ose pas toucher seul là-dedans. »* *(Débloque le **défi privé Difficile 8** à l'Épilogue ; un succès à ce défi privé évitera au Nadir le pire crash possible dans l'Avaleur de Mondes en Mission 2 — un échec ne change rien).*
> - **Échec :** Max hausse les épaules sans méchanceté : *« Laisse tomber, gamin, touche pas à ça. Concentre-toi déjà sur le régulateur du prêteur sur gages, ce sera déjà énorme. »*

#### 5. Pont 4 #1 — La Surprise de la Serre Hydroponique (**Darena**)
Max descend l'échelle du Pont 4, passe devant la baie ouverte où repose ***Le Vesper*** (`#3`), puis s'arrête tout à l'avant devant un sas épais recouvert de givre et de joints d'étanchéité. Il tape un code court, sans prévenir les recrues.

> **À lire aux joueurs :**  
> Le sas s'ouvre dans un soupir humide. D'un coup, l'odeur d'ozone et d'huile de machine du vaisseau disparaît, remplacée par un parfum tiède de mousse, d'écorce mouillée et de fleurs nocturnes. À la proue du croiseur furtif s'étend une serre hydroponique luxuriante baignée d'une lumière douce vert-ambre. Au milieu des lianes et des bassins d'eau claire se tient une silhouette mince à la peau d'aubier pâle et aux cheveux mêlés de feuillage vivant : une **Dryade**, dont le Capitaine n'a jamais prononcé le nom durant le briefing. Elle relève lentement la tête vers vous tandis qu'une brise légère, impossible à l'intérieur d'une coque close, fait frémir les feuilles autour d'elle.

Max fait un signe respectueux de la main.

> **Max :**  
> « Je vous présente **Darena**. C'est elle qui garde l'air de cette boîte de conserve respirable et qui fournit à Gunther la moitié de ses onguents. Disons juste que le Capitaine aime garder son jardin secret — alors on n'en parle pas à quai, compris ? »

> **Darena :** *(voix douce, calme, presque chantante)*  
> « Soyez les bienvenus sous les frondaisons, nouveaux voyageurs. Le métal de ce navire a le souffle court ce soir… *(son regard s'attarde sur le PJ le plus empathique ou arcaniste)* …l'air vibre d'une nervosité électrique avant l'orage. Prenez garde aux hommes qui préfèrent l'ombre à la parole. Tenez… »

*(Si un PJ répond poliment ou montre de la bienveillance, Darena lui glisse une petite fiole de tisane / feuille séchée parfumée : aucun bonus mécanique majeur, mais un moment d'ambiance mémorable et `+1` symbolique pour calmer un tremblement ou récupérer son souffle après l'escarmouche).*

#### 6. Pont 4 #3 — Embarquement dans *Le Vesper*
De retour dans la baie arrière, **Sara** claque deux fois du plat de la main sur la rampe de la corvette-navette ***Le Vesper*** (`21 m × 12 m`) avant que le sas ne se referme.

> **Babushka (dans l'intercom du cockpit) :**  
> « Sas verrouillé. Passage en *Blackout* dans trois, deux… accélération compensée. Tenez-vous. »  
> **Sara (dernière transmission avant le silence radio) :**  
> « Bonne chasse, les bleus. Montrez au Capitaine qu'il ne paie pas des figurants. »

---

## 4. Acte II — Reconnaissance & Approche chez Morissherc (50 min)

### Arrivée sur Place (`Zone #1`, Coin Sud-Ouest)

> **À lire aux joueurs :**  
> *Le Vesper* s'est effacé sans un bruit au-dessus des entrepôts sombres du quartier bas. Vous longez deux pâtés de maisons humides sous une bruine tiède et métallique jusqu'à déboucher à l'angle sud-ouest de la rue marchande.  
> En face de vous, deux vitrines renforcées diffusent une lueur jaune sale sur les pavés gras. Au-dessus de l'entrée centrale clignote une enseigne au néon fatigué : **« MORISSHERC — PRÊTS & PIÈCES »**. Devant la boutique, un glisseur utilitaire sombre ronronne au ralenti près d'une barricade de caisses de fret. À gauche, une ruelle de service étroite plonge dans l'ombre, éclairée par un seul tube blafard qui grésille au-dessus d'une benne métallique.

### Carte Tactique & Dispositif Observé (`mission_1_echoppe_morissherc.svg`)
- **Zone #1 (Rue principale & façade) :** Un glisseur garé (`couvert lourd +2`) et des caisses de livraison devant les deux vitrines blindées. **Goon 2** (`G2`, retiré sur table à 3 PJ) monte la garde dehors près des caisses, main posée nonchalamment près de son étui.
- **Zone #2 (Ruelle de service ouest) :** Étroite, encombrée d'une benne métallique (`couvert lourd +2`) et de piles de caisses (`couvert léger +1`). **Goon 1** (`G1`) fume près de la benne ; au fond à droite, une **porte de service blindée** (`Difficile 8`) mène directement dans l'**Arrière-boutique (`Zone #4`)**.
- **Zone #3 (Salle de vente & comptoir) :** Deux présentoirs vitrés (`couvert léger +1`), un grand **comptoir blindé** (`couvert lourd +2`) derrière lequel se tient **Dan Morissherc** (`DA`). Son colosse **Herc** (`HE`) se dresse juste devant le comptoir et verrouille l'arche menant à l'arrière-boutique.
- **Zone #4 (Arrière-boutique & coffre) :** Rayonnages métalliques et **Coffre arrière** renforcé contenant le **régulateur de flux nytharite**.
- **Zone #5 (Couloir est, sortie de secours & alarme) :** **Moriss** (`MO`) vérifie ses tablettes près de la porte entre `#4` et `#5`, à `2 cases` du **boîtier d'alarme silencieuse (`ALARME T+4`)** et d'une **sortie de secours** donnant à l'est.

> **Indices gratuits / Jets d'Observation :**  
> - **Observation Facile 4 :** La petite caméra dôme au-dessus de l'entrée avant a la lentille fendue et ne tourne plus ; `G1` dans la ruelle baille et regarde à peine vers la rue ; **Herc** à l'intérieur fait bien deux mètres de haut et porte une lourde matraque au côté.  
> - **Observation Standard 6 :** La porte de service ouest (`Zone #2`) possède un pavé numérique de modèle civil (piratable/crochetable sans alarme intégrée) ; par la vitrine droite, on distingue le voyant rouge d'un **boîtier d'alarme murale** dans le couloir est (`Zone #5`) et **Moriss** qui jette des coups d'œil nerveux vers la rue.

### Voix & Attitude Pré-Combat des PNJ Adverses
- **Goon 2 (`G2`, Rue) :** *« La boutique ferme dans vingt minutes, les touristes. Si vous avez rien de cher à vendre ou de gros à acheter, circulez. »*
- **Goon 1 (`G1`, Ruelle) :** *(toussote sur sa cigarette bon marché)* *« Hé ! Qu'est-ce que tu fous dans la ruelle ? Les livraisons c'est demain matin, dégage de là ! »*
- **Moriss (`MO`, Couloir Est) :** Chuchote nerveusement à Dan depuis l'arche : *« Patron, il reste du monde dehors… j'ai la main près du bouton au cas où, hein ? »*
- **Herc (`HE`, Arche) :** Ne fait pas de phrases. Croise ses bras énormes, toise les visiteurs de bas en haut et lâche d'une voix grave : *« Mains visibles. Devant la ligne jaune. »*

---

### Les Approches Possibles (Défis Hors-Combat `Livre II §7` — Base + Dés)

| Voie d'approche | Épreuves clés & Seuils (`Livre II §7`) | Conséquence tactique immédiate |
| :--- | :--- | :--- |
| **A. Bluff / Négociation** | **Observation** (`Facile 4`) pour repérer la caméra morte ; **Communication / Subterfuge** (`Standard 6`) pour se faire passer pour des acheteurs privés / livreurs pressés | Dan déverrouille l'entrée et laisse entrer `1–2 PJ` jusqu'au comptoir (`Zone #3`). Ouvre la scène de négociation ci-dessous (rachat ruineux, échange truqué, diversion ou embuscade à bout portant avec **initiative surprise gratuite**). |
| **B. Infiltration Ruelle** | **Discrétion** (`Standard 6`) pour traverser `Zone #2` sans alerter `G1` (ou le neutraliser en silence) ; **Subterfuge / Ingénierie** (`Difficile 8`) pour la porte de service, l'alarme `#5` (`Std 6`) et le coffre `#4` (`Diff 8`) | Permet d'entrer directement dans `Zone #4`, de couper l'alarme et de vider le coffre **sans jamais affronter Dan ni Herc**. Sur **échec critique** au crochetage, `Moriss` entend le déclic et vient inspecter avec `G1`. |
| **C. Assaut Coordonné** | **Observation / Stratégie** (`Facile 4`) pour synchroniser l'attaque entre Rue (`#1`) et Ruelle (`#2`) | Un PJ distrait `G2` ou fait voler une vitrine pendant que le reste contourne par la ruelle. Confère **+1d** au jet d'Initiative du 1er tour pour les PJ synchronisés. |
| **D. Initiatives Créatives** | Coupure du boîtier électrique du pâté de maisons (`Ingénierie Std 6`), déclenchement de l'alarme du glisseur garé (`Subterfuge Facile 4`), porte de secours Est (`Difficile 8` de l'extérieur) | Récompense l'ingéniosité : plonger la boutique dans le noir donne `−1d` aux tirs adverses au Tour 1 ; faire hurler le glisseur force `G2` (et parfois `Herc` à jeter un œil) à sortir en `Zone #1`. |

#### Scène Dialoguée — Si les PJ choisissent la Voie A (Entrée & Négociation au Comptoir)

Si le groupe réussit son approche sociale (`Standard 6`), **Goon 2** hausse les épaules et tape à la vitre. **Dan Morissherc** déverrouille la porte avant d'un geste sec de télécommande, mais garde **Herc** juste devant le passage vers l'arrière-boutique et laisse un seul (ou deux) PJ avancer jusqu'au comptoir (`Zone #3`).

> **Dan Morissherc :** *(sourire mielleux, mains bien cachées sous le rebord du comptoir blindé)*  
> « Bonsoir, voyageurs. Toute visite après la tombée de la nuit me coûte cher en nerfs, alors faites vite. Vous venez déposer de la ferraille, ou vous cherchez quelque chose de… spécifique ? »

*(Si les PJ mentionnent un régulateur de flux nytharite ou le décrivent comme « un composant de propulsion militaire » :)*

> **Dan Morissherc :** *(ses yeux s'allument immédiatement, il s'appuie sur le comptoir)*  
> « Ah ! Vous avez bon goût… ou de très mauvaises fréquentations. Oui, j'ai exactement un petit bijou nytharite tout frais, intact dans sa mallette. Le genre de pièce qui ne traîne pas dans les poubelles de ce port. Malheureusement pour vous, j'ai déjà un acheteur en manteau gris qui passe demain à la première heure. Si vous le voulez ce soir avant lui, c'est **3 000 crédits**, en jetons propres. »

- **Marchandage (`Communication / Subterfuge Standard 6`) :** Dan râle et descend au strict minimum à **2 500 crédits** (*« Pas un crédit de moins ! Herc a besoin de croquettes et mes fournisseurs ne font pas crédit ! »*).
- **Ruse / Échange truqué (`Subterfuge Difficile 8`, ou `Std 6` si le groupe montre une fausse mallette crédible) :** Dan ordonne à **Moriss** d'aller chercher la mallette au coffre (`Zone #4`) pour vérification visuelle sur le comptoir. Dès que la mallette est posée entre eux, un PJ rapide peut tenter de la saisir ou de déclencher l'embuscade à bout portant (**1 tour de surprise gratuit** pour les PJ déjà dans `Zone #3` !).
- **Si la discussion s'envenime :** Dan glisse discrètement la main vers son pistolet lourd sous le comptoir et lance à Moriss : *« Moriss, fais chauffer le bouzin ! Herc, sors-moi ces mendiants par les pieds ! »*

---

## 5. Acte III — L'Escarmouche chez Morissherc (75 min)

### Rappel Express Combat SysRP v0.9.0 (§20)
- **Tour = 10 secondes**, ordre décroissant par **Initiative** (`max(RAP, AGI, INT)` — dé selon tableau).
- **Déplacement :** `1 PA / case` (`1,5 m`), terrain encombré = `2 PA / case`.
- **Couvert :** **Léger** (`vitrines`, `piles de caisses`) = `+1` Défense ; **Lourd** (`comptoir blindé`, `glisseur`, `benne`, `murs`) = `+2` Défense.
- **Étalonnage 3 PJ vs 4 PJ :**
  - **Table à 3 PJ :** `Dan Morissherc` + `Herc` + `Moriss` + **1** `Homme de main` (`G1` dans la ruelle ; retirer `G2` de la rue).
  - **Table à 4 PJ :** `Dan Morissherc` + `Herc` + `Moriss` + **2** `Hommes de main` (`G1` en ruelle, `G2` en rue).

---

### Blocs Tactiques Complets & Répliques de Combat

#### 1. Dan Morissherc (*Élite* — `dan_morissherc.json`)
- **Profil :** **9 PA** · **CAP 4 / MAX 10** · **Armure 2** (*Armure légère 2*) · **Init `1d4 (AGI 4)`**
- **Attributs & Sens :** `FOR 2, AGI 4, CON 2, RAP 3, INT 4, CHA 2, INS 3, MAG 0` · `Vis 4 / Ouïe 4`
- **Compétences :** `Tir 2`, `Subterfuge 1`
- **Armes :** *Pistolet Lourd* (`4` dégâts), *Grenade Étourdissante Flash* (`Zone`, étourdit / aveugle 1 tour).
- **Tactique :** Reste accroupi derrière le **comptoir blindé (`+2` Déf.)** tant que possible. S'il est débordé en corps à corps ou si l'alarme est coupée, il lance sa grenade flash vers l'entrée (`Zone #3`) et recule vers `#4` / `#5`.
- **Répliques de combat :**
  - *Début du feu :* « Mes vitrines ! Bande de fumiers, vous savez combien coûte ce verre blindé ?! »
  - *En lançant sa grenade flash :* « Fermez les yeux les gars ! Mangez du soleil ! »
  - *En reculant vers l'arrière-boutique :* « Moriss ! Le bouton ! Appuie sur ce putain de bouton ! »

#### 2. Herc (*Élite* — `herc.json`)
- **Profil :** **7 PA** · **CAP 8 / MAX 20** · **ESS 5** · **Armure 1** (*Armure légère 1*) · **Init `1d4 (AGI 3)`**
- **Attributs & Sens :** `FOR 4, AGI 3, CON 4, RAP 2, INT 2, CHA 2, INS 3, MAG 0` · `Vis 3 / Ouïe 3`
- **Compétences :** `Maniement d'Armes 2`, `Intimidation 1`
- **Arme :** *Gourdin / Matraque lourd* (`2–4` dégâts selon assaut puissant / mêlée à deux mains).
- **Tactique :** Verrouille l'arche entre `#3` et `#4` ou charge le PJ le plus proche dès que la vitrine vole en éclats. Encaisse énormément grâce à sa `CAP 8 / MAX 20`.
- **Répliques de combat :**
  - *En chargeant :* « Herc casse. »
  - *Quand on lui tire dessus :* « Ça pique même pas ! Viens là que je te plie ! »

#### 3. Moriss (*Sbire* — `moriss.json`)
- **Profil :** **5 PA** · **CAP 2 / MAX 5** · **Armure 1** (*Armure légère 1*) · **Init `1d2 (RAP 2)`**
- **Attributs & Sens :** `FOR 1, AGI 2, CON 1, RAP 2, INT 2, CHA 1, INS 2, MAG 0` · `Vis 4 / Ouïe 4`
- **Compétences :** `Observation 1`, `Tir 1`, `Subterfuge 1`
- **Arme :** *Pistolet Léger / Revolver* (`3` dégâts).
- **Priorité absolue au Tour 1 :** Courir au **boîtier d'alarme (`Zone #5`)** pour le déclencher (`2 cases` + `2 PA` d'interaction). Très fragile (`CAP 2 / MAX 5`) : un seul tir précis le met hors de combat ou le fait détaler par la sortie de secours Est.
- **Répliques de combat :**
  - *En fonçant sur le boîtier :* « Alarme enclenchée ! Les flics arrivent, vous êtes cuits ! »
  - *S'il est blessé / bloqué :* « Hé, je suis juste le comptable ! Tirez pas ! »

#### 4. Hommes de main (`G1` en ruelle, `G2` en rue — *Sbire* `goon_morissherc.json`)
- **Profil :** **4 PA** · **CAP 4 / MAX 10** · **Armure 1** (*Armure légère 1*) · **Init `1d2 (AGI 2)`**
- **Attributs & Sens :** `FOR 2, AGI 2, CON 2, RAP 1, INT 1, CHA 1, INS 2, MAG 0` · `Vis 3 / Ouïe 3`
- **Compétences :** `Mains Nues 1`, `Maniement 1`, `Intimidation 1`
- **Armes :** *Gourdin / Matraque* + *Pistolet Léger / Revolver*.
- **Tactique :** Harcèlent les flancs depuis les caisses (`#1`) ou la benne (`#2`). Fuient si Dan se rend ou si l'alarme sonne et qu'ils sont blessés.
- **Répliques de combat :**
  - « Planquez-vous derrière le glisseur ! Ils sont armés ! »
  - « Hé Dan, t'avais dit que c'était une garde calme ce soir ! »

---

### Compte à Rebours d'Alarme (`Zone #5` — `T+1` à `T+4`)

Si **Moriss** (ou Dan) déclenche le boîtier d'alarme silencieuse (`2 PA`), le chronomètre tourne :
- **Tour 1 :** Le voyant du boîtier passe au rouge vif. **Aucun bruit dans la rue** (alarme silencieuse).
- **Tour 2 (Radio Babushka) :** Babushka grésille dans les oreillettes des PJ :  
  > *« Ici Babushka. Je viens de capter un ping d'alarme silencieuse envoyé depuis Morissherc sur la fréquence de la milice locale. Une patrouille décroche du secteur nord. Vous avez moins de trente secondes avant qu'ils soient sur vous — coupez ce boîtier ou bougez-vous ! »*
- **Tour 3 :** Sirènes lointaines perceptibles au bout de l'avenue (`Ouïe Facile 4`). Les PJ encore en `Zone #5` peuvent désactiver/brouiller l'envoi de position au terminal (`Ingénierie / Subterfuge Standard 6`) pour gagner un sursis ou couper la transmission si le boîtier n'a pas fini le relais, ou préparer l'ouverture du coffre.
- **Fin du Tour 4 :** **2 Gardes de la milice frontalière** *(utiliser le profil `goon_morissherc.json` armé)* débouchent en **Zone #1** près du glisseur, gyrophares portatifs allumés :  
  > *« Milice du port ! Lâchez vos armes et sortez mains sur la tête ! »*  
  L'extraction vers ***Le Vesper*** devient alors une course sous pression (mot-clé radio **`« CHAUD »`**).

---

### Reddition Non-Létale de Dan Morissherc (Condition de Fin Rapide)

Dès que **Herc** subit une blessure grave (`À Terre` / `Inconscient`), **OU** si Dan perd `>= 5` dégâts en un seul tour sans couvert et se retrouve isolé :
**Dan lâche son pistolet lourd**, lève les deux mains bien au-dessus du comptoir et crie grâce :

> **Dan Morissherc :** *(voix tremblante, essoufflée)*  
> « OK ! OK, stop ! Tirez plus ! Vous avez gagné ! Herc… eh merde, Herc, bouge pas, reste couché ! Prenez la pièce, prenez-la ! Le code du coffre dans l'arrière-boutique c'est **`4-7-9-Bêta`**, badge sur ma ceinture si ça coince ! »

*(Si un PJ l'intimide ou le questionne sur le reste du coffre ou sur son acheteur — `Intimidation / Communication Facile 4` :)*

> **Dan Morissherc :**  
> « J'en sais rien de plus ! Juste un intermédiaire en manteau gris qui paie en lingots propres et qui devait passer demain matin à l'aube ! Laissez-moi juste ma peau et mon magasin debout, je ne dirai rien à la milice sur vos têtes — j'ai pas envie de justifier d'où venait cette pièce impériale non plus ! »

---

### Contenu du Coffre (`Zone #4`) & Butin de l'Échoppe

Pour ouvrir le **Coffre arrière** (`Zone #4`) : entrer le code donné par Dan (`4-7-9-Bêta`), passer son badge, ou forcer la serrure (`Ingénierie / Subterfuge Difficile 8`).

| Objet | Emplacement | Détail & Valeur |
| :--- | :--- | :--- |
| **Régulateur de flux nytharite** | Coffre (`#4`) | **Objectif principal.** Dans sa mallette antichoc (`6 kg`). Numéro de série de Ferron limé. |
| **Cassette de jetons non marqués** | Coffre (`#4`) | **`300 cr`** (table 3 PJ) ou **`400 cr`** (table 4 PJ) en coupures anonymes. |
| **Tablette / Carnet de receleur** | Coffre (`#4`) ou Comptoir (`#3`) | Liste des pièces militaires écoulées dans le secteur et note de rendez-vous pour l'acheteur du matin *(donne un bonus d'estime auprès de Sara)*. |
| **Matériel d'échoppe** | Vitrines (`#3`) / Stock (`#5`) | `1 × Pistolet Léger / Revolver`, `1 × Trousse de premiers soins` (`5 usages`) et `1 × Cellule nytharite standard` récupérables si les PJ prennent 1 tour à fouiller. |

### Exfiltration vers *Le Vesper*
- **Si code `« ÉCLIPSE »` (pas de milice en vue) :** Les PJ referment la porte, s'enfoncent dans la ruelle ouest et rejoignent la zone d'ombre à deux pâtés de maisons. **Babushka** abaisse la rampe dans un silence total.
- **Si code `« CHAUD »` (alarme sonnée / milice en `Zone #1`) :** Les PJ doivent filer par la **ruelle ouest (`#2`)** ou la **sortie de secours est (`#5`)** avec un jet de groupe (`Acrobatie / Discrétion / Athlétisme Standard 6` pour semer les premiers tirs de sommation sans perdre la mallette). Au bout de l'allée, *Le Vesper* surgit sans feux de position et pivote sa rampe au ras du bitume :  
  > **Babushka :** *(par l'intercom extérieur)* « Bougez vos bottes ! Vingt secondes avant le blocage du périmètre ! »

---

## 6. Épilogue — Retour à Bord, Débriefing & Hameçon Mission 2 (20 min)

### Scène 4.1 — Installation au Pont 3 (`#1–#2`) & Rendez-vous Privé de Max
De retour dans le ventre du *Nadir*, **Max** réceptionne la mallette antichoc dès l'échelle du Pont 3, l'ouvre avec des gestes presque tendres et branche le régulateur dans le rack auxiliaire. Les consoles vertes s'allument une à une dans la salle des machines, mais un bip régulier persiste sur l'écran du **convertisseur Warp (`#2`)**.

> **Max :** *(essuyant son front du revers du gant)*  
> « Oh, ça c'est beau… Regardez-moi cette courbe de charge ! Les auxiliaires respirent enfin à plein poumon. Par contre… *(il tapote du doigt la ligne rouge tout en bas du journal diagnostic)* …regardez le bloc Warp : l'oscillation de phase est toujours là. Le régulateur tient la baraque autour, mais le cœur du saut reste instable. »

> **Si un PJ a réussi l'épreuve supervisée de l'Acte I :**  
> Max lui fait un discret signe de tête pour qu'il reste deux minutes après le départ des autres. C'est le moment de jouer le **défi privé (`Ingénierie Difficile 8`, Livre II §7 ou §10)** pour recalibrer les bobines du convertisseur Warp :
> - **Succès (`Difficile 8`) :** Un claquement sec résonne dans le carter, suivi d'un ronronnement beaucoup plus doux. Max souffle un grand coup et sourit : *« Par tous les boulons de Vardis… tu viens peut-être de nous sauver la mise pour le prochain saut d'urgence. Motus devant les autres, mais je m'en souviendrai. »* *(Protège le Nadir contre le pire crash possible lors de la Mission 2).*
> - **Échec :** L'oscillation revient au bout de dix secondes. Max coupe l'outil avant d'abîmer la bobine : *« Trop risqué sans pièce de rechange complète. Merci d'avoir essayé, gamin — on fera avec ce qu'on a. »* *(Ne change rien au scénario ; la bascule de Mission 2 reste pleine).*

---

### Scène 4.2 — Débriefing, Paie & Confidences (`Pont 2 #1`)

En salle de conférence, **le Capitaine** et **Sara** attendent le rapport. Adapter la scène selon la manière dont les PJ ont géré le contrat :

- **Issue 1 — Coup Propre / Fantôme (pièce intacte, zéro alarme de milice) :**
  > **Sara :** *(un vrai sourire, posant les piles de crédits sur la table)* « Propre, rapide, et pas une sirène sur les ondes. **1 200 crédits chacun**, comme promis. Gardez ce que vous avez pris dans son coffre. »  
  > **Le Capitaine :** *(hochement de tête rare)* « Vous savez suivre des ordres sans paniquer. Bien. Demain, on passe aux choses sérieuses. »

- **Issue 2 — Coup Réussi mais Bruyant (pièce intacte, alarme déclenchée / fusillade) :**
  > **Sara :** *(sourit à moitié en comptant les crédits)* « Le régulateur est intact et Babushka vous a sortis avant le bouclage. C'est l'essentiel. Vous touchez votre paie (**600 cr**, ou **850–1 000 cr** si négocié), mais la prochaine fois, verrouillez ce fichu boîtier d'alarme plus vite. »  
  > **Le Capitaine :** « Le résultat est là. La discrétion, elle, reste à travailler. »

- **Issue 3 — Coup Chaotique (bavure civile en rue ou pièce endommagée nécessitant une réparation d'urgence par Max) :**
  > **Le Capitaine :** *(regard glacial sous son capuchon)* « Je vous ai demandé un travail de précision, pas une émeute de quartier bas. Max a dû passer trois heures à recoller ce que vous avez secoué. Vous touchez **400 crédits** *(ou `600` si la pièce était seulement éraflée)* pour couvrir vos munitions — et considérez ça comme votre dernier avertissement. »

*(Si les PJ remettent le **carnet/tablette de receleur** de Dan à Sara, elle les crédite d'un `+1` relationnel supplémentaire et note que la disparition d'une pièce impériale de Ferron confirme que l'Empire resserre ses patrouilles dans les marges).*

- **Attribution XP (`SysRP v0.9.0 §5`) :** Attribuer **`2 à 4 XP`** par PJ (`1–2 XP liés` sur les compétences sollicitées durant la mission + `1–2 XP libres` en récompense de jeu/roleplay).

---

### Scène 4.3 — L'Hameçon vers la Mission 2 (*Avis de Recherche & Cargo Haman*)

> **À lire aux joueurs (lendemain matin) :**  
> Au petit matin, alors que vous prenez votre premier café synthétique au mess (`Pont 2 #5`), les écrans de veille s'allument sur le canal subspatial civil du port. Un avis de prime prioritaire émis par la garnison impériale de **Ferron** défile en boucle : on y recherche activement un **croiseur furtif sans transpondeur (ex-*INS Tacitus*)** signalé dans les marges d'Aurion.  
> Presque au même instant, les haut-parleurs crépitent : *« Recrues en salle de conférence. Tout de suite. »*

À votre arrivée en `Pont 2 #1`, **Sara** affiche déjà le plan d'un grand vaisseau de transport blindé sur la table holographique.

> **Le Capitaine :**  
> « Ferron vient de diffuser notre signalement dans tout le secteur. On n'a plus le temps de jouer aux petits voleurs à terre : on plie bagage avant que les destroyers arrivent. Mais pas les mains vides. »  
> **Sara :**  
> « Avant de sauter hors du secteur, on se paie un dernier gros morceau pour remplir les soutes et la caisse de bord : le **Cargo Haman**. Préparez vos armures et vos scaphandres — ce soir, vous passez à l'abordage spatial. » *(➔ [`02_mission_2_cargo_haman.md`](02_mission_2_cargo_haman.md))*

---

## 7. Grille d'Observation Playtest (30 min post-séance)

- **Clarté des ordres & choix d'approche :** Les ordres initiaux du Capitaine/Sara ont-ils suffi à lancer les joueurs sans hésitation entre les voies **A (Bluff)**, **B (Infiltration)**, **C (Assaut)** et **D (Initiatives)** ?
- **Lisibilité des PA (tours de 10 s) :** Les joueurs calculaient-ils instinctivement le coût déplacement (`1 PA/case`) + attaque + mise à couvert / réaction ?
- **Létalité & Armure :** `CAP 4 / MAX 10` (Dan / Goons) vs `CAP 8 / MAX 20` (Herc) ont-ils offert la sensation voulue entre sbires rapides à tomber et colosse tenace ?
- **Défis Hors-Combat (Livre II §7) :** Les seuils `4 / 6 / 8` à l'approche (`Zone #2`, alarme `#5`, coffre `#4`, test Warp chez Max) étaient-ils bien calibrés pour des PJ création v0.9.0 ?
