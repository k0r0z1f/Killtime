/* ==========================================================================
   APPENDICE D : COMPENDIUM INTERACTIF DES PNJ & BESTIAIRE (js/appendice_npcs.js)
   Rend les fiches depuis data/appendice_npcs.json avec recherche plein texte
   pondérée (sans accent), filtres cumulables, tri, groupement, densité et
   ancres profondes (#npc-<id>, #cat-<id>).
   ========================================================================== */
(function () {
    'use strict';

    var initialHash = window.location.hash || '';
    if (initialHash.length > 1 && 'scrollRestoration' in history) {
        try { history.scrollRestoration = 'manual'; } catch (e) {}
    }

    var DATA = null;
    var CATEGORY_MAP = {};
    var RANG_ORDER = { minion: 1, regular: 2, elite: 3, boss: 4 };
    var RANG_LABELS = {
        minion: 'Rang I — Minion / Sbire',
        regular: 'Rang II — Régulier',
        elite: 'Rang III — Élite',
        boss: 'Boss & Fléau Cosmique'
    };
    var RANG_TONS = {
        minion: '',
        regular: 'cyan',
        elite: 'amber',
        boss: 'ruby'
    };
    var ROLE_LABELS = {
        adversaire: 'Adversaires & Menaces',
        allie: 'Équipage & Alliés',
        pj: 'Pré-tirés & Recrues PJ'
    };
    var ROLE_SHORT = {
        adversaire: 'Adversaire',
        allie: 'Allié / Équipage',
        pj: 'Pré-tiré PJ'
    };
    var ROLE_TONS = {
        adversaire: 'ruby',
        allie: 'cyan',
        pj: 'emerald'
    };

    var state = {
        query: '',
        categorie: 'all',
        source: 'all',
        role: 'all',
        rang: 'all',
        race: 'all',
        paRange: 'all',
        presetOnly: false,
        magicOnly: false,
        sort: 'categorie',
        groupBy: 'categorie',
        density: 'detailed'
    };

    var els = {};

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function stripHtml(s) {
        if (!s) return '';
        return String(s).replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&bull;/g, ' ')
            .replace(/&times;/g, 'x').replace(/&ge;/g, '>=').replace(/&#x27;/g, "'")
            .replace(/\s+/g, ' ').trim();
    }

    function norm(s) {
        return String(s == null ? '' : s)
            .replace(/[Œœ]/g, 'oe')
            .replace(/[Ææ]/g, 'ae')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }

    function errBox(msg) {
        return '<div class="callout vital"><div class="callout-body">' + esc(msg) + '</div></div>';
    }

    function buildSearchIndex(n) {
        var cat = CATEGORY_MAP[n.categorie];
        var statTexts = (n.stats || []).map(function (st) {
            return stripHtml(st.label_html) + ' ' + stripHtml(st.valeur_html);
        }).join(' ');
        var descText = stripHtml(n.description_html);
        var suiteText = stripHtml(n.suite_html);
        var tagText = (n.tags || []).join(' ');

        n._normName = norm(n.nom);
        n._normHead = norm([n.nom, n.meta, n.race, n.rang_html, ROLE_SHORT[n.role] || n.role,
            n.source_label, n.source_sous, cat ? cat.nom : '', tagText].join(' '));
        n._normBody = norm([descText, statTexts, suiteText].join(' '));
        n._search = (n._normHead + ' ' + n._normBody).trim();
    }

    function scoreQuery(n, tokens, fullQ) {
        if (!fullQ) return 0;
        if (n._normName === fullQ) return 1000;
        if (n._normName.indexOf(fullQ) === 0) return 700;
        if (n._normName.indexOf(fullQ) !== -1) return 500;
        var score = 0;
        for (var i = 0; i < tokens.length; i++) {
            var tok = tokens[i];
            if (n._normName.indexOf(tok) !== -1) score += 120;
            else if (n._normHead.indexOf(tok) !== -1) score += 60;
            else score += 20;
        }
        return score;
    }

    function matchesSource(n, srcFilter) {
        if (srcFilter === 'all') return true;
        if (srcFilter === 'codex') return n.source === 'codex';
        if (srcFilter === 'nadir') return n.source === 'nadir';
        if (srcFilter === 'nadir:m1') return n.source === 'nadir' && n.source_sous === 'Mission 1';
        if (srcFilter === 'nadir:m2') return n.source === 'nadir' && n.source_sous === 'Mission 2';
        if (srcFilter === 'nadir:equipage') return n.source === 'nadir' && n.source_sous === 'Équipage';
        if (srcFilter === 'nadir:pretires') return n.source === 'nadir' && n.source_sous === 'Pré-tirés';
        if (srcFilter === 'nadir:acte2') return n.source === 'nadir' && n.source_sous === 'Acte II Avaleur';
        return true;
    }

    function matchesPa(n, paRange) {
        if (paRange === 'all') return true;
        if (n.pa == null) return false;
        if (paRange === 'low') return n.pa <= 5;
        if (paRange === 'mid') return n.pa >= 6 && n.pa <= 8;
        if (paRange === 'fast') return n.pa >= 9 && n.pa <= 10;
        if (paRange === 'ultra') return n.pa >= 11;
        return true;
    }

    function matches(n, tokens) {
        if (state.categorie !== 'all' && n.categorie !== state.categorie) return false;
        if (!matchesSource(n, state.source)) return false;
        if (state.role !== 'all' && n.role !== state.role) return false;
        if (state.rang !== 'all' && n.rang !== state.rang) return false;
        if (state.race !== 'all' && n.race !== state.race) return false;
        if (!matchesPa(n, state.paRange)) return false;
        if (state.presetOnly && !n.has_preset) return false;
        if (state.magicOnly && !n.has_magic) return false;
        for (var i = 0; i < tokens.length; i++) {
            if (n._search.indexOf(tokens[i]) === -1) return false;
        }
        return true;
    }

    function sortNpcs(list, tokens, fullQ) {
        var copy = list.slice();
        copy.sort(function (a, b) {
            if (fullQ && state.sort === 'categorie') {
                var sa = scoreQuery(a, tokens, fullQ);
                var sb = scoreQuery(b, tokens, fullQ);
                if (sb !== sa) return sb - sa;
            }
            if (state.sort === 'nom-asc') {
                return a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' });
            }
            if (state.sort === 'nom-desc') {
                return b.nom.localeCompare(a.nom, 'fr', { sensitivity: 'base' });
            }
            if (state.sort === 'pa-desc') {
                var paA = a.pa == null ? -1 : a.pa;
                var paB = b.pa == null ? -1 : b.pa;
                if (paB !== paA) return paB - paA;
                return a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' });
            }
            if (state.sort === 'pa-asc') {
                var paa = a.pa == null ? 999 : a.pa;
                var pab = b.pa == null ? 999 : b.pa;
                if (paa !== pab) return paa - pab;
                return a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' });
            }
            if (state.sort === 'rang') {
                var ra = RANG_ORDER[a.rang] || 0;
                var rb = RANG_ORDER[b.rang] || 0;
                if (rb !== ra) return rb - ra;
                return a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' });
            }
            if (state.sort === 'source') {
                if (a.source !== b.source) return a.source.localeCompare(b.source);
                if (a.source_sous !== b.source_sous) return a.source_sous.localeCompare(b.source_sous, 'fr');
                return a._order - b._order;
            }
            var ca = CATEGORY_MAP[a.categorie] ? CATEGORY_MAP[a.categorie]._order : 99;
            var cb = CATEGORY_MAP[b.categorie] ? CATEGORY_MAP[b.categorie]._order : 99;
            if (ca !== cb) return ca - cb;
            return a._order - b._order;
        });
        return copy;
    }

    function groupNpcs(list) {
        if (state.groupBy === 'none' || (state.query && state.groupBy === 'categorie' && state.categorie === 'all')) {
            return [{
                key: 'all',
                idAttr: '',
                code: '',
                title: '',
                desc: '',
                ton: 'cyan',
                items: list
            }];
        }

        var buckets = {};
        var orderedKeys = [];

        function pushItem(key, meta, item) {
            if (!buckets[key]) {
                buckets[key] = {
                    key: key,
                    idAttr: meta.idAttr || '',
                    code: meta.code || '',
                    title: meta.title || '',
                    desc: meta.desc || '',
                    ton: meta.ton || 'cyan',
                    sortRank: meta.sortRank,
                    items: []
                };
                orderedKeys.push(key);
            }
            buckets[key].items.push(item);
        }

        list.forEach(function (n) {
            if (state.groupBy === 'categorie') {
                var cat = CATEGORY_MAP[n.categorie];
                pushItem(n.categorie, {
                    idAttr: 'cat-' + n.categorie,
                    code: cat ? cat.code : '',
                    title: cat ? cat.nom : n.categorie,
                    desc: cat ? cat.description : '',
                    ton: cat ? cat.ton : 'cyan',
                    sortRank: cat ? cat._order : 99
                }, n);
            } else if (state.groupBy === 'source') {
                var skey = n.source + ':' + n.source_sous;
                pushItem(skey, {
                    code: n.source === 'nadir' ? 'NADIR' : 'CODEX',
                    title: n.source_label + ' — ' + n.source_sous,
                    desc: '',
                    ton: n.source_ton || 'cyan',
                    sortRank: (n.source === 'codex' ? 10 : 20) + (n._order / 1000)
                }, n);
            } else if (state.groupBy === 'rang') {
                pushItem(n.rang, {
                    code: 'RANG',
                    title: RANG_LABELS[n.rang] || n.rang,
                    desc: '',
                    ton: RANG_TONS[n.rang] || 'cyan',
                    sortRank: RANG_ORDER[n.rang] || 99
                }, n);
            } else if (state.groupBy === 'role') {
                var rRank = n.role === 'adversaire' ? 1 : (n.role === 'allie' ? 2 : 3);
                pushItem(n.role, {
                    code: 'RÔLE',
                    title: ROLE_LABELS[n.role] || n.role,
                    desc: '',
                    ton: ROLE_TONS[n.role] || 'cyan',
                    sortRank: rRank
                }, n);
            }
        });

        orderedKeys.sort(function (ka, kb) {
            return buckets[ka].sortRank - buckets[kb].sortRank;
        });

        return orderedKeys.map(function (k) { return buckets[k]; });
    }

    function renderStats(stats) {
        if (!stats || !stats.length) return '';
        return '<div class="stat-block-grid">' + stats.map(function (s) {
            return '<div class="stat-cell"><span class="stat-cell-label">' + s.label_html +
                '</span><span class="stat-cell-val' + (s.highlight ? ' highlight' : '') +
                '">' + s.valeur_html + '</span></div>';
        }).join('') + '</div>';
    }

    function renderCard(n) {
        var cat = CATEGORY_MAP[n.categorie];
        var densityCls = state.density === 'compact' ? ' compact' : (state.density === 'closed' ? ' closed' : '');
        var rolePill = '<span class="tag-pill ' + (ROLE_TONS[n.role] || '') + '">' + esc(ROLE_SHORT[n.role] || n.role) + '</span>';
        var srcPill = '<a href="' + esc(n.source_href) + '" class="tag-pill ' + esc(n.source_ton) + '" style="text-decoration:none;">' +
            esc(n.source_label) + ' · ' + esc(n.source_sous) + '</a>';
        var racePill = n.race ? '<span class="tag-pill">' + esc(n.race) + '</span>' : '';
        var magicPill = n.has_magic ? '<span class="tag-pill violet">5e Force / Magie</span>' : '';
        var catKicker = cat ? '<div class="action-cat-kicker">' + esc(cat.code + ' · ' + cat.nom) + '</div>' : '';

        var presetBtns = '';
        if (n.preset_json) {
            presetBtns += '<a href="fiche_pj.html?preset=' + encodeURIComponent(n.preset_json) +
                '" target="_blank" rel="noopener noreferrer" class="tag-pill cyan" style="text-decoration:none;">🪪 Fiche PJ</a>' +
                '<a href="' + esc(n.preset_json) + '" download class="tag-pill" style="text-decoration:none;" title="Télécharger JSON">⬇ JSON</a>';
        }

        var toggleLabel = state.density === 'closed' ? 'Ouvrir ▾' : 'Détails ▾';
        var toggleBtn = state.density === 'detailed' ? '' :
            '<button type="button" class="js-toggle-details" aria-expanded="false">' + toggleLabel + '</button>';

        return '<article class="bestiary-card npc-card ' + esc(n.rang_classe || n.rang) + densityCls + '" id="npc-' + esc(n.id) + '">' +
            '<div class="bestiary-header">' +
                '<div class="bestiary-title-group">' +
                    catKicker +
                    '<h4>' + n.nom_html + '</h4>' +
                    '<div class="bestiary-meta-sub">' + n.meta_html + '</div>' +
                '</div>' +
                '<div class="npc-card-badges">' +
                    '<span class="danger-level-badge ' + esc(n.rang_classe || n.rang) + '">' + n.rang_html + '</span>' +
                '</div>' +
            '</div>' +
            '<div class="npc-card-tags">' + rolePill + racePill + magicPill + '</div>' +
            '<div class="npc-card-body">' +
                '<p>' + n.description_html + '</p>' +
                renderStats(n.stats) +
                '<div class="npc-card-details">' + (n.suite_html || '') + '</div>' +
            '</div>' +
            '<div class="npc-card-footer">' +
                '<div class="npc-card-actions">' + srcPill + presetBtns + '</div>' +
                '<div class="npc-card-actions">' +
                    toggleBtn +
                    '<button type="button" class="js-copy-link" data-npc-id="' + esc(n.id) + '" title="Copier le lien direct">🔗 Lien</button>' +
                '</div>' +
            '</div>' +
        '</article>';
    }

    function syncControlsFromState() {
        if (els.search && els.search.value !== state.query) els.search.value = state.query;
        if (els.searchClear) els.searchClear.hidden = !state.query;
        if (els.sort) els.sort.value = state.sort;
        if (els.groupBy) els.groupBy.value = state.groupBy;
        if (els.filterSource) els.filterSource.value = state.source;
        if (els.filterRole) els.filterRole.value = state.role;
        if (els.filterRang) els.filterRang.value = state.rang;
        if (els.filterRace) els.filterRace.value = state.race;
        if (els.filterPa) els.filterPa.value = state.paRange;
        if (els.togglePreset) {
            els.togglePreset.classList.toggle('active', state.presetOnly);
            els.togglePreset.setAttribute('aria-pressed', state.presetOnly ? 'true' : 'false');
        }
        if (els.toggleMagic) {
            els.toggleMagic.classList.toggle('active', state.magicOnly);
            els.toggleMagic.setAttribute('aria-pressed', state.magicOnly ? 'true' : 'false');
        }
        if (els.catPills) {
            els.catPills.querySelectorAll('button[data-cat]').forEach(function (b) {
                b.classList.toggle('active', b.dataset.cat === state.categorie);
            });
        }
        if (els.densityDetailed) els.densityDetailed.classList.toggle('active', state.density === 'detailed');
        if (els.densityCompact) els.densityCompact.classList.toggle('active', state.density === 'compact');
        if (els.densityClosed) els.densityClosed.classList.toggle('active', state.density === 'closed');
    }

    function render() {
        if (!DATA || !els.container) return;
        syncControlsFromState();

        var fullQ = norm(state.query).trim();
        var tokens = fullQ ? fullQ.split(/\s+/).filter(Boolean) : [];
        var filtered = DATA.npcs.filter(function (n) { return matches(n, tokens); });
        var sorted = sortNpcs(filtered, tokens, fullQ);
        var groups = groupNpcs(sorted);

        var total = DATA.npcs.length;
        var shown = sorted.length;
        if (els.countBar) {
            els.countBar.innerHTML = '<strong>' + shown + '</strong> / ' + total + ' fiches affichées' +
                (fullQ ? ' pour « ' + esc(state.query.trim()) + ' »' : '') +
                (shown !== total && !fullQ ? ' (filtres actifs)' : '');
        }
        if (els.telShown) {
            els.telShown.textContent = shown + ' / ' + total;
        }

        if (!shown) {
            els.container.innerHTML =
                '<div class="callout warning"><div class="callout-body">' +
                'Aucun PNJ ou créature ne correspond à ces critères. ' +
                '<button type="button" class="action-reset-btn" id="npcInlineReset" style="margin-left:8px;">Réinitialiser les filtres</button>' +
                '</div></div>';
            var inlineReset = document.getElementById('npcInlineReset');
            if (inlineReset) inlineReset.addEventListener('click', resetFilters);
            return;
        }

        var gridCls = 'npc-grid' +
            (state.density === 'compact' ? ' compact-grid' : (state.density === 'closed' ? ' closed-grid' : ''));

        els.container.innerHTML = groups.map(function (g) {
            var head = g.title
                ? '<div class="actions-group-header"' + (g.idAttr ? ' id="' + esc(g.idAttr) + '"' : '') + '>' +
                    '<div class="actions-group-heading">' +
                        (g.code ? '<span class="tag-pill ' + esc(g.ton) + '">' + esc(g.code) + '</span>' : '') +
                        '<h3>' + esc(g.title) + '</h3>' +
                        '<span class="actions-group-count">' + g.items.length + '</span>' +
                    '</div>' +
                    (g.desc ? '<p class="actions-group-desc">' + esc(g.desc) + '</p>' : '') +
                  '</div>'
                : '';
            return '<section class="actions-group">' + head +
                '<div class="' + gridCls + '">' + g.items.map(renderCard).join('') + '</div>' +
                '</section>';
        }).join('');

        if (window.bindCodexTips) window.bindCodexTips(els.container);
    }

    function resetFilters() {
        state.query = '';
        state.categorie = 'all';
        state.source = 'all';
        state.role = 'all';
        state.rang = 'all';
        state.race = 'all';
        state.paRange = 'all';
        state.presetOnly = false;
        state.magicOnly = false;
        render();
    }

    function toggleCardExpanded(card, forceOpen) {
        if (!card) return;
        var expanded = (forceOpen === true)
            ? (card.classList.add('is-expanded'), true)
            : card.classList.toggle('is-expanded');
        var btn = card.querySelector ? card.querySelector('.js-toggle-details') : null;
        if (btn) {
            btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
            btn.textContent = card.classList.contains('closed')
                ? (expanded ? 'Fermer ▴' : 'Ouvrir ▾')
                : (expanded ? 'Masquer ▴' : 'Détails ▾');
        }
    }

    function scrollToTarget(el) {
        if (!el || !el.scrollIntoView) return;
        if (window.lockCodexSpyHash) window.lockCodexSpyHash(800);
        el.scrollIntoView({ behavior: 'auto', block: 'start' });
        if (window.requestAnimationFrame) {
            requestAnimationFrame(function () {
                if (window.lockCodexSpyHash) window.lockCodexSpyHash(500);
                el.scrollIntoView({ behavior: 'auto', block: 'start' });
                if (window.refreshCodexSpy) window.refreshCodexSpy();
            });
        } else if (window.refreshCodexSpy) {
            window.refreshCodexSpy();
        }
    }

    function handleHash(rawHash) {
        var h = (rawHash || location.hash || '').replace(/^#/, '');
        if (!h || !DATA) return;
        try { h = decodeURIComponent(h); } catch (e) {}

        if (h.indexOf('cat-') === 0) {
            var catId = h.slice(4);
            if (CATEGORY_MAP[catId]) {
                var needsRerender = (state.groupBy !== 'categorie' || (state.categorie !== 'all' && state.categorie !== catId) || state.query);
                if (state.groupBy !== 'categorie') state.groupBy = 'categorie';
                if (state.categorie !== 'all' && state.categorie !== catId) state.categorie = 'all';
                if (state.query) state.query = '';
                if (needsRerender) render();
            }
            scrollToTarget(document.getElementById(h));
            return;
        }

        if (h.indexOf('npc-') === 0) {
            var target = document.getElementById(h);
            if (!target) {
                resetFilters();
                target = document.getElementById(h);
            }
            if (target) {
                if (state.density === 'compact' || state.density === 'closed') {
                    toggleCardExpanded(target, true);
                }
                scrollToTarget(target);
                target.classList.remove('highlight-pulse');
                void target.offsetWidth;
                target.classList.add('highlight-pulse');
            }
        }
    }

    function populateDynamicControls() {
        if (!DATA) return;
        if (els.catPills) {
            var counts = {};
            DATA.npcs.forEach(function (n) { counts[n.categorie] = (counts[n.categorie] || 0) + 1; });
            var html = '<button type="button" class="actions-cat-pill active" data-cat="all">Tous <span>' + DATA.npcs.length + '</span></button>';
            DATA.categories.forEach(function (c) {
                html += '<button type="button" class="actions-cat-pill" data-cat="' + esc(c.id) + '" data-ton="' + esc(c.ton) + '">' +
                    esc(c.nav) + ' <span>' + (counts[c.id] || 0) + '</span></button>';
            });
            els.catPills.innerHTML = html;
        }
        if (els.filterRace) {
            var races = [];
            DATA.npcs.forEach(function (n) {
                if (n.race && races.indexOf(n.race) === -1) races.push(n.race);
            });
            races.sort(function (a, b) { return a.localeCompare(b, 'fr'); });
            els.filterRace.innerHTML = '<option value="all">Toutes espèces</option>' +
                races.map(function (r) { return '<option value="' + esc(r) + '">' + esc(r) + '</option>'; }).join('');
        }
    }

    function populateTelemetry() {
        if (!DATA) return;
        var total = DATA.npcs.length;
        var codex = 0, nadir = 0, boss = 0, presets = 0;
        DATA.npcs.forEach(function (n) {
            if (n.source === 'codex') codex++;
            else if (n.source === 'nadir') nadir++;
            if (n.rang === 'boss' || n.rang === 'elite') boss++;
            if (n.has_preset) presets++;
        });
        var setTxt = function (id, val) {
            var el = document.getElementById(id);
            if (el) el.textContent = String(val);
        };
        setTxt('telNpcTotal', total + ' fiches');
        setTxt('telNpcShown', total + ' / ' + total);
        setTxt('telNpcCodex', codex);
        setTxt('telNpcNadir', nadir);
        setTxt('telNpcBoss', boss);
        setTxt('telNpcPresets', presets);
    }

    function bindEvents() {
        if (els.search) {
            els.search.addEventListener('input', function () {
                state.query = els.search.value;
                render();
            });
        }
        if (els.searchClear) {
            els.searchClear.addEventListener('click', function () {
                state.query = '';
                if (els.search) {
                    els.search.value = '';
                    els.search.focus();
                }
                render();
            });
        }
        window.addEventListener('keydown', function (e) {
            if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
                var tag = (document.activeElement && document.activeElement.tagName) || '';
                if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && els.search) {
                    e.preventDefault();
                    els.search.focus();
                    els.search.select();
                }
            }
        });
        [
            [els.sort, 'sort'],
            [els.groupBy, 'groupBy'],
            [els.filterSource, 'source'],
            [els.filterRole, 'role'],
            [els.filterRang, 'rang'],
            [els.filterRace, 'race'],
            [els.filterPa, 'paRange']
        ].forEach(function (pair) {
            if (pair[0]) {
                pair[0].addEventListener('change', function () {
                    state[pair[1]] = pair[0].value;
                    render();
                });
            }
        });
        if (els.catPills) {
            els.catPills.addEventListener('click', function (e) {
                var btn = e.target.closest('button[data-cat]');
                if (!btn) return;
                state.categorie = btn.dataset.cat;
                render();
            });
        }
        if (els.togglePreset) {
            els.togglePreset.addEventListener('click', function () {
                state.presetOnly = !state.presetOnly;
                render();
            });
        }
        if (els.toggleMagic) {
            els.toggleMagic.addEventListener('click', function () {
                state.magicOnly = !state.magicOnly;
                render();
            });
        }
        if (els.densityDetailed) els.densityDetailed.addEventListener('click', function () { state.density = 'detailed'; render(); });
        if (els.densityCompact) els.densityCompact.addEventListener('click', function () { state.density = 'compact'; render(); });
        if (els.densityClosed) els.densityClosed.addEventListener('click', function () { state.density = 'closed'; render(); });
        if (els.resetBtn) els.resetBtn.addEventListener('click', resetFilters);

        if (els.container) {
            els.container.addEventListener('click', function (e) {
                var toggleBtn = e.target.closest('.js-toggle-details');
                if (toggleBtn) {
                    toggleCardExpanded(toggleBtn.closest('.npc-card'));
                    return;
                }
                var copyBtn = e.target.closest('.js-copy-link');
                if (copyBtn) {
                    var nid = copyBtn.getAttribute('data-npc-id');
                    var url = location.href.split('#')[0] + '#npc-' + nid;
                    try { history.replaceState(null, '', '#npc-' + nid); } catch (err) {}
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(url).catch(function () {});
                    }
                    var orig = copyBtn.textContent;
                    copyBtn.textContent = '✓ Copié';
                    setTimeout(function () { copyBtn.textContent = orig; }, 1400);
                    return;
                }
                if (!e.target.closest('a, button')) {
                    var closedHead = e.target.closest('.npc-card.closed .bestiary-header');
                    if (closedHead) toggleCardExpanded(closedHead.closest('.npc-card'));
                }
            });
        }
        window.addEventListener('hashchange', function () { handleHash(); });
    }

    function applyQueryParams() {
        try {
            var sp = new URLSearchParams(window.location.search);
            if (sp.get('q')) state.query = sp.get('q');
            if (sp.get('source')) state.source = sp.get('source');
            if (sp.get('cat') && CATEGORY_MAP[sp.get('cat')]) state.categorie = sp.get('cat');
        } catch (e) {}
    }

    async function boot() {
        els.container = document.getElementById('npcsContainer');
        if (!els.container) return;

        els.search = document.getElementById('npcSearch');
        els.searchClear = document.getElementById('npcSearchClear');
        els.sort = document.getElementById('npcSort');
        els.groupBy = document.getElementById('npcGroupBy');
        els.filterSource = document.getElementById('npcFilterSource');
        els.filterRole = document.getElementById('npcFilterRole');
        els.filterRang = document.getElementById('npcFilterRang');
        els.filterRace = document.getElementById('npcFilterRace');
        els.filterPa = document.getElementById('npcFilterPa');
        els.catPills = document.getElementById('npcCatPills');
        els.togglePreset = document.getElementById('npcTogglePreset');
        els.toggleMagic = document.getElementById('npcToggleMagic');
        els.densityDetailed = document.getElementById('npcDensityDetailed');
        els.densityCompact = document.getElementById('npcDensityCompact');
        els.densityClosed = document.getElementById('npcDensityClosed');
        els.resetBtn = document.getElementById('npcResetBtn');
        els.countBar = document.getElementById('npcCountBar');
        els.telShown = document.getElementById('telNpcShown');

        try {
            var res = await fetch('data/appendice_npcs.json', { cache: 'no-store' });
            if (!res.ok) throw new Error('HTTP ' + res.status);
            DATA = await res.json();
        } catch (err) {
            els.container.innerHTML = errBox('Impossible de charger le compendium (data/appendice_npcs.json).');
            return;
        }

        DATA.categories.forEach(function (c, idx) {
            c._order = idx;
            CATEGORY_MAP[c.id] = c;
        });
        DATA.npcs.forEach(function (n, idx) {
            n._order = idx;
            buildSearchIndex(n);
        });

        applyQueryParams();
        populateDynamicControls();
        populateTelemetry();
        bindEvents();
        render();
        var hashNow = window.location.hash || initialHash;
        if (hashNow && hashNow.length > 1) {
            handleHash(hashNow);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
