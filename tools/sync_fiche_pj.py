#!/usr/bin/env python3
"""Synchronise et vérifie le markup partagé du Créateur PJ entre fiche_pj.html et livre_9.html#chap-33.

Source unique : le bloc délimité par <!-- SYNC:FICHE_PJ:START --> et <!-- SYNC:FICHE_PJ:END -->
dans fiche_pj.html.

Usage :
  python3 tools/sync_fiche_pj.py --check   # Quitte 0 si identique, 1 si dérive (affiche le diff)
  python3 tools/sync_fiche_pj.py --sync    # Propage fiche_pj.html -> livre_9.html#chap-33
"""

import argparse
import difflib
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FICHE_PATH = os.path.join(ROOT, "fiche_pj.html")
LIVRE9_PATH = os.path.join(ROOT, "livre_9.html")

START_MARKER = "<!-- SYNC:FICHE_PJ:START -->"
END_MARKER = "<!-- SYNC:FICHE_PJ:END -->"
POPOUT_MARKER = "                <!-- SYNC:POPOUT_BTN -->"

POPOUT_BTN_BLOCK = "\n".join([
    '                <button class="tool-btn secondary" data-popout="fiche_pj.html"',
    '                    title="Ouvrir la fiche PJ seule dans une fenêtre détachée (synchro auto en direct)">',
    '                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"',
    '                        stroke-width="2">',
    '                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />',
    '                        <polyline points="15 3 21 3 21 9" />',
    '                        <line x1="10" y1="14" x2="21" y2="3" />',
    '                    </svg>',
    '                    Fenêtre Détachée',
    '                </button>',
])


def extract_between(text: str, label: str):
    start_idx = text.find(START_MARKER)
    end_idx = text.find(END_MARKER)
    if start_idx == -1 or end_idx == -1 or end_idx <= start_idx:
        raise RuntimeError(f"Balises {START_MARKER} / {END_MARKER} introuvables dans {label}")
    start_nl = text.find("\n", start_idx)
    if start_nl == -1 or start_nl >= end_idx:
        raise RuntimeError(f"Structure de balises invalide dans {label}")
    # Retourne le contenu strict entre la ligne START et la ligne END (sans la ligne de END_MARKER)
    end_line_start = text.rfind("\n", start_nl, end_idx)
    if end_line_start == -1:
        end_line_start = end_idx
    return start_nl + 1, end_line_start + 1, text[start_nl + 1 : end_line_start + 1]


def build_livre9_block(fiche_inner: str) -> str:
    if POPOUT_MARKER not in fiche_inner:
        raise RuntimeError(f"Repère {POPOUT_MARKER.strip()} introuvable dans fiche_pj.html")
    expanded = fiche_inner.replace(POPOUT_MARKER, POPOUT_BTN_BLOCK, 1)
    indent = " " * 16
    out_lines = []
    for line in expanded.splitlines():
        out_lines.append((indent + line) if line else "")
    return "\n".join(out_lines) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(description="Synchronise fiche_pj.html -> livre_9.html#chap-33")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--check", action="store_true", help="Vérifie l'alignement strict sans modifier les fichiers")
    group.add_argument("--sync", action="store_true", help="Met à jour livre_9.html#chap-33 depuis fiche_pj.html")
    args = parser.parse_args()

    with open(FICHE_PATH, "r", encoding="utf-8") as f:
        fiche_src = f.read()
    with open(LIVRE9_PATH, "r", encoding="utf-8") as f:
        livre9_src = f.read()

    _, _, fiche_inner = extract_between(fiche_src, "fiche_pj.html")
    l9_start, l9_end, l9_inner = extract_between(livre9_src, "livre_9.html")
    expected = build_livre9_block(fiche_inner)

    if l9_inner == expected:
        print("SYNC_FICHE_PJ OK : fiche_pj.html et livre_9.html#chap-33 sont strictement alignés.")
        return 0

    if args.check:
        diff = list(difflib.unified_diff(
            l9_inner.splitlines(),
            expected.splitlines(),
            fromfile="livre_9.html#chap-33 (actuel)",
            tofile="fiche_pj.html (attendu)",
            lineterm="",
            n=2,
        ))
        print("SYNC_FICHE_PJ DÉRIVE DÉTECTÉE :", file=sys.stderr)
        for line in diff[:40]:
            print(line, file=sys.stderr)
        if len(diff) > 40:
            print(f"... ({len(diff) - 40} lignes de diff supplémentaires)", file=sys.stderr)
        return 1

    updated = livre9_src[:l9_start] + expected + livre9_src[l9_end:]
    with open(LIVRE9_PATH, "w", encoding="utf-8", newline="\n") as f:
        f.write(updated)
    print("SYNC_FICHE_PJ UPDATED : livre_9.html#chap-33 synchronisé depuis fiche_pj.html.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
