/* Suite de tests automatisés du Créateur PJ, Migrations, Helpers & Passerelle VTT (PJ-027) */
'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../..');
const vttRules = require('../../js/vtt-rules.js');
const vttState = require('../vtt_state.js');

function loadToolsSandbox() {
  const src = fs.readFileSync(path.join(ROOT, 'js/tools.js'), 'utf8');
  const ctx = {
    window: { location: { pathname: '/fiche_pj.html' }, addEventListener: () => {} },
    document: { addEventListener: () => {}, getElementById: () => null, querySelectorAll: () => [] },
    localStorage: { getItem: () => null, setItem: () => {} },
    fetch: async () => ({ ok: false }),
    console
  };
  vm.runInNewContext(src, ctx);
  return ctx.window;
}

const W = loadToolsSandbox();
const Core = W.CodexSheetCore;
const Migrate = W.CodexSheetMigrate;
const Arcana = W.CodexArcanaHelpers;
const Xp = W.CodexXpHelpers;
const Martial = W.CodexMartialSpecHelpers;
const Equip = W.CodexEquipHelpers;
const Live = W.CodexLiveHelpers;

describe('character_sheet — Formules PJ (CodexSheetCore)', () => {
  it('convertit rang, crans de base et paliers sur l’échelle d2..2d12+10', () => {
    assert.equal(Core.dieForValue(1), '1d2');
    assert.equal(Core.dieForValue(2), '1d2');
    assert.equal(Core.dieForValue(4), '1d4');
    assert.equal(Core.dieForValue(6), '1d6');
    assert.equal(Core.dieForValue(8), '1d8');
    assert.equal(Core.dieForValue(9), '1d10');
    assert.equal(Core.dieForValue(10), '1d10');

    assert.equal(Core.stepDie('1d4', 0), '1d4');
    assert.equal(Core.stepDie('1d6', 2), '1d10');
    assert.equal(Core.stepDie('1d10', 2), '2d6');
    assert.equal(Core.stepDie('1d10', 10), '2d12+10');

    assert.equal(Core.baseCrans(2), 0);
    assert.equal(Core.baseCrans(4), 1);
    assert.equal(Core.baseCrans(5), 2);
    assert.equal(Core.baseCrans(7), 3);
    assert.equal(Core.baseCrans(9), 4);
  });

  it('calcule PA (mag=0 vs mag>0), Encaissement, Létal, Essoufflement, Initiative et Miracle', () => {
    const hero = Core.computeDerivedPj(
      { for: 5, agi: 4, con: 4, rap: 3, int: 2, cha: 1, ins: 2, mag: 0 },
      'humain', 0, 'hero'
    );
    // PA = Max(4, 2) + 3 + Min(CORE7=1) + 0 = 8 ; Humain #0 Endurance Coloniale +1 ESS
    assert.equal(hero.minCore, 1);
    assert.equal(hero.paBase, 8);
    assert.equal(hero.capBase, 8);
    assert.equal(hero.maxBase, 20);
    assert.equal(hero.essBase, 5);
    assert.equal(hero.miracle, 1);
    assert.equal(hero.initiative, '1d4 (AGI 4)');

    const mage = Core.computeDerivedPj(
      { for: 3, agi: 3, con: 3, rap: 4, int: 5, cha: 3, ins: 3, mag: 2 },
      'taurien', 0, 'sbire'
    );
    // mag=2 < 3 -> minCore = 2 ; Taurien #0 Accord Sylvestre -1 PA -> Max(3,5)+4+2-1 = 10
    assert.equal(mage.minCore, 2);
    assert.equal(mage.paBase, 10);
    assert.equal(mage.miracle, 0);
    assert.equal(mage.initiative, '1d6 (INT 5)');
  });

  it('calcule Bagage (3..5) et Portée des sorts (MAG + MAG×E)', () => {
    assert.equal(Core.computeBagage('humain', 0, false), 3);
    assert.equal(Core.computeBagage('humain', 1, false), 4);
    assert.equal(Core.computeBagage('humain', 1, true), 5);
    assert.equal(Core.computeBagage('humain', 1, true) <= 5, true);

    assert.equal(Arcana.computeSpellRange(0, 3), 0);
    assert.equal(Arcana.computeSpellRange(3, 0), 3);
    assert.equal(Arcana.computeSpellRange(3, 2), 9);
  });
});

describe('character_sheet — 35 Dons raciaux', () => {
  it('contient exactement 7 espèces × 5 dons = 35 dons et vérifie giftMechanics', () => {
    const species = Object.keys(Core.RACE_DATA);
    assert.equal(species.length, 7);
    let totalGifts = 0;
    const nonZero = [];
    for (const sp of species) {
      const entry = Core.RACE_DATA[sp];
      assert.equal(entry.gifts.length, 5, `${sp} doit avoir 5 dons`);
      assert.equal(entry.giftNotes.length, 5, `${sp} doit avoir 5 notes`);
      for (let i = 0; i < 5; i++) {
        totalGifts++;
        const m = Core.giftMechanics(sp, i);
        if (m.pa || m.cap || m.ess || m.bagage) nonZero.push([sp, i, m]);
      }
    }
    assert.equal(totalGifts, 35);
    assert.equal(nonZero.length, 6);
    assert.deepEqual(JSON.parse(JSON.stringify(Core.giftMechanics('derek', 0))), { pa: 0, cap: 2, ess: 0, bagage: 0 });
    assert.deepEqual(JSON.parse(JSON.stringify(Core.giftMechanics('mikyai', 0))), { pa: 0, cap: 2, ess: 0, bagage: 0 });
    assert.deepEqual(JSON.parse(JSON.stringify(Core.giftMechanics('cleien', 0))), { pa: 0, cap: -1, ess: 0, bagage: 0 });
    assert.deepEqual(JSON.parse(JSON.stringify(Core.giftMechanics('taurien', 0))), { pa: -1, cap: 0, ess: 0, bagage: 0 });
    assert.deepEqual(JSON.parse(JSON.stringify(Core.giftMechanics('humain', 0))), { pa: 0, cap: 0, ess: 1, bagage: 0 });
    assert.deepEqual(JSON.parse(JSON.stringify(Core.giftMechanics('humain', 1))), { pa: 0, cap: 0, ess: 0, bagage: 1 });
  });
});

describe('character_sheet — Validateur Création & Évolution', () => {
  it('valide les budgets Héros (21), Élite (20) et Sbire (11) en Création', () => {
    const okHero = Core.validateSheetBudget({
      sheetMode: 'creation', profile: 'hero', race: 'humain', giftIdx: 0,
      pillarMajor: 'for', pillarMinor: 'con',
      eff: { for: 5, agi: 3, con: 4, rap: 2, int: 2, cha: 2, ins: 2, mag: 1 },
      checkedCount: 3, arcaneChecked: 0
    });
    assert.equal(okHero.valid, true, okHero.errors.join(' | '));
    assert.equal(okHero.budgetTotal, 21);

    const badHero = Core.validateSheetBudget({
      sheetMode: 'creation', profile: 'hero', race: 'humain', giftIdx: 0,
      pillarMajor: 'for', pillarMinor: 'con',
      eff: { for: 5, agi: 3, con: 4, rap: 2, int: 2, cha: 2, ins: 2, mag: 0 },
      checkedCount: 4
    });
    assert.equal(badHero.valid, false);
    assert.equal(badHero.errors.length >= 2, true);

    const okElite = Core.validateSheetBudget({
      sheetMode: 'creation', profile: 'elite', race: 'derek', giftIdx: 0,
      pillarMajor: 'for', pillarMinor: 'con',
      eff: { for: 4, agi: 3, con: 4, rap: 2, int: 2, cha: 2, ins: 2, mag: 1 },
      checkedCount: 3
    });
    assert.equal(okElite.valid, true);
    assert.equal(okElite.budgetTotal, 20);

    const okSbire = Core.validateSheetBudget({
      sheetMode: 'creation', profile: 'sbire', race: 'humain', giftIdx: 2,
      eff: { for: 2, agi: 2, con: 2, rap: 1, int: 1, cha: 1, ins: 2, mag: 0 },
      checkedCount: 3
    });
    assert.equal(okSbire.valid, true);
    assert.equal(okSbire.budgetTotal, 11);
  });

  it('applique les gardes MAG=0, cases 4-6 (2d6+), Bagage & mode Évolution', () => {
    const blockedMag0 = Core.validateSheetBudget({
      sheetMode: 'evolution', profile: 'hero', race: 'humain', giftIdx: 0,
      eff: { for: 7, agi: 4, con: 4, rap: 3, int: 3, cha: 2, ins: 2, mag: 0 },
      arcaneChecked: 1, arcaneSpecsCount: 1
    });
    assert.equal(blockedMag0.valid, false);
    assert.equal(blockedMag0.errors.length, 2);

    // Base score < 5 => cases 4-6 interdites
    const blocked2d6 = Core.validateSheetBudget({
      sheetMode: 'evolution', profile: 'hero', race: 'humain', giftIdx: 0,
      eff: { for: 4, agi: 4, con: 4, rap: 3, int: 3, cha: 2, ins: 2, mag: 0 },
      over3Checks: [{ name: 'Athlétisme', attrs: ['con', 'for', 'agi'], mag: false }]
    });
    assert.equal(blocked2d6.valid, false);

    // Base score >= 7 (1d8) + 3 entr. => 2d6 : cases 4-6 autorisées
    const ok2d6 = Core.validateSheetBudget({
      sheetMode: 'evolution', profile: 'hero', race: 'humain', giftIdx: 0,
      eff: { for: 7, agi: 7, con: 7, rap: 3, int: 3, cha: 2, ins: 2, mag: 0 },
      over3Checks: [{ name: 'Athlétisme', attrs: ['con', 'for', 'agi'], mag: false }]
    });
    assert.equal(ok2d6.valid, true, ok2d6.errors.join(' | '));

    // Humain Touche-à-tout : le 4e bagage ne peut pas être arcanique
    const badTout = Core.validateSheetBudget({
      sheetMode: 'creation', profile: 'hero', race: 'humain', giftIdx: 1,
      pillarMajor: 'for', pillarMinor: 'con',
      eff: { for: 5, agi: 2, con: 4, rap: 2, int: 2, cha: 2, ins: 2, mag: 2 },
      checkedCount: 4, arcaneChecked: 4
    });
    assert.equal(badTout.valid, false);
  });
});

describe('character_sheet — Migrations v1/v2 → v3', () => {
  it('purge eru, normalise E0-E5, infère le mode et préserve _rev + 6 blocs v3 sans muter', () => {
    const legacy = {
      v: 2,
      _rev: 9,
      name: 'Kael',
      race: 'humain',
      profile: 'hero',
      attributes: { for: 6, agi: 3, con: 4, rap: 2, int: 2, cha: 2, ins: 2, mag: 0, eru: 4 },
      enfanceEpoque: 'modern',
      metier: '99',
      skills: ['skAthletisme-1', 'skAthletisme-2', 'skAthletisme-3', 'skEsquive-1', 'skEsquive-2', 'skEsquive-3'],
      xp: { free: 4, total: 12, log: [] },
      live: { pa: 5, zones: { torso: 3 } }
    };
    const snap = JSON.stringify(legacy);
    const out = Migrate(legacy);
    assert.equal(JSON.stringify(legacy), snap, 'Entrée ne doit pas être mutée');
    assert.equal(out.v, 3);
    assert.equal(out._rev, 9);
    assert.equal(out.attributes.eru, undefined);
    assert.equal(out.mode, 'evolution');
    assert.equal(out.enfanceEpoque, 'E2');
    assert.equal(out.metier, '1');
    assert.equal(out.xp.free, 4);
    assert.equal(out.live.zones.torso, 3);
  });
});

describe('character_sheet — Helpers Épics 03 à 07', () => {
  it('Progression & XP (plafond 5+base, plan 1:1 / 2:1)', () => {
    assert.equal(Xp.computeProgressCap(4), 9);
    const r = Xp.tickSkillProgress({ ticks: 3, linkedXp: 0 }, 4, 2);
    assert.equal(r.linkedXp, 1);
    assert.equal(r.ticks, 1);

    const plan = Xp.computeXpPurchasePlan(5, { Athlétisme: 2 }, 1, { Discrétion: 4 });
    assert.equal(plan.ok, true);
    assert.equal(plan.spentFree, 1);
    assert.equal(plan.crossedUsed, 4);

    const prog = { Athlétisme: { ticks: 0, linkedXp: 2 }, Discrétion: { ticks: 0, linkedXp: 4 } };
    const xpSt = { free: 1, total: 0, log: [] };
    Xp.applyXpPurchasePlan(prog, xpSt, plan, 'FOR 4→5');
    assert.equal(prog.Athlétisme.linkedXp, 0);
    assert.equal(prog.Discrétion.linkedXp, 0);
    assert.equal(xpSt.free, 0);
    assert.equal(xpSt.total, 5);
  });

  it('Spécialisations & Équipement réel Appendice C (140 objets, 6 kits, Derek/Mikyai)', () => {
    assert.deepEqual(Array.from(Martial.normalizeMartialSkills('Armes Perçantes (AGI)')), ['Armes Perçantes & Fines']);
    assert.equal(Martial.evaluateMartialSpecPrereqs(
      { source: 'Athlétisme', parente: 'Course Rapide' },
      new Set(['Athlétisme']),
      new Set()
    ).ok, false);

    const objJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/appendice_objets.json'), 'utf8'));
    assert.equal(objJson.objets.length, 140);
    assert.equal(objJson.presets_kit.length, 6);
    const byId = new Map(objJson.objets.map(o => [o.id, o]));
    const armor = objJson.objets.find(o => o.emplacement === 'armure' && (o.encombrement_pa || 0) >= 1 && (o.protection || 0) >= 1);
    assert.ok(armor);

    const mDerek = Equip.computeEquipmentMetrics([{ id: armor.id, qty: 1, equipped: true, selfForged: true }], byId, { race: 'derek', gift: 2 });
    assert.equal(mDerek.armorProtection, armor.protection + 1);
    assert.equal(mDerek.selfForgedApplied, true);

    const mMikyai = Equip.computeEquipmentMetrics([{ id: armor.id, qty: 1, equipped: true, selfForged: false }], byId, { race: 'mikyai', gift: 2 });
    assert.equal(mMikyai.encReductionApplied, true);
    assert.equal(mMikyai.encumbrancePa, Math.max(0, armor.encombrement_pa - 1));
  });

  it('Combat Live : parité vtt-rules, seuils CAP/Létal, DOTs & reprise de souffle', () => {
    assert.equal(Live.LIVE_BODY_ZONES.length, 6);
    assert.equal(Live.LIVE_STATUS_PREJUDICIAL.length, 19);
    assert.equal(Live.LIVE_STATUS_BENEFICIAL.length, 7);
    assert.equal(Live.LIVE_STATUS_DOT.length, 4);

    const ev = Live.evaluateLiveBody({ head: 8, torso: 12 }, 8, 20, []);
    assert.equal(ev.traumaZones.length, 2);
    assert.equal(ev.traumaZones[0].shockDiff, 3);
    assert.equal(ev.traumaZones[1].shockDiff, 7);
    assert.equal(ev.isLethal, true);

    const s0 = Live.defaultLiveState(7, 1, 0);
    s0.dots = { Saignement: 2 };
    s0.statuses = ['Accéléré', 'Ralenti'];
    s0.pa = 1;
    const t = Live.tickLiveTurnStart(s0, { paBase: 7, capBase: 8 });
    assert.equal(t.dotDamage, 2);
    assert.equal(t.live.zones.torso, 2);
    assert.equal(t.live.dots.Saignement, 1);
    assert.equal(t.live.statuses.length, 0);
    assert.equal(t.live.pa, 7);

    const b = Live.takeLiveBreath({ ...s0, pa: 4, pe: 2 });
    assert.equal(b.ok, true);
    assert.equal(b.live.pa, 3);
    assert.equal(b.live.pe, 1);
  });
});

describe('character_sheet — Passerelle VTT Web v3 (vtt-rules + vtt_state)', () => {
  it('convertit une fiche v3 complète en pion VTT et préserve les champs dans sanitizeToken', () => {
    const objJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/appendice_objets.json'), 'utf8'));
    const armor = objJson.objets.find(o => o.emplacement === 'armure' && (o.protection || 0) >= 2 && (o.encombrement_pa || 0) >= 1);
    assert.ok(armor);

    const sheet = {
      v: 3,
      mode: 'evolution',
      name: 'Lyra d’Obsidienne',
      race: 'derek',
      gift: 0, // Ossature Dense +2 CAP
      attributes: { for: 4, agi: 3, con: 4, rap: 4, int: 5, cha: 2, ins: 3, mag: 3 },
      skills: ['skMagieElem-1', 'skMagieElem-2'],
      specializations: { martial: ['Garde Haute'], arcane: ['Éclair Arcanique'] },
      spells: [{ name: 'Lance de Givre', voie: 'Magie Élémentale', pa: 3 }],
      equipment: { items: [{ id: armor.id, qty: 1, equipped: true, selfForged: false }] },
      live: { pa: 6, pe: 1, freeReaction: false, zones: { head: 9 }, statuses: ['Concentré'], dots: { Saignement: 2 } }
    };

    const td = vttRules.sheetToTokenData(sheet, objJson.objets);
    assert.equal(td.sheetMode, 'evolution');
    assert.equal(td.capBonus, 2);
    assert.equal(td.cap, 10);
    assert.equal(td.maxPa, 11); // Max(3,5)+4+Min(2)=11
    assert.equal(td.pa, 6);
    assert.equal(td.pe, 1);
    assert.equal(td.armor, armor.protection);
    assert.equal(td.armorEnc, armor.encombrement_pa);
    assert.equal(td.spellRange, '3–9 c.');
    assert.equal(td.freeReactionUsed, true);
    assert.equal(td.spells.length, 1);
    assert.equal(td.specializations.length, 2);

    // evaluateBodyDamage tient compte de capBonus = +2 (cap = 10 -> dmg 9 pas encore choc)
    const evSafe = vttRules.evaluateBodyDamage(td);
    assert.equal(evSafe.cap, 10);
    assert.equal(evSafe.traumaZones.length, 0);

    // vtt_state.applyVttMutation (avec fromPjLink même côté joueur) préserve tous les nouveaux champs
    const st = vttState.createDefaultVttState('tbl_bridge');
    const mut = vttState.applyVttMutation(
      st,
      'vtt_token',
      { action: 'add', fromPjLink: true, token: td },
      { userId: 'u_p1', isGM: false }
    );
    assert.equal(mut.ok, true);
    const sanitized = st.scenes[0].tokens[0];
    assert.equal(sanitized.capBonus, 2);
    assert.equal(sanitized.sheetMode, 'evolution');
    assert.equal(sanitized.spellRange, '3–9 c.');
    assert.equal(sanitized.spells.length, 1);
    assert.deepEqual(sanitized.specializations, ['Garde Haute', 'Éclair Arcanique']);
  });
});

describe('character_sheet — Parité DOM & sync_fiche_pj.py --check', () => {
  it('maintient l’égalité stricte des IDs et la synchronisation fiche_pj.html ↔ livre_9.html#chap-33', () => {
    const out = execFileSync('python3', [path.join(ROOT, 'tools/sync_fiche_pj.py'), '--check'], { encoding: 'utf8' });
    assert.match(out, /SYNC_FICHE_PJ OK/);

    const ficheHtml = fs.readFileSync(path.join(ROOT, 'fiche_pj.html'), 'utf8');
    const livre9Html = fs.readFileSync(path.join(ROOT, 'livre_9.html'), 'utf8');
    assert.ok(ficheHtml.includes('js/tools.js?v=21'));
    assert.ok(livre9Html.includes('js/tools.js?v=21'));
    assert.ok(ficheHtml.includes('css/style.css?v=9'));
    assert.ok(livre9Html.includes('css/style.css?v=9'));
  });
});
