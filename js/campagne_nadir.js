/* ==========================================================================
   CHRONIQUES DU NADIR — NAVIGATION PAR VUES MJ & BOÎTE À OUTILS MANIFEST
   js/campagne_nadir.js
   --------------------------------------------------------------------------
   - Découpe #lxContenu en bloc d'intro (.camp-hero-block) + sections par <h2>
   - Ajoute la barre de vues rapides (7 onglets dont « Tout afficher »)
   - Synchronise URL (?vue=...), ancres internes (#camp-...) et inspecteur droit
   - Génère la Boîte à outils MJ (#camp-outils) depuis chroniques_nadir/manifest.json
   ========================================================================== */
(function () {
    'use strict';

    var VIEWS = [
        {
            id: 'overview',
            label: "Vue d'ensemble",
            meta: 'Section I · Cadre, secteur & arc',
            sections: ['camp-prologue']
        },
        {
            id: 'ship',
            label: 'Vaisseau & Équipage',
            meta: 'Sections II–IV · Le Nadir, Le Vesper, 6 PNJ & 5 Pré-tirés',
            sections: ['camp-vaisseau', 'camp-equipage', 'camp-pretires']
        },
        {
            id: 'acte-0-1',
            label: 'Actes 0 & I',
            meta: 'Sections V–VII · Recrutés, M1 Morissherc & M2 Cargo Haman',
            sections: ['camp-acte-0', 'camp-mission-1', 'camp-suite']
        },
        {
            id: 'acte-2',
            label: 'Acte II : Avaleur',
            meta: "Section VIII · 7 zones, 5 gangs, M3–M9, S1–S10 & 3 voies d'évasion",
            sections: ['camp-missions-avaleur']
        },
        {
            id: 'acte-3-4',
            label: 'Actes III & IV',
            meta: 'Sections IX–X · Janus, Serralis & But Ultime',
            sections: ['camp-acte-3', 'camp-but-ultime']
        },
        {
            id: 'outils',
            label: '⚙ Boîte à outils MJ',
            meta: 'Index manifeste · Missions, 9 Plans SVG & 19 Fiches JSON',
            sections: ['camp-outils']
        },
        {
            id: 'all',
            label: 'Tout afficher',
            meta: 'Lecture continue · Sections I–X + Boîte à outils MJ',
            sections: null
        }
    ];

    var VIEW_MAP = {};
    VIEWS.forEach(function (v) {
        VIEW_MAP[v.id] = v;
    });

    function escapeHtml(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function statBadge(statut) {
        var map = {
            pret: { cls: 'is-pret', label: 'Prêt' },
            squelette: { cls: 'is-squelette', label: 'Squelette' },
            brouillon: { cls: 'is-brouillon', label: 'Brouillon' }
        };
        var info = map[statut] || { cls: 'is-brouillon', label: statut || 'En cours' };
        return '<span class="camp-status-badge ' + info.cls + '">' + escapeHtml(info.label) + '</span>';
    }

    function typeLabel(t) {
        var map = {
            prologue: 'Prologue',
            main: 'Main Quest',
            side: 'Side Quest',
            dossier: 'Dossier Acte'
        };
        return map[t] || t || 'Scénario';
    }

    function groupLabel(g) {
        var map = {
            equipage: 'Équipage PNJ',
            pretires: 'Pré-tiré PJ',
            m1_morissherc: 'Adversaire M1',
            m2_cargo_haman: 'Adversaire M2'
        };
        return map[g] || g || '';
    }

    function planCatLabel(c) {
        var map = {
            vaisseaux: 'Vaisseaux',
            secteur: 'Secteur & Lore',
            missions: 'Battlemaps'
        };
        return map[c] || c || '';
    }

    function wrapSections(contenu) {
        if (!contenu || contenu.getAttribute('data-camp-wrapped') === '1') return [];
        var children = Array.prototype.slice.call(contenu.childNodes);
        var heroFrag = document.createDocumentFragment();
        var sections = [];
        var currentSection = null;
        var seenFirstH2 = false;

        children.forEach(function (node) {
            if (node.nodeType === 1 && node.tagName === 'H2' && node.id) {
                seenFirstH2 = true;
                currentSection = document.createElement('section');
                currentSection.className = 'camp-section-block';
                currentSection.setAttribute('data-camp-section', node.id);
                currentSection.appendChild(node);
                sections.push(currentSection);
            } else if (!seenFirstH2) {
                heroFrag.appendChild(node);
            } else if (currentSection) {
                currentSection.appendChild(node);
            }
        });

        contenu.innerHTML = '';
        var heroWrap = document.createElement('div');
        heroWrap.className = 'camp-hero-block';
        heroWrap.appendChild(heroFrag);
        contenu.appendChild(heroWrap);

        var toolbarSlot = document.createElement('div');
        toolbarSlot.id = 'campViewToolbarSlot';
        contenu.appendChild(toolbarSlot);

        sections.forEach(function (sec) {
            contenu.appendChild(sec);
        });
        contenu.setAttribute('data-camp-wrapped', '1');
        return sections;
    }

    function findViewForElement(el) {
        if (!el) return null;
        if (el.id === 'camp-outils' || (el.closest && el.closest('#camp-outils'))) {
            return 'outils';
        }
        var sec = el.closest ? el.closest('.camp-section-block[data-camp-section]') : null;
        if (!sec) return null;
        var sid = sec.getAttribute('data-camp-section');
        for (var i = 0; i < VIEWS.length; i++) {
            var v = VIEWS[i];
            if (v.sections && v.sections.indexOf(sid) !== -1) {
                return v.id;
            }
        }
        return null;
    }

    function renderToolbar(slot, currentViewId, onSelect) {
        if (!slot) return;
        var btns = VIEWS.map(function (v) {
            var active = v.id === currentViewId ? ' active' : '';
            return '<button type="button" class="actions-seg-btn' + active + '" data-camp-view="' +
                escapeHtml(v.id) + '">' + escapeHtml(v.label) + '</button>';
        }).join('');
        var activeView = VIEW_MAP[currentViewId] || VIEWS[0];
        slot.innerHTML =
            '<nav class="doc-viewer-toolbar camp-view-toolbar" aria-label="Vues de la campagne">' +
                '<div class="doc-viewer-tabs actions-segmented" role="tablist">' + btns + '</div>' +
                '<div class="camp-view-meta" id="campViewMeta">' + escapeHtml(activeView.meta) + '</div>' +
            '</nav>';

        slot.querySelectorAll('[data-camp-view]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                onSelect(btn.getAttribute('data-camp-view'), { updateUrl: true });
            });
        });
    }

    function renderToolboxError(container, message) {
        container.innerHTML =
            '<h2 id="camp-outils-titre"><span class="section-symbol">⚙</span> Boîte à outils MJ — Index &amp; Ressources</h2>' +
            '<div class="callout warning"><div class="callout-body">' +
            'Impossible de charger <code>chroniques_nadir/manifest.json</code> (' + escapeHtml(message) + ').' +
            '</div></div>';
    }

    function renderToolbox(container, man) {
        var plansById = {};
        (man.plans || []).forEach(function (p) { plansById[p.id] = p; });

        var fichesById = {};
        var allFiches = [];
        Object.keys(man.fiches || {}).forEach(function (grp) {
            (man.fiches[grp] || []).forEach(function (f) {
                fichesById[f.id] = f;
                allFiches.push(f);
            });
        });

        var flatMissions = [];
        (man.actes || []).forEach(function (act) {
            (act.missions || []).forEach(function (m) {
                flatMissions.push({
                    acteId: act.id,
                    acteCode: act.code,
                    acteTitre: act.titre,
                    m: m
                });
            });
        });

        var countPret = flatMissions.filter(function (x) { return x.m.statut === 'pret'; }).length;
        var countDraft = flatMissions.length - countPret;

        var actOpts = '<option value="all">Tous les actes</option>' + (man.actes || []).map(function (a) {
            return '<option value="' + escapeHtml(a.id) + '">' + escapeHtml(a.code + ' — ' + a.titre) + '</option>';
        }).join('');

        var html =
            '<h2 id="camp-outils-titre"><span class="section-symbol">⚙</span> Boîte à outils MJ — Index &amp; Ressources</h2>' +
            '<p class="camp-outils-lead">Index généré en direct depuis <code>chroniques_nadir/manifest.json</code> (version ' +
            escapeHtml(man.version || '') + ' · ' + escapeHtml(man.systeme || '') + ').</p>' +
            '<div class="camp-kpi-grid">' +
                '<div class="camp-kpi-card"><span class="camp-kpi-val">' + (man.actes || []).length + ' Actes</span><span class="camp-kpi-label">Acte 0 à Acte IV</span></div>' +
                '<div class="camp-kpi-card"><span class="camp-kpi-val">' + flatMissions.length + ' Dossiers</span><span class="camp-kpi-label">' + countPret + ' prêts · ' + countDraft + ' squelette/brouillon</span></div>' +
                '<div class="camp-kpi-card"><span class="camp-kpi-val">' + (man.plans || []).length + ' Plans SVG</span><span class="camp-kpi-label">Vaisseaux, secteur &amp; battlemaps</span></div>' +
                '<div class="camp-kpi-card"><span class="camp-kpi-val">' + allFiches.length + ' Fiches JSON</span><span class="camp-kpi-label">6 PNJ · 5 pré-tirés · 8 adversaires</span></div>' +
            '</div>' +

            '<h3>1. Matrice des Missions &amp; Scénarios</h3>' +
            '<div class="camp-toolbox-controls">' +
                '<select id="campFilterActe" class="camp-select" aria-label="Filtrer par acte">' + actOpts + '</select>' +
                '<select id="campFilterStatut" class="camp-select" aria-label="Filtrer par statut">' +
                    '<option value="all">Tous statuts</option>' +
                    '<option value="pret">Prêt à jouer</option>' +
                    '<option value="squelette">Squelette</option>' +
                    '<option value="brouillon">Brouillon</option>' +
                '</select>' +
                '<select id="campFilterType" class="camp-select" aria-label="Filtrer par type">' +
                    '<option value="all">Tous types</option>' +
                    '<option value="prologue">Prologue</option>' +
                    '<option value="main">Main Quest</option>' +
                    '<option value="side">Side Quest</option>' +
                    '<option value="dossier">Dossier Acte</option>' +
                '</select>' +
                '<input type="search" id="campFilterSearch" class="camp-search-input" placeholder="Rechercher mission, PNJ, mot-clé...">' +
                '<span class="camp-count-pill" id="campMissionsCount">' + flatMissions.length + ' / ' + flatMissions.length + '</span>' +
            '</div>' +
            '<div id="campMissionsList" class="camp-missions-grid"></div>' +

            '<h3>2. Galerie des 9 Plans SVG Originaux</h3>' +
            '<div class="camp-toolbox-controls">' +
                '<div class="actions-segmented" id="campPlansCatBtns">' +
                    '<button type="button" class="actions-seg-btn active" data-plan-cat="all">Tous (9)</button>' +
                    '<button type="button" class="actions-seg-btn" data-plan-cat="vaisseaux">Vaisseaux (6)</button>' +
                    '<button type="button" class="actions-seg-btn" data-plan-cat="secteur">Secteur &amp; Lore (2)</button>' +
                    '<button type="button" class="actions-seg-btn" data-plan-cat="missions">Battlemaps (1)</button>' +
                '</div>' +
            '</div>' +
            '<div id="campPlansGrid" class="cards-grid-2"></div>' +

            '<h3>3. Annuaire des 19 Fiches JSON v3</h3>' +
            '<div class="camp-toolbox-controls">' +
                '<div class="actions-segmented" id="campFichesGrpBtns">' +
                    '<button type="button" class="actions-seg-btn active" data-fiche-grp="all">Toutes (19)</button>' +
                    '<button type="button" class="actions-seg-btn" data-fiche-grp="equipage">Équipage PNJ (6)</button>' +
                    '<button type="button" class="actions-seg-btn" data-fiche-grp="pretires">Pré-tirés PJ (5)</button>' +
                    '<button type="button" class="actions-seg-btn" data-fiche-grp="m1_morissherc">Adversaires M1 (4)</button>' +
                    '<button type="button" class="actions-seg-btn" data-fiche-grp="m2_cargo_haman">Adversaires M2 (4)</button>' +
                '</div>' +
            '</div>' +
            '<div id="campFichesGrid" class="cards-grid-3"></div>' +

            '<h3>4. Documents de Référence &amp; Guides</h3>' +
            '<div id="campDocsList" class="cards-grid-2"></div>';

        container.innerHTML = html;

        var missionsListEl = container.querySelector('#campMissionsList');
        var missionsCountEl = container.querySelector('#campMissionsCount');
        var fActe = container.querySelector('#campFilterActe');
        var fStatut = container.querySelector('#campFilterStatut');
        var fType = container.querySelector('#campFilterType');
        var fSearch = container.querySelector('#campFilterSearch');

        function drawMissions() {
            var q = (fSearch.value || '').trim().toLowerCase();
            var aVal = fActe.value;
            var sVal = fStatut.value;
            var tVal = fType.value;

            var filtered = flatMissions.filter(function (row) {
                var m = row.m;
                if (aVal !== 'all' && row.acteId !== aVal) return false;
                if (sVal !== 'all' && m.statut !== sVal) return false;
                if (tVal !== 'all' && m.type !== tVal) return false;
                if (q) {
                    var hay = [row.acteCode, row.acteTitre, m.code, m.titre, m.resume, m.kanban].join(' ').toLowerCase();
                    if (hay.indexOf(q) === -1) return false;
                }
                return true;
            });

            missionsCountEl.textContent = filtered.length + ' / ' + flatMissions.length;
            if (!filtered.length) {
                missionsListEl.innerHTML = '<div class="callout"><div class="callout-body">Aucune mission ne correspond à ces filtres.</div></div>';
                return;
            }

            missionsListEl.innerHTML = filtered.map(function (row) {
                var m = row.m;
                var planLinks = (m.plans || []).map(function (pid) {
                    var p = plansById[pid];
                    return p ? '<a href="' + escapeHtml(p.fichier) + '" target="_blank" class="tag-pill cyan" style="text-decoration:none;">🗺 ' + escapeHtml(p.id) + '</a>' : '';
                }).join(' ');
                var ficheCount = (m.fiches || []).length;
                var ficheChip = ficheCount ? '<span class="tag-pill">' + ficheCount + ' fiche' + (ficheCount > 1 ? 's' : '') + ' liée' + (ficheCount > 1 ? 's' : '') + '</span>' : '';
                return '<div class="spec-card camp-mission-card">' +
                    '<div class="spec-card-top">' +
                        '<div>' +
                            '<div class="spec-card-title">' + escapeHtml(m.code + ' — ' + m.titre) + '</div>' +
                            '<div class="spec-card-world">' + escapeHtml(row.acteCode + ' · ' + typeLabel(m.type) + ' · ' + (m.kanban || '')) + '</div>' +
                        '</div>' +
                        statBadge(m.statut) +
                    '</div>' +
                    '<p class="camp-mission-resume">' + escapeHtml(m.resume || '') + '</p>' +
                    '<div class="camp-mission-meta">' +
                        '<span>⏱ ' + escapeHtml(m.duree || '—') + ' (' + escapeHtml(m.seances || '—') + ')</span>' +
                        '<span>⭐ ' + escapeHtml(m.xp || '—') + '</span>' +
                        '<span>🎯 ' + escapeHtml(m.difficulte || '—') + '</span>' +
                    '</div>' +
                    '<div class="camp-mission-links">' +
                        '<a href="doc_viewer.html?doc=nadir:' + escapeHtml(m.id) + '" class="tag-pill cyan" style="text-decoration:none;">📖 Lire</a>' +
                        '<a href="#' + escapeHtml(m.section_ancre || 'camp-prologue') + '" class="tag-pill amber" style="text-decoration:none;">↗ Section</a>' +
                        '<a href="' + escapeHtml(m.fichier) + '" download class="tag-pill" style="text-decoration:none;">⬇ .md</a>' +
                        planLinks +
                        ficheChip +
                    '</div>' +
                '</div>';
            }).join('');
        }

        [fActe, fStatut, fType].forEach(function (el) { el.addEventListener('change', drawMissions); });
        fSearch.addEventListener('input', drawMissions);
        drawMissions();

        var plansGridEl = container.querySelector('#campPlansGrid');
        var planCat = 'all';
        function drawPlans() {
            var list = (man.plans || []).filter(function (p) {
                return planCat === 'all' || p.categorie === planCat;
            });
            plansGridEl.innerHTML = list.map(function (p) {
                return '<figure class="spec-card camp-plan-card" style="margin:0;padding:12px;">' +
                    '<a href="' + escapeHtml(p.fichier) + '" target="_blank">' +
                        '<img src="' + escapeHtml(p.fichier) + '" alt="' + escapeHtml(p.titre) + '" loading="lazy">' +
                    '</a>' +
                    '<figcaption style="margin-top:8px;">' +
                        '<div class="spec-card-title" style="font-size:0.92rem;">' + escapeHtml(p.titre) + '</div>' +
                        '<div class="spec-card-world" style="margin:3px 0 8px;">' + escapeHtml(planCatLabel(p.categorie) + ' · ' + (p.echelle || '')) + '</div>' +
                        '<div class="camp-mission-links">' +
                            '<a href="' + escapeHtml(p.fichier) + '" target="_blank" class="tag-pill cyan" style="text-decoration:none;">↗ Plein écran</a>' +
                            '<a href="#' + escapeHtml(p.section_ancre || 'camp-vaisseau') + '" class="tag-pill amber" style="text-decoration:none;">Section du livre</a>' +
                        '</div>' +
                    '</figcaption>' +
                '</figure>';
            }).join('');
        }
        container.querySelectorAll('#campPlansCatBtns [data-plan-cat]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                planCat = btn.getAttribute('data-plan-cat');
                container.querySelectorAll('#campPlansCatBtns [data-plan-cat]').forEach(function (b) {
                    b.classList.toggle('active', b === btn);
                });
                drawPlans();
            });
        });
        drawPlans();

        var fichesGridEl = container.querySelector('#campFichesGrid');
        var ficheGrp = 'all';
        function drawFiches() {
            var list = allFiches.filter(function (f) {
                return ficheGrp === 'all' || f.groupe === ficheGrp;
            });
            fichesGridEl.innerHTML = list.map(function (f) {
                return '<div class="spec-card" style="margin:0;display:flex;flex-direction:column;">' +
                    '<div class="spec-card-top">' +
                        '<div class="spec-card-title">' + escapeHtml(f.nom) + '</div>' +
                        '<span class="tag-pill">' + escapeHtml(groupLabel(f.groupe)) + '</span>' +
                    '</div>' +
                    '<p style="margin:6px 0 10px;font-size:0.86rem;color:var(--text-secondary);">' + escapeHtml(f.role || '') + '</p>' +
                    '<div class="camp-mission-links">' +
                        '<a href="fiche_pj.html?preset=' + encodeURIComponent(f.fichier) + '" target="_blank" rel="noopener noreferrer" class="tag-pill cyan" style="text-decoration:none;">🪪 Ouvrir</a>' +
                        '<a href="' + escapeHtml(f.fichier) + '" download class="tag-pill" style="text-decoration:none;">⬇ JSON</a>' +
                    '</div>' +
                '</div>';
            }).join('');
        }
        container.querySelectorAll('#campFichesGrpBtns [data-fiche-grp]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                ficheGrp = btn.getAttribute('data-fiche-grp');
                container.querySelectorAll('#campFichesGrpBtns [data-fiche-grp]').forEach(function (b) {
                    b.classList.toggle('active', b === btn);
                });
                drawFiches();
            });
        });
        drawFiches();

        var docs = (man.documents_reference || []).slice();
        (man.actes || []).forEach(function (a) {
            if (a.guide) {
                docs.push({
                    id: a.guide.id,
                    titre: a.guide.titre,
                    categorie: a.code,
                    fichier: a.guide.fichier,
                    section_ancre: a.section_ancre,
                    resume: a.resume
                });
            }
        });
        container.querySelector('#campDocsList').innerHTML = docs.map(function (doc) {
            var docParam = doc.id === 'whats-new' ? 'whats-new-campagne' : ('nadir:' + doc.id);
            return '<div class="spec-card" style="margin:0;">' +
                '<div class="spec-card-top">' +
                    '<div class="spec-card-title">' + escapeHtml(doc.titre) + '</div>' +
                    '<div class="spec-card-world">' + escapeHtml(doc.categorie || '') + '</div>' +
                '</div>' +
                '<p style="margin:8px 0 10px;font-size:0.88rem;color:var(--text-secondary);">' + escapeHtml(doc.resume || '') + '</p>' +
                '<div class="camp-mission-links">' +
                    '<a href="doc_viewer.html?doc=' + escapeHtml(docParam) + '" class="tag-pill cyan" style="text-decoration:none;">📖 Lire</a>' +
                    '<a href="' + escapeHtml(doc.fichier) + '" download class="tag-pill" style="text-decoration:none;">⬇ .md</a>' +
                    '<a href="#' + escapeHtml(doc.section_ancre || 'camp-prologue') + '" class="tag-pill amber" style="text-decoration:none;">↗ Section</a>' +
                '</div>' +
            '</div>';
        }).join('');
    }

    window.bootCampagneNadir = function () {
        var main = document.querySelector('main[data-livre="campagne-nadir"]');
        var contenu = document.getElementById('lxContenu');
        var outilsEl = document.getElementById('camp-outils');
        if (!main || !contenu) return;

        var sections = wrapSections(contenu);
        var toolbarSlot = document.getElementById('campViewToolbarSlot');
        var activeView = 'overview';

        function applyView(viewId, opts) {
            var v = VIEW_MAP[viewId] ? VIEW_MAP[viewId] : VIEW_MAP.overview;
            activeView = v.id;

            sections.forEach(function (sec) {
                var sid = sec.getAttribute('data-camp-section');
                var visible = !v.sections || v.sections.indexOf(sid) !== -1;
                sec.hidden = !visible;
            });
            if (outilsEl) {
                outilsEl.hidden = !(!v.sections || v.sections.indexOf('camp-outils') !== -1);
            }

            if (toolbarSlot) {
                toolbarSlot.querySelectorAll('[data-camp-view]').forEach(function (b) {
                    b.classList.toggle('active', b.getAttribute('data-camp-view') === activeView);
                });
                var metaEl = document.getElementById('campViewMeta');
                if (metaEl) metaEl.textContent = v.meta;
            }

            document.querySelectorAll('.toc-on-page a[href^="#"]').forEach(function (a) {
                var tid = a.getAttribute('href').slice(1);
                var inView = !v.sections || v.sections.indexOf(tid) !== -1;
                a.classList.toggle('is-in-view', inView);
            });

            if (opts && opts.updateUrl) {
                try {
                    var u = new URL(window.location.href);
                    if (activeView === 'overview') u.searchParams.delete('vue');
                    else u.searchParams.set('vue', activeView);
                    if (opts.clearHash) u.hash = '';
                    history.replaceState(null, '', u.pathname + u.search + u.hash);
                } catch (e) {}
            }
            if (window.refreshCodexSpy) window.refreshCodexSpy();
        }

        function focusHash(hashStr, smooth) {
            if (!hashStr || hashStr.length < 2) return false;
            var targetId;
            try {
                targetId = decodeURIComponent(hashStr.charAt(0) === '#' ? hashStr.slice(1) : hashStr);
            } catch (e) {
                targetId = hashStr.charAt(0) === '#' ? hashStr.slice(1) : hashStr;
            }
            var target = document.getElementById(targetId);
            if (!target) return false;

            if (activeView !== 'all') {
                var neededView = findViewForElement(target);
                if (neededView && neededView !== activeView) {
                    applyView(neededView, { updateUrl: true });
                }
            }
            if (window.lockCodexSpyHash) window.lockCodexSpyHash(smooth ? 900 : 500);
            if (target.scrollIntoView) {
                target.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
            }
            if (window.refreshCodexSpy) window.refreshCodexSpy();
            return true;
        }

        var initialView = 'overview';
        try {
            var sp = new URLSearchParams(window.location.search);
            var qv = sp.get('vue');
            if (qv && VIEW_MAP[qv]) initialView = qv;
        } catch (e) {}

        renderToolbar(toolbarSlot, initialView, function (vid, opts) {
            applyView(vid, { updateUrl: !!(opts && opts.updateUrl), clearHash: true });
        });
        applyView(initialView, { updateUrl: false });

        if (window.location.hash) {
            focusHash(window.location.hash, false);
        }

        document.addEventListener('click', function (ev) {
            var link = ev.target && ev.target.closest ? ev.target.closest('a[href^="#"]') : null;
            if (!link) return;
            var href = link.getAttribute('href');
            if (!href || href.length < 2) return;
            var tid = href.slice(1);
            var target = document.getElementById(tid);
            if (!target) return;
            ev.preventDefault();
            try {
                history.replaceState(null, '', window.location.pathname + window.location.search + '#' + tid);
            } catch (e) {}
            focusHash('#' + tid, true);
        });

        window.addEventListener('hashchange', function () {
            focusHash(window.location.hash, true);
        });

        if (outilsEl) {
            fetch('chroniques_nadir/manifest.json', { cache: 'no-store' })
                .then(function (res) {
                    if (!res.ok) throw new Error('HTTP ' + res.status);
                    return res.json();
                })
                .then(function (man) {
                    renderToolbox(outilsEl, man);
                })
                .catch(function (err) {
                    renderToolboxError(outilsEl, err && err.message ? err.message : 'Erreur réseau');
                });
        }
    };
})();
