// Yardline — Modular Weapon Reload & Inspect Controller
// Deterministic delta-time state machine:
//   tilt_out -> mag_out -> (mag_swap) -> mag_in -> chamber_cycle -> complete
export const RELOAD_STAGE_ORDER = Object.freeze([
  'TILT_OUT',
  'MAG_OUT',
  'MAG_SWAP',
  'MAG_IN',
  'BOLT_PULL',
  'BOLT_RELEASE',
]);

export const RELOAD_STAGE_LABELS = Object.freeze({
  TILT_OUT: 'TILT',
  MAG_OUT: 'OUT',
  MAG_SWAP: 'SWAP',
  MAG_IN: 'IN',
  BOLT_PULL: 'BOLT',
  BOLT_RELEASE: 'LOCK',
});

// Explicit per-weapon reload kinematics (tilt angle, mag travel axes, bolt/slide stroke, swap hide window, hand reach bias)
export const RELOAD_SPECS = Object.freeze({
  tar21: {
    magAxis: [0.018, -0.25, 0.058],
    magRotX: 0.42,
    magRotZ: -0.26,
    magInsertX: -0.044,
    magOvershootY: 0.018,
    magSwapDipY: -0.105,
    boltAxis: [0, 0, 0.084],
    tiltRot: [0.16, -0.11, 0.40],
    tiltPos: [0.026, -0.026, 0.022],
    boltCantRoll: -0.26,
    camKickSlam: -0.022,
    camKickBolt: 0.018,
    hideDuringSwap: true,
    useGravityArc: true,
    portVibration: true,
    hook: 'boltMesh',
    magHandBias: [-0.012, -0.036, 0.016],
    boltHandBias: [-0.018, 0.004, 0.008],
  },
  scar_h:     {
    magAxis: [0.016, -0.26, 0.032],
    magRotX: 0.28,
    magRotZ: -0.18,
    magInsertX: -0.052,
    magOvershootY: 0.014,
    magSwapDipY: -0.11,
    boltAxis: [0, 0, 0.088],
    tiltRot: [0.12, -0.09, 0.34],
    tiltPos: [0.022, -0.024, 0.018],
    boltCantRoll: -0.22,
    camKickSlam: -0.018,
    camKickBolt: 0.014,
    hideDuringSwap: true,
    useGravityArc: true,
    hook: 'boltMesh',
    magHandBias: [-0.010, -0.034, 0.006],
    boltHandBias: [-0.018, 0.004, 0.008],
  },
  aug_a3:     { magAxis: [0, -0.19, 0.032], magRotX: 0.16, boltAxis: [0, 0, 0.065], tiltRot: [0.10, -0.06, 0.30], tiltPos: [0.015, -0.018, 0.012], hideDuringSwap: true,  hook: 'boltMesh', magHandBias: [-0.010, -0.028, 0.014], boltHandBias: [-0.016, 0.006, 0.008] },
  m4a1:       { magAxis: [0, -0.20, 0.010], magRotX: 0.06, boltAxis: [0, 0, 0.066], tiltRot: [0.08, -0.04, 0.25], tiltPos: [0.012, -0.016, 0.008], hideDuringSwap: true,  hook: 'boltMesh', magHandBias: [-0.008, -0.028, 0.008], boltHandBias: [-0.012, 0.006, 0.010] },
  famas:      { magAxis: [0, -0.19, 0.030], magRotX: 0.14, boltAxis: [0, 0, 0.066], tiltRot: [0.10, -0.06, 0.30], tiltPos: [0.015, -0.018, 0.012], hideDuringSwap: true,  hook: 'boltMesh', magHandBias: [-0.010, -0.026, 0.012], boltHandBias: [-0.012, 0.008, 0.008] },
  mp5:        { magAxis: [0, -0.18, -0.02], magRotX: 0.18, boltAxis: [0, 0, 0.065], tiltRot: [0.08, -0.05, 0.28], tiltPos: [0.012, -0.018, 0.006], hideDuringSwap: true,  hook: 'boltMesh', usesForegrip: true, magHandBias: [-0.008, -0.024, 0.006], boltHandBias: [-0.016, 0.010, 0.006] },
  mp5k:       { magAxis: [0, -0.17, -0.02], magRotX: 0.16, boltAxis: [0, 0, 0.060], tiltRot: [0.08, -0.05, 0.27], tiltPos: [0.012, -0.016, 0.006], hideDuringSwap: true,  hook: 'boltMesh', magHandBias: [-0.008, -0.024, 0.006], boltHandBias: [-0.016, 0.010, 0.006] },
  mac10:      { magAxis: [0, -0.20, 0.042], magRotX: 0.05, boltAxis: [0, 0, 0.062], tiltRot: [0.09, -0.04, 0.26], tiltPos: [0.012, -0.016, 0.008], hideDuringSwap: true,  hook: 'boltMesh', magHandBias: [-0.006, -0.022, 0.010], boltHandBias: [-0.008, 0.012, 0.006] },
  p90:        { magAxis: [0, 0.145, 0.085], magRotX: 0.24, boltAxis: [0, 0, 0.055], tiltRot: [-0.08, -0.08, 0.34], tiltPos: [0.016, -0.024, 0.016], hideDuringSwap: true, hook: 'boltMesh', topMount: true, magHandBias: [-0.014, 0.016, 0.014], boltHandBias: [-0.018, 0.004, 0.008] },
  uzi:        { magAxis: [0, -0.20, 0.042], magRotX: 0.04, boltAxis: [0, 0, 0.062], tiltRot: [0.09, -0.04, 0.26], tiltPos: [0.012, -0.016, 0.008], hideDuringSwap: true,  hook: 'boltMesh', magHandBias: [-0.006, -0.020, 0.010], boltHandBias: [-0.008, 0.012, 0.006] },
  five_seven: { magAxis: [0, -0.20, 0.044], magRotX: 0.0,  slideZ: 0.048,           tiltRot: [0.12, -0.06, 0.32], tiltPos: [0.016, -0.018, 0.014], hideDuringSwap: true,  hook: 'slideMesh', slideLock: true, magHandBias: [-0.004, -0.014, 0.010], boltHandBias: [-0.010, 0.012, 0.008] },
  glock18:    { magAxis: [0, -0.21, 0.048], magRotX: 0.0,  slideZ: 0.048,           tiltRot: [0.12, -0.06, 0.32], tiltPos: [0.016, -0.018, 0.014], hideDuringSwap: true,  hook: 'slideMesh', slideLock: true, magHandBias: [-0.004, -0.014, 0.010], boltHandBias: [-0.010, 0.012, 0.008] },
  usp45:      { magAxis: [0, -0.19, 0.044], magRotX: 0.0,  slideZ: 0.046,           tiltRot: [0.11, -0.05, 0.30], tiltPos: [0.014, -0.016, 0.012], hideDuringSwap: true,  hook: 'slideMesh', slideLock: true, magHandBias: [-0.004, -0.014, 0.010], boltHandBias: [-0.010, 0.012, 0.008] },
  desert_eagle: { magAxis: [0, -0.20, 0.046], magRotX: 0.0, slideZ: 0.052,          tiltRot: [0.13, -0.06, 0.34], tiltPos: [0.018, -0.020, 0.016], hideDuringSwap: true,  hook: 'slideMesh', slideLock: true, magHandBias: [-0.004, -0.014, 0.012], boltHandBias: [-0.010, 0.014, 0.008] },
  m249:       { magAxis: [0, -0.22, -0.020], magRotX: 0.22, boltAxis: [0, 0, 0.075], tiltRot: [0.09, -0.05, 0.24], tiltPos: [0.014, -0.024, 0.012], hideDuringSwap: true, hook: 'boltMesh', rockMag: true, magHandBias: [-0.012, -0.032, 0.008], boltHandBias: [-0.014, 0.008, 0.008] },
  kamacho_db: { breakOpenRx: -0.65,         tiltRot: [0.10, -0.04, 0.18], tiltPos: [0.010, -0.018, 0.012], hideDuringSwap: false, hook: 'breakBarrelMesh' },
  olympia:    { breakOpenRx: -0.65,         tiltRot: [0.10, -0.04, 0.18], tiltPos: [0.010, -0.018, 0.012], hideDuringSwap: false, hook: 'breakBarrelMesh' },
  m79_thumper:{ breakOpenRx: -0.62,         tiltRot: [0.10, -0.04, 0.18], tiltPos: [0.010, -0.018, 0.012], hideDuringSwap: false, hook: 'breakBarrelMesh' },
  python_357: { cylinderSwingX: -0.028,     cylinderSpinZ: Math.PI * 0.85, tiltRot: [0.12, -0.05, 0.28], tiltPos: [0.012, -0.016, 0.010], hook: 'cylinderMesh' },
  ak47:       { magAxis: [0, -0.18, -0.032], magRotX: 0.34, boltAxis: [0, 0, 0.072], tiltRot: [0.09, -0.05, 0.28], tiltPos: [0.014, -0.018, 0.010], hideDuringSwap: true, hook: 'boltMesh', rockMag: true, magHandBias: [-0.010, -0.028, 0.008], boltHandBias: [0.014, 0.004, 0.008] },
  ak74u_ar:   { magAxis: [0, -0.18, -0.030], magRotX: 0.32, boltAxis: [0, 0, 0.068], tiltRot: [0.09, -0.05, 0.28], tiltPos: [0.014, -0.018, 0.010], hideDuringSwap: true, hook: 'boltMesh', rockMag: true, magHandBias: [-0.010, -0.028, 0.008], boltHandBias: [0.014, 0.004, 0.008] },
  galil:      { magAxis: [0, -0.18, -0.030], magRotX: 0.32, boltAxis: [0, 0, 0.070], tiltRot: [0.09, -0.05, 0.28], tiltPos: [0.014, -0.018, 0.010], hideDuringSwap: true, hook: 'boltMesh', rockMag: true, magHandBias: [-0.010, -0.028, 0.008], boltHandBias: [0.014, 0.004, 0.008] },
  rpd:        { magAxis: [0, -0.20, -0.025], magRotX: 0.24, boltAxis: [0, 0, 0.075], tiltRot: [0.09, -0.05, 0.24], tiltPos: [0.014, -0.022, 0.012], hideDuringSwap: true, hook: 'boltMesh', rockMag: true, magHandBias: [-0.012, -0.032, 0.008], boltHandBias: [-0.014, 0.008, 0.008] },
  pkm:        { magAxis: [0, -0.20, -0.025], magRotX: 0.24, boltAxis: [0, 0, 0.075], tiltRot: [0.09, -0.05, 0.24], tiltPos: [0.014, -0.022, 0.012], hideDuringSwap: true, hook: 'boltMesh', rockMag: true, magHandBias: [-0.012, -0.032, 0.008], boltHandBias: [-0.014, 0.008, 0.008] },
});

const DEFAULT_RELOAD_SPEC = Object.freeze({
  magAxis: [0, -0.18, 0],
  magRotX: 0.08,
  boltAxis: [0, 0, 0.065],
  slideZ: 0.048,
  tiltRot: [0.08, -0.05, 0.26],
  tiltPos: [0.012, -0.018, 0.008],
  hideDuringSwap: true,
  magHandBias: [-0.008, -0.026, 0.008],
  boltHandBias: [-0.012, 0.006, 0.008],
});

const RELOAD_ID_ALIASES = Object.freeze({
  'scare-h': 'scar_h',
  scare_h: 'scar_h',
  'scarre-h': 'scar_h',
  scarre_h: 'scar_h',
  scarh: 'scar_h',
  tar: 'tar21',
  'tar-21': 'tar21',
  tar_21: 'tar21',
  tavor: 'tar21',
  ar_tar: 'tar21',
});

function _lookupReloadSpec(rawId) {
  const key = String(rawId || '').trim().toLowerCase();
  const norm = Object.hasOwn(RELOAD_ID_ALIASES, key) ? RELOAD_ID_ALIASES[key] : key;
  return Object.hasOwn(RELOAD_SPECS, norm) ? RELOAD_SPECS[norm] : DEFAULT_RELOAD_SPEC;
}

const DEFAULT_STAGES = Object.freeze({
  MAG_OUT: 0.38,
  MAG_SWAP: 0.34,
  MAG_IN: 0.44,
  BOLT_PULL: 0.3,
  BOLT_RELEASE: 0.22,
});

// Exact createMcHand('left') wrist offset & palm center local coordinates (index.html:2661,2687)
const DEFAULT_LEFT_WRIST_POS = Object.freeze([-0.032, -0.06, 0.038]);
const LEFT_PALM_LOCAL = Object.freeze([0.016, 0.004, -0.048]);

function _easeOutCubic(t) {
  const u = Math.max(0, Math.min(1, t));
  return 1 - (1 - u) * (1 - u) * (1 - u);
}

function _easeInCubic(t) {
  const u = Math.max(0, Math.min(1, t));
  return u * u * u;
}

function _easeInOutCubic(t) {
  const u = Math.max(0, Math.min(1, t));
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) * 0.5;
}

// Pure JS Euler XYZ rotation (matches Three.js Vector3.applyEuler with order 'XYZ': Rx * Ry * Rz * v)
function _rotateXYZ(x, y, z, rx, ry, rz, out) {
  const cz = Math.cos(rz), sz = Math.sin(rz);
  const x1 = x * cz - y * sz;
  const y1 = x * sz + y * cz;
  const z1 = z;

  const cy = Math.cos(ry), sy = Math.sin(ry);
  const x2 = x1 * cy + z1 * sy;
  const y2 = y1;
  const z2 = -x1 * sy + z1 * cy;

  const cx = Math.cos(rx), sx = Math.sin(rx);
  out.x = x2;
  out.y = y2 * cx - z2 * sx;
  out.z = y2 * sx + z2 * cx;
  return out;
}

function _resolveStageDurations(weapon) {
  const rs = weapon?.reloadStages || DEFAULT_STAGES;
  const rawMagOut = Math.max(0.16, rs.MAG_OUT ?? DEFAULT_STAGES.MAG_OUT);
  // Carve TILT_OUT strictly out of MAG_OUT when not explicitly specified so total reload time stays identical (zero inflation / zero speed-hack)
  const hasExplicitTilt = Number.isFinite(rs.TILT_OUT) && rs.TILT_OUT > 0;
  const tiltDur = hasExplicitTilt
    ? Math.max(0.06, rs.TILT_OUT)
    : Math.max(0.08, Math.min(0.16, rawMagOut * 0.32));
  const magOutDur = hasExplicitTilt
    ? Math.max(0.08, rawMagOut)
    : Math.max(0.08, rawMagOut - tiltDur);

  return {
    TILT_OUT: +tiltDur.toFixed(4),
    MAG_OUT: +magOutDur.toFixed(4),
    MAG_SWAP: Math.max(0.08, rs.MAG_SWAP ?? DEFAULT_STAGES.MAG_SWAP),
    MAG_IN: Math.max(0.08, rs.MAG_IN ?? DEFAULT_STAGES.MAG_IN),
    BOLT_PULL: Math.max(0.08, rs.BOLT_PULL ?? DEFAULT_STAGES.BOLT_PULL),
    BOLT_RELEASE: Math.max(0.08, rs.BOLT_RELEASE ?? DEFAULT_STAGES.BOLT_RELEASE),
  };
}

export class ReloadController {
  constructor(deps = {}) {
    this.sound = deps.sound || null;
    this.onNetEvent = deps.onNetEvent || null;
    this.onHudSync = deps.onHudSync || null;
    this.onAmmoCommit = deps.onAmmoCommit || null;

    this.stage = 'IDLE';
    this.stages = [];
    this.stageIdx = 0;
    this.stageElapsed = 0;
    this.stageDur = 0;
    this.totalDur = 0;
    this.elapsed = 0;
    this.isEmpty = false;
    this.chamberOnly = false;
    this.slot = null;
    this.weapon = null;
    this.activeVm = null;
    this.activeArmCtx = null;
    this.committed = false;
    this._usingReloadBuffer = false;

    this.inspectTime = 0;
    this.inspectDur = 1.45;
    this._sp = { px: 0, py: 0, pz: 0, rx: 0, ry: 0, rz: 0, tilt: 0, camP: 0, camR: 0 };

    // Scratch vectors (zero per-frame GC allocations)
    this._palmOff = { x: 0, y: 0, z: 0 };
    this._armOff = { x: 0, y: 0, z: 0 };
    this._magWorld = { x: 0, y: 0, z: 0 };
    this._boltWorld = { x: 0, y: 0, z: 0 };
    this._idlePalm = { x: 0, y: 0, z: 0 };
    this._targetPalm = { x: 0, y: 0, z: 0 };
    this._swapDip = { x: 0, y: 0, z: 0 };
  }

  get phase() {
    if (this.stage === 'IDLE') return 'idle';
    if (this.stage === 'TILT_OUT') return 'tilt_out';
    if (this.stage === 'MAG_OUT' || this.stage === 'MAG_SWAP') return 'mag_out';
    if (this.stage === 'MAG_IN') return 'mag_in';
    if (this.stage === 'BOLT_PULL' || this.stage === 'BOLT_RELEASE') return 'chamber_cycle';
    return 'complete';
  }

  isActive() {
    return this.stage !== 'IDLE' && this.stages.length > 0;
  }

  getRemaining() {
    return this.isActive() ? Math.max(0, this.totalDur - this.elapsed) : 0;
  }

  start(slotObj, weapon, opts = {}) {
    if (!slotObj || !weapon || weapon.reloadType === 'none') return false;
    if (opts.vmRoot) this.activeVm = opts.vmRoot;
    if (opts.armCtx) this.activeArmCtx = opts.armCtx;
    const chOnly = !!opts.chamberOnly;
    if (!chOnly && (slotObj.res <= 0 || slotObj.ammo >= weapon.magSize)) return false;

    const empty = slotObj.ammo <= 0 || !!slotObj.needsChamber || !!weapon.alwaysChamber;
    const rs = _resolveStageDurations(weapon);
    const names = chOnly
      ? ['BOLT_PULL', 'BOLT_RELEASE']
      : (empty ? RELOAD_STAGE_ORDER : ['TILT_OUT', 'MAG_OUT', 'MAG_SWAP', 'MAG_IN']);

    // Enforce exact catalog durations — reject unapproved speed-hack multipliers in normal gameplay
    let mult = 1;
    if (opts.speedMult !== undefined && opts.speedMult !== 1) {
      if (opts.allowDevScale === true) {
        mult = Math.max(0.25, opts.speedMult);
      } else {
        console.warn?.(`[ReloadController] Ignored unapproved speedMult=${opts.speedMult} on ${weapon.id}; enforcing 1.0x.`);
      }
    }

    this.stages = names.map((n) => ({ name: n, dur: Math.max(0.06, (rs[n] || 0.24) / mult) }));
    this.totalDur = this.stages.reduce((a, b) => a + b.dur, 0);
    this.elapsed = 0;
    this.stageIdx = 0;
    this.stageElapsed = 0;
    this.stage = this.stages[0].name;
    this.stageDur = this.stages[0].dur;
    this.isEmpty = empty;
    this.chamberOnly = chOnly;
    this.slot = slotObj;
    this.weapon = weapon;
    this.committed = false;
    this.inspectTime = 0;

    // Stop any previous reload voice before starting a new one (1 voice per weapon reload)
    this.sound?.stopWeaponReload?.(weapon, 'local');
    const rlRes = !chOnly
      ? this.sound?.playWeaponSound?.(weapon, 'reload', { vol: 0.92, emitterId: 'local', isLocal: true })
      : 'skip';
    this._usingReloadBuffer = rlRes === 'buffer';

    if (!this._usingReloadBuffer) {
      if (chOnly) {
        this.sound?.playWeaponSound?.(weapon, 'bolt_pull', { vol: 0.9, emitterId: 'local', isLocal: true });
      } else if (this.stage === 'TILT_OUT') {
        // Soft movement foley on tilt; mag_out click fires cleanly on MAG_OUT entry
        this.sound?.playWeaponSound?.(weapon, 'equip', { vol: 0.28, emitterId: 'local', isLocal: true });
      } else {
        this.sound?.playWeaponSound?.(weapon, 'mag_out', { vol: 0.9, emitterId: 'local', isLocal: true });
      }
    }
    this.onNetEvent?.('reload_start', { weapon_id: weapon.id, weaponId: weapon.id, empty });
    this.onHudSync?.(this, slotObj);
    return true;
  }

  cancel(reason = 'cancel') {
    const vmToReset = this.activeVm;
    const armToReset = this.activeArmCtx;
    if (vmToReset) this.resetRigNodes(vmToReset);
    if (armToReset) this.resetHands(armToReset);
    if (!this.isActive()) {
      this._resetPose();
      return;
    }
    const s = this.slot;
    const w = this.weapon;
    this.stage = 'IDLE';
    this.stages = [];
    this.stageIdx = 0;
    this.elapsed = 0;
    this.stageElapsed = 0;
    this.stageDur = 0;
    this.totalDur = 0;
    this.slot = null;
    this.weapon = null;
    this.committed = false;
    this._usingReloadBuffer = false;
    this._resetPose();
    if (w) {
      this.sound?.stopWeaponReload?.(w, 'local');
      this.onNetEvent?.('reload_cancel', { weapon_id: w.id, weaponId: w.id, reason });
    }
    this.onHudSync?.(this, s);
  }

  _resetPose() {
    this._sp.px = 0;
    this._sp.py = 0;
    this._sp.pz = 0;
    this._sp.rx = 0;
    this._sp.ry = 0;
    this._sp.rz = 0;
    this._sp.tilt = 0;
    this._sp.camP = 0;
    this._sp.camR = 0;
  }

  _commit() {
    if (this.committed || !this.slot || !this.weapon) return;
    this.committed = true;
    if (!this.chamberOnly) {
      const cap = Math.max(0, this.weapon.magSize | 0);
      const curAmmo = Math.max(0, Math.min(cap, this.slot.ammo | 0));
      const curRes = Math.max(0, this.slot.res | 0);
      const need = Math.max(0, cap - curAmmo);
      const take = Math.min(need, curRes);
      this.slot.ammo = curAmmo + take;
      this.slot.res = curRes - take;
    }
    this.slot.needsChamber = false;
    this.onAmmoCommit?.(this.slot, this.weapon);
  }

  triggerInspect(weapon) {
    if (this.isActive() || !weapon) return;
    this.inspectTime = this.inspectDur;
    this.sound?.playWeaponSound?.(weapon, 'inspect', { vol: 0.75 });
  }

  update(dt, slotObj, activeWeapon = null) {
    const safeDt = Math.min(0.1, Math.max(0, Number.isFinite(dt) ? dt : 0));
    // Safety guard: auto-cancel if equipped weapon/slot changed mid-reload
    if (this.isActive() && activeWeapon && this.weapon && activeWeapon.id !== this.weapon.id) {
      this.cancel('weapon_mismatch');
    }
    const sp = this._sp;
    if (!this.isActive()) {
      if (this.inspectTime > 0) {
        this.inspectTime = Math.max(0, this.inspectTime - safeDt);
        const t = 1 - this.inspectTime / this.inspectDur;
        const s = Math.sin(t * Math.PI);
        sp.px = -0.05 * s;
        sp.py = 0.025 * s;
        sp.pz = -0.02 * s;
        sp.rx = 0.14 * s;
        sp.ry = 0.36 * Math.sin(t * Math.PI * 2);
        sp.rz = -0.45 * s;
        sp.tilt = 0.28 * s;
      } else {
        this._resetPose();
      }
      return sp;
    }

    const wid = this.weapon?.id || '';
    const spec = _lookupReloadSpec(wid);
    const tRot = spec.tiltRot || DEFAULT_RELOAD_SPEC.tiltRot;
    const tPos = spec.tiltPos || DEFAULT_RELOAD_SPEC.tiltPos;

    this.elapsed += safeDt;
    this.stageElapsed += safeDt;
    while (this.isActive() && this.stageElapsed >= this.stageDur) {
      this.stageElapsed -= this.stageDur;
      if (this.stage === 'MAG_IN' || this.stage === 'BOLT_RELEASE') this._commit();
      this.stageIdx++;
      if (this.stageIdx >= this.stages.length) {
        const w = this.weapon;
        const vmDone = this.activeVm;
        const armDone = this.activeArmCtx;
        this._commit();
        this.stage = 'IDLE';
        this.stages = [];
        this.stageIdx = 0;
        this.slot = null;
        this.weapon = null;
        this._usingReloadBuffer = false;
        this._resetPose();
        if (vmDone) this.resetRigNodes(vmDone);
        if (armDone) this.resetHands(armDone);
        if (w) {
          this.onNetEvent?.('reload_complete', { weapon_id: w.id, weaponId: w.id });
        }
        this.onHudSync?.(this, slotObj);
        return sp;
      }
      const next = this.stages[this.stageIdx];
      this.stage = next.name;
      this.stageDur = next.dur;
      if (!this._usingReloadBuffer) {
        if (next.name === 'MAG_OUT') this.sound?.playWeaponSound?.(this.weapon, 'mag_out', { vol: 0.92, emitterId: 'local', isLocal: true });
        else if (next.name === 'MAG_IN') this.sound?.playWeaponSound?.(this.weapon, 'mag_in', { vol: 0.95, emitterId: 'local', isLocal: true });
        else if (next.name === 'BOLT_PULL') this.sound?.playWeaponSound?.(this.weapon, 'bolt_pull', { vol: 0.9, emitterId: 'local', isLocal: true });
        else if (next.name === 'BOLT_RELEASE') this.sound?.playWeaponSound?.(this.weapon, 'bolt_release', { vol: 0.95, emitterId: 'local', isLocal: true });
      }
      this.onHudSync?.(this, slotObj);
    }

    // Smooth per-weapon viewmodel cant/shift curve aligned with physical mag & hand stages
    const rawP = this.stageDur > 0 ? Math.min(1, this.stageElapsed / this.stageDur) : 0;
    const ep = _easeInOutCubic(rawP);
    const eOut = _easeOutCubic(rawP);
    const bell = Math.sin(rawP * Math.PI);
    sp.px = 0; sp.py = 0; sp.pz = 0; sp.rx = 0; sp.ry = 0; sp.rz = 0; sp.tilt = 0; sp.camP = 0; sp.camR = 0;
    const boltCant = spec.boltCantRoll ?? -0.18;
    const camSlam = spec.camKickSlam ?? 0;
    const camBolt = spec.camKickBolt ?? 0;
    if (this.stage === 'TILT_OUT') {
      sp.px = tPos[0] * ep;
      sp.py = tPos[1] * ep;
      sp.pz = tPos[2] * ep;
      sp.rx = tRot[0] * ep;
      sp.ry = tRot[1] * ep;
      sp.rz = tRot[2] * ep;
      sp.tilt = 0.24 * ep;
      if (camSlam) sp.camR = -0.008 * ep;
    } else if (this.stage === 'MAG_OUT') {
      const dropPop = Math.sin(Math.min(1, rawP / 0.55) * Math.PI);
      sp.px = tPos[0];
      sp.py = tPos[1] - 0.022 * bell;
      sp.pz = tPos[2];
      sp.rx = tRot[0] + 0.055 * ep + (spec.useGravityArc ? 0.024 * dropPop : 0);
      sp.ry = tRot[1];
      sp.rz = tRot[2] + 0.065 * ep;
      sp.tilt = 0.24 + 0.05 * ep;
      if (camSlam) { sp.camR = -0.010; sp.camP = 0.006 * dropPop; }
    } else if (this.stage === 'MAG_SWAP') {
      sp.px = tPos[0];
      sp.py = tPos[1] - 0.026;
      sp.pz = tPos[2];
      sp.rx = tRot[0] + 0.065;
      sp.ry = tRot[1];
      sp.rz = tRot[2] + 0.08 + 0.045 * bell;
      sp.tilt = 0.29;
      if (camSlam) sp.camR = -0.010 + 0.003 * bell;
    } else if (this.stage === 'MAG_IN') {
      const slap = rawP > 0.68 ? Math.sin(((rawP - 0.68) / 0.32) * Math.PI) : 0;
      const w = this.isEmpty ? (1 - 0.45 * ep) : (1 - ep);
      sp.px = tPos[0] * w;
      sp.py = tPos[1] * w + (spec.magOvershootY ? 0.032 : 0.022) * slap;
      sp.pz = tPos[2] * w;
      sp.rx = tRot[0] * w + (spec.magOvershootY ? 0.075 : 0.05) * slap;
      sp.ry = tRot[1] * w;
      sp.rz = (tRot[2] + 0.06) * w - 0.045 * slap;
      sp.tilt = 0.24 * w;
      if (camSlam) { sp.camP = camSlam * slap; sp.camR = -0.010 * w + 0.008 * slap; }
    } else if (this.stage === 'BOLT_PULL') {
      const reach = _easeInOutCubic(rawP);
      const rackShake = rawP > 0.35 ? Math.sin(rawP * Math.PI * 6) * 0.003 * (spec.useGravityArc ? 1 : 0) : 0;
      sp.px = tPos[0] * 0.4 * (1 - reach) - 0.012 * bell;
      sp.py = tPos[1] * 0.35 + 0.014 * bell + rackShake;
      sp.pz = (spec.useGravityArc ? 0.042 : 0.036) * eOut;
      sp.rx = 0.065 * bell;
      sp.ry = 0.055 * bell;
      sp.rz = boltCant * bell;
      sp.tilt = 0.16 * bell;
      if (camBolt) { sp.camP = camBolt * 0.4 * bell; sp.camR = -0.007 * bell; }
    } else if (this.stage === 'BOLT_RELEASE') {
      const snap = 1 - ep;
      const slam = Math.sin(Math.min(1, rawP / 0.55) * Math.PI);
      const portBuzz = spec.portVibration && rawP < 0.45 ? Math.sin(rawP * Math.PI * 14) * (1 - rawP / 0.45) * 0.0055 : 0;
      sp.px = portBuzz * 0.7;
      sp.py = portBuzz * 0.5;
      sp.pz = -(spec.useGravityArc ? 0.026 : 0.020) * slam + 0.014 * snap;
      sp.rx = -(spec.useGravityArc ? 0.068 : 0.052) * slam + portBuzz * 1.4;
      sp.rz = (boltCant * 0.35) * snap + portBuzz * 1.8;
      sp.tilt = 0.06 * snap;
      if (camBolt) { sp.camP = -camBolt * slam; sp.camR = 0.005 * slam; }
    }

    this.onHudSync?.(this, slotObj);
    return sp;
  }

  resetRigNodes(vmRoot) {
    const rig = vmRoot?.userData?.rig;
    if (!rig) return;
    const keys = [
      'magMesh',
      'boltMesh',
      'slideMesh',
      'pumpMesh',
      'topCoverMesh',
      'breakBarrelMesh',
      'cylinderMesh',
      'warheadMesh',
      'foregripMesh',
    ];
    for (const k of keys) {
      const node = rig[k];
      if (!node) continue;
      if (node.userData?.restPos) node.position.copy(node.userData.restPos);
      if (node.userData?.restRot) node.rotation.copy(node.userData.restRot);
      node.visible = true;
    }
  }

  resetHands(armCtx, kick = 0) {
    if (!armCtx) return;
    const armL = armCtx.armL || armCtx.leftHand || null;
    const armR = armCtx.armR || armCtx.rightHand || null;
    const { gripL, gripR, hideLeftBase, ads = 0 } = armCtx;
    const adsOff = 0.012 * ads;
    if (armL) {
      const gL = gripL || [-0.004, -0.006, -0.22];
      armL.position.set(gL[0], gL[1] - adsOff, gL[2]);
      armL.rotation.set(0, 0, 0);
      armL.userData?.resetPose?.();
      if (hideLeftBase !== undefined) armL.visible = !hideLeftBase;
    }
    if (armR) {
      const gR = gripR || [-0.026, -0.084, 0.118, -0.05];
      armR.position.set(gR[0], gR[1] - adsOff, gR[2]);
      armR.rotation.set((gR[3] || 0) + kick * 0.025, 0, 0);
      armR.userData?.resetPose?.();
    }
  }

  _placeLeftPalm(armL, tx, ty, tz, aRx, aRy, aRz, wRx, wRy, wRz, adsOff) {
    const wrist = armL.userData?.wrist;
    const wPosX = wrist?.position?.x ?? DEFAULT_LEFT_WRIST_POS[0];
    const wPosY = wrist?.position?.y ?? DEFAULT_LEFT_WRIST_POS[1];
    const wPosZ = wrist?.position?.z ?? DEFAULT_LEFT_WRIST_POS[2];
    armL.rotation.set(aRx, aRy, aRz);
    if (wrist) wrist.rotation.set(wRx, wRy, wRz);
    _rotateXYZ(LEFT_PALM_LOCAL[0], LEFT_PALM_LOCAL[1], LEFT_PALM_LOCAL[2], wRx, wRy, wRz, this._palmOff);
    _rotateXYZ(
      this._palmOff.x + wPosX,
      this._palmOff.y + wPosY,
      this._palmOff.z + wPosZ,
      aRx, aRy, aRz,
      this._armOff
    );
    armL.position.set(tx - this._armOff.x, ty - this._armOff.y - adsOff, tz - this._armOff.z);
  }

  _applyHands(rig, spec, weapon, rawP, armCtx, kick = 0) {
    const armL = armCtx.armL || armCtx.leftHand || null;
    const armR = armCtx.armR || armCtx.rightHand || null;
    const { gripL, gripR, hideLeftBase, ads = 0 } = armCtx;
    if (!armL && !armR) return;
    const adsOff = 0.012 * ads;
    const isPistol = weapon?.category === 'hg' || !!spec.slideLock;
    const gL = gripL || (isPistol ? [0.004, -0.056, 0.09] : [-0.004, -0.006, -0.2]);
    const gR = gripR || (isPistol ? [-0.028, -0.084, 0.102, -0.08] : [-0.026, -0.084, 0.118, -0.05]);

    if (!this.isActive()) {
      this.resetHands(armCtx, kick);
      return;
    }

    const eOut = _easeOutCubic(rawP);
    const eIn = _easeInCubic(rawP);
    const ep = _easeInOutCubic(rawP);
    const bell = Math.sin(rawP * Math.PI);

    // Reveal left support hand during reload even on one-handed pistols (restored to !hideLeftBase on completion/cancel)
    if (armL) {
      armL.visible = true;
      const wrist = armL.userData?.wrist;
      const wPosX = wrist?.position?.x ?? DEFAULT_LEFT_WRIST_POS[0];
      const wPosY = wrist?.position?.y ?? DEFAULT_LEFT_WRIST_POS[1];
      const wPosZ = wrist?.position?.z ?? DEFAULT_LEFT_WRIST_POS[2];

      // Compute idle palm center in viewmodelRoot space (prefers live foregripSocket when present, e.g., mp5_foregrip)
      const fgp = rig.foregripSocket?.position;
      if (fgp && !hideLeftBase) {
        this._idlePalm.x = fgp.x;
        this._idlePalm.y = fgp.y;
        this._idlePalm.z = fgp.z;
      } else {
        this._idlePalm.x = gL[0] + wPosX + LEFT_PALM_LOCAL[0];
        this._idlePalm.y = gL[1] + wPosY + LEFT_PALM_LOCAL[1];
        this._idlePalm.z = gL[2] + wPosZ + LEFT_PALM_LOCAL[2];
      }

      // Exact live mag contact point (uses real magSocket + magMesh displacement from restPos)
      const mb = spec.magHandBias || DEFAULT_RELOAD_SPEC.magHandBias;
      const ms = rig.magSocket?.position || rig.magMesh?.userData?.restPos || { x: 0, y: -0.05, z: 0 };
      const mr = rig.magMesh?.userData?.restPos || { x: 0, y: 0, z: 0 };
      const mdx = rig.magMesh ? rig.magMesh.position.x - mr.x : 0;
      const mdy = rig.magMesh ? rig.magMesh.position.y - mr.y : 0;
      const mdz = rig.magMesh ? rig.magMesh.position.z - mr.z : 0;
      const magBaseX = ms.x + mb[0];
      const magBaseY = ms.y + mb[1];
      const magBaseZ = ms.z + mb[2];
      this._magWorld.x = magBaseX + mdx;
      this._magWorld.y = magBaseY + mdy;
      this._magWorld.z = magBaseZ + mdz;

      // Exact live bolt/slide contact point (uses real boltSocket + bolt/slide displacement from restPos)
      const bb = spec.boltHandBias || DEFAULT_RELOAD_SPEC.boltHandBias;
      const activeBolt = rig.slideMesh || rig.boltMesh;
      const bs = rig.boltSocket?.position || activeBolt?.userData?.restPos || { x: 0, y: 0.025, z: 0 };
      const br = activeBolt?.userData?.restPos || { x: 0, y: 0, z: 0 };
      const bdx = activeBolt ? activeBolt.position.x - br.x : 0;
      const bdy = activeBolt ? activeBolt.position.y - br.y : 0;
      const bdz = activeBolt ? activeBolt.position.z - br.z : 0;
      const boltBaseX = bs.x + bb[0];
      const boltBaseY = bs.y + bb[1];
      const boltBaseZ = bs.z + bb[2];
      this._boltWorld.x = boltBaseX + bdx;
      this._boltWorld.y = boltBaseY + bdy;
      this._boltWorld.z = boltBaseZ + bdz;

      // If pistol left hand was hidden before reload, enter smoothly from below-left off-frame
      const entryX = hideLeftBase ? magBaseX - 0.08 : this._idlePalm.x;
      const entryY = hideLeftBase ? magBaseY - 0.24 : this._idlePalm.y;
      const entryZ = hideLeftBase ? magBaseZ + 0.06 : this._idlePalm.z;

      const t = this._targetPalm;
      if (this.stage === 'TILT_OUT') {
        t.x = entryX + (magBaseX - entryX) * ep;
        t.y = entryY + (magBaseY - entryY) * ep;
        t.z = entryZ + (magBaseZ - entryZ) * ep;
        this._placeLeftPalm(armL, t.x, t.y, t.z, -0.14 * ep, 0, 0.14 * ep, -0.22 * ep, 0, 0.16 * ep, adsOff);
      } else if (this.stage === 'MAG_OUT') {
        t.x = this._magWorld.x;
        t.y = this._magWorld.y;
        t.z = this._magWorld.z;
        const upBias = spec.topMount ? 0.16 * eIn : -0.18 * eIn;
        this._placeLeftPalm(armL, t.x, t.y, t.z, -0.14 + upBias, 0, 0.14 - 0.04 * eIn, -0.22 + upBias * 1.1, 0, 0.16 - 0.06 * eIn, adsOff);
      } else if (this.stage === 'MAG_SWAP') {
        const dipDir = spec.topMount ? 1 : -1;
        this._swapDip.x = this._magWorld.x - 0.055 * bell;
        this._swapDip.y = this._magWorld.y + dipDir * 0.095 * bell;
        this._swapDip.z = this._magWorld.z + 0.04 * bell;
        const wDip = spec.topMount ? 0.26 * bell : -0.28 * bell;
        this._placeLeftPalm(
          armL,
          this._swapDip.x, this._swapDip.y, this._swapDip.z,
          -0.24 - 0.10 * bell, 0, 0.10,
          -0.34 + wDip, 0, 0.12,
          adsOff
        );
      } else if (this.stage === 'MAG_IN') {
        const hasBoltNext = this.isEmpty;
        if (!hasBoltNext && rawP > 0.72) {
          // Tactical reload: seat tap then blend smoothly back to idle grip / off-frame for pistols
          const retW = _easeInOutCubic((rawP - 0.72) / 0.28);
          t.x = magBaseX + (entryX - magBaseX) * retW;
          t.y = magBaseY + (entryY - magBaseY) * retW;
          t.z = magBaseZ + (entryZ - magBaseZ) * retW;
          const iw = 1 - retW;
          this._placeLeftPalm(armL, t.x, t.y, t.z, -0.06 * iw, 0, 0.14 * iw, -0.08 * iw, 0, 0.16 * iw, adsOff);
        } else {
          const slap = rawP > 0.65 ? Math.sin(((rawP - 0.65) / 0.35) * Math.PI) : 0;
          t.x = this._magWorld.x;
          t.y = this._magWorld.y + slap * 0.018;
          t.z = this._magWorld.z;
          this._placeLeftPalm(
            armL, t.x, t.y, t.z,
            -0.24 * (1 - eOut) - 0.12 * eOut + 0.12 * slap, 0, 0.12 + 0.05 * slap,
            -0.32 * (1 - eOut) - 0.18 * eOut + 0.22 * slap, 0, 0.14 + 0.10 * slap,
            adsOff
          );
        }
      } else if (this.stage === 'BOLT_PULL') {
        const srcX = this.chamberOnly ? entryX : magBaseX;
        const srcY = this.chamberOnly ? entryY : magBaseY;
        const srcZ = this.chamberOnly ? entryZ : magBaseZ;
        if (rawP < 0.3) {
          const w = _easeInOutCubic(rawP / 0.3);
          t.x = srcX + (this._boltWorld.x - srcX) * w;
          t.y = srcY + (this._boltWorld.y - srcY) * w;
          t.z = srcZ + (this._boltWorld.z - srcZ) * w;
          this._placeLeftPalm(armL, t.x, t.y, t.z, -0.10 * (1 - w) + 0.06 * w, -0.12 * w, 0.14, -0.14 * (1 - w) + 0.08 * w, -0.16 * w, 0.16, adsOff);
        } else {
          t.x = this._boltWorld.x;
          t.y = this._boltWorld.y;
          t.z = this._boltWorld.z;
          const rackP = (rawP - 0.3) / 0.7;
          const arch = Math.sin(rackP * Math.PI);
          this._placeLeftPalm(armL, t.x, t.y, t.z, 0.06 + 0.08 * arch, -0.12, 0.14, 0.08 + 0.12 * arch, -0.16, 0.18, adsOff);
        }
      } else if (this.stage === 'BOLT_RELEASE') {
        if (rawP < 0.32) {
          t.x = this._boltWorld.x;
          t.y = this._boltWorld.y;
          t.z = this._boltWorld.z;
          this._placeLeftPalm(armL, t.x, t.y, t.z, 0.05, -0.12, 0.14, 0.08, -0.14, 0.16, adsOff);
        } else {
          const w = _easeInOutCubic((rawP - 0.32) / 0.68);
          const iw = 1 - w;
          t.x = boltBaseX + (entryX - boltBaseX) * w;
          t.y = boltBaseY + (entryY - boltBaseY) * w;
          t.z = boltBaseZ + (entryZ - boltBaseZ) * w;
          this._placeLeftPalm(armL, t.x, t.y, t.z, 0.05 * iw, -0.12 * iw, 0.14 * iw, 0.08 * iw, -0.14 * iw, 0.16 * iw, adsOff);
        }
      }
    }

    // Right arm locked solidly on grip with subtle dynamic counter-roll during tilt/mag/bolt
    if (armR) {
      let rwRoll = 0;
      let rwPitch = 0;
      if (this.stage === 'TILT_OUT') { rwRoll = -0.14 * ep; rwPitch = 0.06 * ep; }
      else if (this.stage === 'MAG_OUT' || this.stage === 'MAG_SWAP') { rwRoll = -0.16; rwPitch = 0.08; }
      else if (this.stage === 'MAG_IN') { rwRoll = -0.16 * (1 - ep); rwPitch = 0.08 * (1 - ep) - 0.05 * bell; }
      else if (this.stage === 'BOLT_PULL') { rwRoll = 0.12 * bell; rwPitch = 0.05 * bell; }
      else if (this.stage === 'BOLT_RELEASE') { rwRoll = 0.06 * (1 - ep); rwPitch = -0.04 * bell; }
      armR.position.set(gR[0], gR[1] - adsOff, gR[2]);
      armR.rotation.set((gR[3] || 0) + kick * 0.025, 0, 0);
      if (armR.userData?.wrist) armR.userData.wrist.rotation.set(rwPitch, 0, rwRoll);
    }
  }

  applyToRig(vmRoot, weapon, kick = 0, pump = 0, armCtx = null) {
    this.activeVm = vmRoot || null;
    if (armCtx) this.activeArmCtx = armCtx;
    const rig = vmRoot?.userData?.rig;
    if (!rig) {
      if (armCtx || this.activeArmCtx) this.resetHands(armCtx || this.activeArmCtx, kick);
      return;
    }

    const resetPart = (node) => {
      if (!node) return;
      if (node.userData?.restPos) node.position.copy(node.userData.restPos);
      if (node.userData?.restRot) node.rotation.copy(node.userData.restRot);
      node.visible = true;
    };

    const rawP = this.stageDur > 0 ? Math.min(1, this.stageElapsed / this.stageDur) : 0;
    const eOut = _easeOutCubic(rawP);
    const eIn = _easeInCubic(rawP);
    const bell = Math.sin(rawP * Math.PI);
    const wid = weapon?.id || vmRoot?.userData?.weaponId || '';
    const spec = _lookupReloadSpec(wid);
    const isPistol = weapon?.category === 'hg' || !!spec.slideLock;

    if (rig.magMesh) {
      resetPart(rig.magMesh);
      if (this.isActive() && !this.chamberOnly) {
        const [mx, my, mz] = spec.magAxis || DEFAULT_RELOAD_SPEC.magAxis;
        const mrx = spec.magRotX ?? 0;
        const mrz = spec.magRotZ ?? 0;
        const insX = spec.magInsertX ?? mx;
        const overY = spec.magOvershootY ?? 0;
        if (this.stage === 'TILT_OUT') {
          // Unlatch wiggle preparing the magazine to strip free
          rig.magMesh.rotation.x += mrx * 0.14 * eOut;
          rig.magMesh.rotation.z += mrz * 0.10 * eOut;
          rig.magMesh.position.y += (my < 0 ? -0.009 : 0.009) * eOut;
        } else if (this.stage === 'MAG_OUT') {
          const dropT = spec.useGravityArc ? (rawP * rawP) : eIn;
          rig.magMesh.position.x += mx * eIn;
          rig.magMesh.position.y += my * dropT;
          rig.magMesh.position.z += mz * eIn;
          rig.magMesh.rotation.x += mrx * dropT;
          rig.magMesh.rotation.z += mrz * eIn;
        } else if (this.stage === 'MAG_SWAP') {
          rig.magMesh.position.x += insX;
          rig.magMesh.position.y += my + (spec.magSwapDipY || 0) * bell;
          rig.magMesh.position.z += mz;
          rig.magMesh.rotation.x += mrx * 0.85;
          rig.magMesh.rotation.z += mrz * 0.4;
          // Hide spent mag briefly at bottom/top of swap to prevent double-mag / camera clip
          if (spec.hideDuringSwap && rawP > 0.12 && rawP < 0.84) {
            rig.magMesh.visible = false;
          }
        } else if (this.stage === 'MAG_IN') {
          const rem = 1 - eOut;
          const seatBump = overY > 0 ? Math.sin(Math.min(1, Math.max(0, (rawP - 0.62) / 0.34)) * Math.PI) * overY : 0;
          rig.magMesh.position.x += insX * rem;
          rig.magMesh.position.y += my * rem + seatBump;
          rig.magMesh.position.z += mz * rem;
          rig.magMesh.rotation.x += mrx * 0.78 * rem;
          rig.magMesh.rotation.z += mrz * 0.35 * rem;
        }
      }
    }

    if (rig.boltMesh) {
      resetPart(rig.boltMesh);
      const kickZ = kick * 0.035;
      const bZ = spec.boltAxis?.[2] ?? 0.065;
      rig.boltMesh.position.z += kickZ;
      if (this.isActive()) {
        if (this.stage === 'BOLT_PULL') rig.boltMesh.position.z += bZ * eOut;
        else if (this.stage === 'BOLT_RELEASE') rig.boltMesh.position.z += bZ * (1 - eIn);
      }
    }

    if (rig.slideMesh) {
      resetPart(rig.slideMesh);
      const sZ = spec.slideZ ?? 0.048;
      rig.slideMesh.position.z += kick * 0.042;
      if (this.isActive()) {
        const holdOpen = isPistol && this.isEmpty && (
          this.stage === 'TILT_OUT' || this.stage === 'MAG_OUT' || this.stage === 'MAG_SWAP' || this.stage === 'MAG_IN'
        );
        if (holdOpen) {
          rig.slideMesh.position.z += sZ;
        } else if (this.stage === 'BOLT_PULL') {
          rig.slideMesh.position.z += isPistol && this.isEmpty ? sZ : sZ * eOut;
        } else if (this.stage === 'BOLT_RELEASE') {
          rig.slideMesh.position.z += sZ * (1 - eIn);
        }
      }
    }

    if (rig.pumpMesh) {
      resetPart(rig.pumpMesh);
      rig.pumpMesh.position.z += pump * 0.085;
    }

    if (rig.topCoverMesh) {
      resetPart(rig.topCoverMesh);
      if (this.isActive() && weapon?.category === 'lmg') {
        if (this.stage === 'TILT_OUT') rig.topCoverMesh.rotation.x -= 0.18 * eOut;
        else if (this.stage === 'MAG_OUT') rig.topCoverMesh.rotation.x -= 0.18 + 0.67 * eOut;
        else if (this.stage === 'MAG_SWAP' || this.stage === 'MAG_IN') rig.topCoverMesh.rotation.x -= 0.85;
        else if (this.stage === 'BOLT_PULL') rig.topCoverMesh.rotation.x -= 0.85 * (1 - eIn);
      }
    }

    if (rig.breakBarrelMesh) {
      resetPart(rig.breakBarrelMesh);
      if (this.isActive() && weapon?.reloadType === 'break_action') {
        const openAngle = spec.breakOpenRx ?? -0.65;
        if (this.stage === 'TILT_OUT') {
          rig.breakBarrelMesh.rotation.x += openAngle * 0.2 * eOut;
        } else if (this.stage === 'MAG_OUT') {
          rig.breakBarrelMesh.rotation.x += openAngle * (0.2 + 0.8 * eOut);
        } else if (this.stage === 'MAG_SWAP') {
          rig.breakBarrelMesh.rotation.x += openAngle;
        } else if (this.stage === 'MAG_IN') {
          if (!this.isEmpty) {
            const closeT = rawP > 0.65 ? _easeInOutCubic((rawP - 0.65) / 0.35) : 0;
            rig.breakBarrelMesh.rotation.x += openAngle * (1 - closeT);
          } else {
            rig.breakBarrelMesh.rotation.x += openAngle;
          }
        } else if (this.stage === 'BOLT_PULL' || this.stage === 'BOLT_RELEASE') {
          const tClose = this.stage === 'BOLT_RELEASE' ? eIn : 0;
          rig.breakBarrelMesh.rotation.x += openAngle * (1 - tClose);
        }
      }
    }

    if (rig.cylinderMesh) {
      resetPart(rig.cylinderMesh);
      if (this.isActive()) {
        const swingX = spec.cylinderSwingX ?? -0.028;
        const spinZ = spec.cylinderSpinZ ?? Math.PI * 0.8;
        if (this.stage === 'TILT_OUT') {
          rig.cylinderMesh.position.x += swingX * 0.2 * eOut;
        } else if (this.stage === 'MAG_OUT') {
          rig.cylinderMesh.position.x += swingX * (0.2 + 0.8 * eOut);
        } else if (this.stage === 'MAG_SWAP') {
          rig.cylinderMesh.position.x += swingX;
          rig.cylinderMesh.rotation.z += bell * spinZ;
        } else if (this.stage === 'MAG_IN') {
          const closeT = !this.isEmpty && rawP > 0.65 ? _easeInOutCubic((rawP - 0.65) / 0.35) : 0;
          rig.cylinderMesh.position.x += swingX * (1 - closeT);
        } else if (this.stage === 'BOLT_PULL') {
          rig.cylinderMesh.position.x += swingX;
        } else if (this.stage === 'BOLT_RELEASE') {
          rig.cylinderMesh.position.x += swingX * (1 - eIn);
        }
      }
    }

    if (rig.warheadMesh) {
      resetPart(rig.warheadMesh);
      if (this.isActive() && this.stage === 'MAG_IN') {
        rig.warheadMesh.position.z -= 0.14 * (1 - eOut);
      }
    }

    // Drive left & right viewmodel hands synced directly to live mag/bolt/slide displacements
    const ctx = armCtx || this.activeArmCtx;
    if (ctx) {
      this._applyHands(rig, spec, weapon, rawP, ctx, kick);
    }
  }
}

export function getReloadTimeline(weapon) {
  const wid = weapon?.id || '';
  const spec = _lookupReloadSpec(wid);
  const rs = _resolveStageDurations(weapon);
  const tactical = ['TILT_OUT', 'MAG_OUT', 'MAG_SWAP', 'MAG_IN'].reduce((a, k) => a + (rs[k] || 0), 0);
  const empty = RELOAD_STAGE_ORDER.reduce((a, k) => a + (rs[k] || 0), 0);
  return {
    reloadType: weapon?.reloadType || 'magazine',
    alwaysChamber: !!weapon?.alwaysChamber,
    stages: { ...rs },
    tacticalTotalSec: +tactical.toFixed(3),
    emptyTotalSec: +empty.toFixed(3),
    spec,
  };
}
