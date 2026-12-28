// 7 bespoke Marksman / Battle Rifle (dmr) viewmodel builders.
import * as T from '../three.module.min.js';
import {
  box, cyl, tube, torus, ext, rail, ironSights, scope,
  chamferBox, muzzleBrake, flashHider, ejectionPort, triggerGuard,
  magRelease, gasBlock, receiverPins, slingLoop, makeRig, finishRig,
} from './primitives.js';

function dmrGrip(m = 'polymer', z = 0.125, y = -0.032) {
  return ext(m, 0.03, [z - 0.02, y, z + 0.02, y, z + 0.052, y - 0.118, z + 0.01, y - 0.128]);
}

export const DMR_BUILDERS = {
  mk14_ebr() {
    const { root, body, rig } = makeRig('mk14_ebr', 'dmr_mk14_ebr_aluminum_chassis_oprod');
    body.add(chamferBox('titanium', 0.048, 0.052, 0.44, 0, -0.002, -0.04, 0.003));
    body.add(chamferBox('darkSteel', 0.042, 0.03, 0.24, 0, 0.032, 0.0, 0.002));
    body.add(rail(-0.24, 0.12, 0.052, 0.026, 0.036));
    for (let i = 0; i < 4; i++) body.add(box('voidBlack', 0.051, 0.01, 0.028, 0, 0.006, -0.11 - i * 0.042));
    body.add(tube('steel', 0.011, -0.26, -0.61, 0.022));
    body.add(gasBlock(-0.42, 0.022, 0.014, 'darkSteel'));
    body.add(muzzleBrake('darkSteel', 0.015, 0.052, -0.625, 0.022, 0, 2));
    body.add(ejectionPort(0.023, 0.028, 0.015, 0.068, 0.016, 1, 'darkSteel'));
    body.add(triggerGuard(0.072, -0.032, 'darkSteel', 0.012));
    body.add(magRelease(0.025, -0.028, -0.01, 'darkSteel'));
    body.add(receiverPins(-0.07, 0.095, -0.014, 0.024, 'chrome'));
    body.add(slingLoop(-0.026, -0.006, 0.15));
    // Exposed operating rod + dual-rail telescoping EBR stock with cheek riser
    body.add(tube('chrome', 0.006, -0.06, -0.32, 0.012, 0.028));
    body.add(tube('titanium', 0.007, 0.16, 0.36, 0.012, -0.022));
    body.add(tube('titanium', 0.007, 0.16, 0.36, 0.012, 0.022));
    body.add(chamferBox('rubber', 0.048, 0.032, 0.11, 0, 0.034, 0.285, 0.003));
    body.add(chamferBox('rubber', 0.048, 0.095, 0.022, 0, -0.008, 0.37, 0.003));
    body.add(dmrGrip('polymer', 0.125, -0.028));
    body.add(scope(0.22, 0.022, -0.02, 0.088, 'darkSteel', 2));
    const mag = new T.Group();
    mag.add(chamferBox('parker', 0.028, 0.145, 0.066, 0, -0.095, -0.045, 0.002));
    mag.add(box('darkSteel', 0.032, 0.01, 0.07, 0, -0.166, -0.045));
    const bolt = box('chrome', 0.018, 0.014, 0.046, 0.03, 0.028, 0.01);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.648], eject: [0.028, 0.028, 0.015], mag: [0, -0.04, -0.045], bolt: [0.034, 0.028, 0.01], optic: [0, 0.088, -0.02], grip: [0, -0.088, 0.128], magMesh: mag, boltMesh: bolt });
  },

  svt40() {
    const { root, body, rig } = makeRig('svt40', 'dmr_svt40_wood_perf_shroud');
    body.add(ext('wood', 0.038, [-0.28, 0.012, 0.14, 0.012, 0.39, -0.035, 0.39, -0.128, 0.14, -0.034, -0.28, -0.022]));
    body.add(box('steel', 0.04, 0.094, 0.012, 0, -0.08, 0.394)); // steel buttplate
    // Iconic perforated steel SVT-40 heat shroud with barrel band collars
    body.add(tube('steel', 0.02, -0.1, -0.46, 0.022, 0, 10));
    body.add(box('darkSteel', 0.042, 0.044, 0.014, 0, 0.016, -0.28));
    for (let i = 0; i < 6; i++) body.add(box('voidBlack', 0.042, 0.01, 0.022, 0, 0.026, -0.14 - i * 0.05));
    body.add(tube('darkSteel', 0.01, -0.46, -0.64, 0.022));
    body.add(gasBlock(-0.46, 0.024, 0.014, 'darkSteel'));
    body.add(muzzleBrake('darkSteel', 0.014, 0.048, -0.66, 0.022, 0, 2));
    body.add(chamferBox('darkSteel', 0.034, 0.026, 0.18, 0, 0.028, 0.02, 0.002));
    body.add(ejectionPort(0.018, 0.024, 0.02, 0.052, 0.014, 1, 'darkSteel'));
    body.add(triggerGuard(0.088, -0.026, 'darkSteel', 0.01));
    body.add(receiverPins(-0.045, 0.09, 0.018, 0.02, 'chrome'));
    body.add(slingLoop(-0.022, -0.02, 0.22));
    body.add(ironSights(-0.65, -0.08, 0.05));
    const mag = new T.Group();
    mag.add(ext('parker', 0.024, [-0.085, -0.02, -0.02, -0.02, -0.034, -0.108, -0.095, -0.102]));
    mag.add(box('darkSteel', 0.028, 0.009, 0.064, 0, -0.106, -0.064, 0.09, 0, 0));
    const bolt = new T.Group();
    bolt.add(cyl('chrome', 0.008, 0.008, 0.03, 8, 0.028, 0.028, 0.02, 0, 0, Math.PI / 2));
    bolt.add(box('steel', 0.014, 0.012, 0.058, 0.012, 0.032, 0.01));
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.685], eject: [0, 0.046, 0.02], mag: [0, -0.035, -0.05], bolt: [0.032, 0.028, 0.02], optic: [0, 0.056, 0.02], grip: [0, -0.058, 0.16], magMesh: mag, boltMesh: bolt });
  },

  sks() {
    const { root, body, rig } = makeRig('sks', 'dmr_sks_carbine_wood_bayonet');
    body.add(ext('wood', 0.038, [-0.36, 0.012, 0.14, 0.014, 0.37, -0.034, 0.37, -0.122, 0.14, -0.032, -0.36, -0.018]));
    body.add(box('steel', 0.04, 0.09, 0.012, 0, -0.078, 0.374)); // steel buttplate
    body.add(box('darkSteel', 0.041, 0.038, 0.012, 0, 0.004, -0.355)); // front barrel ferrule
    body.add(chamferBox('steel', 0.034, 0.028, 0.18, 0, 0.026, 0.01, 0.002));
    body.add(ejectionPort(0.018, 0.024, 0.015, 0.054, 0.014, 1, 'darkSteel'));
    body.add(receiverPins(-0.05, 0.088, 0.016, 0.02));
    body.add(tube('darkSteel', 0.011, -0.08, -0.62, 0.02));
    body.add(tube('parker', 0.009, -0.08, -0.34, 0.038));
    body.add(gasBlock(-0.34, 0.024, 0.013, 'darkSteel'));
    // Signature folded under-barrel bayonet blade + collar lug + cleaning rod
    body.add(tube('darkSteel', 0.0038, -0.36, -0.57, 0.004));
    body.add(cyl('darkSteel', 0.014, 0.014, 0.018, 8, 0, 0.004, -0.585));
    body.add(box('chrome', 0.006, 0.012, 0.28, 0, -0.024, -0.44));
    body.add(triggerGuard(0.085, -0.026, 'darkSteel', 0.01));
    body.add(slingLoop(-0.022, -0.018, 0.21));
    body.add(ironSights(-0.59, -0.06, 0.048));
    const mag = new T.Group();
    mag.add(chamferBox('darkSteel', 0.024, 0.072, 0.068, 0, -0.048, -0.04, 0.002));
    mag.add(box('steel', 0.026, 0.008, 0.062, 0, -0.082, -0.04));
    const bolt = new T.Group();
    bolt.add(cyl('chrome', 0.007, 0.007, 0.028, 8, 0.028, 0.026, 0.02, 0, 0, Math.PI / 2));
    bolt.add(box('chrome', 0.014, 0.01, 0.056, 0.01, 0.03, 0.01));
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.02, -0.625], eject: [0, 0.046, 0.02], mag: [0, -0.042, -0.04], bolt: [0.032, 0.026, 0.02], optic: [0, 0.056, 0.01], grip: [0, -0.056, 0.155], magMesh: mag, boltMesh: bolt });
  },

  dmr14() {
    const { root, body, rig } = makeRig('dmr14', 'dmr_dmr14_m14_walnut_fiberglass');
    body.add(ext('walnut', 0.042, [-0.28, 0.014, 0.15, 0.014, 0.4, -0.032, 0.4, -0.128, 0.15, -0.032, -0.28, -0.022]));
    body.add(box('steel', 0.044, 0.096, 0.012, 0, -0.08, 0.404)); // steel buttplate
    body.add(chamferBox('mattePoly', 0.036, 0.018, 0.22, 0, 0.036, -0.2, 0.002));
    for (let i = 0; i < 4; i++) body.add(box('voidBlack', 0.038, 0.004, 0.016, 0, 0.046, -0.13 - i * 0.045));
    body.add(chamferBox('darkSteel', 0.04, 0.028, 0.19, 0, 0.028, 0.01, 0.002));
    body.add(tube('steel', 0.011, -0.28, -0.62, 0.022));
    body.add(tube('chrome', 0.0055, -0.08, -0.34, 0.012, 0.024)); // exposed operating rod
    body.add(gasBlock(-0.42, 0.022, 0.014, 'darkSteel'));
    body.add(flashHider('darkSteel', 0.014, 0.05, -0.65, 0.022));
    body.add(ejectionPort(0.021, 0.028, 0.015, 0.066, 0.016, 1, 'darkSteel'));
    body.add(receiverPins(-0.06, 0.092, 0.014, 0.022, 'chrome'));
    body.add(magRelease(0.022, -0.03, -0.008, 'darkSteel'));
    body.add(triggerGuard(0.088, -0.028, 'darkSteel', 0.011));
    body.add(slingLoop(-0.024, -0.02, 0.22));
    body.add(ironSights(-0.6, 0.08, 0.054));
    const mag = new T.Group();
    mag.add(chamferBox('parker', 0.028, 0.142, 0.066, 0, -0.095, -0.045, 0.002));
    mag.add(box('darkSteel', 0.031, 0.01, 0.07, 0, -0.165, -0.045));
    const bolt = box('chrome', 0.018, 0.014, 0.042, 0.03, 0.028, 0.01);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.675], eject: [0.028, 0.028, 0.015], mag: [0, -0.04, -0.045], bolt: [0.034, 0.028, 0.01], optic: [0, 0.058, 0.01], grip: [0, -0.06, 0.165], magMesh: mag, boltMesh: bolt });
  },

  spr208() {
    const { root, body, rig } = makeRig('spr208', 'dmr_spr208_compact_tan_lpvo');
    body.add(ext('tan', 0.042, [-0.26, 0.02, 0.12, 0.02, 0.36, 0.008, 0.36, -0.095, 0.22, -0.072, 0.12, -0.032, -0.26, -0.02]));
    body.add(chamferBox('rubber', 0.044, 0.104, 0.018, 0, -0.042, 0.366, 0.003));
    body.add(chamferBox('darkSteel', 0.038, 0.034, 0.2, 0, 0.034, 0.0, 0.0025));
    body.add(rail(-0.1, 0.09, 0.054, 0.024, 0.028));
    for (let i = 0; i < 3; i++) body.add(box('voidBlack', 0.045, 0.01, 0.028, 0, 0.004, -0.11 - i * 0.052));
    body.add(tube('steel', 0.013, -0.1, -0.6, 0.024));
    body.add(muzzleBrake('darkSteel', 0.016, 0.048, -0.618, 0.024, 0, 2));
    body.add(ejectionPort(0.02, 0.032, 0.025, 0.062, 0.015, 1, 'darkSteel'));
    body.add(receiverPins(-0.065, 0.088, -0.01, 0.022, 'chrome'));
    body.add(magRelease(0.022, -0.024, -0.01, 'darkSteel'));
    body.add(triggerGuard(0.082, -0.028, 'darkSteel', 0.011));
    body.add(slingLoop(-0.024, -0.012, 0.2));
    body.add(scope(0.2, 0.02, -0.01, 0.088, 'darkSteel', 2));
    const mag = new T.Group();
    mag.add(chamferBox('mattePoly', 0.028, 0.105, 0.062, 0, -0.065, -0.042, 0.002));
    mag.add(box('darkSteel', 0.031, 0.01, 0.066, 0, -0.116, -0.042));
    const bolt = new T.Group();
    bolt.add(cyl('chrome', 0.008, 0.008, 0.036, 8, 0.032, 0.028, 0.065, 0, 0, Math.PI / 2));
    bolt.add(cyl('darkSteel', 0.01, 0.01, 0.014, 10, 0.05, 0.028, 0.065, 0, 0, Math.PI / 2));
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.024, -0.64], eject: [0.028, 0.032, 0.025], mag: [0, -0.038, -0.042], bolt: [0.042, 0.028, 0.065], optic: [0, 0.088, -0.01], grip: [0, -0.064, 0.15], magMesh: mag, boltMesh: bolt });
  },

  lachmann_762() {
    const { root, body, rig } = makeRig('lachmann_762', 'dmr_lachmann762_g3_dmr_cheekstock');
    body.add(cyl('darkSteel', 0.025, 0.025, 0.34, 12, 0, 0.024, -0.02));
    for (let i = 0; i < 4; i++) body.add(torus('steel', 0.026, 0.0018, Math.PI * 2, 0, 0.024, -0.13 + i * 0.072, 0, 0, 0));
    body.add(chamferBox('steel', 0.042, 0.048, 0.26, 0, -0.006, 0.02, 0.0025));
    body.add(chamferBox('mattePoly', 0.056, 0.052, 0.28, 0, 0.008, -0.27, 0.004));
    for (let i = 0; i < 4; i++) body.add(box('voidBlack', 0.059, 0.01, 0.026, 0, 0.012, -0.18 - i * 0.05));
    body.add(tube('steel', 0.012, -0.4, -0.66, 0.022));
    body.add(flashHider('darkSteel', 0.016, 0.048, -0.678, 0.022));
    body.add(ejectionPort(0.022, 0.02, 0.015, 0.068, 0.017, 1, 'darkSteel'));
    body.add(receiverPins(-0.07, 0.11, -0.012, 0.022, 'chrome'));
    body.add(triggerGuard(0.075, -0.034, 'steel', 0.011));
    body.add(magRelease(0.022, -0.026, -0.01, 'darkSteel'));
    body.add(slingLoop(-0.023, -0.004, 0.148));
    body.add(ext('mattePoly', 0.044, [0.145, 0.038, 0.38, 0.024, 0.38, -0.095, 0.145, -0.02]));
    body.add(chamferBox('rubber', 0.046, 0.03, 0.12, 0, 0.044, 0.26, 0.003));
    body.add(chamferBox('rubber', 0.046, 0.118, 0.018, 0, -0.035, 0.386, 0.003));
    body.add(dmrGrip('polymer', 0.122, -0.03));
    body.add(scope(0.24, 0.023, 0.0, 0.094, 'darkSteel', 2));
    const mag = new T.Group();
    mag.add(chamferBox('parker', 0.03, 0.152, 0.066, 0, -0.105, -0.045, 0.002));
    mag.add(box('darkSteel', 0.034, 0.01, 0.07, 0, -0.18, -0.045));
    const bolt = cyl('chrome', 0.008, 0.008, 0.034, 8, -0.032, 0.034, -0.32, 0, 0, Math.PI / 2);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.705], eject: [0.028, 0.02, 0.015], mag: [0, -0.042, -0.045], bolt: [-0.034, 0.034, -0.32], optic: [0, 0.094, 0], grip: [0, -0.088, 0.125], magMesh: mag, boltMesh: bolt });
  },

  taq_v() {
    const { root, body, rig } = makeRig('taq_v', 'dmr_taqv_scar_heavy_dmr_tan');
    body.add(chamferBox('fde', 0.052, 0.074, 0.48, 0, 0.02, -0.1, 0.004));
    body.add(chamferBox('tan', 0.048, 0.036, 0.24, 0, -0.028, 0.02, 0.002));
    for (let i = 0; i < 4; i++) body.add(box('voidBlack', 0.055, 0.014, 0.028, 0, 0.018, -0.16 - i * 0.046));
    body.add(rail(-0.33, 0.12, 0.06, 0.028, 0.042));
    body.add(gasBlock(-0.355, 0.022, 0.015, 'darkSteel'));
    body.add(tube('steel', 0.013, -0.34, -0.65, 0.022));
    body.add(muzzleBrake('darkSteel', 0.017, 0.056, -0.678, 0.022, 0, 2));
    body.add(ejectionPort(0.028, 0.024, 0.02, 0.074, 0.02, 1, 'darkSteel'));
    body.add(receiverPins(-0.08, 0.105, -0.018, 0.026, 'chrome'));
    body.add(magRelease(0.026, -0.028, -0.012, 'darkSteel'));
    body.add(triggerGuard(0.072, -0.044, 'tan', 0.012));
    body.add(slingLoop(0.028, -0.01, 0.15));
    body.add(chamferBox('fde', 0.044, 0.094, 0.19, 0, -0.012, 0.235, 0.004));
    body.add(chamferBox('tan', 0.046, 0.034, 0.13, 0, 0.046, 0.22, 0.003));
    body.add(chamferBox('rubber', 0.046, 0.108, 0.018, 0, -0.014, 0.336, 0.003));
    body.add(dmrGrip('mattePoly', 0.12, -0.036));
    body.add(scope(0.24, 0.023, -0.02, 0.1, 'tan', 2));
    const mag = new T.Group();
    mag.add(chamferBox('tan', 0.032, 0.158, 0.068, 0, -0.112, -0.05, 0.002));
    mag.add(box('darkSteel', 0.035, 0.01, 0.072, 0, -0.19, -0.05));
    const bolt = new T.Group();
    bolt.add(cyl('chrome', 0.008, 0.008, 0.03, 8, -0.042, 0.026, -0.12, 0, 0, Math.PI / 2));
    bolt.add(box('darkSteel', 0.022, 0.012, 0.02, -0.032, 0.026, -0.12));
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.705], eject: [0.03, 0.025, 0.02], mag: [0, -0.046, -0.05], bolt: [-0.044, 0.026, -0.12], optic: [0, 0.1, -0.02], grip: [0, -0.09, 0.124], magMesh: mag, boltMesh: bolt });
  },
};
