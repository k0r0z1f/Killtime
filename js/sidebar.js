/* ==========================================================================
   BARRE LATÉRALE UNIFIÉE DU CODEX (js/sidebar.js)
   Générée automatiquement par tools/build_nav.py — ne pas éditer à la main.
   ========================================================================== */
(function () {
    'use strict';

    var NAV_SECTIONS = [
  {
    "type": "group",
    "tag": "◆",
    "title": "Pilotage",
    "mode": "links",
    "items": [
      {
        "href": "roadmap.html",
        "label": "Roadmap Projet (Kanban)"
      },
      {
        "href": "financement.html",
        "label": "Financement Kickstarter"
      },
      {
        "href": "kanban_rp.html",
        "label": "Revue Système RP (Kanban)"
      },
      {
        "href": "kanban_narratif.html",
        "label": "Projet Narratif (Kanban)"
      },
      {
        "href": "tables.html",
        "label": "Tables de groupe (Chat + MPs)"
      },
      {
        "href": "tactics_index.html",
        "label": "Killtime Tactics (Base)"
      },
      {
        "href": "tactics_evolution.html",
        "label": "Évolution Tactique (Fleur Git)"
      },
      {
        "href": "project_evolution.html",
        "label": "Évolution Projet (6 Sphères)"
      },
      {
        "href": "doc_viewer.html?doc=whats-new",
        "label": "What's New (Système RP)"
      },
      {
        "href": "doc_viewer.html?doc=whats-new-campagne",
        "label": "What's New (Campagne Nadir)"
      },
      {
        "href": "doc_viewer.html?doc=baseline",
        "label": "Mécaniques de Base (6f497f7)"
      },
      {
        "href": "doc_viewer.html?doc=readme",
        "label": "README Projet"
      }
    ]
  },
  {
    "type": "group",
    "tag": "00",
    "title": "Prologue & Vision",
    "page": "index.html",
    "firstBare": false,
    "markFirstActiveOnPage": true,
    "items": [
      {
        "hash": "preface",
        "label": "Préface : Le Souffle & Le Temps"
      }
    ]
  },
  {
    "type": "label",
    "title": "Manuel du Joueur",
    "cls": "joueur",
    "count": "L.I - L.IX"
  },
  {
    "type": "group",
    "tag": "L.I",
    "title": "Bases & Création PJ",
    "page": "livre_1.html",
    "firstBare": true,
    "items": [
      {
        "hash": "chap-1",
        "label": "1. Principes & Lexique"
      },
      {
        "hash": "chap-2",
        "label": "2. Cosmologie & Espèces"
      },
      {
        "hash": "chap-3",
        "label": "3. Création pas-à-pas"
      },
      {
        "hash": "chap-4",
        "label": "4. Points d'Action & Dégâts"
      },
      {
        "hash": "chap-5",
        "label": "5. Progression & XP"
      },
      {
        "hash": "chap-fiche",
        "label": "Fiche de PJ Prototype"
      }
    ]
  },
  {
    "type": "group",
    "tag": "L.II",
    "title": "Paliers de Dés & Épreuves",
    "page": "livre_2.html",
    "firstBare": true,
    "items": [
      {
        "hash": "chap-6",
        "label": "6. L'Échelle des Dés (d2-d12+)"
      },
      {
        "hash": "chap-7",
        "label": "7. Difficultés & Seuils (0-34)"
      },
      {
        "hash": "chap-8",
        "label": "8. Environnements & Terrains"
      },
      {
        "hash": "chap-9",
        "label": "9. Tables des Critiques (d2-d24)"
      },
      {
        "hash": "chap-10",
        "label": "10. Défis Hors-Combat"
      }
    ]
  },
  {
    "type": "group",
    "tag": "L.III",
    "title": "Arbres de Compétences",
    "page": "livre_3.html",
    "firstBare": true,
    "items": [
      {
        "hash": "chap-11",
        "label": "11. Architecture & Typologie"
      },
      {
        "hash": "chap-12",
        "label": "12. Arbres Physiques (FOR, AGI, CON)"
      },
      {
        "hash": "chap-13",
        "label": "13. Arbres Mentaux & Sociaux"
      },
      {
        "hash": "chap-14",
        "label": "14. Compendium Spécialisations"
      },
      {
        "hash": "chap-15",
        "label": "15. Fabrique de Techniques"
      }
    ]
  },
  {
    "type": "group",
    "tag": "L.IV",
    "title": "5e Force & Magie",
    "page": "livre_4.html",
    "firstBare": true,
    "items": [
      {
        "hash": "chap-16",
        "label": "16. Physique de la 5e Force"
      },
      {
        "hash": "chap-17",
        "label": "17. Moteurs Magiques & Nytharite"
      },
      {
        "hash": "chap-18",
        "label": "18. Voies Arcaniques & Portée"
      },
      {
        "hash": "chap-19",
        "label": "19. Atelier de Création (XP=PA)"
      }
    ]
  },
  {
    "type": "group",
    "tag": "L.V",
    "title": "Combat Tactique",
    "page": "livre_5.html",
    "firstBare": true,
    "items": [
      {
        "hash": "chap-20",
        "label": "20. Le Tour de 10s & Économie des PA"
      },
      {
        "hash": "chap-21",
        "label": "21. Déplacements & Poursuites"
      },
      {
        "hash": "chap-22",
        "label": "22. Localisation & Véhicules"
      }
    ]
  },
  {
    "type": "group",
    "tag": "L.VI",
    "title": "Santé, États & Blessures",
    "page": "livre_6.html",
    "firstBare": true,
    "items": [
      {
        "hash": "chap-23",
        "label": "23. Seuils, Encaissement & Séquelles"
      },
      {
        "hash": "chap-24",
        "label": "24. Compendium des 19 États & Effets"
      },
      {
        "hash": "chap-25",
        "label": "25. Premiers Soins, Mort & Maladies"
      }
    ]
  },
  {
    "type": "group",
    "tag": "L.VII",
    "title": "Historiques & Passés",
    "page": "livre_7.html",
    "firstBare": true,
    "items": [
      {
        "hash": "chap-26",
        "label": "26. Principes & Procédure"
      },
      {
        "hash": "chap-27",
        "label": "27. Enfances E0–E5 (d6)"
      },
      {
        "hash": "chap-28",
        "label": "28. Métiers E0–E5 (d8)"
      },
      {
        "hash": "chap-29",
        "label": "29. Événement & Ancrage"
      }
    ]
  },
  {
    "type": "group",
    "tag": "L.VIII",
    "title": "Arsenal & Arcanotech",
    "page": "livre_8.html",
    "firstBare": true,
    "items": [
      {
        "hash": "chap-30",
        "label": "30. Nomenclature & Armes [E0–E2]"
      },
      {
        "hash": "chap-31",
        "label": "31. Laser, Lourdes, Explosifs & Arcanotech"
      },
      {
        "hash": "chap-32",
        "label": "32. Blindages, Boucliers, Soins & Terrain"
      }
    ]
  },
  {
    "type": "group",
    "tag": "L.IX",
    "title": "Outils Web Interactifs",
    "page": "livre_9.html",
    "firstBare": false,
    "items": [
      {
        "hash": "chap-33",
        "label": "33. Créateur de Fiche PJ"
      },
      {
        "hash": "chap-34",
        "label": "34. Atelier de Sorts (XP=PA)"
      },
      {
        "hash": "chap-35",
        "label": "35. Lanceur Polyédrique & Critiques"
      },
      {
        "hash": "chap-36",
        "label": "36. Résolveur de Challenges"
      },
      {
        "hash": "chap-37",
        "label": "37. Simulateur de Chronotrames"
      },
      {
        "hash": "chap-38",
        "label": "38. Fabrique de Techniques"
      }
    ]
  },
  {
    "type": "label",
    "title": "Guide du MJ",
    "cls": "mj",
    "count": "L.X - L.XII"
  },
  {
    "type": "group",
    "tag": "L.X",
    "title": "Temps & Causalité",
    "page": "livre_10.html",
    "firstBare": true,
    "items": [
      {
        "hash": "chap-39",
        "label": "39. Fleuve du Temps & Causalité"
      },
      {
        "hash": "chap-40",
        "label": "40. Topologie des Chronotrames"
      },
      {
        "hash": "chap-41",
        "label": "41. Clairsentience (8 Échelons)"
      },
      {
        "hash": "chap-42",
        "label": "42. Mécaniques Chronales en Jeu"
      }
    ]
  },
  {
    "type": "group",
    "tag": "L.XI",
    "title": "Atlas des Mondes",
    "page": "livre_11.html",
    "firstBare": true,
    "items": [
      {
        "hash": "chap-43",
        "label": "43. Univers & 36 Élianes"
      },
      {
        "hash": "chap-44",
        "label": "44. Galaxies & Systèmes"
      },
      {
        "hash": "chap-45",
        "label": "45. Planètes & Vaisseaux"
      },
      {
        "hash": "chap-46",
        "label": "46. Atlas des Continents"
      },
      {
        "hash": "chap-47",
        "label": "47. Cités & Points d'Intérêt"
      }
    ]
  },
  {
    "type": "group",
    "tag": "L.XII",
    "title": "Bestiaire & Menaces",
    "page": "livre_12.html",
    "firstBare": true,
    "items": [
      {
        "hash": "chap-48",
        "label": "48. Typologie & Calibrage"
      },
      {
        "hash": "chap-49",
        "label": "49. Humanoïdes & Factions"
      },
      {
        "hash": "chap-50",
        "label": "50. Faune & Monstres d'Hybris"
      },
      {
        "hash": "chap-51",
        "label": "51. Entités & Disciples"
      },
      {
        "hash": "chap-52",
        "label": "52. Automates & Cybernétique"
      },
      {
        "hash": "chap-53",
        "label": "53. Générateur de Pathologies"
      }
    ]
  },
  {
    "type": "label",
    "title": "Appendices",
    "cls": "appendice",
    "count": "A.I - A.IV"
  },
  {
    "type": "group",
    "tag": "A.I",
    "title": "Compendium des Actions",
    "page": "appendice_actions.html",
    "firstBare": true,
    "items": [
      {
        "hash": "compendium-actions",
        "label": "Toutes les Actions (Filtres)"
      },
      {
        "hash": "cat-offensif",
        "label": "A.1 Actions Offensives"
      },
      {
        "hash": "cat-defensif",
        "label": "A.2 Défenses & Réactions"
      },
      {
        "hash": "cat-mouvement",
        "label": "A.3 Mouvement & Furtivité"
      },
      {
        "hash": "cat-micro",
        "label": "A.4 Micro-Actions & Effort"
      },
      {
        "hash": "cat-soins",
        "label": "A.5 Soins, Survie & États"
      },
      {
        "hash": "cat-arcanes",
        "label": "A.6 5e Force & Chrono"
      },
      {
        "hash": "cat-collectif",
        "label": "A.7 Collectif & Hors-Combat"
      }
    ]
  },
  {
    "type": "group",
    "tag": "A.II",
    "title": "Glossaire des Mécaniques",
    "page": "appendice_glossaire.html",
    "firstBare": true,
    "items": [
      {
        "hash": "glossaire-mecaniques",
        "label": "Tous les Termes (A–Z)"
      },
      {
        "hash": "dom-fondations",
        "label": "B.1 Fondations & XP"
      },
      {
        "hash": "dom-epreuves",
        "label": "B.2 Dés, Épreuves & Terrain"
      },
      {
        "hash": "dom-competences",
        "label": "B.3 Compétences & Fabrique"
      },
      {
        "hash": "dom-magie",
        "label": "B.4 5e Force & Magie"
      },
      {
        "hash": "dom-combat",
        "label": "B.5 Combat & Véhicules"
      },
      {
        "hash": "dom-sante",
        "label": "B.6 Santé & Pathologies"
      },
      {
        "hash": "dom-etats",
        "label": "B.7 États & Statuts"
      },
      {
        "hash": "dom-equipement",
        "label": "B.8 Historiques & Arsenal"
      },
      {
        "hash": "dom-causalite",
        "label": "B.9 Causalité, Outils & MJ"
      }
    ]
  },
  {
    "type": "group",
    "tag": "A.III",
    "title": "Compendium des Objets",
    "page": "appendice_objets.html",
    "firstBare": true,
    "items": [
      {
        "hash": "compendium-objets",
        "label": "Tous les Objets (Filtres)"
      },
      {
        "hash": "cat-melee-lames",
        "label": "C.1 Mêlée : Lames & Fines"
      },
      {
        "hash": "cat-melee-choc",
        "label": "C.2 Mêlée : Choc & Haches"
      },
      {
        "hash": "cat-trait-jet",
        "label": "C.3 Trait & Armes de Jet"
      },
      {
        "hash": "cat-balistique",
        "label": "C.4 Balistique à Poudre"
      },
      {
        "hash": "cat-laser-energie",
        "label": "C.5 Armes Laser & Plasma"
      },
      {
        "hash": "cat-armes-lourdes",
        "label": "C.6 Lourdes & Explosifs"
      },
      {
        "hash": "cat-munitions-arcanotech",
        "label": "C.7 Munitions & Arcanotech"
      },
      {
        "hash": "cat-armures-boucliers",
        "label": "C.8 Armures, Boucliers & Champs"
      },
      {
        "hash": "cat-pharmacie-medical",
        "label": "C.9 Pharmacopée & Médical"
      },
      {
        "hash": "cat-terrain-survie",
        "label": "C.10 Outillage & Terrain"
      }
    ]
  },
  {
    "type": "group",
    "tag": "A.IV",
    "title": "Compendium des PNJ",
    "page": "appendice_npcs.html",
    "firstBare": true,
    "items": [
      {
        "hash": "compendium-npcs",
        "label": "Tous les PNJ (Filtres)"
      },
      {
        "hash": "cat-humanoides",
        "label": "D.1 Humanoïdes & Factions"
      },
      {
        "hash": "cat-equipage-allies",
        "label": "D.2 Équipage & Alliés"
      },
      {
        "hash": "cat-pretires",
        "label": "D.3 Pré-tirés & Recrues PJ"
      },
      {
        "hash": "cat-faune-creatures",
        "label": "D.4 Faune & Créatures"
      },
      {
        "hash": "cat-cosmiques",
        "label": "D.5 Entités & Disciples"
      },
      {
        "hash": "cat-automates",
        "label": "D.6 Automates & Cybernétique"
      }
    ]
  },
  {
    "type": "label",
    "title": "Campagnes",
    "cls": "campagne",
    "count": "C.I"
  },
  {
    "type": "group",
    "tag": "C.I",
    "title": "Chroniques du Nadir",
    "page": "campagne_nadir.html",
    "firstBare": true,
    "items": [
      {
        "hash": "camp-prologue",
        "label": "I. Cadre & Arc de Campagne"
      },
      {
        "hash": "camp-vaisseau",
        "label": "II. Le Vaisseau : Le Nadir"
      },
      {
        "hash": "camp-equipage",
        "label": "III. Équipage PNJ à Bord"
      },
      {
        "hash": "camp-pretires",
        "label": "IV. Pré-tirés PJ (5 Recrues)"
      },
      {
        "hash": "camp-acte-0",
        "label": "V. Acte 0 : Recrutés"
      },
      {
        "hash": "camp-mission-1",
        "label": "VI. Mission 1 : Dan Morissherc"
      },
      {
        "hash": "camp-suite",
        "label": "VII. Mission 2 : Cargo Haman"
      },
      {
        "hash": "camp-missions-avaleur",
        "label": "VIII. Acte II : L'Avaleur & Missions"
      },
      {
        "hash": "camp-acte-3",
        "label": "IX. Acte III : Janus & Serralis"
      },
      {
        "hash": "camp-but-ultime",
        "label": "X. Acte IV : But Ultime"
      }
    ]
  }
];

    var CHEVRON_SVG = '<svg class="nav-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6" /></svg>';
    var SEARCH_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>';
    var SITE_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 14 14" /></svg>';

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function currentPage() {
        var raw = (window.location && window.location.pathname) ? window.location.pathname.split('/').pop() : '';
        if (!raw) return 'index.html';
        if (raw.indexOf('.') === -1) return raw + '.html';
        return raw;
    }

    function renderSidebar() {
        var sidebar = document.getElementById('sidebar');
        if (!sidebar) return;

        var page = currentPage();
        var fullWithSearch = page + ((window.location && window.location.search) ? window.location.search : '');

        var navHtml =
            '<div class="external-site-group">' +
                '<a href="Killtime/index.html" class="nav-external-link" title="Aller vers l\'Univers Killtime">' +
                    '<span class="nav-external-label">' + SITE_SVG + '<span>Site Killtime</span></span>' +
                    '<span class="nav-item-badge badge-live">Univers ↗</span>' +
                '</a>' +
            '</div>';

        for (var i = 0; i < NAV_SECTIONS.length; i++) {
            var sec = NAV_SECTIONS[i];
            if (sec.type === 'label') {
                navHtml +=
                    '<div class="nav-section-label ' + esc(sec.cls) + '">' +
                        '<span class="nav-section-title">' + esc(sec.title) + '</span>' +
                        '<span class="nav-section-count">' + esc(sec.count) + '</span>' +
                    '</div>';
                continue;
            }

            var isGroupActive = false;
            var itemsHtml = '';
            var isOwnPage = sec.page && (sec.page === page);

            if (sec.mode === 'links') {
                for (var j = 0; j < sec.items.length; j++) {
                    var it = sec.items[j];
                    var itemActive = (it.href === fullWithSearch) || (it.href === page && !window.location.search);
                    if (itemActive) isGroupActive = true;
                    itemsHtml += '<li><a href="' + esc(it.href) + '" class="nav-item-link' +
                        (itemActive ? ' active' : '') + '"><span>' + esc(it.label) + '</span></a></li>';
                }
            } else {
                if (isOwnPage) isGroupActive = true;
                for (var k = 0; k < sec.items.length; k++) {
                    var ch = sec.items[k];
                    var href;
                    if (isOwnPage) {
                        href = '#' + ch.hash;
                    } else if (k === 0 && sec.firstBare) {
                        href = sec.page;
                    } else {
                        href = sec.page + '#' + ch.hash;
                    }
                    var linkActive = isOwnPage && sec.markFirstActiveOnPage && k === 0;
                    itemsHtml += '<li><a href="' + esc(href) + '" class="nav-item-link' +
                        (linkActive ? ' active' : '') + '"><span>' + esc(ch.label) + '</span></a></li>';
                }
            }

            navHtml +=
                '<div class="nav-group">' +
                    '<button class="nav-group-header' + (isGroupActive ? ' active' : '') + '">' +
                        '<div class="group-meta">' +
                            '<span class="group-tag">' + esc(sec.tag) + '</span>' +
                            '<span>' + esc(sec.title) + '</span>' +
                        '</div>' +
                        CHEVRON_SVG +
                    '</button>' +
                    '<ul class="nav-items-list">' + itemsHtml + '</ul>' +
                '</div>';
        }

        sidebar.innerHTML =
            '<div class="sidebar-header">' +
                '<div class="sidebar-title">' +
                    '<span>Table des Matières</span>' +
                    '<span>12 Livres</span>' +
                '</div>' +
                '<div class="sidebar-search-box">' +
                    SEARCH_SVG +
                    '<input type="text" id="filterInput" placeholder="Filtrer une règle ou un livre..." autocomplete="off">' +
                '</div>' +
            '</div>' +
            '<nav class="sidebar-nav" id="sidebarNav">' + navHtml + '</nav>';
    }

    if (document.getElementById('sidebar')) {
        renderSidebar();
    } else if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', renderSidebar);
    }
})();
