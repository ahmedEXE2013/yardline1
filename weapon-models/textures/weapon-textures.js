// Yardline — Category-Aware Procedural Weapon Material & Texture Engine
// Generates deterministic, realistic CanvasTextures (albedo sRGB + linear bump) with zero random noise.
// Supports optional external ./textures/*.png|.webp overrides with safe fallback and full cache disposal.
import * as T from '../../three.module.min.js';
import { normalizeWeaponId, WEAPON_CATALOG } from '../../weapons-catalog.js';

export const EXTERNAL_TEXTURE_BASE = './textures/';

// Deterministic FNV-1a hash + Mulberry32 PRNG (identical output every run; zero random noise flicker)
function hashStr(str) {
  let h = 2166136261 >>> 0;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seedInput) {
  let a = typeof seedInput === 'number' ? seedInput >>> 0 : hashStr(seedInput);
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex) {
  if (typeof hex === 'number') {
    return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
  }
  const clean = String(hex || '#4b525c').replace('#', '');
  const full = clean.length === 3
    ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
    : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function shiftRgb(rgb, d) {
  return [clampByte(rgb[0] + d), clampByte(rgb[1] + d), clampByte(rgb[2] + d)];
}

function rgbCss(rgb, a = 1) {
  return a >= 1
    ? `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`
    : `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;
}

// Per-category material styling profiles
export const CATEGORY_PROFILES = Object.freeze({
  ar: {
    label: 'Assault Rifle',
    metalStyle: 'brushed_gunmetal',
    gripStyle: 'ribbed_polymer',
    stockStyle: 'satin_finish',
    machiningStrength: 0.72,
    edgeWear: 0.42,
    anisotropy: 4,
    bumpScale: 0.018,
    ribbedShield: false,
    stippleScale: 1.0,
  },
  dmr: {
    label: 'Marksman Rifle',
    metalStyle: 'brushed_gunmetal',
    gripStyle: 'stippled_polymer',
    stockStyle: 'precision_chassis',
    machiningStrength: 0.68,
    edgeWear: 0.36,
    anisotropy: 4,
    bumpScale: 0.017,
    ribbedShield: false,
    stippleScale: 1.0,
  },
  smg: {
    label: 'Submachine Gun',
    metalStyle: 'matte_anodized',
    gripStyle: 'stippled_grip',
    stockStyle: 'matte_polymer',
    machiningStrength: 0.32,
    edgeWear: 0.28,
    anisotropy: 4,
    bumpScale: 0.016,
    ribbedShield: false,
    stippleScale: 1.25,
  },
  hg: {
    label: 'Pistol',
    metalStyle: 'matte_anodized',
    gripStyle: 'stippled_grip',
    stockStyle: 'matte_polymer',
    machiningStrength: 0.28,
    edgeWear: 0.26,
    anisotropy: 4,
    bumpScale: 0.015,
    ribbedShield: false,
    stippleScale: 1.35,
  },
  sg: {
    label: 'Shotgun',
    metalStyle: 'worn_parkerized',
    gripStyle: 'ribbed_forend',
    stockStyle: 'walnut_contrast',
    machiningStrength: 0.5,
    edgeWear: 0.56,
    anisotropy: 4,
    bumpScale: 0.022,
    ribbedShield: true,
    stippleScale: 0.95,
  },
  sr: {
    label: 'Sniper Rifle',
    metalStyle: 'worn_precision',
    gripStyle: 'stippled_chassis',
    stockStyle: 'chassis_contrast',
    machiningStrength: 0.45,
    edgeWear: 0.48,
    anisotropy: 4,
    bumpScale: 0.02,
    ribbedShield: false,
    stippleScale: 1.0,
  },
  lmg: {
    label: 'Light Machine Gun',
    metalStyle: 'heavy_industrial',
    gripStyle: 'ribbed_polymer',
    stockStyle: 'industrial_stock',
    machiningStrength: 0.62,
    edgeWear: 0.58,
    anisotropy: 4,
    bumpScale: 0.025,
    ribbedShield: true,
    stippleScale: 0.9,
  },
  ln: {
    label: 'Launcher',
    metalStyle: 'heavy_industrial',
    gripStyle: 'ribbed_polymer',
    stockStyle: 'industrial_stock',
    machiningStrength: 0.44,
    edgeWear: 0.46,
    anisotropy: 4,
    bumpScale: 0.02,
    ribbedShield: true,
    stippleScale: 0.9,
  },
  melee: {
    label: 'Melee',
    metalStyle: 'forged_blade',
    gripStyle: 'stippled_grip',
    stockStyle: 'satin_finish',
    machiningStrength: 0.8,
    edgeWear: 0.35,
    anisotropy: 4,
    bumpScale: 0.015,
    ribbedShield: false,
    stippleScale: 1.2,
  },
});

export const MATERIAL_PROFILES = Object.freeze({
  steel: { kind: 'metal', base: '#343b44', spec: '#9fb0c4', sh: 64, bump: 0.018 },
  darkSteel: { kind: 'metal', base: '#20252c', spec: '#768496', sh: 48, bump: 0.016 },
  parker: { kind: 'parker', base: '#3c4249', spec: '#68737f', sh: 30, bump: 0.021 },
  gunmetal: { kind: 'metal', base: '#4c5561', spec: '#b7c4d3', sh: 78, bump: 0.018 },
  chrome: { kind: 'chrome', base: '#bcc4ce', spec: '#f6faff', sh: 128, bump: 0.009 },
  titanium: { kind: 'metal', base: '#6f7782', spec: '#d7e0ea', sh: 92, bump: 0.015 },
  polymer: { kind: 'polymer', base: '#1e2126', spec: '#3a4048', sh: 16, bump: 0.02 },
  mattePoly: { kind: 'polymer', base: '#282c32', spec: '#383e46', sh: 12, bump: 0.022 },
  tan: { kind: 'composite', base: '#9e8966', spec: '#60533e', sh: 18, bump: 0.018 },
  fde: { kind: 'composite', base: '#b59969', spec: '#726043', sh: 22, bump: 0.017 },
  od: { kind: 'composite', base: '#4c5a40', spec: '#323c2a', sh: 18, bump: 0.019 },
  wood: { kind: 'wood', base: '#7d4521', spec: '#432511', sh: 22, bump: 0.02 },
  walnut: { kind: 'wood', base: '#5a3117', spec: '#311a0b', sh: 30, bump: 0.019 },
  birch: { kind: 'wood', base: '#9f703d', spec: '#52381c', sh: 19, bump: 0.018 },
  bakelite: { kind: 'bakelite', base: '#994620', spec: '#663016', sh: 38, bump: 0.016 },
  brass: { kind: 'metal', base: '#ba923f', spec: '#ffe6a3', sh: 86, bump: 0.011 },
  copper: { kind: 'metal', base: '#9f5d38', spec: '#dfa078', sh: 72, bump: 0.012 },
  rubber: { kind: 'rubber', base: '#16181b', spec: '#23262b', sh: 9, bump: 0.026 },
  redAccent: { kind: 'paint', base: '#9f2d26', spec: '#d65f56', sh: 32, bump: 0.008 },
  yellowBand: { kind: 'paint', base: '#d6b02e', spec: '#ffea85', sh: 26, bump: 0.008 },
  arctic: { kind: 'composite', base: '#ccd3da', spec: '#edf3f8', sh: 24, bump: 0.014 },
  transMag: { kind: 'trans', base: '#4b4232', spec: '#9a8c72', sh: 48, bump: 0.008 },
  screwMat: { kind: 'chrome', base: '#7b8591', spec: '#e6f0fa', sh: 118, bump: 0.012 },
});

export const SCRATCH_CATEGORY_PROFILES = Object.freeze({
  ar: { intensity: 0.36, edgeBias: 0.72, streaks: 18 },
  dmr: { intensity: 0.32, edgeBias: 0.78, streaks: 14 },
  smg: { intensity: 0.24, edgeBias: 0.65, streaks: 10 },
  hg: { intensity: 0.22, edgeBias: 0.7, streaks: 8 },
  sg: { intensity: 0.54, edgeBias: 0.8, streaks: 24 },
  sr: { intensity: 0.44, edgeBias: 0.82, streaks: 16 },
  lmg: { intensity: 0.58, edgeBias: 0.76, streaks: 28 },
  ln: { intensity: 0.46, edgeBias: 0.74, streaks: 18 },
  melee: { intensity: 0.3, edgeBias: 0.85, streaks: 12 },
});

export const SCRATCH_FAMILY_PROFILES = Object.freeze({
  ak: { intensity: 0.52, edgeBias: 0.8, streaks: 22 },
  ar15: { intensity: 0.3, edgeBias: 0.7, streaks: 14 },
  bullpup: { intensity: 0.28, edgeBias: 0.66, streaks: 12 },
  heavy: { intensity: 0.6, edgeBias: 0.78, streaks: 28 },
  classic: { intensity: 0.48, edgeBias: 0.82, streaks: 20 },
  chrome: { intensity: 0.16, edgeBias: 0.6, streaks: 6 },
});

// Distinct per-weapon ID/variant palettes so shared modelBase/builders NEVER bleed
export const WEAPON_PALETTES = Object.freeze({
  // Legacy / flagship rifles & variants
  m4a1: { metal: '#2d333b', polymer: '#252930', stock: '#3a4149', accent: '#6b7582', finish: 'brushed_gunmetal' },
  m4a1_tactical: { metal: '#47433a', polymer: '#222427', stock: '#8f7d5e', accent: '#a8926d', finish: 'brushed_gunmetal' },
  ak47: { metal: '#272c33', polymer: '#4b2a17', stock: '#8c461f', accent: '#5a626d', finish: 'brushed_gunmetal' },
  ak74u_ar: { metal: '#2c3239', polymer: '#7f3b1a', stock: '#924b24', accent: '#636b75', finish: 'brushed_gunmetal' },
  famas: { metal: '#343b44', polymer: '#414a37', stock: '#303630', accent: '#75808d', finish: 'brushed_gunmetal' },
  scar_h: { metal: '#8f7a57', polymer: '#26282b', stock: '#a38b64', accent: '#51565e', finish: 'brushed_gunmetal' },
  aug_a3: { metal: '#384049', polymer: '#46533a', stock: '#3e4933', accent: '#6e7680', finish: 'brushed_gunmetal' },
  m16a4: { metal: '#3d434c', polymer: '#22252a', stock: '#2d3138', accent: '#737c88', finish: 'brushed_gunmetal' },
  g36c: { metal: '#2e343c', polymer: '#23272c', stock: '#363b42', accent: '#5c6672', finish: 'brushed_gunmetal' },
  acr: { metal: '#6a655c', polymer: '#27292d', stock: '#8e826e', accent: '#484d54', finish: 'brushed_gunmetal' },
  tar21: { metal: '#31373f', polymer: '#504b41', stock: '#3c3932', accent: '#6b727a', finish: 'brushed_gunmetal' },
  fal: { metal: '#292e36', polymer: '#2e2a24', stock: '#623a20', accent: '#59616c', finish: 'brushed_gunmetal' },
  galil: { metal: '#2e3338', polymer: '#2c2f34', stock: '#6c4223', accent: '#5f6771', finish: 'brushed_gunmetal' },
  kilo141: { metal: '#333b46', polymer: '#262a31', stock: '#424952', accent: '#727e8d', finish: 'brushed_gunmetal' },
  grau556: { metal: '#434a54', polymer: '#24272c', stock: '#525963', accent: '#828b98', finish: 'brushed_gunmetal' },
  mcx_spear: { metal: '#5a5347', polymer: '#232528', stock: '#7a6f5b', accent: '#8d8475', finish: 'brushed_gunmetal' },
  dmr_gewehr: { metal: '#333940', polymer: '#2a2d31', stock: '#494e54', accent: '#6c747e', finish: 'brushed_gunmetal' },
  // SMGs
  mp5: { metal: '#2a313a', polymer: '#22262b', stock: '#1c1f24', accent: '#6e7987', finish: 'matte_anodized' },
  mp5k: { metal: '#20242a', polymer: '#25282c', stock: '#1e2124', accent: '#535d68', finish: 'matte_anodized' },
  mac10: { metal: '#383d44', polymer: '#1d1f23', stock: '#2d3137', accent: '#6c737c', finish: 'matte_anodized' },
  uzi: { metal: '#2f353d', polymer: '#22262b', stock: '#3a4048', accent: '#727b86', finish: 'worn_parkerized' },
  p90: { metal: '#2b3038', polymer: '#363b40', stock: '#2f3439', accent: '#676f79', finish: 'matte_anodized' },
  vector: { metal: '#2a2f36', polymer: '#2e3136', stock: '#3a3f46', accent: '#6f7884', finish: 'matte_anodized' },
  ump45: { metal: '#272c33', polymer: '#222529', stock: '#2c3035', accent: '#5f6772', finish: 'matte_anodized' },
  ppsh41: { metal: '#2e3339', polymer: '#3c2516', stock: '#7b4320', accent: '#656d78', finish: 'worn_parkerized' },
  thompson: { metal: '#2c3138', polymer: '#3f2414', stock: '#7a411f', accent: '#6e7680', finish: 'worn_parkerized' },
  // Pistols
  usp45: { metal: '#313842', polymer: '#1e2227', stock: '#252930', accent: '#768290', finish: 'matte_anodized' },
  desert_eagle: { metal: '#b6bec8', polymer: '#1b1d20', stock: '#4e2e1a', accent: '#e2e8f0', finish: 'chrome_brushed' },
  five_seven: { metal: '#2b3037', polymer: '#4b4e49', stock: '#343734', accent: '#78828e', finish: 'matte_anodized' },
  m1911: { metal: '#464d56', polymer: '#4b2a17', stock: '#693c20', accent: '#8e97a3', finish: 'brushed_gunmetal' },
  m9: { metal: '#2a2f36', polymer: '#1e2125', stock: '#282c32', accent: '#6d7782', finish: 'matte_anodized' },
  glock18: { metal: '#262a30', polymer: '#212428', stock: '#2c3036', accent: '#57606a', finish: 'matte_anodized' },
  python_357: { metal: '#8f98a3', polymer: '#442614', stock: '#6e3d1e', accent: '#cbd3dd', finish: 'chrome_brushed' },
  // Shotguns
  m870: { metal: '#31373f', polymer: '#232529', stock: '#743c1b', accent: '#666f7a', finish: 'worn_parkerized' },
  model1887: { metal: '#3a4048', polymer: '#2b1d14', stock: '#6c391b', accent: '#78808a', finish: 'worn_parkerized' },
  olympia: { metal: '#2f353d', polymer: '#2c1c12', stock: '#6f3a1b', accent: '#b78f3c', finish: 'worn_parkerized' },
  kamacho_db: { metal: '#383e47', polymer: '#2a1c12', stock: '#643417', accent: '#717a85', finish: 'worn_parkerized' },
  spas12: { metal: '#2b3037', polymer: '#22252a', stock: '#3a3f47', accent: '#6c747e', finish: 'worn_parkerized' },
  // Snipers
  intervention: { metal: '#242930', polymer: '#48573a', stock: '#3e4d32', accent: '#707a86', finish: 'worn_precision' },
  l96a1: { metal: '#252a31', polymer: '#4c5e3c', stock: '#425233', accent: '#727c88', finish: 'worn_precision' },
  lw3_tundra: { metal: '#2b313a', polymer: '#43533a', stock: '#3b4a33', accent: '#757f8b', finish: 'worn_precision' },
  barrett_m82: { metal: '#363c44', polymer: '#24272b', stock: '#524b3f', accent: '#7d8691', finish: 'worn_precision' },
  kar98k: { metal: '#2e333a', polymer: '#4d2b16', stock: '#7d4622', accent: '#6d757f', finish: 'worn_precision' },
  dragunov: { metal: '#2b3037', polymer: '#543019', stock: '#844b23', accent: '#68707a', finish: 'worn_precision' },
  // LMGs
  m249: { metal: '#333934', polymer: '#393e34', stock: '#2d3129', accent: '#6f776d', finish: 'heavy_industrial' },
  rpd: { metal: '#2d3237', polymer: '#4c2c18', stock: '#7c4420', accent: '#646b73', finish: 'heavy_industrial' },
  m60: { metal: '#323834', polymer: '#252826', stock: '#2c302c', accent: '#6b736c', finish: 'heavy_industrial' },
  pkm: { metal: '#2f3438', polymer: '#4d2d18', stock: '#7a4522', accent: '#676f78', finish: 'heavy_industrial' },
  mk48: { metal: '#353a38', polymer: '#262928', stock: '#5a5244', accent: '#747c78', finish: 'heavy_industrial' },
  mg4: { metal: '#2f353c', polymer: '#24282d', stock: '#383e45', accent: '#68717c', finish: 'heavy_industrial' },
});

const SKIP_MAT_NAMES = new Set(['glass', 'opticLens', 'opticReticle', 'voidBlack']);

const _mapsCache = new Map();       // cacheKey -> { map, bumpMap, size }
const _clonedMatCache = new Map();  // matKey -> cloned THREE.Material
const _weaponMatKeys = new Map();   // weaponId -> Set<matKey>
const _weaponMapKeys = new Map();   // weaponId -> Set<cacheKey>
const _externalTexCache = new Map();// url -> THREE.Texture
const _externalInflight = new Map();// url -> Promise<THREE.Texture|null>
const _missingExternal = new Set(); // url
const _loader = new T.TextureLoader();

export const TEXTURE_TIERS = Object.freeze({
  iGPU_safe: Object.freeze({ id: 'iGPU_safe', label: 'iGPU Safe (256px)', size: 256, worldSize: 256, anisotropy: 2, normalMap: false }),
  balanced: Object.freeze({ id: 'balanced', label: 'Balanced (512px)', size: 512, worldSize: 512, anisotropy: 4, normalMap: false }),
  high: Object.freeze({ id: 'high', label: 'High (1024px)', size: 1024, worldSize: 1024, anisotropy: 4, normalMap: true }),
  ultra_textures: Object.freeze({ id: 'ultra_textures', label: 'Ultra (2048px)', size: 2048, worldSize: 1024, anisotropy: 8, normalMap: true }),
});

let _defaultResolution = 256;
let _maxAnisotropy = 4;
let _activeTier = 'balanced';
const MAX_CACHED_WEAPONS = 15; // Holds the full active 15-weapon roster warm in VRAM without thrashing

export function setTextureResolution(res) {
  const n = Math.max(128, Math.min(2048, Math.round(Number(res) || 256)));
  _defaultResolution = n;
  _activeTier = n >= 1536 ? 'ultra_textures' : n >= 768 ? 'high' : n >= 384 ? 'balanced' : 'iGPU_safe';
  return _defaultResolution;
}

export function setTextureTier(tierName) {
  const t = TEXTURE_TIERS[tierName] || TEXTURE_TIERS.iGPU_safe;
  _activeTier = t.id;
  _defaultResolution = t.size;
  return t;
}

export function getTextureTier() {
  return TEXTURE_TIERS[_activeTier] || TEXTURE_TIERS.balanced;
}

export function setMaxAnisotropy(val) {
  const n = Math.max(1, Math.min(16, Math.floor(Number(val) || 4)));
  _maxAnisotropy = n;
}

function _evictOldWeapons(protectedId) {
  if (_weaponMapKeys.size <= MAX_CACHED_WEAPONS && _weaponMatKeys.size <= MAX_CACHED_WEAPONS) return;
  for (const wid of [..._weaponMapKeys.keys()]) {
    if (_weaponMapKeys.size <= MAX_CACHED_WEAPONS) break;
    if (wid === protectedId) continue;
    const matKeys = _weaponMatKeys.get(wid);
    if (matKeys) {
      for (const mk of matKeys) {
        _clonedMatCache.get(mk)?.dispose?.();
        _clonedMatCache.delete(mk);
      }
      _weaponMatKeys.delete(wid);
    }
    const mapKeys = _weaponMapKeys.get(wid);
    if (mapKeys) {
      for (const ck of mapKeys) {
        const entry = _mapsCache.get(ck);
        entry?.map?.dispose?.();
        entry?.bumpMap?.dispose?.();
        entry?.roughnessMap?.dispose?.();
        entry?.aoMap?.dispose?.();
        entry?.normalMap?.dispose?.();
        _mapsCache.delete(ck);
      }
      _weaponMapKeys.delete(wid);
    }
  }
}

export function getWeaponPalette(rawId, category = 'ar') {
  const id = normalizeWeaponId(rawId);
  const entry = WEAPON_CATALOG[id];
  const cat = entry?.category || category || 'ar';
  if (entry?.palette) {
    return {
      metal: entry.palette.metal || '#333942',
      polymer: entry.palette.polymer || '#22262c',
      stock: entry.palette.stock || '#4a3d2e',
      accent: entry.palette.accent || '#6d7682',
      finish: entry.palette.finish || CATEGORY_PROFILES[cat]?.metalStyle || 'brushed_gunmetal',
    };
  }
  if (WEAPON_PALETTES[id]) return WEAPON_PALETTES[id];

  // Deterministic subtle shift per weapon ID so every weapon looks distinct without random noise
  const rng = makeRng(`pal:${id}:${cat}`);
  const catBase = {
    ar: ['#323841', '#26292e', '#4d463b', '#6d7682'],
    dmr: ['#353c45', '#272a30', '#5a4d3c', '#747e8b'],
    smg: ['#252a31', '#23262b', '#2c3036', '#5e6874'],
    hg: ['#2b3038', '#1e2125', '#2e3137', '#6a7480'],
    sg: ['#31373f', '#24262a', '#6c3b1d', '#68717c'],
    sr: ['#282d35', '#3e4a35', '#465439', '#707a86'],
    lmg: ['#323835', '#2e322e', '#3a3f38', '#6a726c'],
    ln: ['#394235', '#2a2d29', '#4a5240', '#7e8670'],
    melee: ['#6f7782', '#1d2024', '#38322b', '#b8c0ca'],
  }[cat] || ['#323841', '#26292e', '#4d463b', '#6d7682'];
  const tintDelta = Math.round((rng() - 0.5) * 20);
  const coolShift = Math.round((rng() - 0.5) * 10);
  const mRgb = hexToRgb(catBase[0]);
  const pRgb = hexToRgb(catBase[1]);
  const sRgb = hexToRgb(catBase[2]);
  return {
    metal: rgbCss(shiftRgb([mRgb[0] + tintDelta, mRgb[1] + tintDelta, mRgb[2] + tintDelta + coolShift], 0)),
    polymer: rgbCss(shiftRgb(pRgb, Math.round(tintDelta * 0.5))),
    stock: rgbCss(shiftRgb(sRgb, Math.round((rng() - 0.5) * 18))),
    accent: catBase[3],
    finish: CATEGORY_PROFILES[cat]?.metalStyle || 'brushed_gunmetal',
  };
}

export function resolveExternalTextureUrl(weaponOrId, kind = 'albedo') {
  const w = typeof weaponOrId === 'string'
    ? WEAPON_CATALOG[normalizeWeaponId(weaponOrId)] || { id: normalizeWeaponId(weaponOrId) }
    : weaponOrId;
  if (!w) return null;
  if (kind === 'bump') return typeof w.bumpMap === 'string' && w.bumpMap ? w.bumpMap : null;
  const explicit = w.texture || w.albedoMap || null;
  return typeof explicit === 'string' && explicit ? explicit : null;
}

function drawBrushedMetal(ctx, bCtx, N, baseRgb, rng, opts) {
  const strength = opts.machiningStrength ?? 0.65;
  const wear = opts.edgeWear ?? 0.4;
  const isChrome = !!opts.chrome;
  const isIndustrial = opts.metalStyle === 'heavy_industrial';
  const isMatte = opts.metalStyle === 'matte_anodized';

  // Smooth base fill + subtle anodized vertical tonal gradient
  ctx.fillStyle = rgbCss(baseRgb);
  ctx.fillRect(0, 0, N, N);
  bCtx.fillStyle = 'rgb(128,128,128)';
  bCtx.fillRect(0, 0, N, N);

  const grad = ctx.createLinearGradient(0, 0, 0, N);
  grad.addColorStop(0, isChrome ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.09)');
  grad.addColorStop(0.38, 'rgba(255,255,255,0)');
  grad.addColorStop(0.75, 'rgba(0,0,0,0.06)');
  grad.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, N, N);

  if (isMatte) {
    // Bead-blasted uniform matte anodizing (very fine horizontal micro-texture, no noisy blotches)
    const bands = Math.max(48, N >> 1);
    for (let y = 0; y < N; y += 2) {
      const tone = Math.sin(y * 0.42 + rng() * 0.25) * 4.5 + (rng() - 0.5) * 4.0;
      ctx.fillStyle = tone >= 0
        ? `rgba(255,255,255,${(Math.abs(tone) / 255).toFixed(4)})`
        : `rgba(0,0,0,${(Math.abs(tone) / 220).toFixed(4)})`;
      ctx.fillRect(0, y, N, 1.5);
      const bVal = clampByte(128 + tone * 1.4);
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.fillRect(0, y, N, 1.5);
    }
    // Faint longitudinal milling pass
    for (let i = 0; i < Math.round(bands * 0.35); i++) {
      const y = (i / (bands * 0.35)) * N;
      const x = rng() * N * 0.4;
      const w = N * (0.35 + rng() * 0.65);
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.035)';
      ctx.fillRect(x, y, w, 1);
    }
  } else {
    // Crisp horizontal machining grain across receiver metal
    const step = N >= 512 ? 1.5 : 1;
    const count = Math.round(N * (isChrome ? 0.9 : 1.05));
    for (let i = 0; i < count; i++) {
      const y = (i / count) * N;
      const wave = Math.sin(y * 0.14) * 0.5 + Math.cos(y * 0.37) * 0.5;
      const delta = (wave * 0.55 + (rng() - 0.5) * 0.9) * (isChrome ? 9 : 11 * strength);
      if (Math.abs(delta) < 0.8) continue;
      ctx.fillStyle = delta > 0
        ? `rgba(230,238,248,${Math.min(0.11, delta / 110).toFixed(4)})`
        : `rgba(8,10,14,${Math.min(0.13, -delta / 95).toFixed(4)})`;
      ctx.fillRect(0, y, N, step);
      const bVal = clampByte(128 + delta * 1.9);
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.fillRect(0, y, N, step);
    }

    // Subtle brushed pass streaks (long, horizontal, crisp — never random noise)
    const streakCount = Math.round(42 * strength + (isChrome ? 18 : 0));
    for (let i = 0; i < streakCount; i++) {
      const y = rng() * N;
      const x = rng() * N * 0.5 - N * 0.1;
      const w = N * (0.3 + rng() * 0.8);
      const bright = rng() < 0.55;
      ctx.fillStyle = bright ? 'rgba(238,244,255,0.05)' : 'rgba(0,0,0,0.06)';
      ctx.fillRect(x, y, w, 1);
    }
  }

  // Heavy industrial ribbed heat-shield detailing (LMG / Shotgun / Launcher)
  if (isIndustrial || opts.ribbedShield) {
    const ribs = isIndustrial ? 8 : 6;
    const ribStep = N / ribs;
    for (let i = 0; i < ribs; i++) {
      const y = Math.round(i * ribStep + ribStep * 0.28);
      const h = Math.max(2, Math.round(ribStep * 0.22));
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, y, N, h);
      ctx.fillStyle = 'rgba(220,230,242,0.12)';
      ctx.fillRect(0, y + h, N, Math.max(1, h * 0.35));
      bCtx.fillStyle = 'rgb(74,74,74)';
      bCtx.fillRect(0, y, N, h);
      bCtx.fillStyle = 'rgb(186,186,186)';
      bCtx.fillRect(0, y + h, N, Math.max(1, h * 0.35));
    }
    // Clean industrial rivet pairs along horizontal flange
    for (let i = 0; i < 4; i++) {
      const rx = Math.round(((i + 0.5) / 4) * N);
      for (const ry of [Math.round(N * 0.08), Math.round(N * 0.92)]) {
        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        ctx.beginPath(); ctx.arc(rx, ry, Math.max(2, N * 0.014), 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(215,224,236,0.28)';
        ctx.beginPath(); ctx.arc(rx - 0.5, ry - 0.5, Math.max(1.2, N * 0.008), 0, Math.PI * 2); ctx.fill();
        bCtx.fillStyle = 'rgb(198,198,198)';
        bCtx.beginPath(); bCtx.arc(rx, ry, Math.max(1.5, N * 0.011), 0, Math.PI * 2); bCtx.fill();
      }
    }
  } else {
    // Clean milled panel seam lines (gives rifles, SMGs, pistols, and snipers machined realism)
    const seams = [Math.round(N * 0.25), Math.round(N * 0.75)];
    for (const sy of seams) {
      ctx.fillStyle = 'rgba(0,0,0,0.24)';
      ctx.fillRect(0, sy, N, 1.5);
      ctx.fillStyle = 'rgba(230,238,248,0.14)';
      ctx.fillRect(0, sy + 1.5, N, 1);
      bCtx.fillStyle = 'rgb(84,84,84)';
      bCtx.fillRect(0, sy, N, 1.5);
      bCtx.fillStyle = 'rgb(174,174,174)';
      bCtx.fillRect(0, sy + 1.5, N, 1);
    }
  }

  // Controlled metallic edge wear along top/bottom bevels & seam edges
  const wearAlpha = Math.min(0.28, wear * (isChrome ? 0.24 : 0.48));
  const topWear = ctx.createLinearGradient(0, 0, 0, N * 0.14);
  topWear.addColorStop(0, `rgba(216,226,240,${wearAlpha.toFixed(3)})`);
  topWear.addColorStop(1, 'rgba(216,226,240,0)');
  ctx.fillStyle = topWear;
  ctx.fillRect(0, 0, N, N * 0.14);

  const botWear = ctx.createLinearGradient(0, N * 0.86, 0, N);
  botWear.addColorStop(0, 'rgba(216,226,240,0)');
  botWear.addColorStop(1, `rgba(204,216,232,${(wearAlpha * 0.7).toFixed(3)})`);
  ctx.fillStyle = botWear;
  ctx.fillRect(0, N * 0.86, N, N * 0.14);

  // Fine intentional edge-rub ticks right on bevel borders (no scattered noise)
  const ticks = Math.round(14 + wear * 24);
  for (let i = 0; i < ticks; i++) {
    const x = rng() * N;
    const w = 4 + rng() * (N * 0.08);
    const y = i % 2 === 0 ? rng() * (N * 0.04) : N - 2 - rng() * (N * 0.04);
    ctx.fillStyle = `rgba(226,234,244,${(0.14 + rng() * 0.22 * wear).toFixed(3)})`;
    ctx.fillRect(x, y, w, 1.2);
    bCtx.fillStyle = 'rgb(112,112,112)';
    bCtx.fillRect(x, y, w, 1.2);
  }
}

function drawStippledPolymer(ctx, bCtx, N, baseRgb, opts) {
  ctx.fillStyle = rgbCss(baseRgb);
  ctx.fillRect(0, 0, N, N);
  bCtx.fillStyle = 'rgb(118,118,118)';
  bCtx.fillRect(0, 0, N, N);

  const grad = ctx.createLinearGradient(0, 0, 0, N);
  grad.addColorStop(0, 'rgba(255,255,255,0.06)');
  grad.addColorStop(1, 'rgba(0,0,0,0.2)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, N, N);

  // Clean repeating diamond/stipple grip grid (crisp on SMGs, Pistols, polymer grips)
  const scale = opts.stippleScale || 1.0;
  const cell = Math.max(4, Math.round((N / 32) / Math.sqrt(scale)));
  const half = cell * 0.5;
  const bumpHigh = opts.isRubber ? 218 : 196;
  const bumpLow = opts.isRubber ? 70 : 88;
  const hiAlpha = opts.isRubber ? 0.12 : 0.095;
  const loAlpha = opts.isRubber ? 0.34 : 0.26;

  for (let row = 0, y = 0; y < N + cell; row++, y += cell) {
    const xOff = (row & 1) ? half : 0;
    for (let x = -half + xOff; x < N + cell; x += cell) {
      // Recessed diamond outline
      ctx.fillStyle = `rgba(0,0,0,${loAlpha})`;
      ctx.beginPath();
      ctx.moveTo(x + half, y + 1);
      ctx.lineTo(x + cell - 1, y + half);
      ctx.lineTo(x + half, y + cell - 1);
      ctx.lineTo(x + 1, y + half);
      ctx.closePath();
      ctx.fill();

      // Lit upper facet
      ctx.fillStyle = `rgba(255,255,255,${hiAlpha})`;
      ctx.beginPath();
      ctx.moveTo(x + half, y + 1.5);
      ctx.lineTo(x + cell * 0.78, y + half);
      ctx.lineTo(x + half, y + cell * 0.55);
      ctx.lineTo(x + cell * 0.22, y + half);
      ctx.closePath();
      ctx.fill();

      bCtx.fillStyle = `rgb(${bumpLow},${bumpLow},${bumpLow})`;
      bCtx.fillRect(x, y, cell, cell);
      bCtx.fillStyle = `rgb(${bumpHigh},${bumpHigh},${bumpHigh})`;
      bCtx.beginPath();
      bCtx.moveTo(x + half, y + 1);
      bCtx.lineTo(x + cell - 1.5, y + half);
      bCtx.lineTo(x + half, y + cell - 1.5);
      bCtx.lineTo(x + 1.5, y + half);
      bCtx.closePath();
      bCtx.fill();
    }
  }
}

function drawWoodGrain(ctx, bCtx, N, baseRgb, rng) {
  ctx.fillStyle = rgbCss(baseRgb);
  ctx.fillRect(0, 0, N, N);
  bCtx.fillStyle = 'rgb(128,128,128)';
  bCtx.fillRect(0, 0, N, N);

  const dark = shiftRgb(baseRgb, -38);
  const deep = shiftRgb(baseRgb, -56);
  const light = shiftRgb(baseRgb, 34);
  const phaseA = rng() * Math.PI * 2;
  const phaseB = rng() * Math.PI * 2;

  // Smooth horizontal cathedral wood grain fibers (clean organic bands, zero speckle)
  const fibers = Math.max(48, Math.round(N * 0.32));
  for (let i = 0; i < fibers; i++) {
    const yBase = (i / fibers) * N;
    const isDark = i % 3 !== 0;
    ctx.strokeStyle = isDark ? rgbCss(dark, 0.34) : rgbCss(light, 0.16);
    ctx.lineWidth = Math.max(1, (N / fibers) * (isDark ? 0.52 : 0.32));
    bCtx.strokeStyle = isDark ? 'rgb(104,104,104)' : 'rgb(148,148,148)';
    bCtx.lineWidth = ctx.lineWidth;

    ctx.beginPath();
    bCtx.beginPath();
    const amp = 2.5 + (i % 5) * 1.1;
    for (let x = 0; x <= N; x += 8) {
      const y = yBase
        + Math.sin(x / (N * 0.22) + phaseA + i * 0.12) * amp
        + Math.cos(x / (N * 0.09) + phaseB + i * 0.06) * (amp * 0.35);
      if (x === 0) {
        ctx.moveTo(x, y);
        bCtx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
        bCtx.lineTo(x, y);
      }
    }
    ctx.stroke();
    bCtx.stroke();
  }

  // Subtle varnished elliptical grain knot (single tasteful feature)
  const kx = N * (0.28 + rng() * 0.44);
  const ky = N * (0.32 + rng() * 0.36);
  for (let r = N * 0.11; r > 3; r -= Math.max(3, N * 0.02)) {
    ctx.strokeStyle = rgbCss(deep, 0.28);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(kx, ky, r * 2.1, r * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Warm satin finish sheen across stock
  const sheen = ctx.createLinearGradient(0, 0, 0, N);
  sheen.addColorStop(0, 'rgba(255,228,185,0.12)');
  sheen.addColorStop(0.5, 'rgba(255,228,185,0)');
  sheen.addColorStop(1, 'rgba(18,8,2,0.22)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, N, N);
}

function drawCompositeChassis(ctx, bCtx, N, baseRgb, rng, opts) {
  ctx.fillStyle = rgbCss(baseRgb);
  ctx.fillRect(0, 0, N, N);
  bCtx.fillStyle = 'rgb(128,128,128)';
  bCtx.fillRect(0, 0, N, N);

  // Subtle satin matte molded finish with fine directional sheen
  const grad = ctx.createLinearGradient(0, 0, 0, N);
  grad.addColorStop(0, 'rgba(255,255,255,0.08)');
  grad.addColorStop(0.45, 'rgba(255,255,255,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, N, N);

  // Crisp subtle molding ribs for sniper/rifle composite chassis
  const ribSpacing = Math.max(16, Math.round(N / 10));
  for (let y = ribSpacing; y < N; y += ribSpacing) {
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, y, N, 1.5);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(0, y + 1.5, N, 1);
    bCtx.fillStyle = 'rgb(112,112,112)';
    bCtx.fillRect(0, y, N, 1.5);
    bCtx.fillStyle = 'rgb(144,144,144)';
    bCtx.fillRect(0, y + 1.5, N, 1);
  }

  // Light crisp micro-weave texture (controlled, uniform, realistic polymer chassis)
  const cell = Math.max(3, Math.round(N / 64));
  for (let y = 0; y < N; y += cell * 2) {
    for (let x = 0; x < N; x += cell * 2) {
      ctx.fillStyle = 'rgba(255,255,255,0.024)';
      ctx.fillRect(x, y, cell, cell);
      ctx.fillRect(x + cell, y + cell, cell, cell);
      bCtx.fillStyle = 'rgb(134,134,134)';
      bCtx.fillRect(x, y, cell, cell);
    }
  }
  if (opts.edgeWear > 0.35) {
    for (let i = 0; i < 10; i++) {
      const x = rng() * N;
      const w = 6 + rng() * 18;
      ctx.fillStyle = 'rgba(220,224,228,0.08)';
      ctx.fillRect(x, i % 2 ? 1 : N - 2, w, 1.2);
    }
  }
}

export function generateProceduralWeaponMaterialMaps(matName = 'steel', options = {}) {
  const weaponId = normalizeWeaponId(options.weaponId || 'm4a1') || 'm4a1';
  const entry = WEAPON_CATALOG[weaponId];
  const category = options.category || entry?.category || 'ar';
  const size = Math.max(128, Math.min(2048, Math.round(options.size || _defaultResolution)));
  const cacheKey = `${weaponId}|${category}|${matName}|${size}`;

  if (_mapsCache.has(cacheKey)) {
    return _mapsCache.get(cacheKey);
  }

  const profile = MATERIAL_PROFILES[matName] || MATERIAL_PROFILES.steel;
  const catProf = CATEGORY_PROFILES[category] || CATEGORY_PROFILES.ar;
  const palette = getWeaponPalette(weaponId, category);
  const rng = makeRng(`tex:${cacheKey}`);

  // Resolve distinct per-weapon color override without bleeding across shared modelBase/builders
  let baseHex = profile.base;
  if (matName === 'steel' || matName === 'gunmetal' || matName === 'parker') {
    baseHex = palette.metal;
  } else if (matName === 'darkSteel') {
    const m = hexToRgb(palette.metal);
    baseHex = rgbCss(shiftRgb(m, -18));
  } else if (matName === 'polymer' || matName === 'mattePoly') {
    baseHex = palette.polymer;
  } else if (matName === 'wood' || matName === 'walnut' || matName === 'birch') {
    // Preserve warm wood tones on wood-stocked weapons
    baseHex = palette.stock && /#[6789ab]/i.test(palette.stock) ? palette.stock : profile.base;
  } else if (matName === 'od' || matName === 'tan' || matName === 'fde') {
    baseHex = profile.base;
  } else if (matName === 'chrome') {
    baseHex = palette.finish === 'chrome_brushed' ? palette.metal : profile.base;
  }

  const baseRgb = hexToRgb(baseHex);
  const colCanvas = document.createElement('canvas');
  const bmpCanvas = document.createElement('canvas');
  const rghCanvas = document.createElement('canvas');
  const aoCanvas = document.createElement('canvas');
  colCanvas.width = colCanvas.height = size;
  bmpCanvas.width = bmpCanvas.height = size;
  rghCanvas.width = rghCanvas.height = size;
  aoCanvas.width = aoCanvas.height = size;
  const ctx = colCanvas.getContext('2d');
  const bCtx = bmpCanvas.getContext('2d');
  const rCtx = rghCanvas.getContext('2d');
  const aCtx = aoCanvas.getContext('2d');

  if (profile.kind === 'polymer' || profile.kind === 'rubber') {
    drawStippledPolymer(ctx, bCtx, size, baseRgb, {
      stippleScale: catProf.stippleScale,
      isRubber: profile.kind === 'rubber',
    });
    // Polymer/rubber: deep matte reflectance with faint raised micro-grain glint
    rCtx.fillStyle = profile.kind === 'rubber' ? 'rgb(42,42,42)' : 'rgb(74,74,74)';
    rCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = 'rgba(130,130,130,0.16)';
    const stStep = Math.max(4, Math.round(6 / (catProf.stippleScale || 1)));
    for (let y = 0; y < size; y += stStep) {
      for (let x = (y % (stStep * 2) === 0 ? 0 : stStep >> 1); x < size; x += stStep) {
        rCtx.fillRect(x, y, 2, 2);
      }
    }
  } else if (profile.kind === 'wood' || profile.kind === 'bakelite') {
    drawWoodGrain(ctx, bCtx, size, baseRgb, rng);
    rCtx.fillStyle = profile.kind === 'bakelite' ? 'rgb(138,138,138)' : 'rgb(98,98,98)';
    rCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = 'rgba(180,180,180,0.14)';
    for (let y = 0; y < size; y += 5) rCtx.fillRect(0, y, size, 1.5);
  } else if (profile.kind === 'composite') {
    drawCompositeChassis(ctx, bCtx, size, baseRgb, rng, catProf);
    rCtx.fillStyle = 'rgb(88,88,88)';
    rCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = 'rgba(155,155,155,0.15)';
    for (let i = 0; i < 16; i++) rCtx.fillRect(0, (i * size) / 16, size, 1.5);
  } else if (profile.kind === 'paint' || profile.kind === 'trans') {
    ctx.fillStyle = rgbCss(baseRgb);
    ctx.fillRect(0, 0, size, size);
    const g = ctx.createLinearGradient(0, 0, 0, size);
    g.addColorStop(0, 'rgba(255,255,255,0.14)');
    g.addColorStop(1, 'rgba(0,0,0,0.18)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = 'rgb(128,128,128)';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = profile.kind === 'trans' ? 'rgb(185,185,185)' : 'rgb(130,130,130)';
    rCtx.fillRect(0, 0, size, size);
  } else {
    drawBrushedMetal(ctx, bCtx, size, baseRgb, rng, {
      metalStyle: palette.finish || catProf.metalStyle,
      machiningStrength: catProf.machiningStrength,
      edgeWear: catProf.edgeWear,
      ribbedShield: catProf.ribbedShield,
      chrome: profile.kind === 'chrome' || palette.finish === 'chrome_brushed',
    });
    // Subtle thermal heat-tint band along heavy barrels / muzzles (bronze -> blued steel)
    if (category === 'lmg' || category === 'ar' || category === 'smg') {
      const hg = ctx.createLinearGradient(0, 0, size, 0);
      const heatAlpha = category === 'lmg' ? 0.22 : 0.11;
      hg.addColorStop(0.0, 'rgba(0,0,0,0)');
      hg.addColorStop(0.68, 'rgba(0,0,0,0)');
      hg.addColorStop(0.84, `rgba(148,108,68,${heatAlpha})`);
      hg.addColorStop(0.95, `rgba(74,98,136,${heatAlpha * 1.1})`);
      hg.addColorStop(1.0, 'rgba(42,50,68,0.08)');
      ctx.fillStyle = hg;
      ctx.fillRect(0, 0, size, size);
    }
    // Linear specular/roughness response: high reflectance on brushed flats & worn edges
    const isChrome = profile.kind === 'chrome' || palette.finish === 'chrome_brushed';
    rCtx.fillStyle = isChrome ? 'rgb(225,225,225)' : 'rgb(156,156,156)';
    rCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = isChrome ? 'rgba(255,255,255,0.45)' : 'rgba(235,235,235,0.28)';
    rCtx.fillRect(0, 0, size, 4);
    rCtx.fillRect(0, size - 4, size, 4);
    rCtx.strokeStyle = 'rgba(245,245,245,0.24)';
    rCtx.lineWidth = 1;
    for (let i = 0; i < 14; i++) {
      const sy = Math.floor(rng() * size);
      rCtx.beginPath();
      rCtx.moveTo(0, sy);
      rCtx.lineTo(size, sy);
      rCtx.stroke();
    }
  }

  // Dedicated SCAR-H / scare-h ultra-detailed FDE anodized variation, polymer micro-grain, rail relief, stenciled markings & heat tint
  if (weaponId === 'scar_h' && (profile.kind === 'composite' || profile.kind === 'metal' || profile.kind === 'parker' || profile.kind === 'polymer' || profile.kind === 'rubber')) {
    const scRng = makeRng(`scarh-ultra:${matName}:${size}`);
    const lw = Math.max(1, size / 512);
    const isFde = matName === 'fde' || matName === 'tan';

    if (isFde || profile.kind === 'composite') {
      // Authentic FN SCAR-H multi-tone FDE anodized batch variation & micro-speckle
      const batch = ctx.createLinearGradient(0, 0, size, size);
      batch.addColorStop(0.0, 'rgba(182,150,98,0.12)');
      batch.addColorStop(0.45, 'rgba(128,104,68,0.10)');
      batch.addColorStop(0.75, 'rgba(202,174,124,0.12)');
      batch.addColorStop(1.0, 'rgba(104,84,56,0.14)');
      ctx.fillStyle = batch;
      ctx.fillRect(0, 0, size, size);

      const specks = Math.min(900, Math.round(size * 0.55));
      for (let i = 0; i < specks; i++) {
        const sx = scRng() * size;
        const sy = scRng() * size;
        const r = lw * (0.7 + scRng() * 1.1);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,238,204,0.08)' : 'rgba(42,32,20,0.09)';
        ctx.fillRect(sx, sy, r, r);
        bCtx.fillStyle = i % 2 === 0 ? 'rgb(142,142,142)' : 'rgb(114,114,114)';
        bCtx.fillRect(sx, sy, r, r);
      }

      // Dust-cover / receiver parting seams & faint Picatinny slot bands
      ctx.fillStyle = 'rgba(26,20,14,0.34)';
      bCtx.fillStyle = 'rgb(64,64,64)';
      ctx.fillRect(0, Math.round(size * 0.24), size, Math.max(1, lw * 1.6));
      bCtx.fillRect(0, Math.round(size * 0.24), size, Math.max(1, lw * 1.6));
      ctx.fillRect(0, Math.round(size * 0.78), size, Math.max(1, lw * 1.4));
      bCtx.fillRect(0, Math.round(size * 0.78), size, Math.max(1, lw * 1.4));

      // Stenciled tactical markings & serial (crisp at 512–2048px, safely minimal at 256px)
      if (size >= 512) {
        const fPx = Math.max(10, Math.round(size * 0.032));
        ctx.save();
        ctx.font = `700 ${fPx}px monospace`;
        ctx.fillStyle = 'rgba(24,20,16,0.52)';
        ctx.fillText('MK17 MOD 0  7.62×51', Math.round(size * 0.08), Math.round(size * 0.18));
        ctx.font = `600 ${Math.max(8, Math.round(fPx * 0.72))}px monospace`;
        ctx.fillStyle = 'rgba(24,20,16,0.42)';
        ctx.fillText('SN-SCARH-048192', Math.round(size * 0.08), Math.round(size * 0.22));
        ctx.fillText('S   1   F', Math.round(size * 0.68), Math.round(size * 0.73));
        ctx.restore();
      }
    }

    if (profile.kind === 'polymer' || profile.kind === 'rubber') {
      // Injection-molded micro-checkering & subtle corner burnish roughness
      const step = Math.max(5, Math.round(size / 42));
      bCtx.strokeStyle = 'rgba(78,78,78,0.48)';
      bCtx.lineWidth = Math.max(1, lw * 0.7);
      for (let d = -size; d < size * 2; d += step) {
        bCtx.beginPath(); bCtx.moveTo(d, 0); bCtx.lineTo(d + size, size); bCtx.stroke();
        bCtx.beginPath(); bCtx.moveTo(d, size); bCtx.lineTo(d + size, 0); bCtx.stroke();
      }
      rCtx.fillStyle = 'rgba(195,195,195,0.22)';
      rCtx.fillRect(0, 0, size, Math.max(3, Math.round(size * 0.05)));
      rCtx.fillRect(0, size - Math.max(3, Math.round(size * 0.05)), size, Math.max(3, Math.round(size * 0.05)));
    }

    // Crisp bare-aluminum / steel edge scuffs along receiver corners, rails & magwell lips
    const scratchCount = size >= 1024 ? 30 : 18;
    ctx.strokeStyle = profile.kind === 'composite' || isFde
      ? 'rgba(218,224,232,0.34)'
      : profile.kind === 'polymer' || profile.kind === 'rubber'
        ? 'rgba(154,160,168,0.22)'
        : 'rgba(234,240,248,0.38)';
    ctx.lineWidth = lw * 1.1;
    bCtx.strokeStyle = 'rgb(84,84,84)';
    bCtx.lineWidth = lw * 1.1;
    rCtx.strokeStyle = 'rgba(248,248,248,0.44)';
    rCtx.lineWidth = lw * 1.2;
    for (let i = 0; i < scratchCount; i++) {
      const yBase = i % 2 === 0 ? scRng() * size * 0.14 : size - scRng() * size * 0.14;
      const x0 = scRng() * size * 0.84;
      const len = (8 + scRng() * (size * 0.13));
      const dy = (scRng() - 0.5) * 4 * lw;
      ctx.beginPath(); ctx.moveTo(x0, yBase); ctx.lineTo(x0 + len, yBase + dy); ctx.stroke();
      bCtx.beginPath(); bCtx.moveTo(x0, yBase); bCtx.lineTo(x0 + len, yBase + dy); bCtx.stroke();
      rCtx.beginPath(); rCtx.moveTo(x0, yBase); rCtx.lineTo(x0 + len, yBase + dy); rCtx.stroke();
    }

    // High-contact rail slot bars, ejection-deflector brass/carbon rub & thermal barrel heat tint
    if (profile.kind === 'metal' || profile.kind === 'parker') {
      const slots = Math.max(8, Math.round(size / 48));
      for (let i = 0; i < slots; i++) {
        const sx = Math.round((i / slots) * size);
        const sw = Math.max(2, Math.round(size / (slots * 2.6)));
        ctx.fillStyle = 'rgba(16,18,22,0.20)';
        ctx.fillRect(sx, 0, sw, Math.round(size * 0.08));
        bCtx.fillStyle = 'rgb(76,76,76)';
        bCtx.fillRect(sx, 0, sw, Math.round(size * 0.08));
      }
      const heat = ctx.createLinearGradient(0, 0, size, 0);
      heat.addColorStop(0.0, 'rgba(0,0,0,0)');
      heat.addColorStop(0.56, 'rgba(0,0,0,0)');
      heat.addColorStop(0.75, 'rgba(168,118,64,0.22)');
      heat.addColorStop(0.89, 'rgba(72,102,150,0.24)');
      heat.addColorStop(1.0, 'rgba(34,40,54,0.18)');
      ctx.fillStyle = heat;
      ctx.fillRect(0, 0, size, size);
    }
  }

  // Dedicated TAR-21 / tar realistic bullpup polymer grain, mold seams, stenciled markings, receiver chipping & heat tint
  if ((weaponId === 'tar21' || weaponId === 'tar' || weaponId === 'tar-21' || weaponId === 'tavor')
      && (profile.kind === 'composite' || profile.kind === 'metal' || profile.kind === 'parker' || profile.kind === 'polymer' || profile.kind === 'rubber')) {
    const trRng = makeRng(`tar21-wear:${matName}:${size}`);
    const isPoly = profile.kind === 'polymer' || profile.kind === 'composite' || profile.kind === 'rubber';
    // 1. OD / FDE / tactical charcoal tonal gradient + injection-mold parting seam
    if (isPoly) {
      const batch = ctx.createLinearGradient(0, 0, size, size);
      batch.addColorStop(0.0, 'rgba(92,98,74,0.12)');   // subtle Olive Drab warmth
      batch.addColorStop(0.5, 'rgba(64,62,56,0.06)');   // FDE / slate mid-tone
      batch.addColorStop(1.0, 'rgba(28,32,36,0.16)');   // tactical charcoal shade
      ctx.fillStyle = batch;
      ctx.fillRect(0, 0, size, size);
      // Mold parting seam across polymer shell
      const seamY = Math.round(size * 0.51);
      ctx.fillStyle = 'rgba(18,20,22,0.28)';
      ctx.fillRect(0, seamY, size, Math.max(1, Math.round(size * 0.005)));
      bCtx.fillStyle = 'rgb(70,70,70)';
      bCtx.fillRect(0, seamY, size, Math.max(1, Math.round(size * 0.005)));
      // Micro-stippled grip/polymer grain & subtle burnished edge roughness variation
      const grains = Math.min(2600, Math.round(size * 1.4));
      for (let i = 0; i < grains; i++) {
        const gx = trRng() * size;
        const gy = trRng() * size;
        const gr = trRng() > 0.72 ? 2 : 1;
        const bright = trRng() > 0.5;
        ctx.fillStyle = bright ? 'rgba(185,180,162,0.07)' : 'rgba(18,20,22,0.11)';
        ctx.fillRect(gx, gy, gr, gr);
        bCtx.fillStyle = bright ? 'rgba(210,210,210,0.14)' : 'rgba(68,68,68,0.16)';
        bCtx.fillRect(gx, gy, gr, gr);
        rCtx.fillStyle = bright ? 'rgba(165,165,165,0.14)' : 'rgba(232,232,232,0.12)';
        rCtx.fillRect(gx, gy, gr, gr);
      }
      // Subtle burnished edge sheen along top/bottom rail flanks
      const burn = ctx.createLinearGradient(0, 0, 0, size);
      burn.addColorStop(0.0, 'rgba(176,172,154,0.14)');
      burn.addColorStop(0.12, 'rgba(0,0,0,0)');
      burn.addColorStop(0.88, 'rgba(0,0,0,0)');
      burn.addColorStop(1.0, 'rgba(176,172,154,0.12)');
      ctx.fillStyle = burn;
      ctx.fillRect(0, 0, size, size);
      // Stenciled bullpup receiver & selector markings at >= 512px
      if (size >= 512) {
        ctx.save();
        ctx.fillStyle = 'rgba(214,218,208,0.44)';
        ctx.font = `bold ${Math.round(size * 0.036)}px monospace`;
        ctx.fillText('IWI TAR-21  5.56×45', Math.round(size * 0.07), Math.round(size * 0.19));
        ctx.font = `${Math.round(size * 0.026)}px monospace`;
        ctx.fillStyle = 'rgba(196,200,192,0.34)';
        ctx.fillText('SN-TAR21-084217', Math.round(size * 0.07), Math.round(size * 0.23));
        ctx.fillStyle = 'rgba(218,74,56,0.46)';
        ctx.fillText('S   1   F', Math.round(size * 0.68), Math.round(size * 0.78));
        ctx.restore();
      }
    }
    // 2. Micro-scratches & metallic edge chipping across polymer and metal/parker parts
    ctx.strokeStyle = isPoly ? 'rgba(194,198,186,0.22)' : 'rgba(226,236,246,0.38)';
    ctx.lineWidth = isPoly ? 1.0 : 1.1;
    bCtx.strokeStyle = 'rgb(88,88,88)';
    bCtx.lineWidth = 1.05;
    rCtx.strokeStyle = isPoly ? 'rgba(205,205,205,0.30)' : 'rgba(248,248,248,0.46)';
    rCtx.lineWidth = 1.15;
    const scratchCount = size >= 1024 ? 28 : 18;
    for (let i = 0; i < scratchCount; i++) {
      const yBase = i % 2 === 0 ? trRng() * size * 0.16 : size - trRng() * size * 0.16;
      const x0 = trRng() * size * 0.84;
      const len = 7 + trRng() * (size * 0.13);
      const dy = (trRng() - 0.5) * 4.2;
      ctx.beginPath(); ctx.moveTo(x0, yBase); ctx.lineTo(x0 + len, yBase + dy); ctx.stroke();
      bCtx.beginPath(); bCtx.moveTo(x0, yBase); bCtx.lineTo(x0 + len, yBase + dy); bCtx.stroke();
      rCtx.beginPath(); rCtx.moveTo(x0, yBase); rCtx.lineTo(x0 + len, yBase + dy); rCtx.stroke();
    }
    // 3. Phosphated/gunmetal rail slot relief, metallic edge chips, ejection carbon & heat tint
    if (profile.kind === 'metal' || profile.kind === 'parker') {
      const slots = 12;
      for (let s = 0; s < slots; s++) {
        const sx = Math.round((s + 0.25) * (size / slots));
        const sw = Math.max(2, Math.round(size / (slots * 2.6)));
        ctx.fillStyle = 'rgba(18,22,28,0.28)';
        ctx.fillRect(sx, 0, sw, Math.round(size * 0.08));
        bCtx.fillStyle = 'rgb(74,74,74)';
        bCtx.fillRect(sx, 0, sw, Math.round(size * 0.08));
      }
      // Subtle bare-steel edge chips along upper rail corner
      for (let c = 0; c < 14; c++) {
        const cx = trRng() * size;
        const cw = 2 + trRng() * (size * 0.018);
        ctx.fillStyle = 'rgba(218,224,232,0.34)';
        ctx.fillRect(cx, trRng() * size * 0.04, cw, Math.max(1, Math.round(size * 0.006)));
        rCtx.fillStyle = 'rgba(92,92,92,0.45)';
        rCtx.fillRect(cx, trRng() * size * 0.04, cw, Math.max(1, Math.round(size * 0.006)));
      }
      const heat = ctx.createLinearGradient(0, 0, size, 0);
      heat.addColorStop(0.0, 'rgba(0,0,0,0)');
      heat.addColorStop(0.52, 'rgba(0,0,0,0)');
      heat.addColorStop(0.72, 'rgba(172,120,66,0.22)');
      heat.addColorStop(0.87, 'rgba(72,102,152,0.25)');
      heat.addColorStop(1.0, 'rgba(32,38,52,0.22)');
      ctx.fillStyle = heat;
      ctx.fillRect(0, 0, size, size);
    }
  }

  // Dedicated USP-S (usp45) slide bevel wear, polymer holstering scuffs & suppressor carbon ring
  if (weaponId === 'usp45' && (profile.kind === 'metal' || profile.kind === 'parker' || profile.kind === 'polymer')) {
    const uspRng = makeRng(`usp45-wear:${matName}:${size}`);
    ctx.strokeStyle = profile.kind === 'polymer' ? 'rgba(160,170,184,0.20)' : 'rgba(224,234,246,0.34)';
    ctx.lineWidth = 1.05;
    bCtx.strokeStyle = 'rgb(90,90,90)';
    bCtx.lineWidth = 1.05;
    rCtx.strokeStyle = 'rgba(242,242,242,0.40)';
    rCtx.lineWidth = 1.1;
    for (let i = 0; i < 16; i++) {
      const yBase = i % 2 === 0 ? uspRng() * size * 0.14 : size - uspRng() * size * 0.14;
      const x0 = uspRng() * size * 0.82;
      const len = 8 + uspRng() * (size * 0.14);
      const dy = (uspRng() - 0.5) * 3.2;
      ctx.beginPath(); ctx.moveTo(x0, yBase); ctx.lineTo(x0 + len, yBase + dy); ctx.stroke();
      bCtx.beginPath(); bCtx.moveTo(x0, yBase); bCtx.lineTo(x0 + len, yBase + dy); bCtx.stroke();
      rCtx.beginPath(); rCtx.moveTo(x0, yBase); rCtx.lineTo(x0 + len, yBase + dy); rCtx.stroke();
    }
    if (profile.kind === 'metal' || profile.kind === 'parker') {
      const carb = ctx.createLinearGradient(0, 0, size, 0);
      carb.addColorStop(0.0, 'rgba(0,0,0,0)');
      carb.addColorStop(0.68, 'rgba(0,0,0,0)');
      carb.addColorStop(0.84, 'rgba(92,86,78,0.18)');
      carb.addColorStop(1.0, 'rgba(18,22,28,0.26)');
      ctx.fillStyle = carb;
      ctx.fillRect(0, 0, size, size);
    }
  }

  // Dedicated Desert Eagle (desert_eagle) brushed stainless hairline grain & chamfered bevel wear
  if (weaponId === 'desert_eagle' && (profile.kind === 'chrome' || profile.kind === 'metal' || profile.kind === 'rubber')) {
    const deRng = makeRng(`deagle-wear:${matName}:${size}`);
    ctx.strokeStyle = profile.kind === 'rubber' ? 'rgba(110,118,128,0.18)' : 'rgba(255,255,255,0.28)';
    ctx.lineWidth = profile.kind === 'rubber' ? 1.0 : 0.9;
    bCtx.strokeStyle = 'rgb(98,98,98)';
    bCtx.lineWidth = 0.9;
    rCtx.strokeStyle = 'rgba(250,250,250,0.44)';
    rCtx.lineWidth = 1.0;
    const count = profile.kind === 'rubber' ? 10 : 22;
    for (let i = 0; i < count; i++) {
      const yBase = i % 3 === 0 ? deRng() * size * 0.16 : i % 3 === 1 ? size - deRng() * size * 0.16 : deRng() * size;
      const x0 = deRng() * size * 0.78;
      const len = 10 + deRng() * (size * 0.22);
      const dy = (deRng() - 0.5) * 2.0;
      ctx.beginPath(); ctx.moveTo(x0, yBase); ctx.lineTo(x0 + len, yBase + dy); ctx.stroke();
      bCtx.beginPath(); bCtx.moveTo(x0, yBase); bCtx.lineTo(x0 + len, yBase + dy); bCtx.stroke();
      rCtx.beginPath(); rCtx.moveTo(x0, yBase); rCtx.lineTo(x0 + len, yBase + dy); rCtx.stroke();
    }
  }

  // Dedicated MP5 anodized receiver edge wear, cocking-tube rub & foregrip scuff highlights
  if (weaponId === 'mp5' && (profile.kind === 'metal' || profile.kind === 'parker' || profile.kind === 'polymer')) {
    const mpRng = makeRng(`mp5-wear:${matName}:${size}`);
    ctx.strokeStyle = profile.kind === 'polymer' ? 'rgba(162,172,184,0.22)' : 'rgba(222,232,244,0.30)';
    ctx.lineWidth = 1.0;
    bCtx.strokeStyle = 'rgb(90,90,90)';
    bCtx.lineWidth = 1.0;
    rCtx.strokeStyle = 'rgba(240,240,240,0.36)';
    rCtx.lineWidth = 1.1;
    for (let i = 0; i < 16; i++) {
      const yBase = i % 2 === 0 ? mpRng() * size * 0.15 : size - mpRng() * size * 0.15;
      const x0 = mpRng() * size * 0.82;
      const len = 7 + mpRng() * (size * 0.14);
      const dy = (mpRng() - 0.5) * 3.0;
      ctx.beginPath(); ctx.moveTo(x0, yBase); ctx.lineTo(x0 + len, yBase + dy); ctx.stroke();
      bCtx.beginPath(); bCtx.moveTo(x0, yBase); bCtx.lineTo(x0 + len, yBase + dy); bCtx.stroke();
      rCtx.beginPath(); rCtx.moveTo(x0, yBase); rCtx.lineTo(x0 + len, yBase + dy); rCtx.stroke();
    }
  }

  // Dedicated AK-47 stamped steel wear, selector arc, laminated wood patina, bakelite swirl & carbon micro-grain
  if (weaponId === 'ak47') {
    const akRng = makeRng(`ak47-ultra:${matName}:${size}`);
    const lw = Math.max(1, size / 512);
    if (profile.kind === 'metal' || profile.kind === 'parker') {
      // Edge-worn bare steel highlights along stamped receiver lip & dust cover ribs
      ctx.strokeStyle = 'rgba(224,234,246,0.38)';
      ctx.lineWidth = lw * 1.15;
      bCtx.strokeStyle = 'rgb(84,84,84)';
      bCtx.lineWidth = lw * 1.1;
      rCtx.strokeStyle = 'rgba(248,248,248,0.46)';
      rCtx.lineWidth = lw * 1.2;
      const scratches = size >= 1024 ? 32 : 20;
      for (let i = 0; i < scratches; i++) {
        const yBase = i % 3 === 0 ? akRng() * size * 0.14 : i % 3 === 1 ? size - akRng() * size * 0.14 : akRng() * size;
        const x0 = akRng() * size * 0.80;
        const len = (10 + akRng() * size * 0.15);
        const dy = (akRng() - 0.5) * 4.5 * lw;
        ctx.beginPath(); ctx.moveTo(x0, yBase); ctx.lineTo(x0 + len, yBase + dy); ctx.stroke();
        bCtx.beginPath(); bCtx.moveTo(x0, yBase); bCtx.lineTo(x0 + len, yBase + dy); bCtx.stroke();
        rCtx.beginPath(); rCtx.moveTo(x0, yBase); rCtx.lineTo(x0 + len, yBase + dy); rCtx.stroke();
      }
      // Iconic AK safety selector curved wear arc scored into right receiver wall
      ctx.strokeStyle = 'rgba(232,238,246,0.32)';
      ctx.lineWidth = lw * 1.8;
      ctx.beginPath(); ctx.arc(size * 0.72, size * 0.56, size * 0.24, Math.PI * 0.92, Math.PI * 1.26); ctx.stroke();
      bCtx.strokeStyle = 'rgb(70,70,70)';
      bCtx.lineWidth = lw * 1.8;
      bCtx.beginPath(); bCtx.arc(size * 0.72, size * 0.56, size * 0.24, Math.PI * 0.92, Math.PI * 1.26); bCtx.stroke();
      // Subtle thermal oil-blue oxidation near gas block & muzzle
      const heat = ctx.createLinearGradient(0, 0, size, 0);
      heat.addColorStop(0.0, 'rgba(0,0,0,0)');
      heat.addColorStop(0.60, 'rgba(0,0,0,0)');
      heat.addColorStop(0.78, 'rgba(156,110,64,0.22)');
      heat.addColorStop(0.92, 'rgba(62,92,138,0.24)');
      heat.addColorStop(1.0, 'rgba(30,36,48,0.20)');
      ctx.fillStyle = heat;
      ctx.fillRect(0, 0, size, size);
    } else if (profile.kind === 'wood') {
      // Laminated Russian birch/walnut ply bands + warm shellac sheen streaks
      const plies = Math.max(8, Math.round(size / 42));
      for (let i = 0; i < plies; i++) {
        const y = (i / plies) * size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(62,24,6,0.18)' : 'rgba(210,132,68,0.12)';
        ctx.fillRect(0, y, size, Math.max(1.5, (size / plies) * 0.34));
        bCtx.fillStyle = i % 2 === 0 ? 'rgb(106,106,106)' : 'rgb(148,148,148)';
        bCtx.fillRect(0, y, size, Math.max(1.5, (size / plies) * 0.28));
      }
      // Subtle hand-rubbed satin wear along comb & palm-swell borders
      const oil = ctx.createLinearGradient(0, 0, 0, size);
      oil.addColorStop(0, 'rgba(255,212,158,0.16)');
      oil.addColorStop(0.5, 'rgba(255,212,158,0)');
      oil.addColorStop(1, 'rgba(32,12,4,0.26)');
      ctx.fillStyle = oil;
      ctx.fillRect(0, 0, size, size);
    } else if (profile.kind === 'bakelite') {
      // Authentic mottled phenolic fiberglass swirl fibers on AK bakelite grip
      for (let i = 0; i < 36; i++) {
        const sx = akRng() * size;
        const sy = akRng() * size;
        const sr = size * (0.04 + akRng() * 0.12);
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(216,108,42,0.20)' : 'rgba(72,22,8,0.24)';
        ctx.lineWidth = lw * (1.2 + akRng() * 2.2);
        ctx.beginPath();
        ctx.ellipse(sx, sy, sr * 1.9, sr * 0.48, (akRng() - 0.5) * 0.9, 0, Math.PI * 1.5);
        ctx.stroke();
      }
      // Crisp micro-checkering for grip control
      const step = Math.max(5, Math.round(size / 40));
      bCtx.strokeStyle = 'rgba(84,84,84,0.55)';
      bCtx.lineWidth = Math.max(1, lw * 0.7);
      for (let d = -size; d < size * 2; d += step) {
        bCtx.beginPath(); bCtx.moveTo(d, 0); bCtx.lineTo(d + size, size); bCtx.stroke();
        bCtx.beginPath(); bCtx.moveTo(d, size); bCtx.lineTo(d + size, 0); bCtx.stroke();
      }
    }
  }

  // Cavity AO map: gentle edge/seam darkening with bright interior so flat faces stay crisp
  aCtx.fillStyle = 'rgb(250,250,250)';
  aCtx.fillRect(0, 0, size, size);
  const aoTop = aCtx.createLinearGradient(0, 0, 0, Math.round(size * 0.14));
  aoTop.addColorStop(0, 'rgba(135,135,135,0.52)');
  aoTop.addColorStop(1, 'rgba(250,250,250,0)');
  aCtx.fillStyle = aoTop;
  aCtx.fillRect(0, 0, size, Math.round(size * 0.14));
  const aoBot = aCtx.createLinearGradient(0, Math.round(size * 0.86), 0, size);
  aoBot.addColorStop(0, 'rgba(250,250,250,0)');
  aoBot.addColorStop(1, 'rgba(120,120,120,0.58)');
  aCtx.fillStyle = aoBot;
  aCtx.fillRect(0, Math.round(size * 0.86), size, Math.round(size * 0.14));

  // Derive linear tangent-space normalMap via Sobel filter when at High/Ultra (>=1024px) tier
  let normalMap = null;
  if (size >= 1024 && typeof bCtx?.getImageData === 'function') {
    const nSize = Math.min(512, size >> 1);
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = sampleCanvas.height = nSize;
    const sCtx = sampleCanvas.getContext('2d');
    sCtx.drawImage(bmpCanvas, 0, 0, nSize, nSize);
    const src = sCtx.getImageData(0, 0, nSize, nSize).data;
    const nCanvas = document.createElement('canvas');
    nCanvas.width = nCanvas.height = nSize;
    const nCtx = nCanvas.getContext('2d');
    const outImg = nCtx.createImageData(nSize, nSize);
    const out = outImg.data;
    const strength = profile.kind === 'wood' ? 1.8 : profile.kind === 'polymer' || profile.kind === 'bakelite' ? 2.4 : 2.1;
    const lum = (x, y) => {
      const cx = (x + nSize) % nSize;
      const cy = (y + nSize) % nSize;
      return src[(cy * nSize + cx) * 4] / 255;
    };
    for (let y = 0; y < nSize; y++) {
      for (let x = 0; x < nSize; x++) {
        const dx = (lum(x + 1, y) - lum(x - 1, y)) * strength;
        const dy = (lum(x, y + 1) - lum(x, y - 1)) * strength;
        const inv = 1 / Math.hypot(dx, dy, 1);
        const i = (y * nSize + x) * 4;
        out[i] = clampByte((-dx * inv * 0.5 + 0.5) * 255);
        out[i + 1] = clampByte((-dy * inv * 0.5 + 0.5) * 255);
        out[i + 2] = clampByte((inv * 0.5 + 0.5) * 255);
        out[i + 3] = 255;
      }
    }
    nCtx.putImageData(outImg, 0, 0);
    normalMap = new T.CanvasTexture(nCanvas);
    normalMap.wrapS = normalMap.wrapT = T.RepeatWrapping;
    normalMap.flipY = true;
    normalMap.colorSpace = T.NoColorSpace;
    normalMap.anisotropy = Math.min(_maxAnisotropy, 2);
    normalMap.needsUpdate = true;
  }

  const map = new T.CanvasTexture(colCanvas);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.flipY = true;
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = Math.min(_maxAnisotropy, size >= 1024 ? 8 : (catProf.anisotropy || 4));
  map.needsUpdate = true;

  const bumpMap = new T.CanvasTexture(bmpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = T.RepeatWrapping;
  bumpMap.flipY = true;
  bumpMap.colorSpace = T.NoColorSpace;
  bumpMap.anisotropy = Math.min(_maxAnisotropy, 2);
  bumpMap.needsUpdate = true;

  const roughnessMap = new T.CanvasTexture(rghCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = T.RepeatWrapping;
  roughnessMap.flipY = true;
  roughnessMap.colorSpace = T.NoColorSpace;
  roughnessMap.anisotropy = Math.min(_maxAnisotropy, 2);
  roughnessMap.needsUpdate = true;

  const aoMap = new T.CanvasTexture(aoCanvas);
  aoMap.wrapS = aoMap.wrapT = T.RepeatWrapping;
  aoMap.flipY = true;
  aoMap.colorSpace = T.NoColorSpace;
  aoMap.anisotropy = 1;
  if ('channel' in aoMap) aoMap.channel = 0;
  aoMap.needsUpdate = true;

  const result = {
    map,
    bumpMap,
    roughnessMap,
    aoMap,
    normalMap,
    bumpScale: profile.bump ?? catProf.bumpScale ?? 0.018,
    size,
    specular: profile.spec,
    shininess: profile.sh,
  };
  _mapsCache.set(cacheKey, result);
  if (!_weaponMapKeys.has(weaponId)) _weaponMapKeys.set(weaponId, new Set());
  else {
    // Touch insertion order for LRU eviction
    const s = _weaponMapKeys.get(weaponId);
    _weaponMapKeys.delete(weaponId);
    _weaponMapKeys.set(weaponId, s);
  }
  _weaponMapKeys.get(weaponId).add(cacheKey);
  _evictOldWeapons(weaponId);
  return result;
}

export function generateProceduralWeaponTexture(weaponId, category = 'ar', matName = 'steel', size = _defaultResolution) {
  return generateProceduralWeaponMaterialMaps(matName, { weaponId, category, size }).map;
}

export function generateScratchMaps(weaponId, category = 'ar', size = 256) {
  return generateProceduralWeaponMaterialMaps('steel', { weaponId, category, size }).bumpMap;
}

export function applyScratchWear(material, weaponId, category = 'ar') {
  if (!material || material.userData?.isReticle) return material;
  const prof = SCRATCH_CATEGORY_PROFILES[category] || SCRATCH_CATEGORY_PROFILES.ar;
  if (typeof material.bumpScale === 'number') {
    material.bumpScale = Math.max(material.bumpScale, 0.012 + prof.intensity * 0.022);
  }
  return material;
}

export function loadWeaponTexture(url, isColor = true) {
  if (!url || typeof url !== 'string' || _missingExternal.has(url)) {
    return Promise.resolve(null);
  }
  if (_externalTexCache.has(url)) {
    return Promise.resolve(_externalTexCache.get(url));
  }
  if (_externalInflight.has(url)) {
    return _externalInflight.get(url);
  }
  const p = new Promise((resolve) => {
    _loader.load(
      url,
      (tex) => {
        tex.wrapS = tex.wrapT = T.RepeatWrapping;
        tex.anisotropy = Math.min(_maxAnisotropy, isColor ? 4 : 2);
        tex.colorSpace = isColor ? T.SRGBColorSpace : T.NoColorSpace;
        tex.needsUpdate = true;
        _externalTexCache.set(url, tex);
        _externalInflight.delete(url);
        resolve(tex);
      },
      undefined,
      () => {
        _missingExternal.add(url);
        _externalInflight.delete(url);
        resolve(null);
      }
    );
  });
  _externalInflight.set(url, p);
  return p;
}

function getIsolatedClonedMaterial(srcMat, weaponId, category, matName, externalAlbedo = null, externalBump = null) {
  const extKey = externalAlbedo ? `${externalAlbedo}|${externalBump || ''}` : 'proc';
  const matKey = `${weaponId}|${category}|${matName}|${extKey}|${_defaultResolution}`;
  if (_clonedMatCache.has(matKey)) {
    return _clonedMatCache.get(matKey);
  }

  const clone = srcMat.clone();
  const proc = generateProceduralWeaponMaterialMaps(matName, { weaponId, category, size: _defaultResolution });
  clone.color.setHex(0xffffff);
  clone.map = externalAlbedo || proc.map;
  clone.bumpMap = externalBump || proc.bumpMap;
  clone.bumpScale = externalBump ? 0.024 : proc.bumpScale;
  if ('normalMap' in clone && proc.normalMap && !externalBump) {
    clone.normalMap = proc.normalMap;
    clone.normalScale?.set?.(0.65, 0.65);
  }
  if ('specularMap' in clone && proc.roughnessMap) clone.specularMap = proc.roughnessMap;
  if ('roughnessMap' in clone && proc.roughnessMap) clone.roughnessMap = proc.roughnessMap;
  if ('aoMap' in clone && proc.aoMap) {
    clone.aoMap = proc.aoMap;
    clone.aoMapIntensity = 0.55;
  }
  if (clone.specular && proc.specular) clone.specular.set(proc.specular);
  if (typeof proc.shininess === 'number') clone.shininess = proc.shininess;
  clone.name = `${weaponId}_${matName}`;
  clone.userData = {
    ...(srcMat.userData || {}),
    matName,
    weaponId,
    isBaseMat: false,
    isIsolatedClone: true,
  };
  clone.needsUpdate = true;

  _clonedMatCache.set(matKey, clone);
  if (!_weaponMatKeys.has(weaponId)) _weaponMatKeys.set(weaponId, new Set());
  _weaponMatKeys.get(weaponId).add(matKey);
  return clone;
}

export function applyWeaponTexture(root, texUrl = null, options = {}) {
  if (!root || typeof root.traverse !== 'function') return root;
  const weaponId = normalizeWeaponId(options.weaponId || root.userData?.weaponId || 'm4a1') || 'm4a1';
  const entry = WEAPON_CATALOG[weaponId];
  const category = options.category || entry?.category || 'ar';
  const bumpUrl = options.bumpUrl || options.bumpMap || resolveExternalTextureUrl(entry, 'bump');
  const resolvedTexUrl = texUrl || resolveExternalTextureUrl(entry, 'albedo');

  // Always apply isolated, category-aware procedural materials immediately (zero pop-in, zero bleeding)
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    if (obj.userData?.isReticle || obj.material?.userData?.isReticle) return;
    const matName = obj.userData?.matName || obj.material?.userData?.matName || obj.material?.name || 'steel';
    if (SKIP_MAT_NAMES.has(matName)) return;
    if (!obj.userData._baseMat) obj.userData._baseMat = obj.material;
    const srcMat = obj.userData._baseMat;
    obj.material = getIsolatedClonedMaterial(srcMat, weaponId, category, matName, null, null);
  });

  // Optional external PNG/WebP override (ONLY fetched when explicitly specified; safe fallback on failure)
  if (resolvedTexUrl && typeof resolvedTexUrl === 'string') {
    Promise.all([
      loadWeaponTexture(resolvedTexUrl, true),
      bumpUrl ? loadWeaponTexture(bumpUrl, false) : Promise.resolve(null),
    ]).then(([alb, bmp]) => {
      if (!alb || root.userData?._disposed) return;
      root.traverse((obj) => {
        if (!obj.isMesh || !obj.material) return;
        if (obj.userData?.isReticle || obj.material?.userData?.isReticle) return;
        const matName = obj.userData?.matName || obj.material?.userData?.matName || 'steel';
        if (SKIP_MAT_NAMES.has(matName)) return;
        const srcMat = obj.userData._baseMat || obj.material;
        obj.material = getIsolatedClonedMaterial(srcMat, weaponId, category, matName, alb, bmp);
      });
    });
  }

  return root;
}

export function clearWeaponTextureCache(keepId = null) {
  const keepCanon = keepId ? normalizeWeaponId(keepId) || keepId : null;
  const keepMatKeys = keepCanon ? (_weaponMatKeys.get(keepCanon) || new Set()) : new Set();
  const keepMapKeys = keepCanon ? (_weaponMapKeys.get(keepCanon) || new Set()) : new Set();

  for (const [k, m] of _clonedMatCache.entries()) {
    if (keepMatKeys.has(k)) continue;
    m?.dispose?.();
    _clonedMatCache.delete(k);
  }
  for (const wid of [..._weaponMatKeys.keys()]) {
    if (wid !== keepCanon) _weaponMatKeys.delete(wid);
  }

  for (const [k, entry] of _mapsCache.entries()) {
    if (keepMapKeys.has(k)) continue;
    entry.map?.dispose?.();
    entry.bumpMap?.dispose?.();
    entry.roughnessMap?.dispose?.();
    entry.aoMap?.dispose?.();
    entry.normalMap?.dispose?.();
    _mapsCache.delete(k);
  }
  for (const wid of [..._weaponMapKeys.keys()]) {
    if (wid !== keepCanon) _weaponMapKeys.delete(wid);
  }

  if (!keepCanon) {
    for (const tex of _externalTexCache.values()) {
      tex?.dispose?.();
    }
    _externalTexCache.clear();
  }
}

export function getWeaponTextureCacheStats() {
  let normalMaps = 0;
  for (const entry of _mapsCache.values()) {
    if (entry?.normalMap) normalMaps++;
  }
  return {
    proceduralMaps: _mapsCache.size,
    normalMaps,
    pbrTexturesTotal: _mapsCache.size * 4 + normalMaps,
    clonedMaterials: _clonedMatCache.size,
    externalTextures: _externalTexCache.size,
    missingExternal: _missingExternal.size,
    weaponsCached: _weaponMatKeys.size,
    activeTier: _activeTier,
    resolution: _defaultResolution,
    maxAnisotropy: _maxAnisotropy,
    maxCachedWeapons: MAX_CACHED_WEAPONS,
  };
}
