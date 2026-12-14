#!/usr/bin/env python3
"""Generateur unique de la barre laterale (js/sidebar.js) depuis les JSON.

Source unique :
  - data/livre_1..8.json, data/livre_10..12.json (chapitres + nav)
  - livre_9.html (sections chap-33..38, page statique)
  - data/appendice_actions.json (A.I)
  - data/appendice_glossaire.json (A.II)
  - data/appendice_objets.json (A.III)
  - data/appendice_npcs.json (A.IV)
  - chroniques_nadir/livre_campagne.json (C.I)

Les 23 pages HTML du Codex ne dupliquent plus la barre laterale :
elles gardent uniquement <aside class="sidebar" id="sidebar"></aside>
et chargent <script src="js/sidebar.js"></script> avant js/codex.js.

Usage :
  python3 tools/build_nav.py --build   # regenere js/sidebar.js + badges version
  python3 tools/build_nav.py --check   # verifie js/sidebar.js et les 23 pages
"""
import json
import os
import re
import sys

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIDEBAR_JS_PATH = os.path.join(RACINE, 'js', 'sidebar.js')

RE_SIDEBAR_TAG = re.compile(r'<aside[^>]*class="sidebar"[^>]*id="sidebar"[^>]*>')
RE_SIDEBAR_SCRIPT = re.compile(r'<script\s+src="js/sidebar\.js"\s*></script>')
RE_CODEX_SCRIPT = re.compile(r'<script\s+src="js/codex\.js"\s*></script>')
RE_BRAND_BADGE = re.compile(r'(<span class="brand-badge">Codex v)[^<]+(</span>)')
RE_STAMP_CODEX = re.compile(r'(<span class="stamp-date">APPENDICE [A-Z]+ // CODEX v)[^<]+(</span>)')
RE_DOC_BADGE = re.compile(r'(<span class="doc-badge-pill live" id="docBadgeStatus">Codex v)[^<]+(</span>)')

LIVRE_GROUPES = [
    (1, 'L.I', 'Bases & Création PJ', 'Manuel du Joueur', 'joueur', 'L.I - L.IX'),
    (2, 'L.II', 'Paliers de Dés & Épreuves', None, None, None),
    (3, 'L.III', 'Arbres de Compétences', None, None, None),
    (4, 'L.IV', '5e Force & Magie', None, None, None),
    (5, 'L.V', 'Combat Tactique', None, None, None),
    (6, 'L.VI', 'Santé, États & Blessures', None, None, None),
    (7, 'L.VII', 'Historiques & Passés', None, None, None),
    (8, 'L.VIII', 'Arsenal & Arcanotech', None, None, None),
    (9, 'L.IX', 'Outils Web Interactifs', None, None, None),
    (10, 'L.X', 'Temps & Causalité', 'Guide du MJ', 'mj', 'L.X - L.XII'),
    (11, 'L.XI', 'Atlas des Mondes', None, None, None),
    (12, 'L.XII', 'Bestiaire & Menaces', None, None, None),
]

LIVRE_9_LABELS = {
    'chap-33': ('33', 'Créateur de Fiche PJ'),
    'chap-34': ('34', 'Atelier de Sorts (XP=PA)'),
    'chap-35': ('35', 'Lanceur Polyédrique & Critiques'),
    'chap-36': ('36', 'Résolveur de Challenges'),
    'chap-37': ('37', 'Simulateur de Chronotrames'),
    'chap-38': ('38', 'Fabrique de Techniques'),
}

PILOTAGE_LIENS = [
    ('roadmap.html', 'Roadmap Projet (Kanban)'),
    ('financement.html', 'Financement Kickstarter'),
    ('kanban_rp.html', 'Revue Système RP (Kanban)'),
    ('kanban_narratif.html', 'Projet Narratif (Kanban)'),
    ('tables.html', 'Tables de groupe (Chat + MPs)'),
    ('tactics_index.html', 'Killtime Tactics (Base)'),
    ('tactics_evolution.html', 'Évolution Tactique (Fleur Git)'),
    ('project_evolution.html', 'Évolution Projet (6 Sphères)'),
    ('doc_viewer.html?doc=whats-new', "What's New (Système RP)"),
    ('doc_viewer.html?doc=whats-new-campagne', "What's New (Campagne Nadir)"),
    ('doc_viewer.html?doc=baseline', 'Mécaniques de Base (6f497f7)'),
    ('doc_viewer.html?doc=readme', 'README Projet'),
]


def lire_version():
    p = os.path.join(RACINE, 'VERSION')
    if not os.path.exists(p):
        return '0.9.0'
    return open(p, encoding='utf-8').read().strip()


def charger_json(rel_path):
    with open(os.path.join(RACINE, rel_path), encoding='utf-8') as f:
        return json.load(f)


def chapitres_livre(n):
    """[(id, numero_affiche, libelle)] depuis data/livre_N.json."""
    d = charger_json(os.path.join('data', 'livre_%d.json' % n))
    out = []
    for s in d['sections']:
        if not s.get('titre'):
            continue
        if s['id'] == 'chap-fiche':
            out.append((s['id'], None, s['nav']))
            continue
        m = re.fullmatch(r'(?:Chapitre )?([\dA-Z]+)\.', s.get('symbole') or '')
        if not m or 'nav' not in s:
            raise ValueError('section sans nav/symbole : %s' % s['id'])
        out.append((s['id'], m.group(1), s['nav']))
    return out


def chapitres_l9():
    """Livre IX statique : verifie la presence des <section id="chap-..."> dans livre_9.html."""
    t = open(os.path.join(RACINE, 'livre_9.html'), encoding='utf-8').read()
    out = []
    for m in re.finditer(r'<section[^>]*id="(chap-\d+)"', t):
        sid = m.group(1)
        if sid not in LIVRE_9_LABELS:
            raise ValueError('section Livre IX inconnue : %s' % sid)
        num, label = LIVRE_9_LABELS[sid]
        out.append((sid, num, label))
    return out


def build_nav_sections():
    sections = []

    # 1. Pilotage
    sections.append({
        'type': 'group',
        'tag': '◆',
        'title': 'Pilotage',
        'mode': 'links',
        'items': [{'href': href, 'label': label} for href, label in PILOTAGE_LIENS]
    })

    # 2. Prologue & Vision
    sections.append({
        'type': 'group',
        'tag': '00',
        'title': 'Prologue & Vision',
        'page': 'index.html',
        'firstBare': False,
        'markFirstActiveOnPage': True,
        'items': [{'hash': 'preface', 'label': 'Préface : Le Souffle & Le Temps'}]
    })

    # 3. Livres I–XII (Manuel du Joueur + Guide du MJ)
    for n, tag, title, sec_title, sec_cls, sec_count in LIVRE_GROUPES:
        if sec_title:
            sections.append({
                'type': 'label',
                'title': sec_title,
                'cls': sec_cls,
                'count': sec_count
            })
        items_raw = chapitres_l9() if n == 9 else chapitres_livre(n)
        items = []
        for sid, num, label in items_raw:
            items.append({
                'hash': sid,
                'label': ('%s. %s' % (num, label)) if num else label
            })
        sections.append({
            'type': 'group',
            'tag': tag,
            'title': title,
            'page': 'livre_%d.html' % n,
            'firstBare': (n != 9),
            'items': items
        })

    # 4. Appendices A.I–A.IV
    sections.append({
        'type': 'label',
        'title': 'Appendices',
        'cls': 'appendice',
        'count': 'A.I - A.IV'
    })

    # A.I Actions
    d_act = charger_json('data/appendice_actions.json')
    act_items = [{'hash': 'compendium-actions', 'label': 'Toutes les Actions (Filtres)'}]
    for c in d_act.get('categories', []):
        act_items.append({'hash': 'cat-' + c['id'], 'label': c['nav']})
    sections.append({
        'type': 'group',
        'tag': 'A.I',
        'title': 'Compendium des Actions',
        'page': 'appendice_actions.html',
        'firstBare': True,
        'items': act_items
    })

    # A.II Glossaire
    d_glo = charger_json('data/appendice_glossaire.json')
    glo_items = [{'hash': 'glossaire-mecaniques', 'label': 'Tous les Termes (A–Z)'}]
    for dm in d_glo.get('domaines', []):
        glo_items.append({'hash': 'dom-' + dm['id'], 'label': dm['nav']})
    sections.append({
        'type': 'group',
        'tag': 'A.II',
        'title': 'Glossaire des Mécaniques',
        'page': 'appendice_glossaire.html',
        'firstBare': True,
        'items': glo_items
    })

    # A.III Objets
    d_obj = charger_json('data/appendice_objets.json')
    obj_items = [{'hash': 'compendium-objets', 'label': 'Tous les Objets (Filtres)'}]
    for c in d_obj.get('categories', []):
        obj_items.append({'hash': 'cat-' + c['id'], 'label': c['nav']})
    sections.append({
        'type': 'group',
        'tag': 'A.III',
        'title': 'Compendium des Objets',
        'page': 'appendice_objets.html',
        'firstBare': True,
        'items': obj_items
    })

    # A.IV PNJ & Bestiaire
    d_npc = charger_json('data/appendice_npcs.json')
    npc_items = [{'hash': 'compendium-npcs', 'label': 'Tous les PNJ (Filtres)'}]
    for c in d_npc.get('categories', []):
        npc_items.append({'hash': 'cat-' + c['id'], 'label': c['nav']})
    sections.append({
        'type': 'group',
        'tag': 'A.IV',
        'title': 'Compendium des PNJ',
        'page': 'appendice_npcs.html',
        'firstBare': True,
        'items': npc_items
    })

    # 5. Campagne I
    sections.append({
        'type': 'label',
        'title': 'Campagnes',
        'cls': 'campagne',
        'count': 'C.I'
    })
    d_camp = charger_json('chroniques_nadir/livre_campagne.json')
    camp_items = []
    for s in d_camp.get('sections', []):
        if not s.get('titre'):
            continue
        label = ('%s %s' % (s.get('symbole', ''), s.get('nav', s['titre']))).strip()
        camp_items.append({'hash': s['id'], 'label': label})
    sections.append({
        'type': 'group',
        'tag': 'C.I',
        'title': 'Chroniques du Nadir',
        'page': 'campagne_nadir.html',
        'firstBare': True,
        'items': camp_items
    })

    return sections


SIDEBAR_JS_TEMPLATE = """/* ==========================================================================
   BARRE LATÉRALE UNIFIÉE DU CODEX (js/sidebar.js)
   Générée automatiquement par tools/build_nav.py — ne pas éditer à la main.
   ========================================================================== */
(function () {
    'use strict';

    var NAV_SECTIONS = __NAV_SECTIONS_JSON__;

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
                '<a href="Killtime/index.html" class="nav-external-link" title="Aller vers l\\'Univers Killtime">' +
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
"""


def generate_sidebar_js():
    sections_json = json.dumps(build_nav_sections(), ensure_ascii=False, indent=2)
    return SIDEBAR_JS_TEMPLATE.replace('__NAV_SECTIONS_JSON__', sections_json)


def pages_cibles():
    out = []
    for fn in sorted(os.listdir(RACINE)):
        if not fn.endswith('.html'):
            continue
        t = open(os.path.join(RACINE, fn), encoding='utf-8').read()
        if RE_SIDEBAR_TAG.search(t):
            out.append(fn)
    return out


def regenere_badges(page, ver):
    p = os.path.join(RACINE, page)
    t = open(p, encoding='utf-8').read()
    out = RE_BRAND_BADGE.sub(r'\g<1>%s\g<2>' % ver, t)
    out = RE_STAMP_CODEX.sub(r'\g<1>%s\g<2>' % ver, out)
    out = RE_DOC_BADGE.sub(r'\g<1>%s\g<2>' % ver, out)
    return out


def main():
    if len(sys.argv) != 2 or sys.argv[1] not in ('--build', '--check'):
        print('usage: build_nav.py (--build|--check)')
        return 2

    mode = sys.argv[1]
    ver = lire_version()
    sidebar_js = generate_sidebar_js()
    pages = pages_cibles()
    issues = []

    current_js = open(SIDEBAR_JS_PATH, encoding='utf-8').read() if os.path.exists(SIDEBAR_JS_PATH) else None
    if current_js != sidebar_js:
        if mode == '--build':
            with open(SIDEBAR_JS_PATH, 'w', encoding='utf-8') as f:
                f.write(sidebar_js)
        issues.append('js/sidebar.js')

    for page in pages:
        p = os.path.join(RACINE, page)
        ancien = open(p, encoding='utf-8').read()
        if not RE_SIDEBAR_SCRIPT.search(ancien):
            issues.append('%s (script js/sidebar.js manquant)' % page)
            continue
        m_side = RE_SIDEBAR_SCRIPT.search(ancien)
        m_codex = RE_CODEX_SCRIPT.search(ancien)
        if m_codex and m_side.start() > m_codex.start():
            issues.append('%s (js/sidebar.js doit preceder js/codex.js)' % page)
            continue
        nouveau = regenere_badges(page, ver)
        if nouveau != ancien:
            if mode == '--build':
                open(p, 'w', encoding='utf-8').write(nouveau)
            issues.append(page)

    if issues:
        if mode == '--check':
            print('OBSOLETE : %d element(s)' % len(issues))
            for item in issues:
                print('  - %s' % item)
            return 1
        print('REGENERE : %d element(s)' % len(issues))
        for item in issues:
            print('  - %s' % item)
        return 0

    print('nav OK : js/sidebar.js + %d page(s) synchronisee(s)' % len(pages))
    return 0


if __name__ == '__main__':
    sys.exit(main())
