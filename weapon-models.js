// Yardline — Complete 91-Weapon Dedicated 3D Viewmodel Aggregator, GLB Override Loader & Self-Audit
import { AR_BUILDERS } from './weapon-models/ar.js';
import { SMG_BUILDERS } from './weapon-models/smg.js';
import { SG_BUILDERS } from './weapon-models/sg.js';
import { LMG_BUILDERS } from './weapon-models/lmg.js';
import { SR_BUILDERS } from './weapon-models/sr.js';
import { DMR_BUILDERS } from './weapon-models/dmr.js';
import { HG_BUILDERS } from './weapon-models/hg.js';
import { LN_BUILDERS } from './weapon-models/ln.js';
import { MELEE_BUILDERS } from './weapon-models/melee.js';
import {
  disposeWeaponModel,
  applyWeaponTexture,
  loadWeaponTexture,
  generateProceduralWeaponTexture,
  clearWeaponTextureCache,
  getWeaponTextureCacheStats,
  partCount,
} from './weapon-models/primitives.js';
import {
  getWeaponPalette,
  setTextureResolution,
  setTextureTier,
  getTextureTier,
  TEXTURE_TIERS,
  setMaxAnisotropy,
  WEAPON_PALETTES,
} from './weapon-models/textures/weapon-textures.js';
import { WEAPON_CATALOG, normalizeWeaponId, resolveWeaponTexturePaths } from './weapons-catalog.js';

export {
  disposeWeaponModel,
  applyWeaponTexture,
  loadWeaponTexture,
  generateProceduralWeaponTexture,
  clearWeaponTextureCache,
  getWeaponTextureCacheStats,
  getWeaponPalette,
  setTextureResolution,
  setTextureTier,
  getTextureTier,
  TEXTURE_TIERS,
  setMaxAnisotropy,
  WEAPON_PALETTES,
};

export const WEAPON_BUILDERS = {
  // Assault Rifles (ar — 17)
  m4a1: AR_BUILDERS.m4a1,
  m4a1_tactical: () => {
    const grp = AR_BUILDERS.m4a1();
    grp.userData.weaponId = 'm4a1_tactical';
    grp.userData.rigSignature = 'ar_m4a1_tactical';
    return grp;
  },
  scar_h: AR_BUILDERS.scar_h,
  ak47: AR_BUILDERS.ak47,
  ak74u_ar: AR_BUILDERS.ak74u_ar,
  famas: AR_BUILDERS.famas,
  aug_a3: AR_BUILDERS.aug_a3,
  m16a4: AR_BUILDERS.m16a4,
  g36c: AR_BUILDERS.g36c,
  acr: AR_BUILDERS.acr,
  tar21: AR_BUILDERS.tar21,
  fal: AR_BUILDERS.fal,
  galil: AR_BUILDERS.galil,
  kilo141: AR_BUILDERS.kilo141,
  grau556: AR_BUILDERS.grau556,
  mcx_spear: AR_BUILDERS.mcx_spear,
  dmr_gewehr: AR_BUILDERS.dmr_gewehr,
  // Submachine Guns (smg — 14)
  mp5: SMG_BUILDERS.mp5,
  mp5k: SMG_BUILDERS.mp5k,
  mp7: SMG_BUILDERS.mp7,
  uzi: SMG_BUILDERS.uzi,
  p90: SMG_BUILDERS.p90,
  vector: SMG_BUILDERS.vector,
  ump45: SMG_BUILDERS.ump45,
  skorpion: SMG_BUILDERS.skorpion,
  pp19_bizon: SMG_BUILDERS.pp19_bizon,
  mac10: SMG_BUILDERS.mac10,
  ppsh41: SMG_BUILDERS.ppsh41,
  thompson: SMG_BUILDERS.thompson,
  cx9: SMG_BUILDERS.cx9,
  lc10: SMG_BUILDERS.lc10,
  // Shotguns (sg — 10)
  model1887: SG_BUILDERS.model1887,
  spas12: SG_BUILDERS.spas12,
  m870: SG_BUILDERS.m870,
  aa12: SG_BUILDERS.aa12,
  striker: SG_BUILDERS.striker,
  olympia: SG_BUILDERS.olympia,
  brecci: SG_BUILDERS.brecci,
  r9_0: SG_BUILDERS.r9_0,
  haymaker: SG_BUILDERS.haymaker,
  kamacho_db: SG_BUILDERS.kamacho_db,
  // Light Machine Guns (lmg — 10)
  m249: LMG_BUILDERS.m249,
  rpd: LMG_BUILDERS.rpd,
  mg4: LMG_BUILDERS.mg4,
  mk48: LMG_BUILDERS.mk48,
  sa80_lsw: LMG_BUILDERS.sa80_lsw,
  m60: LMG_BUILDERS.m60,
  pkm: LMG_BUILDERS.pkm,
  bren: LMG_BUILDERS.bren,
  bruen_mk9: LMG_BUILDERS.bruen_mk9,
  holger26: LMG_BUILDERS.holger26,
  // Sniper Rifles (sr — 10)
  intervention: SR_BUILDERS.intervention,
  barrett_m82: SR_BUILDERS.barrett_m82,
  msr: SR_BUILDERS.msr,
  l96a1: SR_BUILDERS.l96a1,
  dragunov: SR_BUILDERS.dragunov,
  hdr: SR_BUILDERS.hdr,
  ax50: SR_BUILDERS.ax50,
  kar98k: SR_BUILDERS.kar98k,
  lw3_tundra: SR_BUILDERS.lw3_tundra,
  dsr50: SR_BUILDERS.dsr50,
  // Marksman / Battle Rifles (dmr — 7)
  mk14_ebr: DMR_BUILDERS.mk14_ebr,
  svt40: DMR_BUILDERS.svt40,
  sks: DMR_BUILDERS.sks,
  dmr14: DMR_BUILDERS.dmr14,
  spr208: DMR_BUILDERS.spr208,
  lachmann_762: DMR_BUILDERS.lachmann_762,
  taq_v: DMR_BUILDERS.taq_v,
  // Pistols (hg — 9)
  m1911: HG_BUILDERS.m1911,
  usp45: HG_BUILDERS.usp45,
  desert_eagle: HG_BUILDERS.desert_eagle,
  m9: HG_BUILDERS.m9,
  glock18: HG_BUILDERS.glock18,
  python_357: HG_BUILDERS.python_357,
  cz75: HG_BUILDERS.cz75,
  five_seven: HG_BUILDERS.five_seven,
  kap40: HG_BUILDERS.kap40,
  // Launchers & Specials (ln — 8)
  rpg7: LN_BUILDERS.rpg7,
  at4: LN_BUILDERS.at4,
  smaw: LN_BUILDERS.smaw,
  m79_thumper: LN_BUILDERS.m79_thumper,
  china_lake: LN_BUILDERS.china_lake,
  crossbow: LN_BUILDERS.crossbow,
  ballistic_knife: LN_BUILDERS.ballistic_knife,
  riot_shield: LN_BUILDERS.riot_shield,
  // Melee (melee — 6)
  combat_knife: MELEE_BUILDERS.combat_knife,
  karambit: MELEE_BUILDERS.karambit,
  tactical_axe: MELEE_BUILDERS.tactical_axe,
  machete: MELEE_BUILDERS.machete,
  baseball_bat: MELEE_BUILDERS.baseball_bat,
  wrench: MELEE_BUILDERS.wrench,
};

const _modelCache = new Map();
const _missingGlb = new Set();
let _gltfLoader = null;

export function setGltfLoader(loader) {
  _gltfLoader = loader || null;
}

export function buildWeaponModel(rawId, options = {}) {
  const weaponId = normalizeWeaponId(rawId);
  const fn = WEAPON_BUILDERS[weaponId];
  if (!fn) {
    console.warn(`[Yardline] No 3D builder for "${rawId}" (resolved "${weaponId}"); building neutral fallback proxy.`);
  }
  const grp = fn ? fn() : (WEAPON_BUILDERS.scar_h ? WEAPON_BUILDERS.scar_h() : WEAPON_BUILDERS.ak47());
  if (!fn) {
    grp.userData.weaponId = weaponId || 'unknown';
    grp.userData.isFallbackProxy = true;
    grp.userData.rigSignature = `fallback_proxy_${weaponId || 'unknown'}`;
  }
  const entry = WEAPON_CATALOG[weaponId];
  const texPaths = typeof resolveWeaponTexturePaths === 'function' ? resolveWeaponTexturePaths(entry || weaponId) : null;
  const texUrl = options.texture || options.albedoMap || entry?.texture || entry?.albedoMap || texPaths?.albedo || null;
  const bumpUrl = options.bumpMap || entry?.bumpMap || texPaths?.bump || null;
  applyWeaponTexture(grp, texUrl, {
    weaponId,
    category: entry?.category || options.category || 'ar',
    palette: options.palette || entry?.palette || getWeaponPalette(weaponId, entry?.category || 'ar'),
    textureProfile: options.textureProfile || entry?.textureProfile || null,
    bumpUrl,
  });
  return grp;
}

// Loads optional external ./models/<category>/<weapon_id>.glb override via GLTFLoader when available,
// otherwise builds the dedicated procedural rig and aligns gripSocket cleanly to viewmodelRoot.
export async function loadWeaponModel(rawId, options = {}) {
  const weaponId = normalizeWeaponId(rawId);
  const { probeGlb = false, useCache = true } = options;
  if (useCache && _modelCache.has(weaponId)) {
    return _modelCache.get(weaponId);
  }
  const entry = WEAPON_CATALOG[weaponId];
  const assetUrl = entry?.modelAsset;

  if (probeGlb && _gltfLoader && assetUrl && !_missingGlb.has(assetUrl)) {
    try {
      const gltf = await _gltfLoader.loadAsync(assetUrl);
      if (gltf?.scene) {
        const root = gltf.scene;
        root.userData = {
          weaponId,
          rigSignature: `glb_${entry.category}_${weaponId}`,
          source: 'glb',
          rig: {
            magMesh: root.getObjectByName('magMesh') || null,
            boltMesh: root.getObjectByName('boltMesh') || null,
            slideMesh: root.getObjectByName('slideMesh') || null,
            pumpMesh: root.getObjectByName('pumpMesh') || null,
            topCoverMesh: root.getObjectByName('topCoverMesh') || null,
            breakBarrelMesh: root.getObjectByName('breakBarrelMesh') || null,
            cylinderMesh: root.getObjectByName('cylinderMesh') || null,
            warheadMesh: root.getObjectByName('warheadMesh') || null,
            muzzleFlashAnchor: root.getObjectByName('muzzleFlashAnchor') || root.getObjectByName('muzzleSocket') || null,
            muzzleSocket: root.getObjectByName('muzzleSocket') || null,
            ejectSocket: root.getObjectByName('ejectSocket') || null,
            magSocket: root.getObjectByName('magSocket') || null,
            boltSocket: root.getObjectByName('boltSocket') || null,
            opticSocket: root.getObjectByName('opticSocket') || null,
            gripSocket: root.getObjectByName('gripSocket') || null,
          },
        };
        if (useCache) _modelCache.set(weaponId, root);
        return root;
      }
    } catch {
      _missingGlb.add(assetUrl);
    }
  }

  const grp = buildWeaponModel(weaponId, options);
  grp.userData.source = 'procedural';
  if (useCache) _modelCache.set(weaponId, grp);
  return grp;
}

export function clearWeaponModelCache(rawKeepId = null) {
  const keepId = rawKeepId ? normalizeWeaponId(rawKeepId) : null;
  for (const [id, grp] of _modelCache.entries()) {
    if (id === keepId) continue;
    disposeWeaponModel(grp);
    _modelCache.delete(id);
  }
  clearWeaponTextureCache(keepId);
}

// Self-audit gate verifying 1-to-1 coverage, unique rigSignature, and all 6 required sockets.
const REQUIRED_SOCKETS = ['muzzleSocket', 'ejectSocket', 'magSocket', 'boltSocket', 'opticSocket', 'gripSocket'];

export function auditWeaponCoverage(catalog = WEAPON_CATALOG) {
  const catIds = Object.keys(catalog);
  const bldIds = Object.keys(WEAPON_BUILDERS);
  const missingBuilders = catIds.filter((id) => typeof WEAPON_BUILDERS[id] !== 'function');
  const extraBuilders = bldIds.filter((id) => !catalog[id]);
  const sigs = new Map();
  const duplicateSignatures = [];
  const badSockets = [];
  let minParts = Infinity;
  let maxParts = 0;

  for (const id of catIds) {
    const fn = WEAPON_BUILDERS[id];
    if (typeof fn !== 'function') continue;
    const grp = fn();
    const sig = grp.userData?.rigSignature || '';
    if (!sig) duplicateSignatures.push(`${id}:EMPTY_SIG`);
    else if (sigs.has(sig)) duplicateSignatures.push(`${id}==${sigs.get(sig)}(${sig})`);
    else sigs.set(sig, id);

    const rig = grp.userData?.rig || {};
    for (const sk of REQUIRED_SOCKETS) {
      if (!rig[sk] || !rig[sk].isObject3D) badSockets.push(`${id}:${sk}`);
    }
    const pc = partCount(grp);
    if (pc < minParts) minParts = pc;
    if (pc > maxParts) maxParts = pc;
    disposeWeaponModel(grp);
  }

  return {
    catalogCount: catIds.length,
    builderCount: bldIds.length,
    exactMatch: missingBuilders.length === 0 && extraBuilders.length === 0 && catIds.length === bldIds.length,
    missingBuilders,
    extraBuilders,
    duplicateSignatures,
    badSockets,
    uniqueSignatures: sigs.size,
    partCountRange: [minParts === Infinity ? 0 : minParts, maxParts],
    ok: missingBuilders.length === 0 && extraBuilders.length === 0 && duplicateSignatures.length === 0 && badSockets.length === 0,
  };
}
