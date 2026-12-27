// Yardline — Modular Web Audio Sound Manager
// Uses clean procedural Web Audio synthesis with zero 404 external audio probes by default.
import { getWeaponById, SOUND_EXT } from './weapons-catalog.js';

export class SoundManager {
  constructor() {
    this.ctx = null;
    this.out = null;
    this.duckBus = null;
    this.echo = null;
    this.noise = null;
    this.masterVol = 0.8;
    this.sfxVol = 1.0;
    this.buffers = new Map();
    this.voices = 0;
  }

  attach(ctx, out, duckBus, echo, noise) {
    this.ctx = ctx || null;
    this.out = out || null;
    this.duckBus = duckBus || out || null;
    this.echo = echo || null;
    this.noise = noise || null;
  }

  setVolumes(masterVol = 0.8, sfxVol = 1.0) {
    this.masterVol = Math.max(0, Math.min(1, Number(masterVol) || 0));
    this.sfxVol = Math.max(0, Math.min(1, Number(sfxVol) || 0));
    if (this.out && this.ctx) {
      this.out.gain.setValueAtTime(this.masterVol, this.ctx.currentTime);
    }
  }

  preloadWeapon(/* weaponId */) {
    // External audio probes are intentionally skipped unless files are explicitly registered in this.buffers.
  }

  _candidates(weaponOrId, eventKey, includeFallback = true) {
    const w = typeof weaponOrId === 'string' ? getWeaponById(weaponOrId) : weaponOrId;
    if (!w) return [];
    const key = w.soundKeys?.[eventKey] || `${w.category}/${w.id}_${eventKey}`;
    const primaryExt = SOUND_EXT.categories?.[w.category] || SOUND_EXT.default || 'ogg';
    const exts = includeFallback
      ? [primaryExt, ...(SOUND_EXT.fallback || []).filter((e) => e !== primaryExt)]
      : [primaryExt];
    return exts.map((ext) => `./sounds/${key}.${ext}`);
  }

  _env(src, node, vol, dur, at = 0, pan = 0, send = 0) {
    if (!this.ctx || !this.out || this.voices >= 48) return;
    this.voices++;
    src.onended = () => { this.voices = Math.max(0, this.voices - 1); };
    const g = this.ctx.createGain();
    const t = this.ctx.currentTime + at;
    g.gain.setValueAtTime(Math.max(0.002, vol * this.sfxVol * 0.6), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + Math.max(0.01, dur));
    node.connect(g);
    let end = g;
    if (pan && this.ctx.createStereoPanner) {
      end = this.ctx.createStereoPanner();
      end.pan.value = Math.max(-1, Math.min(1, pan));
      g.connect(end);
    }
    end.connect(this.duckBus || this.out);
    if (send && this.echo) end.connect(this.echo);
    src.start(t);
    src.stop(t + Math.max(0.015, dur));
  }

  _hiss(type, freq, vol, dur, at = 0, pan = 0, send = 0) {
    if (!this.ctx || !this.noise) return;
    const s = this.ctx.createBufferSource();
    const q = this.ctx.createBiquadFilter();
    s.buffer = this.noise;
    q.type = type;
    q.frequency.value = freq;
    s.connect(q);
    this._env(s, q, vol, dur, at, pan, send);
  }

  _tone(type, fStart, fEnd, vol, dur, at = 0, pan = 0) {
    if (!this.ctx) return;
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

  _playBuffer(buf, vol = 1, pan = 0, send = 0, vary = 0.04) {
    if (!this.ctx || !buf || this.voices >= 48) return false;
    this.voices++;
    const s = this.ctx.createBufferSource();
    const g = this.ctx.createGain();
    s.buffer = buf;
    s.playbackRate.value = 1 + (Math.random() * 2 - 1) * vary;
    g.gain.value = vol * this.sfxVol * 0.85;
    s.connect(g);
    let end = g;
    if (pan && this.ctx.createStereoPanner) {
      end = this.ctx.createStereoPanner();
      end.pan.value = Math.max(-1, Math.min(1, pan));
      g.connect(end);
    }
    end.connect(this.out);
    if (send && this.echo) end.connect(this.echo);
    s.onended = () => { this.voices = Math.max(0, this.voices - 1); };
    s.start();
    return true;
  }

  playWeaponSound(weaponOrId, eventKey, opts = {}) {
    if (!this.ctx) return;
    const vol = opts.vol ?? 1;
    const pan = opts.pan ?? 0;
    const w = typeof weaponOrId === 'string' ? getWeaponById(weaponOrId) : weaponOrId;

    const urls = this._candidates(w || weaponOrId, eventKey, true);
    for (const u of urls) {
      const buf = this.buffers.get(u);
      if (buf && this._playBuffer(buf, vol, pan, eventKey === 'fire' ? 1 : 0)) return;
    }

    if (eventKey === 'fire' || eventKey === 'fire_suppressed') {
      const sup = eventKey === 'fire_suppressed' || !!w?.suppressed;
      const cat = w?.category || 'ar';
      const base = {
        ar: [130, 1050, 1900, 0.95, 0.2, 2200],
        dmr: [105, 860, 1650, 1.15, 0.26, 1800],
        smg: [150, 1450, 2350, 0.62, 0.11, 2700],
        hg: [165, 1300, 2100, 0.56, 0.12, 2800],
        sg: [74, 640, 920, 1.35, 0.4, 1200],
        sr: [58, 540, 1180, 1.5, 0.64, 1480],
        lmg: [105, 920, 1500, 0.88, 0.18, 1650],
        ln: [56, 480, 720, 1.45, 0.62, 950],
        melee: [280, 700, 1200, 0.35, 0.12, 1200],
      }[cat] || [130, 1050, 1900, 0.95, 0.2, 2200];
      const [f, lp, crk, v0, tail, act] = base;
      const v = v0 * vol * (sup ? 0.52 : 1);
      const p = 0.94 + Math.random() * 0.12;
      this._tone('sine', f * p, f * 0.3, v, sup ? tail * 0.55 : tail, 0, pan);
      this._hiss('lowpass', (sup ? lp * 0.72 : lp) * p, v, sup ? tail * 0.55 : tail, 0, pan, sup ? 0.15 : 1);
      if (!sup) this._hiss('bandpass', crk * p, v, 0.07, 0, pan, 1);
      this._hiss('highpass', sup ? 5200 : 4200, v * (sup ? 0.22 : 0.35), 0.02, 0, pan, 0);
      this._hiss('bandpass', act * p, v * 0.25, 0.03, 0.05, pan, 0);
      return;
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
  }

  playFoley(key, opts = {}) {
    if (!this.ctx) return;
    const vol = opts.vol ?? 1;
    const pan = opts.pan ?? 0;
    if (key === 'heavy_thud') {
      this._tone('sine', 110, 45, 0.82 * vol, 0.16, 0, pan);
    } else if (key === 'gear_clink') {
      this._clack(3400, 0.24 * vol, 0, pan);
    } else if (key === 'shell_drop') {
      this._tone('triangle', 3100, 1800, 0.14 * vol, 0.04, 0, pan);
    } else if (key === 'ads_in' || key === 'ads_out') {
      this._hiss('bandpass', key === 'ads_in' ? 1100 : 860, 0.12 * vol, 0.06, 0, pan, 0);
    } else if (key === 'melee_swing') {
      this._hiss('bandpass', 620, 0.36 * vol, 0.16, 0, pan, 0);
    } else if (key === 'melee_hit') {
      this._tone('sine', 140, 48, 0.68 * vol, 0.1, 0, pan);
      this._clack(1200, 0.72 * vol, 0, pan);
    }
  }
}

export const soundManager = new SoundManager();
