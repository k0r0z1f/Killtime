#!/usr/bin/env python3
"""Construit data/appendice_npcs.json depuis les sources canoniques (Livre XII + Chroniques du Nadir).

Usage :
  python3 tools/build_appendice_npcs.py --build   # regenere data/appendice_npcs.json
  python3 tools/build_appendice_npcs.py --check   # verifie (exit 1 si obsolete)
"""
import html
import json
import os
import re
import sys
import unicodedata

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_PATH = os.path.join(RACINE, 'data', 'appendice_npcs.json')

CATEGORIES = [
    {
        'id': 'humanoides',
        'code': 'D.1',
        'nom': 'Humanoïdes & Factions',
        'nav': 'D.1 Humanoïdes & Factions',
        'ton': 'amber',
        'description': 'Bandits, assassins, receleurs, mercenaires et factions armées du multivers et des Marges d\'Aurion.'
    },
    {
        'id': 'equipage-allies',
        'code': 'D.2',
        'nom': 'Équipage & Alliés',
        'nav': 'D.2 Équipage & Alliés',
        'ton': 'cyan',
        'description': 'Commandement, spécialistes et alliés permanents à bord du croiseur furtif Le Nadir.'
    },
    {
        'id': 'pretires',
        'code': 'D.3',
        'nom': 'Pré-tirés & Recrues PJ',
        'nav': 'D.3 Pré-tirés & Recrues PJ',
        'ton': 'emerald',
        'description': 'Recrues jouables prêtes à déployer pour les playtests et l\'ouverture des Chroniques du Nadir.'
    },
    {
        'id': 'faune-creatures',
        'code': 'D.4',
        'nom': 'Faune & Créatures',
        'nav': 'D.4 Faune & Créatures',
        'ton': 'ruby',
        'description': 'Monstres telluriques d\'Hybris, guerriers indigènes et faune dimensionnelle de l\'Avaleur de Mondes.'
    },
    {
        'id': 'cosmiques',
        'code': 'D.5',
        'nom': 'Entités Cosmiques & Disciples',
        'nav': 'D.5 Entités & Disciples',
        'ton': 'violet',
        'description': 'Prédateurs du continuum et armes antithermodynamiques projetées par Capricius.'
    },
    {
        'id': 'automates',
        'code': 'D.6',
        'nom': 'Automates & Cybernétique',
        'nav': 'D.6 Automates & Cybernétique',
        'ton': 'cyan',
        'description': 'Drones autonomes, sentinelles de sécurité et unités bioniques de traque.'
    }
]

SOURCES = {
    'codex': {'id': 'codex', 'label': 'Livre XII — Bestiaire', 'ton': 'cyan'},
    'nadir': {'id': 'nadir', 'label': 'Campagne du Nadir', 'ton': 'amber'}
}

RACE_LABELS = {
    'humain': 'Humain',
    'taurien': 'Dryade / Taurien',
    'vardien': 'Vardien',
    'derek': 'Derek',
    'cleien': 'Cléien'
}

CODEX_SLUGS = {
    'bandit_epeiste': ('bandit-1-epeiste', 'humanoides', 'adversaire', 'Chapitre 49', 'livre_12.html#chap-49', 'Humain', ['bandit', 'epeiste', 'corps a corps', 'livre 12']),
    'bandit_arcaniste': ('bandit-2-arcaniste', 'humanoides', 'adversaire', 'Chapitre 49', 'livre_12.html#chap-49', 'Humain', ['bandit', 'arcaniste', 'mage', 'pyromancie', 'gravite', 'livre 12']),
    'bandit_tireur': ('bandit-3-tireur', 'humanoides', 'adversaire', 'Chapitre 49', 'livre_12.html#chap-49', 'Végétal / Sylvain', ['bandit', 'tireur', 'sniper', 'vegetal', 'arc', 'livre 12']),
    'minion_standard': ('petite-merde-minion', 'humanoides', 'adversaire', 'Chapitre 49', 'livre_12.html#chap-49', 'Divers', ['minion', 'sbire', 'larbin', 'milicien', 'petite merde', 'livre 12']),
    'illumo': ('illumo-tueur-fou', 'humanoides', 'adversaire', 'Chapitre 49', 'livre_12.html#chap-49', 'Humain', ['assassin', 'pyromancien', 'boss', 'dague', 'obsidienne', 'livre 12']),
    'bete_hybris': ('bete-hybris', 'faune-creatures', 'adversaire', 'Chapitre 50', 'livre_12.html#chap-50', "Faune d'Hybris", ['the beast', 'hybris', 'haliriel', 'boss', 'monstre', 'livre 12']),
    'dereks': ('dereks-tellurique', 'faune-creatures', 'adversaire', 'Chapitre 50', 'livre_12.html#chap-50', 'Derek', ['derek', 'tellurique', 'mineral', 'hybris', 'gardien', 'livre 12']),
    'minulican': ('minulican-quantum-wolf', 'cosmiques', 'adversaire', 'Chapitre 51', 'livre_12.html#chap-51', 'Entité Cosmique', ['loup quantique', 'neant', 'quantum wolf', 'fleau', 'boss', 'livre 12']),
    'disciple_terre': ('disciple-terre', 'cosmiques', 'adversaire', 'Chapitre 51', 'livre_12.html#chap-51', 'Élien / Disciple', ['capricius', 'terre', 'prototype', 'boss', 'livre 12']),
    'disciple_air': ('disciple-air', 'cosmiques', 'adversaire', 'Chapitre 51', 'livre_12.html#chap-51', 'Élien / Disciple', ['capricius', 'air', 'trou de ver', 'boss', 'livre 12']),
    'disciple_feu': ('disciple-feu', 'cosmiques', 'adversaire', 'Chapitre 51', 'livre_12.html#chap-51', 'Élien / Disciple', ['capricius', 'feu', 'dormant', 'boss', 'livre 12']),
    'disciple_eau': ('disciple-eau', 'cosmiques', 'adversaire', 'Chapitre 51', 'livre_12.html#chap-51', 'Élien / Disciple', ['capricius', 'eau', 'dormant', 'boss', 'livre 12']),
}

NADIR_M1_IDS = {
    'Dan Morissherc': ('dan-morissherc', 'boss', ['morissherc', 'preteur', 'receleur', 'mission 1', 'm1', 'nadir', 'regulateur', 'nytharite']),
    'Herc': ('herc', 'elite', ['herc', 'colosse', 'garde du corps', 'morissherc', 'mission 1', 'm1', 'nadir']),
    'Moriss': ('moriss', 'regular', ['moriss', 'comptable', 'guetteur', 'alarme', 'morissherc', 'mission 1', 'm1', 'nadir']),
    'Homme de main (Morissherc)': ('homme-de-main-morissherc', 'minion', ['goon', 'homme de main', 'sbire', 'ruelle', 'morissherc', 'mission 1', 'm1', 'nadir'])
}

NADIR_M2_IDS = {
    'Jack Blyss': ('jack-blyss', 'boss', ['cargo haman', 'haman', 'mission 2', 'm2', 'nadir', 'chef']),
    'Westbrooke': ('westbrooke', 'elite', ['cargo haman', 'haman', 'mission 2', 'm2', 'nadir', 'blinde']),
    'Niki': ('niki', 'elite', ['cargo haman', 'haman', 'mission 2', 'm2', 'nadir', 'sniper']),
    'Garde Haman': ('garde-haman', 'regular', ['cargo haman', 'haman', 'mission 2', 'm2', 'nadir', 'garde', 'sbire'])
}

EQUIPAGE_IDS = {
    'Le Capitaine': ('le-capitaine', 'Humain', 'boss', ['capitaine', 'balafre', 'nadir', 'tacitus', 'commandant']),
    'Sara': ('sara', 'Humain', 'elite', ['sara', 'bras droit', 'recruteuse', 'nadir']),
    'Max': ('max', 'Vardien', 'regular', ['max', 'mecanicien', 'warp', 'nadir']),
    'Gunther': ('gunther', 'Humain', 'regular', ['gunther', 'medecin', 'infirmerie', 'nadir']),
    'Babushka': ('babushka', 'Humain', 'regular', ['babushka', 'pilote', 'vesper', 'nadir']),
    'Darena': ('darena', 'Dryade (Serralis)', 'elite', ['darena', 'dryade', 'serralis', 'hydroponics', 'serre', 'magie', 'nadir'])
}

PRETIRES_IDS = {
    'Korr « Le Bélier »': ('korr-le-belier', 'Derek', 'regular', ['pretire', 'recrue', 'pj', 'gros bras', 'nadir']),
    'Renzo Vance': ('renzo-vance', 'Humain', 'regular', ['pretire', 'recrue', 'pj', 'tireur', 'sniper', 'nadir']),
    'Nyx Valen': ('nyx-valen', 'Vardien', 'regular', ['pretire', 'recrue', 'pj', 'infiltratrice', 'furtif', 'nadir']),
    "Soraia d'Obelia": ('soraia-dobelia', 'Cléien', 'elite', ['pretire', 'recrue', 'pj', 'arcaniste', 'magie', 'obelia', 'nadir']),
    'Dr. Vance « Fix » Moreau': ('dr-vance-moreau', 'Humain', 'regular', ['pretire', 'recrue', 'pj', 'medic', 'face', 'soin', 'nadir'])
}

FAUNE_A2_META = {
    'Motsiko': ('motsiko', 'minion', 'Sbire · Meute rapide', 'Faune de l\'Avaleur', False, ['avaleur de mondes', 'acte 2', 'meute', 'nadir']),
    'Slime / Slimey': ('slime-slimey', 'minion', 'Sbire · Acide', 'Faune de l\'Avaleur', False, ['slime', 'slimey', 'acide', 'avaleur de mondes', 'acte 2', 'nadir']),
    'SaleLamandre': ('salelamandre', 'elite', 'Élite · Élémentaire', 'Faune de l\'Avaleur', True, ['salamandre', 'feu', 'thermique', 'avaleur de mondes', 'acte 2', 'nadir']),
    'Swarm de Glace / de Feu': ('swarm-glace-feu', 'regular', 'Essaim · Zone', 'Faune de l\'Avaleur', True, ['swarm', 'essaim', 'glace', 'feu', 'avaleur de mondes', 'acte 2', 'nadir']),
    'Spaceworm': ('spaceworm', 'boss', 'Boss · Léviathan', 'Faune de l\'Avaleur', False, ['ver', 'leviathan', 'avaleur de mondes', 'acte 2', 'nadir'])
}


def strip_tags(s):
    if not s:
        return ''
    s = re.sub(r'<[^>]+>', ' ', str(s))
    s = html.unescape(s)
    return re.sub(r'\s+', ' ', s).strip()


def slugify(s):
    s = strip_tags(s).replace('œ', 'oe').replace('Œ', 'oe')
    s = unicodedata.normalize('NFD', s)
    s = ''.join(ch for ch in s if unicodedata.category(ch) != 'Mn')
    s = re.sub(r'[^a-zA-Z0-9]+', '-', s.lower()).strip('-')
    return s or 'npc'


def clean_meta(meta_html):
    cleaned = re.sub(r'\s*<span class="tag-pill[^"]*"[^>]*>.*?</span>', '', meta_html or '', flags=re.S)
    return re.sub(r'\s+', ' ', cleaned).strip()


def clean_suite_and_preset(suite_html):
    preset = None
    if suite_html:
        m = re.search(r'href="fiche_pj\.html\?preset=([^"&]+)', suite_html)
        if m:
            preset = m.group(1)
        suite_html = re.sub(
            r'\s*<div style="display:flex;flex-wrap:wrap;gap:6px;">.*?fiche_pj\.html\?preset=.*?</div>',
            '',
            suite_html,
            flags=re.S
        ).strip()
    return suite_html or '', preset


def extract_pa(stats):
    for st in stats or []:
        lbl = strip_tags(st.get('label_html', '')).lower()
        val = strip_tags(st.get('valeur_html', ''))
        if 'pa' in lbl or "points d'action" in lbl:
            m = re.search(r'(\d+)\s*PA', val, re.I)
            if m:
                return int(m.group(1))
            m2 = re.search(r'(\d+)', val)
            if m2:
                return int(m2.group(1))
    return None


def extract_cap_max(stats, suite_html=''):
    cap = None
    max_l = None
    for st in stats or []:
        lbl = strip_tags(st.get('label_html', '')).lower()
        val = strip_tags(st.get('valeur_html', ''))
        if 'cap / max' in lbl:
            m = re.search(r'(\d+)\s*/\s*(\d+)', val)
            if m:
                cap, max_l = int(m.group(1)), int(m.group(2))
        elif 'encaissement' in lbl or lbl == 'coque':
            m = re.search(r'(\d+)', val)
            if m:
                cap = int(m.group(1))
        elif 'létal' in lbl or 'letal' in lbl:
            m = re.search(r'(\d+)', val)
            if m:
                max_l = int(m.group(1))
    return cap, max_l


def detect_magic(stats, description_html, suite_html, fiche_data=None):
    if fiche_data:
        try:
            if int((fiche_data.get('attributes') or {}).get('mag', 0)) > 0:
                return True
            if fiche_data.get('spells'):
                return True
        except (TypeError, ValueError):
            pass
    for st in stats or []:
        lbl = strip_tags(st.get('label_html', '')).lower()
        val = strip_tags(st.get('valeur_html', '')).lower()
        if 'magie' in lbl and not val.startswith('0'):
            return True
    txt = (strip_tags(description_html) + ' ' + strip_tags(suite_html)).lower()
    if re.search(r'mag\s+[1-9]\d*|5e force|pyromanci|arcaniste|sorts?\s*:|tellurique|magie\s+[1-9]', txt):
        return True
    return False


def load_fiche(rel_path):
    if not rel_path:
        return None
    full = os.path.join(RACINE, rel_path)
    if not os.path.exists(full):
        raise FileNotFoundError('Fiche introuvable : %s' % rel_path)
    with open(full, encoding='utf-8') as f:
        return json.load(f)


def make_record(
    *,
    npc_id,
    nom_html,
    meta_html,
    categorie,
    role,
    rang,
    rang_classe,
    rang_html,
    source,
    source_sous,
    source_href,
    race,
    description_html,
    stats,
    suite_html,
    preset_json=None,
    has_magic=None,
    extra_tags=None
):
    nom_plain = strip_tags(nom_html)
    meta_clean_html = clean_meta(meta_html)
    meta_plain = strip_tags(meta_clean_html)
    suite_clean, detected_preset = clean_suite_and_preset(suite_html)
    preset = preset_json or detected_preset
    fiche_data = load_fiche(preset) if preset else None

    if not race and fiche_data:
        r_raw = str(fiche_data.get('race') or '').lower()
        race = RACE_LABELS.get(r_raw, r_raw.capitalize() if r_raw else 'Humain')

    pa = extract_pa(stats)
    cap, max_letal = extract_cap_max(stats, suite_clean)
    magic = detect_magic(stats, description_html, suite_clean, fiche_data) if has_magic is None else bool(has_magic)

    src_meta = SOURCES[source]
    tags = []
    for t in (extra_tags or []):
        if t and t not in tags:
            tags.append(t)
    if fiche_data:
        if fiche_data.get('monde'):
            tags.append(str(fiche_data['monde']))
        for sp in fiche_data.get('spells') or []:
            if isinstance(sp, dict) and sp.get('name'):
                tags.append(sp['name'])

    return {
        'id': npc_id,
        'nom': nom_plain,
        'nom_html': nom_html.strip(),
        'meta': meta_plain,
        'meta_html': meta_clean_html,
        'categorie': categorie,
        'role': role,
        'rang': rang,
        'rang_classe': rang_classe,
        'rang_html': rang_html.strip(),
        'source': source,
        'source_sous': source_sous,
        'source_label': src_meta['label'],
        'source_href': source_href,
        'source_ton': src_meta['ton'],
        'race': race or 'Divers',
        'pa': pa,
        'cap': cap,
        'max_letal': max_letal,
        'has_magic': magic,
        'has_preset': bool(preset),
        'preset_json': preset,
        'description_html': re.sub(r'\s+', ' ', (description_html or '').strip()),
        'stats': stats or [],
        'suite_html': suite_clean,
        'tags': tags
    }


def build_data():
    with open(os.path.join(RACINE, 'data', 'livre_12.json'), encoding='utf-8') as f:
        d12 = json.load(f)
    with open(os.path.join(RACINE, 'chroniques_nadir', 'livre_campagne.json'), encoding='utf-8') as f:
        dc = json.load(f)

    donnees12 = d12.get('donnees', {})
    donneesc = dc.get('donnees', {})
    npcs = []

    # 1. Core Livre XII bestiary (Chapters 49-52)
    core_keys = [
        'bandit_epeiste', 'bandit_arcaniste', 'bandit_tireur', 'minion_standard', 'illumo',
        'bete_hybris', 'dereks',
        'minulican', 'disciple_terre', 'disciple_air', 'disciple_feu', 'disciple_eau'
    ]
    for k in core_keys:
        v = donnees12[k]
        npc_id, cat, role, src_sous, src_href, race, extra = CODEX_SLUGS[k]
        rang = v.get('rang_classe') or v.get('classe') or 'regular'
        npcs.append(make_record(
            npc_id=npc_id,
            nom_html=v['nom_html'],
            meta_html=v['meta_html'],
            categorie=cat,
            role=role,
            rang=rang,
            rang_classe=v.get('rang_classe', rang),
            rang_html=v['rang_html'],
            source='codex',
            source_sous=src_sous,
            source_href=src_href,
            race=race,
            description_html=v['description_html'],
            stats=v.get('stats', []),
            suite_html=v.get('suite_html', ''),
            extra_tags=extra
        ))

    # 2. Livre XII Automates
    for c in donnees12.get('automates', {}).get('creatures', []):
        nom_plain = strip_tags(c['nom_html'])
        npc_id = slugify(nom_plain)
        rang = c.get('rang_classe') or c.get('classe') or 'regular'
        npcs.append(make_record(
            npc_id=npc_id,
            nom_html=c['nom_html'],
            meta_html=c['meta_html'],
            categorie='automates',
            role='adversaire',
            rang=rang,
            rang_classe=c.get('rang_classe', rang),
            rang_html=c['rang_html'],
            source='codex',
            source_sous='Chapitre 52',
            source_href='livre_12.html#chap-52',
            race='Automate / Cyborg',
            description_html=c['description_html'],
            stats=c.get('stats', []),
            suite_html=c.get('suite_html', ''),
            extra_tags=['automate', 'cybernetique', 'atraxia', 'livre 12']
        ))

    # 3. Nadir Mission 1 adversaries (stored in Livre XII nadir_m1_morissherc)
    for c in donnees12.get('nadir_m1_morissherc', {}).get('creatures', []):
        nom_plain = strip_tags(c['nom_html'])
        npc_id, rang, extra = NADIR_M1_IDS[nom_plain]
        npcs.append(make_record(
            npc_id=npc_id,
            nom_html=c['nom_html'],
            meta_html=c['meta_html'],
            categorie='humanoides',
            role='adversaire',
            rang=rang,
            rang_classe=c.get('rang_classe', rang),
            rang_html=c['rang_html'],
            source='nadir',
            source_sous='Mission 1',
            source_href='campagne_nadir.html#camp-mission-1',
            race='Humain',
            description_html=c['description_html'],
            stats=c.get('stats', []),
            suite_html=c.get('suite_html', ''),
            extra_tags=extra
        ))

    # 4. Nadir Mission 2 adversaries
    for c in donneesc.get('adversaires_m2_blocs', {}).get('creatures', []):
        nom_plain = strip_tags(c['nom_html'])
        npc_id, rang, extra = NADIR_M2_IDS[nom_plain]
        npcs.append(make_record(
            npc_id=npc_id,
            nom_html=c['nom_html'],
            meta_html=c['meta_html'],
            categorie='humanoides',
            role='adversaire',
            rang=rang,
            rang_classe=c.get('rang_classe', rang),
            rang_html=c['rang_html'],
            source='nadir',
            source_sous='Mission 2',
            source_href='campagne_nadir.html#camp-suite',
            race='Humain',
            description_html=c['description_html'],
            stats=c.get('stats', []),
            suite_html=c.get('suite_html', ''),
            extra_tags=extra
        ))

    # 5. Nadir Crew (Équipage PNJ)
    for c in donneesc.get('equipage_blocs', {}).get('creatures', []):
        nom_plain = strip_tags(c['nom_html'])
        npc_id, race, rang, extra = EQUIPAGE_IDS[nom_plain]
        npcs.append(make_record(
            npc_id=npc_id,
            nom_html=c['nom_html'],
            meta_html=c['meta_html'],
            categorie='equipage-allies',
            role='allie',
            rang=rang,
            rang_classe=c.get('rang_classe', rang),
            rang_html=c['rang_html'],
            source='nadir',
            source_sous='Équipage',
            source_href='campagne_nadir.html#camp-equipage',
            race=race,
            description_html=c['description_html'],
            stats=c.get('stats', []),
            suite_html=c.get('suite_html', ''),
            extra_tags=extra
        ))

    # 6. Nadir Pre-gens (Pré-tirés PJ)
    for c in donneesc.get('pretires_blocs', {}).get('creatures', []):
        nom_plain = strip_tags(c['nom_html'])
        npc_id, race, rang, extra = PRETIRES_IDS[nom_plain]
        npcs.append(make_record(
            npc_id=npc_id,
            nom_html=c['nom_html'],
            meta_html=c['meta_html'],
            categorie='pretires',
            role='pj',
            rang=rang,
            rang_classe=c.get('rang_classe', rang),
            rang_html=c['rang_html'],
            source='nadir',
            source_sous='Pré-tirés',
            source_href='campagne_nadir.html#camp-pretires',
            race=race,
            description_html=c['description_html'],
            stats=c.get('stats', []),
            suite_html=c.get('suite_html', ''),
            extra_tags=extra
        ))

    # 7. Nadir Acte II Avaleur Fauna (from faune_acte2_tableau)
    for row in donneesc.get('faune_acte2_tableau', {}).get('lignes', []):
        nom_plain = strip_tags(row[0])
        npc_id, rang, rang_lbl, race, has_magic, extra = FAUNE_A2_META[nom_plain]
        profil_txt = strip_tags(row[1])
        stats_parts = [p.strip() for p in strip_tags(row[2]).split('·')]
        pa_val = stats_parts[0] if len(stats_parts) > 0 else '—'
        cap_val = stats_parts[1] if len(stats_parts) > 1 else '—'
        arm_val = stats_parts[2] if len(stats_parts) > 2 else '—'
        capacite_txt = strip_tags(row[3])
        stats = [
            {'label_html': 'PA / Tour', 'valeur_html': pa_val, 'highlight': True},
            {'label_html': 'CAP / MAX', 'valeur_html': cap_val, 'highlight': True},
            {'label_html': 'Défense', 'valeur_html': arm_val, 'highlight': False},
            {'label_html': 'Origine', 'valeur_html': 'Acte II · Avaleur', 'highlight': False}
        ]
        suite = '<div class="tactics-box"><h5>Capacité Signature (SysRP v0.9.0) :</h5>%s</div>' % html.escape(capacite_txt)
        npcs.append(make_record(
            npc_id=npc_id,
            nom_html=html.escape(nom_plain),
            meta_html='Faune de l\'Avaleur de Mondes · %s' % html.escape(profil_txt),
            categorie='faune-creatures',
            role='adversaire',
            rang=rang,
            rang_classe=rang,
            rang_html=rang_lbl,
            source='nadir',
            source_sous='Acte II Avaleur',
            source_href='campagne_nadir.html#camp-missions-avaleur',
            race=race,
            description_html=html.escape(capacite_txt),
            stats=stats,
            suite_html=suite,
            has_magic=has_magic,
            extra_tags=extra
        ))

    # Validate unique IDs
    ids = [n['id'] for n in npcs]
    assert len(ids) == len(set(ids)), 'Doublons IDs detectes : %s' % ids

    ver_path = os.path.join(RACINE, 'VERSION')
    ver = open(ver_path, encoding='utf-8').read().strip() if os.path.exists(ver_path) else '0.10.0'

    return {
        'appendice': 'D',
        'titre': 'Compendium des PNJ & Bestiaire',
        'version': ver,
        'categories': CATEGORIES,
        'sources': list(SOURCES.values()),
        'npcs': npcs
    }


def main():
    if len(sys.argv) != 2 or sys.argv[1] not in ('--build', '--check'):
        print('usage: build_appendice_npcs.py (--build|--check)')
        return 2
    data = build_data()
    serialized = json.dumps(data, ensure_ascii=False, indent=1) + '\n'
    if sys.argv[1] == '--build':
        with open(OUT_PATH, 'w', encoding='utf-8') as f:
            f.write(serialized)
        print('build appendice_npcs OK : %d entree(s) -> %s' % (
            len(data['npcs']), os.path.relpath(OUT_PATH, RACINE)))
        return 0
    if not os.path.exists(OUT_PATH):
        print('OBSOLETE : %s manquant' % os.path.relpath(OUT_PATH, RACINE))
        return 1
    current = open(OUT_PATH, encoding='utf-8').read()
    if current != serialized:
        print('OBSOLETE : %s ne correspond pas aux sources' % os.path.relpath(OUT_PATH, RACINE))
        return 1
    print('check appendice_npcs OK : %d entree(s) synchronisee(s)' % len(data['npcs']))
    return 0


if __name__ == '__main__':
    sys.exit(main())
