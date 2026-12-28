// 10 bespoke Light Machine Gun (lmg) viewmodel builders — belt-fed covers, drums, top-mag Bren, bullpup LSW.
import * as T from '../three.module.min.js';
import {
  box,
  cyl,
  tube,
  cone,
  torus,
  ext,
  chamferBox,
  rail,
  ironSights,
  scope,
  integratedOptic,
  flashHider,
  muzzleBrake,
  ejectionPort,
  triggerGuard,
  gasBlock,
  heatShield,
  receiverPins,
  slingLoop,
  bipodAssembly,
  makeRig,
  finishRig,
} from './primitives.js';

function bipod(z, y = -0.02, len = 0.22) {
  return bipodAssembly(z, y, len, 'darkSteel');
}

function lmgGrip(m = 'polymer', z = 0.135, y = -0.036) {
  const g = new T.Group();
  g.add(ext(m, 0.032, [z - 0.022, y, z + 0.022, y, z + 0.056, y - 0.125, z + 0.012, y - 0.135]));
  g.add(box('rubber', 0.028, 0.092, 0.009, 0, y - 0.064, z + 0.039, -0.25, 0, 0));
  g.add(box('darkSteel', 0.03, 0.009, 0.044, 0, y - 0.13, z + 0.034));
  return g;
}

function feedCover(w, len, z, y, m = 'darkSteel') {
  const piv = new T.Group();
  piv.position.set(0, y, z - len * 0.5);
  piv.add(chamferBox(m, w, 0.024, len, 0, 0.012, len * 0.5, 0.003));
  piv.add(rail(-len * 0.42, len * 0.42, 0.028, 0.026, w * 0.72));
  piv.children[piv.children.length - 1].position.z = len * 0.5;
  // Front pivot hinge pin & rear cover release latch ears
  piv.add(cyl('chrome', 0.004, 0.004, w + 0.012, 8, 0, 0.012, 0.01, 0, 0, Math.PI / 2));
  piv.add(box('steel', w * 0.58, 0.014, 0.018, 0, 0.014, len - 0.006));
  return piv;
}

// Exposed linked brass belt peeking into the receiver feed tray.
function beltStrip(xSide = -0.036, y = 0.028, z = -0.028, count = 4) {
  const g = new T.Group();
  for (let i = 0; i < count; i++) {
    const cz = z + (i - (count - 1) * 0.5) * 0.014;
    g.add(cyl('brass', 0.0048, 0.0048, 0.028, 8, xSide, y - i * 0.002, cz, 0, 0, Math.PI / 2));
    g.add(box('darkSteel', 0.012, 0.005, 0.006, xSide + (xSide < 0 ? 0.004 : -0.004), y - i * 0.002, cz));
  }
  return g;
}

export const LMG_BUILDERS = {
  m249() {
    const { root, body, rig } = makeRig('m249', 'lmg_m249_saw_heatshield_greenbox_cover');
    body.add(chamferBox('parker', 0.062, 0.072, 0.28, 0, 0.004, 0.02, 0.004));
    body.add(ejectionPort(0.033, 0.018, 0.02, 0.066, 0.022, 1, 'darkSteel'));
    body.add(receiverPins(-0.085, 0.12, -0.014, 0.032, 'chrome'));
    body.add(triggerGuard(0.076, -0.032, 'darkSteel', 0.014));
    body.add(slingLoop(0.032, 0.0, 0.155, 'darkSteel'));
    body.add(beltStrip(-0.036, 0.028, -0.032, 4));
    // Perforated SAW heat shield + heavy barrel + gas block + carry handle
    body.add(heatShield('steel', 0.058, 0.044, 0.28, -0.24, 0.022, 5));
    body.add(tube('darkSteel', 0.013, -0.14, -0.60, 0.02));
    body.add(gasBlock(-0.41, 0.02, 0.017, 'darkSteel'));
    body.add(flashHider('darkSteel', 0.016, 0.046, -0.62, 0.02));
    body.add(torus('steel', 0.028, 0.005, Math.PI, 0.025, 0.058, -0.19, 0, Math.PI / 2, 0));
    body.add(cyl('mattePoly', 0.009, 0.009, 0.044, 8, 0.025, 0.086, -0.19, Math.PI / 2, 0, 0));
    body.add(bipod(-0.36, -0.022, 0.2));
    // SAW skeleton buttstock
    body.add(ext('mattePoly', 0.044, [0.16, 0.022, 0.39, 0.008, 0.39, -0.1, 0.16, -0.036]));
    body.add(chamferBox('rubber', 0.046, 0.112, 0.016, 0, -0.046, 0.396, 0.003));
    body.add(lmgGrip('mattePoly', 0.132, -0.036));
    const cover = feedCover(0.056, 0.21, 0.01, 0.042, 'darkSteel');
    const mag = new T.Group();
    mag.add(chamferBox('od', 0.088, 0.125, 0.095, 0, -0.098, -0.035, 0.004));
    mag.add(box('darkSteel', 0.056, 0.018, 0.098, 0, -0.034, -0.035));
    const bolt = cyl('chrome', 0.009, 0.009, 0.036, 8, 0.038, 0.012, 0.02, 0, 0, Math.PI / 2);
    root.add(cover, mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.02, -0.645], eject: [0.038, 0.022, 0.02], mag: [0, -0.055, -0.035], bolt: [0.042, 0.012, 0.02], optic: [0, 0.072, 0.01], grip: [0, -0.092, 0.138], magMesh: mag, boltMesh: bolt, topCoverMesh: cover });
  },

  rpd() {
    const { root, body, rig } = makeRig('rpd', 'lmg_rpd_wood_beltdrum_classic');
    body.add(chamferBox('steel', 0.056, 0.064, 0.25, 0, 0.004, 0.02, 0.003));
    body.add(ejectionPort(0.03, 0.016, 0.015, 0.058, 0.018, 1, 'darkSteel'));
    body.add(receiverPins(-0.075, 0.11, -0.014, 0.029, 'chrome'));
    body.add(triggerGuard(0.065, -0.03, 'darkSteel', 0.012));
    body.add(beltStrip(-0.033, 0.024, -0.028, 3));
    body.add(chamferBox('wood', 0.058, 0.042, 0.22, 0, -0.008, -0.21, 0.003));
    body.add(box('darkSteel', 0.06, 0.012, 0.018, 0, -0.008, -0.13)); // handguard band
    body.add(box('darkSteel', 0.06, 0.012, 0.018, 0, -0.008, -0.29));
    body.add(tube('darkSteel', 0.012, -0.12, -0.625, 0.016));
    body.add(gasBlock(-0.44, 0.016, 0.015, 'darkSteel'));
    body.add(tube('steel', 0.01, -0.22, -0.45, -0.008));
    body.add(cyl('voidBlack', 0.007, 0.007, 0.01, 8, 0, 0.016, -0.642));
    body.add(bipod(-0.46, -0.018, 0.22));
    body.add(ext('wood', 0.04, [0.145, 0.022, 0.37, -0.028, 0.37, -0.122, 0.145, -0.034]));
    body.add(box('steel', 0.042, 0.094, 0.008, 0, -0.075, 0.374));
    body.add(lmgGrip('wood', 0.118, -0.032));
    body.add(ironSights(-0.58, -0.06, 0.052));
    const cover = feedCover(0.052, 0.18, 0.01, 0.038, 'steel');
    // Circular Soviet belt drum pouch
    const mag = new T.Group();
    mag.add(cyl('od', 0.068, 0.068, 0.076, 18, 0, -0.088, -0.03));
    mag.add(torus('steel', 0.068, 0.003, Math.PI * 2, 0, -0.088, -0.068, 0, 0, 0));
    mag.add(box('brass', 0.036, 0.052, 0.016, 0.03, -0.02, -0.03));
    const bolt = cyl('chrome', 0.008, 0.008, 0.034, 8, 0.036, 0.012, 0.01, 0, 0, Math.PI / 2);
    root.add(cover, mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.016, -0.648], eject: [0.034, 0.018, 0.015], mag: [0, -0.055, -0.03], bolt: [0.038, 0.012, 0.01], optic: [0, 0.066, 0.01], grip: [0, -0.088, 0.122], magMesh: mag, boltMesh: bolt, topCoverMesh: cover });
  },

  mg4() {
    const { root, body, rig } = makeRig('mg4', 'lmg_mg4_hk_quadrail_blackpouch');
    body.add(chamferBox('darkSteel', 0.062, 0.074, 0.3, 0, 0.006, 0.01, 0.004));
    body.add(ejectionPort(0.033, 0.018, 0.02, 0.066, 0.02, 1, 'darkSteel'));
    body.add(receiverPins(-0.088, 0.118, -0.012, 0.032, 'chrome'));
    body.add(triggerGuard(0.078, -0.032, 'polymer', 0.014));
    body.add(beltStrip(-0.036, 0.028, -0.032, 4));
    body.add(chamferBox('polymer', 0.06, 0.058, 0.25, 0, 0.008, -0.25, 0.004));
    for (let i = 0; i < 6; i++) body.add(box('steel', 0.066, 0.012, 0.014, 0, 0.008, -0.15 - i * 0.036));
    body.add(tube('steel', 0.012, -0.36, -0.585, 0.02));
    body.add(gasBlock(-0.42, 0.02, 0.016, 'darkSteel'));
    body.add(flashHider('darkSteel', 0.016, 0.044, -0.602, 0.02));
    body.add(bipod(-0.37, -0.022, 0.21));
    body.add(ext('polymer', 0.042, [0.16, 0.03, 0.38, 0.014, 0.38, -0.086, 0.16, -0.03]));
    body.add(chamferBox('rubber', 0.044, 0.104, 0.016, 0, -0.036, 0.386, 0.003));
    body.add(lmgGrip('polymer', 0.135, -0.034));
    const cover = feedCover(0.058, 0.22, 0.0, 0.044, 'darkSteel');
    const mag = new T.Group();
    mag.add(chamferBox('mattePoly', 0.092, 0.132, 0.098, 0, -0.102, -0.035, 0.004));
    mag.add(box('darkSteel', 0.058, 0.018, 0.1, 0, -0.034, -0.035));
    const bolt = box('chrome', 0.024, 0.014, 0.038, 0.04, 0.014, 0.02);
    root.add(cover, mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.02, -0.625], eject: [0.038, 0.022, 0.02], mag: [0, -0.055, -0.035], bolt: [0.042, 0.014, 0.02], optic: [0, 0.074, 0.0], grip: [0, -0.092, 0.14], magMesh: mag, boltMesh: bolt, topCoverMesh: cover });
  },

  mk48() {
    const { root, body, rig } = makeRig('mk48', 'lmg_mk48_fde_762_crane_fluted');
    body.add(chamferBox('fde', 0.064, 0.074, 0.28, 0, 0.006, 0.02, 0.004));
    body.add(ejectionPort(0.034, 0.018, 0.02, 0.068, 0.022, 1, 'darkSteel'));
    body.add(receiverPins(-0.088, 0.12, -0.012, 0.033, 'chrome'));
    body.add(triggerGuard(0.076, -0.032, 'darkSteel', 0.014));
    body.add(slingLoop(0.033, 0.002, 0.155, 'darkSteel'));
    body.add(beltStrip(-0.037, 0.028, -0.028, 4));
    body.add(heatShield('tan', 0.06, 0.052, 0.24, -0.22, 0.012, 4));
    body.add(tube('steel', 0.014, -0.32, -0.55, 0.02));
    body.add(gasBlock(-0.39, 0.02, 0.017, 'darkSteel'));
    body.add(muzzleBrake('darkSteel', 0.018, 0.056, -0.576, 0.02, 0, 2));
    body.add(bipod(-0.33, -0.02, 0.19));
    body.add(tube('steel', 0.018, 0.16, 0.35, 0.014));
    body.add(chamferBox('fde', 0.052, 0.095, 0.125, 0, -0.006, 0.335, 0.004));
    body.add(box('rubber', 0.054, 0.098, 0.016, 0, -0.006, 0.402));
    body.add(lmgGrip('mattePoly', 0.132, -0.034));
    const cover = feedCover(0.06, 0.21, 0.01, 0.044, 'tan');
    const mag = new T.Group();
    mag.add(chamferBox('tan', 0.092, 0.128, 0.102, 0, -0.098, -0.03, 0.004));
    mag.add(box('darkSteel', 0.06, 0.018, 0.105, 0, -0.032, -0.03));
    const bolt = cyl('chrome', 0.009, 0.009, 0.038, 8, 0.04, 0.014, 0.02, 0, 0, Math.PI / 2);
    root.add(cover, mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.02, -0.605], eject: [0.04, 0.022, 0.02], mag: [0, -0.055, -0.03], bolt: [0.044, 0.014, 0.02], optic: [0, 0.074, 0.01], grip: [0, -0.092, 0.138], magMesh: mag, boltMesh: bolt, topCoverMesh: cover });
  },

  sa80_lsw() {
    const { root, body, rig } = makeRig('sa80_lsw', 'lmg_sa80_lsw_od_bullpup_susat');
    // Distinctive OD green British bullpup LSW chassis
    body.add(chamferBox('od', 0.048, 0.092, 0.46, 0, -0.004, 0.05, 0.004));
    body.add(chamferBox('darkSteel', 0.046, 0.038, 0.24, 0, 0.042, -0.02, 0.003));
    body.add(ejectionPort(0.026, 0.022, 0.14, 0.062, 0.018, 1, 'darkSteel'));
    body.add(receiverPins(-0.08, 0.11, -0.016, 0.025, 'chrome'));
    body.add(triggerGuard(-0.068, -0.046, 'polymer', 0.012));
    // Heavy long LSW barrel + gas block + forward bipod
    body.add(tube('steel', 0.013, -0.17, -0.585, 0.022));
    body.add(gasBlock(-0.32, 0.022, 0.015, 'darkSteel'));
    body.add(flashHider('darkSteel', 0.016, 0.044, -0.602, 0.022));
    body.add(bipod(-0.51, 0.0, 0.22));
    // SUSAT open-frame carry optic with glowing CoD-style ring-dot reticle
    body.add(integratedOptic(0.14, 0.02, -0.02, 0.092, 'darkSteel', 'ringdot'));
    body.add(lmgGrip('polymer', -0.015, -0.042));
    body.add(chamferBox('rubber', 0.05, 0.105, 0.022, 0, -0.004, 0.288, 0.003));
    // Rear bullpup curved box mag
    const mag = new T.Group();
    mag.add(ext('parker', 0.026, [0.15, -0.042, 0.205, -0.042, 0.185, -0.19, 0.132, -0.182]));
    mag.add(box('darkSteel', 0.03, 0.01, 0.056, 0, -0.186, 0.158, 0.14, 0, 0));
    const bolt = cyl('chrome', 0.008, 0.008, 0.032, 8, 0.032, 0.032, 0.12, 0, 0, Math.PI / 2);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.625], eject: [0.03, 0.022, 0.14], mag: [0, -0.048, 0.175], bolt: [0.034, 0.032, 0.12], optic: [0, 0.092, -0.02], grip: [0, -0.092, -0.01], magMesh: mag, boltMesh: bolt });
  },

  m60() {
    const { root, body, rig } = makeRig('m60', 'lmg_m60_pig_flatshroud_tallfront');
    // Iconic rectangular flat-sided "Pig" barrel shroud
    body.add(chamferBox('parker', 0.064, 0.072, 0.34, 0, 0.004, 0.02, 0.004));
    body.add(ejectionPort(0.034, 0.018, 0.02, 0.072, 0.022, 1, 'darkSteel'));
    body.add(receiverPins(-0.09, 0.14, -0.014, 0.033, 'chrome'));
    body.add(triggerGuard(0.068, -0.03, 'darkSteel', 0.014));
    body.add(beltStrip(-0.038, 0.026, -0.02, 4));
    body.add(heatShield('darkSteel', 0.06, 0.062, 0.3, -0.3, 0.014, 6));
    body.add(tube('steel', 0.013, -0.44, -0.68, 0.022));
    body.add(flashHider('darkSteel', 0.017, 0.048, -0.684, 0.022));
    // Tall triangular front sight fin
    body.add(ext('darkSteel', 0.016, [-0.635, 0.02, -0.60, 0.02, -0.618, 0.098]));
    body.add(box('redAccent', 0.004, 0.006, 0.004, 0, 0.094, -0.618));
    body.add(bipod(-0.56, -0.01, 0.24));
    body.add(ext('mattePoly', 0.048, [0.19, 0.032, 0.41, 0.012, 0.41, -0.098, 0.19, -0.032]));
    body.add(chamferBox('rubber', 0.05, 0.114, 0.016, 0, -0.044, 0.416, 0.003));
    body.add(lmgGrip('polymer', 0.12, -0.032));
    const cover = feedCover(0.062, 0.22, 0.01, 0.042, 'darkSteel');
    const mag = new T.Group();
    mag.add(chamferBox('od', 0.075, 0.125, 0.11, -0.065, -0.048, -0.02, 0.004));
    mag.add(box('brass', 0.048, 0.036, 0.026, -0.035, 0.018, -0.02));
    const bolt = cyl('chrome', 0.01, 0.01, 0.038, 8, 0.042, 0.016, 0.02, 0, 0, Math.PI / 2);
    root.add(cover, mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.708], eject: [0.04, 0.02, 0.02], mag: [-0.065, -0.048, -0.02], bolt: [0.044, 0.016, 0.02], optic: [0, 0.072, 0.01], grip: [0, -0.092, 0.126], magMesh: mag, boltMesh: bolt, topCoverMesh: cover });
  },

  pkm() {
    const { root, body, rig } = makeRig('pkm', 'lmg_pkm_wood_thumbhole_sidetin');
    body.add(chamferBox('steel', 0.058, 0.068, 0.28, 0, 0.004, 0.02, 0.003));
    body.add(ejectionPort(-0.031, 0.018, 0.02, 0.068, 0.02, -1, 'darkSteel'));
    body.add(receiverPins(-0.088, 0.122, -0.014, 0.03, 'chrome'));
    body.add(triggerGuard(0.078, -0.03, 'darkSteel', 0.012));
    body.add(beltStrip(0.034, 0.026, -0.028, 4));
    body.add(tube('darkSteel', 0.012, -0.12, -0.68, 0.02));
    body.add(gasBlock(-0.48, 0.02, 0.015, 'darkSteel'));
    body.add(tube('parker', 0.011, -0.12, -0.48, -0.012));
    body.add(cyl('darkSteel', 0.016, 0.013, 0.07, 10, 0, 0.02, -0.7));
    body.add(cyl('voidBlack', 0.007, 0.007, 0.01, 8, 0, 0.02, -0.733));
    body.add(bipod(-0.5, -0.016, 0.22));
    // Skeletonized wooden thumbhole stock
    body.add(ext('wood', 0.04, [0.16, 0.024, 0.39, -0.022, 0.39, -0.12, 0.16, -0.038]));
    body.add(box('voidBlack', 0.044, 0.042, 0.105, 0, -0.026, 0.265));
    body.add(box('steel', 0.042, 0.1, 0.008, 0, -0.071, 0.394));
    body.add(lmgGrip('wood', 0.132, -0.034));
    body.add(ironSights(-0.62, -0.05, 0.056));
    const cover = feedCover(0.056, 0.22, 0.0, 0.04, 'steel');
    // Signature side-offset curved green ammo tin
    const mag = new T.Group();
    mag.add(chamferBox('od', 0.082, 0.135, 0.118, 0.052, -0.088, -0.028, 0.004));
    mag.add(box('darkSteel', 0.084, 0.01, 0.12, 0.052, -0.02, -0.028));
    const bolt = cyl('chrome', 0.008, 0.008, 0.036, 8, 0.036, 0.014, 0.02, 0, 0, Math.PI / 2);
    root.add(cover, mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.02, -0.735], eject: [-0.036, 0.02, 0.02], mag: [0.052, -0.088, -0.028], bolt: [0.038, 0.014, 0.02], optic: [0, 0.068, 0.0], grip: [0, -0.092, 0.136], magMesh: mag, boltMesh: bolt, topCoverMesh: cover });
  },

  bren() {
    const { root, body, rig } = makeRig('bren', 'lmg_bren_top_mounted_curvedmag');
    body.add(chamferBox('parker', 0.05, 0.068, 0.34, 0, 0.006, 0.02, 0.003));
    body.add(ejectionPort(0.0, -0.03, 0.02, 0.062, 0.014, 1, 'darkSteel'));
    body.add(receiverPins(-0.095, 0.145, -0.012, 0.026, 'chrome'));
    body.add(triggerGuard(0.095, -0.026, 'darkSteel', 0.012));
    body.add(tube('darkSteel', 0.013, -0.14, -0.64, 0.022));
    body.add(gasBlock(-0.44, 0.022, 0.016, 'darkSteel'));
    body.add(tube('steel', 0.011, -0.14, -0.44, -0.012));
    body.add(cone('darkSteel', 0.022, 0.055, 10, 0, 0.022, -0.665, Math.PI / 2));
    body.add(cyl('voidBlack', 0.009, 0.009, 0.01, 8, 0, 0.022, -0.692));
    body.add(bipod(-0.44, -0.016, 0.22));
    body.add(ext('wood', 0.042, [0.19, 0.018, 0.42, -0.028, 0.42, -0.13, 0.19, -0.036]));
    body.add(box('brass', 0.044, 0.104, 0.009, 0, -0.079, 0.424));
    body.add(lmgGrip('wood', 0.15, -0.03));
    // Offset iron sights clear of the top mag
    body.add(box('darkSteel', 0.008, 0.034, 0.012, -0.028, 0.056, -0.44));
    body.add(box('darkSteel', 0.016, 0.028, 0.018, -0.028, 0.054, 0.08));
    // Unmistakable TOP-MOUNTED curved steel box magazine sticking upward!
    const mag = new T.Group();
    mag.add(ext('steel', 0.028, [-0.04, 0.04, 0.018, 0.04, 0.002, 0.13, -0.045, 0.205, -0.098, 0.188, -0.048, 0.12]));
    mag.add(box('darkSteel', 0.032, 0.01, 0.058, 0, 0.198, -0.072, 0.34, 0, 0));
    const bolt = cyl('chrome', 0.008, 0.008, 0.034, 8, 0.034, 0.012, 0.03, 0, 0, Math.PI / 2);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.695], eject: [0, -0.045, 0.02], mag: [0, 0.045, -0.01], bolt: [0.036, 0.012, 0.03], optic: [-0.028, 0.068, 0.04], grip: [0, -0.088, 0.154], magMesh: mag, boltMesh: bolt });
  },

  bruen_mk9() {
    const { root, body, rig } = makeRig('bruen_mk9', 'lmg_bruen_mk9_para_skeleton_softdrum');
    body.add(chamferBox('mattePoly', 0.06, 0.072, 0.28, 0, 0.006, 0.02, 0.004));
    body.add(ejectionPort(0.032, 0.018, 0.02, 0.064, 0.02, 1, 'darkSteel'));
    body.add(receiverPins(-0.086, 0.118, -0.012, 0.031, 'chrome'));
    body.add(triggerGuard(0.076, -0.032, 'polymer', 0.014));
    body.add(beltStrip(-0.035, 0.028, -0.032, 4));
    body.add(heatShield('darkSteel', 0.054, 0.048, 0.22, -0.22, 0.014, 4));
    body.add(tube('steel', 0.013, -0.32, -0.5, 0.02));
    body.add(gasBlock(-0.37, 0.02, 0.016, 'darkSteel'));
    body.add(flashHider('darkSteel', 0.017, 0.046, -0.514, 0.02));
    // Skeletonized Para stock
    body.add(chamferBox('darkSteel', 0.016, 0.014, 0.2, 0, 0.024, 0.255, 0.002));
    body.add(chamferBox('darkSteel', 0.016, 0.014, 0.2, 0, -0.026, 0.255, 0.002));
    body.add(chamferBox('rubber', 0.042, 0.098, 0.02, 0, -0.002, 0.36, 0.003));
    body.add(lmgGrip('polymer', 0.132, -0.034));
    const cover = feedCover(0.056, 0.2, 0.01, 0.044, 'darkSteel');
    // Black soft-pouch drum mag with stitched rim
    const mag = new T.Group();
    mag.add(cyl('mattePoly', 0.062, 0.062, 0.086, 18, 0, -0.088, -0.032));
    mag.add(torus('darkSteel', 0.063, 0.003, Math.PI * 2, 0, -0.088, -0.075, 0, 0, 0));
    mag.add(box('darkSteel', 0.044, 0.026, 0.088, 0, -0.036, -0.032));
    const bolt = box('chrome', 0.022, 0.014, 0.038, 0.038, 0.016, 0.02);
    root.add(cover, mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.02, -0.54], eject: [0.036, 0.022, 0.02], mag: [0, -0.055, -0.032], bolt: [0.04, 0.016, 0.02], optic: [0, 0.072, 0.01], grip: [0, -0.092, 0.138], magMesh: mag, boltMesh: bolt, topCoverMesh: cover });
  },

  holger26() {
    const { root, body, rig } = makeRig('holger26', 'lmg_holger26_g36_dualoptic_cdrum');
    body.add(chamferBox('polymer', 0.05, 0.074, 0.38, 0, 0.012, -0.04, 0.004));
    body.add(ejectionPort(0.026, 0.018, 0.025, 0.058, 0.018, 1, 'darkSteel'));
    body.add(receiverPins(-0.085, 0.095, -0.014, 0.026, 'chrome'));
    body.add(triggerGuard(0.056, -0.026, 'polymer', 0.012));
    // Iconic G36 dual-optic carry handle arch
    body.add(chamferBox('mattePoly', 0.034, 0.022, 0.27, 0, 0.082, -0.02, 0.003));
    body.add(box('mattePoly', 0.024, 0.038, 0.022, 0, 0.062, -0.14));
    body.add(box('mattePoly', 0.024, 0.038, 0.022, 0, 0.062, 0.1));
    body.add(integratedOptic(0.11, 0.017, -0.01, 0.095, 'polymer', 'ringdot'));
    body.add(chamferBox('mattePoly', 0.052, 0.05, 0.24, 0, 0.012, -0.27, 0.003));
    for (let i = 0; i < 4; i++) body.add(box('voidBlack', 0.056, 0.016, 0.028, 0, 0.012, -0.18 - i * 0.042));
    body.add(tube('steel', 0.012, -0.38, -0.562, 0.018));
    body.add(flashHider('darkSteel', 0.015, 0.04, -0.568, 0.018));
    body.add(bipod(-0.4, -0.02, 0.2));
    body.add(ext('polymer', 0.038, [0.15, 0.03, 0.36, 0.02, 0.36, -0.08, 0.15, -0.02]));
    body.add(chamferBox('rubber', 0.04, 0.104, 0.016, 0, -0.03, 0.366, 0.003));
    body.add(lmgGrip('polymer', 0.115, -0.032));
    // Signature twin side-by-side Beta C-drum magazine with rear clear windows & brass rounds!
    const mag = new T.Group();
    mag.add(box('mattePoly', 0.03, 0.08, 0.054, 0, -0.06, -0.04));
    mag.add(cyl('darkSteel', 0.052, 0.052, 0.058, 16, -0.058, -0.092, -0.04));
    mag.add(cyl('darkSteel', 0.052, 0.052, 0.058, 16, 0.058, -0.092, -0.04));
    mag.add(cyl('brass', 0.022, 0.022, 0.046, 10, -0.058, -0.092, -0.04));
    mag.add(cyl('brass', 0.022, 0.022, 0.046, 10, 0.058, -0.092, -0.04));
    mag.add(cyl('transMag', 0.03, 0.03, 0.062, 12, -0.058, -0.092, -0.04));
    mag.add(cyl('transMag', 0.03, 0.03, 0.062, 12, 0.058, -0.092, -0.04));
    const bolt = box('gunmetal', 0.018, 0.012, 0.04, 0, 0.056, -0.04);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.018, -0.585], eject: [0.028, 0.018, 0.025], mag: [0, -0.06, -0.04], bolt: [0, 0.056, -0.04], optic: [0, 0.095, -0.01], grip: [0, -0.09, 0.12], magMesh: mag, boltMesh: bolt });
  },
};
