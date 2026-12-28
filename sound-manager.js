// Yardline — Modular Web Audio Sound Manager
// Strict canonical weapon-name-only firing assets (./sounds/<weapon>.wav & dist/sounds/<weapon>.wav),
// per-weapon reload resolution (<weapon>_reload.wav -> reload_<weapon>.wav -> reload.wav),
// per-weapon cooldown/rate-limit gates, active-voice caps with tail-stealing for high-RPM weapons,
// non-blocking 404/decode diagnostics, and Web Audio synthesis fallback.
import { getWeaponById } from './weapons-catalog.js';

// Per-weapon procedural Web Audio signatures: [bodyFreq, lowpassHz, crackHz, vol, tailSec, actionHz, wave]
export const WEAPON_SOUND_PROFILES = Object.freeze({
  // 7 New Weapons (distinct silhouettes & transients)
  scar_h:       [92,  760,  1520, 1.24, 0.27, 1750, 'sawtooth'],
  aug_a3:       [142, 1180, 2150, 0.90, 0.17, 2550, 'sine'],
  tar21:        [152, 1280, 2380, 0.94, 0.16, 2800, 'triangle'],
  five_seven:   [215, 1720, 2950, 0.60, 0.11, 3400, 'triangle'],
  glock18:      [182, 1540, 2520, 0.54, 0.09, 3150, 'sine'],
  p90:          [175, 1680, 2650, 0.58, 0.10, 3250, 'triangle'],
  uzi:          [160, 1760, 2780, 0.57, 0.095, 3300, 'sawtooth'],
  // 8 Legacy Weapons
  m4a1:         [145, 1150, 2200, 0.90, 0.18, 2700, 'sine'],
  ak47:         [118, 840,  1580, 1.12, 0.24, 1900, 'sawtooth'],
  famas:        [150, 1200, 2000, 0.85, 0.16, 2400, 'sine'],
  m249:         [104, 930,  1480, 0.88, 0.17, 1600, 'sawtooth'],
  usp45:        [180, 1380, 2280, 0.52, 0.10, 3000, 'sine'],
  desert_eagle: [84,  780,  1380, 1.26, 0.34, 1700, 'sawtooth'],
  mp5:          [140, 1300, 2100, 0.64, 0.12, 2600, 'sine'],
  mac10:        [165, 1900, 2900, 0.55, 0.09, 3200, 'triangle'],
});

// Strict canonical asset filename basenames (15-weapon roster -> ./sounds/<name>.wav)
export const CANONICAL_SOUND_NAMES = Object.freeze({
  m4a1: 'm4a1',
  ak47: 'ak47',
  famas: 'famas',
  m249: 'negev',
  usp45: 'usp-s',
  desert_eagle: 'deagle',
  mp5: 'mp5',
  mac10: 'mac-10',
  scar_h: 'scare-h',
  aug_a3: 'aug',
  tar21: 'tar',
  five_seven: 'fiveseven',
  glock18: 'glock-10',
  p90: 'p90',
  uzi: 'mini-uzi',
});

export const CANONICAL_WEAPON_SOUND_FILES = Object.freeze(
  Object.values(CANONICAL_SOUND_NAMES).map((name) => `${name}.wav`)
);

export const SOUND_ID_ALIASES = Object.freeze({
  'scare-h': 'scar_h', scare_h: 'scar_h', scarre_h: 'scar_h', 'scarre-h': 'scar_h', scarh: 'scar_h',
  aug: 'aug_a3',
  tar: 'tar21', 'tar-21': 'tar21', tar_21: 'tar21', tavor: 'tar21',
  fiveseven: 'five_seven', 'five-seven': 'five_seven',
  'glock-10': 'glock18', glock10: 'glock18', glock: 'glock18', 'glock-18': 'glock18', glock_10: 'glock18', glock_18: 'glock18', hg_glock18: 'glock18',
  'mini-uzi': 'uzi', mini_uzi: 'uzi',
  negev: 'm249',
  'usp-s': 'usp45', usp: 'usp45',
  deagle: 'desert_eagle',
  'mac-10': 'mac10',
});

export const KNOWN_SOUND_IDS = Object.freeze([
  // 15 canonical weapon-name-only firing assets
  'm4a1', 'ak47', 'famas', 'negev', 'usp-s', 'deagle', 'mp5', 'mac-10',
  'scare-h', 'aug', 'tar', 'fiveseven', 'glock-10', 'p90', 'mini-uzi',
  // Shared reload + foley/UI/round event IDs
  'reload', 'mag_out', 'mag_in', 'bolt_pull', 'bolt_release', 'equip', 'inspect', 'dry',
  'pickup', 'drop', 'footstep', 'hit', 'headshot', 'heal', 'hurt',
  'heavy_thud', 'gear_clink', 'shell_drop', 'ads_in', 'ads_out',
  'melee_swing', 'melee_hit', 'freeze_tick', 'freeze_go', 'round_start', 'round_end', 'br_elim', 'elimination',
  'ui_click', 'ui_buy', 'ui_error',
]);

// High-RPM weapons get tighter per-weapon voice caps and crisp tail-stealing fades
export const HIGH_RPM_ASSET_NAMES = Object.freeze(new Set(['p90', 'mini-uzi', 'negev', 'mac-10']));

// Explicit per-weapon fire audio rate-limit & voice-cap table (ms / concurrent voices)
export const WEAPON_AUDIO_LIMITS = Object.freeze({
  'mac-10':   Object.freeze({ minGapMs: 47, maxVoices: 2, fadeSec: 0.012, maxShotTailSec: 0.24 }),
  'mini-uzi': Object.freeze({ minGapMs: 53, maxVoices: 2, fadeSec: 0.014, maxShotTailSec: 0.26 }),
  p90:        Object.freeze({ minGapMs: 57, maxVoices: 2, fadeSec: 0.014, maxShotTailSec: 0.26 }),
  negev:      Object.freeze({ minGapMs: 64, maxVoices: 2, fadeSec: 0.016, maxShotTailSec: 0.30 }),
  famas:      Object.freeze({ minGapMs: 56, maxVoices: 3, fadeSec: 0.015, maxShotTailSec: 0.36 }),
  m4a1:       Object.freeze({ minGapMs: 64, maxVoices: 3, fadeSec: 0.015, maxShotTailSec: 0.42 }),
  mp5:        Object.freeze({ minGapMs: 64, maxVoices: 3, fadeSec: 0.015, maxShotTailSec: 0.34 }),
  tar:        Object.freeze({ minGapMs: 65, maxVoices: 3, fadeSec: 0.015, maxShotTailSec: 0.42 }),
  aug:        Object.freeze({ minGapMs: 70, maxVoices: 3, fadeSec: 0.016, maxShotTailSec: 0.44 }),
  ak47:       Object.freeze({ minGapMs: 85, maxVoices: 3, fadeSec: 0.016, maxShotTailSec: 0.50 }),
  'scare-h':  Object.freeze({ minGapMs: 85, maxVoices: 3, fadeSec: 0.016, maxShotTailSec: 0.52 }),
  fiveseven:  Object.freeze({ minGapMs: 85, maxVoices: 2, fadeSec: 0.014, maxShotTailSec: 0.34 }),
  'usp-s':    Object.freeze({ minGapMs: 90, maxVoices: 2, fadeSec: 0.014, maxShotTailSec: 0.34 }),
  'glock-10': Object.freeze({ minGapMs: 105, maxVoices: 2, fadeSec: 0.014, maxShotTailSec: 0.32 }),
  deagle:     Object.freeze({ minGapMs: 155, maxVoices: 2, fadeSec: 0.018, maxShotTailSec: 0.65 }),
});

const DEFAULT_EXTS = Object.freeze(['wav']);
const DEFAULT_MAX_VOICES = 14;
const DEFAULT_MAX_SHOT_VOICES = 10;
const DEFAULT_MAX_SHOT_VOICES_PER_WEAPON = 3;
const DEFAULT_MAX_HIGH_RPM_VOICES_PER_WEAPON = 2;
const DEFAULT_MAX_RELOAD_VOICES_PER_WEAPON = 1;
const DEFAULT_NON_LOCAL_WEAPON_GAP_MS = 35;

function _nowMs() {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}

function _normalizeBase(base) {
  let s = String(base || '').trim();
  if (!s) return './sounds/';
  s = s.replace(/\/dist\/dist\//gi, '/dist/').replace(/^\.\/\.\//, './');
  return s.endsWith('/') ? s : `${s}/`;
}

function _canonicalResolvedKey(base) {
  try {
    if (globalThis.location?.href) {
      return new URL(base, globalThis.location.href).href;
    }
  } catch {}
  return base;
}

function _detectDefaultBases() {
  const candidates = [];
  const seenResolved = new Set();
  const push = (b) => {
    const n = _normalizeBase(b);
    const abs = _canonicalResolvedKey(n);
    if (!seenResolved.has(abs)) {
      seenResolved.add(abs);
      candidates.push(n);
    }
  };
  try {
    const loc = globalThis.location;
    if (loc && typeof loc.pathname === 'string') {
      const p = loc.pathname.toLowerCase();
      if (p.includes('/yardline')) {
        push('../sounds/');
        push('./sounds/');
      } else if (p.includes('/dist/')) {
        push('./sounds/');
      } else {
        push('./sounds/');
        push('./dist/sounds/');
      }
    }
  } catch {}
  try {
    if (typeof import.meta?.url === 'string' && /^https?:|^file:/i.test(import.meta.url)) {
      const modUrl = new URL(import.meta.url);
      const rel = new URL('../sounds/', modUrl);
      const relPath = rel.pathname.replace(/\/dist\/dist\//gi, '/dist/');
      if (globalThis.location && rel.origin === globalThis.location.origin) {
        push(relPath);
      } else {
        push(rel.href);
      }
    }
  } catch {}
  if (!candidates.length) {
    push('./sounds/');
    push('./dist/sounds/');
  }
  return candidates;
}

function _stripExt(filename) {
  return String(filename || '').replace(/\.(wav|ogg|mp3|webm|m4a)$/i, '');
}

export class SoundManager {
  constructor(opts = {}) {
    this.ctx = null;
    this.out = null;
    this.duckBus = null;
    this.echo = null;
    this.noise = null;
    this.masterVol = 0.8;
    this.sfxVol = 1.0;
    this.muted = false;
    this.maxVoices = Math.max(4, Math.min(32, opts.maxVoices ?? DEFAULT_MAX_VOICES));
    this.maxShotVoices = Math.max(2, Math.min(this.maxVoices, opts.maxShotVoices ?? DEFAULT_MAX_SHOT_VOICES));
    this.maxReloadVoicesPerWeapon = DEFAULT_MAX_RELOAD_VOICES_PER_WEAPON;
    this.nonLocalWeaponGapMs = Math.max(0, Number(opts.nonLocalWeaponGapMs ?? DEFAULT_NON_LOCAL_WEAPON_GAP_MS));
    this.buffers = new Map();
    this._manifestMap = new Map(); // normalized key -> resolved URL
    this._missingUrls = new Set();
    this._warnedUrls = new Set();
    this._pendingUrls = new Map(); // URL -> Promise<AudioBuffer|null>
    this._basePaths = Array.isArray(opts.basePaths) && opts.basePaths.length
      ? opts.basePaths.map(_normalizeBase)
      : _detectDefaultBases();
    this._activeBase = null;
    this._manifestLoaded = false;
    this._manifestPromise = null;
    this._probeMissing = opts.probeMissing !== undefined ? !!opts.probeMissing : true;
    this._extensions = [...DEFAULT_EXTS];

    // Active voice & rate-limit tracking
    this.voices = 0; // logical active voices (1 shot = 1 voice even when synth fallback layers nodes)
    this._activeVoices = []; // Array<VoiceEntry> ordered oldest -> newest
    this._lastFireAt = new Map(); // emitter+weapon -> timestamp ms
    this._lastNonLocalWeaponFireAt = new Map(); // assetName -> timestamp ms
    this._throttledShots = 0;
    this._stolenVoices = 0;
    this._replacedReloads = 0;
    this._voiceSeq = 0;

    this.lastHttpStatus = new Map();
    this.lastErrors = [];
  }

  _recordDiag(url, stage, status, message) {
    if (status !== undefined && status !== null) {
      this.lastHttpStatus.set(url, status);
    }
    const isWarnable = stage === 'decode' || stage === 'http' || stage === 'fetch';
    if (isWarnable) {
      const warnKey = `${stage}:${url}`;
      if (!this._warnedUrls.has(warnKey)) {
        this._warnedUrls.add(warnKey);
        this.lastErrors.push({ url, stage, status: status ?? null, message: String(message || '') });
        if (this.lastErrors.length > 30) this.lastErrors.shift();
        try {
          console.warn(`[SoundManager] ${stage} ${status === 404 ? '404' : 'failure'} for ${url}${status && status !== 404 ? ` (HTTP ${status})` : ''}: ${message}`);
        } catch {}
      }
    }
  }

  attach(ctx, out, duckBus, echo, noise) {
    this.ctx = ctx || null;
    this.out = out || null;
    this.duckBus = duckBus || out || null;
    this.echo = echo || null;
    this.noise = noise || null;
    this._applyGain();
    if (this.ctx && !this._manifestPromise && typeof globalThis.fetch === 'function') {
      this.discoverSounds().catch(() => {});
    }
  }

  setBasePaths(paths) {
    if (!Array.isArray(paths) || !paths.length) return;
    this._basePaths = paths.map(_normalizeBase);
    this._activeBase = null;
    this._manifestLoaded = false;
    this._manifestPromise = null;
    this._missingUrls.clear();
    this._warnedUrls.clear();
  }

  enableLazyProbes(flag = true) {
    this._probeMissing = !!flag;
  }

  setMaxVoices(n) {
    this.maxVoices = Math.max(4, Math.min(32, Number(n) || DEFAULT_MAX_VOICES));
    this.maxShotVoices = Math.max(2, Math.min(this.maxVoices, DEFAULT_MAX_SHOT_VOICES));
  }

  _applyGain() {
    if (this.out && this.ctx && this.out.gain) {
      const target = this.muted ? 0 : this.masterVol;
      this.out.gain.setValueAtTime(target, this.ctx.currentTime);
    }
  }

  setVolumes(masterVol = 0.8, sfxVol = 1.0) {
    this.masterVol = Math.max(0, Math.min(1, Number(masterVol) || 0));
    this.sfxVol = Math.max(0, Math.min(1, Number(sfxVol) || 0));
    this._applyGain();
  }

  setMuted(flag) {
    this.muted = !!flag;
    this._applyGain();
    if (this.muted) {
      this.stopAllReloads();
      this.stopAllShots();
    }
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  isMuted() {
    return this.muted;
  }

  resume() {
    if (this.ctx && typeof this.ctx.resume === 'function' && this.ctx.state === 'suspended') {
      return this.ctx.resume().catch(() => {});
    }
    return Promise.resolve();
  }

  _normalizeKey(raw) {
    const key = String(raw || '').trim().toLowerCase();
    if (!key) return '';
    return Object.hasOwn(SOUND_ID_ALIASES, key) ? SOUND_ID_ALIASES[key] : key;
  }

  _resolveWeaponKey(weaponOrId) {
    const raw = typeof weaponOrId === 'string' ? weaponOrId : (weaponOrId?.id || '');
    return this._normalizeKey(raw);
  }

  resolveAssetName(weaponOrId) {
    const canon = this._resolveWeaponKey(weaponOrId);
    if (!canon) return '';
    return Object.hasOwn(CANONICAL_SOUND_NAMES, canon) ? CANONICAL_SOUND_NAMES[canon] : canon;
  }

  _getWeaponLimits(weaponOrId) {
    const w = typeof weaponOrId === 'string' ? getWeaponById(weaponOrId) : weaponOrId;
    const assetName = this.resolveAssetName(w || weaponOrId);
    if (Object.hasOwn(WEAPON_AUDIO_LIMITS, assetName)) {
      return WEAPON_AUDIO_LIMITS[assetName];
    }
    const rpm = Math.max(60, Number(w?.rpm) || 600);
    const isHighRpm = HIGH_RPM_ASSET_NAMES.has(assetName) || rpm >= 800;
    return {
      minGapMs: Math.max(46, Math.min(180, Math.round((60000 / rpm) * 0.85))),
      maxVoices: isHighRpm ? DEFAULT_MAX_HIGH_RPM_VOICES_PER_WEAPON : DEFAULT_MAX_SHOT_VOICES_PER_WEAPON,
      fadeSec: isHighRpm ? 0.014 : 0.016,
      maxShotTailSec: isHighRpm ? 0.28 : 0.45,
    };
  }

  _registerManifestEntries(base, data) {
    if (!data || typeof data !== 'object') return 0;
    if (typeof data.probeMissing === 'boolean') {
      this._probeMissing = data.probeMissing;
    }
    if (Array.isArray(data.extensions) && data.extensions.length) {
      const exts = data.extensions
        .map((e) => String(e || '').replace(/^\./, '').toLowerCase())
        .filter((e) => e === 'wav' || e === 'ogg' || e === 'mp3');
      if (exts.length) {
        this._extensions = ['wav', ...exts.filter((e) => e !== 'wav')];
      }
    }
    let added = 0;
    const files = data.files;
    const addEntry = (idKey, relFile) => {
      const cleanRel = String(relFile || '').trim().replace(/^\/+/, '');
      if (!cleanRel) return;
      const url = /^https?:\/\//i.test(cleanRel) ? cleanRel : `${base}${cleanRel}`;
      const rawTail = _stripExt(idKey).trim().toLowerCase();
      const tail = rawTail.includes('/') ? rawTail.slice(rawTail.lastIndexOf('/') + 1) : rawTail;
      if (!tail) return;
      this._manifestMap.set(tail, url);
      added++;
      const norm = this._normalizeKey(tail);
      if (norm && norm !== tail) this._manifestMap.set(norm, url);
      // Map canonical basename for weapon files (e.g. m249 -> negev)
      if (Object.hasOwn(CANONICAL_SOUND_NAMES, norm)) {
        this._manifestMap.set(CANONICAL_SOUND_NAMES[norm], url);
      }
      // Support optional manifest keys using <weapon>_fire -> <weapon>
      const fireMatch = tail.match(/^(.+)_fire$/);
      if (fireMatch) {
        const wNorm = this._normalizeKey(fireMatch[1]);
        const asset = Object.hasOwn(CANONICAL_SOUND_NAMES, wNorm) ? CANONICAL_SOUND_NAMES[wNorm] : fireMatch[1];
        if (asset && !this._manifestMap.has(asset)) this._manifestMap.set(asset, url);
      }
    };
    if (Array.isArray(files)) {
      for (const f of files) addEntry(f, f);
    } else if (files && typeof files === 'object') {
      for (const [k, v] of Object.entries(files)) addEntry(k, v);
    }
    return added;
  }

  async discoverSounds(opts = {}) {
    if (this._manifestPromise && !opts.force) return this._manifestPromise;
    if (typeof globalThis.fetch !== 'function') {
      this._manifestLoaded = true;
      return { ok: false, activeBase: null, manifestCount: 0 };
    }
    this._manifestPromise = (async () => {
      const bases = this._activeBase
        ? [this._activeBase, ...this._basePaths.filter((b) => b !== this._activeBase)]
        : this._basePaths;
      for (const base of bases) {
        const manifestUrl = `${base}manifest.json`;
        if (this._missingUrls.has(manifestUrl) && !opts.force) continue;
        try {
          const res = await globalThis.fetch(manifestUrl, { cache: 'no-cache' });
          if (!res || !res.ok) {
            this._missingUrls.add(manifestUrl);
            continue;
          }
          const ct = res.headers?.get?.('content-type') || '';
          if (ct && !ct.includes('json') && !ct.includes('text/plain')) {
            this._missingUrls.add(manifestUrl);
            continue;
          }
          const data = await res.json();
          this._activeBase = base;
          this._registerManifestEntries(base, data);
          this._manifestLoaded = true;
          return { ok: true, activeBase: base, manifestCount: this._manifestMap.size };
        } catch {
          this._missingUrls.add(manifestUrl);
        }
      }
      this._manifestLoaded = true;
      return { ok: false, activeBase: this._activeBase, manifestCount: this._manifestMap.size };
    })();
    return this._manifestPromise;
  }

  _buildCandidateUrls(keys, exts, allowDirectProbe) {
    const out = [];
    const seen = new Set();
    const push = (u) => {
      if (u && !seen.has(u)) {
        seen.add(u);
        out.push(u);
      }
    };
    // 1. Check manifest-registered URLs first (zero 404 guarantee)
    for (const k of keys) {
      if (!k) continue;
      if (this._manifestMap.has(k)) push(this._manifestMap.get(k));
      const norm = this._normalizeKey(k);
      if (norm && this._manifestMap.has(norm)) push(this._manifestMap.get(norm));
    }
    // 2. Direct candidate paths under ./sounds/ or dist/sounds/
    if (allowDirectProbe) {
      const bases = this._activeBase ? [this._activeBase] : this._basePaths;
      for (const base of bases) {
        for (const k of keys) {
          if (!k) continue;
          for (const ext of exts) push(`${base}${k}.${ext}`);
        }
      }
    }
    return out;
  }

  _candidates(weaponOrId, eventKey, _includeFallback = true, allowDirectProbe = this._probeMissing) {
    const asset = this.resolveAssetName(weaponOrId);
    const canon = this._resolveWeaponKey(weaponOrId);

    // Strict weapon-name-only firing assets: ./sounds/<canonical-name>.wav
    if (eventKey === 'fire' || eventKey === 'fire_suppressed') {
      const keys = asset ? [asset] : [];
      return this._buildCandidateUrls(keys, ['wav'], allowDirectProbe);
    }

    // Strict reload asset resolution: <weapon>_reload.wav -> reload_<weapon>.wav -> reload.wav
    if (eventKey === 'reload') {
      const keys = [];
      if (asset) {
        keys.push(`${asset}_reload`);
        keys.push(`reload_${asset}`);
      }
      keys.push('reload');
      return this._buildCandidateUrls(keys, ['wav'], allowDirectProbe);
    }

    // Secondary mechanical cues (mag_out, mag_in, bolt_pull, bolt_release, equip, dry, inspect):
    // resolve from manifest only unless explicitly opted in, avoiding unnecessary 404 spam.
    const keys = [];
    if (asset && eventKey) keys.push(`${asset}_${eventKey}`);
    if (canon && canon !== asset && eventKey) keys.push(`${canon}_${eventKey}`);
    if (eventKey) keys.push(eventKey);
    return this._buildCandidateUrls(keys, ['wav'], false);
  }

  _fetchAndDecode(url) {
    if (!url || !this.ctx || typeof globalThis.fetch !== 'function') return Promise.resolve(null);
    if (this.buffers.has(url)) return Promise.resolve(this.buffers.get(url));
    if (this._missingUrls.has(url)) return Promise.resolve(null);
    if (this._pendingUrls.has(url)) return this._pendingUrls.get(url);

    const p = (async () => {
      try {
        const res = await globalThis.fetch(url);
        if (!res || !res.ok) {
          this._recordDiag(url, 'http', res?.status ?? 0, `HTTP ${res?.status ?? 'error'}`);
          this._missingUrls.add(url);
          return null;
        }
        this.lastHttpStatus.set(url, res.status || 200);
        const ct = String(res.headers?.get?.('content-type') || '').toLowerCase();
        // Static servers sometimes return SPA index.html (text/html) with HTTP 200 for missing files
        if (ct.includes('text/html')) {
          this._recordDiag(url, 'http', 404, 'Unexpected text/html response (SPA fallback)');
          this._missingUrls.add(url);
          return null;
        }
        const arr = await res.arrayBuffer();
        if (!arr || !arr.byteLength || typeof this.ctx?.decodeAudioData !== 'function') {
          this._recordDiag(url, 'decode', res.status || 200, 'Empty audio buffer or missing decodeAudioData');
          this._missingUrls.add(url);
          return null;
        }
        let buf = null;
        try {
          buf = await this.ctx.decodeAudioData(arr.slice(0));
        } catch (decodeErr) {
          this._recordDiag(url, 'decode', res.status || 200, decodeErr?.message || 'Corrupt header or unsupported WAV encoding');
          this._missingUrls.add(url);
          return null;
        }
        if (!buf) {
          this._recordDiag(url, 'decode', res.status || 200, 'decodeAudioData returned null');
          this._missingUrls.add(url);
          return null;
        }
        this.buffers.set(url, buf);
        if (!this._activeBase) {
          for (const b of this._basePaths) {
            if (url.startsWith(b)) { this._activeBase = b; break; }
          }
        }
        return buf;
      } catch (err) {
        this._recordDiag(url, 'fetch', null, err?.message || 'Network fetch failed');
        this._missingUrls.add(url);
        return null;
      } finally {
        this._pendingUrls.delete(url);
      }
    })();

    this._pendingUrls.set(url, p);
    return p;
  }

  _lazyLoadFirstAvailable(urls) {
    if (!urls.length || !this.ctx || typeof globalThis.fetch !== 'function') return;
    for (const u of urls) {
      if (this.buffers.has(u)) return;
      if (this._pendingUrls.has(u)) return;
      if (!this._missingUrls.has(u)) {
        this._fetchAndDecode(u).then((buf) => {
          if (!buf) this._lazyLoadFirstAvailable(urls);
        });
        return;
      }
    }
  }

  preloadWeapon(weaponId, opts = {}) {
    const allowProbe = opts.probe ?? this._probeMissing;
    const events = opts.events || ['fire', 'reload'];
    for (const ev of events) {
      const urls = this._candidates(weaponId, ev, true, allowProbe);
      if (urls.length) this._lazyLoadFirstAvailable(urls);
    }
  }

  _findLoadedBuffer(urls) {
    for (const u of urls) {
      const buf = this.buffers.get(u);
      if (buf) return buf;
    }
    return null;
  }

  hasReloadBuffer(weaponOrId) {
    const urls = this._candidates(weaponOrId, 'reload', true, false);
    return !!this._findLoadedBuffer(urls.length ? urls : this._candidates(weaponOrId, 'reload', true, this._probeMissing));
  }

  // --- Voice Registry, Capping & Tail-Stealing ---

  _registerVoice(entry) {
    this._activeVoices.push(entry);
    this.voices = this._activeVoices.length;
    return entry;
  }

  _unregisterVoice(entry) {
    if (!entry || entry.cleaned) return;
    entry.cleaned = true;
    const idx = this._activeVoices.indexOf(entry);
    if (idx >= 0) this._activeVoices.splice(idx, 1);
    this.voices = this._activeVoices.length;
  }

  _stopVoice(entry, fadeSec = 0.014) {
    if (!entry || entry.stopping || entry.cleaned) return;
    entry.stopping = true;
    const t = this.ctx?.currentTime ?? 0;
    const safeFade = Math.max(0.004, fadeSec);
    try {
      if (entry.gainNode?.gain) {
        const g = entry.gainNode.gain;
        const cur = Math.max(0.0001, Number.isFinite(g.value) ? g.value : 0.0001);
        g.cancelScheduledValues?.(t);
        g.setValueAtTime(cur, t);
        g.linearRampToValueAtTime(0.0001, t + safeFade);
      }
      for (const s of entry.sources) {
        try {
          if (typeof s.stop === 'function') s.stop(t + safeFade + 0.004);
        } catch {}
      }
    } catch {}
    this._unregisterVoice(entry);
  }

  stopWeaponReload(weaponOrId = null, emitterId = null) {
    const asset = weaponOrId ? this.resolveAssetName(weaponOrId) : null;
    const targets = this._activeVoices.filter((v) => {
      if (v.kind !== 'reload') return false;
      if (emitterId && v.emitterId !== emitterId) return false;
      if (asset && v.assetName !== asset) return false;
      return true;
    });
    for (const v of targets) {
      this._replacedReloads++;
      this._stopVoice(v, 0.012);
    }
    return targets.length;
  }

  stopAllReloads() {
    const targets = this._activeVoices.filter((v) => v.kind === 'reload');
    for (const v of targets) {
      this._stopVoice(v, 0.01);
    }
    return targets.length;
  }

  stopAllShots() {
    const targets = this._activeVoices.filter((v) => v.kind === 'shot');
    for (const v of targets) {
      this._stopVoice(v, 0.01);
    }
    return targets.length;
  }

  _enforceShotVoiceCaps(assetName, isLocal, limits) {
    // 1. Per-weapon concurrent shot cap with tail-stealing on oldest voice for this weapon
    const weaponShots = this._activeVoices.filter((v) => v.kind === 'shot' && v.assetName === assetName);
    while (weaponShots.length >= limits.maxVoices) {
      // Prefer stealing an older non-local shot of the same weapon before stealing a local player shot
      const victimIdx = isLocal
        ? Math.max(0, weaponShots.findIndex((v) => !v.isLocal))
        : 0;
      const victim = weaponShots.splice(victimIdx >= 0 ? victimIdx : 0, 1)[0];
      if (!victim) break;
      this._stolenVoices++;
      this._stopVoice(victim, limits.fadeSec);
    }

    // 2. Global concurrent shot voice ceiling
    const allShots = this._activeVoices.filter((v) => v.kind === 'shot');
    while (allShots.length >= this.maxShotVoices) {
      const victimIdx = isLocal ? allShots.findIndex((v) => !v.isLocal) : 0;
      const victim = allShots.splice(victimIdx >= 0 ? victimIdx : 0, 1)[0];
      if (!victim) return false;
      this._stolenVoices++;
      this._stopVoice(victim, limits.fadeSec);
    }

    // 3. Global voice ceiling across shots + reloads + foley
    return this._ensureGlobalHeadroom(isLocal, limits.fadeSec);
  }

  _ensureGlobalHeadroom(protectLocal = false, fadeSec = 0.014) {
    while (this._activeVoices.length >= this.maxVoices) {
      // Steal order: foley -> non-local shot -> oldest shot (never steal an active reload unless last resort)
      let idx = this._activeVoices.findIndex((v) => v.kind === 'foley');
      if (idx < 0) idx = this._activeVoices.findIndex((v) => v.kind === 'shot' && !v.isLocal);
      if (idx < 0 && protectLocal) idx = this._activeVoices.findIndex((v) => v.kind === 'shot');
      if (idx < 0) idx = 0;
      const victim = this._activeVoices[idx];
      if (!victim) return false;
      if (protectLocal && victim.kind === 'reload' && !this._activeVoices.some((v) => v.kind !== 'reload')) {
        return false;
      }
      this._stolenVoices++;
      this._stopVoice(victim, fadeSec);
    }
    return true;
  }

  _checkFireRateGate(assetName, emitterId, isLocal, limits) {
    const now = _nowMs();
    const key = `${emitterId}:${assetName}`;
    const last = this._lastFireAt.get(key) ?? -Infinity;
    if (now - last < limits.minGapMs) {
      this._throttledShots++;
      return false;
    }
    // Space out rapid distant/bot bursts of the same weapon so simultaneous bots don't clip
    if (!isLocal && this.nonLocalWeaponGapMs > 0) {
      const lastGlobal = this._lastNonLocalWeaponFireAt.get(assetName) ?? -Infinity;
      if (now - lastGlobal < this.nonLocalWeaponGapMs) {
        this._throttledShots++;
        return false;
      }
      this._lastNonLocalWeaponFireAt.set(assetName, now);
    }
    this._lastFireAt.set(key, now);
    // Bound map growth in long sessions
    if (this._lastFireAt.size > 128) {
      const cutoff = now - 5000;
      for (const [k, ts] of this._lastFireAt.entries()) {
        if (ts < cutoff) this._lastFireAt.delete(k);
      }
    }
    return true;
  }

  _connectOutput(node, pan, send) {
    let end = node;
    if (pan && this.ctx.createStereoPanner) {
      end = this.ctx.createStereoPanner();
      end.pan.value = Math.max(-1, Math.min(1, pan));
      node.connect(end);
    }
    end.connect(this.duckBus || this.out);
    if (send && this.echo) end.connect(this.echo);
    return end;
  }

  _playBufferVoice(buf, opts = {}) {
    if (!this.ctx || !this.out || !buf || this.muted) return false;
    const {
      kind = 'foley',
      assetName = '',
      emitterId = 'local',
      isLocal = true,
      vol = 1,
      pan = 0,
      send = 0,
      vary = 0.03,
      maxDurSec = null,
    } = opts;

    const s = this.ctx.createBufferSource();
    const g = this.ctx.createGain();
    s.buffer = buf;
    const rate = vary ? (1 + (Math.random() * 2 - 1) * vary) : 1;
    s.playbackRate.value = rate;
    const t = this.ctx.currentTime;
    const baseGain = Math.max(0.0005, vol * this.sfxVol * (kind === 'shot' ? 0.78 : 0.85));
    g.gain.setValueAtTime(baseGain, t);
    s.connect(g);
    this._connectOutput(g, pan, send);

    const entry = this._registerVoice({
      id: ++this._voiceSeq,
      kind,
      assetName,
      emitterId,
      isLocal,
      startedAt: _nowMs(),
      sources: [s],
      gainNode: g,
      stopping: false,
      cleaned: false,
    });

    s.onended = () => this._unregisterVoice(entry);
    s.start(t);
    if (maxDurSec && buf.duration / rate > maxDurSec) {
      const fadeStart = Math.max(t + 0.02, t + maxDurSec - 0.04);
      g.gain.setValueAtTime(baseGain, fadeStart);
      g.gain.linearRampToValueAtTime(0.0001, t + maxDurSec);
      try { s.stop(t + maxDurSec + 0.005); } catch {}
    }
    return true;
  }

  // Internal node helpers that attach to a single logical VoiceEntry group (so 1 shot = 1 voice)
  _envGrouped(entry, src, node, vol, dur, at = 0) {
    const g = this.ctx.createGain();
    const t = this.ctx.currentTime + at;
    g.gain.setValueAtTime(Math.max(0.002, vol * this.sfxVol * 0.6), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + Math.max(0.01, dur));
    node.connect(g);
    g.connect(entry.gainNode);
    entry.sources.push(src);
    src.start(t);
    src.stop(t + Math.max(0.015, dur));
    return src;
  }

  _hissGrouped(entry, type, freq, vol, dur, at = 0) {
    if (!this.noise) return null;
    const s = this.ctx.createBufferSource();
    const q = this.ctx.createBiquadFilter();
    s.buffer = this.noise;
    q.type = type;
    q.frequency.value = freq;
    s.connect(q);
    return this._envGrouped(entry, s, q, vol, dur, at);
  }

  _toneGrouped(entry, type, fStart, fEnd, vol, dur, at = 0) {
    const s = this.ctx.createOscillator();
    const t = this.ctx.currentTime + at;
    s.type = type;
    s.frequency.setValueAtTime(Math.max(20, fStart), t);
    s.frequency.exponentialRampToValueAtTime(Math.max(20, fEnd), t + Math.max(0.01, dur));
    return this._envGrouped(entry, s, s, vol, dur, at);
  }

  _createLogicalVoice(kind, assetName, emitterId, isLocal, pan, send) {
    const masterGain = this.ctx.createGain();
    masterGain.gain.setValueAtTime(1, this.ctx.currentTime);
    this._connectOutput(masterGain, pan, send);
    const entry = this._registerVoice({
      id: ++this._voiceSeq,
      kind,
      assetName,
      emitterId,
      isLocal,
      startedAt: _nowMs(),
      sources: [],
      gainNode: masterGain,
      stopping: false,
      cleaned: false,
    });
    return entry;
  }

  _finalizeLogicalVoice(entry) {
    const srcs = entry.sources;
    if (!srcs.length) {
      this._unregisterVoice(entry);
      return;
    }
    let remaining = srcs.length;
    for (const s of srcs) {
      s.onended = () => {
        remaining--;
        if (remaining <= 0) this._unregisterVoice(entry);
      };
    }
  }

  _env(src, node, vol, dur, at = 0, pan = 0, send = 0) {
    if (!this.ctx || !this.out || this.muted) return;
    if (!this._ensureGlobalHeadroom(false, 0.012)) return;
    const g = this.ctx.createGain();
    const t = this.ctx.currentTime + at;
    g.gain.setValueAtTime(Math.max(0.002, vol * this.sfxVol * 0.6), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + Math.max(0.01, dur));
    node.connect(g);
    this._connectOutput(g, pan, send);
    const entry = this._registerVoice({
      id: ++this._voiceSeq,
      kind: 'foley',
      assetName: '',
      emitterId: 'local',
      isLocal: false,
      startedAt: _nowMs(),
      sources: [src],
      gainNode: g,
      stopping: false,
      cleaned: false,
    });
    src.onended = () => this._unregisterVoice(entry);
    src.start(t);
    src.stop(t + Math.max(0.015, dur));
  }

  _hiss(type, freq, vol, dur, at = 0, pan = 0, send = 0) {
    if (!this.ctx || !this.noise || this.muted) return;
    const s = this.ctx.createBufferSource();
    const q = this.ctx.createBiquadFilter();
    s.buffer = this.noise;
    q.type = type;
    q.frequency.value = freq;
    s.connect(q);
    this._env(s, q, vol, dur, at, pan, send);
  }

  _tone(type, fStart, fEnd, vol, dur, at = 0, pan = 0) {
    if (!this.ctx || this.muted) return;
    const s = this.ctx.createOscillator();
    const t = this.ctx.currentTime + at;
    s.type = type;
    s.frequency.setValueAtTime(Math.max(20, fStart), t);
    s.frequency.exponentialRampToValueAtTime(Math.max(20, fEnd), t + Math.max(0.01, dur));
    this._env(s, s, vol, dur, at, pan, 0);
  }

  _clack(freq, vol, at = 0, pan = 0) {
    this._hiss('bandpass', freq, vol, 0.05, at, pan, 0);
    this._tone('square', Math.max(60, freq / 6), Math.max(40, freq / 12), vol * 0.25, 0.04, at, pan);
  }

  getWeaponSoundProfile(weaponOrId) {
    const canon = this._resolveWeaponKey(weaponOrId);
    if (Object.hasOwn(WEAPON_SOUND_PROFILES, canon)) return WEAPON_SOUND_PROFILES[canon];
    const w = typeof weaponOrId === 'string' ? getWeaponById(weaponOrId) : weaponOrId;
    const cat = w?.category || 'ar';
    return {
      ar: [130, 1050, 1900, 0.95, 0.2, 2200, 'sine'],
      dmr: [105, 860, 1650, 1.15, 0.26, 1800, 'sawtooth'],
      smg: [150, 1450, 2350, 0.62, 0.11, 2700, 'sine'],
      hg: [165, 1300, 2100, 0.56, 0.12, 2800, 'sine'],
      sg: [74, 640, 920, 1.35, 0.4, 1200, 'sawtooth'],
      sr: [58, 540, 1180, 1.5, 0.64, 1480, 'sawtooth'],
      lmg: [105, 920, 1500, 0.88, 0.18, 1650, 'sawtooth'],
      ln: [56, 480, 720, 1.45, 0.62, 950, 'sawtooth'],
      melee: [280, 700, 1200, 0.35, 0.12, 1200, 'triangle'],
    }[cat] || WEAPON_SOUND_PROFILES.m4a1;
  }

  playWeaponSound(weaponOrId, eventKey, opts = {}) {
    if (!this.ctx || this.muted) return 'muted';
    const vol = opts.vol ?? 1;
    const pan = opts.pan ?? 0;
    const emitterId = String(opts.emitterId ?? 'local');
    const isLocal = opts.isLocal !== undefined ? !!opts.isLocal : emitterId === 'local';
    const w = typeof weaponOrId === 'string' ? getWeaponById(weaponOrId) : weaponOrId;
    const assetName = this.resolveAssetName(w || weaponOrId);
    const allowProbe = opts.probe ?? this._probeMissing;

    // 1. Gunshot path — strict weapon-name-only .wav + rate-limit gate + per-weapon/global voice caps
    if (eventKey === 'fire' || eventKey === 'fire_suppressed') {
      const limits = this._getWeaponLimits(w || weaponOrId);
      const urls = this._candidates(w || weaponOrId, eventKey, false, allowProbe);
      const loaded = this._findLoadedBuffer(urls);
      if (!loaded && urls.length) this._lazyLoadFirstAvailable(urls);

      if (!this._checkFireRateGate(assetName, emitterId, isLocal, limits)) {
        return 'throttled';
      }
      if (!this._enforceShotVoiceCaps(assetName, isLocal, limits)) {
        return 'capped';
      }

      if (loaded) {
        const played = this._playBufferVoice(loaded, {
          kind: 'shot',
          assetName,
          emitterId,
          isLocal,
          vol: opts.vol ?? 1,
          pan,
          send: eventKey === 'fire_suppressed' ? 0.15 : 1,
          vary: HIGH_RPM_ASSET_NAMES.has(assetName) ? 0.025 : 0.04,
          maxDurSec: limits.maxShotTailSec,
        });
        return played ? 'buffer' : 'capped';
      }

      // Clean synthesized fallback grouped into ONE logical shot voice
      const sup = eventKey === 'fire_suppressed' || !!w?.suppressed;
      const [f, lp, crk, v0, tail, act, wave = 'sine'] = this.getWeaponSoundProfile(w || weaponOrId);
      const v = v0 * vol * (sup ? 0.52 : 1);
      const p = 0.94 + Math.random() * 0.12;
      const entry = this._createLogicalVoice('shot', assetName, emitterId, isLocal, pan, sup ? 0.15 : 1);
      this._toneGrouped(entry, wave, f * p, f * 0.3, v * (wave === 'sawtooth' ? 0.55 : 1), sup ? tail * 0.55 : tail, 0);
      this._hissGrouped(entry, 'lowpass', (sup ? lp * 0.72 : lp) * p, v, sup ? tail * 0.55 : tail, 0);
      if (!sup) this._hissGrouped(entry, 'bandpass', crk * p, v, 0.07, 0);
      this._hissGrouped(entry, 'highpass', sup ? 5200 : 4200, v * (sup ? 0.22 : 0.35), 0.02, 0);
      this._hissGrouped(entry, 'bandpass', act * p, v * 0.25, 0.03, 0.05);
      this._finalizeLogicalVoice(entry);
      return 'synth';
    }

    // 2. Reload path — <weapon>_reload.wav -> reload_<weapon>.wav -> reload.wav (1 voice per weapon, stop/replace)
    if (eventKey === 'reload') {
      const urls = this._candidates(w || weaponOrId, 'reload', false, allowProbe);
      const loaded = this._findLoadedBuffer(urls);
      if (!loaded && urls.length) this._lazyLoadFirstAvailable(urls);
      // Stop/replace any existing reload voice for this weapon + emitter
      this.stopWeaponReload(assetName, emitterId);
      if (loaded) {
        this._ensureGlobalHeadroom(true, 0.012);
        const played = this._playBufferVoice(loaded, {
          kind: 'reload',
          assetName,
          emitterId,
          isLocal,
          vol,
          pan,
          send: 0,
          vary: 0.01,
        });
        return played ? 'buffer' : 'capped';
      }
      return 'missing';
    }

    // 3. Secondary mechanical cues (manifest-backed buffer if present, else clean synth fallback)
    const urls = this._candidates(w || weaponOrId, eventKey, false, false);
    const loaded = this._findLoadedBuffer(urls);
    if (loaded && this._playBufferVoice(loaded, {
      kind: 'foley',
      assetName,
      emitterId,
      isLocal,
      vol,
      pan,
      send: 0,
      vary: 0.02,
    })) {
      return 'buffer';
    }

    if (eventKey === 'dry') {
      this._clack(3100, 0.55 * vol, 0, pan);
    } else if (eventKey === 'mag_out') {
      this._clack(1850, 0.85 * vol, 0, pan);
      this._hiss('bandpass', 980, 0.36 * vol, 0.1, 0, pan, 0);
    } else if (eventKey === 'mag_in') {
      this._clack(1480, 1.0 * vol, 0.03, pan);
      this._tone('sine', 190, 82, 0.38 * vol, 0.07, 0.035, pan);
    } else if (eventKey === 'bolt_pull') {
      this._hiss('bandpass', 2250, 0.42 * vol, 0.09, 0, pan, 0);
      this._clack(2850, 0.86 * vol, 0.01, pan);
    } else if (eventKey === 'bolt_release') {
      this._clack(1380, 1.15 * vol, 0, pan);
      this._tone('sine', 155, 55, 0.4 * vol, 0.07, 0, pan);
    } else if (eventKey === 'equip') {
      this._clack(1700, 0.48 * vol, 0, pan);
      this._clack(2500, 0.38 * vol, 0.09, pan);
    } else if (eventKey === 'inspect') {
      this._clack(2100, 0.32 * vol, 0, pan);
      this._hiss('bandpass', 1200, 0.2 * vol, 0.12, 0.08, pan, 0);
    }
    return 'synth';
  }

  _tryPlayEventBuffer(key, vol = 1, pan = 0, send = 0, allowProbe = this._probeMissing) {
    const urls = this._buildCandidateUrls([key], this._extensions, allowProbe);
    const loaded = this._findLoadedBuffer(urls);
    if (loaded) {
      if (!this._ensureGlobalHeadroom(false, 0.012)) return false;
      return this._playBufferVoice(loaded, {
        kind: 'foley',
        assetName: key,
        emitterId: 'local',
        isLocal: false,
        vol,
        pan,
        send,
        vary: 0.03,
      });
    }
    if (urls.length) this._lazyLoadFirstAvailable(urls);
    return false;
  }

  playUI(key = 'click', opts = {}) {
    if (!this.ctx || this.muted) return;
    const vol = opts.vol ?? 0.6;
    if (this._tryPlayEventBuffer(`ui_${key}`, vol, 0, 0, opts.probe ?? this._probeMissing)) return;
    if (key === 'buy') {
      this._tone('triangle', 660, 880, 0.28 * vol, 0.09, 0, 0);
      this._tone('triangle', 990, 1320, 0.26 * vol, 0.14, 0.07, 0);
    } else if (key === 'error') {
      this._tone('square', 240, 160, 0.2 * vol, 0.12, 0, 0);
    } else {
      this._tone('triangle', 920, 620, 0.16 * vol, 0.045, 0, 0);
    }
  }

  playFoley(key, opts = {}) {
    if (!this.ctx || this.muted) return;
    const vol = opts.vol ?? 1;
    const pan = opts.pan ?? 0;
    if (key === 'ui_click' || key === 'ui_buy' || key === 'ui_error') {
      this.playUI(key.slice(3), opts);
      return;
    }
    if (this._tryPlayEventBuffer(key, vol, pan, 0, opts.probe ?? this._probeMissing)) return;
    if (key === 'heavy_thud') {
      this._tone('sine', 110, 45, 0.82 * vol, 0.16, 0, pan);
    } else if (key === 'gear_clink' || key === 'pickup') {
      this._clack(3400, 0.28 * vol, 0, pan);
      this._tone('triangle', 1800, 2400, 0.2 * vol, 0.08, 0.02, pan);
    } else if (key === 'drop') {
      this._tone('sine', 150, 60, 0.6 * vol, 0.12, 0, pan);
      this._clack(700, 0.6 * vol, 0.07, pan);
    } else if (key === 'hit') {
      this._tone('square', 1500, 900, 0.22 * vol, 0.05, 0, pan);
    } else if (key === 'headshot') {
      this._tone('triangle', 2700, 2500, 0.6 * vol, 0.12, 0, pan);
      this._tone('sine', 4100, 3900, 0.4 * vol, 0.18, 0, pan);
    } else if (key === 'heal') {
      [660, 880, 1320].forEach((f, i) => this._tone('sine', f, f, 0.3 * vol, 0.2, i * 0.08, pan));
    } else if (key === 'footstep') {
      const road = !!opts.road;
      this._hiss(road ? 'bandpass' : 'lowpass', road ? 1300 : (opts.run ? 600 : 420), vol, road ? 0.05 : 0.09, 0, pan, 0);
      if (road) this._tone('sine', 140, 70, vol * 0.4, 0.05, 0, pan);
    } else if (key === 'shell_drop') {
      this._tone('triangle', 3100, 1800, 0.14 * vol, 0.04, 0, pan);
    } else if (key === 'ads_in' || key === 'ads_out') {
      this._hiss('bandpass', key === 'ads_in' ? 1100 : 860, 0.12 * vol, 0.06, 0, pan, 0);
    } else if (key === 'melee_swing') {
      this._hiss('bandpass', 620, 0.36 * vol, 0.16, 0, pan, 0);
    } else if (key === 'melee_hit') {
      this._tone('sine', 140, 48, 0.68 * vol, 0.1, 0, pan);
      this._clack(1200, 0.72 * vol, 0, pan);
    } else if (key === 'freeze_tick') {
      this._tone('sine', 780, 740, 0.18 * vol, 0.065, 0, 0);
    } else if (key === 'freeze_go' || key === 'round_start') {
      this._tone('triangle', 520, 780, 0.32 * vol, 0.16, 0, 0);
      this._tone('sine', 1040, 1040, 0.28 * vol, 0.26, 0.12, 0);
    } else if (key === 'round_end') {
      this._tone('triangle', 660, 440, 0.3 * vol, 0.24, 0, 0);
    } else if (key === 'br_elim' || key === 'elimination') {
      this._tone('triangle', 587, 880, 0.28 * vol, 0.14, 0, pan);
      this._tone('sine', 1175, 1175, 0.22 * vol, 0.18, 0.08, pan);
    }
  }

  getSoundDebugState() {
    const statusSummary = {};
    for (const [u, st] of this.lastHttpStatus.entries()) statusSummary[u] = st;
    const activeShotVoices = this._activeVoices.filter((v) => v.kind === 'shot').length;
    const activeReloadVoices = this._activeVoices.filter((v) => v.kind === 'reload').length;
    return {
      activeBase: this._activeBase,
      basePaths: [...this._basePaths],
      manifestLoaded: this._manifestLoaded,
      manifestCount: this._manifestMap.size,
      probeMissing: this._probeMissing,
      extensions: [...this._extensions],
      canonicalWeaponFiles: [...CANONICAL_WEAPON_SOUND_FILES],
      loadedCount: this.buffers.size,
      loadedBuffers: this.buffers.size,
      failedUrls: this._missingUrls.size,
      failedUrlList: [...this._missingUrls],
      lastHttpStatus: statusSummary,
      lastErrors: [...this.lastErrors],
      voices: this.voices,
      maxVoices: this.maxVoices,
      maxShotVoices: this.maxShotVoices,
      maxReloadVoicesPerWeapon: this.maxReloadVoicesPerWeapon,
      activeShotVoices,
      activeReloadVoices,
      throttledShots: this._throttledShots,
      stolenVoices: this._stolenVoices,
      replacedReloads: this._replacedReloads,
      muted: this.muted,
      masterVol: this.masterVol,
      sfxVol: this.sfxVol,
      audioState: this.ctx?.state || 'detached',
    };
  }
}

export const soundManager = new SoundManager();
