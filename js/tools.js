/**
 * SYSTÈME DE JEU RP — OUTILS INTERACTIFS (LIVRE IX)
 * Moteur logique : Fiche PJ, Atelier de Sorts (XP=PA), Lanceur de Dés & Critiques, Challenges
 */

let __toolsBooted = false;

// Source unique (RP-074/082) : les data/livre_N.json priment ; en cas
// d'échec de chargement (fichier local, hors-ligne), chaque module
// garde ses miroirs intégrés en repli, sans changer de comportement.
const CodexData = { l1: null, l2: null, l3: null, l4: null, l7: null, l10: null, obj: null };
window.CodexData = CodexData;

async function loadCodexData() {
    const urls = { l1: 'data/livre_1.json', l2: 'data/livre_2.json', l3: 'data/livre_3.json', l4: 'data/livre_4.json', l7: 'data/livre_7.json', l10: 'data/livre_10.json', obj: 'data/appendice_objets.json' };
    await Promise.all(Object.keys(urls).map(async (k) => {
        try {
            const r = await fetch(urls[k], { cache: 'no-store' });
            if (r.ok) CodexData[k] = await r.json();
        } catch (e) { /* repli miroirs intégrés */ }
    }));
}

function stripHtml(s) {
    const d = document.createElement('div');
    d.innerHTML = s || '';
    return (d.textContent || '').replace(/\s+/g, ' ').trim();
}

// 'd2' -> '1d2', '2d6' inchangé : forme canon des paliers (Livre II §6.1).
function normDe(s) {
    s = String(s || '').replace(/\s+/g, '');
    return /^\d/.test(s) ? s : '1' + s;
}

const SHEET_CORE8 = ['for', 'agi', 'con', 'rap', 'int', 'cha', 'ins', 'mag'];
const SHEET_V3_EXTRAS = ['xp', 'progress', 'specializations', 'spells', 'equipment', 'live'];

// Migration douce v1/v2 -> v3 (PJ-023) : pure, sans mutation de l'entrée.
function migrateSheetData(raw) {
    const src = (raw && typeof raw === 'object') ? raw : {};
    const out = {
        v: 3,
        name: src.name !== undefined ? String(src.name) : 'Nouveau héros',
        age: src.age !== undefined ? String(src.age) : '27',
        sexe: src.sexe !== undefined ? String(src.sexe) : 'M',
        monde: src.monde !== undefined ? String(src.monde) : 'Frontière Chaude',
        race: typeof src.race === 'string' && src.race ? src.race : 'humain',
        gift: (src.gift === 0 || src.gift) ? (parseInt(src.gift, 10) || 0) : 0,
        profile: (src.profile === 'hero' || src.profile === 'elite' || src.profile === 'sbire') ? src.profile : 'hero',
        pillarMajor: typeof src.pillarMajor === 'string' ? src.pillarMajor : 'for',
        pillarMinor: typeof src.pillarMinor === 'string' ? src.pillarMinor : 'con',
        attributes: {},
        vision: src.vision !== undefined ? String(src.vision) : '4',
        ouie: src.ouie !== undefined ? String(src.ouie) : '3',
        enfanceEpoque: /^E[0-5]$/.test(String(src.enfanceEpoque || '')) ? String(src.enfanceEpoque) : 'E2',
        enfance: src.enfance !== undefined ? String(src.enfance) : '2',
        metierEpoque: /^E[0-5]$/.test(String(src.metierEpoque || '')) ? String(src.metierEpoque) : 'E2',
        metier: (src.metier === 0 || src.metier === '0')
            ? '0'
            : ((parseInt(src.metier, 10) >= 1 && parseInt(src.metier, 10) <= 8) ? String(parseInt(src.metier, 10)) : '1'),
        evenement: (src.evenement === 0 || src.evenement) ? String(src.evenement) : '0',
        pureHistoryRoll: !!src.pureHistoryRoll,
        ancrage: src.ancrage !== undefined ? String(src.ancrage) : '',
        skills: Array.isArray(src.skills) ? src.skills.filter(s => typeof s === 'string') : []
    };
    if (typeof src._rev === 'number' && src._rev > 0) out._rev = src._rev;

    const rawAttrs = (src.attributes && typeof src.attributes === 'object') ? src.attributes : {};
    const numAttrs = {};
    for (const k of SHEET_CORE8) {
        const lo = (k === 'mag') ? 0 : 1;
        const parsed = parseInt(rawAttrs[k], 10);
        const def = (k === 'mag') ? 0 : 2;
        const val = Number.isFinite(parsed) ? Math.min(10, Math.max(lo, parsed)) : def;
        numAttrs[k] = val;
        out.attributes[k] = String(val);
    }

    if (!SHEET_CORE8.includes(out.pillarMajor)) out.pillarMajor = 'for';
    if (!SHEET_CORE8.includes(out.pillarMinor) || out.pillarMinor === out.pillarMajor) {
        out.pillarMinor = SHEET_CORE8.find(k => k !== out.pillarMajor) || 'con';
    }

    if (src.mode === 'creation' || src.mode === 'evolution') {
        out.mode = src.mode;
    } else {
        const sum8 = SHEET_CORE8.reduce((s, k) => s + numAttrs[k], 0);
        const hasHighSkill = out.skills.some(s => /-[456]$/.test(s)) || out.skills.length > 5;
        let isEvolved = hasHighSkill || SHEET_CORE8.some(k => numAttrs[k] > 5);
        if (!isEvolved) {
            if (out.profile === 'sbire') {
                isEvolved = SHEET_CORE8.some(k => numAttrs[k] > 3) || sum8 > 11;
            } else {
                const expectedSum = (out.profile === 'hero') ? 21 : 20;
                const secAbove3 = SHEET_CORE8.some(k => k !== out.pillarMajor && k !== out.pillarMinor && numAttrs[k] > 3);
                isEvolved = (sum8 > expectedSum) || secAbove3;
            }
        }
        out.mode = isEvolved ? 'evolution' : 'creation';
    }

    for (const ek of SHEET_V3_EXTRAS) {
        if (src[ek] && typeof src[ek] === 'object') {
            out[ek] = JSON.parse(JSON.stringify(src[ek]));
        }
    }
    return out;
}
window.CodexSheetMigrate = migrateSheetData;

// Helpers purs Magie & Arcanes (Livre IV §18–19, RP-137) — exposés pour les tests.
function computeSpellRange(mag, trainings) {
    const m = Math.max(0, parseInt(mag, 10) || 0);
    if (m <= 0) return 0;
    const tr = Math.max(0, parseInt(trainings, 10) || 0);
    return m + (m * tr);
}
function normalizeArcaneVoie(source) {
    const s = String(source || '');
    if (s.indexOf('Élémentale') >= 0 || s.indexOf('Elementale') >= 0) return 'Magie Élémentale';
    if (s.indexOf('Primale') >= 0) return 'Magie Primale';
    if (s.indexOf('Esprit') >= 0) return "Magie de l'Esprit";
    return s.replace(/\s*\([^)]*\)\s*$/, '').trim() || 'Magie';
}
function inferArcaneSpecPa(spec) {
    const ef = String((spec && spec.effets) || '');
    const mStart = /^\s*(?:Dépense\s+|Coût\s*:\s*)?(\d+)\s*PA\b/i.exec(ef);
    if (mStart) return mStart[1] + ' PA';
    const mZero = /(?:\(\s*0\s*PA\b|:\s*0\s*PA\b)/i.exec(ef);
    if (mZero) return '0 PA';
    if (/^\s*Passif\b/i.test(ef)) return '0 PA (Passif)';
    return '2 PA';
}
window.CodexArcanaHelpers = { computeSpellRange, normalizeArcaneVoie, inferArcaneSpecPa };

// Helpers purs Progression & XP (Livre I §5 · Audit F5) — exposés pour les tests.
function computeProgressCap(baseScore) {
    const base = Math.max(1, parseInt(baseScore, 10) || 1);
    return 5 + base;
}
function tickSkillProgress(entry, baseScore, step = 1) {
    const base = Math.max(1, parseInt(baseScore, 10) || 1);
    const cap = computeProgressCap(base);
    let ticks = Math.max(0, parseInt(entry && entry.ticks, 10) || 0);
    let linkedXp = Math.max(0, parseInt(entry && entry.linkedXp, 10) || 0);
    const delta = Math.max(1, parseInt(step, 10) || 1);
    if (linkedXp >= cap) {
        return { ticks: 0, linkedXp, gained: 0, capped: true };
    }
    ticks += delta;
    let gained = 0;
    while (ticks >= base && linkedXp < cap) {
        ticks -= base;
        linkedXp++;
        gained++;
    }
    if (linkedXp >= cap) ticks = 0;
    return { ticks, linkedXp, gained, capped: linkedXp >= cap };
}
function computeXpPurchasePlan(normalCost, eligibleLinkedMap, freeXp, otherLinkedMap) {
    const cost = Math.max(0, parseInt(normalCost, 10) || 0);
    let rem = cost;
    const spentLinked = {};
    const eligEntries = Object.entries(eligibleLinkedMap || {})
        .map(([k, v]) => [k, Math.max(0, parseInt(v, 10) || 0)])
        .filter(([, v]) => v > 0)
        .sort((a, b) => b[1] - a[1]);
    for (const [k, avail] of eligEntries) {
        if (rem <= 0) break;
        const take = Math.min(rem, avail);
        if (take > 0) {
            spentLinked[k] = take;
            rem -= take;
        }
    }
    const freeAvail = Math.max(0, parseInt(freeXp, 10) || 0);
    const spentFree = Math.min(rem, freeAvail);
    rem -= spentFree;

    const otherEntries = Object.entries(otherLinkedMap || {})
        .map(([k, v]) => [k, Math.max(0, parseInt(v, 10) || 0)])
        .filter(([, v]) => v > 0)
        .sort((a, b) => b[1] - a[1]);
    const totalCrossAvail = otherEntries.reduce((s, [, v]) => s + v, 0);
    const canCrossUnits = Math.min(rem, Math.floor(totalCrossAvail / 2));
    let crossNeed = canCrossUnits * 2;
    const spentCrossed = {};
    for (const [k, avail] of otherEntries) {
        if (crossNeed <= 0) break;
        const take = Math.min(crossNeed, avail);
        if (take > 0) {
            spentCrossed[k] = take;
            crossNeed -= take;
        }
    }
    const crossedUsed = canCrossUnits * 2;
    rem -= canCrossUnits;
    const linkedTotal = Object.values(spentLinked).reduce((s, v) => s + v, 0);
    return {
        ok: cost > 0 && rem === 0,
        normalCost: cost,
        remaining: rem,
        spentLinked,
        spentFree,
        spentCrossed,
        crossedUsed,
        totalSpent: linkedTotal + spentFree + crossedUsed
    };
}
function applyXpPurchasePlan(progressObj, xpObj, plan, label) {
    const progress = (progressObj && typeof progressObj === 'object') ? progressObj : {};
    const xp = (xpObj && typeof xpObj === 'object') ? xpObj : { free: 0, total: 0, log: [] };
    if (!plan || !plan.ok) return { progress, xp };
    for (const [k, amt] of Object.entries(plan.spentLinked || {})) {
        if (!progress[k]) progress[k] = { ticks: 0, linkedXp: 0 };
        progress[k].linkedXp = Math.max(0, (parseInt(progress[k].linkedXp, 10) || 0) - amt);
    }
    for (const [k, amt] of Object.entries(plan.spentCrossed || {})) {
        if (!progress[k]) progress[k] = { ticks: 0, linkedXp: 0 };
        progress[k].linkedXp = Math.max(0, (parseInt(progress[k].linkedXp, 10) || 0) - amt);
    }
    xp.free = Math.max(0, (parseInt(xp.free, 10) || 0) - (plan.spentFree || 0));
    xp.total = Math.max(0, (parseInt(xp.total, 10) || 0) + (plan.normalCost || 0));
    const parts = [];
    const lSum = Object.values(plan.spentLinked || {}).reduce((s, v) => s + v, 0);
    if (lSum > 0) parts.push(lSum + ' lié(s)');
    if (plan.spentFree > 0) parts.push(plan.spentFree + ' libre(s)');
    if (plan.crossedUsed > 0) parts.push(plan.crossedUsed + ' croisé(s)');
    if (!Array.isArray(xp.log)) xp.log = [];
    xp.log.unshift({
        at: new Date().toISOString().slice(0, 10),
        label: String(label || 'Achat XP'),
        normalCost: plan.normalCost,
        totalSpent: plan.totalSpent,
        detail: parts.join(' + ')
    });
    if (xp.log.length > 50) xp.log.length = 50;
    return { progress, xp };
}
window.CodexXpHelpers = { computeProgressCap, tickSkillProgress, computeXpPurchasePlan, applyXpPurchasePlan };

// Helpers purs Spécialisations Martiales & Profanes (Livre III §14 — 198 spés).
function normalizeMartialSkills(source) {
    const base = String(source || '').replace(/\s*\([^)]*\)\s*$/, '').trim();
    if (!base) return [];
    if (base === 'Armes Perçantes') return ['Armes Perçantes & Fines'];
    if (base === 'Artisanat') return ['Artisanat / Connaissance'];
    if (base === 'Ballistique') return ['Ballistique / Tir'];
    if (base === "Maniement d'Arme / Défense Corporelle") return ["Maniement d'Arme (Tranchantes / Contondantes)", 'Défense Corporelle'];
    if (base === "Maniement d'Arme") return ["Maniement d'Arme (Tranchantes / Contondantes)"];
    return [base];
}
function evaluateMartialSpecPrereqs(spec, trainedSet, acquiredSet) {
    const skills = normalizeMartialSkills(spec && spec.source);
    const skillTrained = skills.some(s => trainedSet && trainedSet.has(s));
    const parentName = (spec && spec.parente) || null;
    const parentOk = !parentName || !!(acquiredSet && acquiredSet.has(parentName));
    return { skills, skillTrained, parentName, parentOk, ok: skillTrained && parentOk };
}
window.CodexMartialSpecHelpers = { normalizeMartialSkills, evaluateMartialSpecPrereqs };

// Helpers purs Équipement, Armures & Encombrement (Livre VIII / Appendice C).
const WEAPON_CATS = new Set(['melee-lames', 'melee-choc', 'trait-jet', 'balistique', 'laser-energie', 'armes-lourdes']);
function computeEquipmentMetrics(invItems, catalogById, opts) {
    const items = Array.isArray(invItems) ? invItems : [];
    const byId = (catalogById && typeof catalogById.get === 'function')
        ? catalogById
        : new Map(Object.entries(catalogById || {}));
    const race = (opts && opts.race) || 'humain';
    const gift = (opts && typeof opts.gift === 'number') ? opts.gift : (parseInt(opts && opts.gift, 10) || 0);
    const naturalArmorSlashPierce = (race === 'mikyai' && gift === 0) ? 1 : 0;
    const encReduction = (race === 'mikyai' && gift === 2) ? 1 : 0;
    const derekMasterSmith = (race === 'derek' && gift === 2);

    let totalWeight = 0;
    let totalValueCe = 0;
    let rawEncumbrancePa = 0;
    let armorProtection = 0;
    let armorName = '';
    let armorCount = 0;
    let shieldParade = 0;
    let shieldName = '';
    let shieldAbsorption = 0;
    let fieldAbsorption = 0;
    let fieldName = '';
    let equippedWeaponsCount = 0;
    let selfForgedApplied = false;

    items.forEach(it => {
        if (!it || !it.id) return;
        const obj = byId.get(it.id);
        if (!obj) return;
        const qty = Math.max(1, parseInt(it.qty, 10) || 1);
        totalWeight += (Number(obj.poids_livres) || 0) * qty;
        totalValueCe += (Number(obj.prix_ce) || 0) * qty;
        if (!it.equipped) return;

        rawEncumbrancePa += Number(obj.encombrement_pa) || 0;
        if (WEAPON_CATS.has(obj.categorie)) equippedWeaponsCount++;

        if (obj.emplacement === 'armure') {
            armorCount++;
            let prot = Number(obj.protection) || 0;
            if (derekMasterSmith && it.selfForged) {
                prot += 1;
                selfForgedApplied = true;
            }
            if (prot >= armorProtection) {
                armorProtection = prot;
                armorName = obj.nom || '';
            }
        } else if (obj.emplacement === 'bouclier') {
            const par = Number(obj.bonus_parade) || 0;
            if (par >= shieldParade) {
                shieldParade = par;
                shieldName = obj.nom || '';
            }
            shieldAbsorption += Number(obj.absorption) || 0;
        } else if (obj.emplacement === 'champ') {
            const abs = Number(obj.absorption) || 0;
            if (abs >= fieldAbsorption) {
                fieldAbsorption = abs;
                fieldName = obj.nom || '';
            }
        }
    });

    const encumbrancePa = Math.max(0, rawEncumbrancePa - encReduction);
    return {
        totalWeight: Math.round(totalWeight * 10) / 10,
        totalValueCe: Math.round(totalValueCe),
        armorProtection,
        armorName,
        multipleArmors: armorCount > 1,
        naturalArmorSlashPierce,
        shieldParade,
        shieldName,
        totalAbsorption: shieldAbsorption + fieldAbsorption,
        fieldName,
        rawEncumbrancePa,
        encumbrancePa,
        encReductionApplied: rawEncumbrancePa > 0 && encReduction > 0,
        selfForgedApplied,
        equippedWeaponsCount
    };
}
function buildKitItems(preset) {
    if (!preset || !Array.isArray(preset.items)) return [];
    return preset.items
        .filter(it => it && it.id)
        .map(it => ({
            id: String(it.id),
            qty: Math.max(1, parseInt(it.qty, 10) || 1),
            equipped: !!it.equipe,
            selfForged: false
        }));
}
window.CodexEquipHelpers = { computeEquipmentMetrics, buildKitItems };

// =========================================================================
// CODEX V0.8+ HELPERS — MODE « JEU EN COURS » & COMBAT LIVE (Livre I §4 · Livre VI §23-24)
// =========================================================================
const LIVE_BODY_ZONES = [
    { id: 'head', label: 'Tête / Cou', effect: 'Étourdi (−1 ec sur tous les jets)', escalate: 'Sonné 1 tour (À Terre, aucune action)' },
    { id: 'torso', label: 'Torse / Dos', effect: 'Déstabilisé (−2 ec, rampant +1 PA/case)', escalate: 'Cumulable avec les autres états' },
    { id: 'lArm', label: 'Bras gauche', effect: 'Désarçonné / arme lâchée (ou −2 ec)', escalate: 'Membre inutilisable jusqu’à soin' },
    { id: 'rArm', label: 'Bras droit', effect: 'Désarçonné / arme lâchée (ou −2 ec)', escalate: 'Membre inutilisable jusqu’à soin' },
    { id: 'lLeg', label: 'Jambe gauche', effect: 'À Terre + Ralenti (+1 PA/case)', escalate: 'Immobilisé jusqu’à soin' },
    { id: 'rLeg', label: 'Jambe droite', effect: 'À Terre + Ralenti (+1 PA/case)', escalate: 'Immobilisé jusqu’à soin' }
];
const LIVE_STATUS_PREJUDICIAL = [
    'À Terre', 'Affaibli', 'Assourdi', 'Aveugle', 'Canon Entravé',
    'Confus', 'Déstabilisé', 'Dissimulé', 'Étourdi', 'Immobilisé',
    'Inconscient', 'Insensible', 'Paralysé', 'Paniqué', 'Ralenti',
    'Sonné', 'Somnolent', 'Souffrant', 'Surpris'
];
const LIVE_STATUS_BENEFICIAL = [
    'Accéléré', 'Camouflé', 'Concentré', 'En transe',
    'Fortifié', 'Invisible', 'Survolté'
];
const LIVE_STATUS_DOT = ['Saignement', 'En Feu', 'Empoisonné', 'Asphyxie'];

function cloneLiveState(raw) {
    const zIn = (raw && raw.zones && typeof raw.zones === 'object') ? raw.zones : {};
    const zones = {
        head: Math.max(0, parseInt(zIn.head, 10) || 0),
        torso: Math.max(0, parseInt(zIn.torso, 10) || 0),
        lArm: Math.max(0, parseInt(zIn.lArm, 10) || 0),
        rArm: Math.max(0, parseInt(zIn.rArm, 10) || 0),
        lLeg: Math.max(0, parseInt(zIn.lLeg, 10) || 0),
        rLeg: Math.max(0, parseInt(zIn.rLeg, 10) || 0)
    };
    const dots = {};
    if (raw && raw.dots && typeof raw.dots === 'object' && !Array.isArray(raw.dots)) {
        for (const name of LIVE_STATUS_DOT) {
            const v = Math.max(0, parseInt(raw.dots[name], 10) || 0);
            if (v > 0) dots[name] = v;
        }
    }
    const statuses = Array.isArray(raw && raw.statuses)
        ? Array.from(new Set(raw.statuses.map(s => String(s || '').trim()).filter(Boolean)))
        : [];
    const turnLog = Array.isArray(raw && raw.turnLog)
        ? raw.turnLog.map(x => String(x || '')).filter(Boolean).slice(0, 8)
        : [];
    return {
        pa: Math.max(0, parseInt(raw && raw.pa, 10) || 0),
        pe: Math.max(0, parseInt(raw && raw.pe, 10) || 0),
        miracle: Math.max(0, parseInt(raw && raw.miracle, 10) || 0),
        absorption: Math.max(0, parseInt(raw && raw.absorption, 10) || 0),
        freeReaction: raw && raw.freeReaction !== undefined ? !!raw.freeReaction : true,
        zones,
        statuses,
        dots,
        turnLog
    };
}

function defaultLiveState(paBase, mirBase, absMax) {
    return cloneLiveState({
        pa: paBase,
        pe: 0,
        miracle: mirBase,
        absorption: absMax,
        freeReaction: true,
        zones: {},
        statuses: [],
        dots: {},
        turnLog: []
    });
}

function evaluateLiveBody(zones, capBase, maxBase, statuses) {
    const cap = Math.max(1, parseInt(capBase, 10) || 1);
    const lethal = Math.max(1, parseInt(maxBase, 10) || 1);
    let total = 0;
    const traumaZones = [];
    for (let i = 0; i < LIVE_BODY_ZONES.length; i++) {
        const z = LIVE_BODY_ZONES[i];
        const dmg = Math.max(0, parseInt((zones && zones[z.id]) || 0, 10) || 0);
        total += dmg;
        if (dmg >= cap) {
            const excess = Math.max(0, dmg - cap);
            traumaZones.push({
                id: z.id,
                label: z.label,
                dmg,
                excess,
                shockDiff: 3 + excess,
                effect: z.effect,
                escalate: z.escalate
            });
        }
    }
    const isLethal = total >= lethal;
    const hasUnconscious = Array.isArray(statuses) && statuses.includes('Inconscient');
    let healthLabel = 'Indemne';
    if (isLethal || hasUnconscious) healthLabel = 'Hors combat';
    else if (traumaZones.length > 0 || total >= lethal * 0.65) healthLabel = 'Critique';
    else if (total >= Math.max(2, Math.ceil(lethal * 0.25))) healthLabel = 'Blessé';
    else if (total > 0) healthLabel = 'Égratigné';
    return {
        cap,
        lethal,
        total,
        totalDamage: total,
        traumaZones,
        isLethal,
        lethalReached: isLethal,
        healthLabel
    };
}

function tickLiveTurnStart(live, stats) {
    const next = cloneLiveState(live);
    const paBase = Math.max(1, parseInt(stats && stats.paBase, 10) || 1);
    const capBase = Math.max(1, parseInt(stats && stats.capBase, 10) || 1);
    const logs = [];
    let dotDamage = 0;
    let torsoShockDiff = 0;

    for (let i = 0; i < LIVE_STATUS_DOT.length; i++) {
        const name = LIVE_STATUS_DOT[i];
        const val = Math.max(0, parseInt(next.dots[name], 10) || 0);
        if (val > 0) {
            dotDamage += val;
            next.zones.torso += val;
            const nextVal = val - 1;
            if (nextVal > 0) next.dots[name] = nextVal;
            else delete next.dots[name];
            logs.push(`${name} : +${val} dmg Torse (passe à ${nextVal})`);
        }
    }
    if (dotDamage > 0 && next.zones.torso >= capBase) {
        torsoShockDiff = 3 + Math.max(0, next.zones.torso - capBase);
        logs.push(`Torse ≥ CAP (${next.zones.torso}/${capBase}) → Choc diff ${torsoShockDiff}`);
    }

    if (next.statuses.includes('Accéléré') && next.statuses.includes('Ralenti')) {
        next.statuses = next.statuses.filter(s => s !== 'Accéléré' && s !== 'Ralenti');
        logs.push('Annulation mutuelle : Accéléré ↔ Ralenti');
    }

    if (next.statuses.includes('Paralysé') || next.statuses.includes('Inconscient') || next.statuses.includes('Sonné')) {
        next.pa = 0;
        logs.push('Paralysé / Inconscient / Sonné : 0 PA ce tour');
    } else {
        let pa = paBase;
        if (next.statuses.includes('Accéléré')) { pa += 2; logs.push('Accéléré : +2 PA'); }
        if (next.statuses.includes('Étourdi')) { pa = Math.max(0, pa - 1); logs.push('Étourdi : −1 PA'); }
        next.pa = pa;
        logs.push('PA rechargés à ' + pa);
    }

    next.freeReaction = true;
    next.turnLog = logs.concat(next.turnLog).slice(0, 8);
    return { live: next, dotDamage, logs, paRestored: next.pa, torsoShockDiff };
}

function takeLiveBreath(live) {
    const next = cloneLiveState(live);
    if (next.pa < 1) return { ok: false, reason: 'Pas assez de PA (1 PA requis pour reprendre son souffle).', live: next };
    if (next.pe <= 0) return { ok: false, reason: 'Essoufflement déjà à 0 PE.', live: next };
    next.pa -= 1;
    next.pe -= 1;
    next.turnLog = ['Reprise de souffle : −1 PA → −1 PE (Livre I §4.2)'].concat(next.turnLog).slice(0, 8);
    return { ok: true, live: next };
}

window.CodexLiveHelpers = {
    LIVE_BODY_ZONES,
    LIVE_STATUS_PREJUDICIAL,
    LIVE_STATUS_BENEFICIAL,
    LIVE_STATUS_DOT,
    defaultLiveState,
    evaluateLiveBody,
    tickLiveTurnStart,
    takeLiveBreath
};

// =========================================================================
// CODEX CORE ENGINE — FORMULES PJ, 35 DONS & VALIDATEUR PUR (PJ-027)
// =========================================================================
const RACE_DATA = {
    humain: { label: 'Humain', sensMin: 3, magie: 'Impossible à Limitée', note: 'Polyvalent, sens min 3',
        gifts: ['Endurance Coloniale', 'Touche-à-tout', 'Instinct de Survie', 'Réseau Colonial', 'Sang-Froid'],
        giftNotes: ['+1 point de réserve d\u2019Essoufflement (au-delà de ta Constitution) ; ignore le climat léger (Livre II §8.1).', '+1 Bagage à la création (compétence non-magique).', '+2 Nature & Survie ; +1 Observation.', '+2 Communication (négocier, interroger) en zone civilisée ; 1 contact par station.', '1×/session : annule 1 Essoufflement ou ignore un échec de moral/peur.'] },
    derek: { label: 'Derek', sensMin: 3, magie: 'Limitée', note: 'Robuste des profondeurs, sens min 3',
        gifts: ['Ossature Dense', 'Sang des Profondeurs', 'Maître-Fondeur', 'Sens de la Pierre', 'Gueule de Granit'],
        giftNotes: ['+2 Encaissement ; -1 dégâts contondants et chutes.', 'Vision nocturne ; +2 Constitution vs froid, -2 dégâts de froid ; Aveugle 1 tour en entrant dans une lumière vive.', '+2 Forger (Artisanat) ; armure forgée par soi +1 protection.', 'Sent le danger de la roche à ~30 m (gaz, éboulement, poches) ; +2 Nature & Survie en souterrain.', '+2 Constitution vs gaz et poisons des mines ; apnée 4× CON tours.'] },
    taurien: { label: 'Taurien', sensMin: 3, magie: 'Normale', note: 'Sylvestre, affinité élémentaire, sens min 3',
        gifts: ['Accord Sylvestre', 'Grâce Féline', 'Sens des Flux', 'Pas Feuillu', 'Sève Vive'],
        giftNotes: ['-1 PA et +1 Magie Élémentale (terre/eau/vent/feu).', '+1 esquive en milieu naturel ; -2 dégâts de chute.', 'Sent eau/vie/magie à ~50 m (Observation) ; +2 Observation en nature, -2 en milieu pollué/artificiel.', '+2 discrétion en nature ; ignore les terrains difficiles naturels.', '1×/jour au contact du sol naturel : purge 1 Essoufflement ou 1 résiduel de 2 ou moins.'] },
    cleien: { label: 'Cléien', sensMin: 4, magie: 'Inhérente', note: 'Hypersensible arcanique, sens min 4',
        gifts: ['Sang-Chaud de Cléia', 'Résonance Arcanique', 'Fille du désert', 'Frugalité Cleyane', 'Silhouette Mineure'],
        giftNotes: ['-2 dégâts feu, résiduel En Feu -1 ; -1 Encaissement, +1 dégât de froid subi.', '+1 aux jets de Magie ; chaque réussite en Magie coche 2 cases de progression ; réussite critique en Magie coûte +1 Essoufflement.', '+2 Nature & Survie en aride ; -2 en clos/artificiel.', 'Besoins en eau/nourriture réduits de moitié ; +2 Constitution contre la privation.', '+1 en Discrétion et Esquive contre taille humaine et plus ; -1 dégât à Mains Nues et contact.'] },
    mikyai: { label: 'Mikyai', sensMin: 3, magie: 'Impossible à Limitée', note: 'Écailles renforcées, sens min 3',
        gifts: ['Écailles de Karkjiue', 'Régénération Karkjiue', 'Technicien-Guerrier', 'Armes Naturelles', 'Queue Préhensile'],
        giftNotes: ['+1 Armure naturelle contre tranchant/perforant ; +2 Encaissement ; +1 dégât froid subi.', '1×/combat : -1 valeur d\u2019un résiduel posé ; stoppe un Saignement de valeur 1 sans soin.', '+2 Armes Lourdes et r\u00e9paration imp\u00e9riale ; ignore 1 point d\u2019encombrement.', 'Griffes et crocs (2 dégâts, jamais désarmé) ; +1 Athlétisme pour grimper.', '3e main (5 kg max, pas d\u2019attaque) ; +1 Athl\u00e9tisme pour grimper/nager.'] },
    vardien: { label: 'Vardien / Frontalier', sensMin: 3, magie: 'Variable', note: 'Volonté d\u2019acier des bordures, sens min 3',
        gifts: ['Trempe des Bordures', 'Gueule des Mines', 'Système Récup', 'Ne Lâche Rien', 'Contrebandier'],
        giftNotes: ['+2 Intimidation, pour intimider comme pour résister ; +1 aux épreuves de moral et de peur.', '+2 Système Immunitaire (toxines, gaz, radiations faibles) ; réduit de 1 la valeur des résiduels Empoisonné et Asphyxie.', '+2 pour bricoler, récupérer et saboter ; réparations à moitié prix.', '1×/session : au Seuil Létal (CON × 5) sur un coup qui ne dépasse pas ton Encaissement, reste conscient et agis 1 tour en Dernier Souffle, sans son coût d\u2019Essoufflement.', '+2 Discrétion pour faux papiers et douanes ; 1 contact marché noir par zone.'] },
    nain: { label: 'Nain', sensMin: 3, magie: 'Limitée à Normale', note: 'Forgeron des crêtes, sens min 3',
        gifts: ['Mémoire des Cages', 'Sang des Forges', 'Oreille de la Surfréquence', 'Pas des Crêtes', 'Longue Mémoire'],
        giftNotes: ['-2 dégâts explosions et éboulements ; +2 Constitution contre projections et ondes de choc.', '+2 Constitution contre chaleur et fumées ; -1 dégât de feu ; ignore le climat chaud léger.', 'Sent la nytharite en résonance à ~50 m (Observation) ; +2 Observation arcanotech dissimulée/en panne/piégée.', '+2 Athlétisme en montagne ; ignore terrains escarpés, neige et glace.', '+2 Académie (histoire, métallurgie, généalogies) ; 1 contact érudit ou artisan par cité naine.'] }
};
const RACE_ALIASES = {};
function resolveRace(r) { return RACE_DATA[r] ? r : (RACE_ALIASES[r] || 'humain'); }

const ATTR_LABELS = { for: 'Force (FOR)', agi: 'Agilité (AGI)', con: 'Constitution (CON)', rap: 'Rapidité (RAP)', int: 'Intelligence (INT)', cha: 'Charisme (CHA)', ins: 'Instinct (INS)', mag: 'Magie (MAG)' };
const CORE7 = ['for', 'agi', 'con', 'rap', 'int', 'cha', 'ins'];
const CORE8 = ['for', 'agi', 'con', 'rap', 'int', 'cha', 'ins', 'mag'];
const DIE_LADDER = ['1d2', '1d4', '1d6', '1d8', '1d10', '1d12', '2d6', '2d8', '2d10', '2d12', '2d12+10'];

function dieForValue(v) {
    const M = CodexData.l2 && CodexData.l2.mecaniques;
    if (M && M.crans_base) {
        for (const r of M.crans_base) {
            if (v <= r.tranche[1]) return normDe(r.de_sans_entrainement);
        }
        const last = M.crans_base[M.crans_base.length - 1];
        return normDe(last.de_sans_entrainement);
    }
    if (v <= 2) return '1d2'; if (v <= 4) return '1d4'; if (v <= 6) return '1d6'; if (v <= 8) return '1d8'; return '1d10';
}

function stepDie(die, steps) {
    let i = DIE_LADDER.indexOf(die);
    if (i < 0) i = 0;
    return DIE_LADDER[Math.min(DIE_LADDER.length - 1, i + Math.max(0, steps))];
}

function baseCrans(score) {
    if (score >= 9) return 4;
    if (score >= 7) return 3;
    if (score >= 5) return 2;
    if (score >= 3) return 1;
    return 0;
}

function skillBaseScore(attrList, ext) {
    const nums = (attrList || []).map(k => ext[k]).filter(v => typeof v === 'number' && !isNaN(v));
    if (!nums.length) return 0;
    return Math.ceil(nums.reduce((a, b) => a + b, 0) / nums.length);
}

function giftMechanics(race, gi) {
    const r = resolveRace(race);
    const idx = Math.max(0, parseInt(gi, 10) || 0);
    if ((r === 'derek' && idx === 0) || (r === 'mikyai' && idx === 0)) return { pa: 0, cap: 2, ess: 0, bagage: 0 };
    if (r === 'cleien' && idx === 0) return { pa: 0, cap: -1, ess: 0, bagage: 0 };
    if (r === 'taurien' && idx === 0) return { pa: -1, cap: 0, ess: 0, bagage: 0 };
    if (r === 'humain' && idx === 0) return { pa: 0, cap: 0, ess: 1, bagage: 0 };
    if (r === 'humain' && idx === 1) return { pa: 0, cap: 0, ess: 0, bagage: 1 };
    return { pa: 0, cap: 0, ess: 0, bagage: 0 };
}

function computeBagagePure(race, giftIdx, pureRoll) {
    const mech = giftMechanics(race, giftIdx);
    return Math.min(5, 3 + mech.bagage + (pureRoll ? 1 : 0));
}

function computeDerivedPj(eff, race, giftIdx, profile) {
    const safe = {};
    for (const k of CORE8) safe[k] = parseInt(eff && eff[k], 10) || (k === 'mag' ? 0 : 1);
    const paAttrs = safe.mag > 0 ? CORE8 : CORE7;
    const minCore = Math.min(...paAttrs.map(k => safe[k]));
    const mech = giftMechanics(race, giftIdx);
    const paBase = Math.max(1, Math.max(safe.agi, safe.int) + safe.rap + minCore + mech.pa);
    const capBase = Math.max(1, safe.con * 2 + mech.cap);
    const maxBase = safe.con * 5;
    const essBase = safe.con + mech.ess;
    const initVals = [['RAP', safe.rap], ['AGI', safe.agi], ['INT', safe.int]];
    initVals.sort((a, b) => b[1] - a[1]);
    const initiative = dieForValue(initVals[0][1]) + ' (' + initVals[0][0] + ' ' + initVals[0][1] + ')';
    const miracle = (profile === 'sbire') ? 0 : 1;
    return { eff: safe, mech, minCore, paBase, capBase, maxBase, essBase, initiative, miracle };
}

function validateSheetBudget(opts) {
    const o = opts || {};
    const sheetMode = o.sheetMode === 'evolution' ? 'evolution' : 'creation';
    const profile = o.profile || 'hero';
    const race = resolveRace(o.race || 'humain');
    const giftIdx = Math.max(0, parseInt(o.giftIdx, 10) || 0);
    const mech = giftMechanics(race, giftIdx);
    const pureHistoryRoll = !!o.pureHistoryRoll;
    const bagage = (o.bagage !== undefined) ? o.bagage : computeBagagePure(race, giftIdx, pureHistoryRoll);
    const eff = o.eff || {};
    const pillarMajor = o.pillarMajor || 'for';
    const pillarMinor = o.pillarMinor || 'con';

    const errors = [];
    let budgetTotal = 0;
    const ptsUsed = CORE8.reduce((s, k) => s + (parseInt(eff[k], 10) || 0), 0);
    let expected = '';

    if (sheetMode === 'evolution') {
        expected = 'Mode Évolution en jeu : attributs 1–10 (N ➔ N+1 = (N+1) XP), entraînements libres (5 XP / 10 croisé), cases 4–6 débloquées dès 2d6 (Livre I §5 & Livre II §6.1).';
    } else if (profile === 'sbire') {
        budgetTotal = 11;
        expected = 'Sbire : 11 pts sur les 8 caractéristiques (Magie 0–3, autres 1–3).';
        for (const k of CORE7) {
            if (eff[k] < 1 || eff[k] > 3) errors.push(ATTR_LABELS[k] + ' doit être entre 1 et 3 (sbire).');
        }
        if (eff.mag < 0 || eff.mag > 3) errors.push('Magie (MAG) doit être entre 0 et 3 (sbire).');
        if (ptsUsed !== budgetTotal) errors.push('Total : ' + ptsUsed + '/' + budgetTotal + ' pts (écart ' + (ptsUsed - budgetTotal > 0 ? '+' : '') + (ptsUsed - budgetTotal) + ').');
    } else {
        const isHero = (profile === 'hero');
        const pilMajVal = isHero ? 5 : 4, pilMinVal = 4;
        const secBudget = 12;
        budgetTotal = pilMajVal + pilMinVal + secBudget;
        const others = CORE8.filter(k => k !== pillarMajor && k !== pillarMinor);
        expected = (isHero ? 'Héros PJ : pilier ' + pillarMajor.toUpperCase() + ' = 5, pilier ' + pillarMinor.toUpperCase() + ' = 4, puis exactement 12 pts dans les 6 autres (1–3 chacun, Magie 0–3).'
                          : 'Élite : piliers ' + pillarMajor.toUpperCase() + ' = 4 et ' + pillarMinor.toUpperCase() + ' = 4, puis exactement 12 pts dans les 6 autres (1–3 chacun, Magie 0–3).');
        if (pillarMajor === pillarMinor) errors.push('Les deux piliers doivent être deux attributs différents.');
        if (eff[pillarMajor] !== pilMajVal) errors.push('Pilier majeur ' + pillarMajor.toUpperCase() + ' : attendu ' + pilMajVal + ', actuel ' + eff[pillarMajor] + '.');
        if (eff[pillarMinor] !== pilMinVal) errors.push('Pilier mineur ' + pillarMinor.toUpperCase() + ' : attendu ' + pilMinVal + ', actuel ' + eff[pillarMinor] + '.');
        for (const k of others) {
            const lo = (k === 'mag') ? 0 : 1;
            if (eff[k] < lo || eff[k] > 3) errors.push(ATTR_LABELS[k] + ' (secondaire) doit être entre ' + lo + ' et 3 à la création, actuel ' + eff[k] + '.');
        }
        const othersSum = others.reduce((s, k) => s + (parseInt(eff[k], 10) || 0), 0);
        if (othersSum !== secBudget) errors.push('Secondaires : ' + othersSum + '/' + secBudget + ' pts (écart ' + (othersSum - secBudget > 0 ? '+' : '') + (othersSum - secBudget) + ').');
    }

    const checkedCount = parseInt(o.checkedCount, 10) || 0;
    const arcaneChecked = parseInt(o.arcaneChecked, 10) || 0;
    const arcaneSpecsCount = parseInt(o.arcaneSpecsCount, 10) || 0;
    if ((eff.mag || 0) <= 0 && arcaneChecked > 0) {
        errors.push('Voie arcanique entraînée avec Magie à 0 : décochez les voies arcaniques ou placez au moins 1 pt en Magie (Livre IV §18).');
    }
    if ((eff.mag || 0) <= 0 && arcaneSpecsCount > 0) {
        errors.push('Spécialisation(s) arcanique(s) sur la fiche avec Magie à 0 : placez au moins 1 pt en Magie ou retirez-les (Livre IV §18–19).');
    }

    const extSens = { ...eff, vision: parseInt(o.vision, 10) || 3, ouie: parseInt(o.ouie, 10) || 3 };
    const over3Checks = Array.isArray(o.over3Checks) ? o.over3Checks : [];
    for (const sk of over3Checks) {
        if (!sk) continue;
        let sScore = (sk.sScore !== undefined) ? sk.sScore : skillBaseScore(sk.attrs || [], extSens);
        if (sk.mag && extSens.mag > 0) sScore = Math.max(sScore, extSens.mag);
        if (baseCrans(sScore) + 3 < 6) {
            errors.push((sk.name || 'Compétence') + ' : cases 4–6 cochées sans prérequis 2d6 (base ≥ 5 requise avec 3 entraînements, Livre II §6.1).');
        }
    }

    if (sheetMode === 'creation') {
        if (checkedCount > bagage) {
            errors.push('Bagage de création dépassé : ' + checkedCount + '/' + bagage + ' cases cochées (décochez ' + (checkedCount - bagage) + ' case(s), Livre I Étape 6).');
        }
        if (mech.bagage > 0 && arcaneChecked > Math.max(0, bagage - mech.bagage)) {
            errors.push('Le +1 Bagage du don Humain Touche-à-tout doit porter sur une compétence non-magique (Livre I §2.2).');
        }
        if (pureHistoryRoll && o.metierValue === '0') {
            errors.push('Tirage historique pur (+1 Bagage) : exige Enfance (d6) et Métier (d8) tirés au hasard (Livre I Étape 6 / Livre VII §26).');
        }
    }

    return {
        valid: errors.length === 0,
        errors,
        budgetTotal,
        ptsUsed,
        ptsRemaining: budgetTotal - ptsUsed,
        expected
    };
}

window.CodexSheetCore = {
    CORE7,
    CORE8,
    ATTR_LABELS,
    DIE_LADDER,
    RACE_DATA,
    RACE_ALIASES,
    resolveRace,
    dieForValue,
    stepDie,
    baseCrans,
    skillBaseScore,
    giftMechanics,
    computeBagage: computeBagagePure,
    computeDerivedPj,
    validateSheetBudget
};

async function bootTools() {
    if (__toolsBooted) return;
    __toolsBooted = true;
    try { await loadCodexData(); } catch (e) { /* repli miroirs intégrés */ }
    initCharacterSheet();
    initSpellWorkshop();
    initDiceRoller();
    initChallengeResolver();
    initClairsentienceSimulator();
    if (window.initFabrique) { try { initFabrique(); } catch (e) { /* atelier indisponible */ } }
}
window.bootTools = bootTools;

document.addEventListener('DOMContentLoaded', () => {
    // Livre IX : contenu rendu en async par js/livre.js -> boot après rendu.
    // Page statique (fiche_pj) : les outils sont déjà dans le DOM.
    if (document.getElementById('lxContenu')) return;
    bootTools();
});

// Toast notification helper
function showToast(msg) {
    let toast = document.getElementById('toolToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toolToast';
        toast.className = 'toast-msg';
        document.body.appendChild(toast);
    }
    toast.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 14 14"/></svg> <span>${msg}</span>`;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2800);
}

/* ==========================================================================
   MODULE 1 : GÉNÉRATEUR DE FICHE DE PERSONNAGE DYNAMIQUE
   ========================================================================== */
function initCharacterSheet() {
    const raceSelect = document.getElementById('csRace');
    const profileSelect = document.getElementById('csProfile');
    const nameInput = document.getElementById('csName');
    const ageInput = document.getElementById('csAge');
    const sexeSelect = document.getElementById('csSexe');
    const mondeInput = document.getElementById('csMonde');
    const giftSelect = document.getElementById('csGift');
    const pillarMajorSelect = document.getElementById('csPillarMajor');
    const pillarMinorSelect = document.getElementById('csPillarMinor');
    const pillarsRow = document.getElementById('csPillarsRow');
    const enfanceEpoqueSelect = document.getElementById('csEnfanceEpoque');
    const enfanceSelect = document.getElementById('csEnfance');
    const metierEpoqueSelect = document.getElementById('csMetierEpoque');
    const metierSelect = document.getElementById('csMetier');
    const evenementSelect = document.getElementById('csEvenement');
    const ancrageInput = document.getElementById('csAncrage');
    const visionInput = document.getElementById('csVision');
    const ouieInput = document.getElementById('csOuie');
    const pureHistoryRollCheck = document.getElementById('csPureHistoryRoll');
    const modeCreationBtn = document.getElementById('csModeCreation');
    const modeEvolutionBtn = document.getElementById('csModeEvolution');
    let sheetMode = 'creation';
    let sheetExtras = {};

    const attrInputs = {
        for: document.getElementById('attrFor'),
        agi: document.getElementById('attrAgi'),
        con: document.getElementById('attrCon'),
        rap: document.getElementById('attrRap'),
        int: document.getElementById('attrInt'),
        cha: document.getElementById('attrCha'),
        ins: document.getElementById('attrIns'),
        mag: document.getElementById('attrMag')
    };

    const vitals = {
        pa: document.getElementById('vitalPa'),
        cap: document.getElementById('vitalCap'),
        max: document.getElementById('vitalMax'),
        ess: document.getElementById('vitalEss'),
        effortMax: document.getElementById('vitalEffortMax'),
        trainedCount: document.getElementById('vitalTrainedCount'),
        ptsLeft: document.getElementById('csPointsLeft')
    };

    if (!raceSelect || !attrInputs.for) return;

    // DONNÉES CANON (Livre I §2.2) : RACE_DATA / RACE_ALIASES / resolveRace / CORE7 / CORE8
    // sont définis au niveau module et exposés sur window.CodexSheetCore.

    // Tables d'historique (Livre VII, chap. 26-29) — libellés courts pour le créateur.
    const EPOQUES_ENFANCE = ['E0', 'E1', 'E2', 'E3', 'E4', 'E5'];
    const ENFANCES_PAR_EPOQUE = {
        E0: [
            { n: 'Clan & Tribu', d: "Sang des anciens : +2 Intuition (hostilité d'un groupe, assemblée) ; 1 contact clanique narratif." },
            { n: 'Piste & Gibier', d: "Enfant de la chasse : +2 Discrétion en milieu sauvage ou naturel uniquement." },
            { n: 'Grottes & Falaises', d: "Grimpeur des pierres : +2 Athlétisme (escalade, obstacles) en terrain rocheux ou souterrain." },
            { n: 'Nomades & Steppes', d: "Marcheur des saisons : +2 Nature & Survie (orientation, abris, météo) en milieu sauvage." },
            { n: 'Taille & Bronze', d: "Mains du foyer : +2 Artisanat / Connaissance (outils rudimentaires : pierre, bois, os, cuir, bronze)." },
            { n: 'Herbes & Foyer', d: "Enfant du guérisseur : +2 Premiers Soins (soins de fortune et remèdes naturels hors structure médicale)." }
        ],
        E1: [
            { n: 'Forge & Guilde', d: "Apprenti du marteau : +2 Artisanat / Connaissance dans 1 métier d'atelier au choix." },
            { n: 'Ruelles & Faubourgs', d: "Enfant des halles : +2 Subterfuge Manuel (pickpocket, crochetage mécanique, escamotage) en urbain/foule." },
            { n: 'Glèbe & Lisière', d: "Enfant du terroir : +2 Endurance Physique (marches prolongées, charges lourdes, effort continu)." },
            { n: 'Foire & Caravane', d: "Enfant des routes : +2 Communication (marchandage, rumeurs, contrôles) en lieu de commerce ou passage." },
            { n: 'Abbaye & Scriptorium', d: "Novice des parchemins : +2 Académie dans 1 domaine au choix (aucun entraînement gratuit)." },
            { n: 'Donjon & Remparts', d: "Page de garnison : +2 Observation (guet, approche, brèche) depuis un poste ou place fortifiée." }
        ],
        E2: [
            { n: 'Ports & Entrepôts', d: "Gamin des quais : +2 Subterfuge Manuel en milieu industriel ou confiné ; ignore les malus d'exiguïté." },
            { n: 'Rues & Bas-fonds', d: "Gamin des toits : +2 Observation (embuscades, filatures, planques) en milieu urbain uniquement." },
            { n: 'Ferme & Frontière', d: "Enfant des confins : +2 Nature & Survie (orientation, abris, météo) en milieu rural ou sauvage." },
            { n: 'Quartier & Foyer', d: "Enfant du bloc : +2 Intuition (hostilité d'un groupe, ambiance d'une rue/assemblée) ; 1 contact local narratif." },
            { n: 'Cité & École', d: "Enfant instruit : +2 Académie dans 1 domaine au choix (aucun entraînement gratuit)." },
            { n: 'Caserne & Ordre', d: "Enfant de troupe : +2 Athlétisme (franchissement, marches forcées, portage) + discipline." }
        ],
        E3: [
            { n: 'Soutes & Docks', d: "Enfant de station : +2 Subterfuge Manuel en milieu confiné (vaisseau, station, souterrain) ; ignore exiguïté." },
            { n: 'Dôme & Terraformation', d: "Enfant de colonie : +2 Système Immunitaire (poussières, air vicié, faibles radiations) en milieu hostile/confiné." },
            { n: 'Pont & Navette', d: "Né dans le vide : +2 Acrobatie en faible gravité, apesanteur ou sur surface instable." },
            { n: 'Mégacité & Bas-niveaux', d: "Enfant des néons : +2 Ingénierie & Arcanotech sur systèmes électroniques ou cybernétiques courants." },
            { n: 'Convoi & Astroport', d: "Enfant des lignes stellaires : +2 Communication (négocier, douanes, infos de quai) en port ou astroport." },
            { n: 'Écoute & Passerelle', d: "Enfant de quart : +2 Écoute (bruits mécaniques, pas, fréquences, murmures) en intérieur clos ou technique." }
        ],
        E4: [
            { n: 'Arcs de Dyson', d: "Enfant des mégastructures : +2 Observation (orientation, repérage spatial) en milieu artificiel complexe." },
            { n: 'Relais & Portails', d: "Enfant du transit : +2 Conduite & Pilotage (navette, véhicule rapide ou appareil de transit, 1 catégorie)." },
            { n: 'Atelier de Nytharite', d: "Apprenti arcanotech : +2 Ingénierie & Arcanotech sur appareils arcanotech (aucun accès à la 5e Force)." },
            { n: 'Cuves & Bio-sanctuaire', d: "Enfant des bassins : +2 Premiers Soins (stabilisation d'urgence, triage avancé, équipement médical)." },
            { n: 'Enclave & Protocole', d: "Enfant des maisons stellaires : +2 Leadership (coordonner sous pression, crise, protocole)." },
            { n: 'Ombres de la Sphère', d: "Passager clandestin : +2 Discrétion face aux capteurs, caméras et systèmes de surveillance." }
        ],
        E5: [
            { n: 'Jardins de Post-Matière', d: "Enfant des formes : +2 Acrobatie en terrain altéré, instable, gravité anormale ou géométrie changeante." },
            { n: 'Marges du Continuum', d: "Enfant des plis : +2 Intuition (anomalies physiques/temporelles, illusions, intentions ; aucune clairsentience)." },
            { n: 'Observatoire des Trames', d: "Apprenti indexeur : +2 Penser / Stratégie (analyser un système complexe, anticiper un plan)." },
            { n: 'Voile & Silence', d: "Enfant hors-temps : +2 Discrétion (effacer ses traces, échapper à une détection active)." },
            { n: 'Chœur & Concile', d: "Enfant des Élianes : +2 Communication (diplomatie interculturelle, protocoles étrangers)." },
            { n: 'Bastion des Lois', d: "Enfant des forges de réalité : +2 Endurance Physique face aux environnements éprouvants et efforts soutenus." }
        ]
    };
    const ENFANCES = ENFANCES_PAR_EPOQUE.E2.map(e => ({ ...e }));
    function currentEnfanceEpoque() {
        const v = enfanceEpoqueSelect ? enfanceEpoqueSelect.value : 'E2';
        return ENFANCES_PAR_EPOQUE[v] ? v : 'E2';
    }
    function currentEnfances() {
        return ENFANCES_PAR_EPOQUE[currentEnfanceEpoque()] || ENFANCES;
    }
    const METIERS_PAR_EPOQUE = {
        E0: [
            { n: 'Chasseur de Traque', d: 'Nature & Survie (traque de gibier) & Ballistique / Tir (arc, fronde ou javelot) ; Pièges, collets, sagaies ou arc de chasse personnel ; Territoire disputé : clan rival ou proie taboue' },
            { n: 'Guerrier Tribal', d: "Maniement d'Arme (lance, hache ou massue) & Intimidation (posture de guerre) ; Arme de bronze ou d'obsidienne + bouclier de peau ; Serment de sang : appelé à défendre le clan au premier signal" },
            { n: 'Guérisseur des Herbes', d: "Premiers Soins (plaies, fractures) & Nature & Survie (plantes médicinales) ; Bourse de simples, onguents et remèdes courants ; Tabou du soin : ne jamais refuser d'aider un blessé qui demande refuge" },
            { n: 'Tailleur & Fondeur', d: "Artisanat / Connaissance (pierre, os, cuir ou bronze) & Endurance Physique (travaux de forge/taille) ; Trousse d'outils bruts (percuteurs, moules, lames) ; Commande du chef : arme rituelle ou outils promis avant la saison" },
            { n: 'Éclaireur des Confins', d: "Observation (repérer pistes et embuscades) & Discrétion (milieu naturel) ; Manteau de camouflage, gourdes et matériel de bivouac ; Route secrète : vous connaissez un passage que d'autres veulent arracher" },
            { n: 'Conteur & Gardien', d: 'Intuition (lire les intentions) & Communication (récit, arbitrage, palabre) ; Bâton ou parure de mémoire + accueil dans les clans amis ; Mémoire sacrée : un secret tribal vous est confié sous peine de bannissement' },
            { n: 'Troc & Caravane', d: "Communication (troc et échange) & Endurance Physique (marches de portage) ; Lot de marchandises rares (sel, ambre, silex) + 1 contact de troc ; Dette d'échange : un clan attend sa contrepartie avant l'hiver" },
            { n: 'Chef de Meute', d: 'Leadership (mener chasse ou défense) & Athlétisme (franchissement, course en terrain brut) ; Totem ou insigne de rang + respect des guerriers de son groupe ; Responsabilité du clan : vies perdues ou rival qui conteste votre autorité' }
        ],
        E1: [
            { n: "Homme d'Armes", d: "Maniement d'Arme (1 arme réglementaire) & Observation (guet et garde) ; Armure légère de garnison (Livre VIII) ou accès à l'armurerie du seigneur ; Service de ban : rappelable par votre suzerain ou capitaine en cas de guerre" },
            { n: 'Apothicaire', d: "Premiers Soins (chirurgie de terrain) & Artisanat / Connaissance (pharmacopée et onguents) ; Coffret d'apothicaire et stock de remèdes courants ; Clientèle trouble : on paie en silence pour des remèdes ou antidotes discrets" },
            { n: 'Forgeron & Maître-Artisan', d: 'Artisanat / Connaissance (1 métier de guilde : forge, charpente, armurerie) & Endurance Physique (effort prolongé) ; Établi et outils de maître de guilde ; Commande seigneuriale : délai strict ou cotisation de guilde en retard' },
            { n: 'Veneur & Pisteur', d: 'Nature & Survie (traque) & Ballistique / Tir (arc ou arbalète) ; Arc ou arbalète de chasse, pièges et droit de passage forestier ; Droit de chasse : garde-chasse hostile, quota ou braconnage passé' },
            { n: 'Marchand de Guilde', d: 'Communication (négocier) & Intuition (évaluer une offre ou un faux) ; Patente de commerce + 1 contact marchand en ville ; Dette de comptoir ou concurrent de guilde acharné' },
            { n: 'Scribe & Érudit', d: 'Académie (1 domaine : droit, histoire, héraldique, théologie) & Observation (repérer un détail ou un faux) ; Accès à un scriptorium ou une bibliothèque seigneuriale ; Censure : textes interdits ou protecteur exigeant une enquête discrète' },
            { n: 'Espion & Coupe-Bourse', d: 'Discrétion (filature, intrusion) & Subterfuge Manuel (crochetage, escamotage) ; Faux sceaux ou sauf-conduits + 1 planque sûre en faubourg ; Ancien commanditaire : connaît votre vrai visage et peut exiger 1 service' },
            { n: 'Capitaine & Héraut', d: "Leadership (commander en ligne) & Intimidation (imposer l'ordre) ; Bannière ou chevalière de grade + 1 contact noble ou militaire ; Honneur entaché : siège perdu, duel en suspens ou disgrâce possible" }
        ],
        E2: [
            { n: 'Milicien', d: 'Ballistique / Tir (1 arme réglementaire) & Observation (vigilance) ; Armure légère réglementaire (Livre VIII) ou accès armurerie ; Autorité de réserve : rappelable en cas de crise' },
            { n: 'Médic', d: 'Premiers Soins (urgence) & Observation (triage) ; Trousse de soin complète personnelle ; Serment : ne jamais abandonner un blessé conscient' },
            { n: 'Mécano', d: "Ingénierie & Arcanotech (réparation mécanique/électrique) & Subterfuge Manuel (dépannage) ; Caisse à outils personnelle ; Dette d'atelier (loyer ou emprunt en cours)" },
            { n: 'Pilote & Chauffeur', d: 'Conduite & Pilotage (1 catégorie : routier, aérien, naval) & Observation (navigation) ; Permis + 1 contact garage, port ou aérodrome ; Crédit sur un véhicule, ou ancien employeur exigeant' },
            { n: 'Négociant', d: 'Communication (négocier) & Intuition (évaluer une offre) ; 1 contact commercial + licence de commerce ; Dette en cours ou concurrent hostile nommé' },
            { n: 'Infiltré', d: 'Discrétion (intrusion, filature) & Communication (couverture et mensonge) ; Faux papiers + 1 planque sûre ; Ancien commanditaire : peut exiger 1 service' },
            { n: 'Archiviste', d: "Académie (1 domaine) & Observation (repérer détails et incohérences) ; Accès à un fonds d'archives ou bases de données ; Censure : dossiers classifiés, recherches surveillées" },
            { n: 'Officier', d: 'Leadership (commandement) & Intimidation (discipline et autorité) ; Insigne + 1 contact hiérarchique ; Responsabilité : unité perdue, enquête interne ou disgrâce possible' }
        ],
        E3: [
            { n: 'Fusilier Orbital', d: 'Ballistique / Tir (1 arme réglementaire ou embarquée) & Endurance Physique (combinaison lourde, gravité variable) ; Armure légère réglementaire (Livre VIII) ou accès armurerie de bord ; Contrat de sécurité : rappelable par la flotte ou la corporation' },
            { n: 'Médecin de Bord', d: 'Médecine Avancée (soins de bord, implants courants) & Premiers Soins (urgence en milieu confiné) ; Mallette médicale de bord et diagnostics portables ; Protocole sanitaire : quarantaine ou serment de prise en charge' },
            { n: 'Ingénieur de Coque', d: "Ingénierie & Arcanotech (réacteurs, systèmes embarqués) & Subterfuge Manuel (dépannage d’urgence) ; Trousse d'outillage orbital et scanner de diagnostic ; Dette de chantier naval ou panne majeure encore sur votre dossier" },
            { n: 'Pilote Stellaire', d: 'Conduite & Pilotage (navette ou vaisseau) & Observation (navigation et capteurs) ; Licence de vol + 1 contact astroport ; Crédit sur un vaisseau ou armateur exigeant' },
            { n: 'Prospecteur Planétaire', d: "Nature & Survie (1 milieu extrême) & Endurance Physique (efforts prolongés sous combinaison) ; Équipement d'exploration et survie complet ; Contrat d'exclusivité : part fixe due à un commanditaire" },
            { n: 'Courtier de Fret', d: 'Communication (négocier cargaisons et douanes) & Intuition (déceler une fraude) ; Licence de transit + 1 contact commercial en astroport ; Dettes portuaires ou cartel concurrent nommé' },
            { n: 'Opérateur Fantôme', d: 'Discrétion (échapper aux caméras et rondes) & Ingénierie & Arcanotech (contournement électronique/cyber) ; Identifiants falsifiés + 1 planque en bas-niveau ; Ancien client corporatiste : détient un levier et peut exiger 1 service' },
            { n: 'Commandant de Quart', d: "Leadership (équipage sous crise) & Penser / Stratégie (manœuvres et gestion d'urgence) ; Insigne de passerelle + 1 contact dans la flotte ; Responsabilité de bord : perte d'équipage ou commission d'enquête" }
        ],
        E4: [
            { n: 'Sentinelle de Portail', d: "Ballistique / Tir (1 arme arcanotech ou à faisceau) & Observation (contrôle de transit et menaces) ; Armure légère réglementaire (Livre VIII) ou accréditation d'armurerie de secteur ; Autorité de secteur : mobilisable en cas de brèche de portail" },
            { n: 'Bio-Régénérateur', d: 'Médecine Avancée (cuves arcaniques, traumatismes lourds) & Système Immunitaire (protocoles de prophylaxie) ; Accès à un module de soin avancé et mallette de terrain ; Charte médicale : interdit de laisser mourir un sujet récupérable' },
            { n: 'Ingénieur Nytharite', d: 'Ingénierie & Arcanotech (réglage, stabilisation de cristaux) & Observation (détecter une surcharge) ; Valise de calibration arcanotech (aucun accès à la 5e Force) ; Brevet ou cargaison de nytharite perdue sous votre responsabilité' },
            { n: 'Navigateur de Transit', d: "Conduite & Pilotage (vecteurs rapides ou appareils de transit) & Penser / Stratégie (calcul de trajectoires) ; Licence de relais + 1 contact d'anneau de portail ; Concession de ligne : dette de transit ou syndicat de pilotes" },
            { n: 'Émissaire de Secteur', d: 'Communication (diplomatie et traités) & Intuition (lire les enjeux cachés) ; Laissez-passer diplomatique + 1 contact de maison stellaire ; Compromis politique : faction rivale ou faveur due à un conseil' },
            { n: 'Archiviste Cristallin', d: 'Académie (1 domaine savant : astrophysique, xénobiologie, théorie arcanotech) & Observation (recouper les données) ; Accès à une banque de mémoire ou archive de sphère ; Index interdit : recherches surveillées par une autorité de secteur' },
            { n: 'Saboteur de Sphère', d: 'Discrétion (contourner capteurs et grilles) & Subterfuge Manuel (dérivation et sabotage discret) ; Brouilleur de signature courant + 1 refuge dans les anneaux techniques ; Commanditaire anonyme : garde la preuve de votre dernier coup' },
            { n: 'Stratège de Flotte', d: "Leadership (coordination multi-unités) & Penser / Stratégie (planification tactique) ; Sceau d'état-major + 1 contact de cité-flotte ; Commandement contesté : opération ratée ou rival ambitieux" }
        ],
        E5: [
            { n: 'Gardien de Seuil', d: "Maniement d'Arme (1 arme de garde ou de champ) & Défense Corporelle (tenir un passage) ; Harnais de garde léger (Livre VIII) ou droit d'armement du bastion ; Serment de veille : rappelable dès qu'une frontière de réalité vacille" },
            { n: 'Modeleur de Post-Matière', d: 'Artisanat / Connaissance (façonner et stabiliser des structures) & Ingénierie & Arcanotech (stabilisateurs de lois) ; Outil de modelage personnel (aucun accès à la 5e Force) ; Œuvre inachevée : instabilité liée à une de vos anciennes créations' },
            { n: 'Indexeur de Trames', d: "Penser / Stratégie (modéliser un embranchement) & Académie (1 domaine : cosmologie, chronologie, lois physiques) ; Accès à un observatoire d'archives de trames (aucune clairsentience, Livre X §41) ; Protocole de non-ingérence : surveillé par un collège d'indexeurs" },
            { n: 'Restaurateur Vital', d: "Médecine Avancée (restauration cellulaire et traumatismes complexes) & Premiers Soins (stabilisation immédiate) ; Trousse de stabilisation vitale personnelle ; Code d'intégrité : interdit d'altérer un corps sans consentement" },
            { n: 'Éclaireur des Plis', d: 'Acrobatie (gravité anormale, géométrie mouvante) & Intuition (sentir les anomalies et paradoxes locaux) ; Balises d’ancrage spatial et équipement de traversée ; Pli instable : un lieu ou un compagnon reste coincé par votre faute' },
            { n: 'Voix du Concile', d: "Communication (arbitrage inter-mondes) & Intuition (déceler les arrière-pensées) ; Sceau d'émissaire + 1 contact au sein d'un concile ou d'une Éliane ; Pacte contraignant : une faction exige que vous honoriez une médiation" },
            { n: "Effaceur d'Échos", d: "Discrétion (ne laisser aucune trace ni signature) & Subterfuge Manuel (infiltration et neutralisation de sécurités) ; Voile de dissimulation courant + 1 refuge hors-flux ; Dossier scellé : un témoin ou une entité connaît votre passé d'effaceur" },
            { n: 'Arbitre des Lois', d: "Leadership (trancher en crise) & Intimidation (imposer un arrêt ou un verdict) ; Marque d'autorité + 1 contact auprès d'une juridiction de secteur ; Verdict contesté : un condamné ou une maison cherche réparation" }
        ]
    };
    const METIERS = METIERS_PAR_EPOQUE.E2.map(m => ({ ...m }));
    function currentMetierEpoque() {
        const v = metierEpoqueSelect ? metierEpoqueSelect.value : 'E2';
        return METIERS_PAR_EPOQUE[v] ? v : 'E2';
    }
    function currentMetiers() {
        return METIERS_PAR_EPOQUE[currentMetierEpoque()] || METIERS;
    }
    const EVENEMENTS = [{n:'Frôlé la mort',d:'1×/session : ignore 1 échec de Choc Traumatique (Encaissement) ou annule 1 Essoufflement ; cauchemars.'},{n:'Dette de vie',d:'+2 pour protéger un allié ; créancier rappelable.'},{n:'Trahison subie',d:'Relance un jet intuition ; traître actif.'},{n:'Long exil',d:'+2 Nature & Survie en terrain inconnu ; −2 premier contact.'},{n:'Contact 5e Force',d:'1 question fermée au MJ ; repérable par sens magiques.'},{n:'Miracle inexpliqué',d:'Ignore 1 échec moral/peur ; un culte s’intéresse à toi.'},{n:'Guerre intérieure',d:'+2 sang-froid (violence) ; fracas = test Intuition ou +1 Essoufflement.'},{n:'Crime impuni',d:'+2 Discrétion ou Subterfuge Manuel pour couvrir ses traces ; un témoin existe.'},{n:'Mentor perdu',d:'+2 domaine du mentor ; promesse à honorer.'},{n:'Écho temporel',d:'1 question fermée (danger) ; +1 Essoufflement/usage.'},{n:'Ruine & misère',d:'+2 improviser avec rien (Artisanat / Connaissance, Subterfuge Manuel) ; −2 contact huppé.'},{n:'Gloire locale',d:'+2 Communication (zone exploit) ; rival jaloux.'}];

    // Échelle Livre II §6.1 : dieForValue, DIE_LADDER, stepDie définis au niveau module (CodexSheetCore).

    // Surcouche Codex JSON (RP-074/082) : écrase les miroirs par le canon
    // quand les JSON ont chargé (gardes de cardinalité : sinon repli).
    (function overlayCodexData() {
        const L1 = CodexData.l1, L7 = CodexData.l7, L2 = CodexData.l2;
        if (L1 && L1.mecaniques && L1.mecaniques.especes_par_nom) {
            const SLUGS = { 'Humain': 'humain', 'Derek': 'derek', 'Taurien': 'taurien', 'Cléien': 'cleien', 'Mikyai': 'mikyai', 'Vardien / Frontaliers': 'vardien', 'Nain': 'nain' };
            const raw = {};
            (L1.especes || []).forEach(s => { raw[s.nom] = s; });
            Object.keys(SLUGS).forEach(nom => {
                const slug = SLUGS[nom], src = raw[nom];
                if (!src || !RACE_DATA[slug] || !(src.dons || []).length) return;
                RACE_DATA[slug] = {
                    label: src.nom, sensMin: src.sens_min, magie: src.magie,
                    note: (src.origine || '') + ', sens min ' + src.sens_min,
                    gifts: src.dons.map(g => g.nom),
                    giftNotes: src.dons.map(g => stripHtml(g.effet || ''))
                };
            });
        }
        const M7 = L7 && L7.mecaniques;
        if (M7) {
            if (M7.enfances_par_epoque) {
                for (const ep of EPOQUES_ENFANCE) {
                    const list = M7.enfances_par_epoque[ep];
                    if (Array.isArray(list) && list.length === 6) {
                        ENFANCES_PAR_EPOQUE[ep] = list.map(e => ({ n: String(e.nom).split(' — ')[0], d: e.texte }));
                    }
                }
            } else if (M7.enfances && M7.enfances.length === 6) {
                ENFANCES_PAR_EPOQUE.E2 = M7.enfances.map(e => ({ n: String(e.nom).split(' — ')[0], d: e.texte }));
            }
            ENFANCES.length = 0;
            ENFANCES_PAR_EPOQUE.E2.forEach(e => ENFANCES.push({ ...e }));
            if (M7.metiers_par_epoque) {
                for (const ep of EPOQUES_ENFANCE) {
                    const list = M7.metiers_par_epoque[ep];
                    if (Array.isArray(list) && list.length === 8) {
                        METIERS_PAR_EPOQUE[ep] = list.map(m => ({ n: m.metier, d: m.bonus + ' ; ' + m.atout + (m.attache ? ' ; ' + m.attache : '') }));
                    }
                }
            } else if (M7.metiers && M7.metiers.length === 8) {
                METIERS_PAR_EPOQUE.E2 = M7.metiers.map(m => ({ n: m.metier, d: m.bonus + ' ; ' + m.atout + (m.attache ? ' ; ' + m.attache : '') }));
            }
            METIERS.length = 0;
            METIERS_PAR_EPOQUE.E2.forEach(m => METIERS.push({ ...m }));
            if (M7.evenements && M7.evenements.length === 12) {
                EVENEMENTS.length = 0;
                M7.evenements.forEach(e => EVENEMENTS.push({ n: e.evenement, d: e.effet + ' ; ' + e.sequelle }));
            }
        }
        if (L2 && L2.echelle_des) {
            DIE_LADDER.length = 0;
            L2.echelle_des.forEach(dd => DIE_LADDER.push(normDe(dd)));
        }
    })();

    // Options d'espèces reconstruites depuis RACE_DATA (wordings unifiés
    // page/créateur, les deux pages) en préservant le choix courant/migré.
    (function rebuildRaceOptions() {
        if (!raceSelect) return;
        const cur = resolveRace(raceSelect.value || 'humain');
        raceSelect.innerHTML = '';
        Object.keys(RACE_DATA).forEach(k => {
            const opt = document.createElement('option');
            opt.value = k;
            opt.textContent = RACE_DATA[k].label + ' (' + RACE_DATA[k].note + ')';
            raceSelect.appendChild(opt);
        });
        raceSelect.value = cur;
    })();
    // à gauche du stepper, mise à jour en temps réel avec la valeur.
    function ensureAttrDiceBadges() {
        for (const [k, el] of Object.entries(attrInputs)) {
            if (!el) continue;
            const group = el.closest('.tool-form-group');
            if (!group) continue;
            let badge = group.querySelector('[data-attr-die="' + k + '"]');
            let wrap = badge ? badge.closest('.attr-die-wrap') : null;
            if (!badge) {
                wrap = document.createElement('div');
                wrap.className = 'attr-die-wrap';
                badge = document.createElement('span');
                badge.className = 'pill-badge ' + (k === 'mag' ? 'amber' : 'cyan') + ' attr-die';
                badge.setAttribute('data-attr-die', k);
                badge.title = 'Dé sans entraînement (Livre II §6.1)';
                badge.textContent = '—';
                wrap.appendChild(badge);
            }
            if (badge.closest('.attr-row')) continue;
            const stepper = group.querySelector('.stepper-box');
            if (!stepper) { group.appendChild(wrap); continue; }
            let row = group.querySelector('.attr-row');
            if (!row) {
                row = document.createElement('div');
                row.className = 'attr-row';
                stepper.before(row);
            }
            if (stepper.parentElement !== row) row.appendChild(stepper);
            if (wrap.parentElement !== row) row.appendChild(wrap);
            row.insertBefore(wrap, stepper);
        }
    }
    function refreshAttrDiceBadges(eff) {
        document.querySelectorAll('.attr-die').forEach(el => {
            const k = el.getAttribute('data-attr-die');
            if (!k || eff[k] === undefined) return;
            if (k === 'mag') {
                el.textContent = eff.mag > 0 ? (dieForValue(eff.mag) + ' · Éveillé') : 'Non éveillée';
                el.title = eff.mag > 0
                    ? 'Dé de Magie sans entraînement (Livre II §6.1 · éveillé à la 5e Force)'
                    : 'Magie à 0 : personnage non éveillé (Livre I §3)';
            } else {
                el.textContent = dieForValue(eff[k]);
            }
        });
        // Compat : supprime l'ancienne rangée de dés séparée si un vieux HTML la contient encore.
        const legacy = document.getElementById('csDiceRow');
        if (legacy) legacy.remove();
    }

    // Niveau 0-6 par compétence (3 cases + 3 déblocables à 2d6, RP-134) : { 'Nom compétence': niveau }.
    function getSkillLevels() {
        const levels = {};
        document.querySelectorAll('.skill-check').forEach(cb => {
            if (cb.checked) {
                const k = cb.getAttribute('data-skill') || cb.id;
                levels[k] = (levels[k] || 0) + 1;
            }
        });
        return levels;
    }

    // Score de base canon d'une compétence (Livre III §11.1, calcul_rang_base) :
    // moyenne de ses attributs associés, arrondie vers le haut ; un seul
    // attribut = sa valeur. 'vision'/'ouie' = sens 1d6 (Observation, Écoute, Ballistique).
    // Moyenne arrondie au supérieur des attributs gouverneurs (skillBaseScore au niveau module).

    // Infos canon d'une compétence depuis sa première case (data-attrs).
    function skillBaseInfo(skillName) {
        const el = document.querySelector('.skill-check[data-skill="' + skillName + '"]');
        if (!el) return { attrs: [], mag: false, arcane: false };
        const raw = el.getAttribute('data-attrs') || el.getAttribute('data-attr') || '';
        return {
            attrs: raw.split(',').map(s => s.trim().toLowerCase()).filter(Boolean),
            mag: el.hasAttribute('data-mag'),
            arcane: el.hasAttribute('data-arcane')
        };
    }

    const ATTACK_SKILLS = new Set(['skMainsNues', 'skManiement', 'skPercantes', 'skTir', 'skMagieElem', 'skMagiePrimale', 'skMagieEsprit']);

    // Badges de dés par compétence (créateur) : dé de base → dé entraîné,
    // cases 4–6 (2d6+) et indicateur 2e attaque (Livre I §4 / Livre II §6.1).
    function refreshSkillDice(eff) {
        const ext = { ...eff };
        ext.vision = parseInt(visionInput.value) || 3;
        ext.ouie = parseInt(ouieInput.value) || 3;
        const byBase = {};
        document.querySelectorAll('.skill-check').forEach(cb => {
            const base = cb.id.replace(/-\d$/, '');
            if (!byBase[base]) {
                const raw = cb.getAttribute('data-attrs') || cb.getAttribute('data-attr') || '';
                byBase[base] = {
                    name: cb.getAttribute('data-skill') || base,
                    boxes: [],
                    allBoxes: [],
                    attrs: raw.split(',').map(s => s.trim().toLowerCase()).filter(Boolean),
                    mag: cb.hasAttribute('data-mag'),
                    arcane: cb.hasAttribute('data-arcane')
                };
            }
            byBase[base].allBoxes.push(cb);
            if (cb.checked) byBase[base].boxes.push(cb);
        });
        const idx2d6 = DIE_LADDER.indexOf('2d6');
        const atk2Skills = [];
        for (const base in byBase) {
            const el = document.querySelector('.skill-die[data-skillref="' + base + '"]');
            if (!el) continue;
            const g = byBase[base];
            const lvl = g.boxes.length;
            if (g.arcane && eff.mag <= 0) {
                el.textContent = '— (MAG 0)';
                el.className = 'pill-badge skill-die cyan';
                g.allBoxes.forEach(cb => {
                    const m = cb.id.match(/-(\d+)$/);
                    if (m && parseInt(m[1], 10) > 3) {
                        cb.style.opacity = '0.45';
                        cb.title = 'Voie arcanique verrouillée tant que MAG = 0 (Livre IV §18).';
                    }
                });
                if (el.parentElement) {
                    el.parentElement.style.flexWrap = 'wrap';
                    let effEl = el.parentElement.querySelector('.skill-effort[data-effortref="' + base + '"]');
                    if (!effEl) {
                        effEl = document.createElement('span');
                        effEl.setAttribute('data-effortref', base);
                        el.after(effEl);
                    }
                    effEl.textContent = '—';
                    effEl.className = 'pill-badge skill-effort cyan';
                    effEl.title = 'Voie arcanique verrouillée tant que MAG = 0 (Livre IV §18).';
                    const oldRange = el.parentElement.querySelector('.skill-range[data-rangeref="' + base + '"]');
                    if (oldRange) oldRange.remove();
                    const oldAtk2 = el.parentElement.querySelector('.skill-atk2[data-atk2ref="' + base + '"]');
                    if (oldAtk2) oldAtk2.remove();
                }
                continue;
            }
            let score = skillBaseScore(g.attrs, ext);
            // Corps Augmenté (Livre III §12.1) : en offensif, un éveillé retient
            // le meilleur entre sa MAG et la moyenne FOR/AGI.
            if (g.mag && ext.mag > 0) score = Math.max(score, ext.mag);
            const canUnlock46 = baseCrans(score) + 3 >= 6;
            g.allBoxes.forEach(cb => {
                const m = cb.id.match(/-(\d+)$/);
                if (m && parseInt(m[1], 10) > 3) {
                    cb.style.opacity = canUnlock46 ? '' : '0.45';
                    cb.title = canUnlock46
                        ? 'Cases 4-6 débloquées (palier 2d6+ atteint — Livre II §6.1).'
                        : 'Cases 4-6 verrouillées : atteins 2d6 avec 3 entraînements pour les débloquer (Livre II §6.1).';
                }
            });
            const baseDie = dieForValue(score);
            const finalDie = stepDie(baseDie, lvl);
            const effortMax = 1 + lvl;
            el.textContent = finalDie;
            el.className = 'pill-badge skill-die ' + (lvl > 0 ? 'amber' : 'cyan');
            if (el.parentElement) {
                el.parentElement.style.flexWrap = 'wrap';
                let effEl = el.parentElement.querySelector('.skill-effort[data-effortref="' + base + '"]');
                if (!effEl) {
                    effEl = document.createElement('span');
                    effEl.setAttribute('data-effortref', base);
                    el.after(effEl);
                }
                effEl.textContent = 'max +' + effortMax;
                effEl.className = 'pill-badge skill-effort ' + (lvl > 0 ? 'emerald' : 'cyan');
                effEl.title = 'Effort max par jet : +' + effortMax + ' (1 + ' + lvl + ' entr. ; PA, PE, Progression, Survolté, En transe inclus — Livre II §6)';
                let anchorAfterEff = effEl;
                let rangeEl = el.parentElement.querySelector('.skill-range[data-rangeref="' + base + '"]');
                if (g.arcane && eff.mag > 0) {
                    const rCases = computeSpellRange(eff.mag, lvl);
                    if (!rangeEl) {
                        rangeEl = document.createElement('span');
                        rangeEl.setAttribute('data-rangeref', base);
                        rangeEl.className = 'pill-badge cyan skill-range';
                        effEl.after(rangeEl);
                    }
                    rangeEl.textContent = 'portée ' + rCases + ' c.';
                    rangeEl.title = 'Portée de base : ' + eff.mag + ' + (' + eff.mag + ' × ' + lvl + ') = ' + rCases + ' cases (Livre IV §18.1 ; −1 palier de dé par tranche supplémentaire de ' + eff.mag + ' cases).';
                    anchorAfterEff = rangeEl;
                } else if (rangeEl) {
                    rangeEl.remove();
                }
                const isEliteAtk = ATTACK_SKILLS.has(base) && idx2d6 >= 0 && DIE_LADDER.indexOf(finalDie) >= idx2d6;
                let atk2El = el.parentElement.querySelector('.skill-atk2[data-atk2ref="' + base + '"]');
                if (isEliteAtk) {
                    if (!atk2El) {
                        atk2El = document.createElement('span');
                        atk2El.setAttribute('data-atk2ref', base);
                        atk2El.className = 'pill-badge amber skill-atk2';
                        atk2El.textContent = '2e atq';
                        atk2El.title = 'Palier 2d6+ atteint : 2e attaque par tour débloquée (Livre I §4 / Livre II §6.1).';
                        anchorAfterEff.after(atk2El);
                    }
                    atk2Skills.push(g.name + ' (' + finalDie + ')');
                } else if (atk2El) {
                    atk2El.remove();
                }
            }
        }
        return atk2Skills;
    }

    // giftMechanics défini au niveau module (CodexSheetCore).
    function computeBagage(race, giftIdx) {
        return computeBagagePure(race, giftIdx, !!(pureHistoryRollCheck && pureHistoryRollCheck.checked));
    }

    function currentRace() { return resolveRace(raceSelect.value); }

    function updateGiftOptions(keepIndex) {
        if (!giftSelect) return;
        const r = currentRace();
        const prev = keepIndex ? parseInt(giftSelect.value) : 0;
        giftSelect.innerHTML = '';
        RACE_DATA[r].gifts.forEach((g, i) => {
            const opt = document.createElement('option');
            opt.value = String(i);
            opt.textContent = (i + 1) + '. ' + g;
            opt.title = RACE_DATA[r].giftNotes[i] || '';
            giftSelect.appendChild(opt);
        });
        giftSelect.value = String(Math.min(Math.max(prev || 0, 0), 4));
    }

    // Menus déroulants à options décrites : fermé = le choix seul ; ouvert =
    // chaque option avec son effet (tooltip intégré au choosing). Le <select>
    // natif reste la source de vérité (caché) pour la sauvegarde et la synchro.
    const descDropdowns = [];
    function attachDescDropdown(selectEl, ddId, getItems) {
        if (!selectEl || document.getElementById(ddId)) return null;
        selectEl.style.display = 'none';
        const wrap = document.createElement('div');
        wrap.id = ddId;
        wrap.className = 'cs-dd';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cs-dd-btn';
        btn.setAttribute('aria-haspopup', 'listbox');
        btn.setAttribute('aria-expanded', 'false');
        const menu = document.createElement('div');
        menu.className = 'cs-dd-menu';
        menu.setAttribute('role', 'listbox');
        menu.hidden = true;
        wrap.appendChild(btn);
        wrap.appendChild(menu);
        selectEl.after(wrap);
        const api = {
            key: '',
            open() { this.key = ''; this.render(); menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); },
            close() { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); },
            render() {
                const items = getItems();
                if (!items.length) return;
                const cur = String(selectEl.value);
                let sel = items.findIndex(it => String(it.value) === cur);
                if (sel < 0) sel = 0;
                btn.innerHTML = '';
                const label = document.createElement('span');
                label.textContent = items[sel].label;
                const caret = document.createElement('span');
                caret.textContent = '▾';
                caret.setAttribute('aria-hidden', 'true');
                btn.appendChild(label);
                btn.appendChild(caret);
                btn.title = items[sel].desc || '';
                const key = cur + ':' + items.length + ':' + items[0].label;
                if (key === this.key && menu.childElementCount) return;
                this.key = key;
                menu.innerHTML = '';
                items.forEach((it) => {
                    const row = document.createElement('div');
                    const isSel = String(it.value) === cur;
                    row.className = 'cs-dd-item' + (isSel ? ' selected' : '');
                    row.setAttribute('role', 'option');
                    row.setAttribute('aria-selected', isSel ? 'true' : 'false');
                    if (it.desc) row.title = it.desc;
                    const n = document.createElement('strong');
                    n.textContent = it.label;
                    row.appendChild(n);
                    if (it.desc) {
                        const d = document.createElement('span');
                        d.textContent = it.desc;
                        row.appendChild(d);
                    }
                    row.addEventListener('click', () => {
                        selectEl.value = String(it.value);
                        this.key = '';
                        this.close();
                        updateCharacterCalculations();
                        flushSync(); // choix discret : sauvegarde immédiate
                    });
                    menu.appendChild(row);
                });
            }
        };
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (menu.hidden) {
                for (const dd of descDropdowns) { if (dd !== api) { try { dd.close(); } catch (err) { /* ignore */ } } }
                api.open();
            } else api.close();
        });
        btn.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') api.close();
            else if ((e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') && menu.hidden) {
                e.preventDefault();
                for (const dd of descDropdowns) { if (dd !== api) { try { dd.close(); } catch (err) { /* ignore */ } } }
                api.open();
            }
        });
        document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) api.close(); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') api.close(); });
        descDropdowns.push(api);
        return api;
    }
    function renderDescDropdowns() {
        for (const dd of descDropdowns) {
            try { dd.render(); } catch (e) { /* ignore */ }
        }
    }
    function attachSheetDropdowns() {
        attachDescDropdown(giftSelect, 'csDdGift', () => {
            const r = currentRace();
            return RACE_DATA[r].gifts.map((g, i) => ({ value: String(i), label: (i + 1) + '. ' + g, desc: RACE_DATA[r].giftNotes[i] || '' }));
        });
        attachDescDropdown(enfanceSelect, 'csDdEnfance', () =>
            currentEnfances().map((e, i) => ({ value: String(i + 1), label: (i + 1) + '. ' + e.n, desc: e.d })));
        attachDescDropdown(metierSelect, 'csDdMetier', () =>
            [{ value: '0', label: 'Aucun (optionnel)', desc: 'Aucun métier (optionnel — Livre VII §26).' }]
                .concat(currentMetiers().map((m, i) => ({ value: String(i + 1), label: (i + 1) + '. ' + m.n, desc: m.d }))));
        attachDescDropdown(evenementSelect, 'csDdEvenement', () =>
            [{ value: '0', label: 'Aucun (optionnel)', desc: 'Pas d\u2019événement marquant.' }]
                .concat(EVENEMENTS.map((e, i) => ({ value: String(i + 1), label: (i + 1) + '. ' + e.n, desc: e.d }))));
    }

    // ---- SYNCHRO TEMPS RÉEL + ONGLETS PERSONNAGES (multi-fiches) ----
    // Même origine => localStorage partagé + BroadcastChannel instantané (+ event
    // 'storage' en repli). Une table = jusqu'à 12 onglets (PJ + PNJ), chacun avec sa
    // fiche complète. Le stockage partagé est ROSTER_KEY ; l'onglet actif est propre
    // à chaque fenêtre (sessionStorage) pour comparer deux personnages côte à côte.
    // La clé historique SYNC_KEY reflète toujours l'onglet actif (compatibilité).
    const SYNC_KEY = 'rp_codex_character';
    const SYNC_CH_NAME = 'kt-fiche-pj-sync';
    const ROSTER_KEY = 'rp_codex_characters_v1';
    const ACTIVE_KEY = 'rp_codex_active_tab';
    const MAX_TABS = 12;
    let roster = { tabs: [], lastActiveId: null };
    const syncId = Math.random().toString(36).slice(2);
    let syncTimer = null;
    let suppressSync = false;
    let lastSyncJson = '';
    let lastRosterJson = '';
    let syncChannel = null;
    try { if ('BroadcastChannel' in window) syncChannel = new BroadcastChannel(SYNC_CH_NAME); } catch (e) { syncChannel = null; }

    function newTabId() {
        try { if (window.crypto && crypto.randomUUID) return 'pj_' + crypto.randomUUID().slice(0, 8); } catch (e) { /* repli */ }
        return 'pj_' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
    }
    function activeTabId() {
        try {
            const s = sessionStorage.getItem(ACTIVE_KEY);
            if (s && roster.tabs.some(t => t.id === s)) return s;
        } catch (e) { /* stockage indisponible */ }
        if (roster.lastActiveId && roster.tabs.some(t => t.id === roster.lastActiveId)) return roster.lastActiveId;
        return roster.tabs.length ? roster.tabs[0].id : null;
    }
    function getActiveTab() {
        const id = activeTabId();
        return roster.tabs.find(t => t.id === id) || null;
    }
    function tabDisplayName(tab) {
        const custom = (tab.label || '').trim();
        if (custom) return custom;
        const n = (tab.data && tab.data.name || '').trim();
        return n || 'Sans nom';
    }
    function setActiveTabId(id) {
        roster.lastActiveId = id;
        try { sessionStorage.setItem(ACTIVE_KEY, id); } catch (e) { /* ignore */ }
    }
    function readStoredRoster() {
        try {
            const raw = localStorage.getItem(ROSTER_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || !Array.isArray(parsed.tabs)) return null;
            parsed.tabs.forEach(t => {
                if (t && t.data && typeof t.data === 'object') t.data = migrateSheetData(t.data);
            });
            return parsed;
        } catch (e) { return null; }
    }
    // Fiche canon de Roger (Livre I §6) : base d'un nouvel onglet / réinitialisation.
    function buildDefaultData(name) {
        return {
            v: 3,
            mode: 'creation',
            _rev: 1,
            name: name || 'Nouveau héros',
            age: '27',
            sexe: 'M',
            monde: 'Frontière Chaude',
            race: 'humain',
            gift: 3,
            profile: 'hero',
            pillarMajor: 'for',
            pillarMinor: 'con',
            attributes: { for: '5', agi: '3', con: '4', rap: '3', int: '2', cha: '1', ins: '3', mag: '0' },
            vision: '4',
            ouie: '3',
            enfanceEpoque: 'E2',
            enfance: '2',
            metierEpoque: 'E2',
            metier: '1',
            evenement: '2',
            pureHistoryRoll: false,
            ancrage: '',
            skills: ['skMainsNues-1', 'skMainsNues-2', 'skEsquive-1']
        };
    }
    function updateActiveFromForm() {
        const tab = getActiveTab();
        if (!tab) return;
        const prevRev = revOf(tab.data);
        tab.data = collectSheetData();
        if (prevRev) tab.data._rev = prevRev; // l'incrément se fait dans doSync
        if (!tab.customLabel) tab.label = (tab.data.name || '').trim();
        tab.updatedAt = Date.now();
    }
    function persistRoster() {
        try {
            const tab = getActiveTab();
            // Clé historique d'abord : quand deux fenêtres affichent deux onglets
            // différents, l'événement ROSTER (traité après) a toujours le dernier
            // mot et restaure le bon onglet actif — jamais l'inverse.
            if (tab) localStorage.setItem(SYNC_KEY, JSON.stringify(tab.data));
            lastRosterJson = JSON.stringify(roster);
            localStorage.setItem(ROSTER_KEY, lastRosterJson);
        } catch (e) { /* stockage indisponible */ }
    }
    function broadcastTab() {
        scheduleCloudSave();
        if (!syncChannel) return;
        const tab = getActiveTab();
        if (!tab) return;
        try {
            syncChannel.postMessage({
                source: syncId,
                tabId: tab.id,
                data: tab.data,
                tabsMeta: roster.tabs.map(t => ({ id: t.id, label: tabDisplayName(t), updatedAt: t.updatedAt || 0 })),
                savedAt: Date.now()
            });
        } catch (e) { /* ignore */ }
    }
    // ---- SAUVEGARDE SERVEUR (si connecté) / LOCALE (sinon) ----
    // Non connecté : tout reste dans le navigateur (localStorage).
    // À la connexion : le local est transféré vers le serveur (union par
    // id, le local gagne ; local vierge => on adopte le serveur), puis
    // chaque modif est poussée en autosave (debounce 2 s).
    // Sans serveur joignable : repli silencieux sur le local.
    let cloudTimer = null;
    let cloudBootDone = false;
    let cloudState = 'local';
    let localIsFresh = true;
    function getApiBase() {
        if (window.CODEX_API_BASE) return window.CODEX_API_BASE.replace(/\/+$/, '');
        if (window.location.protocol === 'file:') return 'http://localhost:3000';
        if (window.location.port === '8000') return window.location.protocol + '//' + window.location.hostname + ':3000';
        if ((window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') && window.location.port !== '3000') return 'http://localhost:3000';
        return '';
    }
    function isLoggedIn() {
        try { return !!(window.CodexAuth && window.CodexAuth.currentUser && window.CodexAuth.currentUser.id); }
        catch (e) { return false; }
    }
    function updateCloudBadge(state) {
        if (state) cloudState = state;
        const el = document.getElementById('csCloudState');
        if (!el) return;
        if (cloudState === 'ok') {
            el.textContent = 'Serveur ✓';
            el.className = 'pill-badge emerald';
            el.title = 'Connecté : fiches sauvegardées dans votre fichier serveur.';
        } else if (cloudState === 'sending') {
            el.textContent = 'Envoi…';
            el.className = 'pill-badge amber';
            el.title = 'Transfert vers le serveur en cours…';
        } else if (cloudState === 'error') {
            el.textContent = 'Serveur injoignable';
            el.className = 'pill-badge ruby';
            el.title = 'Serveur injoignable : sauvegarde locale conservée, nouvel essai à la prochaine modif.';
        } else {
            cloudState = 'local';
            el.textContent = 'Sauvegarde locale';
            el.className = 'pill-badge cyan';
            el.title = 'Non connecté : fiches conservées dans ce navigateur. Transférées au serveur à la connexion.';
        }
    }
    function scheduleCloudSave() {
        if (!isLoggedIn()) { updateCloudBadge('local'); return; }
        updateCloudBadge('sending');
        if (cloudTimer) clearTimeout(cloudTimer);
        cloudTimer = setTimeout(pushRosterToServer, 2000);
    }
    function sanitizeTab(t) {
        return t && typeof t.id === 'string' && t.data && typeof t.data === 'object';
    }
    function mergeRosters(localTabs, serverTabs) {
        const byId = new Map();
        for (const t of serverTabs) if (sanitizeTab(t)) byId.set(t.id, t);
        // Conflit sur un même id : la révision la plus haute gagne (le local
        // gagne à égalité) — un « Hb » serveur périmé ne ressuscite plus.
        for (const t of localTabs) if (sanitizeTab(t)) {
            const prev = byId.get(t.id);
            if (!prev || revOf(t.data) >= revOf(prev.data)) byId.set(t.id, t);
        }
        return [...byId.values()].slice(0, MAX_TABS);
    }
    async function pullServerRoster() {
        const res = await fetch(getApiBase() + '/api/characters', {
            method: 'GET',
            headers: { 'ngrok-skip-browser-warning': 'true' },
            credentials: 'include'
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const body = await res.json();
        return Array.isArray(body.tabs)
            ? body.tabs.filter(sanitizeTab).map(t => ({ ...t, data: migrateSheetData(t.data) }))
            : [];
    }
    async function pushRosterToServer() {
        cloudTimer = null;
        if (!isLoggedIn()) { updateCloudBadge('local'); return; }
        if (!cloudBootDone) { transferLocalToServer(); return; }
        updateActiveFromForm();
        try {
            const res = await fetch(getApiBase() + '/api/characters', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
                credentials: 'include',
                body: JSON.stringify({ tabs: roster.tabs })
            });
            if (!res.ok) throw new Error('HTTP ' + res.status);
            updateCloudBadge('ok');
        } catch (e) { updateCloudBadge('error'); }
    }
    async function transferLocalToServer() {
        if (!isLoggedIn()) { updateCloudBadge('local'); return; }
        updateCloudBadge('sending');
        try {
            updateActiveFromForm();
            let serverTabs = [];
            try { serverTabs = await pullServerRoster(); }
            catch (e) { /* serveur injoignable : le local reste la référence */ }
            // Local vierge (premier lancement) : on adopte le serveur tel quel.
            const merged = (localIsFresh && serverTabs.length && roster.tabs.length <= 1)
                ? serverTabs.slice(0, MAX_TABS)
                : mergeRosters(roster.tabs, serverTabs);
            const pulled = merged.filter(m => !roster.tabs.some(t => t.id === m.id)).length;
            roster.tabs = merged;
            localIsFresh = false;
            if (!roster.tabs.length) {
                roster.tabs.push({ id: newTabId(), label: '', customLabel: false, updatedAt: Date.now(), data: buildDefaultData('Nouveau héros 1') });
            }
            if (!getActiveTab()) setActiveTabId(roster.tabs[0].id);
            persistRoster();
            renderTabs();
            notifyTechsContextChanged();
            suppressSync = true;
            try {
                const tab = getActiveTab();
                if (tab && tab.data) applySheetData(tab.data);
                try { lastSyncJson = JSON.stringify(collectSheetData()); } catch (e) { /* ignore */ }
            } finally { suppressSync = false; }
            const res = await fetch(getApiBase() + '/api/characters', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
                credentials: 'include',
                body: JSON.stringify({ tabs: roster.tabs })
            });
            if (!res.ok) throw new Error('HTTP ' + res.status);
            cloudBootDone = true;
            updateCloudBadge('ok');
            showToast(pulled > 0
                ? 'Serveur synchronisé : ' + pulled + ' fiche(s) récupérée(s), ' + merged.length + ' au total.'
                : 'Fiches transférées vers le serveur (' + merged.length + ').');
        } catch (e) {
            cloudBootDone = false;
            updateCloudBadge('error');
            showToast('Serveur injoignable : sauvegarde locale conservée.');
        }
    }
    function ensureTabsBar() {
        if (document.getElementById('csTabsBar')) return;
        const host = (vitals.ptsLeft && vitals.ptsLeft.closest) ? vitals.ptsLeft.closest('.tool-section') : null;
        if (!host) return;
        const anchor = host.querySelector('.tool-header-bar');
        const bar = document.createElement('div');
        bar.id = 'csTabsBar';
        bar.className = 'cs-tabs-bar';
        bar.setAttribute('role', 'tablist');
        bar.setAttribute('aria-label', 'Personnages de la table');
        const list = document.createElement('div');
        list.id = 'csTabsList';
        list.className = 'cs-tabs-list';
        bar.appendChild(list);
        const actions = document.createElement('div');
        actions.className = 'cs-tabs-actions';
        const count = document.createElement('span');
        count.id = 'csTabsCount';
        count.className = 'pill-badge cyan';
        count.title = 'Nombre d\'onglets personnages';
        actions.appendChild(count);
        const cloud = document.createElement('span');
        cloud.id = 'csCloudState';
        cloud.className = 'pill-badge cyan';
        actions.appendChild(cloud);
        updateCloudBadge();
        const mkBtn = (id, label, title, fn) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.id = id;
            b.className = 'tool-btn secondary cs-tabs-btn';
            b.textContent = label;
            b.title = title;
            b.addEventListener('click', fn);
            actions.appendChild(b);
        };
        mkBtn('csTabAdd', '+ Nouveau', 'Créer un nouvel onglet personnage', createNewTab);
        mkBtn('csTabDup', 'Dupliquer', 'Dupliquer l\'onglet actif dans un nouvel onglet', duplicateActiveTab);
        mkBtn('csTabRename', 'Renommer', 'Renommer l\'onglet actif (double-clic sur l\'onglet aussi)', () => renameTab());
        mkBtn('csTabDelete', 'Supprimer', 'Supprimer l\'onglet actif (pensez à Exporter JSON avant)', () => deleteTab());
        bar.appendChild(actions);
        if (anchor && anchor.parentElement === host) host.insertBefore(bar, anchor);
        else host.prepend(bar);
    }
    function renderTabs() {
        const list = document.getElementById('csTabsList');
        if (!list) return;
        const activeId = activeTabId();
        list.innerHTML = '';
        roster.tabs.forEach((tab, idx) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'cs-tab' + (tab.id === activeId ? ' active' : '');
            b.setAttribute('role', 'tab');
            b.setAttribute('aria-selected', tab.id === activeId ? 'true' : 'false');
            b.title = 'Personnage ' + (idx + 1) + ' — afficher (double-clic : renommer)';
            b.textContent = tabDisplayName(tab) || ('Personnage ' + (idx + 1));
            b.addEventListener('click', () => switchTab(tab.id));
            b.addEventListener('dblclick', () => renameTab(tab.id));
            list.appendChild(b);
        });
        const count = document.getElementById('csTabsCount');
        if (count) count.textContent = roster.tabs.length + ' / ' + MAX_TABS;
    }
    function switchTab(id) {
        if (!roster.tabs.some(t => t.id === id)) return;
        if (id === activeTabId()) { renderTabs(); return; }
        if (!suppressSync) updateActiveFromForm();
        persistRoster();
        setActiveTabId(id);
        suppressSync = true;
        try {
            const tab = getActiveTab();
            if (tab && tab.data) applySheetData(tab.data);
            try { lastSyncJson = JSON.stringify(collectSheetData()); } catch (e) { /* ignore */ }
        } finally {
            suppressSync = false;
        }
        renderTabs();
        notifyTechsContextChanged();
    }
    function addTab(data, opts) {
        opts = opts || {};
        if (roster.tabs.length >= MAX_TABS) { showToast('Limite de ' + MAX_TABS + ' onglets atteinte.'); return null; }
        if (!suppressSync) updateActiveFromForm();
        const tab = { id: newTabId(), label: opts.label || '', customLabel: !!opts.customLabel, updatedAt: Date.now(), data: data };
        roster.tabs.push(tab);
        if (opts.makeActive !== false) setActiveTabId(tab.id);
        persistRoster();
        if (opts.makeActive !== false) {
            suppressSync = true;
            try {
                applySheetData(tab.data);
                try { lastSyncJson = JSON.stringify(collectSheetData()); } catch (e) { /* ignore */ }
            } finally { suppressSync = false; }
        }
        renderTabs();
        broadcastTab();
        notifyTechsContextChanged();
        return tab;
    }
    function createNewTab() {
        const tab = addTab(buildDefaultData('Nouveau héros ' + (roster.tabs.length + 1)), {});
        if (tab) showToast('Nouvel onglet : ' + tabDisplayName(tab));
    }
    function duplicateActiveTab() {
        const src = getActiveTab();
        if (!src) return;
        updateActiveFromForm();
        const srcId = src.id;
        const data = JSON.parse(JSON.stringify(src.data));
        data.name = (data.name || 'Sans nom') + ' (copie)';
        const tab = addTab(data, {});
        // La copie hérite des techniques du personnage source (rangées par onglet).
        if (tab && window.FabriqueCharStore) {
            try {
                const srcLib = window.FabriqueCharStore.read(srcId);
                if (srcLib) window.FabriqueCharStore.write(tab.id, JSON.parse(JSON.stringify(srcLib)));
            } catch (e) { /* ignore */ }
            notifyTechsContextChanged(true);
        }
        if (tab) showToast('Onglet dupliqué : ' + tabDisplayName(tab));
    }
    function renameTab(id) {
        const tab = roster.tabs.find(t => t.id === (id || activeTabId()));
        if (!tab) return;
        const next = prompt('Nom de l\'onglet personnage :', tabDisplayName(tab));
        if (next === null) return;
        const clean = next.trim().slice(0, 40);
        if (!clean) { showToast('Nom vide ignoré.'); return; }
        if (!suppressSync && tab.id === activeTabId()) updateActiveFromForm();
        tab.label = clean;
        tab.customLabel = true;
        tab.updatedAt = Date.now();
        persistRoster();
        renderTabs();
        broadcastTab();
        showToast('Onglet renommé : ' + clean);
    }
    function deleteTab(id) {
        const targetId = id || activeTabId();
        const idx = roster.tabs.findIndex(t => t.id === targetId);
        if (idx < 0) return;
        const tab = roster.tabs[idx];
        if (!confirm('Supprimer l\'onglet « ' + tabDisplayName(tab) + ' » ? Sa fiche sera perdue (pensez à Exporter JSON avant).')) return;
        const wasActive = targetId === activeTabId();
        // Les techniques rangées sur cet onglet partent avec lui.
        if (window.FabriqueCharStore) { try { window.FabriqueCharStore.remove(targetId); } catch (e) { /* ignore */ } }
        roster.tabs.splice(idx, 1);
        if (!roster.tabs.length) {
            roster.tabs.push({ id: newTabId(), label: '', customLabel: false, updatedAt: Date.now(), data: buildDefaultData('Nouveau héros 1') });
        }
        if (wasActive) setActiveTabId(roster.tabs[Math.min(idx, roster.tabs.length - 1)].id);
        persistRoster();
        if (wasActive) {
            suppressSync = true;
            try {
                applySheetData(getActiveTab().data);
                try { lastSyncJson = JSON.stringify(collectSheetData()); } catch (e) { /* ignore */ }
            } finally { suppressSync = false; }
        }
        renderTabs();
        broadcastTab();
        notifyTechsContextChanged();
        showToast('Onglet supprimé.');
    }
    function scheduleSync() {
        if (suppressSync) return;
        if (syncTimer) clearTimeout(syncTimer);
        // Fin de frappe détectée après 1,2 s d'inactivité : aucun sync
        // (persist + broadcast) pendant qu'on tape, les calculs restent live.
        syncTimer = setTimeout(doSync, 1200);
    }
    // Saisie terminée (blur, Entrée, sélection) : purge le debounce en attente.
    function flushSync() {
        if (suppressSync) return;
        if (!syncTimer) return;
        clearTimeout(syncTimer);
        syncTimer = null;
        doSync();
    }
    function doSync() {
        if (suppressSync) return;
        syncTimer = null;
        try {
            updateActiveFromForm();
            const tab = getActiveTab();
            if (!tab) return;
            const json = contentJson(tab.data);
            if (json === lastSyncJson) { persistRoster(); return; }
            // Changement local réel : horloge de révision +1 (last-writer-wins
            // entre fenêtres, et immunité contre les états périmés).
            tab.data._rev = revOf(tab.data) + 1;
            lastSyncJson = json;
            persistRoster();
            renderTabs();
            broadcastTab();
        } catch (e) { /* ignore */ }
    }
    // Horloge de révision par fiche : chaque sauvegarde locale incrémente
    // _rev. Une donnée entrante plus ancienne est ignorée — c'est ce qui
    // empêche un état périmé (ex. « Hb ») d'écraser la frappe en cours,
    // même avec une autre fenêtre restée sur l'ancien code (rev absente = 0).
    function revOf(d) { return (d && typeof d._rev === 'number' && d._rev > 0) ? d._rev : 0; }
    function contentJson(d) {
        if (!d || typeof d !== 'object') return '';
        const c = {};
        for (const k of Object.keys(d)) if (k !== '_rev') c[k] = d[k];
        return JSON.stringify(c);
    }
    function applyRemoteSheet(data, tabId) {
        if (!data || typeof data !== 'object') return;
        if (tabId && tabId !== activeTabId()) {
            // Onglet non affiché édité ailleurs : stock mis à jour, formulaire inchangé.
            const tab = roster.tabs.find(t => t.id === tabId);
            if (tab) {
                if (revOf(data) < revOf(tab.data)) return; // état périmé : ignoré
                tab.data = data;
                tab.updatedAt = Date.now();
                if (!tab.customLabel) tab.label = (data.name || '').trim();
            } else {
                roster.tabs.push({ id: tabId, label: (data.name || '').trim(), customLabel: false, updatedAt: Date.now(), data: data });
                persistRoster();
            }
            renderTabs();
            return;
        }
        const activeTab = getActiveTab();
        if (activeTab && revOf(data) < revOf(activeTab.data)) return; // état périmé : ignoré
        suppressSync = true;
        try {
            const tab = getActiveTab();
            if (tab) {
                tab.data = data;
                tab.updatedAt = Date.now();
                if (!tab.customLabel) tab.label = (data.name || '').trim();
            }
            applySheetData(data, { preserveFocused: true });
            try { lastSyncJson = JSON.stringify(collectSheetData()); } catch (e) { /* ignore */ }
            renderTabs();
        } finally {
            suppressSync = false;
        }
    }
    function applyRemoteMeta(msg) {
        if (!msg || !Array.isArray(msg.tabsMeta)) return;
        let changed = false;
        const metaById = new Map(msg.tabsMeta.map(m => [m.id, m]));
        for (const tab of roster.tabs) {
            const m = metaById.get(tab.id);
            if (m && tab.label !== m.label) { tab.label = m.label; tab.customLabel = true; changed = true; }
        }
        // Suppression distante : on ne retire que les onglets plus vieux que la sauvegarde distante.
        for (let i = roster.tabs.length - 1; i >= 0; i--) {
            const tab = roster.tabs[i];
            if (!metaById.has(tab.id) && (tab.updatedAt || 0) < (msg.savedAt || 0)) {
                const wasActive = tab.id === activeTabId();
                roster.tabs.splice(i, 1);
                changed = true;
                if (wasActive && msg.tabId && metaById.has(msg.tabId)) setActiveTabId(msg.tabId);
            }
        }
        if (!getActiveTab() && roster.tabs.length) { setActiveTabId(roster.tabs[0].id); changed = true; }
        // Pas de persist si rien n'a changé : réécrire le roster ici renvoie
        // un écho qui écrase la frappe en cours dans l'autre fenêtre.
        if (changed) persistRoster();
        renderTabs();
    }

    function setSheetMode(mode, opts) {
        const next = (mode === 'evolution') ? 'evolution' : 'creation';
        sheetMode = next;
        if (modeCreationBtn) {
            modeCreationBtn.classList.toggle('primary', next === 'creation');
            modeCreationBtn.classList.toggle('secondary', next !== 'creation');
            modeCreationBtn.setAttribute('aria-pressed', next === 'creation' ? 'true' : 'false');
        }
        if (modeEvolutionBtn) {
            modeEvolutionBtn.classList.toggle('primary', next === 'evolution');
            modeEvolutionBtn.classList.toggle('secondary', next !== 'evolution');
            modeEvolutionBtn.setAttribute('aria-pressed', next === 'evolution' ? 'true' : 'false');
        }
        if (opts && opts.silent) return;
        if (next === 'creation') applyPillarTargets();
        updateCharacterCalculations();
        flushSync();
    }

    // Garde-fous création (Livre I §3) : en mode Création, les steppers restent dans
    // les fourchettes légales ; en mode Évolution en jeu, toutes les caractéristiques
    // évoluent librement jusqu'à 10 (Magie 0–10, autres 1–10).
    function clampCreationRanges() {
        if (!profileSelect) return;
        if (sheetMode === 'evolution') {
            for (const k of CORE7) {
                const el = attrInputs[k];
                if (!el) continue;
                el.min = 1; el.max = 10;
                if (+el.value > 10) el.value = 10;
                if (+el.value < 1) el.value = 1;
            }
            if (attrInputs.mag) {
                attrInputs.mag.min = 0; attrInputs.mag.max = 10;
                if (+attrInputs.mag.value > 10) attrInputs.mag.value = 10;
                if (+attrInputs.mag.value < 0) attrInputs.mag.value = 0;
            }
            return;
        }
        const profile = profileSelect.value;
        if (profile === 'sbire') {
            for (const k of CORE7) {
                const el = attrInputs[k];
                if (!el) continue;
                el.min = 1; el.max = 3;
                if (+el.value > 3) el.value = 3;
                if (+el.value < 1) el.value = 1;
            }
            if (attrInputs.mag) {
                attrInputs.mag.min = 0; attrInputs.mag.max = 3;
                if (+attrInputs.mag.value > 3) attrInputs.mag.value = 3;
                if (+attrInputs.mag.value < 0) attrInputs.mag.value = 0;
            }
            return;
        }
        const isHero = (profile === 'hero');
        const maj = pillarMajorSelect ? pillarMajorSelect.value : null;
        const min = pillarMinorSelect ? pillarMinorSelect.value : null;
        for (const k of CORE8) {
            const el = attrInputs[k];
            if (!el) continue;
            if (k === maj) {
                const t = isHero ? 5 : 4;
                el.min = t; el.max = t; el.value = t;
            } else if (k === min) {
                el.min = 4; el.max = 4; el.value = 4;
            } else {
                const lo = (k === 'mag') ? 0 : 1;
                el.min = lo; el.max = 3;
                if (+el.value > 3) el.value = 3;
                if (+el.value < lo) el.value = lo;
            }
        }
    }

    function syncPillarsVisibility(hidePillars) {
        const majGrp = pillarMajorSelect ? pillarMajorSelect.closest('.tool-form-group') : null;
        const minGrp = pillarMinorSelect ? pillarMinorSelect.closest('.tool-form-group') : null;
        const swapBtn = document.getElementById('csBtnSwapPillars');
        for (const el of [majGrp, swapBtn, minGrp]) {
            if (el) el.style.display = hidePillars ? 'none' : '';
        }
        if (pillarsRow) {
            pillarsRow.style.display = '';
            pillarsRow.style.gridTemplateColumns = hidePillars ? '1fr' : '';
        }
    }

    function updateCharacterCalculations() {
        clampCreationRanges();
        const race = currentRace();
        const profile = profileSelect.value;
        syncPillarsVisibility(profile === 'sbire' || sheetMode === 'evolution');
        const rdata = RACE_DATA[race];
        const giftIdx = giftSelect ? (parseInt(giftSelect.value) || 0) : 0;

        // Valeurs brutes (les espèces ne modifient PAS les attributs — Livre I §2.2).
        const vals = {};
        for (const [k, el] of Object.entries(attrInputs)) {
            let base = parseInt(el.value) || 0;
            if (k === 'mag') { base = Math.min(10, Math.max(0, base)); }
            else { base = Math.min(10, Math.max(1, base)); }
            el.value = base;
            vals[k] = base;
        }

        const raceNoteEl = document.getElementById('csRaceNote');
        if (raceNoteEl) raceNoteEl.textContent = rdata.note + ' | Magie : ' + rdata.magie;
        const giftNoteEl = document.getElementById('csGiftNote');
        if (giftNoteEl) giftNoteEl.textContent = rdata.giftNotes[giftIdx] || '';
        renderDescDropdowns();

        const eff = {};
        for (const k of CORE8) eff[k] = vals[k];

        // Dérivés (Livre I §4) + bonus mécaniques du don racial + Bagage de création.
        const derived = computeDerivedPj(eff, race, giftIdx, profile);
        const { mech, minCore, paBase, capBase, maxBase, essBase } = derived;
        const bagage = computeBagage(race, giftIdx);

        if (vitals.pa) vitals.pa.textContent = paBase;
        if (vitals.cap) vitals.cap.textContent = capBase;
        if (vitals.max) vitals.max.textContent = maxBase;
        if (vitals.ess) vitals.ess.textContent = essBase + ' pts';
        if (vitals.trainedCount) vitals.trainedCount.textContent = bagage;

        // Initiative (Livre I §4.3) : Max(RAP, AGI, INT) converti en dé.
        const initVals = [['RAP', eff.rap], ['AGI', eff.agi], ['INT', eff.int]];
        initVals.sort((a, b) => b[1] - a[1]);
        const initEl = document.getElementById('vitalInit');
        if (initEl) initEl.textContent = dieForValue(initVals[0][1]) + ' (' + initVals[0][0] + ' ' + initVals[0][1] + ')';
        const miracleEl = document.getElementById('vitalMiracle');
        if (miracleEl) miracleEl.textContent = (profile === 'sbire') ? '0 (Sbire)' : '1 (PJ)';
        const miracleBox = document.getElementById('csMiracleBox');
        if (miracleBox) miracleBox.textContent = (profile === 'sbire') ? '0 (Sbire)' : '1 Point Initial';

        // Dés d'attributs intégrés à chaque caractéristique (Livre II §6.1), sans entraînement.
        refreshAttrDiceBadges(eff);

        // Badges de dés par compétence (avec paliers d'entraînement, 2d6+ et 2e attaque).
        const atk2Skills = refreshSkillDice(eff);
        const atkEl = document.getElementById('vitalAtkQuota');
        if (atkEl) {
            if (atk2Skills.length > 0) {
                atkEl.textContent = '2 / tour (2d6+)';
                atkEl.title = '2e attaque par tour débloquée avec : ' + atk2Skills.join(', ') + ' (Livre I §4 / Livre II §6.1).';
            } else {
                atkEl.textContent = '1 / tour';
                atkEl.title = '1 seule attaque par tour tant qu\u2019aucune compétence d\u2019attaque n\u2019atteint 2d6+ (Livre I §4).';
            }
        }

        // Effort max par jet (1 + entraînements de la compétence — Livre II §6).
        const skillLvls = getSkillLevels();
        const maxLvl = Object.values(skillLvls).reduce((m, v) => Math.max(m, v), 0);
        if (vitals.effortMax) {
            vitals.effortMax.textContent = maxLvl > 0 ? ('+1 à +' + (1 + maxLvl)) : '+1 (0 entr.)';
            const parts = ['Non entraînée : +1'].concat(
                Object.entries(skillLvls).map(([n, v]) => `${n} : +${1 + v}`)
            );
            vitals.effortMax.title = 'Plafond PA+PE+bonus par jet (1 + entraînements, Livre II §6) — ' + parts.join(' | ');
        }

        // Portée des sorts (MAG + MAG × E — Livre IV §18.1 / RP-137).
        const spellRangeEl = document.getElementById('vitalSpellRange');
        if (spellRangeEl) {
            if (eff.mag <= 0) {
                spellRangeEl.textContent = '— (MAG 0)';
                spellRangeEl.title = 'Personnage non éveillé (MAG = 0).';
            } else {
                const rElem = computeSpellRange(eff.mag, skillLvls['Magie Élémentale'] || 0);
                const rPrim = computeSpellRange(eff.mag, skillLvls['Magie Primale'] || 0);
                const rEsp = computeSpellRange(eff.mag, skillLvls["Magie de l'Esprit"] || 0);
                const rMin = Math.min(rElem, rPrim, rEsp);
                const rMax = Math.max(rElem, rPrim, rEsp);
                spellRangeEl.textContent = (rMin === rMax) ? (rMin + ' cases') : (rMin + '–' + rMax + ' cases');
                spellRangeEl.title = `Élémentale : ${rElem} c. | Primale : ${rPrim} c. | Esprit : ${rEsp} c. (MAG + MAG×E, Livre IV §18.1)`;
            }
        }

        // ---- Validation (mode Création : budget fermé Livre I §3 ; mode Évolution : règles de jeu) ----
        const pillarMajor = pillarMajorSelect ? pillarMajorSelect.value : 'for';
        const pillarMinor = pillarMinorSelect ? pillarMinorSelect.value : 'con';
        const checkedCount = document.querySelectorAll('.skill-check:checked').length;
        const arcaneChecked = document.querySelectorAll('.skill-check[data-arcane]:checked').length;
        const arcaneSpecsAcquired = (sheetExtras.specializations && Array.isArray(sheetExtras.specializations.arcane)) ? sheetExtras.specializations.arcane : [];
        const over3Checks = [];
        for (const [sName, sLvl] of Object.entries(skillLvls)) {
            if (sLvl > 3) {
                const sInfo = skillBaseInfo(sName);
                over3Checks.push({ name: sName, attrs: sInfo.attrs, mag: sInfo.mag });
            }
        }
        const vRes = validateSheetBudget({
            sheetMode,
            profile,
            race,
            giftIdx,
            eff,
            pillarMajor,
            pillarMinor,
            vision: parseInt(visionInput.value) || 3,
            ouie: parseInt(ouieInput.value) || 3,
            bagage,
            pureHistoryRoll: !!(pureHistoryRollCheck && pureHistoryRollCheck.checked),
            metierValue: metierSelect ? metierSelect.value : '1',
            checkedCount,
            arcaneChecked,
            arcaneSpecsCount: arcaneSpecsAcquired.length,
            over3Checks
        });
        const { errors, budgetTotal, ptsUsed, ptsRemaining, expected } = vRes;
        if (vitals.ptsLeft) {
            if (sheetMode === 'evolution') {
                vitals.ptsLeft.textContent = (errors.length === 0)
                    ? 'Mode Évolution — Total ' + ptsUsed + ' pts'
                    : ('Mode Évolution — ' + errors.length + ' erreur(s)');
            } else {
                vitals.ptsLeft.textContent = (errors.length === 0)
                    ? 'Fiche valide — Total ' + ptsUsed + '/' + budgetTotal
                    : (ptsRemaining + ' pt(s) d\u2019écart (Total ' + ptsUsed + '/' + budgetTotal + ')');
            }
            vitals.ptsLeft.style.color = (errors.length === 0) ? '#34d399' : 'var(--vital-ruby)';
        }
        const validMsg = document.getElementById('csValidationMsg');
        if (validMsg) {
            validMsg.innerHTML = '';
            const rule = document.createElement('div');
            rule.style.cssText = 'font-size:0.78rem;color:var(--text-secondary);margin-bottom:6px;';
            rule.textContent = expected;
            validMsg.appendChild(rule);
            if (errors.length === 0) {
                const ok = document.createElement('div');
                ok.style.cssText = 'font-size:0.8rem;color:#34d399;font-weight:700;';
                ok.textContent = (sheetMode === 'evolution')
                    ? '✓ Fiche conforme aux règles d\u2019évolution (Livre I §5 & Livre II §6.1).'
                    : '✓ Budget conforme au Livre I §3. Pensez au don racial + historique (Livre VII).';
                validMsg.appendChild(ok);
            } else {
                const ul = document.createElement('ul');
                ul.style.cssText = 'margin:0;padding-left:18px;font-size:0.8rem;color:var(--vital-ruby);';
                errors.forEach(e => { const li = document.createElement('li'); li.textContent = e; ul.appendChild(li); });
                validMsg.appendChild(ul);
            }
        }

        // Détail d'historique sous les menus (intitulé complet + effet/rappel).
        const histDetail = document.getElementById('csHistoryDetail');
        if (histDetail) {
            histDetail.innerHTML = '';
            const rows = [];
            const ep = currentEnfanceEpoque();
            const enfList = currentEnfances();
            const metEp = currentMetierEpoque();
            const metList = currentMetiers();
            if (enfanceSelect && enfList[parseInt(enfanceSelect.value) - 1]) rows.push(['Enfance [' + ep + ']', enfList[parseInt(enfanceSelect.value) - 1]]);
            if (metierSelect && metierSelect.value !== '0' && metList[parseInt(metierSelect.value) - 1]) rows.push(['Métier [' + metEp + ']', metList[parseInt(metierSelect.value) - 1]]);
            if (evenementSelect && evenementSelect.value !== '0' && EVENEMENTS[parseInt(evenementSelect.value) - 1]) rows.push(['Événement', EVENEMENTS[parseInt(evenementSelect.value) - 1]]);
            for (const [label, entry] of rows) {
                const div = document.createElement('div');
                div.style.cssText = 'font-size:0.78rem;color:var(--text-secondary);margin-top:4px;';
                const b = document.createElement('strong');
                b.style.color = 'var(--text-primary)';
                b.textContent = label + ' : ' + entry.n + ' — ';
                div.appendChild(b);
                div.appendChild(document.createTextNode(entry.d));
                histDetail.appendChild(div);
            }
        }

        updateSkillsLimit(bagage);
        refreshStepperTitles();
        refreshFicheTechs();
        refreshFicheMartialSpecs(skillLvls);
        refreshFicheSpells(eff, skillLvls);
        refreshFicheArcaneSpecs(eff);
        refreshFicheProgression(eff, skillLvls);
        const eqMetrics = refreshFicheEquipment(race, giftIdx);
        const mirBase = (profile === 'sbire') ? 0 : 1;
        const absMax = (eqMetrics && eqMetrics.totalAbsorption) || 0;
        refreshFicheLive({ paBase, capBase, maxBase, essBase, mirBase, absMax, race, giftIdx });
        scheduleSync();
    }

    // Tasse les cases cochées vers les premières positions de chaque
    // compétence : seul le nombre de cases compte (+1 palier par case),
    // un trou (ex. case 2 cochée sans la 1) est refermé automatiquement.
    function normalizeSkillBoxes() {
        const groups = {};
        document.querySelectorAll('.skill-check').forEach(cb => {
            const base = cb.id.replace(/-\d$/, '');
            (groups[base] = groups[base] || []).push(cb);
        });
        for (const base in groups) {
            const boxes = groups[base].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
            const n = boxes.filter(cb => cb.checked).length;
            boxes.forEach((cb, i) => { cb.checked = i < n; });
        }
    }

    function updateSkillsLimit(maxTrained) {
        normalizeSkillBoxes();
        const checkboxes = document.querySelectorAll('.skill-check:checked');
        const countSpan = document.getElementById('trainedSkillsChecked');
        if (sheetMode === 'evolution') {
            if (countSpan) {
                countSpan.textContent = `${checkboxes.length} entr. (Bagage ${maxTrained})`;
                countSpan.style.color = 'var(--arcane-cyan)';
            }
            document.querySelectorAll('.skill-check:not(:checked)').forEach(cb => {
                const m = cb.id.match(/-(\d+)$/);
                if (!m || parseInt(m[1], 10) <= 3) cb.removeAttribute('title');
            });
            return;
        }
        if (countSpan) countSpan.textContent = `${checkboxes.length} / ${maxTrained}`;
        if (checkboxes.length > maxTrained && countSpan) {
            countSpan.style.color = 'var(--vital-ruby)';
        } else if (countSpan) {
            countSpan.style.color = 'var(--arcane-cyan)';
        }
        // Survol des cases non cochées : prévient quand le quota est plein.
        const fullMsg = checkboxes.length >= Math.max(1, maxTrained)
            ? 'Bagage de création plein : ' + checkboxes.length + '/' + maxTrained + ' (fixé à la création, jamais farmable en jeu). Décoche 1 case ailleurs pour en cocher ici.'
            : '';
        document.querySelectorAll('.skill-check:not(:checked)').forEach(cb => {
            const m = cb.id.match(/-(\d+)$/);
            if (m && parseInt(m[1], 10) > 3) return;
            if (fullMsg) cb.title = fullMsg;
            else cb.removeAttribute('title');
        });
    }

    // Piliers (Livre I §3) : changer de pilier ÉCHANGE les valeurs avec
    // l'ancien pilier (budget total conservé), force la cible du nouveau
    // (majeur = 5 Héros / 4 Élite, mineur = 4) puis recalcule tout.
    function applyPillarTargets() {
        if (sheetMode === 'evolution') return;
        if (!pillarMajorSelect || !pillarMinorSelect) return;
        if (profileSelect && profileSelect.value === 'sbire') return;
        const isHero = !profileSelect || profileSelect.value === 'hero';
        const maj = pillarMajorSelect.value, min = pillarMinorSelect.value;
        if (attrInputs[maj]) attrInputs[maj].value = isHero ? 5 : 4;
        if (attrInputs[min] && min !== maj) attrInputs[min].value = 4;
    }

    function syncPillarPrev() {
        if (pillarMajorSelect) pillarMajorSelect.dataset.prev = pillarMajorSelect.value;
        if (pillarMinorSelect) pillarMinorSelect.dataset.prev = pillarMinorSelect.value;
    }

    // ---- TECHNIQUES ASSOCIÉES (Fabrique puzzle, Livre III §15 / chap-38) ----
    // Bibliothèque rangée par personnage (clé par onglet, pont
    // FabriqueCharStore js/fabrique.js, même origine : Livre IX + popout).
    // Une technique est « associée » au personnage affiché quand sa
    // compétence liée est entraînée sur cette fiche (comparaison par
    // préfixe : 'Maniement d'Arme' couvre 'Maniement d'Arme (...)').
    const FAB_LIB_KEY = 'fabrique-puzzle-v2'; /* legs global (repli sans pont) */
    function readFabLibrary() {
        try {
            // Rangement par personnage : la fiche lit la bibliothèque de
            // l'onglet affiché (pont FabriqueCharStore, js/fabrique.js).
            if (window.FabriqueCharStore) {
                const id = activeTabId();
                if (!id) return [];
                const per = window.FabriqueCharStore.read(id);
                if (per && Array.isArray(per.list)) return per.list;
                return [];
            }
            const raw = localStorage.getItem(FAB_LIB_KEY);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            if (!parsed || !Array.isArray(parsed.list)) return [];
            return parsed.list;
        } catch (e) { return []; }
    }
    function normSkill(s) { return String(s || '').toLowerCase().trim(); }
    function trainedSkillNames() {
        const out = [];
        document.querySelectorAll('.skill-check:checked').forEach(cb => {
            const n = cb.getAttribute('data-skill') || '';
            if (n && out.indexOf(n) < 0) out.push(n);
        });
        return out;
    }
    function techIsLinked(entrySkill, trained) {
        const e = normSkill(entrySkill);
        if (!e) return false;
        return trained.some(t => {
            const n = normSkill(t);
            return n === e || n.indexOf(e) === 0 || e.indexOf(n) === 0;
        });
    }
    function refreshFicheTechs() {
        const list = document.getElementById('csTechList');
        if (!list) return;
        const count = document.getElementById('csTechCount');
        // Seules les techniques avec un contenu (ensemble ou pièces) comptent :
        // les brouillons vides (nom auto « Technique Maison ») restent cachés.
        const lib = readFabLibrary().filter(e => e && e.data &&
            (e.data.chassis || (e.data.order && e.data.order.length)));
        const trained = trainedSkillNames();
        const rows = lib.map(e => ({
            e,
            label: (e.name || e.auto || 'Technique sans nom'),
            skill: e.skill || (e.data && e.data.ensSkill) || '',
            linked: false
        }));
        rows.forEach(r => { r.linked = techIsLinked(r.skill, trained); });
        rows.sort((a, b) => ((b.linked ? 1 : 0) - (a.linked ? 1 : 0)));
        list.innerHTML = '';
        const nbLinked = rows.filter(r => r.linked).length;
        if (count) {
            count.textContent = lib.length
                ? (nbLinked + ' associée' + (nbLinked > 1 ? 's' : '') + ' / ' + lib.length)
                : '0 technique forgée';
            count.className = 'pill-badge ' + (nbLinked ? 'amber' : 'cyan');
        }
        if (!lib.length) {
            const li = document.createElement('li');
            const em = document.createElement('em');
            em.textContent = 'Aucune technique forgée pour l’instant — ouvre la Fabrique ci-dessous.';
            li.appendChild(em);
            list.appendChild(li);
            return;
        }
        rows.forEach(r => {
            const li = document.createElement('li');
            if (!r.linked) li.style.opacity = '0.62';
            const b = document.createElement('strong');
            b.textContent = r.label;
            li.appendChild(b);
            const meta = [];
            if (typeof r.e.xp === 'number' && typeof r.e.pa === 'number')
                meta.push(r.e.xp + ' XP + ' + r.e.pa + ' PA');
            if (r.skill) meta.push('liée : ' + r.skill);
            if (r.e.status === 'signature') meta.push('SIGNATURE (MJ)');
            else if (r.e.status === 'invalide') meta.push('à corriger');
            if (meta.length) li.appendChild(document.createTextNode(' — ' + meta.join(' · ')));
            if (r.linked) {
                li.appendChild(document.createTextNode(' '));
                const badge = document.createElement('span');
                badge.className = 'pill-badge amber';
                badge.textContent = 'associée';
                badge.title = 'Compétence liée entraînée sur cette fiche.';
                li.appendChild(badge);
            }
            list.appendChild(li);
        });
    }
    window.refreshFicheTechs = refreshFicheTechs;

    /* La fabrique intégrée suit le personnage affiché : changement d'onglet,
       duplication, import, transfert serveur. Force = recharge même si l'id
       n'a pas changé (import de techniques). */
    function notifyTechsContextChanged(forceFab) {
        if (window.refreshFabriqueLib) { try { window.refreshFabriqueLib(forceFab); } catch (e) { /* ignore */ } }
        refreshFicheTechs();
    }

    // ---- SPÉCIALISATIONS MARTIALES & PROFANES (PJ-016, PJ-017) ----
    const martialSkillSel = document.getElementById('csMartialSpecSkill');
    const martialOnlyTrainedChk = document.getElementById('csMartialSpecOnlyTrained');
    const martialSearchInp = document.getElementById('csMartialSpecSearch');
    const martialSpecSel = document.getElementById('csMartialSpecSelect');
    const martialAddBtn = document.getElementById('csMartialSpecAdd');
    const martialPreviewEl = document.getElementById('csMartialSpecPreview');

    function getMartialSpecsList() {
        return (sheetExtras.specializations && Array.isArray(sheetExtras.specializations.martial))
            ? sheetExtras.specializations.martial : [];
    }
    function setMartialSpecsList(arr) {
        if (!sheetExtras.specializations || typeof sheetExtras.specializations !== 'object') {
            sheetExtras.specializations = {};
        }
        sheetExtras.specializations.martial = arr;
    }
    function getMartialCatalog() {
        const list = CodexData.l3 && CodexData.l3.mecaniques && CodexData.l3.mecaniques.specialisations;
        return Array.isArray(list) ? list : [];
    }
    function populateMartialSkillFilter() {
        if (!martialSkillSel || martialSkillSel.options.length > 1) return;
        const seen = new Set();
        document.querySelectorAll('.skill-check').forEach(cb => {
            if (cb.hasAttribute('data-arcane')) return;
            const n = cb.getAttribute('data-skill') || '';
            if (n && !seen.has(n)) {
                seen.add(n);
                const opt = document.createElement('option');
                opt.value = n;
                opt.textContent = n;
                martialSkillSel.appendChild(opt);
            }
        });
    }
    function updateMartialSpecPreview(trainedSet) {
        if (!martialPreviewEl || !martialSpecSel) return;
        const catalog = getMartialCatalog();
        if (!catalog.length) {
            martialPreviewEl.textContent = 'Catalogue des 198 spécialisations indisponible hors serveur (data/livre_3.json non chargé).';
            return;
        }
        const nom = martialSpecSel.value;
        const spec = catalog.find(s => s.nom === nom);
        if (!spec) {
            martialPreviewEl.textContent = 'Aucune spécialisation disponible pour ce filtre.';
            return;
        }
        const acquired = new Set(getMartialSpecsList());
        const tSet = trainedSet || new Set(Object.keys(getSkillLevels()));
        const pr = evaluateMartialSpecPrereqs(spec, tSet, acquired);
        const skTxt = pr.skills.join(' / ') + (pr.skillTrained ? ' ✓' : ' (non entraînée)');
        const parTxt = pr.parentName ? ('Parente : ' + pr.parentName + (pr.parentOk ? ' ✓' : ' ⚠ requise')) : 'Racine (sans parente)';
        martialPreviewEl.textContent = `[${skTxt} · ${spec.type || '—'} · ${parTxt}] ${spec.effets || ''}`;
    }
    function refreshMartialSpecCatalog(trainedSet) {
        if (!martialSpecSel) return;
        populateMartialSkillFilter();
        const catalog = getMartialCatalog();
        const skillFilter = martialSkillSel ? martialSkillSel.value : '';
        const onlyTrained = !!(martialOnlyTrainedChk && martialOnlyTrainedChk.checked);
        const q = martialSearchInp ? martialSearchInp.value.trim().toLowerCase() : '';
        const acquired = new Set(getMartialSpecsList());
        const tSet = trainedSet || new Set(Object.keys(getSkillLevels()));
        const prevVal = martialSpecSel.value;
        const filtered = catalog.filter(s => {
            if (acquired.has(s.nom)) return false;
            const pr = evaluateMartialSpecPrereqs(s, tSet, acquired);
            if (skillFilter && !pr.skills.includes(skillFilter)) return false;
            if (onlyTrained && !pr.skillTrained) return false;
            if (q) {
                const hay = (s.nom + ' ' + (s.source || '') + ' ' + (s.effets || '') + ' ' + (s.type || '') + ' ' + (s.parente || '')).toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });
        martialSpecSel.innerHTML = '';
        filtered.forEach(s => {
            const pr = evaluateMartialSpecPrereqs(s, tSet, acquired);
            const opt = document.createElement('option');
            opt.value = s.nom;
            const mark = pr.ok ? '' : (!pr.skillTrained ? ' [comp. non entr.]' : ' [parente requise]');
            opt.textContent = `${s.nom} (${pr.skills[0] || s.source})${mark}`;
            martialSpecSel.appendChild(opt);
        });
        if (prevVal && filtered.some(s => s.nom === prevVal)) martialSpecSel.value = prevVal;
        if (martialAddBtn) martialAddBtn.disabled = !martialSpecSel.value;
        updateMartialSpecPreview(tSet);
    }
    function refreshFicheMartialSpecs(skillLvls) {
        const trainedSet = new Set(Object.keys(skillLvls || getSkillLevels()));
        refreshMartialSpecCatalog(trainedSet);
        const listEl = document.getElementById('csMartialSpecList');
        const countEl = document.getElementById('csMartialSpecCount');
        if (!listEl) return;
        const acquired = getMartialSpecsList();
        const acquiredSet = new Set(acquired);
        const catalog = getMartialCatalog();
        const byNom = new Map(catalog.map(s => [s.nom, s]));
        if (countEl) {
            countEl.textContent = acquired.length + ' spé. acquise' + (acquired.length > 1 ? 's' : '');
            countEl.className = 'pill-badge ' + (acquired.length ? 'amber' : 'cyan');
        }
        listEl.innerHTML = '';
        if (!acquired.length) {
            const li = document.createElement('li');
            const em = document.createElement('em');
            em.textContent = 'Aucune spécialisation martiale ou profane acquise.';
            li.appendChild(em);
            listEl.appendChild(li);
            return;
        }
        acquired.forEach((nom, idx) => {
            const spec = byNom.get(nom);
            const li = document.createElement('li');
            li.style.display = 'flex';
            li.style.justifyContent = 'space-between';
            li.style.alignItems = 'flex-start';
            li.style.gap = '8px';
            const body = document.createElement('div');
            const b = document.createElement('strong');
            b.textContent = nom;
            body.appendChild(b);
            if (spec) {
                const pr = evaluateMartialSpecPrereqs(spec, trainedSet, acquiredSet);
                const skTxt = pr.skills.join(' / ') + (pr.skillTrained ? ' ✓' : ' ⚠ (non entraînée)');
                const parTxt = pr.parentName
                    ? ('parente : ' + pr.parentName + (pr.parentOk ? ' ✓' : ' ⚠ (requise)'))
                    : 'racine';
                body.appendChild(document.createTextNode(` — ${skTxt} · ${spec.type || '—'} · ${parTxt}`));
                if (spec.effets) {
                    const sub = document.createElement('div');
                    sub.style.cssText = 'font-size:0.75rem;color:var(--text-secondary);margin-top:2px;';
                    sub.textContent = spec.effets;
                    body.appendChild(sub);
                }
            }
            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'tool-btn secondary';
            delBtn.style.cssText = 'padding:2px 8px;font-size:0.75rem;flex:0 0 auto;';
            delBtn.textContent = '×';
            delBtn.title = 'Retirer cette spécialisation';
            delBtn.addEventListener('click', () => {
                const next = getMartialSpecsList().slice();
                next.splice(idx, 1);
                setMartialSpecsList(next);
                updateCharacterCalculations();
                flushSync();
            });
            li.appendChild(body);
            li.appendChild(delBtn);
            listEl.appendChild(li);
        });
    }
    if (martialSkillSel) martialSkillSel.addEventListener('change', () => refreshMartialSpecCatalog());
    if (martialOnlyTrainedChk) martialOnlyTrainedChk.addEventListener('change', () => refreshMartialSpecCatalog());
    if (martialSearchInp) martialSearchInp.addEventListener('input', () => refreshMartialSpecCatalog());
    if (martialSpecSel) martialSpecSel.addEventListener('change', () => updateMartialSpecPreview());
    if (martialAddBtn) {
        martialAddBtn.addEventListener('click', () => {
            const nom = martialSpecSel ? martialSpecSel.value : '';
            if (!nom) return;
            const cur = getMartialSpecsList().slice();
            if (!cur.includes(nom)) {
                const catalog = getMartialCatalog();
                const spec = catalog.find(s => s.nom === nom);
                const pr = spec ? evaluateMartialSpecPrereqs(spec, new Set(Object.keys(getSkillLevels())), new Set(cur)) : { ok: true };
                cur.push(nom);
                setMartialSpecsList(cur);
                updateCharacterCalculations();
                flushSync();
                if (!pr.ok) {
                    const warn = !pr.skillTrained ? 'compétence liée non entraînée' : ('parente requise : ' + pr.parentName);
                    showToast('Spécialisation ajoutée (' + warn + ') : ' + nom);
                } else {
                    showToast('Spécialisation ajoutée : ' + nom);
                }
            }
        });
    }

    // ---- GRIMOIRE ARCANIQUE : SORTS FORGÉS (PJ-011) & 330 SPÉCIALISATIONS (PJ-012) ----
    function getSheetSpells() {
        return Array.isArray(sheetExtras.spells) ? sheetExtras.spells : [];
    }
    function getArcaneSpecsList() {
        return (sheetExtras.specializations && Array.isArray(sheetExtras.specializations.arcane))
            ? sheetExtras.specializations.arcane : [];
    }
    function setArcaneSpecsList(arr) {
        if (!sheetExtras.specializations || typeof sheetExtras.specializations !== 'object') {
            sheetExtras.specializations = {};
        }
        sheetExtras.specializations.arcane = arr;
    }
    function getArcaneCatalog() {
        const list = CodexData.l4 && CodexData.l4.mecaniques && CodexData.l4.mecaniques.specialisations_arcanes;
        return Array.isArray(list) ? list : [];
    }
    function spellRangeForVoie(voie, eff, skillLvls) {
        const v = String(voie || '');
        if (!v.toLowerCase().startsWith('magie')) return null;
        if (!eff || eff.mag <= 0) return 0;
        if (v === 'Magie Élémentale') return computeSpellRange(eff.mag, skillLvls['Magie Élémentale'] || 0);
        if (v === 'Magie Primale') return computeSpellRange(eff.mag, skillLvls['Magie Primale'] || 0);
        if (v === "Magie de l'Esprit") return computeSpellRange(eff.mag, skillLvls["Magie de l'Esprit"] || 0);
        const bestE = Math.max(skillLvls['Magie Élémentale'] || 0, skillLvls['Magie Primale'] || 0, skillLvls["Magie de l'Esprit"] || 0);
        return computeSpellRange(eff.mag, bestE);
    }
    function refreshFicheSpells(eff, skillLvls) {
        const listEl = document.getElementById('csSpellList');
        const countEl = document.getElementById('csSpellCount');
        if (!listEl) return;
        const spells = getSheetSpells();
        if (countEl) {
            countEl.textContent = spells.length + ' sort' + (spells.length > 1 ? 's' : '') + ' forgé' + (spells.length > 1 ? 's' : '');
            countEl.className = 'pill-badge ' + (spells.length ? 'amber' : 'cyan');
        }
        listEl.innerHTML = '';
        if (!spells.length) {
            const li = document.createElement('li');
            const em = document.createElement('em');
            em.textContent = 'Aucun sort enregistré — forge-en un dans l’Atelier (Livre IX chap. 34).';
            li.appendChild(em);
            listEl.appendChild(li);
            return;
        }
        spells.forEach((sp, idx) => {
            const li = document.createElement('li');
            li.style.display = 'flex';
            li.style.justifyContent = 'space-between';
            li.style.alignItems = 'flex-start';
            li.style.gap = '8px';
            const body = document.createElement('div');
            const b = document.createElement('strong');
            b.textContent = sp.name || 'Sort sans nom';
            body.appendChild(b);
            const meta = [];
            meta.push((sp.xp || 0) + ' XP / ' + (sp.pa || 0) + ' PA');
            if (sp.isReaction) meta.push('Réaction');
            if (sp.voie) meta.push(sp.voie);
            const r = spellRangeForVoie(sp.voie, eff, skillLvls || {});
            if (r !== null) meta.push(r > 0 ? ('portée ' + r + ' c.') : 'MAG 0 — inactif');
            body.appendChild(document.createTextNode(' — ' + meta.join(' · ')));
            if (Array.isArray(sp.effects) && sp.effects.length) {
                const sub = document.createElement('div');
                sub.style.cssText = 'font-size:0.75rem;color:var(--text-secondary);margin-top:2px;';
                sub.textContent = sp.effects.join(' ; ');
                body.appendChild(sub);
            }
            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'tool-btn secondary';
            delBtn.style.cssText = 'padding:2px 8px;font-size:0.75rem;flex:0 0 auto;';
            delBtn.textContent = '×';
            delBtn.title = 'Retirer ce sort de la fiche';
            delBtn.addEventListener('click', () => {
                const cur = getSheetSpells().slice();
                cur.splice(idx, 1);
                sheetExtras.spells = cur;
                updateCharacterCalculations();
                flushSync();
            });
            li.appendChild(body);
            li.appendChild(delBtn);
            listEl.appendChild(li);
        });
    }

    const arcaneVoieSel = document.getElementById('csArcaneSpecVoie');
    const arcaneSearchInp = document.getElementById('csArcaneSpecSearch');
    const arcaneSpecSel = document.getElementById('csArcaneSpecSelect');
    const arcaneAddBtn = document.getElementById('csArcaneSpecAdd');
    const arcanePreviewEl = document.getElementById('csArcaneSpecPreview');
    const arcaneLockEl = document.getElementById('csArcaneSpecLock');

    function updateArcaneSpecPreview() {
        if (!arcanePreviewEl || !arcaneSpecSel) return;
        const catalog = getArcaneCatalog();
        if (!catalog.length) {
            arcanePreviewEl.textContent = 'Catalogue des 330 spécialisations indisponible hors serveur (data/livre_4.json non chargé).';
            return;
        }
        const nom = arcaneSpecSel.value;
        const spec = catalog.find(s => s.nom === nom);
        if (!spec) {
            arcanePreviewEl.textContent = 'Aucune spécialisation disponible pour ce filtre.';
            return;
        }
        const pa = inferArcaneSpecPa(spec);
        const par = spec.parente ? ('Parente : ' + spec.parente) : 'Racine (sans parente)';
        arcanePreviewEl.textContent = `[${normalizeArcaneVoie(spec.source)} · ${spec.type || '—'} · ${pa} · ${par}] ${spec.effets || ''}`;
    }

    function refreshArcaneSpecCatalog() {
        if (!arcaneSpecSel) return;
        const catalog = getArcaneCatalog();
        const voieFilter = arcaneVoieSel ? arcaneVoieSel.value : '';
        const q = arcaneSearchInp ? arcaneSearchInp.value.trim().toLowerCase() : '';
        const acquired = new Set(getArcaneSpecsList());
        const prevVal = arcaneSpecSel.value;
        const filtered = catalog.filter(s => {
            if (acquired.has(s.nom)) return false;
            const v = normalizeArcaneVoie(s.source);
            if (voieFilter && v !== voieFilter) return false;
            if (q) {
                const hay = (s.nom + ' ' + (s.effets || '') + ' ' + (s.type || '') + ' ' + (s.parente || '')).toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });
        arcaneSpecSel.innerHTML = '';
        filtered.forEach(s => {
            const opt = document.createElement('option');
            opt.value = s.nom;
            opt.textContent = `${s.nom} (${normalizeArcaneVoie(s.source).replace('Magie ', '')} · ${inferArcaneSpecPa(s)})`;
            arcaneSpecSel.appendChild(opt);
        });
        if (prevVal && filtered.some(s => s.nom === prevVal)) arcaneSpecSel.value = prevVal;
        updateArcaneSpecPreview();
    }

    function refreshFicheArcaneSpecs(eff) {
        refreshArcaneSpecCatalog();
        const listEl = document.getElementById('csArcaneSpecList');
        const countEl = document.getElementById('csArcaneSpecCount');
        const isLocked = !eff || eff.mag <= 0;
        if (arcaneLockEl) arcaneLockEl.style.display = isLocked ? '' : 'none';
        if (arcaneAddBtn) arcaneAddBtn.disabled = isLocked || !arcaneSpecSel || !arcaneSpecSel.value;
        if (!listEl) return;
        const acquired = getArcaneSpecsList();
        const acquiredSet = new Set(acquired);
        const catalog = getArcaneCatalog();
        const byNom = new Map(catalog.map(s => [s.nom, s]));
        if (countEl) {
            countEl.textContent = acquired.length + ' spé. arcanique' + (acquired.length > 1 ? 's' : '');
            countEl.className = 'pill-badge ' + (acquired.length ? 'amber' : 'cyan');
        }
        listEl.innerHTML = '';
        if (!acquired.length) {
            const li = document.createElement('li');
            const em = document.createElement('em');
            em.textContent = 'Aucune spécialisation arcanique acquise.';
            li.appendChild(em);
            listEl.appendChild(li);
            return;
        }
        acquired.forEach((nom, idx) => {
            const spec = byNom.get(nom);
            const li = document.createElement('li');
            li.style.display = 'flex';
            li.style.justifyContent = 'space-between';
            li.style.alignItems = 'flex-start';
            li.style.gap = '8px';
            if (isLocked) li.style.opacity = '0.62';
            const body = document.createElement('div');
            const b = document.createElement('strong');
            b.textContent = nom;
            body.appendChild(b);
            if (spec) {
                const pa = inferArcaneSpecPa(spec);
                const voie = normalizeArcaneVoie(spec.source);
                const parTxt = spec.parente
                    ? ('parente : ' + spec.parente + (acquiredSet.has(spec.parente) ? ' ✓' : ' ⚠ (requise)'))
                    : 'racine';
                body.appendChild(document.createTextNode(` — ${voie} · ${pa} · ${spec.type || '—'} · ${parTxt}`));
                if (spec.effets) {
                    const sub = document.createElement('div');
                    sub.style.cssText = 'font-size:0.75rem;color:var(--text-secondary);margin-top:2px;';
                    sub.textContent = spec.effets;
                    body.appendChild(sub);
                }
            }
            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'tool-btn secondary';
            delBtn.style.cssText = 'padding:2px 8px;font-size:0.75rem;flex:0 0 auto;';
            delBtn.textContent = '×';
            delBtn.title = 'Retirer cette spécialisation';
            delBtn.addEventListener('click', () => {
                const next = getArcaneSpecsList().slice();
                next.splice(idx, 1);
                setArcaneSpecsList(next);
                updateCharacterCalculations();
                flushSync();
            });
            li.appendChild(body);
            li.appendChild(delBtn);
            listEl.appendChild(li);
        });
    }

    if (arcaneVoieSel) arcaneVoieSel.addEventListener('change', refreshArcaneSpecCatalog);
    if (arcaneSearchInp) arcaneSearchInp.addEventListener('input', refreshArcaneSpecCatalog);
    if (arcaneSpecSel) arcaneSpecSel.addEventListener('change', updateArcaneSpecPreview);
    if (arcaneAddBtn) {
        arcaneAddBtn.addEventListener('click', () => {
            const magNow = parseInt(attrInputs.mag ? attrInputs.mag.value : '0', 10) || 0;
            if (magNow <= 0) {
                showStepBlockTip(arcaneAddBtn, 'Place au moins 1 point en Magie (MAG) pour acquérir une spécialisation arcanique (Livre IV §18).');
                return;
            }
            const nom = arcaneSpecSel ? arcaneSpecSel.value : '';
            if (!nom) return;
            const cur = getArcaneSpecsList().slice();
            if (!cur.includes(nom)) {
                cur.push(nom);
                setArcaneSpecsList(cur);
                updateCharacterCalculations();
                flushSync();
                showToast('Spécialisation arcanique ajoutée : ' + nom);
            }
        });
    }

    window.CodexSheetArcana = {
        getActiveName() {
            const tab = getActiveTab();
            return (nameInput && nameInput.value.trim()) || (tab && tabDisplayName(tab)) || 'Personnage actif';
        },
        addSpell(spell) {
            if (!spell || !spell.name) return false;
            const cur = getSheetSpells().slice();
            const entry = {
                id: 'sp_' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36),
                name: String(spell.name).trim(),
                voie: String(spell.voie || 'Magie (5e Force)'),
                categories: Array.isArray(spell.categories) ? spell.categories.slice() : [],
                isReaction: !!spell.isReaction,
                pa: parseInt(spell.pa, 10) || 0,
                xp: parseInt(spell.xp, 10) || 0,
                desc: String(spell.desc || ''),
                effects: Array.isArray(spell.effects) ? spell.effects.slice() : []
            };
            cur.push(entry);
            sheetExtras.spells = cur;
            updateCharacterCalculations();
            flushSync();
            return true;
        }
    };

    // ---- PROGRESSION ORGANIQUE, PISTES & XP (PJ-013, PJ-014, PJ-015) ----
    const xpFreeBadge = document.getElementById('csXpFreeBadge');
    const xpLinkedBadge = document.getElementById('csXpLinkedBadge');
    const xpTotalBadge = document.getElementById('csXpTotalBadge');
    const xpFreeInput = document.getElementById('csXpFreeInput');
    const xpTotalInput = document.getElementById('csXpTotalInput');
    const progSkillSel = document.getElementById('csProgSkillSelect');
    const progTickBtn = document.getElementById('csProgTickBtn');
    const progUntickBtn = document.getElementById('csProgUntickBtn');
    const progAddLinkedBtn = document.getElementById('csProgAddLinkedBtn');
    const progActiveList = document.getElementById('csProgActiveList');
    const xpBuyTypeSel = document.getElementById('csXpBuyType');
    const xpBuyTargetSel = document.getElementById('csXpBuyTarget');
    const xpBuyPowerCost = document.getElementById('csXpBuyPowerCost');
    const xpBuyNote = document.getElementById('csXpBuyNote');
    const xpBuyBtn = document.getElementById('csXpBuyBtn');
    const xpBuyPreview = document.getElementById('csXpBuyPreview');
    const xpLogList = document.getElementById('csXpLogList');
    const xpLogClearBtn = document.getElementById('csXpLogClear');

    function ensureXpState() {
        if (!sheetExtras.xp || typeof sheetExtras.xp !== 'object') {
            sheetExtras.xp = { free: 0, total: 0, log: [] };
        }
        sheetExtras.xp.free = Math.max(0, parseInt(sheetExtras.xp.free, 10) || 0);
        sheetExtras.xp.total = Math.max(0, parseInt(sheetExtras.xp.total, 10) || 0);
        if (!Array.isArray(sheetExtras.xp.log)) sheetExtras.xp.log = [];
        return sheetExtras.xp;
    }
    function ensureProgressState() {
        if (!sheetExtras.progress || typeof sheetExtras.progress !== 'object') {
            sheetExtras.progress = {};
        }
        return sheetExtras.progress;
    }
    function getAllSkillsMeta(eff) {
        const ext = { ...eff };
        ext.vision = parseInt(visionInput ? visionInput.value : '3', 10) || 3;
        ext.ouie = parseInt(ouieInput ? ouieInput.value : '3', 10) || 3;
        const map = new Map();
        document.querySelectorAll('.skill-check').forEach(cb => {
            const idBase = cb.id.replace(/-\d$/, '');
            if (map.has(idBase)) return;
            const name = cb.getAttribute('data-skill') || idBase;
            const raw = cb.getAttribute('data-attrs') || cb.getAttribute('data-attr') || '';
            const attrs = raw.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
            const mag = cb.hasAttribute('data-mag');
            const arcane = cb.hasAttribute('data-arcane');
            let score = skillBaseScore(attrs, ext);
            if (mag && ext.mag > 0) score = Math.max(score, ext.mag);
            if (arcane && ext.mag <= 0) score = Math.max(1, ext.int || 1);
            score = Math.max(1, score);
            map.set(idBase, { idBase, name, attrs, mag, arcane, score, locked: arcane && ext.mag <= 0 });
        });
        return Array.from(map.values());
    }
    function currentEffSnapshot() {
        const eff = {};
        for (const k of CORE8) {
            eff[k] = parseInt(attrInputs[k] ? attrInputs[k].value : '0', 10) || 0;
        }
        return eff;
    }
    function computePurchaseContext(eff, skillLvls) {
        const metaList = getAllSkillsMeta(eff);
        const byName = new Map(metaList.map(m => [m.name, m]));
        const prog = ensureProgressState();
        const xp = ensureXpState();
        const type = xpBuyTypeSel ? xpBuyTypeSel.value : 'training';
        const target = xpBuyTargetSel ? xpBuyTargetSel.value : '';
        let normalCost = 0;
        let label = '';
        let eligibleNames = [];
        let blockMsg = '';

        if (type === 'attr') {
            const k = target || 'for';
            const cur = eff[k] !== undefined ? eff[k] : 1;
            normalCost = cur + 1;
            label = 'Attribut ' + k.toUpperCase() + ' (' + cur + ' → ' + (cur + 1) + ')';
            if (cur >= 10) blockMsg = 'Attribut déjà au plafond absolu (10).';
            eligibleNames = metaList.filter(m => m.attrs.includes(k) || (k === 'mag' && m.arcane)).map(m => m.name);
        } else if (type === 'training') {
            const m = byName.get(target) || metaList[0];
            if (m) {
                const lvl = skillLvls[m.name] || 0;
                normalCost = 5;
                label = '+1 Entraînement : ' + m.name + ' (' + lvl + ' → ' + (lvl + 1) + ')';
                if (m.locked) blockMsg = 'Voie arcanique verrouillée tant que MAG = 0 (Livre IV §18).';
                else if (lvl >= 6) blockMsg = 'Maximum absolu atteint (6 entraînements).';
                else if (lvl >= 3 && baseCrans(m.score) + 3 < 6) blockMsg = 'Cases 4–6 verrouillées tant que le dé n’atteint pas 2d6 (Livre II §6.1).';
                eligibleNames = [m.name];
            }
        } else if (type === 'spec') {
            const m = byName.get(target) || metaList[0];
            if (m) {
                normalCost = 5;
                const note = (xpBuyNote && xpBuyNote.value.trim()) ? (' — ' + xpBuyNote.value.trim()) : '';
                label = 'Spécialisation (' + m.name + ')' + note;
                if (m.locked) blockMsg = 'Voie arcanique verrouillée tant que MAG = 0 (Livre IV §18).';
                eligibleNames = [m.name];
            }
        } else if (type === 'power') {
            const m = byName.get(target) || metaList[0];
            normalCost = Math.max(1, parseInt(xpBuyPowerCost ? xpBuyPowerCost.value : '3', 10) || 1);
            const note = (xpBuyNote && xpBuyNote.value.trim()) ? (' — ' + xpBuyNote.value.trim()) : '';
            label = 'Sort / Technique (' + (m ? m.name : 'Général') + ')' + note;
            if (m && m.locked) blockMsg = 'Voie arcanique verrouillée tant que MAG = 0 (Livre IV §18).';
            if (m) eligibleNames = [m.name];
        }

        const eligSet = new Set(eligibleNames);
        const eligibleLinked = {};
        const otherLinked = {};
        for (const [sName, st] of Object.entries(prog)) {
            const amt = Math.max(0, parseInt(st && st.linkedXp, 10) || 0);
            if (amt <= 0) continue;
            if (eligSet.has(sName)) eligibleLinked[sName] = amt;
            else otherLinked[sName] = amt;
        }
        const plan = computeXpPurchasePlan(normalCost, eligibleLinked, xp.free, otherLinked);
        return { type, target, normalCost, label, blockMsg, plan, byName };
    }
    function refreshBuyTargetOptions(eff, skillLvls) {
        if (!xpBuyTargetSel) return;
        const type = xpBuyTypeSel ? xpBuyTypeSel.value : 'training';
        if (xpBuyPowerCost) xpBuyPowerCost.style.display = (type === 'power') ? '' : 'none';
        const prev = xpBuyTargetSel.value;
        xpBuyTargetSel.innerHTML = '';
        if (type === 'attr') {
            for (const k of CORE8) {
                const cur = eff[k] !== undefined ? eff[k] : 1;
                const opt = document.createElement('option');
                opt.value = k;
                opt.textContent = `${ATTR_LABELS[k]} : ${cur} → ${Math.min(10, cur + 1)} (${cur >= 10 ? 'MAX' : (cur + 1) + ' XP'})`;
                xpBuyTargetSel.appendChild(opt);
            }
        } else {
            const metaList = getAllSkillsMeta(eff);
            metaList.forEach(m => {
                const opt = document.createElement('option');
                opt.value = m.name;
                if (type === 'training') {
                    const lvl = skillLvls[m.name] || 0;
                    opt.textContent = `${m.name} (+${lvl} → +${Math.min(6, lvl + 1)})`;
                } else {
                    opt.textContent = m.name;
                }
                xpBuyTargetSel.appendChild(opt);
            });
        }
        if (prev && Array.from(xpBuyTargetSel.options).some(o => o.value === prev)) {
            xpBuyTargetSel.value = prev;
        }
    }
    function refreshBuyPreviewOnly() {
        const eff = currentEffSnapshot();
        const skillLvls = getSkillLevels();
        const ctx = computePurchaseContext(eff, skillLvls);
        if (!xpBuyPreview) return;
        if (ctx.blockMsg) {
            xpBuyPreview.style.color = 'var(--vital-ruby)';
            xpBuyPreview.textContent = ctx.blockMsg;
            if (xpBuyBtn) xpBuyBtn.disabled = true;
            return;
        }
        const p = ctx.plan;
        const parts = [];
        const lSum = Object.values(p.spentLinked).reduce((s, v) => s + v, 0);
        if (lSum > 0) parts.push(lSum + ' lié(s) 1:1');
        if (p.spentFree > 0) parts.push(p.spentFree + ' libre(s) 1:1');
        if (p.crossedUsed > 0) parts.push(p.crossedUsed + ' croisé(s) 2:1');
        if (p.ok) {
            xpBuyPreview.style.color = '#34d399';
            xpBuyPreview.textContent = `Coût normal : ${p.normalCost} XP → Plan : ${parts.join(' + ')} (total prélevé : ${p.totalSpent} XP ; +${p.normalCost} XP Total).`;
            if (xpBuyBtn) xpBuyBtn.disabled = false;
        } else {
            xpBuyPreview.style.color = 'var(--vital-ruby)';
            xpBuyPreview.textContent = `Coût normal : ${p.normalCost} XP — XP insuffisant (manque ${p.remaining} XP lié/libre ou ${p.remaining * 2} XP croisé).`;
            if (xpBuyBtn) xpBuyBtn.disabled = true;
        }
    }
    function isCleienArcaneDouble(skillMeta) {
        const race = currentRace();
        const giftIdx = giftSelect ? (parseInt(giftSelect.value, 10) || 0) : 0;
        return race === 'cleien' && giftIdx === 1 && !!(skillMeta && skillMeta.arcane);
    }
    function refreshFicheProgression(eff, skillLvls) {
        if (!document.getElementById('csXpBox')) return;
        const xp = ensureXpState();
        const prog = ensureProgressState();
        const metaList = getAllSkillsMeta(eff);
        const byName = new Map(metaList.map(m => [m.name, m]));

        const totalLinked = Object.values(prog).reduce((s, st) => s + Math.max(0, parseInt(st && st.linkedXp, 10) || 0), 0);
        if (xpFreeBadge) xpFreeBadge.textContent = xp.free + ' XP libre';
        if (xpLinkedBadge) xpLinkedBadge.textContent = totalLinked + ' XP lié';
        if (xpTotalBadge) xpTotalBadge.textContent = 'XP Total : ' + xp.total;
        if (xpFreeInput && document.activeElement !== xpFreeInput) xpFreeInput.value = String(xp.free);
        if (xpTotalInput && document.activeElement !== xpTotalInput) xpTotalInput.value = String(xp.total);

        if (progSkillSel) {
            const prev = progSkillSel.value;
            progSkillSel.innerHTML = '';
            metaList.forEach(m => {
                const st = prog[m.name] || { ticks: 0, linkedXp: 0 };
                const cap = computeProgressCap(m.score);
                const opt = document.createElement('option');
                opt.value = m.name;
                opt.textContent = `${m.name} (base ${m.score} · ${st.ticks || 0}/${m.score} cases · ${st.linkedXp || 0}/${cap} XP)${m.locked ? ' [MAG 0]' : ''}`;
                progSkillSel.appendChild(opt);
            });
            if (prev && byName.has(prev)) progSkillSel.value = prev;
            const selMeta = byName.get(progSkillSel.value);
            if (progTickBtn) {
                progTickBtn.textContent = isCleienArcaneDouble(selMeta) ? '+2 Réussite (Cléien)' : '+1 Réussite';
            }
        }

        if (progActiveList) {
            progActiveList.innerHTML = '';
            const selectedName = progSkillSel ? progSkillSel.value : '';
            const shown = metaList.filter(m => {
                const st = prog[m.name];
                return m.name === selectedName || (st && ((st.ticks || 0) > 0 || (st.linkedXp || 0) > 0));
            });
            if (!shown.length) {
                const li = document.createElement('li');
                li.innerHTML = '<em>Aucune piste entamée.</em>';
                progActiveList.appendChild(li);
            } else {
                shown.forEach(m => {
                    const st = prog[m.name] || { ticks: 0, linkedXp: 0 };
                    const ticks = Math.max(0, parseInt(st.ticks, 10) || 0);
                    const linkedXp = Math.max(0, parseInt(st.linkedXp, 10) || 0);
                    const cap = computeProgressCap(m.score);
                    const isCapped = linkedXp >= cap;
                    const boxes = [];
                    for (let i = 0; i < m.score; i++) boxes.push(i < ticks ? '■' : '□');
                    const li = document.createElement('li');
                    li.style.display = 'flex';
                    li.style.justifyContent = 'space-between';
                    li.style.alignItems = 'center';
                    li.style.gap = '8px';
                    li.style.flexWrap = 'wrap';
                    const left = document.createElement('div');
                    const b = document.createElement('strong');
                    b.textContent = m.name;
                    left.appendChild(b);
                    left.appendChild(document.createTextNode(` — [${boxes.join('')}] ${ticks}/${m.score} · réserve `));
                    const capSpan = document.createElement('span');
                    capSpan.style.fontWeight = '700';
                    capSpan.style.color = isCapped ? 'var(--vital-ruby)' : 'var(--arcane-cyan)';
                    capSpan.textContent = `${linkedXp}/${cap} XP liés${isCapped ? ' (PLAFOND)' : ''}`;
                    left.appendChild(capSpan);

                    const btns = document.createElement('div');
                    btns.style.display = 'inline-flex';
                    btns.style.gap = '4px';
                    const bPlus = document.createElement('button');
                    bPlus.type = 'button';
                    bPlus.className = 'tool-btn secondary';
                    bPlus.style.cssText = 'padding:2px 8px;font-size:0.74rem;';
                    bPlus.textContent = isCleienArcaneDouble(m) ? '+2' : '+1';
                    bPlus.title = 'Cocher une réussite à enjeu';
                    bPlus.addEventListener('click', () => {
                        const pObj = ensureProgressState();
                        const res = tickSkillProgress(pObj[m.name], m.score, isCleienArcaneDouble(m) ? 2 : 1);
                        pObj[m.name] = { ticks: res.ticks, linkedXp: res.linkedXp };
                        updateCharacterCalculations();
                        flushSync();
                        if (res.capped && res.gained === 0) showToast(m.name + ' : plafond ' + cap + ' XP liés atteint (aucune conversion).');
                        else if (res.gained > 0) showToast(m.name + ' : piste pleine (+' + res.gained + ' XP lié) !');
                    });
                    const bMinus = document.createElement('button');
                    bMinus.type = 'button';
                    bMinus.className = 'tool-btn secondary';
                    bMinus.style.cssText = 'padding:2px 8px;font-size:0.74rem;';
                    bMinus.textContent = '−1';
                    bMinus.title = 'Retirer 1 case (ou 1 XP lié si piste à 0)';
                    bMinus.addEventListener('click', () => {
                        const pObj = ensureProgressState();
                        const cur = pObj[m.name] || { ticks: 0, linkedXp: 0 };
                        if ((cur.ticks || 0) > 0) cur.ticks--;
                        else if ((cur.linkedXp || 0) > 0) cur.linkedXp--;
                        if (!cur.ticks && !cur.linkedXp) delete pObj[m.name];
                        else pObj[m.name] = cur;
                        updateCharacterCalculations();
                        flushSync();
                    });
                    btns.appendChild(bPlus);
                    btns.appendChild(bMinus);
                    li.appendChild(left);
                    li.appendChild(btns);
                    progActiveList.appendChild(li);
                });
            }
        }

        refreshBuyTargetOptions(eff, skillLvls);
        refreshBuyPreviewOnly();

        if (xpLogList) {
            xpLogList.innerHTML = '';
            if (!xp.log.length) {
                const li = document.createElement('li');
                li.innerHTML = '<em>Aucun achat XP enregistré.</em>';
                xpLogList.appendChild(li);
            } else {
                xp.log.slice(0, 12).forEach(item => {
                    const li = document.createElement('li');
                    li.textContent = `[${item.at || '—'}] ${item.label} — ${item.normalCost} XP Total (${item.detail || item.totalSpent + ' XP'})`;
                    xpLogList.appendChild(li);
                });
            }
        }
    }

    if (xpFreeInput) {
        xpFreeInput.addEventListener('change', () => {
            const xp = ensureXpState();
            xp.free = Math.max(0, parseInt(xpFreeInput.value, 10) || 0);
            updateCharacterCalculations();
            flushSync();
        });
    }
    if (xpTotalInput) {
        xpTotalInput.addEventListener('change', () => {
            const xp = ensureXpState();
            xp.total = Math.max(0, parseInt(xpTotalInput.value, 10) || 0);
            updateCharacterCalculations();
            flushSync();
        });
    }
    [['csXpFreeSub', -1], ['csXpFreeAdd1', 1], ['csXpFreeAdd2', 2], ['csXpFreeAdd5', 5]].forEach(([id, delta]) => {
        const b = document.getElementById(id);
        if (b) b.addEventListener('click', () => {
            const xp = ensureXpState();
            xp.free = Math.max(0, xp.free + delta);
            updateCharacterCalculations();
            flushSync();
        });
    });
    if (progSkillSel) progSkillSel.addEventListener('change', () => refreshFicheProgression(currentEffSnapshot(), getSkillLevels()));
    if (progTickBtn) {
        progTickBtn.addEventListener('click', () => {
            if (!progSkillSel || !progSkillSel.value) return;
            const eff = currentEffSnapshot();
            const meta = getAllSkillsMeta(eff).find(m => m.name === progSkillSel.value);
            if (!meta) return;
            const pObj = ensureProgressState();
            const step = isCleienArcaneDouble(meta) ? 2 : 1;
            const cap = computeProgressCap(meta.score);
            const res = tickSkillProgress(pObj[meta.name], meta.score, step);
            pObj[meta.name] = { ticks: res.ticks, linkedXp: res.linkedXp };
            updateCharacterCalculations();
            flushSync();
            if (res.capped && res.gained === 0) showToast(meta.name + ' : plafond ' + cap + ' XP liés atteint (aucune conversion).');
            else if (res.gained > 0) showToast(meta.name + ' : piste pleine (+' + res.gained + ' XP lié) !');
        });
    }
    if (progUntickBtn) {
        progUntickBtn.addEventListener('click', () => {
            if (!progSkillSel || !progSkillSel.value) return;
            const pObj = ensureProgressState();
            const cur = pObj[progSkillSel.value] || { ticks: 0, linkedXp: 0 };
            if ((cur.ticks || 0) > 0) cur.ticks--;
            else if ((cur.linkedXp || 0) > 0) cur.linkedXp--;
            if (!cur.ticks && !cur.linkedXp) delete pObj[progSkillSel.value];
            else pObj[progSkillSel.value] = cur;
            updateCharacterCalculations();
            flushSync();
        });
    }
    if (progAddLinkedBtn) {
        progAddLinkedBtn.addEventListener('click', () => {
            if (!progSkillSel || !progSkillSel.value) return;
            const eff = currentEffSnapshot();
            const meta = getAllSkillsMeta(eff).find(m => m.name === progSkillSel.value);
            if (!meta) return;
            const cap = computeProgressCap(meta.score);
            const pObj = ensureProgressState();
            const cur = pObj[meta.name] || { ticks: 0, linkedXp: 0 };
            if ((cur.linkedXp || 0) >= cap) {
                showToast(meta.name + ' : plafond de réserve atteint (' + cap + ' XP liés, Livre I §5.2).');
                return;
            }
            cur.linkedXp = (cur.linkedXp || 0) + 1;
            if (cur.linkedXp >= cap) cur.ticks = 0;
            pObj[meta.name] = cur;
            updateCharacterCalculations();
            flushSync();
        });
    }
    if (xpBuyTypeSel) {
        xpBuyTypeSel.addEventListener('change', () => {
            refreshBuyTargetOptions(currentEffSnapshot(), getSkillLevels());
            refreshBuyPreviewOnly();
        });
    }
    if (xpBuyTargetSel) xpBuyTargetSel.addEventListener('change', refreshBuyPreviewOnly);
    if (xpBuyPowerCost) xpBuyPowerCost.addEventListener('input', refreshBuyPreviewOnly);
    if (xpBuyNote) xpBuyNote.addEventListener('input', refreshBuyPreviewOnly);
    if (xpBuyBtn) {
        xpBuyBtn.addEventListener('click', () => {
            const eff = currentEffSnapshot();
            const skillLvls = getSkillLevels();
            const ctx = computePurchaseContext(eff, skillLvls);
            if (ctx.blockMsg) { showToast(ctx.blockMsg); return; }
            if (!ctx.plan.ok) { showToast('XP insuffisant pour cet achat.'); return; }
            applyXpPurchasePlan(ensureProgressState(), ensureXpState(), ctx.plan, ctx.label);
            if (ctx.type === 'attr' && attrInputs[ctx.target]) {
                if (sheetMode !== 'evolution') setSheetMode('evolution', { silent: true });
                attrInputs[ctx.target].value = Math.min(10, (parseInt(attrInputs[ctx.target].value, 10) || 1) + 1);
            } else if (ctx.type === 'training') {
                const m = ctx.byName.get(ctx.target);
                if (m) {
                    if (sheetMode !== 'evolution') setSheetMode('evolution', { silent: true });
                    const lvl = skillLvls[m.name] || 0;
                    const nextBox = document.getElementById(m.idBase + '-' + (lvl + 1));
                    if (nextBox) nextBox.checked = true;
                }
            }
            if (xpBuyNote) xpBuyNote.value = '';
            updateCharacterCalculations();
            flushSync();
            showToast('Achat appliqué : ' + ctx.label);
        });
    }
    if (xpLogClearBtn) {
        xpLogClearBtn.addEventListener('click', () => {
            const xp = ensureXpState();
            xp.log = [];
            updateCharacterCalculations();
            flushSync();
        });
    }

    // ---- ÉQUIPEMENT, ARMURES, ENCOMBREMENT & KITS E0–E5 (PJ-018, PJ-019, PJ-020) ----
    const equipProtBadge = document.getElementById('csEquipProtBadge');
    const equipEncBadge = document.getElementById('csEquipEncBadge');
    const equipWeightBadge = document.getElementById('csEquipWeightBadge');
    const equipKitEpoqueSel = document.getElementById('csEquipKitEpoque');
    const equipKitApplyBtn = document.getElementById('csEquipKitApply');
    const equipKitPreview = document.getElementById('csEquipKitPreview');
    const equipCatSel = document.getElementById('csEquipCatFilter');
    const equipSearchInp = document.getElementById('csEquipSearch');
    const equipSelect = document.getElementById('csEquipSelect');
    const equipAddBtn = document.getElementById('csEquipAdd');
    const equipPreviewEl = document.getElementById('csEquipPreview');
    const equipListEl = document.getElementById('csEquipList');
    const vitalArmorEl = document.getElementById('vitalArmor');

    function ensureEquipState() {
        if (!sheetExtras.equipment || typeof sheetExtras.equipment !== 'object') {
            sheetExtras.equipment = { items: [] };
        }
        if (!Array.isArray(sheetExtras.equipment.items)) sheetExtras.equipment.items = [];
        return sheetExtras.equipment;
    }
    function getObjectsCatalog() {
        const list = CodexData.obj && CodexData.obj.objets;
        return Array.isArray(list) ? list : [];
    }
    function getObjectsCategories() {
        const list = CodexData.obj && CodexData.obj.categories;
        return Array.isArray(list) ? list : [];
    }
    function getObjectsKits() {
        const list = CodexData.obj && CodexData.obj.presets_kit;
        return Array.isArray(list) ? list : [];
    }
    function populateEquipCategoryFilter() {
        if (!equipCatSel || equipCatSel.options.length > 1) return;
        getObjectsCategories().forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.id;
            opt.textContent = `${c.code} · ${c.nom}`;
            equipCatSel.appendChild(opt);
        });
    }
    function updateEquipKitPreview() {
        if (!equipKitPreview || !equipKitEpoqueSel) return;
        const kits = getObjectsKits();
        if (!kits.length) {
            equipKitPreview.textContent = 'Catalogue Appendice C indisponible hors serveur (data/appendice_objets.json non chargé).';
            return;
        }
        const ep = equipKitEpoqueSel.value || 'E2';
        const kit = kits.find(k => k.epoque === ep);
        equipKitPreview.textContent = kit ? `${kit.nom} — ${kit.desc}` : '';
    }
    function updateEquipSelectPreview() {
        if (!equipPreviewEl || !equipSelect) return;
        const catalog = getObjectsCatalog();
        if (!catalog.length) {
            equipPreviewEl.textContent = 'Catalogue des 140 objets indisponible hors serveur (data/appendice_objets.json non chargé).';
            return;
        }
        const obj = catalog.find(o => o.id === equipSelect.value);
        if (!obj) {
            equipPreviewEl.textContent = 'Aucun objet trouvé pour ce filtre.';
            return;
        }
        const specs = [obj.epoque_label || ''];
        if (obj.dlph) specs.push(obj.dlph);
        if (obj.protection) specs.push('Prot ' + obj.protection);
        if (obj.encombrement_pa) specs.push('Enc +' + obj.encombrement_pa + ' PA');
        if (obj.bonus_parade) specs.push('Parade +' + obj.bonus_parade);
        if (obj.absorption) specs.push('Champ ' + obj.absorption);
        if (obj.prix_label) specs.push(obj.prix_label);
        equipPreviewEl.textContent = `[${specs.filter(Boolean).join(' · ')}] ${obj.resume || ''}`;
    }
    function refreshEquipCatalog() {
        if (!equipSelect) return;
        populateEquipCategoryFilter();
        const catalog = getObjectsCatalog();
        const catFilter = equipCatSel ? equipCatSel.value : '';
        const q = equipSearchInp ? equipSearchInp.value.trim().toLowerCase() : '';
        const prev = equipSelect.value;
        const filtered = catalog.filter(o => {
            if (catFilter && o.categorie !== catFilter) return false;
            if (q) {
                const hay = (o.nom + ' ' + (o.sous_categorie || '') + ' ' + (o.dlph || '') + ' ' + (o.resume || '') + ' ' + (o.epoque_label || '')).toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });
        equipSelect.innerHTML = '';
        filtered.forEach(o => {
            const opt = document.createElement('option');
            opt.value = o.id;
            const tag = o.protection ? `Prot ${o.protection}` : (o.degats_texte || o.poids_label || o.epoque_label || '');
            opt.textContent = `${o.nom}${tag ? ' (' + tag + ')' : ''}`;
            equipSelect.appendChild(opt);
        });
        if (prev && filtered.some(o => o.id === prev)) equipSelect.value = prev;
        if (equipAddBtn) equipAddBtn.disabled = !equipSelect.value;
        updateEquipSelectPreview();
        updateEquipKitPreview();
    }
    function refreshFicheEquipment(race, giftIdx) {
        refreshEquipCatalog();
        const eq = ensureEquipState();
        const catalog = getObjectsCatalog();
        const byId = new Map(catalog.map(o => [o.id, o]));
        const m = computeEquipmentMetrics(eq.items, byId, { race, gift: giftIdx });

        const protParts = ['Prot ' + m.armorProtection];
        if (m.naturalArmorSlashPierce > 0) protParts.push('+' + m.naturalArmorSlashPierce + ' nat.');
        if (m.shieldParade > 0) protParts.push('Par +' + m.shieldParade);
        if (m.totalAbsorption > 0) protParts.push('Abs ' + m.totalAbsorption);

        if (equipProtBadge) equipProtBadge.textContent = protParts.join(' · ');
        if (equipEncBadge) {
            equipEncBadge.textContent = 'Encombrement +' + m.encumbrancePa + ' PA' + (m.encReductionApplied ? ' (−1 Mikyai)' : '');
            equipEncBadge.className = 'pill-badge ' + (m.encumbrancePa > 0 ? 'ruby' : 'cyan');
        }
        if (equipWeightBadge) equipWeightBadge.textContent = `${m.totalWeight} L · ${m.totalValueCe.toLocaleString('fr-FR')} CE`;
        if (vitalArmorEl) {
            vitalArmorEl.textContent = `Prot ${m.armorProtection} · +${m.encumbrancePa} PA`;
            const tips = [
                'Armure : ' + (m.armorName ? `${m.armorName} (Prot ${m.armorProtection}${m.selfForgedApplied ? ', +1 Maître-Fondeur' : ''})` : 'Aucune'),
                'Bouclier : ' + (m.shieldName ? `${m.shieldName} (+${m.shieldParade} parade)` : 'Aucun'),
                'Champ / Absorption : ' + m.totalAbsorption,
                'Armure naturelle Mikyai (tranch./perf.) : +' + m.naturalArmorSlashPierce,
                `Encombrement brut +${m.rawEncumbrancePa} PA → net +${m.encumbrancePa} PA${m.encReductionApplied ? ' (Technicien-Guerrier −1)' : ''}`,
                `Poids total : ${m.totalWeight} L · Valeur : ${m.totalValueCe.toLocaleString('fr-FR')} CE`
            ];
            vitalArmorEl.title = tips.join(' | ');
        }

        if (!equipListEl) return m;
        equipListEl.innerHTML = '';
        if (!eq.items.length) {
            const li = document.createElement('li');
            li.innerHTML = '<em>Aucun équipement — applique un Kit de départ ou ajoute des objets ci-dessus.</em>';
            equipListEl.appendChild(li);
            return m;
        }
        const isDerekSmith = (race === 'derek' && giftIdx === 2);
        eq.items.forEach((it, idx) => {
            const obj = byId.get(it.id);
            const li = document.createElement('li');
            li.style.display = 'flex';
            li.style.justifyContent = 'space-between';
            li.style.alignItems = 'center';
            li.style.gap = '8px';
            li.style.flexWrap = 'wrap';
            if (!it.equipped) li.style.opacity = '0.72';

            const left = document.createElement('div');
            left.style.display = 'flex';
            left.style.alignItems = 'center';
            left.style.gap = '6px';
            left.style.flexWrap = 'wrap';

            const eqChk = document.createElement('input');
            eqChk.type = 'checkbox';
            eqChk.checked = !!it.equipped;
            eqChk.title = 'Équipé / porté en main';
            eqChk.addEventListener('change', () => {
                const cur = ensureEquipState();
                const targetItem = cur.items[idx];
                if (!targetItem) return;
                targetItem.equipped = eqChk.checked;
                if (eqChk.checked && obj && obj.emplacement === 'armure') {
                    // 1 seule armure corporelle portée à la fois (Livre VIII §32.1).
                    cur.items.forEach((other, j) => {
                        if (j === idx || !other.equipped) return;
                        const oObj = byId.get(other.id);
                        if (oObj && oObj.emplacement === 'armure') other.equipped = false;
                    });
                }
                updateCharacterCalculations();
                flushSync();
            });
            left.appendChild(eqChk);

            const b = document.createElement('strong');
            b.textContent = (obj ? obj.nom : it.id) + (it.qty > 1 ? ' ×' + it.qty : '');
            left.appendChild(b);

            if (obj) {
                const details = [];
                if (obj.dlph) details.push(obj.dlph);
                if (obj.protection) details.push('Prot ' + (obj.protection + (isDerekSmith && it.equipped && it.selfForged ? 1 : 0)));
                if (obj.encombrement_pa) details.push('Enc +' + obj.encombrement_pa + ' PA');
                if (obj.bonus_parade) details.push('Par +' + obj.bonus_parade);
                if (obj.absorption) details.push('Abs ' + obj.absorption);
                if (obj.poids_label) details.push(obj.poids_label);
                if (details.length) left.appendChild(document.createTextNode(' — ' + details.join(' · ')));
            }

            if (isDerekSmith && obj && obj.emplacement === 'armure' && it.equipped) {
                const sfLabel = document.createElement('label');
                sfLabel.style.cssText = 'display:inline-flex;align-items:center;gap:3px;font-size:0.74rem;color:var(--temporal-amber);cursor:pointer;';
                const sfChk = document.createElement('input');
                sfChk.type = 'checkbox';
                sfChk.checked = !!it.selfForged;
                sfChk.addEventListener('change', () => {
                    it.selfForged = sfChk.checked;
                    updateCharacterCalculations();
                    flushSync();
                });
                sfLabel.appendChild(sfChk);
                sfLabel.appendChild(document.createTextNode('Forgée par soi (+1 Prot)'));
                left.appendChild(sfLabel);
            }

            const btns = document.createElement('div');
            btns.style.display = 'inline-flex';
            btns.style.gap = '4px';
            const mkSmallBtn = (txt, title, fn) => {
                const bt = document.createElement('button');
                bt.type = 'button';
                bt.className = 'tool-btn secondary';
                bt.style.cssText = 'padding:2px 8px;font-size:0.74rem;';
                bt.textContent = txt;
                bt.title = title;
                bt.addEventListener('click', fn);
                btns.appendChild(bt);
            };
            mkSmallBtn('−', 'Réduire la quantité', () => {
                const cur = ensureEquipState();
                if (it.qty > 1) it.qty--;
                else cur.items.splice(idx, 1);
                updateCharacterCalculations();
                flushSync();
            });
            mkSmallBtn('+', 'Augmenter la quantité', () => {
                it.qty = (it.qty || 1) + 1;
                updateCharacterCalculations();
                flushSync();
            });
            mkSmallBtn('×', 'Retirer cet objet', () => {
                ensureEquipState().items.splice(idx, 1);
                updateCharacterCalculations();
                flushSync();
            });

            li.appendChild(left);
            li.appendChild(btns);
            equipListEl.appendChild(li);
        });
        return m;
    }

    if (equipCatSel) equipCatSel.addEventListener('change', refreshEquipCatalog);
    if (equipSearchInp) equipSearchInp.addEventListener('input', refreshEquipCatalog);
    if (equipSelect) equipSelect.addEventListener('change', updateEquipSelectPreview);
    if (equipKitEpoqueSel) equipKitEpoqueSel.addEventListener('change', updateEquipKitPreview);

    if (equipAddBtn) {
        equipAddBtn.addEventListener('click', () => {
            const id = equipSelect ? equipSelect.value : '';
            if (!id) return;
            const catalog = getObjectsCatalog();
            const obj = catalog.find(o => o.id === id);
            if (!obj) return;
            const eq = ensureEquipState();
            const existing = eq.items.find(x => x.id === id);
            if (existing) {
                existing.qty = (existing.qty || 1) + 1;
            } else {
                const byId = new Map(catalog.map(o => [o.id, o]));
                const hasArmor = eq.items.some(x => x.equipped && byId.get(x.id) && byId.get(x.id).emplacement === 'armure');
                const autoEquip = WEAPON_CATS.has(obj.categorie) || (obj.emplacement === 'armure' && !hasArmor) || obj.emplacement === 'bouclier' || obj.emplacement === 'champ';
                eq.items.push({ id, qty: 1, equipped: autoEquip, selfForged: false });
            }
            updateCharacterCalculations();
            flushSync();
            showToast('Objet ajouté : ' + obj.nom);
        });
    }
    if (equipKitApplyBtn) {
        equipKitApplyBtn.addEventListener('click', () => {
            const kits = getObjectsKits();
            const ep = equipKitEpoqueSel ? equipKitEpoqueSel.value : 'E2';
            const kit = kits.find(k => k.epoque === ep);
            if (!kit) { showToast('Kit introuvable pour ' + ep + '.'); return; }
            const eq = ensureEquipState();
            if (eq.items.length > 0 && !confirm('Remplacer l’équipement actuel par « ' + kit.nom + ' » ?')) {
                return;
            }
            eq.items = buildKitItems(kit);
            updateCharacterCalculations();
            flushSync();
            showToast('Kit appliqué : ' + kit.nom);
        });
    }

    // ---- Mode « Jeu en cours » & Combat Live (Livre I §4 · Livre VI §23-24) ----
    const liveJumpBtn = document.getElementById('csBtnLiveJump');
    const liveBoxEl = document.getElementById('csLiveBox');
    const liveHealthBadgeEl = document.getElementById('csLiveHealthBadge');
    const liveStartTurnBtn = document.getElementById('csLiveStartTurnBtn');
    const liveResetCombatBtn = document.getElementById('csLiveResetCombatBtn');
    const livePaSubBtn = document.getElementById('csLivePaSub');
    const livePaValEl = document.getElementById('csLivePaVal');
    const livePaAddBtn = document.getElementById('csLivePaAdd');
    const liveFreeReactChk = document.getElementById('csLiveFreeReact');
    const livePeSubBtn = document.getElementById('csLivePeSub');
    const livePeValEl = document.getElementById('csLivePeVal');
    const livePeAddBtn = document.getElementById('csLivePeAdd');
    const liveBreathBtn = document.getElementById('csLiveBreathBtn');
    const liveMirSubBtn = document.getElementById('csLiveMirSub');
    const liveMirValEl = document.getElementById('csLiveMirVal');
    const liveMirAddBtn = document.getElementById('csLiveMirAdd');
    const liveAbsSubBtn = document.getElementById('csLiveAbsSub');
    const liveAbsValEl = document.getElementById('csLiveAbsVal');
    const liveAbsAddBtn = document.getElementById('csLiveAbsAdd');
    const liveAbsResetBtn = document.getElementById('csLiveAbsReset');
    const liveZonesGridEl = document.getElementById('csLiveZonesGrid');
    const liveDamageSummaryEl = document.getElementById('csLiveDamageSummary');
    const liveHealAllBtn = document.getElementById('csLiveHealAllBtn');
    const liveDotsBarEl = document.getElementById('csLiveDotsBar');
    const liveStatusSelectEl = document.getElementById('csLiveStatusSelect');
    const liveStatusAddBtn = document.getElementById('csLiveStatusAdd');
    const liveStatusPillsEl = document.getElementById('csLiveStatusPills');
    const liveTurnLogEl = document.getElementById('csLiveTurnLog');

    let lastLiveMetrics = { paBase: 7, capBase: 8, maxBase: 20, essBase: 4, mirBase: 1, absMax: 0, race: 'humain', giftIdx: 0 };

    function ensureLiveState(metrics) {
        const m = metrics || lastLiveMetrics;
        if (!sheetExtras.live || typeof sheetExtras.live !== 'object' || Array.isArray(sheetExtras.live)) {
            sheetExtras.live = defaultLiveState(m.paBase, m.mirBase, m.absMax);
        } else {
            sheetExtras.live = cloneLiveState(sheetExtras.live);
        }
        return sheetExtras.live;
    }

    function populateLiveStatusSelect() {
        if (!liveStatusSelectEl || liveStatusSelectEl.options.length > 0) return;
        const addGroup = (label, items) => {
            const og = document.createElement('optgroup');
            og.label = label;
            items.forEach(name => {
                const opt = document.createElement('option');
                opt.value = name;
                opt.textContent = name;
                og.appendChild(opt);
            });
            liveStatusSelectEl.appendChild(og);
        };
        addGroup('États préjudiciables (' + LIVE_STATUS_PREJUDICIAL.length + ')', LIVE_STATUS_PREJUDICIAL);
        addGroup('États bénéfiques (' + LIVE_STATUS_BENEFICIAL.length + ')', LIVE_STATUS_BENEFICIAL);
    }

    function refreshFicheLive(metrics) {
        if (metrics) lastLiveMetrics = { ...metrics };
        const m = lastLiveMetrics;
        populateLiveStatusSelect();
        const live = ensureLiveState(m);
        const ev = evaluateLiveBody(live.zones, m.capBase, m.maxBase, live.statuses);

        if (liveHealthBadgeEl) {
            liveHealthBadgeEl.textContent = 'État : ' + ev.healthLabel;
            let cls = 'emerald';
            if (ev.healthLabel === 'Hors combat' || ev.healthLabel === 'Critique') cls = 'ruby';
            else if (ev.healthLabel === 'Blessé') cls = 'amber';
            else if (ev.healthLabel === 'Égratigné') cls = 'cyan';
            liveHealthBadgeEl.className = 'pill-badge ' + cls;
        }
        if (livePaValEl) livePaValEl.textContent = `${live.pa} / ${m.paBase}`;
        if (liveFreeReactChk) liveFreeReactChk.checked = !!live.freeReaction;
        if (livePeValEl) {
            livePeValEl.textContent = `${live.pe} / ${m.essBase}`;
            livePeValEl.style.color = live.pe > m.essBase ? 'var(--vital-ruby)' : '';
        }
        if (liveMirValEl) liveMirValEl.textContent = `${live.miracle} / ${m.mirBase}`;
        if (liveAbsValEl) liveAbsValEl.textContent = `${live.absorption} / ${m.absMax}`;

        if (liveDamageSummaryEl) {
            const isVardienResilient = (m.race === 'vardien' && m.giftIdx === 3);
            let txt = `Total : ${ev.total} / ${ev.lethal} MAX (CAP ${ev.cap})`;
            if (ev.isLethal) {
                txt = `⚠ SEUIL LÉTAL ! ` + txt;
                if (isVardienResilient) {
                    txt += ` — Don Vardien « Ne Lâche Rien » : 1×/session, reste conscient et agis 1 tour en Dernier Souffle si le coup ≤ CAP (${ev.cap})`;
                }
                liveDamageSummaryEl.style.color = 'var(--vital-ruby)';
            } else {
                liveDamageSummaryEl.style.color = ev.traumaZones.length > 0 ? 'var(--temporal-amber)' : 'var(--text-secondary)';
            }
            liveDamageSummaryEl.textContent = txt;
        }

        if (liveZonesGridEl) {
            liveZonesGridEl.innerHTML = '';
            const traumaById = new Map(ev.traumaZones.map(tz => [tz.id, tz]));
            LIVE_BODY_ZONES.forEach(z => {
                const dmg = live.zones[z.id] || 0;
                const tz = traumaById.get(z.id);
                const card = document.createElement('div');
                card.style.cssText = 'padding:8px 10px;border-radius:6px;background:var(--bg-card, rgba(255,255,255,0.03));border:1px solid ' +
                    (tz ? 'var(--vital-ruby, #ef4444)' : 'var(--border-subtle)') + ';';

                const top = document.createElement('div');
                top.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;';
                const title = document.createElement('strong');
                title.style.fontSize = '0.78rem';
                title.textContent = z.label;
                const ctrl = document.createElement('div');
                ctrl.style.cssText = 'display:inline-flex;align-items:center;gap:4px;';
                const bSub = document.createElement('button');
                bSub.type = 'button';
                bSub.className = 'tool-btn secondary';
                bSub.style.cssText = 'padding:1px 7px;font-size:0.74rem;';
                bSub.textContent = '−1';
                bSub.addEventListener('click', () => {
                    const cur = ensureLiveState();
                    cur.zones[z.id] = Math.max(0, (cur.zones[z.id] || 0) - 1);
                    refreshFicheLive();
                    flushSync();
                });
                const valSpan = document.createElement('span');
                valSpan.style.cssText = 'font-family:var(--font-mono);font-size:0.78rem;font-weight:700;min-width:42px;text-align:center;';
                valSpan.textContent = `${dmg} / ${ev.cap}`;
                if (tz) valSpan.style.color = 'var(--vital-ruby, #ef4444)';
                const bAdd = document.createElement('button');
                bAdd.type = 'button';
                bAdd.className = 'tool-btn secondary';
                bAdd.style.cssText = 'padding:1px 7px;font-size:0.74rem;';
                bAdd.textContent = '+1';
                bAdd.addEventListener('click', () => {
                    const cur = ensureLiveState();
                    cur.zones[z.id] = (cur.zones[z.id] || 0) + 1;
                    refreshFicheLive();
                    flushSync();
                });
                ctrl.appendChild(bSub);
                ctrl.appendChild(valSpan);
                ctrl.appendChild(bAdd);
                top.appendChild(title);
                top.appendChild(ctrl);
                card.appendChild(top);

                const sub = document.createElement('div');
                sub.style.fontSize = '0.7rem';
                if (tz) {
                    sub.style.color = 'var(--vital-ruby, #ef4444)';
                    sub.textContent = `⚠ CHOC diff ${tz.shockDiff} — ${tz.effect} (${tz.escalate})`;
                } else {
                    sub.style.color = 'var(--text-secondary)';
                    sub.textContent = z.effect;
                }
                card.appendChild(sub);
                liveZonesGridEl.appendChild(card);
            });
        }

        if (liveDotsBarEl) {
            liveDotsBarEl.innerHTML = '';
            LIVE_STATUS_DOT.forEach(dotName => {
                const v = Math.max(0, parseInt(live.dots[dotName], 10) || 0);
                const box = document.createElement('div');
                box.style.cssText = 'display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;font-size:0.74rem;border:1px solid ' +
                    (v > 0 ? 'var(--vital-ruby, #ef4444)' : 'var(--border-subtle)') + ';background:var(--bg-card, rgba(255,255,255,0.03));';
                const bSub = document.createElement('button');
                bSub.type = 'button';
                bSub.className = 'tool-btn secondary';
                bSub.style.cssText = 'padding:0 5px;font-size:0.72rem;';
                bSub.textContent = '−';
                bSub.addEventListener('click', () => {
                    const cur = ensureLiveState();
                    const nv = Math.max(0, (cur.dots[dotName] || 0) - 1);
                    if (nv > 0) cur.dots[dotName] = nv;
                    else delete cur.dots[dotName];
                    refreshFicheLive();
                    flushSync();
                });
                const lbl = document.createElement('span');
                lbl.textContent = `${dotName} : ${v}`;
                if (v > 0) lbl.style.fontWeight = '700';
                const bAdd = document.createElement('button');
                bAdd.type = 'button';
                bAdd.className = 'tool-btn secondary';
                bAdd.style.cssText = 'padding:0 5px;font-size:0.72rem;';
                bAdd.textContent = '+';
                bAdd.addEventListener('click', () => {
                    const cur = ensureLiveState();
                    cur.dots[dotName] = (cur.dots[dotName] || 0) + 1;
                    refreshFicheLive();
                    flushSync();
                });
                box.appendChild(bSub);
                box.appendChild(lbl);
                box.appendChild(bAdd);
                liveDotsBarEl.appendChild(box);
            });
        }

        if (liveStatusPillsEl) {
            liveStatusPillsEl.innerHTML = '';
            if (!live.statuses.length) {
                const em = document.createElement('em');
                em.style.cssText = 'font-size:0.74rem;color:var(--text-secondary);';
                em.textContent = 'Aucun état actif.';
                liveStatusPillsEl.appendChild(em);
            } else {
                live.statuses.forEach(stName => {
                    const isBenef = LIVE_STATUS_BENEFICIAL.includes(stName);
                    const pill = document.createElement('span');
                    pill.className = 'pill-badge ' + (isBenef ? 'emerald' : 'ruby');
                    pill.style.cssText = 'display:inline-flex;align-items:center;gap:5px;font-size:0.74rem;';
                    pill.appendChild(document.createTextNode(stName));
                    const rm = document.createElement('button');
                    rm.type = 'button';
                    rm.textContent = '×';
                    rm.title = 'Retirer cet état';
                    rm.style.cssText = 'background:none;border:none;color:inherit;cursor:pointer;font-weight:700;padding:0 2px;';
                    rm.addEventListener('click', () => {
                        const cur = ensureLiveState();
                        cur.statuses = cur.statuses.filter(s => s !== stName);
                        refreshFicheLive();
                        flushSync();
                    });
                    pill.appendChild(rm);
                    liveStatusPillsEl.appendChild(pill);
                });
            }
        }

        if (liveTurnLogEl) {
            if (!live.turnLog || !live.turnLog.length) {
                liveTurnLogEl.textContent = '';
            } else {
                liveTurnLogEl.innerHTML = '<strong>Journal tour :</strong> ' + live.turnLog.slice(0, 4).map(l => {
                    const span = document.createElement('span');
                    span.textContent = l;
                    return span.innerHTML;
                }).join(' · ');
            }
        }
    }

    if (liveJumpBtn && liveBoxEl) {
        liveJumpBtn.addEventListener('click', () => {
            liveBoxEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    }
    if (livePaSubBtn) livePaSubBtn.addEventListener('click', () => {
        const cur = ensureLiveState();
        cur.pa = Math.max(0, cur.pa - 1);
        refreshFicheLive();
        flushSync();
    });
    if (livePaAddBtn) livePaAddBtn.addEventListener('click', () => {
        const cur = ensureLiveState();
        cur.pa = cur.pa + 1;
        refreshFicheLive();
        flushSync();
    });
    if (liveFreeReactChk) liveFreeReactChk.addEventListener('change', () => {
        ensureLiveState().freeReaction = !!liveFreeReactChk.checked;
        refreshFicheLive();
        flushSync();
    });
    if (livePeSubBtn) livePeSubBtn.addEventListener('click', () => {
        const cur = ensureLiveState();
        cur.pe = Math.max(0, cur.pe - 1);
        refreshFicheLive();
        flushSync();
    });
    if (livePeAddBtn) livePeAddBtn.addEventListener('click', () => {
        const cur = ensureLiveState();
        cur.pe += 1;
        if (cur.pe > lastLiveMetrics.essBase) {
            if (!cur.statuses.includes('À Terre')) cur.statuses.push('À Terre');
            if (!cur.statuses.includes('Inconscient')) cur.statuses.push('Inconscient');
            cur.turnLog = [`Essoufflement dépassé (${cur.pe}/${lastLiveMetrics.essBase} PE) : À Terre & Inconscient`].concat(cur.turnLog).slice(0, 8);
            showToast(`⚠ Essoufflement dépassé (> ${lastLiveMetrics.essBase} PE, Livre I §4.2) : À Terre & Inconscient appliqués !`);
        }
        refreshFicheLive();
        flushSync();
    });
    if (liveBreathBtn) liveBreathBtn.addEventListener('click', () => {
        const res = takeLiveBreath(ensureLiveState());
        if (!res.ok) { showToast(res.reason); return; }
        sheetExtras.live = res.live;
        refreshFicheLive();
        flushSync();
        showToast('Reprise de souffle : −1 PA → −1 PE (Livre I §4.2)');
    });
    if (liveMirSubBtn) liveMirSubBtn.addEventListener('click', () => {
        const cur = ensureLiveState();
        cur.miracle = Math.max(0, cur.miracle - 1);
        refreshFicheLive();
        flushSync();
    });
    if (liveMirAddBtn) liveMirAddBtn.addEventListener('click', () => {
        const cur = ensureLiveState();
        cur.miracle += 1;
        refreshFicheLive();
        flushSync();
    });
    if (liveAbsSubBtn) liveAbsSubBtn.addEventListener('click', () => {
        const cur = ensureLiveState();
        cur.absorption = Math.max(0, cur.absorption - 1);
        refreshFicheLive();
        flushSync();
    });
    if (liveAbsAddBtn) liveAbsAddBtn.addEventListener('click', () => {
        const cur = ensureLiveState();
        cur.absorption += 1;
        refreshFicheLive();
        flushSync();
    });
    if (liveAbsResetBtn) liveAbsResetBtn.addEventListener('click', () => {
        const cur = ensureLiveState();
        cur.absorption = lastLiveMetrics.absMax;
        refreshFicheLive();
        flushSync();
    });
    if (liveHealAllBtn) liveHealAllBtn.addEventListener('click', () => {
        const cur = ensureLiveState();
        for (const z of LIVE_BODY_ZONES) cur.zones[z.id] = 0;
        cur.turnLog = ['Soin complet des 6 zones'].concat(cur.turnLog).slice(0, 8);
        refreshFicheLive();
        flushSync();
        showToast('Toutes les zones de blessure ont été soignées.');
    });
    if (liveStatusAddBtn && liveStatusSelectEl) liveStatusAddBtn.addEventListener('click', () => {
        const val = liveStatusSelectEl.value;
        if (!val) return;
        const cur = ensureLiveState();
        if (!cur.statuses.includes(val)) cur.statuses.push(val);
        refreshFicheLive();
        flushSync();
    });
    if (liveStartTurnBtn) liveStartTurnBtn.addEventListener('click', () => {
        const res = tickLiveTurnStart(ensureLiveState(), lastLiveMetrics);
        sheetExtras.live = res.live;
        refreshFicheLive();
        flushSync();
        if (res.dotDamage > 0) {
            showToast(`Début de tour : +${res.dotDamage} dmg DOT sur le Torse, PA = ${res.paRestored}.`);
        } else {
            showToast(`Nouveau tour : PA rechargés à ${res.paRestored}.`);
        }
    });
    if (liveResetCombatBtn) liveResetCombatBtn.addEventListener('click', () => {
        sheetExtras.live = defaultLiveState(lastLiveMetrics.paBase, lastLiveMetrics.mirBase, lastLiveMetrics.absMax);
        refreshFicheLive();
        flushSync();
        showToast('Scène réinitialisée (PA, Essoufflement, Absorption, Zones et États).');
    });

    // Listes croisées : le majeur n'apparaît pas dans la droplist mineur et inversement.
    function rebuildPillarSelect(sel, excludeVal) {
        if (!sel) return;
        const cur = sel.value;
        sel.innerHTML = '';
        for (const k of CORE8) {
            if (k === excludeVal) continue;
            const opt = document.createElement('option');
            opt.value = k;
            opt.textContent = ATTR_LABELS[k];
            sel.appendChild(opt);
        }
        if (cur && cur !== excludeVal) sel.value = cur;
        // Sinon conflit : le select bascule sur la première option restante.
    }

    function refreshPillarOptions() {
        if (!pillarMajorSelect || !pillarMinorSelect) return;
        rebuildPillarSelect(pillarMinorSelect, pillarMajorSelect.value);
        rebuildPillarSelect(pillarMajorSelect, pillarMinorSelect.value);
    }

    // Bouton ⇄ : échange les rôles majeur/mineur (valeurs échangées, budget conservé).
    function swapPillars() {
        if (!pillarMajorSelect || !pillarMinorSelect) return;
        const m = pillarMajorSelect.value, n = pillarMinorSelect.value;
        if (!m || !n || m === n) return;
        if (attrInputs[m] && attrInputs[n]) {
            const tmp = attrInputs[m].value;
            attrInputs[m].value = attrInputs[n].value;
            attrInputs[n].value = tmp;
        }
        for (const sel of [pillarMajorSelect, pillarMinorSelect]) {
            const cur = sel.value;
            sel.innerHTML = '';
            for (const k of CORE8) {
                const opt = document.createElement('option');
                opt.value = k;
                opt.textContent = ATTR_LABELS[k];
                sel.appendChild(opt);
            }
            sel.value = cur;
        }
        pillarMajorSelect.value = n;
        pillarMinorSelect.value = m;
        refreshPillarOptions();
        syncPillarPrev();
        applyPillarTargets();
        updateCharacterCalculations();
    }

    function bindPillarSwap(selectEl) {
        if (!selectEl) return;
        selectEl.addEventListener('focus', () => { selectEl.dataset.prev = selectEl.value; });
        selectEl.addEventListener('change', () => {
            const prev = selectEl.dataset.prev;
            const cur = selectEl.value;
            if (prev && prev !== cur && attrInputs[prev] && attrInputs[cur]) {
                const curVal = parseInt(attrInputs[cur].value, 10) || 0;
                if (cur === 'mag' && prev !== 'mag' && curVal === 0) {
                    attrInputs[prev].value = 1;
                    const majNow = pillarMajorSelect ? pillarMajorSelect.value : null;
                    const minNow = pillarMinorSelect ? pillarMinorSelect.value : null;
                    const candidates = CORE8
                        .filter(k => k !== majNow && k !== minNow && k !== prev && attrInputs[k])
                        .map(k => ({ k, v: parseInt(attrInputs[k].value, 10) || 0 }))
                        .filter(x => x.v > 1)
                        .sort((a, b) => b.v - a.v);
                    if (candidates.length) {
                        attrInputs[candidates[0].k].value = candidates[0].v - 1;
                    }
                } else {
                    attrInputs[prev].value = attrInputs[cur].value;
                }
            }
            refreshPillarOptions();
            syncPillarPrev();
            applyPillarTargets();
            updateCharacterCalculations();
        });
    }

    // Bind listeners
    for (const el of Object.values(attrInputs)) {
        el.addEventListener('input', updateCharacterCalculations);
    }
    raceSelect.addEventListener('change', () => { updateGiftOptions(false); clampSenses(); updateCharacterCalculations(); });
    profileSelect.addEventListener('change', () => { applyPillarTargets(); updateCharacterCalculations(); });
    if (giftSelect) giftSelect.addEventListener('change', updateCharacterCalculations);
    if (pillarMajorSelect) bindPillarSwap(pillarMajorSelect);
    if (pillarMinorSelect) bindPillarSwap(pillarMinorSelect);
    const btnSwapPillars = document.getElementById('csBtnSwapPillars');
    if (btnSwapPillars) btnSwapPillars.addEventListener('click', swapPillars);
    for (const el of [nameInput, ageInput, sexeSelect, mondeInput, ancrageInput, visionInput, ouieInput, enfanceSelect, metierSelect, evenementSelect]) {
        if (el) el.addEventListener('input', updateCharacterCalculations);
    }
    if (pureHistoryRollCheck) pureHistoryRollCheck.addEventListener('change', updateCharacterCalculations);

    // Bulle d'avertissement sur clic bloqué (verrou pilier / plafond création).
    let stepTipEl = null;
    function showStepBlockTip(btn, reason) {
        if (stepTipEl) stepTipEl.remove();
        stepTipEl = document.createElement('div');
        stepTipEl.textContent = reason;
        stepTipEl.style.cssText = 'position:fixed;z-index:9999;max-width:260px;padding:8px 10px;font-size:0.8rem;color:var(--text-primary);background:var(--bg-surface-elevated);border:1px solid var(--vital-ruby);border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,0.5);pointer-events:none;';
        document.body.appendChild(stepTipEl);
        const r = btn.getBoundingClientRect();
        stepTipEl.style.left = Math.min(window.innerWidth - 270, Math.max(8, r.left - 60)) + 'px';
        stepTipEl.style.top = (r.bottom + 8) + 'px';
        setTimeout(() => { if (stepTipEl) { stepTipEl.remove(); stepTipEl = null; } }, 2200);
    }

    function stepBlockReason(input, step) {
        const key = Object.keys(attrInputs).find(k => attrInputs[k] === input);
        if (sheetMode === 'evolution') {
            if (step > 0) return 'Plafond absolu : 10 (Livre I §5.3).';
            return key === 'mag' ? 'Minimum 0.' : 'Minimum 1.';
        }
        const profile = profileSelect ? profileSelect.value : 'hero';
        const maj = pillarMajorSelect ? pillarMajorSelect.value : null;
        const min = pillarMinorSelect ? pillarMinorSelect.value : null;
        if (profile !== 'sbire' && key === maj) return 'Pilier majeur verrouillé à ' + (profile === 'hero' ? 5 : 4) + ' — change le pilier pour modifier.';
        if (profile !== 'sbire' && key === min) return 'Pilier mineur verrouillé à 4 — change le pilier pour modifier.';
        if (step > 0) {
            const budgetMsg = budgetBlockReason(key, step);
            if (budgetMsg) return budgetMsg;
            return 'Plafond de création : 3 (Livre I §3).';
        }
        return key === 'mag' ? 'Minimum 0.' : 'Minimum 1.';
    }

    // Budget total (Livre I §3) : un + qui ferait dépasser le total permis
    // est bloqué avec la même bulle d'avertissement (retire 1 pt ailleurs).
    // Magie incluse dans le budget unique (0 possible).
    function budgetBlockReason(key, step) {
        if (sheetMode === 'evolution' || step <= 0 || !key) return null;
        const profile = profileSelect ? profileSelect.value : 'hero';
        const valOf = (k) => parseInt(attrInputs[k] ? attrInputs[k].value : '0') || 0;
        if (profile === 'sbire') {
            const total = CORE8.reduce((s, k) => s + valOf(k), 0);
            const cap = 11;
            if (total + step > cap) return 'Budget plein : ' + total + '/' + cap + ' (Sbire, Livre I §3). Retire 1 point ailleurs pour ajouter ici.';
            return null;
        }
        const maj = pillarMajorSelect ? pillarMajorSelect.value : null;
        const min = pillarMinorSelect ? pillarMinorSelect.value : null;
        if (key === maj || key === min) return null;
        const secBudget = 12;
        const othersSum = CORE8.filter(k => k !== maj && k !== min).reduce((s, k) => s + valOf(k), 0);
        if (othersSum + step > secBudget) {
            return 'Budget plein : ' + othersSum + '/' + secBudget + ' en secondaires. Retire 1 point ailleurs pour ajouter ici.';
        }
        return null;
    }

    // Survol des boutons + : le title natif prévient avant le clic quand
    // le budget est déjà plein (complète la bulle affichée au clic bloqué).
    function refreshStepperTitles() {
        document.querySelectorAll('.stepper-btn[data-step="1"]').forEach(btn => {
            const input = document.getElementById(btn.getAttribute('data-target'));
            if (!input) return;
            const key = Object.keys(attrInputs).find(k => attrInputs[k] === input);
            const msg = budgetBlockReason(key, 1);
            if (msg) btn.title = msg;
            else btn.removeAttribute('title');
        });
    }

    // Stepper buttons (+/-)
    document.querySelectorAll('.stepper-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetId = btn.getAttribute('data-target');
            const step = parseInt(btn.getAttribute('data-step')) || 1;
            const input = document.getElementById(targetId);
            if (input) {
                let current = parseInt(input.value) || 0;
                let min = parseInt(input.getAttribute('min')) || 0;
                let max = parseInt(input.getAttribute('max')) || 10;
                let nextVal = Math.min(max, Math.max(min, current + step));
                if (nextVal === current) {
                    showStepBlockTip(btn, stepBlockReason(input, step));
                    return;
                }
                const key = Object.keys(attrInputs).find(k => attrInputs[k] === input);
                const budgetMsg = budgetBlockReason(key, step);
                if (budgetMsg) {
                    showStepBlockTip(btn, budgetMsg);
                    refreshStepperTitles();
                    return;
                }
                input.value = nextVal;
                updateCharacterCalculations();
            }
        });
    });

    // RP-134 : 6 cases par compétence (3 + 3 déblocables quand le dé atteint 2d6).
    // Ajoute les cases 4-6 manquantes à chaque compétence du créateur.
    (function extendSkillBoxes() {
        const seen = {};
        document.querySelectorAll('.skill-check').forEach(cb => {
            const base = cb.id.replace(/-\d$/, '');
            (seen[base] = seen[base] || []).push(cb);
        });
        Object.keys(seen).forEach(base => {
            if (document.getElementById(base + '-4')) return;
            const boxes = seen[base].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
            if (boxes.length !== 3) return;
            let ref = boxes[boxes.length - 1];
            for (let i = 4; i <= 6; i++) {
                const c = document.createElement('input');
                c.type = 'checkbox';
                c.className = 'skill-check';
                c.id = base + '-' + i;
                c.setAttribute('data-skill', boxes[0].getAttribute('data-skill') || base);
                const attrs = boxes[0].getAttribute('data-attrs') || boxes[0].getAttribute('data-attr');
                if (attrs) c.setAttribute('data-attrs', attrs);
                if (boxes[0].hasAttribute('data-mag')) c.setAttribute('data-mag', '');
                if (boxes[0].hasAttribute('data-arcane')) c.setAttribute('data-arcane', '');
                c.title = 'Cases 4-6 : déblocables quand ton dé atteint 2d6 (Livre II §6.1).';
                ref.after(c);
                ref = c;
            }
        });
    })();

    // baseCrans défini au niveau module (CodexSheetCore).

    // Skill checkboxes (plafond = Bagage de création, Livre I Étape 6) : une case
    // cochée au-delà du quota est refusée avec la bulle d'avertissement.
    document.querySelectorAll('.skill-check').forEach(cb => {
        cb.addEventListener('change', () => {
            if (cb.checked) {
                if (cb.hasAttribute('data-arcane') && (parseInt(attrInputs.mag ? attrInputs.mag.value : '0') || 0) <= 0) {
                    cb.checked = false;
                    showStepBlockTip(cb, 'Compétence arcanique : place au moins 1 point en Magie (MAG) pour entraîner une voie (Livre IV §18).');
                    updateCharacterCalculations();
                    return;
                }
                const m = cb.id.match(/-(\d+)$/);
                if (m && parseInt(m[1], 10) > 3) {
                    const info = skillBaseInfo(cb.getAttribute('data-skill') || cb.id);
                    const ext = {};
                    for (const k of Object.keys(attrInputs)) ext[k] = parseInt(attrInputs[k].value) || 0;
                    ext.vision = parseInt(visionInput.value) || 3;
                    ext.ouie = parseInt(ouieInput.value) || 3;
                    let score = skillBaseScore(info.attrs, ext);
                    if (info.mag && ext.mag > 0) score = Math.max(score, ext.mag);
                    if (baseCrans(score) + 3 < 6) {
                        cb.checked = false;
                        showStepBlockTip(cb, 'Cases 4-6 verrouillées : atteins 2d6 avec 3 entraînements pour les débloquer (Livre II §6.1).');
                        updateCharacterCalculations();
                        return;
                    }
                }
            }
            if (sheetMode === 'creation') {
                const giftIdxNow = giftSelect ? (parseInt(giftSelect.value) || 0) : 0;
                const raceNow = currentRace();
                const mechNow = giftMechanics(raceNow, giftIdxNow);
                const bagageMax = computeBagage(raceNow, giftIdxNow);
                if (cb.checked && document.querySelectorAll('.skill-check:checked').length > bagageMax) {
                    cb.checked = false;
                    const n = document.querySelectorAll('.skill-check:checked').length;
                    showStepBlockTip(cb, 'Bagage de création plein : ' + n + '/' + bagageMax + ' (fixé à la création, jamais farmable en jeu). Décoche 1 case ailleurs pour en cocher ici.');
                    updateSkillsLimit(bagageMax);
                    return;
                }
                if (cb.checked && cb.hasAttribute('data-arcane') && mechNow.bagage > 0) {
                    const arcaneChecked = document.querySelectorAll('.skill-check[data-arcane]:checked').length;
                    if (arcaneChecked > bagageMax - mechNow.bagage) {
                        cb.checked = false;
                        showStepBlockTip(cb, 'Le +1 Bagage du don Humain Touche-à-tout doit être placé sur une compétence non-magique (Livre I §2.2).');
                        updateSkillsLimit(bagageMax);
                        return;
                    }
                }
            }
            updateCharacterCalculations();
        });
    });
    // Sauvegarde quand la saisie est terminée (blur / Entrée / sélection),
    // jamais pendant la frappe : flush immédiat du debounce en attente.
    // Enregistré après les handlers ci-dessus pour purger leur timer.
    for (const el of [nameInput, ageInput, sexeSelect, mondeInput, ancrageInput, visionInput, ouieInput, enfanceEpoqueSelect, enfanceSelect, metierEpoqueSelect, metierSelect, evenementSelect, pureHistoryRollCheck, giftSelect, raceSelect, profileSelect, pillarMajorSelect, pillarMinorSelect]) {
        if (el) el.addEventListener('change', flushSync);
    }
    document.querySelectorAll('.skill-check').forEach(cb => cb.addEventListener('change', flushSync));

    // Sens : tirage 1d6 clampé au minimum racial (Livre I Étape 5).
    function clampSenses() {
        const min = RACE_DATA[currentRace()].sensMin;
        for (const inp of [visionInput, ouieInput]) {
            if (!inp) continue;
            let v = parseInt(inp.value) || min;
            inp.value = Math.min(6, Math.max(min, v));
            inp.setAttribute('min', min);
        }
        const sensNote = document.getElementById('csSensNote');
        if (sensNote) sensNote.textContent = 'Min racial : ' + min + ' (1d6, Livre I Étape 5)';
    }
    const btnVision = document.getElementById('csBtnVision');
    const btnOuie = document.getElementById('csBtnOuie');
    if (btnVision && visionInput) btnVision.addEventListener('click', () => {
        visionInput.value = Math.max(RACE_DATA[currentRace()].sensMin, 1 + Math.floor(Math.random() * 6));
        updateCharacterCalculations();
    });
    if (btnOuie && ouieInput) btnOuie.addEventListener('click', () => {
        ouieInput.value = Math.max(RACE_DATA[currentRace()].sensMin, 1 + Math.floor(Math.random() * 6));
        updateCharacterCalculations();
    });

    // Tirages d'historique (Livre VII).
    function bindHistoryRoll(btnId, selectEl, sides) {
        const btn = document.getElementById(btnId);
        if (btn && selectEl) btn.addEventListener('click', () => {
            selectEl.value = String(1 + Math.floor(Math.random() * sides));
            updateCharacterCalculations();
        });
    }
    bindHistoryRoll('csBtnEnfance', enfanceSelect, 6);
    bindHistoryRoll('csBtnMetier', metierSelect, 8);
    bindHistoryRoll('csBtnEvenement', evenementSelect, 12);

    function rebuildEnfanceOptions(preserveVal) {
        if (!enfanceSelect) return;
        const prev = preserveVal ? (enfanceSelect.value || '2') : null;
        enfanceSelect.innerHTML = '';
        currentEnfances().forEach((e, i) => {
            const opt = document.createElement('option');
            opt.value = String(i + 1);
            opt.textContent = (i + 1) + '. ' + e.n;
            enfanceSelect.appendChild(opt);
        });
        if (prev && enfanceSelect.querySelector('option[value="' + prev + '"]')) {
            enfanceSelect.value = prev;
        }
        renderDescDropdowns();
    }
    if (enfanceEpoqueSelect) {
        enfanceEpoqueSelect.addEventListener('change', () => {
            rebuildEnfanceOptions(true);
            if (equipKitEpoqueSel && !ensureEquipState().items.length) equipKitEpoqueSel.value = enfanceEpoqueSelect.value;
            updateCharacterCalculations();
            flushSync();
        });
    }

    function rebuildMetierOptions(preserveVal) {
        if (!metierSelect) return;
        const prev = preserveVal ? (metierSelect.value || '1') : null;
        metierSelect.innerHTML = '';
        const none = document.createElement('option');
        none.value = '0';
        none.textContent = 'Aucun (optionnel)';
        metierSelect.appendChild(none);
        currentMetiers().forEach((m, i) => {
            const opt = document.createElement('option');
            opt.value = String(i + 1);
            opt.textContent = (i + 1) + '. ' + m.n;
            metierSelect.appendChild(opt);
        });
        if (prev && metierSelect.querySelector('option[value="' + prev + '"]')) {
            metierSelect.value = prev;
        } else {
            metierSelect.value = '1';
        }
        renderDescDropdowns();
    }
    if (metierEpoqueSelect) {
        metierEpoqueSelect.addEventListener('change', () => {
            rebuildMetierOptions(true);
            updateCharacterCalculations();
            flushSync();
        });
    }

    // Peuple les selects statiques (piliers, historique).
    function populateStaticSelects() {
        for (const sel of [pillarMajorSelect, pillarMinorSelect]) {
            if (!sel || sel.options.length > 0) continue;
            for (const k of CORE8) {
                const opt = document.createElement('option');
                opt.value = k;
                opt.textContent = ATTR_LABELS[k];
                sel.appendChild(opt);
            }
        }
        if (pillarMajorSelect) pillarMajorSelect.value = 'for';
        if (pillarMinorSelect) pillarMinorSelect.value = 'con';
        refreshPillarOptions();
        syncPillarPrev();
        if (enfanceSelect && enfanceSelect.options.length === 0) {
            rebuildEnfanceOptions(false);
        }
        if (metierSelect && metierSelect.options.length === 0) {
            rebuildMetierOptions(false);
        }
        if (evenementSelect && evenementSelect.options.length === 0) {
            const none = document.createElement('option');
            none.value = '0';
            none.textContent = 'Aucun (optionnel)';
            evenementSelect.appendChild(none);
            EVENEMENTS.forEach((e, i) => {
                const opt = document.createElement('option');
                opt.value = String(i + 1);
                opt.textContent = (i + 1) + '. ' + e.n;
                evenementSelect.appendChild(opt);
            });
        }
    }

    function collectSheetData() {
        const data = {
            v: 3,
            mode: sheetMode,
            name: nameInput.value,
            age: ageInput ? ageInput.value : '',
            sexe: sexeSelect ? sexeSelect.value : '',
            monde: mondeInput ? mondeInput.value : '',
            race: currentRace(),
            gift: giftSelect ? parseInt(giftSelect.value) || 0 : 0,
            profile: profileSelect.value,
            pillarMajor: pillarMajorSelect ? pillarMajorSelect.value : 'for',
            pillarMinor: pillarMinorSelect ? pillarMinorSelect.value : 'con',
            attributes: {},
            vision: visionInput ? visionInput.value : '',
            ouie: ouieInput ? ouieInput.value : '',
            enfanceEpoque: currentEnfanceEpoque(),
            enfance: enfanceSelect ? enfanceSelect.value : '',
            metierEpoque: currentMetierEpoque(),
            metier: metierSelect ? metierSelect.value : '',
            evenement: evenementSelect ? evenementSelect.value : '',
            pureHistoryRoll: !!(pureHistoryRollCheck && pureHistoryRollCheck.checked),
            ancrage: ancrageInput ? ancrageInput.value : ''
        };
        for (const [k, el] of Object.entries(attrInputs)) {
            data.attributes[k] = el.value;
        }
        data.skills = Array.from(document.querySelectorAll('.skill-check:checked')).map(cb => cb.id);
        for (const ek of SHEET_V3_EXTRAS) {
            if (sheetExtras[ek] && typeof sheetExtras[ek] === 'object') {
                data[ek] = JSON.parse(JSON.stringify(sheetExtras[ek]));
            }
        }
        return data;
    }

    // opts.preserveFocused : ne jamais écraser le champ en cours d'édition
    // (voies distantes uniquement). La frappe locale gagne toujours.
    function applySheetData(rawData, opts) {
        const data = migrateSheetData(rawData);
        sheetExtras = {};
        for (const ek of SHEET_V3_EXTRAS) {
            if (data[ek] && typeof data[ek] === 'object') {
                sheetExtras[ek] = JSON.parse(JSON.stringify(data[ek]));
            }
        }
        setSheetMode(data.mode, { silent: true });
        const focused = (opts && opts.preserveFocused) ? document.activeElement : null;
        function setVal(el, v) { if (el && el !== focused) el.value = v; }
        if (data.name !== undefined) setVal(nameInput, data.name);
        if (data.age !== undefined) setVal(ageInput, data.age);
        if (data.sexe !== undefined) setVal(sexeSelect, data.sexe);
        if (data.monde !== undefined) setVal(mondeInput, data.monde);
        if (data.race) setVal(raceSelect, resolveRace(data.race));
        if (data.profile) setVal(profileSelect, data.profile);
        const safePillar = (p, other) => (CORE8.includes(p) && p !== other) ? p : CORE8.find(k => k !== other);
        let majP = data.pillarMajor;
        let minP = data.pillarMinor;
        if (majP && !CORE8.includes(majP)) majP = safePillar(majP, minP);
        if (minP && !CORE8.includes(minP)) minP = safePillar(minP, majP);
        if (majP) setVal(pillarMajorSelect, majP);
        if (minP) setVal(pillarMinorSelect, minP);
        refreshPillarOptions();
        syncPillarPrev();
        if (data.attributes) {
            for (const [k, v] of Object.entries(data.attributes)) {
                if (attrInputs[k]) setVal(attrInputs[k], v);
            }
        }
        updateGiftOptions(false);
        if (data.gift === 0 || data.gift) setVal(giftSelect, String(data.gift));
        if (data.vision !== undefined) setVal(visionInput, data.vision);
        if (data.ouie !== undefined) setVal(ouieInput, data.ouie);
        if (enfanceEpoqueSelect && focused !== enfanceEpoqueSelect) {
            const ep = (data.enfanceEpoque && ENFANCES_PAR_EPOQUE[data.enfanceEpoque]) ? data.enfanceEpoque : 'E2';
            if (enfanceEpoqueSelect.value !== ep) {
                enfanceEpoqueSelect.value = ep;
                rebuildEnfanceOptions(false);
            }
        }
        if (data.enfance) setVal(enfanceSelect, String(data.enfance));
        if (metierEpoqueSelect && focused !== metierEpoqueSelect) {
            const mep = (data.metierEpoque && METIERS_PAR_EPOQUE[data.metierEpoque]) ? data.metierEpoque : 'E2';
            if (metierEpoqueSelect.value !== mep) {
                metierEpoqueSelect.value = mep;
                rebuildMetierOptions(false);
            }
        }
        if (data.metier === 0 || data.metier) {
            const mn = parseInt(data.metier, 10);
            setVal(metierSelect, (!isNaN(mn) && mn >= 0 && mn <= 8) ? String(mn) : '1');
        }
        if (data.evenement === 0 || data.evenement) setVal(evenementSelect, String(data.evenement));
        if (pureHistoryRollCheck && pureHistoryRollCheck !== focused) pureHistoryRollCheck.checked = !!data.pureHistoryRoll;
        if (data.ancrage !== undefined) setVal(ancrageInput, data.ancrage);
        document.querySelectorAll('.skill-check').forEach(cb => {
            if (cb === focused) return;
            const base = cb.id.replace(/-\d$/, '');
            cb.checked = !!(data.skills && (data.skills.includes(cb.id)
                // Compat anciennes sauvegardes (1 case par compétence = niveau 1).
                || (data.skills.includes(base) && cb.id.endsWith('-1'))));
        });
        clampSenses();
        updateCharacterCalculations();
    }

    function histTxt(arr, v) { const o = arr[parseInt(v) - 1]; return o ? (o.n + ' — ' + o.d) : '—'; }

    function buildSummaryText() {
        const d = collectSheetData();
        const rdata = RACE_DATA[d.race];
        const skillLevels = getSkillLevels();
        const extSummary = {};
        for (const k of Object.keys(d.attributes)) extSummary[k] = +d.attributes[k] || 0;
        const trainedSkills = Object.entries(skillLevels).map(([name, lvl]) => {
            const info = skillBaseInfo(name);
            const ext = { ...extSummary };
            ext.vision = +d.vision || 3;
            ext.ouie = +d.ouie || 3;
            if (info.arcane && ext.mag <= 0) return `${name} +${lvl} (verrouillée : MAG 0)`;
            let score = skillBaseScore(info.attrs, ext);
            if (info.mag && ext.mag > 0) score = Math.max(score, ext.mag);
            const rangeSuffix = (info.arcane && ext.mag > 0) ? `, portée ${computeSpellRange(ext.mag, lvl)} c.` : '';
            return `${name} +${lvl} (${stepDie(dieForValue(score), lvl)}, effort max +${1 + lvl}${rangeSuffix})`;
        }).join(', ') || 'Aucune';
        const martialSpecsSummary = getMartialSpecsList();
        const martialByNom = new Map(getMartialCatalog().map(s => [s.nom, s]));
        const martialSpecLines = [];
        if (martialSpecsSummary.length) {
            martialSpecLines.push('-- SPÉCIALISATIONS MARTIALES & PROFANES (Livre III §14) --');
            martialSpecsSummary.forEach(nom => {
                const sp = martialByNom.get(nom);
                martialSpecLines.push(sp ? `- ${nom} (${normalizeMartialSkills(sp.source).join(' / ')}) : ${sp.effets}` : `- ${nom}`);
            });
        }
        const spellsSummary = getSheetSpells();
        const arcaneSpecsSummary = getArcaneSpecsList();
        const grimoireLines = [];
        if (extSummary.mag > 0 || spellsSummary.length || arcaneSpecsSummary.length) {
            grimoireLines.push('-- GRIMOIRE ARCANIQUE (Livre IV) --');
            if (extSummary.mag > 0) {
                grimoireLines.push(
                    `Portée de base des sorts : Élémentale ${computeSpellRange(extSummary.mag, skillLevels['Magie Élémentale'] || 0)} c. | ` +
                    `Primale ${computeSpellRange(extSummary.mag, skillLevels['Magie Primale'] || 0)} c. | ` +
                    `Esprit ${computeSpellRange(extSummary.mag, skillLevels["Magie de l'Esprit"] || 0)} c.`
                );
            }
            grimoireLines.push('Sorts forgés : ' + (spellsSummary.length
                ? spellsSummary.map(s => `${s.name} (${s.xp} XP / ${s.pa} PA, ${s.voie})`).join(' ; ')
                : 'Aucun'));
            grimoireLines.push('Spécialisations arcaniques : ' + (arcaneSpecsSummary.length ? arcaneSpecsSummary.join(', ') : 'Aucune'));
        }
        const xpSummary = ensureXpState();
        const progSummary = ensureProgressState();
        const progLines = Object.entries(progSummary)
            .filter(([, st]) => st && ((st.ticks || 0) > 0 || (st.linkedXp || 0) > 0))
            .map(([n, st]) => `${n} (${st.ticks || 0} case(s), ${st.linkedXp || 0} XP lié(s))`);
        const xpSummaryLines = [];
        if (xpSummary.total > 0 || xpSummary.free > 0 || progLines.length) {
            xpSummaryLines.push('-- PROGRESSION & XP (Livre I §5) --');
            xpSummaryLines.push(`XP Total : ${xpSummary.total} | XP libre : ${xpSummary.free}`);
            if (progLines.length) xpSummaryLines.push('Réserves & pistes : ' + progLines.join(' ; '));
        }
        const eqSummary = ensureEquipState();
        const objByIdSummary = new Map(getObjectsCatalog().map(o => [o.id, o]));
        const eqLines = [];
        if (eqSummary.items.length) {
            const mEq = computeEquipmentMetrics(eqSummary.items, objByIdSummary, { race: d.race, gift: d.gift });
            eqLines.push('-- ÉQUIPEMENT & ARMURE (Livre VIII / Appendice C) --');
            eqLines.push(`Armure : ${mEq.armorName || 'Aucune'} (Prot ${mEq.armorProtection}) | Bouclier : ${mEq.shieldName || 'Aucun'} (+${mEq.shieldParade}) | Absorption : ${mEq.totalAbsorption} | Encombrement : +${mEq.encumbrancePa} PA | Poids : ${mEq.totalWeight} L (${mEq.totalValueCe.toLocaleString('fr-FR')} CE)`);
            eqLines.push('Objets : ' + eqSummary.items.map(it => {
                const o = objByIdSummary.get(it.id);
                return `${o ? o.nom : it.id}${it.qty > 1 ? ' ×' + it.qty : ''}${it.equipped ? ' [équipé]' : ''}`;
            }).join(' ; '));
        }
        const liveSummary = ensureLiveState();
        const liveEval = evaluateLiveBody(liveSummary.zones, parseInt(vitals.cap ? vitals.cap.textContent : 0, 10) || 8, parseInt(vitals.max ? vitals.max.textContent : 0, 10) || 20, liveSummary.statuses);
        const dotListSummary = Object.entries(liveSummary.dots || {}).filter(([, v]) => v > 0).map(([k, v]) => `${k} ${v}`);
        const zoneDmgSummary = LIVE_BODY_ZONES.filter(z => (liveSummary.zones[z.id] || 0) > 0).map(z => `${z.label}: ${liveSummary.zones[z.id]}`);
        const liveLines = [];
        if (liveEval.total > 0 || liveSummary.pe > 0 || liveSummary.statuses.length || dotListSummary.length || liveSummary.pa !== lastLiveMetrics.paBase || !liveSummary.freeReaction) {
            liveLines.push('-- ÉTAT EN JEU (Combat Live) --');
            liveLines.push(`Santé : ${liveEval.healthLabel} (${liveEval.total}/${liveEval.lethal} MAX, CAP ${liveEval.cap}) | PA : ${liveSummary.pa}/${lastLiveMetrics.paBase}${liveSummary.freeReaction ? ' (+Réaction)' : ' (Réaction utilisée)'} | Essoufflement : ${liveSummary.pe}/${lastLiveMetrics.essBase} | Miracle : ${liveSummary.miracle} | Absorption : ${liveSummary.absorption}/${lastLiveMetrics.absMax}`);
            if (zoneDmgSummary.length) liveLines.push('Blessures : ' + zoneDmgSummary.join(' ; '));
            if (dotListSummary.length) liveLines.push('DOTs actifs : ' + dotListSummary.join(', '));
            if (liveSummary.statuses.length) liveLines.push('États : ' + liveSummary.statuses.join(', '));
        }
        const enfEp = d.enfanceEpoque || 'E2';
        const enfList = ENFANCES_PAR_EPOQUE[enfEp] || ENFANCES;
        const enfTxt = d.enfance ? ('[' + enfEp + '] ' + histTxt(enfList, d.enfance)) : '—';
        const metEp = d.metierEpoque || 'E2';
        const metList = METIERS_PAR_EPOQUE[metEp] || METIERS;
        const metTxt = (d.metier && d.metier !== '0') ? ('[' + metEp + '] ' + histTxt(metList, d.metier)) : 'Aucun';
        const eveTxt = (d.evenement && d.evenement !== '0') ? histTxt(EVENEMENTS, d.evenement) : 'Aucun';
        return `=== FICHE DE PERSONNAGE RP (Codex v0.10.0) ===\n` +
            `Nom : ${d.name || 'Héros sans nom'}${d.age ? ' | Âge : ' + d.age : ''}${d.sexe ? ' | Sexe : ' + d.sexe : ''}\n` +
            `Espèce : ${rdata.label} | Don racial : ${rdata.gifts[d.gift]} (${rdata.giftNotes[d.gift]})\n` +
            `Monde d'origine : ${d.monde || '—'} | Profil : ${profileSelect.options[profileSelect.selectedIndex].text} | Mode : ${sheetMode === 'evolution' ? 'Évolution en jeu' : 'Création'}\n` +
            (sheetMode === 'creation' && d.profile !== 'sbire' ? `Piliers : ${d.pillarMajor.toUpperCase()} / ${d.pillarMinor.toUpperCase()}\n\n` : '\n') +
            `-- ATTRIBUTS (dés sans entraînement, Livre II §6.1) --\n` +
            `FOR: ${d.attributes.for} (${dieForValue(+d.attributes.for)}) | AGI: ${d.attributes.agi} (${dieForValue(+d.attributes.agi)}) | CON: ${d.attributes.con} (${dieForValue(+d.attributes.con)}) | RAP: ${d.attributes.rap} (${dieForValue(+d.attributes.rap)})\n` +
            `INT: ${d.attributes.int} (${dieForValue(+d.attributes.int)}) | CHA: ${d.attributes.cha} (${dieForValue(+d.attributes.cha)}) | INS: ${d.attributes.ins} (${dieForValue(+d.attributes.ins)})\n` +
            `MAGIE: ${d.attributes.mag} (${+d.attributes.mag > 0 ? dieForValue(+d.attributes.mag) : 'non éveillée'}) | Vision: ${d.vision} | Ouïe: ${d.ouie} | Bagage: ${computeBagage(d.race, d.gift)}\n\n` +
            `-- JAUGES VITALES & TACTIQUES (Livre I §4) --\n` +
            `PA/tour : ${vitals.pa.textContent} (= Max(AGI,INT) + RAP + Min(attr. > 0) + don)\n` +
            `Encaissement : ${vitals.cap.textContent} (CON×2 + don) | Maximum Létal : ${vitals.max.textContent} (CON×5)\n` +
            `Essoufflement : ${vitals.ess.textContent} | Initiative : ${document.getElementById('vitalInit').textContent} | Miracle : ${document.getElementById('vitalMiracle').textContent}\n` +
            `Attaques / tour : ${(document.getElementById('vitalAtkQuota') ? document.getElementById('vitalAtkQuota').textContent : '1 / tour')} | Effort max / jet : ${vitals.effortMax ? vitals.effortMax.textContent : '+1'} (1 + entraînements, PA+PE+bonus inclus)\n\n` +
            `-- HISTORIQUE (Livre VII, Étape 2) --\n` +
            `Enfance : ${enfTxt}\nMétier : ${metTxt}\nÉvénement : ${eveTxt}\nAncrage : ${d.ancrage || '—'}\n\n` +
            `Compétences Entraînées (Bagage de création = ${computeBagage(d.race, d.gift)}, +1 palier) :\n${trainedSkills}\n` +
            (martialSpecLines.length ? '\n' + martialSpecLines.join('\n') + '\n' : '') +
            (grimoireLines.length ? '\n' + grimoireLines.join('\n') + '\n' : '') +
            (xpSummaryLines.length ? '\n' + xpSummaryLines.join('\n') + '\n' : '') +
            (eqLines.length ? '\n' + eqLines.join('\n') + '\n' : '') +
            (liveLines.length ? '\n' + liveLines.join('\n') + '\n' : '') +
            `==============================`;
    }

    // Action buttons
    const btnCopy = document.getElementById('csBtnCopy');
    const btnSave = document.getElementById('csBtnSave');
    const btnLoad = document.getElementById('csBtnLoad');
    const btnReset = document.getElementById('csBtnReset');

    if (btnCopy) {
        btnCopy.addEventListener('click', () => {
            const summary = buildSummaryText();
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(summary).then(() => {
                    showToast('Fiche de personnage copiée dans le presse-papier !');
                }).catch(() => showToast('Copie impossible dans ce navigateur.'));
            } else {
                showToast('Presse-papier non disponible (contexte non sécurisé). Utilisez Export JSON.');
            }
        });
    }

    const btnExport = document.getElementById('csBtnExport');
    if (btnExport) {
        btnExport.addEventListener('click', () => {
            const data = collectSheetData();
            // Les techniques rangées sur cet onglet voyagent avec la fiche.
            if (window.FabriqueCharStore) {
                try {
                    const id = activeTabId();
                    if (id) data.techs = window.FabriqueCharStore.read(id) || { list: [], currentId: null };
                } catch (e) { /* ignore */ }
            }
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const a = document.createElement('a');
            const safeName = (data.name || 'heros').toLowerCase().replace(/[^a-z0-9àâäéèêëîïôöùûüç_-]+/gi, '_');
            a.href = URL.createObjectURL(blob);
            a.download = 'fiche_' + safeName + '.json';
            document.body.appendChild(a);
            a.click();
            setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
            showToast('Fiche exportée en JSON !');
        });
    }

    const fileImport = document.getElementById('csFileImport');
    const btnImport = document.getElementById('csBtnImport');
    if (btnImport && fileImport) {
        btnImport.addEventListener('click', () => fileImport.click());
        fileImport.addEventListener('change', () => {
            const f = fileImport.files && fileImport.files[0];
            if (!f) return;
            const reader = new FileReader();
            reader.onload = () => {
                try {
                    const data = JSON.parse(reader.result);
                    applySheetData(data);
                    // Les techniques exportées avec la fiche retrouvent l'onglet actif.
                    if (data && data.techs && data.techs.list && window.FabriqueCharStore) {
                        try {
                            const id = activeTabId();
                            if (id) window.FabriqueCharStore.write(id, data.techs);
                        } catch (e) { /* ignore */ }
                    }
                    notifyTechsContextChanged(true);
                    showToast('Fiche importée avec succès !');
                } catch (e) {
                    showToast('Fichier JSON invalide.');
                }
                fileImport.value = '';
            };
            reader.readAsText(f);
        });
    }

    if (btnSave) {
        btnSave.addEventListener('click', () => {
            if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
            doSync();
            showToast('Fiche sauvegardée dans le navigateur (localStorage) !');
        });
    }

    if (btnLoad) {
        btnLoad.addEventListener('click', () => {
            let raw = null;
            try { raw = localStorage.getItem(SYNC_KEY); } catch (e) { raw = null; }
            if (!raw) {
                showToast('Aucune fiche sauvegardée trouvée.');
                return;
            }
            try {
                suppressSync = true;
                applySheetData(JSON.parse(raw));
                try { lastSyncJson = JSON.stringify(collectSheetData()); } catch (e) { /* ignore */ }
                suppressSync = false;
                notifyTechsContextChanged();
                showToast('Fiche rechargée avec succès !');
            } catch (e) {
                suppressSync = false;
                showToast('Erreur lors du chargement des données.');
            }
        });
    }

    // Choix canon de Roger (Livre I §6) : Mains Nues ×2, Esquive ×1.
    const ROGER_DEFAULT_SKILLS = ['skMainsNues-1', 'skMainsNues-2', 'skEsquive-1'];
    function applyRogerDefaultSkills() {
        document.querySelectorAll('.skill-check').forEach(cb => {
            cb.checked = ROGER_DEFAULT_SKILLS.includes(cb.id);
        });
    }

    if (btnReset) {
        btnReset.addEventListener('click', () => {
            if (confirm('Réinitialiser la fiche de personnage aux valeurs par défaut ?')) {
                sheetExtras = {};
                setSheetMode('creation', { silent: true });
                nameInput.value = 'Roger de Vardis';
                if (ageInput) ageInput.value = '27';
                if (sexeSelect) sexeSelect.value = 'M';
                if (mondeInput) mondeInput.value = 'Frontière Chaude';
                raceSelect.value = 'humain';
                profileSelect.value = 'hero';
                if (pillarMajorSelect) pillarMajorSelect.value = 'for';
                if (pillarMinorSelect) pillarMinorSelect.value = 'con';
                refreshPillarOptions();
                syncPillarPrev();
                updateGiftOptions(false);
                if (giftSelect) giftSelect.value = '3';
                attrInputs.for.value = 5;
                attrInputs.agi.value = 3;
                attrInputs.con.value = 4;
                attrInputs.rap.value = 3;
                attrInputs.int.value = 2;
                attrInputs.cha.value = 1;
                attrInputs.ins.value = 3;
                attrInputs.mag.value = 0;
                if (visionInput) visionInput.value = '4';
                if (ouieInput) ouieInput.value = '3';
                if (enfanceEpoqueSelect) { enfanceEpoqueSelect.value = 'E2'; rebuildEnfanceOptions(false); }
                if (enfanceSelect) enfanceSelect.value = '2';
                if (metierEpoqueSelect) { metierEpoqueSelect.value = 'E2'; rebuildMetierOptions(false); }
                if (metierSelect) metierSelect.value = '1';
                if (evenementSelect) evenementSelect.value = '2';
                if (pureHistoryRollCheck) pureHistoryRollCheck.checked = false;
                if (ancrageInput) ancrageInput.value = '';
                applyRogerDefaultSkills();
                clampSenses();
                updateCharacterCalculations();
                showToast('Fiche réinitialisée (Héros PJ valide).');
            }
        });
    }

    // Toggle Création / Évolution en jeu (PJ-007).
    if (modeCreationBtn) {
        modeCreationBtn.addEventListener('click', () => {
            if (sheetMode === 'creation') return;
            const prof = profileSelect ? profileSelect.value : 'hero';
            const maj = pillarMajorSelect ? pillarMajorSelect.value : 'for';
            const min = pillarMinorSelect ? pillarMinorSelect.value : 'con';
            const bag = computeBagage(currentRace(), giftSelect ? (parseInt(giftSelect.value) || 0) : 0);
            const checkedN = document.querySelectorAll('.skill-check:checked').length;
            const valOf = k => parseInt(attrInputs[k] ? attrInputs[k].value : '0', 10) || 0;
            const outOfCreation = checkedN > bag || (prof === 'sbire'
                ? CORE8.some(k => valOf(k) > 3) || CORE8.reduce((s, k) => s + valOf(k), 0) > 11
                : (CORE8.some(k => k !== maj && k !== min && valOf(k) > 3) || CORE8.some(k => valOf(k) > 5)));
            if (outOfCreation && !confirm('Revenir en mode Création ? Les attributs dépassant les bornes de départ seront recadrés sur les limites de création (piliers 5/4, secondaires 1–3).')) {
                return;
            }
            setSheetMode('creation');
        });
    }
    if (modeEvolutionBtn) {
        modeEvolutionBtn.addEventListener('click', () => {
            if (sheetMode === 'evolution') return;
            setSheetMode('evolution');
        });
    }
    setSheetMode('creation', { silent: true });

    // Peuplement initial des selects (piliers, dons, historique), puis premier calcul.
    populateStaticSelects();
    ensureAttrDiceBadges();
    attachSheetDropdowns(); // dons + enfance/métier/événement : menus descriptifs
    updateGiftOptions(false);
    if (giftSelect) giftSelect.value = '3'; // Réseau Colonial : défaut = exemple Roger canon
    applyRogerDefaultSkills(); // Tir, Esquive, Médecine (écrasé par la sauvegarde éventuelle ci-dessous)
    clampSenses();
    // Hydratation initiale : roster multi-onglets (migration depuis la clé
    // mono-fiche). Le formulaire part de l'onglet actif partagé, pas des défauts.
    ensureTabsBar();
    suppressSync = true;
    try {
        const stored = readStoredRoster();
        if (stored && stored.tabs.length) {
            roster = stored;
            localIsFresh = false;
        } else {
            let migrated = null;
            try {
                const raw = localStorage.getItem(SYNC_KEY);
                if (raw) migrated = JSON.parse(raw);
            } catch (e) { migrated = null; }
            if (migrated && typeof migrated === 'object' && migrated.attributes) {
                roster = { tabs: [{ id: newTabId(), label: '', customLabel: false, updatedAt: Date.now(), data: migrated }], lastActiveId: null };
                localIsFresh = false;
            } else {
                localIsFresh = true;
                roster = { tabs: [{ id: newTabId(), label: '', customLabel: false, updatedAt: Date.now(), data: collectSheetData() }], lastActiveId: null };
            }
            persistRoster();
        }
        if (!getActiveTab() && roster.tabs.length) setActiveTabId(roster.tabs[0].id);
        const activeTab = getActiveTab();
        if (activeTab && activeTab.data) applySheetData(activeTab.data);
    } catch (e) { /* defauts conserves */ }
    suppressSync = false;
    renderTabs();
    updateCharacterCalculations();
    try { lastSyncJson = JSON.stringify(collectSheetData()); lastRosterJson = JSON.stringify(roster); } catch (e) { /* ignore */ }

    // Ouverture directe d'un preset JSON (ex. ?preset=chroniques_nadir/fiches/...json)
    try {
        const sp = new URLSearchParams(window.location.search);
        const preset = (sp.get('preset') || '').trim();
        if (preset) {
            if (/^chroniques_nadir\/fiches\/[a-z0-9_\/-]+\.json$/i.test(preset) && preset.indexOf('..') === -1) {
                fetch(preset, { cache: 'no-store' })
                    .then((res) => {
                        if (!res.ok) throw new Error('HTTP ' + res.status);
                        return res.json();
                    })
                    .then((data) => {
                        if (!data || typeof data !== 'object' || !data.attributes) {
                            throw new Error('Format de fiche invalide');
                        }
                        const existing = data.name ? roster.tabs.find((t) => t.data && t.data.name === data.name) : null;
                        if (existing) {
                            selectTab(existing.id);
                            showToast('Fiche déjà ouverte : ' + data.name);
                        } else if (roster.tabs.length < MAX_TABS) {
                            const tab = addTab(data, { makeActive: true });
                            if (tab && data.techs && data.techs.list && window.FabriqueCharStore) {
                                try { window.FabriqueCharStore.write(tab.id, data.techs); } catch (e) { /* ignore */ }
                            }
                            notifyTechsContextChanged(true);
                            showToast('Fiche chargée : ' + (data.name || preset));
                        } else {
                            applySheetData(data);
                            const actTab = getActiveTab();
                            if (actTab && data.techs && data.techs.list && window.FabriqueCharStore) {
                                try { window.FabriqueCharStore.write(actTab.id, data.techs); } catch (e) { /* ignore */ }
                            }
                            updateActiveFromForm();
                            persistRoster();
                            renderTabs();
                            notifyTechsContextChanged(true);
                            showToast("Limite d'onglets atteinte : " + (data.name || 'fiche') + " chargée dans l'onglet actif.");
                        }
                        try {
                            const cleanUrl = new URL(window.location.href);
                            cleanUrl.searchParams.delete('preset');
                            history.replaceState(null, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
                        } catch (e) { /* ignore */ }
                    })
                    .catch(() => {
                        showToast('Impossible de charger la fiche demandée.');
                    });
            } else {
                showToast('Chemin de fiche preset non autorisé.');
            }
        }
    } catch (e) { /* ignore */ }
    // Reception temps reel : BroadcastChannel (instantane) + event storage (repli).
    if (syncChannel) {
        syncChannel.onmessage = (ev) => {
            const msg = ev && ev.data;
            if (!msg || msg.source === syncId) return;
            // Données d'abord : applyRemoteMeta persiste le roster — il doit
            // voir les données fraîches, sinon il réécrit l'ancien état et
            // l'écho écrase la frappe en cours dans l'autre fenêtre.
            if (msg.data && msg.tabId) applyRemoteSheet(msg.data, msg.tabId);
            else if (msg.data) applyRemoteSheet(msg.data, null); // compat ancien protocole
            if (msg.tabsMeta) applyRemoteMeta(msg);
        };
    }
    window.addEventListener('storage', (e) => {
        if (e.key === ROSTER_KEY && e.newValue) {
            if (e.newValue === lastRosterJson) return;
            let parsed = null;
            try { parsed = JSON.parse(e.newValue); } catch (err) { return; }
            if (!parsed || !Array.isArray(parsed.tabs) || !parsed.tabs.length) return;
            lastRosterJson = e.newValue;
            suppressSync = true;
            try {
                // Sauvegarde notre version de l'onglet actif : si l'écriture
                // reçue est périmée (autre fenêtre en retard), on la restaure.
                const mine = getActiveTab();
                const myTab = mine ? { id: mine.id, label: mine.label, customLabel: mine.customLabel, updatedAt: mine.updatedAt, data: mine.data } : null;
                roster = parsed;
                if (!getActiveTab()) setActiveTabId(roster.tabs[0].id);
                const t = getActiveTab();
                if (myTab && t && t.id === myTab.id && revOf(t.data) < revOf(myTab.data)) {
                    const idx = roster.tabs.findIndex(x => x.id === myTab.id);
                    if (idx >= 0) roster.tabs[idx] = myTab;
                }
                const t2 = getActiveTab();
                if (t2 && t2.data) {
                    const incoming = contentJson(t2.data);
                    // Si l'onglet affiché n'a pas changé, ne pas réécrire le
                    // formulaire : réassigner les <input> déplace le curseur
                    // et mange la frappe en cours.
                    if (incoming && incoming !== lastSyncJson) {
                        applySheetData(t2.data, { preserveFocused: true });
                        try { lastSyncJson = JSON.stringify(collectSheetData()); } catch (err2) { /* ignore */ }
                    }
                }
                renderTabs();
            } finally { suppressSync = false; }
            return;
        }
        // Branche SYNC_KEY volontairement supprimée : chaque persist écrit
        // aussi ROSTER_KEY (traité ci-dessus). L'ancien écho SYNC_KEY
        // réappliquait un état périmé et écrasait la frappe en cours.
        // SYNC_KEY reste écrit pour le bouton « Charger la Sauvegarde ».
    });
    // Fabrique (même fenêtre : autre section ; autre fenêtre : même origine) :
    // sa bibliothèque du personnage affiché a changé — la liste suit.
    window.addEventListener('storage', (e) => {
        if (!e || !e.key) return;
        if (e.key === FAB_LIB_KEY) { refreshFicheTechs(); return; }
        try {
            if (window.FabriqueCharStore && e.key === window.FabriqueCharStore.keyFor(activeTabId())) refreshFicheTechs();
        } catch (err) { /* ignore */ }
    });
    // Quitter la page (ex. suivre le lien Fabrique depuis la fenêtre
    // détachée) : purge le debounce pour ne jamais perdre la frappe en cours.
    window.addEventListener('beforeunload', () => {
        if (syncTimer) {
            try { doSync(); } catch (e) { /* ignore */ }
        }
    });
    // Connexion : transfert du local vers le serveur, puis autosave.
    // Déconnexion : retour au local seul.
    window.addEventListener('codex:auth:login', () => { cloudBootDone = false; transferLocalToServer(); });
    window.addEventListener('codex:auth:logout', () => {
        cloudBootDone = false;
        if (cloudTimer) { clearTimeout(cloudTimer); cloudTimer = null; }
        updateCloudBadge('local');
    });
    if (isLoggedIn()) transferLocalToServer();
    // Pastille "Sync auto" a cote du badge de budget (les deux pages, meme moteur).
    try {
        const ptsLeft = document.getElementById('csPointsLeft');
        if (ptsLeft && ptsLeft.parentElement && !document.getElementById('csSyncState')) {
            const badge = document.createElement('span');
            badge.id = 'csSyncState';
            badge.className = 'pill-badge cyan';
            badge.title = 'Modifs propagees en direct entre la fiche du Livre IX et la fenetre detachee.';
            badge.textContent = 'Sync auto';
            ptsLeft.parentElement.appendChild(badge);
        }
    } catch (e) { /* ignore */ }
}

/* ==========================================================================
   MODULE 2 : ATELIER DE CRÉATION DE SORTS MODULAIRE (1 XP = 1 PA)
   ========================================================================== */
function initSpellWorkshop() {
    const spellName = document.getElementById('spName');
    const spellDesc = document.getElementById('spDesc');
    const spellAttr = document.getElementById('spAttr');
    const effectInputs = document.querySelectorAll('.spell-effect-input');

    const previewName = document.getElementById('spCardName');
    const previewType = document.getElementById('spCardType');
    const previewDesc = document.getElementById('spCardDesc');
    const previewPa = document.getElementById('spCardPa');
    const previewXp = document.getElementById('spCardXp');
    const previewList = document.getElementById('spCardEffectsList');
    const btnCopySpell = document.getElementById('spBtnCopy');
    const btnSaveToSheet = document.getElementById('spBtnSaveToSheet');
    let lastBuiltSpell = null;

    if (!spellName || !previewName) return;

    function updateSpellCalculations() {
        let totalEffectCost = 0;
        const categoriesUsed = new Set();
        const activeEffects = [];

        effectInputs.forEach(input => {
            let val = 0;
            if (input.type === 'checkbox') {
                if (input.checked) val = 1;
            } else {
                val = Math.max(0, parseInt(input.value) || 0);
            }

            if (val > 0) {
                const costPerUnit = parseInt(input.getAttribute('data-cost')) || 1;
                const category = (input.getAttribute('data-category') || '').trim();
                const label = input.getAttribute('data-label') || 'Effet';
                const unitText = input.getAttribute('data-unit') || '';

                if (category && category !== 'neutre') categoriesUsed.add(category);
                const cost = val * costPerUnit;
                totalEffectCost += cost;

                const descTxt = (input.type === 'checkbox')
                    ? `${label} (${cost} XP)`
                    : `${label} : ${val} ${unitText || 'cran(s)'} (${cost} XP)`;
                activeEffects.push({
                    text: descTxt,
                    cost: cost
                });
            }
        });

        // Hybrid category surcharge: +1 XP per category beyond 1st
        const hybridSurcharge = Math.max(0, categoriesUsed.size - 1);
        const totalXp = totalEffectCost + hybridSurcharge;
        const activationPa = totalEffectCost; // Rule: hybrid surcharge doesn't count towards combat PA
        const reactionCheck = document.getElementById('spReaction');
        const isReaction = !!(reactionCheck && reactionCheck.checked);

        // Update previews
        previewName.textContent = spellName.value.trim() || 'Sortilège Modulaire';
        const catArray = Array.from(categoriesUsed).map(c => c.toUpperCase());
        const catStr = catArray.length > 0 ? catArray.join(' / ') : 'UTILITAIRE';
        previewType.textContent = `${catStr}${isReaction ? ' · Réaction' : ''} — Source : ${spellAttr.value}`;
        previewDesc.textContent = spellDesc.value.trim() || 'Aucune description narrative spécifiée.';

        previewPa.textContent = `${activationPa} PA`;
        previewXp.textContent = `Coût : ${totalXp} XP (${hybridSurcharge > 0 ? '+' + hybridSurcharge + ' XP hybride inclus' : 'Pur'})`;

        previewList.innerHTML = '';
        if (activeEffects.length === 0) {
            previewList.innerHTML = '<li><em>Sélectionnez au moins un effet dans la matrice ci-dessus.</em></li>';
        } else {
            activeEffects.forEach(eff => {
                const li = document.createElement('li');
                li.innerHTML = eff.text;
                previewList.appendChild(li);
            });
            if (hybridSurcharge > 0) {
                const li = document.createElement('li');
                li.innerHTML = `<strong>Surcoût Hybride :</strong> +${hybridSurcharge} XP (technique multi-branches)`;
                previewList.appendChild(li);
            }
        }
        lastBuiltSpell = {
            name: spellName.value.trim() || 'Sortilège Modulaire',
            voie: spellAttr.value,
            categories: catArray,
            isReaction: isReaction,
            pa: activationPa,
            xp: totalXp,
            desc: spellDesc.value.trim() || '',
            effects: activeEffects.map(e => e.text)
        };
    }

    // Bind listeners
    spellName.addEventListener('input', updateSpellCalculations);
    spellDesc.addEventListener('input', updateSpellCalculations);
    spellAttr.addEventListener('change', updateSpellCalculations);
    effectInputs.forEach(inp => {
        inp.addEventListener('input', updateSpellCalculations);
        inp.addEventListener('change', updateSpellCalculations);
    });

    if (btnCopySpell) {
        btnCopySpell.addEventListener('click', () => {
            const cardText = `=== FICHE DE SORTILÈGE MODULAIRE ===\n` +
                `Nom : ${previewName.textContent}\n` +
                `Nature : ${previewType.textContent}\n` +
                `Coût d'Activation : ${previewPa.textContent} (Action en combat)\n` +
                `Coût d'Apprentissage : ${previewXp.textContent}\n\n` +
                `Description : ${previewDesc.textContent}\n\n` +
                `Effets Techniques :\n` +
                Array.from(previewList.querySelectorAll('li')).map(li => `- ${li.textContent}`).join('\n') +
                `\n====================================`;
            navigator.clipboard.writeText(cardText).then(() => {
                showToast('Carte de sortilège copiée dans le presse-papier !');
            });
        });
    }

    if (btnSaveToSheet) {
        btnSaveToSheet.addEventListener('click', () => {
            if (!lastBuiltSpell || (lastBuiltSpell.pa <= 0 && lastBuiltSpell.xp <= 0)) {
                showToast('Sélectionnez au moins un effet avant d’enregistrer le sort.');
                return;
            }
            if (window.CodexSheetArcana && window.CodexSheetArcana.addSpell(lastBuiltSpell)) {
                showToast('Sort enregistré sur « ' + window.CodexSheetArcana.getActiveName() + ' » !');
            } else {
                showToast('Fiche PJ indisponible sur cette page.');
            }
        });
    }

    updateSpellCalculations();
}

/* ==========================================================================
   MODULE 3 : LANCEUR POLYÉDRIQUE & RÉSOLUTION CRITIQUE INSTANTANÉE
   ========================================================================== */
function initDiceRoller() {
    const dieSelect = document.getElementById('diceStepSelect');
    const paSlider = document.getElementById('dicePaBoost');
    const paValDisplay = document.getElementById('dicePaVal');
    const otherModInput = document.getElementById('diceOtherMod');
    const dcInput = document.getElementById('diceDc');
    const isOpposedCheck = document.getElementById('diceIsOpposed');
    const defRollInput = document.getElementById('diceDefRoll');
    const btnRoll = document.getElementById('btnRollDice');

    const dieCube = document.getElementById('diceCubeDisplay');
    const dieFaceVal = document.getElementById('dieFaceVal');
    const dieSubText = document.getElementById('dieSubText');
    const bannerTotal = document.getElementById('diceBannerTotal');
    const critCard = document.getElementById('critConsequenceCard');

    if (!dieSelect || !btnRoll) return;

    // Update PA display
    paSlider.addEventListener('input', () => {
        paValDisplay.textContent = `+${paSlider.value} effort`;
    });

    const opposedContainer = document.getElementById('opposedContainer');
    if (isOpposedCheck && opposedContainer) {
        const updateOpposedVis = () => {
            opposedContainer.style.display = isOpposedCheck.checked ? 'block' : 'none';
        };
        isOpposedCheck.addEventListener('change', updateOpposedVis);
        updateOpposedVis();
    }

    // Die definitions (repli intégré) ; surcouche Livre II : repères de
    // seuils + échelle canonique, mêmes clés que le <select> statique.
    function parseNdM(key) {
        const m = /^(\d*)d(\d+)\s*([+-]\s*\d+)?$/.exec(String(key || ''));
        if (!m) return null;
        const mod = m[3] ? parseInt(m[3].replace(/\s+/g, ''), 10) : 0;
        const count = parseInt(m[1] || '1', 10), sides = parseInt(m[2], 10);
        const k = (count === 1 ? 'd' + sides : count + 'd' + sides) + (mod ? (mod > 0 ? '+' + mod : mod) : '');
        return { key: k, count: count, sides: sides, mod: mod, label: k };
    }
    const dieSteps = {
        'd2': { count: 1, sides: 2, mod: 0, label: '1d2' },
        'd4': { count: 1, sides: 4, mod: 0, label: '1d4' },
        'd6': { count: 1, sides: 6, mod: 0, label: '1d6' },
        'd8': { count: 1, sides: 8, mod: 0, label: '1d8' },
        'd10': { count: 1, sides: 10, mod: 0, label: '1d10' },
        'd12': { count: 1, sides: 12, mod: 0, label: '1d12' },
        '2d6': { count: 2, sides: 6, mod: 0, label: '2d6' },
        '2d8': { count: 2, sides: 8, mod: 0, label: '2d8' },
        '2d10': { count: 2, sides: 10, mod: 0, label: '2d10' },
        '2d12': { count: 2, sides: 12, mod: 0, label: '2d12' },
        '2d12+10': { count: 2, sides: 12, mod: 10, label: '2d12 + 10' }
    };

    // Conséquences critiques : source unique = data/livre_2.json
    // (mecaniques.critique.par_resultat, 13 paliers ; intermédiaires
    // rabattus sur le palier inférieur par la surcouche ci-dessous).
    const critTable = {};

    // Surcouche Livre II (RP-082) : échelle canonique (11 paliers) + critiques.
    // Critiques : 13 paliers canoniques, valeurs intermédiaires rabattues
    // sur le palier inférieur (le livre ne définit que ces 13 résultats).
    (function overlayDiceCanon() {
        const M = CodexData.l2 && CodexData.l2.mecaniques;
        if (CodexData.l2 && CodexData.l2.echelle_des) {
            CodexData.l2.echelle_des.forEach(dd => {
                const p = parseNdM(dd);
                if (p && !dieSteps[p.key]) dieSteps[p.key] = { count: p.count, sides: p.sides, mod: p.mod, label: p.label };
            });
        }
        const P = M && M.critique && M.critique.par_resultat;
        if (P) {
            const keys = Object.keys(P).map(Number).sort((a, b) => a - b);
            for (let n = 1; n <= 24; n++) {
                const below = keys.filter(k => k <= n).pop();
                const e = P[String(below === undefined ? keys[0] : below)];
                if (e) critTable[n] = { off: e.offensif, def: e.defensif, soc: e.social, util: e.utilitaire };
            }
        }
    })();

    btnRoll.addEventListener('click', () => {
        const stepKey = dieSelect.value;
        const cfg = dieSteps[stepKey] || dieSteps['d6'];
        const paBonus = parseInt(paSlider.value) || 0;
        const otherMod = parseInt(otherModInput.value) || 0;
        const targetDc = parseInt(dcInput.value) || 0;
        const isOpposed = isOpposedCheck.checked;
        const defScore = isOpposed ? (parseInt(defRollInput.value) || 0) : targetDc;

        // Visual rolling animation
        dieCube.classList.add('rolling');
        btnRoll.disabled = true;

        let rollTicks = 0;
        const maxTicks = 10;
        const interval = setInterval(() => {
            dieFaceVal.textContent = Math.floor(Math.random() * cfg.sides) + 1;
            rollTicks++;
            if (rollTicks >= maxTicks) {
                clearInterval(interval);
                finalizeRoll();
            }
        }, 40);

        function finalizeRoll() {
            dieCube.classList.remove('rolling');
            btnRoll.disabled = false;

            // Generate real roll
            let rolls = [];
            let isCritSuccess = false;
            let isCritFail = false;

            for (let i = 0; i < cfg.count; i++) {
                let r = Math.floor(Math.random() * cfg.sides) + 1;
                rolls.push(r);
                if (r === cfg.sides) isCritSuccess = true;
                if (r === 1 && cfg.count === 1) isCritFail = true;
            }

            const rawDiceSum = rolls.reduce((a, b) => a + b, 0);
            const totalScore = rawDiceSum + cfg.mod + paBonus + otherMod;
            const diff = totalScore - defScore;
            const diffStr = diff >= 0 ? `+${diff}` : `${diff}`;

            dieFaceVal.textContent = totalScore;
            dieSubText.textContent = `Dés [${rolls.join(', ')}] ${cfg.mod !== 0 ? (cfg.mod > 0 ? '+' + cfg.mod : cfg.mod) : ''} + ${paBonus} effort (≤ 1+entr.) + ${otherMod} situationnel (jamais mod carac)`;

            // Reset banner classes
            bannerTotal.className = 'dice-total-banner';
            critCard.classList.remove('visible');

            if (isCritFail) {
                bannerTotal.textContent = `ÉCHEC CRITIQUE ! (Total : ${totalScore} vs ND ${defScore} — Diff : ${diffStr})`;
                bannerTotal.classList.add('fail');
                showToast('Échec critique détecté (1 naturel sur le dé) ! Pénalité de tour.');
            } else if (isCritSuccess) {
                // Determine consequence roll (roll second die of same calibre up to d24)
                let consequenceRoll = Math.floor(Math.random() * Math.min(24, cfg.sides * cfg.count)) + 1;
                const critNote = (isOpposed && diff < 0) ? ' — Duel perdu : conséquence critique seule (sans dégâts ni effet de spé)' : '';
                bannerTotal.textContent = `RÉUSSITE CRITIQUE ! (Total : ${totalScore} vs ND ${defScore} — Diff : ${diffStr}${critNote})`;
                bannerTotal.classList.add('crit-success');

                // Reveal consequence card
                const effect = critTable[consequenceRoll] || critTable[1] || { off: '—', def: '—', soc: '—', util: '—' };
                document.getElementById('critRollVal').textContent = `Jet de Conséquence : ${consequenceRoll}`;
                document.getElementById('critOffText').textContent = effect.off;
                document.getElementById('critDefText').textContent = effect.def;
                document.getElementById('critSocText').textContent = effect.soc;
                document.getElementById('critUtilText').textContent = effect.util;
                critCard.classList.add('visible');
                showToast(`Réussite critique ! Conséquence n°${consequenceRoll} déclenchée.`);
            } else if (diff >= 0) {
                if (isOpposed && diff === 0) {
                    bannerTotal.textContent = `ÉGALITÉ GAGNANTE / TOUCHE SUPERFICIELLE (Δ = 0) — Pas de dégâts de base, mais les effets spéciaux ou l'action initiée s'appliquent.`;
                    bannerTotal.classList.add('success');
                } else {
                    bannerTotal.textContent = `RÉUSSITE (Total : ${totalScore} vs ND ${defScore} — Diff : +${diff})`;
                    bannerTotal.classList.add('success');
                }
            } else {
                bannerTotal.textContent = `ÉCHEC (Total : ${totalScore} vs ND ${defScore} — Diff : ${diff})`;
                bannerTotal.classList.add('fail');
            }
        }
    });
}

/* ==========================================================================
   MODULE 4 : RÉSOLVEUR DE CHALLENGES & ÉPREUVES PROLONGÉES
   ========================================================================== */
function initChallengeResolver() {
    const stepsContainer = document.getElementById('challengeStepsContainer');
    const stepCountSelect = document.getElementById('challengeStepCount');
    const rewardBadge = document.getElementById('challengeRewardDisplay');
    const statusDisplay = document.getElementById('challengeStatusDisplay');
    const btnResetChallenge = document.getElementById('btnResetChallenge');

    if (!stepsContainer || !stepCountSelect) return;

    let challengeData = [];

    // Source unique : data/livre_2.json (mecaniques.defi), repli valeurs codées.
    function defiParams() {
        const D = CodexData.l2 && CodexData.l2.mecaniques && CodexData.l2.mecaniques.defi;
        return {
            etapesMin: (D && D.etapes && D.etapes.min) || 3,
            etapesMax: (D && D.etapes && D.etapes.max) || 7,
            rattrapagesMax: (D && D.rattrapages && D.rattrapages.max) || 3,
            minimumValide: (D && D.minimum_valide) || 2
        };
    }

    function renderSteps() {
        const P0 = defiParams();
        const count = Math.min(P0.etapesMax, Math.max(P0.etapesMin, parseInt(stepCountSelect.value) || 4));
        stepsContainer.innerHTML = '';
        challengeData = [];

        for (let i = 1; i <= count; i++) {
            const stepObj = { id: i, status: 'pending', retries: 0 };
            challengeData.push(stepObj);

            const row = document.createElement('div');
            row.className = 'challenge-step-row';
            row.id = `challengeStepRow_${i}`;
            row.innerHTML = `
                <div class="step-info">
                    <div class="step-index-pill">${i}</div>
                    <div class="step-details">
                        <h5>Étape ${i} : Épreuve Tactique</h5>
                        <span id="stepMeta_${i}">Statut : En attente | Rattrapages : 0</span>
                    </div>
                </div>
                <div class="step-actions">
                    <button class="step-btn" data-action="success" data-step="${i}">Réussite</button>
                    <button class="step-btn" data-action="fail" data-step="${i}">Échec</button>
                    <button class="step-btn" data-action="retry" data-step="${i}">+1 Rattrapage</button>
                </div>
            `;
            stepsContainer.appendChild(row);
        }

        bindStepActions();
        calculateReward();
    }

    function bindStepActions() {
        stepsContainer.querySelectorAll('.step-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const stepIdx = parseInt(btn.getAttribute('data-step')) - 1;
                const action = btn.getAttribute('data-action');
                const step = challengeData[stepIdx];
                const row = document.getElementById(`challengeStepRow_${step.id}`);
                const meta = document.getElementById(`stepMeta_${step.id}`);

                if (action === 'success') {
                    step.status = 'success';
                    row.className = 'challenge-step-row success';
                } else if (action === 'fail') {
                    step.status = 'failed';
                    row.className = 'challenge-step-row failed';
                } else if (action === 'retry') {
                    if (step.retries >= defiParams().rattrapagesMax) {
                        showToast('Rattrapages épuisés (max ' + defiParams().rattrapagesMax + ', Livre II §10).');
                        return;
                    }
                    step.retries++;
                }

                meta.textContent = `Statut : ${step.status.toUpperCase()} | Rattrapages : ${step.retries}`;
                calculateReward();
            });
        });
    }

    function calculateReward() {
        let successes = 0;
        let totalRetries = 0;
        let failures = 0;
        let pending = 0;

        challengeData.forEach(s => {
            if (s.status === 'success') successes++;
            if (s.status === 'failed') failures++;
            if (s.status === 'pending') pending++;
            totalRetries += s.retries;
        });

        // Formule canon : Récompense = (Réussies × 2) − Rattrapages, plancher si validé (0 si échec total).
        // Livre II §10 + Livre I §5 : progression gelée pendant le défi, seule la récompense finale est répartie (piste pleine = +1 XP lié).
        const P = defiParams();
        const isFailedChallenge = (pending === 0 && successes < Math.ceil(challengeData.length / 2));
        let reward = (successes * 2) - totalRetries;
        if (successes > 0 && reward < P.minimumValide) reward = P.minimumValide;
        if (successes === 0 || isFailedChallenge) reward = 0;

        rewardBadge.textContent = `${reward} case(s) de progression (Livre I §5)`;

        if (pending > 0) {
            statusDisplay.textContent = `Défi en cours (${successes}/${challengeData.length} validées, ${pending} restantes) — progression gelée jusqu'à la récompense finale`;
            statusDisplay.style.color = 'var(--text-secondary)';
        } else if (failures === 0) {
            statusDisplay.textContent = `CHALLENGE ACCOMPLI AVEC BRIO ! Répartissez ${reward} cases au total dans les compétences utilisées (piste pleine = +1 XP lié).`;
            statusDisplay.style.color = '#34d399';
        } else if (successes >= Math.ceil(challengeData.length / 2)) {
            statusDisplay.textContent = `CHALLENGE VALIDÉ SUR LE FIL (${failures} échec(s)). Répartissez ${reward} cases au total (Livre I §5).`;
            statusDisplay.style.color = 'var(--temporal-amber)';
        } else {
            statusDisplay.textContent = `ÉCHEC DU DÉFI — 0 case de progression (cases d'étapes perdues). Conséquences narratives requises.`;
            statusDisplay.style.color = 'var(--vital-ruby)';
        }
    }

    stepCountSelect.addEventListener('change', renderSteps);
    if (btnResetChallenge) btnResetChallenge.addEventListener('click', renderSteps);

    renderSteps();
}

/* ==========================================================================
   MODULE 5 : SIMULATEUR CHRONOTRAMES & CLAIRSENTIENCE
   ========================================================================== */
function initClairsentienceSimulator() {
    const tierSelect = document.getElementById('chronoTierSelect');
    const paDisplay = document.getElementById('chronoPaCost');
    const horizonDisplay = document.getElementById('chronoHorizon');
    const bottleneckDisplay = document.getElementById('chronoBottleneck');
    const paradoxDisplay = document.getElementById('chronoParadoxRisk');

    if (!tierSelect || !paDisplay) return;

    // Tiers du simulateur (repli intégré) ; source : data/livre_10.json.
    const tiers = (CodexData.l10 && CodexData.l10.mecaniques && CodexData.l10.mecaniques.simulateur_chronotrames) || {
        1: { horizon: 'Quelques Secondes (Combat immédiat)', pa: '2 PA', bottleneck: 'Négligeable (Flux local stable)', risk: '0% — Dérive quasi impossible' },
        2: { horizon: '1 à 10 Minutes', pa: '4 PA', bottleneck: 'Très faible (Inflexions mineures)', risk: '5% — Micro-échos de causalité' },
        3: { horizon: '1 à 24 Heures', pa: '6 PA', bottleneck: 'Modéré (Présence de nœuds décisionnels)', risk: '15% — Risque de décalage chronal' },
        4: { horizon: '1 Semaine à 1 Mois', pa: '8 PA', bottleneck: 'Élevé (Goulots d\'étranglement identifiés)', risk: '30% — Effet papillon inversé actif' },
        5: { horizon: '1 An à 1 Décennie', pa: '12 PA', bottleneck: 'Critique (Convergences historiques rigides)', risk: '50% — Forte résistance du fleuve temporel' },
        6: { horizon: '1 Siècle (Ères planétaires)', pa: '16 PA', bottleneck: 'Majeur (Attracteurs universels)', risk: '75% — Altération d\'entités et lignées' },
        7: { horizon: '1 Millénaire', pa: '20 PA', bottleneck: 'Goulot Cosmique Infranchissable', risk: '90% — Rupture de chronotrame locale' },
        8: { horizon: 'Temps Géologique & Origines (Cosmos)', pa: '25+ PA', bottleneck: 'Singularité / Démiurge', risk: '99% — Paradoxe existentiel instantané' }
    };

    tierSelect.addEventListener('change', () => {
        const t = tiers[tierSelect.value] || tiers[1];
        paDisplay.textContent = t.pa;
        horizonDisplay.textContent = t.horizon;
        bottleneckDisplay.textContent = t.bottleneck;
        paradoxDisplay.textContent = t.risk;
    });
}
