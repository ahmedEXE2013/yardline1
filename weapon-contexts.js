// Yardline — Context-Isolated Weapon Representations (firstPerson / ground / bot)
// Enforces zero shared mutable state across FP viewmodels, floor pickup drops, and AI/bot held weapons.
import * as T from './three.module.min.js';
import {
  WEAPON_CATALOG,
  ALIAS_MAP,
  normalizeWeaponId,
  resolveWeaponTexturePaths,
} from './weapons-catalog.js';
import {
  buildWeaponModel,
  WEAPON_BUILDERS,
  disposeWeaponModel,
  getWeaponPalette,
} from './weapon-models.js';
import { WEAPON_SPECS } from './weapon_specs.js';
import { getReloadTimeline } from './reload-controller.js';

export const CONTEXT_TYPES = Object.freeze(['firstPerson', 'ground', 'bot']);

// Per-weapon ground resting orientation, scale, and bounce/pickup bounds padding
const DEFAULT_GROUND_SPEC = Object.freeze({
  restRot: [0, 0, Math.PI * 0.5],
  scale: 1.35,
  bounceRadius: 0.38,
  stripFasteners: true,
  stripOpticReticles: true,
  stripOpticLenses: true,
  glowHeight: 0.06,
  lodBudget: { maxMeshes: 48, pooledMaterials: true },
});

const CATEGORY_GROUND_OVERRIDES = Object.freeze({
  hg: { restRot: [0, 0, Math.PI * 0.5], scale: 1.5, bounceRadius: 0.24 },
  smg: { restRot: [0, 0, Math.PI * 0.5], scale: 1.35, bounceRadius: 0.34 },
  ar: { restRot: [0, 0, Math.PI * 0.5], scale: 1.35, bounceRadius: 0.44 },
  sg: { restRot: [0, 0, Math.PI * 0.5], scale: 1.35, bounceRadius: 0.46 },
  lmg: { restRot: [0, 0, Math.PI * 0.5], scale: 1.3, bounceRadius: 0.52 },
  sr: { restRot: [0, 0, Math.PI * 0.5], scale: 1.28, bounceRadius: 0.58 },
  dmr: { restRot: [0, 0, Math.PI * 0.5], scale: 1.32, bounceRadius: 0.5 },
  ln: { restRot: [0, 0, Math.PI * 0.5], scale: 1.25, bounceRadius: 0.54 },
  melee: { restRot: [Math.PI * 0.5, 0, 0], scale: 1.55, bounceRadius: 0.26 },
});

// Per-weapon bot hand/grip transform, muzzle anchor, and AI LOD cap
const CATEGORY_BOT_OVERRIDES = Object.freeze({
  hg: { scale: 1.05, handOffset: [0.02, 1.38, 0.44], hipOffset: [0.14, 1.15, 0.27], kickZ: 0.04, maxMeshes: 44 },
  smg: { scale: 1.02, handOffset: [0.08, 1.39, 0.38], hipOffset: [0.14, 1.14, 0.27], kickZ: 0.045, maxMeshes: 48 },
  ar: { scale: 1.0, handOffset: [0.1, 1.4, 0.36], hipOffset: [0.14, 1.14, 0.27], kickZ: 0.055, maxMeshes: 52 },
  sg: { scale: 1.0, handOffset: [0.1, 1.39, 0.36], hipOffset: [0.14, 1.14, 0.27], kickZ: 0.08, maxMeshes: 48 },
  lmg: { scale: 1.02, handOffset: [0.11, 1.38, 0.38], hipOffset: [0.15, 1.12, 0.28], kickZ: 0.05, maxMeshes: 56 },
  sr: { scale: 1.02, handOffset: [0.1, 1.41, 0.36], hipOffset: [0.14, 1.14, 0.27], kickZ: 0.09, maxMeshes: 52 },
  dmr: { scale: 1.0, handOffset: [0.1, 1.4, 0.36], hipOffset: [0.14, 1.14, 0.27], kickZ: 0.065, maxMeshes: 50 },
  ln: { scale: 1.0, handOffset: [0.12, 1.42, 0.34], hipOffset: [0.15, 1.15, 0.27], kickZ: 0.1, maxMeshes: 48 },
  melee: { scale: 1.05, handOffset: [0.14, 1.34, 0.34], hipOffset: [0.18, 1.12, 0.24], kickZ: 0.02, maxMeshes: 32 },
});

// Exact per-pistol ADS anchors & sensitivity multipliers (aimX, aimY, aimZ, sensScale)
export const PISTOL_ADS_PROFILES = Object.freeze({
  usp45: { aimX: 0, aimY: -0.044, aimZ: -0.46, legacyAimY: -0.091, legacyAimZ: -0.62, adsFov: 64, sensScale: 0.88, eyeReliefZ: 0.02, usesOpticSocket: true },
  desert_eagle: { aimX: 0, aimY: -0.046, aimZ: -0.50, legacyAimY: -0.092, legacyAimZ: -0.66, adsFov: 64, sensScale: 0.88, eyeReliefZ: -0.04, usesOpticSocket: true },
  glock18: { aimX: 0, aimY: -0.04, aimZ: -0.42, adsFov: 60, sensScale: 0.88, eyeReliefZ: 0.02, usesOpticSocket: true },
  five_seven: { aimX: 0, aimY: -0.052, aimZ: -0.44, adsFov: 56, sensScale: 0.85, eyeReliefZ: 0.054, usesOpticSocket: true },
  m1911: { aimX: 0, aimY: -0.036, aimZ: -0.42, adsFov: 60, sensScale: 0.88, eyeReliefZ: 0.02, usesOpticSocket: true },
  m9: { aimX: 0, aimY: -0.036, aimZ: -0.43, adsFov: 60, sensScale: 0.88, eyeReliefZ: 0.04, usesOpticSocket: true },
  cz75: { aimX: 0, aimY: -0.036, aimZ: -0.42, adsFov: 60, sensScale: 0.88, eyeReliefZ: 0.02, usesOpticSocket: true },
  kap40: { aimX: 0, aimY: -0.058, aimZ: -0.46, adsFov: 60, sensScale: 0.87, eyeReliefZ: 0.02, usesOpticSocket: true },
  python_357: { aimX: 0, aimY: -0.038, aimZ: -0.48, adsFov: 58, sensScale: 0.84, eyeReliefZ: -0.04, usesOpticSocket: true },
});

// Active instances tracked per (context -> Map<weaponId, Set<Object3D>>) for deterministic disposal
const _contextRegistry = {
  firstPerson: new Map(),
  ground: new Map(),
  bot: new Map(),
};

// Pooled low-cost Lambert materials for ground/bot LOD instances (shared across weapons, zero per-spawn allocation)
const _lodMatPool = new Map();
function _getLodMat(hex, isEmissive = false) {
  const key = `${hex}:${isEmissive ? 1 : 0}`;
  if (_lodMatPool.has(key)) return _lodMatPool.get(key);
  const m = new T.MeshLambertMaterial({
    color: hex,
    emissive: isEmissive ? hex : 0x000000,
    emissiveIntensity: isEmissive ? 0.35 : 0,
  });
  _lodMatPool.set(key, m);
  return m;
}

function _trackInstance(context, id, obj) {
  const bucket = _contextRegistry[context];
  if (!bucket) return;
  if (!bucket.has(id)) bucket.set(id, new Set());
  bucket.get(id).add(obj);
}

function _untrackInstance(context, id, obj) {
  const bucket = _contextRegistry[context];
  if (!bucket) return;
  const set = bucket.get(id);
  if (set) {
    set.delete(obj);
    if (set.size === 0) bucket.delete(id);
  }
}

function _aliasesFor(id) {
  const list = [];
  for (const [k, v] of Object.entries(ALIAS_MAP)) {
    if (v === id) list.push(k);
  }
  return list;
}

function _stripLowCostParts(root, { fasteners = true, reticles = true, lenses = true } = {}) {
  const toRemove = [];
  root.traverse((obj) => {
    if (obj === root) return;
    const ud = obj.userData || {};
    if (fasteners && ud.isFastener) {
      toRemove.push(obj);
      return;
    }
    if (reticles && (ud.isReticle || ud.matName === 'opticReticle')) {
      toRemove.push(obj);
      return;
    }
    if (lenses && (ud.isOpticLens || ud.matName === 'opticLens')) {
      toRemove.push(obj);
    }
  });
  // Detach from parent only; shared cached geometries/materials remain pooled
  for (const obj of toRemove) {
    if (obj.parent) obj.parent.remove(obj);
  }
  return toRemove.length;
}

function _applyLodMaterials(root, palette) {
  const metalHex = palette?.metal ? new T.Color(palette.metal).getHex() : 0x2f353d;
  const polyHex = palette?.polymer ? new T.Color(palette.polymer).getHex() : 0x23262b;
  const stockHex = palette?.stock ? new T.Color(palette.stock).getHex() : 0x3b352d;
  const accentHex = palette?.accent ? new T.Color(palette.accent).getHex() : 0x6f7782;

  root.traverse((obj) => {
    if (!obj.isMesh) return;
    const mn = obj.userData?.matName || '';
    if (mn === 'brass' || mn === 'redAccent' || mn === 'arctic') {
      obj.material = _getLodMat(mn === 'brass' ? 0xc29b48 : mn === 'redAccent' ? 0xb52b25 : 0xdde3ea);
    } else if (mn === 'walnut' || mn === 'wood' || mn === 'tan' || mn === 'fde' || mn === 'od') {
      obj.material = _getLodMat(stockHex);
    } else if (mn === 'polymer' || mn === 'mattePoly' || mn === 'rubber' || mn === 'voidBlack') {
      obj.material = _getLodMat(mn === 'voidBlack' ? 0x111317 : polyHex);
    } else if (mn === 'chrome' || mn === 'steel') {
      obj.material = _getLodMat(accentHex);
    } else {
      obj.material = _getLodMat(metalHex);
    }
    // Pooled LOD materials are NOT owned by the individual instance
    obj.userData._ownedMat = false;
    obj.userData._ownedTex = null;
  });
}

function _countMeshes(root) {
  let n = 0;
  root.traverse((o) => { if (o.isMesh) n++; });
  return n;
}

export function getContextSpec(rawId) {
  const id = normalizeWeaponId(rawId);
  const entry = Object.hasOwn(WEAPON_CATALOG, id) ? WEAPON_CATALOG[id] : null;
  if (!entry) return null;
  const baseSpec = Object.hasOwn(WEAPON_SPECS, id) ? WEAPON_SPECS[id] : null;
  const cat = entry.category || 'ar';
  const groundOv = CATEGORY_GROUND_OVERRIDES[cat] || {};
  const botOv = CATEGORY_BOT_OVERRIDES[cat] || {};
  const palette = entry.palette || getWeaponPalette(id, cat);
  const texPaths = resolveWeaponTexturePaths(entry);
  const pistolAds = Object.hasOwn(PISTOL_ADS_PROFILES, id) ? PISTOL_ADS_PROFILES[id] : null;

  return {
    id,
    name: entry.name,
    aliases: _aliasesFor(id),
    category: cat,
    hasDedicatedBuilder: typeof WEAPON_BUILDERS[id] === 'function',
    fpBuilder: `buildFirstPersonWeapon('${id}')`,
    groundBuilder: `buildGroundWeapon('${id}')`,
    botBuilder: `buildBotWeapon('${id}')`,
    fpRig: baseSpec?.reload || {
      reloadType: entry.reloadType || 'magazine',
      hooks: null,
      restPos: {},
      restRot: {},
    },
    groundSpec: {
      ...DEFAULT_GROUND_SPEC,
      ...groundOv,
      pivot: 'contact_base_min_y_0',
    },
    botSpec: {
      scale: botOv.scale ?? 1.0,
      handOffset: botOv.handOffset ?? [0.1, 1.4, 0.36],
      hipOffset: botOv.hipOffset ?? [0.14, 1.14, 0.27],
      kickZ: botOv.kickZ ?? 0.055,
      maxMeshes: botOv.maxMeshes ?? 52,
      stripFasteners: true,
      stripOpticReticles: true,
      stripOpticLenses: true,
      pooledLodMaterials: true,
    },
    optics: baseSpec?.optics || (pistolAds ? {
      type: 'pistol_iron_or_reflex',
      adsFov: pistolAds.adsFov,
      opticSocket: [0, -pistolAds.aimY, pistolAds.eyeReliefZ],
      sensScale: pistolAds.sensScale,
    } : {
      type: 'standard',
      adsFov: entry.adsFov || 50,
    }),
    fasteners: baseSpec?.fasteners || [],
    reloadTimeline: getReloadTimeline(entry),
    textures: {
      palette,
      externalAlbedo: texPaths.albedo,
      externalBump: texPaths.bump,
      sharingPolicy: 'fp: isolated _wpnSkinMats + procedural CanvasTexture | ground: pooled MeshLambertMaterial | bot: pooled MeshLambertMaterial',
    },
  };
}

export function buildFirstPersonWeapon(rawId, options = {}) {
  const id = normalizeWeaponId(rawId);
  const spec = getContextSpec(id);
  const model = buildWeaponModel(id, options);
  model.name = `fp_${id}`;
  model.userData.context = 'firstPerson';
  model.userData.weaponId = id;
  model.userData.disposeTag = `firstPerson:${id}`;
  model.userData.spec = spec;
  _trackInstance('firstPerson', id, model);
  return model;
}

function _buildFallbackProxy(id) {
  const g = new T.Group();
  const geo = new T.BoxGeometry(0.05, 0.1, 0.42);
  const mat = _getLodMat(0x525a64);
  const m = new T.Mesh(geo, mat);
  m.userData._ownedGeo = true;
  m.userData._ownedMat = false;
  m.userData.isFallbackProxy = true;
  g.add(m);
  g.userData = { weaponId: id || 'unknown', rigSignature: `fallback_proxy_${id || 'unknown'}`, isFallbackProxy: true };
  return g;
}

export function resolveDropLabel(drop) {
  if (!drop) return 'Item';
  if (drop.kind === 'ammo') return 'Ammo Pack';
  if (drop.kind === 'heal') return 'Medkit';
  const raw = drop.weaponId || drop.id || '';
  const canon = normalizeWeaponId(raw);
  if (canon && Object.hasOwn(WEAPON_CATALOG, canon)) {
    return WEAPON_CATALOG[canon].name;
  }
  return typeof drop.displayName === 'string' && drop.displayName.trim() ? drop.displayName.trim() : 'Weapon';
}

export function buildGroundWeapon(rawId, options = {}) {
  const id = normalizeWeaponId(rawId);
  const spec = getContextSpec(id);
  const gs = spec?.groundSpec || DEFAULT_GROUND_SPEC;
  const palette = options.palette || spec?.textures?.palette || getWeaponPalette(id, spec?.category || 'ar');

  // Build fresh isolated model tree (never shares transforms or materials with firstPerson or bot; never falls back to m4a1)
  const rawFn = Object.hasOwn(WEAPON_BUILDERS, id) ? WEAPON_BUILDERS[id] : null;
  const rawModel = rawFn ? rawFn() : _buildFallbackProxy(id);
  const strippedCount = _stripLowCostParts(rawModel, {
    fasteners: gs.stripFasteners !== false,
    reticles: gs.stripOpticReticles !== false,
    lenses: gs.stripOpticLenses !== false,
  });
  _applyLodMaterials(rawModel, palette);

  // Wrapper enforces contact pivot at local y = 0 regardless of weapon shape
  const wrapper = new T.Group();
  wrapper.name = `ground_${id}`;
  const [rx, ry, rz] = options.restRot || gs.restRot;
  rawModel.rotation.set(rx, ry, rz);
  rawModel.scale.setScalar(options.scale || gs.scale);
  rawModel.updateMatrixWorld(true);

  const box = new T.Box3().setFromObject(rawModel);
  if (Number.isFinite(box.min.y)) {
    const center = new T.Vector3();
    box.getCenter(center);
    // Align X/Z center to wrapper origin and seat lowest point exactly at y = 0
    rawModel.position.set(-center.x, -box.min.y, -center.z);
  }
  rawModel.updateMatrixWorld(true);
  const localBounds = new T.Box3().setFromObject(rawModel);

  const glowAnchor = new T.Object3D();
  glowAnchor.name = `glowAnchor_${id}`;
  glowAnchor.position.set(0, gs.glowHeight ?? 0.06, 0);

  wrapper.add(rawModel, glowAnchor);
  wrapper.userData = {
    context: 'ground',
    weaponId: id,
    disposeTag: `ground:${id}`,
    rigSignature: `ground_${rawModel.userData?.rigSignature || id}`,
    pickupBounds: localBounds,
    bounceRadius: gs.bounceRadius ?? 0.38,
    glowAnchor,
    strippedParts: strippedCount,
    meshCount: _countMeshes(wrapper),
    pooledMaterials: true,
    spec,
  };
  _trackInstance('ground', id, wrapper);
  return wrapper;
}

export function buildBotWeapon(rawId, options = {}) {
  const id = normalizeWeaponId(rawId);
  const spec = getContextSpec(id);
  const bs = spec?.botSpec || CATEGORY_BOT_OVERRIDES.ar;
  const palette = options.palette || spec?.textures?.palette || getWeaponPalette(id, spec?.category || 'ar');

  const rawFn = Object.hasOwn(WEAPON_BUILDERS, id) ? WEAPON_BUILDERS[id] : null;
  const rawModel = rawFn ? rawFn() : _buildFallbackProxy(id);
  const rig = rawModel.userData?.rig || {};
  const gripPos = rig.gripSocket?.position ? rig.gripSocket.position.clone() : new T.Vector3(0, -0.06, 0.08);
  const muzzlePos = rig.muzzleSocket?.position ? rig.muzzleSocket.position.clone() : new T.Vector3(0, 0.02, -0.45);
  const ejectPos = rig.ejectSocket?.position ? rig.ejectSocket.position.clone() : new T.Vector3(0.025, 0.02, 0.02);

  const strippedCount = _stripLowCostParts(rawModel, {
    fasteners: bs.stripFasteners !== false,
    reticles: bs.stripOpticReticles !== false,
    lenses: bs.stripOpticLenses !== false,
  });
  _applyLodMaterials(rawModel, palette);

  // Align wrapper origin to gripSocket so bot hand bone drives weapon directly
  const wrapper = new T.Group();
  wrapper.name = `bot_${id}`;
  rawModel.position.set(-gripPos.x, -gripPos.y, -gripPos.z);
  rawModel.scale.setScalar(options.scale || bs.scale);

  const muzzleAnchor = new T.Object3D();
  muzzleAnchor.name = `botMuzzle_${id}`;
  muzzleAnchor.position.copy(muzzlePos).sub(gripPos).multiplyScalar(options.scale || bs.scale);

  const ejectAnchor = new T.Object3D();
  ejectAnchor.name = `botEject_${id}`;
  ejectAnchor.position.copy(ejectPos).sub(gripPos).multiplyScalar(options.scale || bs.scale);

  const kickState = { t: 0 };
  const botAnimHooks = {
    triggerFire() { kickState.t = 1; },
    step(dt = 0.016) {
      if (kickState.t > 0) {
        kickState.t = Math.max(0, kickState.t - dt * 10);
        rawModel.position.z = -gripPos.z + kickState.t * bs.kickZ;
      }
    },
    reset() {
      kickState.t = 0;
      rawModel.position.set(-gripPos.x, -gripPos.y, -gripPos.z);
    },
  };

  wrapper.add(rawModel, muzzleAnchor, ejectAnchor);
  wrapper.userData = {
    context: 'bot',
    weaponId: id,
    disposeTag: `bot:${id}`,
    rigSignature: `bot_${rawModel.userData?.rigSignature || id}`,
    gripSocket: new T.Vector3(0, 0, 0),
    muzzleAnchor,
    ejectAnchor,
    botAnimHooks,
    handOffset: bs.handOffset,
    hipOffset: bs.hipOffset,
    strippedParts: strippedCount,
    meshCount: _countMeshes(wrapper),
    pooledMaterials: true,
    spec,
  };
  _trackInstance('bot', id, wrapper);
  return wrapper;
}

export function buildWeaponForContext(rawId, context = 'firstPerson', options = {}) {
  if (context === 'ground') return buildGroundWeapon(rawId, options);
  if (context === 'bot') return buildBotWeapon(rawId, options);
  return buildFirstPersonWeapon(rawId, options);
}

export function disposeContextInstance(root) {
  if (!root) return false;
  const ctx = root.userData?.context;
  const id = root.userData?.weaponId;
  if (root.parent) root.parent.remove(root);
  disposeWeaponModel(root);
  if (ctx && id) _untrackInstance(ctx, id, root);
  return true;
}

export function disposeByContext(rawId, context) {
  const id = normalizeWeaponId(rawId);
  const bucket = _contextRegistry[context];
  if (!bucket || !bucket.has(id)) return 0;
  const instances = Array.from(bucket.get(id));
  let count = 0;
  for (const inst of instances) {
    disposeContextInstance(inst);
    count++;
  }
  return count;
}

export function disposeAllWeaponContexts(context = null) {
  const targets = context && _contextRegistry[context] ? [context] : CONTEXT_TYPES;
  let total = 0;
  for (const ctx of targets) {
    const bucket = _contextRegistry[ctx];
    for (const id of Array.from(bucket.keys())) {
      total += disposeByContext(id, ctx);
    }
  }
  if (!context) {
    for (const m of _lodMatPool.values()) m.dispose?.();
    _lodMatPool.clear();
  }
  return total;
}

export function getContextCacheStats() {
  const stats = { pooledLodMaterials: _lodMatPool.size };
  for (const ctx of CONTEXT_TYPES) {
    const bucket = _contextRegistry[ctx];
    let instances = 0;
    for (const set of bucket.values()) instances += set.size;
    stats[ctx] = { weaponTypes: bucket.size, activeInstances: instances };
  }
  return stats;
}

// Compute exact camera-axis ADS alignment offset [aimX, aimY, aimZ, sensScale]
// Fixes legacy bug where aimX was discarded and custom pistols inherited AIM.usp (-0.10m).
export function resolveWeaponAdsOffset(weaponOrId, vmRoot, legacyAimTable = null, legacyModelBase = '') {
  const w = typeof weaponOrId === 'string' ? WEAPON_CATALOG[normalizeWeaponId(weaponOrId)] : weaponOrId;
  const wid = normalizeWeaponId(w?.id || weaponOrId || '');
  const rig = vmRoot?.userData?.rig || null;

  if (Object.hasOwn(PISTOL_ADS_PROFILES, wid)) {
    const p = PISTOL_ADS_PROFILES[wid];
    if (vmRoot && rig?.opticSocket?.position) {
      const op = rig.opticSocket.position;
      return {
        aimX: -op.x,
        aimY: -op.y,
        aimZ: p.aimZ,
        adsFov: p.adsFov,
        sensScale: p.sensScale,
        source: 'pistol_optic_socket',
      };
    }
    return {
      aimX: p.aimX,
      aimY: vmRoot ? p.aimY : (p.legacyAimY ?? p.aimY),
      aimZ: vmRoot ? p.aimZ : (p.legacyAimZ ?? p.aimZ),
      adsFov: p.adsFov,
      sensScale: p.sensScale,
      source: vmRoot ? 'pistol_profile' : 'pistol_legacy_profile',
    };
  }

  // Dedicated SCAR-H P90-style reflex optic eye-relief alignment (centers window cleanly at fov=44)
  if (wid === 'scar_h') {
    const op = rig?.opticSocket?.position;
    return {
      aimX: op ? -op.x : 0,
      aimY: op ? -op.y : -0.092,
      aimZ: -0.22,
      adsFov: 44,
      sensScale: 0.80,
      eyeReliefZ: op ? op.z : -0.025,
      source: 'scar_h_p90_optic',
    };
  }

  // Dedicated TAR-21 P90-style reflex optic eye-relief alignment over bullpup top rail (fov=46)
  if (wid === 'tar21') {
    const op = rig?.opticSocket?.position;
    return {
      aimX: op ? -op.x : 0,
      aimY: op ? -op.y : -0.088,
      aimZ: -0.19,
      adsFov: 46,
      sensScale: 0.84,
      eyeReliefZ: op ? op.z : -0.055,
      source: 'tar21_p90_optic',
    };
  }

  // Dedicated MP5 AUG-style hollow tubular optic eye-relief alignment over claw-mount rail (fov=44)
  if (wid === 'mp5') {
    const op = rig?.opticSocket?.position;
    return {
      aimX: op ? -op.x : 0,
      aimY: op ? -op.y : -0.088,
      aimZ: -0.22,
      adsFov: 44,
      sensScale: 0.82,
      eyeReliefZ: op ? op.z : 0.005,
      source: 'mp5_aug_scope',
    };
  }

  // Custom non-pistol rigs center directly on rig.opticSocket when present
  if (vmRoot && rig?.opticSocket?.position) {
    const op = rig.opticSocket.position;
    const legacy = (legacyAimTable && legacyModelBase && Array.isArray(legacyAimTable[legacyModelBase]))
      ? legacyAimTable[legacyModelBase]
      : [0, -0.1, -0.62];
    return {
      aimX: -op.x,
      aimY: -op.y,
      aimZ: legacy[2],
      adsFov: w?.adsFov || 48,
      sensScale: w?.category === 'sr' ? 0.55 : w?.category === 'dmr' ? 0.72 : 0.85,
      source: 'custom_optic_socket',
    };
  }

  // Legacy skinned models preserve exact AIM[modelBase] while honoring aimX
  const entry = (legacyAimTable && legacyModelBase && Array.isArray(legacyAimTable[legacyModelBase]))
    ? legacyAimTable[legacyModelBase]
    : [0, -0.1, -0.6];
  return {
    aimX: entry[0] || 0,
    aimY: entry[1] ?? -0.1,
    aimZ: entry[2] ?? -0.6,
    adsFov: w?.adsFov || 50,
    sensScale: w?.category === 'sr' ? 0.55 : w?.category === 'hg' ? 0.88 : 0.85,
    source: 'legacy_aim_table',
  };
}
