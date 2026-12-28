// Shared CAD primitives, cached materials, sockets, rig finalizer, and material-aware procedural texturing for Yardline weapon viewmodels.
import * as T from '../three.module.min.js';
import {
  applyWeaponTexture,
  loadWeaponTexture,
  generateProceduralWeaponMaterialMaps,
  generateProceduralWeaponTexture,
  clearWeaponTextureCache as _clearWeaponTexCache,
  getWeaponTextureCacheStats as _getWeaponTexCacheStats,
  resolveExternalTextureUrl,
  EXTERNAL_TEXTURE_BASE,
  MATERIAL_PROFILES,
  CATEGORY_PROFILES,
  SCRATCH_CATEGORY_PROFILES,
  SCRATCH_FAMILY_PROFILES,
  applyScratchWear,
  generateScratchMaps,
  TEXTURE_TIERS,
  setTextureTier,
  getTextureTier,
} from './textures/weapon-textures.js';
import { ALIAS_MAP, normalizeWeaponId } from '../weapons-catalog.js';

export {
  applyWeaponTexture,
  loadWeaponTexture,
  generateProceduralWeaponMaterialMaps,
  generateProceduralWeaponTexture,
  resolveExternalTextureUrl,
  EXTERNAL_TEXTURE_BASE,
  MATERIAL_PROFILES,
  CATEGORY_PROFILES,
  SCRATCH_CATEGORY_PROFILES,
  SCRATCH_FAMILY_PROFILES,
  applyScratchWear,
  generateScratchMaps,
  TEXTURE_TIERS,
  setTextureTier,
  getTextureTier,
  ALIAS_MAP,
  normalizeWeaponId,
};

const _matCache = new Map();
const _geoCache = new Map();

const MAT_DEFS = {
  steel: { c: 0x2f343a, s: 0x9aa6b5, sh: 58 },
  darkSteel: { c: 0x1b1f24, s: 0x6f7a88, sh: 44 },
  parker: { c: 0x3b4046, s: 0x5c646c, sh: 26 },
  gunmetal: { c: 0x4b525c, s: 0xaab4c0, sh: 72 },
  chrome: { c: 0xbac2cc, s: 0xf4f8ff, sh: 120 },
  titanium: { c: 0x6e737b, s: 0xd0d8e0, sh: 85 },
  polymer: { c: 0x181a1d, s: 0x33373d, sh: 16 },
  mattePoly: { c: 0x222528, s: 0x2e3236, sh: 10 },
  tan: { c: 0x9c8764, s: 0x5a4f3c, sh: 18 },
  fde: { c: 0xb39766, s: 0x6b5a3e, sh: 20 },
  od: { c: 0x4a573d, s: 0x2e3626, sh: 18 },
  wood: { c: 0x7b4421, s: 0x3d2210, sh: 20 },
  walnut: { c: 0x5a3016, s: 0x2e180a, sh: 28 },
  birch: { c: 0x9c6d3b, s: 0x4c341b, sh: 18 },
  bakelite: { c: 0x9b461f, s: 0x602d14, sh: 34 },
  brass: { c: 0xb78f3c, s: 0xffe49c, sh: 78 },
  copper: { c: 0x9d5a35, s: 0xd8936a, sh: 64 },
  rubber: { c: 0x101113, s: 0x1b1d20, sh: 8 },
  redAccent: { c: 0x9a2a24, s: 0xd0584e, sh: 30 },
  yellowBand: { c: 0xd4ad2a, s: 0xffe67a, sh: 22 },
  arctic: { c: 0xc8cfd6, s: 0xe6edf4, sh: 24 },
  glass: { c: 0x3a6484, s: 0xbde6ff, sh: 190, op: 0.24, dbl: true },
  transMag: { c: 0x4b4232, s: 0x9a8c72, sh: 48, op: 0.64 },
  opticLens: { c: 0x3b8fb8, s: 0xc2f6ff, sh: 220, op: 0.16, dbl: true },
  screwMat: { c: 0x7b8591, s: 0xe6f0fa, sh: 118 },
  voidBlack: { c: 0x07080a, s: 0x07080a, sh: 4 },
};

export function mat(name) {
  const key = MAT_DEFS[name] ? name : 'steel';
  if (_matCache.has(key)) return _matCache.get(key);
  const d = MAT_DEFS[key];
  const isTrans = d.op !== undefined && d.op < 1;
  const m = new T.MeshPhongMaterial({
    color: d.c,
    specular: d.s,
    shininess: d.sh,
    transparent: isTrans,
    opacity: d.op ?? 1,
    depthWrite: !d.dbl,
    side: d.dbl ? T.DoubleSide : T.FrontSide,
  });
  m.name = key;
  m.userData = { matName: key, isBaseMat: true };
  _matCache.set(key, m);
  return m;
}

function cached(key, fn) {
  if (_geoCache.has(key)) return _geoCache.get(key);
  const g = fn();
  _geoCache.set(key, g);
  return g;
}

export function box(m, w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const g = cached(`b:${w.toFixed(4)}:${h.toFixed(4)}:${d.toFixed(4)}`, () => new T.BoxGeometry(w, h, d));
  const mesh = new T.Mesh(g, mat(m));
  mesh.userData.matName = m;
  mesh.position.set(x, y, z);
  if (rx || ry || rz) mesh.rotation.set(rx, ry, rz);
  return mesh;
}

export function cyl(m, rt, rb, len, seg = 10, x = 0, y = 0, z = 0, rx = Math.PI / 2, ry = 0, rz = 0) {
  const g = cached(`c:${rt.toFixed(4)}:${rb.toFixed(4)}:${len.toFixed(4)}:${seg}`, () => new T.CylinderGeometry(rt, rb, len, seg));
  const mesh = new T.Mesh(g, mat(m));
  mesh.userData.matName = m;
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  return mesh;
}

export function tube(m, r, z0, z1, y = 0, x = 0, seg = 10) {
  const len = Math.max(0.002, Math.abs(z0 - z1));
  return cyl(m, r, r, len, seg, x, y, (z0 + z1) * 0.5, Math.PI / 2, 0, 0);
}

export function cone(m, r, len, seg = 10, x = 0, y = 0, z = 0, rx = -Math.PI / 2) {
  const g = cached(`cn:${r.toFixed(4)}:${len.toFixed(4)}:${seg}`, () => new T.ConeGeometry(r, len, seg));
  const mesh = new T.Mesh(g, mat(m));
  mesh.userData.matName = m;
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, 0, 0);
  return mesh;
}

export function torus(m, r, t, arc = Math.PI * 2, x = 0, y = 0, z = 0, rx = 0, ry = Math.PI / 2, rz = 0) {
  const g = cached(`t:${r.toFixed(4)}:${t.toFixed(4)}:${arc.toFixed(3)}`, () => new T.TorusGeometry(r, t, 8, 16, arc));
  const mesh = new T.Mesh(g, mat(m));
  mesh.userData.matName = m;
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  return mesh;
}

function _scaleExtrudeUVs(geo, scale = 4.5) {
  const uv = geo.attributes?.uv;
  if (!uv) return;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * scale, uv.getY(i) * scale);
  }
  uv.needsUpdate = true;
}

export function ext(m, w, pts, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const sh = new T.Shape();
  sh.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) sh.lineTo(pts[i], pts[i + 1]);
  const b = Math.min(0.004, w * 0.16);
  const g = new T.ExtrudeGeometry(sh, { depth: Math.max(0.002, w - b * 2), bevelThickness: b, bevelSize: b, bevelSegments: 1 });
  g.translate(0, 0, b - w * 0.5);
  g.rotateY(-Math.PI / 2);
  _scaleExtrudeUVs(g, 4.5);
  const mesh = new T.Mesh(g, mat(m));
  mesh.userData.matName = m;
  mesh.position.set(x, y, z);
  if (rx || ry || rz) mesh.rotation.set(rx, ry, rz);
  mesh.userData._ownedGeo = true;
  return mesh;
}

// Beveled/chamfered solid box for crisp receiver, slide, stock, and heat-shield edge highlights.
export function chamferBox(m, w, h, d, x = 0, y = 0, z = 0, bevel = 0.003, rx = 0, ry = 0, rz = 0) {
  const bv = Math.min(bevel, Math.min(w, h, d) * 0.28);
  const key = `cb:${w.toFixed(4)}:${h.toFixed(4)}:${d.toFixed(4)}:${bv.toFixed(4)}`;
  const g = cached(key, () => {
    const hw = Math.max(0.001, w * 0.5 - bv);
    const hh = Math.max(0.001, h * 0.5 - bv);
    const sh = new T.Shape();
    sh.moveTo(-hw, -hh);
    sh.lineTo(hw, -hh);
    sh.lineTo(hw, hh);
    sh.lineTo(-hw, hh);
    sh.closePath();
    const depth = Math.max(0.002, d - bv * 2);
    const geo = new T.ExtrudeGeometry(sh, {
      depth,
      bevelThickness: bv,
      bevelSize: bv,
      bevelSegments: 1,
    });
    geo.translate(0, 0, -depth * 0.5);
    _scaleExtrudeUVs(geo, 4.5);
    return geo;
  });
  const mesh = new T.Mesh(g, mat(m));
  mesh.userData.matName = m;
  mesh.position.set(x, y, z);
  if (rx || ry || rz) mesh.rotation.set(rx, ry, rz);
  return mesh;
}

// Pooled hardware fastener heads (hex / torx / slot / rivet) using cached geometry & shared material pool.
export function fastener(type = 'hex', m = 'chrome', x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, r = 0.0028, h = 0.0022) {
  const seg = type === 'rivet' ? 8 : 6;
  const headH = type === 'rivet' ? h * 0.75 : h;
  const headG = cached(`fn:${type}:${r.toFixed(4)}:${headH.toFixed(4)}:${seg}`, () => new T.CylinderGeometry(type === 'rivet' ? r * 0.86 : r, r, headH, seg));
  const head = new T.Mesh(headG, mat(m));
  head.userData.matName = m;
  head.userData.fastenerType = type;
  head.userData.isFastener = true;

  if (type === 'torx' || type === 'slot') {
    const g = new T.Group();
    g.userData.isFastener = true;
    g.userData.fastenerType = type;
    g.position.set(x, y, z);
    if (rx || ry || rz) g.rotation.set(rx, ry, rz);
    g.add(head);
    if (type === 'torx') {
      const recessG = cached(`fnr:torx:${r.toFixed(4)}`, () => new T.CylinderGeometry(r * 0.48, r * 0.42, 0.0008, 6));
      const recess = new T.Mesh(recessG, mat('voidBlack'));
      recess.userData.matName = 'voidBlack';
      recess.userData.isFastener = true;
      recess.position.y = headH * 0.5 + 0.0002;
      g.add(recess);
    } else {
      const slotG = cached(`fnr:slot:${r.toFixed(4)}`, () => new T.BoxGeometry(r * 1.65, 0.0008, Math.max(0.0006, r * 0.28)));
      const slot = new T.Mesh(slotG, mat('voidBlack'));
      slot.userData.matName = 'voidBlack';
      slot.userData.isFastener = true;
      slot.position.y = headH * 0.5 + 0.0002;
      g.add(slot);
    }
    return g;
  }

  head.position.set(x, y, z);
  if (rx || ry || rz) head.rotation.set(rx, ry, rz);
  return head;
}

// Solid Picatinny rail with continuous spine bed and chamfered recoil cross-lugs.
export function rail(a, b, y, step = 0.028, w = 0.036, m = 'darkSteel') {
  const grp = new T.Group();
  const lo = Math.min(a, b), hi = Math.max(a, b);
  const totalLen = Math.max(0.02, hi - lo);
  const centerZ = (lo + hi) * 0.5;
  grp.add(box(m, w * 0.86, 0.005, totalLen, 0, y - 0.002, centerZ));
  const n = Math.max(2, Math.round(totalLen / step));
  for (let i = 0; i < n; i++) {
    grp.add(box(m, w, 0.006, 0.013, 0, y + 0.001, lo + (i + 0.5) * (totalLen / n)));
  }
  return grp;
}

// Detailed iron sights with protective front wings, fiber-optic/tritium dot, and stepped rear ears.
export function ironSights(fz, rz, y = 0.056, m = 'darkSteel') {
  const g = new T.Group();
  // Front sight base + protective side wings + center post + tritium dot
  g.add(box(m, 0.024, 0.008, 0.018, 0, y - 0.012, fz));
  g.add(box(m, 0.004, 0.026, 0.012, 0, y - 0.001, fz));
  g.add(box(m, 0.004, 0.028, 0.014, -0.01, y, fz));
  g.add(box(m, 0.004, 0.028, 0.014, 0.01, y, fz));
  g.add(box('redAccent', 0.003, 0.004, 0.004, 0, y + 0.009, fz + 0.005));
  // Rear aperture base + protective ears + windage drum
  g.add(box(m, 0.036, 0.011, 0.018, 0, y - 0.01, rz));
  g.add(box(m, 0.006, 0.022, 0.012, -0.014, y, rz));
  g.add(box(m, 0.006, 0.022, 0.012, 0.014, y, rz));
  g.add(cyl('steel', 0.005, 0.005, 0.042, 8, 0, y - 0.009, rz, 0, 0, Math.PI / 2));
  g.add(box('arctic', 0.003, 0.004, 0.004, -0.014, y + 0.004, rz + 0.006));
  g.add(box('arctic', 0.003, 0.004, 0.004, 0.014, y + 0.004, rz + 0.006));
  return g;
}

// Cached additive glowing CoD-style reticle textures & materials (disposed in clearWeaponTextureCache).
const _reticleCache = new Map();

function _getReticleMat(style = 'dot', colorHex = '#ff2a1f') {
  const key = `${style}|${colorHex}`;
  if (_reticleCache.has(key)) return _reticleCache.get(key);
  let tex = null;
  if (typeof document !== 'undefined') {
    const N = 128;
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const ctx = c.getContext('2d');
    if (ctx) {
      const mid = N * 0.5;
      ctx.clearRect(0, 0, N, N);
      const glow = ctx.createRadialGradient(mid, mid, 1, mid, mid, N * 0.44);
      glow.addColorStop(0.0, 'rgba(255,255,255,0.98)');
      glow.addColorStop(0.14, colorHex);
      glow.addColorStop(0.32, 'rgba(255,36,24,0.42)');
      glow.addColorStop(1.0, 'rgba(255,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, N, N);

      if (style === 'ringdot' || style === 'holo') {
        ctx.strokeStyle = colorHex;
        ctx.lineWidth = 4.5;
        ctx.globalAlpha = 0.88;
        ctx.beginPath();
        ctx.arc(mid, mid, N * 0.28, 0, Math.PI * 2);
        ctx.stroke();
        // Crisp 4 cardinal ticks (EOTech / MARS / holo look)
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          ctx.beginPath();
          ctx.moveTo(mid + dx * N * 0.22, mid + dy * N * 0.22);
          ctx.lineTo(mid + dx * N * 0.37, mid + dy * N * 0.37);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else if (style === 'crosshair') {
        ctx.strokeStyle = colorHex;
        ctx.lineWidth = 2.8;
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.moveTo(mid - N * 0.4, mid); ctx.lineTo(mid - N * 0.12, mid);
        ctx.moveTo(mid + N * 0.12, mid); ctx.lineTo(mid + N * 0.4, mid);
        ctx.moveTo(mid, mid - N * 0.4); ctx.lineTo(mid, mid - N * 0.12);
        ctx.moveTo(mid, mid + N * 0.12); ctx.lineTo(mid, mid + N * 0.4);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Pinpoint hot glowing center dot
      ctx.fillStyle = '#fff3f0';
      ctx.beginPath();
      ctx.arc(mid, mid, style === 'crosshair' ? 4.2 : 6.2, 0, Math.PI * 2);
      ctx.fill();

      tex = new T.CanvasTexture(c);
      tex.colorSpace = T.SRGBColorSpace;
      tex.needsUpdate = true;
    }
  }
  const m = new T.MeshBasicMaterial({
    color: tex ? 0xffffff : new T.Color(colorHex),
    map: tex,
    transparent: true,
    opacity: 0.96,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
    toneMapped: false,
  });
  m.userData = { matName: 'opticReticle', isReticle: true };
  _reticleCache.set(key, { mat: m, tex });
  return _reticleCache.get(key);
}

// Additive glowing red-dot / holo-ring / crosshair reticle plane aligned to sight axis.
export function reticleDot(x = 0, y = 0, z = 0, size = 0.016, style = 'dot', colorHex = '#ff2a1f') {
  const g = cached(`ret:${size.toFixed(4)}`, () => new T.PlaneGeometry(size, size));
  const { mat: rMat } = _getReticleMat(style, colorHex);
  const mesh = new T.Mesh(g, rMat);
  mesh.userData.matName = 'opticReticle';
  mesh.userData.isReticle = true;
  mesh.renderOrder = 6;
  mesh.position.set(x, y, z);
  return mesh;
}

// Precision scope with stepped bells, knurled turrets, brass caps, bolted rings, clear opticLens glass, and glowing crosshair reticle.
export function scope(len = 0.24, r = 0.022, z = 0.02, y = 0.088, m = 'darkSteel', rings = 2, reticleStyle = 'crosshair') {
  const g = new T.Group();
  // Main tube & stepped magnification ring
  g.add(tube(m, r * 0.72, z + len * 0.45, z - len * 0.45, y, 0, 14));
  g.add(cyl('rubber', r * 0.88, r * 0.88, len * 0.09, 14, 0, y, z + len * 0.19));
  // Objective front bell chamfer + sunshade lip
  g.add(cyl(m, r * 1.15, r * 0.72, len * 0.11, 14, 0, y, z - len * 0.24));
  g.add(tube(m, r * 1.16, z - len * 0.28, z - len * 0.52, y, 0, 14));
  g.add(torus('darkSteel', r * 1.17, 0.0028, Math.PI * 2, 0, y, z - len * 0.518, 0, 0, 0));
  // Ocular rear bell chamfer + rubber eyecup collar
  g.add(cyl(m, r * 0.72, r * 0.96, len * 0.1, 14, 0, y, z + len * 0.22));
  g.add(tube(m, r * 0.97, z + len * 0.52, z + len * 0.26, y, 0, 14));
  g.add(torus('rubber', r * 0.96, 0.004, Math.PI * 2, 0, y, z + len * 0.52, 0, 0, 0));
  // Crystal-clear AR-coated transparent lenses (zero view-blocking)
  const frontLens = cyl('opticLens', r * 1.04, r * 1.04, 0.0025, 16, 0, y, z - len * 0.514);
  const rearLens = cyl('opticLens', r * 0.85, r * 0.85, 0.0025, 16, 0, y, z + len * 0.512);
  frontLens.userData.isOpticLens = true;
  rearLens.userData.isOpticLens = true;
  frontLens.renderOrder = 4;
  rearLens.renderOrder = 5;
  g.add(frontLens, rearLens);
  // Crisp etched stadia hairlines + glowing additive CoD-style reticle aligned to sight axis
  g.add(box('voidBlack', r * 1.48, 0.0009, 0.0009, 0, y, z + len * 0.486));
  g.add(box('voidBlack', 0.0009, r * 1.48, 0.0009, 0, y, z + len * 0.486));
  g.add(reticleDot(0, y, z + len * 0.492, r * 0.92, reticleStyle, '#ff2d1f'));
  // Turret saddle + knurled elevation, windage, & parallax turrets with brass cap accents
  g.add(box(m, r * 1.65, r * 1.65, len * 0.14, 0, y, z));
  g.add(cyl(m, 0.011, 0.011, 0.026, 12, 0, y + r * 1.08, z, 0, 0, 0));
  g.add(cyl('brass', 0.009, 0.009, 0.005, 10, 0, y + r * 1.08 + 0.013, z, 0, 0, 0));
  g.add(cyl(m, 0.011, 0.011, 0.026, 12, r * 1.08, y, z, 0, 0, Math.PI / 2));
  g.add(cyl('brass', 0.009, 0.009, 0.005, 10, r * 1.08 + 0.013, y, z, 0, 0, Math.PI / 2));
  g.add(cyl('darkSteel', 0.0085, 0.0085, 0.018, 10, -r * 0.98, y, z, 0, 0, Math.PI / 2));
  // Bolted mount rings with locking side bars and chrome hex screws
  for (let i = 0; i < rings; i++) {
    const rz = rings === 1 ? z : z - len * 0.16 + i * len * 0.32;
    g.add(box(m, 0.026, 0.04, 0.024, 0, y - 0.024, rz));
    g.add(torus(m, r * 0.82, 0.0045, Math.PI * 2, 0, y, rz, 0, 0, 0));
    g.add(box('steel', 0.006, 0.014, 0.026, -0.016, y - 0.036, rz));
    g.add(cyl('chrome', 0.003, 0.003, 0.034, 6, 0, y - 0.036, rz, 0, 0, Math.PI / 2));
  }
  return g;
}

// Open-frame CoD-style tubular integrated red-dot optic (for AUG A3, Holger 26, SA80 LSW) — zero opaque center!
export function integratedOptic(len = 0.16, r = 0.019, z = -0.02, y = 0.088, m = 'od', style = 'ringdot') {
  const g = new T.Group();
  // Hollow ocular & objective bezels built from torus rings so player sees cleanly through the tube!
  g.add(torus(m, r, 0.0042, Math.PI * 2, 0, y, z + len * 0.44, 0, 0, 0));
  g.add(torus(m, r * 1.06, 0.0046, Math.PI * 2, 0, y, z - len * 0.44, 0, 0, 0));
  // Upper/side structural hood struts wrapping around the hollow glass channel
  g.add(chamferBox(m, r * 0.9, 0.0065, len * 0.92, 0, y + r + 0.003, z, 0.0018));
  g.add(chamferBox(m, 0.006, r * 1.08, len * 0.88, -r - 0.002, y, z, 0.0015));
  g.add(chamferBox(m, 0.006, r * 1.08, len * 0.88, r + 0.002, y, z, 0.0015));
  g.add(chamferBox(m, r * 1.28, 0.007, len * 0.86, 0, y - r - 0.002, z, 0.0018));
  // Turret adjustment caps + rubber rear ring lip + chrome cross-bolts
  g.add(torus('rubber', r * 1.02, 0.0026, Math.PI * 2, 0, y, z + len * 0.46, 0, 0, 0));
  g.add(cyl('darkSteel', 0.0065, 0.0065, 0.012, 10, 0, y + r + 0.01, z - 0.01, 0, 0, 0));
  g.add(cyl('brass', 0.005, 0.005, 0.003, 10, 0, y + r + 0.016, z - 0.01, 0, 0, 0));
  g.add(cyl('darkSteel', 0.0065, 0.0065, 0.012, 10, r + 0.009, y, z - 0.01, 0, 0, Math.PI / 2));
  g.add(cyl('brass', 0.005, 0.005, 0.003, 10, r + 0.015, y, z - 0.01, 0, 0, Math.PI / 2));
  // Mount risers anchored cleanly to receiver top
  for (const dz of [-len * 0.28, len * 0.26]) {
    g.add(chamferBox('darkSteel', 0.022, 0.032, 0.022, 0, y - r - 0.017, z + dz, 0.002));
    g.add(cyl('chrome', 0.0028, 0.0028, 0.026, 6, 0, y - r - 0.022, z + dz, 0, 0, Math.PI / 2));
  }
  // Crystal-clear transparent AR-coated front/rear glass discs + glowing additive red-dot/ringdot reticle
  const lensF = cyl('opticLens', r * 0.96, r * 0.96, 0.002, 16, 0, y, z - len * 0.42);
  const lensR = cyl('opticLens', r * 0.92, r * 0.92, 0.002, 16, 0, y, z + len * 0.42);
  lensF.userData.isOpticLens = true;
  lensR.userData.isOpticLens = true;
  lensF.renderOrder = 4;
  lensR.renderOrder = 5;
  g.add(lensF, lensR);
  g.add(reticleDot(0, y, z + len * 0.22, r * 1.12, style, '#ff2d1f'));
  return g;
}

// Armored CoD-style reflex/red-dot sight hood with crystal-clear glass lens and glowing additive reticle.
export function reflexOptic(z, y, m = 'darkSteel', lensW = 0.028, lensH = 0.022, style = 'ringdot') {
  const g = new T.Group();
  g.add(chamferBox(m, lensW + 0.016, 0.01, 0.048, 0, y - lensH * 0.5 - 0.004, z, 0.002));
  g.add(chamferBox(m, 0.0045, lensH + 0.008, 0.026, -lensW * 0.5 - 0.0025, y, z - 0.004, 0.0012));
  g.add(chamferBox(m, 0.0045, lensH + 0.008, 0.026, lensW * 0.5 + 0.0025, y, z - 0.004, 0.0012));
  g.add(chamferBox(m, lensW + 0.011, 0.0045, 0.026, 0, y + lensH * 0.5 + 0.0025, z - 0.004, 0.0012));
  // Subtle blue-tinted anti-reflective inner bezel reflection edge
  const lens = box('opticLens', lensW, lensH, 0.0022, 0, y, z - 0.005);
  lens.userData.isOpticLens = true;
  lens.renderOrder = 4;
  g.add(lens);
  g.add(reticleDot(0, y, z - 0.002, Math.min(lensW, lensH) * 0.68, style, '#ff2d1f'));
  g.add(cyl('chrome', 0.003, 0.003, 0.012, 6, lensW * 0.5 + 0.006, y - 0.008, z + 0.01, 0, 0, Math.PI / 2));
  g.add(box('redAccent', 0.004, 0.004, 0.008, -lensW * 0.5 - 0.006, y - lensH * 0.5 - 0.004, z + 0.008)); // brightness toggle
  return g;
}

// Slotted multi-baffle tactical muzzle brake with recessed bore cavity.
export function muzzleBrake(m = 'darkSteel', r = 0.016, len = 0.056, z = -0.55, y = 0.02, x = 0, baffles = 2) {
  const g = new T.Group();
  g.add(cyl('steel', r * 0.92, r * 0.92, 0.008, 10, x, y, z + len * 0.46)); // crush washer
  g.add(cyl(m, r, r * 0.96, len, 12, x, y, z));
  for (let i = 0; i < baffles; i++) {
    const bz = z + len * 0.24 - i * (len * 0.42 / Math.max(1, baffles - 0.2));
    g.add(box('voidBlack', r * 2.12, r * 0.9, len * 0.2, x, y, bz));
  }
  g.add(cyl('voidBlack', r * 0.52, r * 0.52, 0.012, 10, x, y, z - len * 0.5));
  return g;
}

// A2 birdcage/prong flash hider with collar shoulder and dark recessed muzzle crown.
export function flashHider(m = 'darkSteel', r = 0.014, len = 0.044, z = -0.535, y = 0.02, x = 0) {
  const g = new T.Group();
  g.add(cyl('steel', r * 0.9, r * 0.9, 0.007, 10, x, y, z + len * 0.48));
  g.add(cyl(m, r, r * 0.96, len, 10, x, y, z));
  for (let i = 0; i < 3; i++) {
    const ang = (i / 3) * Math.PI;
    g.add(box('voidBlack', r * 2.08, 0.004, len * 0.46, x, y, z - len * 0.08, 0, 0, ang));
  }
  g.add(cyl('voidBlack', r * 0.54, r * 0.54, 0.01, 10, x, y, z - len * 0.5));
  return g;
}

// Stepped cylindrical suppressor with knurled mounting collar, welded baffle seams, and dark bore.
export function suppressorCan(m = 'titanium', r = 0.021, z0 = -0.26, z1 = -0.54, y = 0.018, x = 0) {
  const g = new T.Group();
  const len = Math.max(0.06, Math.abs(z0 - z1));
  const zc = (z0 + z1) * 0.5;
  g.add(tube(m, r, z0, z1, y, x, 14));
  g.add(cyl('darkSteel', r * 1.07, r * 1.07, 0.02, 14, x, y, z0 - 0.012));
  g.add(cyl('darkSteel', r * 1.05, r * 1.02, 0.016, 14, x, y, z1 + 0.008));
  const rings = Math.max(2, Math.floor(len / 0.08));
  for (let i = 1; i < rings; i++) {
    g.add(torus('darkSteel', r * 1.01, 0.0018, Math.PI * 2, x, y, z0 - (len * i) / rings, 0, 0, 0));
  }
  g.add(cyl('voidBlack', r * 0.48, r * 0.48, 0.012, 10, x, y, z1 - 0.002));
  return g;
}

// Recessed ejection port cutout with chamfered brass deflector hump & dust-cover lip.
export function ejectionPort(x = 0.023, y = 0.02, z = 0.02, len = 0.068, h = 0.018, side = 1, m = 'darkSteel') {
  const g = new T.Group();
  g.add(box('voidBlack', 0.006, h, len, x, y, z));
  g.add(box(m, 0.007, 0.004, len + 0.008, x + side * 0.001, y + h * 0.52, z));
  g.add(box(m, 0.007, 0.004, len + 0.008, x + side * 0.001, y - h * 0.52, z));
  // Angular brass deflector wedge behind ejection port
  g.add(box(m, 0.012, h * 0.85, 0.016, x + side * 0.005, y + 0.002, z + len * 0.58, 0, -side * 0.4, 0));
  return g;
}

// Contoured trigger guard loop with inner curved trigger blade.
export function triggerGuard(z = 0.065, y = -0.044, m = 'darkSteel', w = 0.012) {
  const g = new T.Group();
  g.add(ext(m, w, [
    z - 0.036, y,
    z - 0.032, y - 0.036,
    z + 0.032, y - 0.036,
    z + 0.036, y,
    z + 0.027, y,
    z + 0.024, y - 0.028,
    z - 0.024, y - 0.028,
    z - 0.027, y,
  ]));
  // Curved inner trigger blade
  g.add(box('steel', w * 0.48, 0.024, 0.006, 0, y - 0.014, z + 0.005, -0.32, 0, 0));
  return g;
}

// Ambidextrous magazine release button/paddle.
export function magRelease(x = 0.024, y = -0.026, z = 0.0, m = 'darkSteel') {
  const g = new T.Group();
  g.add(box(m, 0.008, 0.012, 0.022, x, y, z));
  g.add(cyl('chrome', 0.003, 0.003, 0.004, 6, x + (x >= 0 ? 0.004 : -0.004), y, z, 0, 0, Math.PI / 2));
  return g;
}

// Stepped gas block collar with pinch screws & optional forward gas port.
export function gasBlock(z = -0.34, y = 0.02, r = 0.016, m = 'darkSteel') {
  const g = new T.Group();
  g.add(box(m, r * 1.9, r * 2.5, 0.03, 0, y + r * 0.35, z));
  g.add(cyl(m, r * 0.56, r * 0.56, 0.032, 8, 0, y + r * 1.18, z));
  g.add(cyl('chrome', 0.0028, 0.0028, r * 2.2, 6, 0, y - r * 0.55, z, 0, 0, Math.PI / 2));
  return g;
}

// Perforated barrel heat-shield shroud with dark cooling recesses & reinforcement ribs.
export function heatShield(m = 'steel', w = 0.056, h = 0.04, len = 0.24, z = -0.22, y = 0.02, slots = 5) {
  const g = new T.Group();
  g.add(chamferBox(m, w, h, len, 0, y, z, 0.003));
  for (let i = 0; i < slots; i++) {
    const sz = z + len * 0.36 - (slots === 1 ? 0 : (i / (slots - 1)) * len * 0.72);
    g.add(box('voidBlack', w + 0.003, h * 0.28, len / (slots * 2.1), 0, y + h * 0.14, sz));
    g.add(box('darkSteel', w + 0.004, h * 0.12, 0.005, 0, y - h * 0.28, sz));
  }
  return g;
}

// Rear T-shaped charging handle latch.
export function chargingHandle(z = 0.125, y = 0.042, m = 'darkSteel') {
  const g = new T.Group();
  g.add(box(m, 0.036, 0.009, 0.018, 0, y, z));
  g.add(box('chrome', 0.01, 0.007, 0.014, -0.02, y, z + 0.002));
  return g;
}

// Receiver takedown & pivot pin bosses.
export function receiverPins(zA = -0.065, zB = 0.095, y = -0.012, halfW = 0.023, m = 'chrome') {
  const g = new T.Group();
  g.add(cyl(m, 0.0042, 0.0042, halfW * 2.08, 8, 0, y, zA, 0, 0, Math.PI / 2));
  g.add(cyl(m, 0.0042, 0.0042, halfW * 2.08, 8, 0, y, zB, 0, 0, Math.PI / 2));
  return g;
}

// Compact QD sling swivel loop.
export function slingLoop(x = 0.026, y = -0.008, z = 0.145, m = 'darkSteel') {
  const g = new T.Group();
  g.add(cyl('chrome', 0.005, 0.005, 0.008, 8, x, y, z, 0, 0, Math.PI / 2));
  g.add(torus(m, 0.011, 0.0022, Math.PI * 2, x + (x >= 0 ? 0.007 : -0.007), y - 0.008, z, 0, Math.PI / 2, 0));
  return g;
}

// Folded precision bipod with pivot yoke, tension springs, and ribbed rubber feet.
export function bipodAssembly(z = -0.3, y = -0.024, len = 0.22, m = 'darkSteel') {
  const g = new T.Group();
  g.add(box(m, 0.056, 0.016, 0.036, 0, y + 0.006, z));
  for (const side of [-1, 1]) {
    g.add(cyl('steel', 0.008, 0.008, 0.014, 8, side * 0.026, y, z + 0.008, 0, 0, Math.PI / 2));
    g.add(tube(m, 0.006, z + 0.01, z + len - 0.02, y, side * 0.032, 8));
    g.add(cyl('chrome', 0.0072, 0.0072, 0.026, 8, side * 0.032, y, z + len * 0.34, Math.PI / 2, 0, 0));
    g.add(cyl('rubber', 0.0105, 0.0085, 0.024, 8, side * 0.032, y, z + len - 0.008, Math.PI / 2, 0, 0));
  }
  return g;
}

// Tactical shotgun side-saddle shell holder with red shells and brass bases.
export function shellHolder(x = -0.026, y = 0.012, z = 0.02, count = 4, m = 'mattePoly') {
  const g = new T.Group();
  g.add(box(m, 0.008, 0.028, count * 0.022 + 0.01, x, y, z));
  for (let i = 0; i < count; i++) {
    const sz = z - ((count - 1) * 0.5 - i) * 0.021;
    g.add(cyl('redAccent', 0.0075, 0.0075, 0.034, 8, x - (x < 0 ? 0.007 : -0.007), y + 0.002, sz, 0, 0, 0));
    g.add(cyl('brass', 0.0078, 0.0078, 0.01, 8, x - (x < 0 ? 0.007 : -0.007), y - 0.017, sz, 0, 0, 0));
  }
  return g;
}

export function mkSocket(name, x = 0, y = 0, z = 0) {
  const o = new T.Object3D();
  o.name = name;
  o.position.set(x, y, z);
  return o;
}

export function makeRig(id, signature) {
  const root = new T.Group();
  root.name = `weapon_${id}`;
  const body = new T.Group();
  body.name = 'body';
  root.add(body);
  root.userData = {
    weaponId: id,
    rigSignature: signature,
    rig: {
      magMesh: null,
      boltMesh: null,
      slideMesh: null,
      pumpMesh: null,
      topCoverMesh: null,
      breakBarrelMesh: null,
      cylinderMesh: null,
      warheadMesh: null,
      opticLens: null,
      reticleDot: null,
      muzzleFlashAnchor: null,
      muzzleSocket: null,
      ejectSocket: null,
      magSocket: null,
      boltSocket: null,
      opticSocket: null,
      gripSocket: null,
      foregripSocket: null,
      foregripMesh: null,
    },
  };
  return { root, body, rig: root.userData.rig };
}

export function finishRig(root, body, rig, cfg) {
  const muz = cfg.muzzle || [0, 0.02, -0.55];
  const ej = cfg.eject || [0.025, 0.025, 0.01];
  const mg = cfg.mag || [0, -0.05, -0.05];
  const bl = cfg.bolt || [0.025, 0.025, 0.02];
  const op = cfg.optic || [0, 0.06, 0.0];
  const gr = cfg.grip || [0, -0.08, 0.11];

  const muzzleSocket = mkSocket('muzzleSocket', muz[0], muz[1], muz[2]);
  const ejectSocket = mkSocket('ejectSocket', ej[0], ej[1], ej[2]);
  const magSocket = mkSocket('magSocket', mg[0], mg[1], mg[2]);
  const boltSocket = mkSocket('boltSocket', bl[0], bl[1], bl[2]);
  const opticSocket = mkSocket('opticSocket', op[0], op[1], op[2]);
  const gripSocket = mkSocket('gripSocket', gr[0], gr[1], gr[2]);
  const muzzleFlashAnchor = mkSocket('muzzleFlashAnchor', muz[0], muz[1], muz[2] - 0.02);

  root.add(muzzleSocket, ejectSocket, magSocket, boltSocket, opticSocket, gripSocket, muzzleFlashAnchor);
  rig.muzzleSocket = muzzleSocket;
  rig.ejectSocket = ejectSocket;
  rig.magSocket = magSocket;
  rig.boltSocket = boltSocket;
  rig.opticSocket = opticSocket;
  rig.gripSocket = gripSocket;
  rig.muzzleFlashAnchor = muzzleFlashAnchor;

  if (cfg.foregrip) {
    const fg = cfg.foregrip;
    const foregripSocket = mkSocket('foregripSocket', fg[0], fg[1], fg[2]);
    root.add(foregripSocket);
    rig.foregripSocket = foregripSocket;
  }
  if (cfg.foregripMesh) {
    cfg.foregripMesh.userData.restPos = cfg.foregripMesh.position.clone();
    cfg.foregripMesh.userData.restRot = cfg.foregripMesh.rotation.clone();
    rig.foregripMesh = cfg.foregripMesh;
  }

  if (cfg.magMesh) {
    cfg.magMesh.userData.restPos = cfg.magMesh.position.clone();
    cfg.magMesh.userData.restRot = cfg.magMesh.rotation.clone();
    rig.magMesh = cfg.magMesh;
  }
  if (cfg.boltMesh) {
    cfg.boltMesh.userData.restPos = cfg.boltMesh.position.clone();
    cfg.boltMesh.userData.restRot = cfg.boltMesh.rotation.clone();
    rig.boltMesh = cfg.boltMesh;
  }
  if (cfg.slideMesh) {
    cfg.slideMesh.userData.restPos = cfg.slideMesh.position.clone();
    cfg.slideMesh.userData.restRot = cfg.slideMesh.rotation.clone();
    rig.slideMesh = cfg.slideMesh;
  }
  if (cfg.pumpMesh) {
    cfg.pumpMesh.userData.restPos = cfg.pumpMesh.position.clone();
    cfg.pumpMesh.userData.restRot = cfg.pumpMesh.rotation.clone();
    rig.pumpMesh = cfg.pumpMesh;
  }
  if (cfg.topCoverMesh) {
    cfg.topCoverMesh.userData.restPos = cfg.topCoverMesh.position.clone();
    cfg.topCoverMesh.userData.restRot = cfg.topCoverMesh.rotation.clone();
    rig.topCoverMesh = cfg.topCoverMesh;
  }
  if (cfg.breakBarrelMesh) {
    cfg.breakBarrelMesh.userData.restPos = cfg.breakBarrelMesh.position.clone();
    cfg.breakBarrelMesh.userData.restRot = cfg.breakBarrelMesh.rotation.clone();
    rig.breakBarrelMesh = cfg.breakBarrelMesh;
  }
  if (cfg.cylinderMesh) {
    cfg.cylinderMesh.userData.restPos = cfg.cylinderMesh.position.clone();
    cfg.cylinderMesh.userData.restRot = cfg.cylinderMesh.rotation.clone();
    rig.cylinderMesh = cfg.cylinderMesh;
  }
  if (cfg.warheadMesh) {
    cfg.warheadMesh.userData.restPos = cfg.warheadMesh.position.clone();
    cfg.warheadMesh.userData.restRot = cfg.warheadMesh.rotation.clone();
    rig.warheadMesh = cfg.warheadMesh;
  }
  // Auto-bind opticLens and reticleDot hooks for ADS/zero-parallax telemetry & alpha sorting safety
  let foundLens = cfg.opticLens || null;
  let foundReticle = cfg.reticleDot || null;
  if (!foundLens || !foundReticle) {
    root.traverse((obj) => {
      if (!obj.isMesh) return;
      if (!foundLens && (obj.userData?.isOpticLens || obj.userData?.matName === 'opticLens')) foundLens = obj;
      if (!foundReticle && (obj.userData?.isReticle || obj.userData?.matName === 'opticReticle')) foundReticle = obj;
    });
  }
  rig.opticLens = foundLens;
  rig.reticleDot = foundReticle;
  return root;
}

export function disposeWeaponModel(root) {
  if (!root) return;
  if (root.userData) root.userData._disposed = true;
  root.traverse((obj) => {
    if (obj.userData?._ownedTex) {
      const texs = Array.isArray(obj.userData._ownedTex) ? obj.userData._ownedTex : [obj.userData._ownedTex];
      for (const tex of texs) tex?.dispose?.();
    }
    if (obj.isMesh && obj.userData?._ownedMat && obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) m?.dispose?.();
    }
    if (obj.isMesh && obj.userData?._ownedGeo && obj.geometry?.dispose) {
      obj.geometry.dispose();
    }
  });
}

export function clearWeaponTextureCache(keepId = null) {
  const keepCanon = keepId ? normalizeWeaponId(keepId) || keepId : null;
  _clearWeaponTexCache(keepCanon);
  if (!keepCanon) {
    for (const r of _reticleCache.values()) {
      r.mat?.dispose?.();
      r.tex?.dispose?.();
    }
    _reticleCache.clear();
  }
}

export function getWeaponTextureCacheStats() {
  return {
    ..._getWeaponTexCacheStats(),
    reticleTextures: _reticleCache.size,
  };
}

export function partCount(root) {
  let n = 0;
  root.traverse((o) => { if (o.isMesh) n++; });
  return n;
}
