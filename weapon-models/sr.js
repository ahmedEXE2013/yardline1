// 10 bespoke Sniper Rifle (sr) viewmodel builders — anti-materiel, chassis, bullpup, wooden classic.
import * as T from '../three.module.min.js';
import {
  box,
  cyl,
  tube,
  torus,
  ext,
  chamferBox,
  rail,
  scope,
  muzzleBrake,
  ejectionPort,
  triggerGuard,
  magRelease,
  receiverPins,
  slingLoop,
  bipodAssembly,
  makeRig,
  finishRig,
} from './primitives.js';

function boltHandle(x = 0.032, y = 0.024, z = 0.06, m = 'chrome') {
  const g = new T.Group();
  // Bolt collar boss + swept handle shaft + stepped fluted knob
  g.add(cyl(m, 0.009, 0.009, 0.022, 10, x - 0.014, y, z));
  g.add(cyl(m, 0.005, 0.005, 0.036, 8, x, y, z, 0, 0, Math.PI / 2));
  g.add(cyl('darkSteel', 0.012, 0.009, 0.022, 10, x + 0.021, y - 0.008, z, 0, 0, Math.PI / 2));
  g.add(torus('rubber', 0.0105, 0.002, Math.PI * 2, x + 0.021, y - 0.008, z, 0, Math.PI / 2, 0));
  return g;
}

function bipod(z, y = -0.026, len = 0.22) {
  return bipodAssembly(z, y, len, 'darkSteel');
}

function rifleGrip(m = 'mattePoly', pts = [0.11, -0.024, 0.15, -0.024, 0.18, -0.128, 0.135, -0.135], w = 0.03) {
  const g = new T.Group();
  g.add(ext(m, w, pts));
  const bx = (pts[4] + pts[6]) * 0.5;
  const by = Math.min(pts[5], pts[7]);
  g.add(box('darkSteel', w - 0.002, 0.008, 0.042, 0, by + 0.002, bx));
  return g;
}

export const SR_BUILDERS = {
  intervention() {
    const { root, body, rig } = makeRig('intervention', 'sr_intervention_cheytac_carryhandle_fluted');
    body.add(chamferBox('tan', 0.046, 0.056, 0.34, 0, 0.004, 0.0, 0.004));
    body.add(rail(-0.14, 0.12, 0.038, 0.026, 0.036));
    body.add(ejectionPort(0.024, 0.022, 0.025, 0.072, 0.018, 1, 'darkSteel'));
    body.add(magRelease(0.024, -0.026, -0.015, 'darkSteel'));
    body.add(receiverPins(-0.085, 0.115, -0.01, 0.024, 'chrome'));
    body.add(triggerGuard(0.075, -0.026, 'darkSteel', 0.012));
    body.add(slingLoop(0.025, 0.004, 0.145, 'darkSteel'));
    // Signature side carry handle + angular shroud
    body.add(chamferBox('darkSteel', 0.016, 0.012, 0.16, 0.038, 0.04, -0.14, 0.002));
    body.add(box('darkSteel', 0.024, 0.028, 0.018, 0.028, 0.024, -0.07));
    body.add(box('darkSteel', 0.024, 0.028, 0.018, 0.028, 0.024, -0.21));
    body.add(tube('steel', 0.014, -0.17, -0.76, 0.02));
    body.add(muzzleBrake('darkSteel', 0.018, 0.068, -0.79, 0.02, 0, 2));
    // Tubular telescoping M200 stock with cheek rest
    body.add(tube('steel', 0.009, 0.16, 0.41, 0.022, -0.016));
    body.add(tube('steel', 0.009, 0.16, 0.41, 0.022, 0.016));
    body.add(chamferBox('rubber', 0.036, 0.018, 0.11, 0, 0.034, 0.3, 0.003));
    body.add(chamferBox('mattePoly', 0.044, 0.105, 0.024, 0, -0.012, 0.42, 0.003));
    body.add(rifleGrip('mattePoly', [0.11, -0.024, 0.15, -0.024, 0.18, -0.128, 0.135, -0.135], 0.03));
    body.add(bipod(-0.28, -0.024, 0.24));
    body.add(scope(0.29, 0.026, -0.02, 0.09, 'darkSteel', 2));
    const mag = new T.Group();
    mag.add(chamferBox('parker', 0.032, 0.135, 0.078, 0, -0.088, -0.055, 0.003));
    mag.add(box('darkSteel', 0.036, 0.01, 0.084, 0, -0.156, -0.055));
    const bolt = boltHandle(0.032, 0.02, 0.075);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.02, -0.825], eject: [0.028, 0.022, 0.03], mag: [0, -0.045, -0.055], bolt: [0.05, 0.015, 0.075], optic: [0, 0.09, -0.02], grip: [0, -0.088, 0.14], magMesh: mag, boltMesh: bolt });
  },

  barrett_m82() {
    const { root, body, rig } = makeRig('barrett_m82', 'sr_barrett_m82_50cal_arrowhead_brake');
    // Massive boxy .50 BMG receiver with reinforcing ribs
    body.add(chamferBox('parker', 0.068, 0.082, 0.46, 0, 0.008, 0.04, 0.004));
    body.add(rail(-0.2, 0.2, 0.054, 0.028, 0.044));
    body.add(ejectionPort(0.035, 0.024, 0.02, 0.095, 0.024, 1, 'darkSteel'));
    body.add(magRelease(0.035, -0.034, -0.01, 'darkSteel'));
    body.add(receiverPins(-0.14, 0.18, -0.018, 0.035, 'chrome'));
    body.add(triggerGuard(0.082, -0.034, 'darkSteel', 0.014));
    // Tall steel carry handle
    body.add(chamferBox('darkSteel', 0.022, 0.014, 0.14, 0.046, 0.054, -0.18, 0.002));
    body.add(box('darkSteel', 0.026, 0.032, 0.018, 0.036, 0.036, -0.125));
    body.add(box('darkSteel', 0.026, 0.032, 0.018, 0.036, 0.036, -0.235));
    // Heavy fluted barrel + barrel sleeve + HUGE dual-baffle arrowhead muzzle brake
    body.add(tube('darkSteel', 0.02, -0.19, -0.84, 0.022));
    for (let i = 0; i < 6; i++) body.add(box('voidBlack', 0.042, 0.006, 0.045, 0, 0.022, -0.28 - i * 0.08));
    body.add(ext('darkSteel', 0.042, [-0.84, 0.054, -0.92, 0.054, -0.95, 0.022, -0.92, -0.01, -0.84, -0.01]));
    body.add(box('voidBlack', 0.05, 0.022, 0.02, 0, 0.022, -0.87));
    body.add(box('voidBlack', 0.05, 0.022, 0.02, 0, 0.022, -0.91));
    body.add(cyl('voidBlack', 0.012, 0.012, 0.016, 10, 0, 0.022, -0.952));
    body.add(bipod(-0.26, -0.036, 0.25));
    body.add(chamferBox('mattePoly', 0.064, 0.095, 0.17, 0, 0.004, 0.34, 0.004));
    body.add(chamferBox('rubber', 0.066, 0.112, 0.028, 0, 0.004, 0.43, 0.004));
    body.add(rifleGrip('polymer', [0.12, -0.032, 0.165, -0.032, 0.195, -0.14, 0.148, -0.148], 0.034));
    body.add(scope(0.32, 0.028, 0.0, 0.098, 'darkSteel', 2));
    const mag = new T.Group();
    mag.add(chamferBox('steel', 0.042, 0.155, 0.115, 0, -0.105, -0.075, 0.003));
    mag.add(box('darkSteel', 0.046, 0.012, 0.122, 0, -0.184, -0.075));
    const bolt = boltHandle(0.044, 0.02, 0.05);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.96], eject: [0.038, 0.024, 0.02], mag: [0, -0.05, -0.075], bolt: [0.058, 0.02, 0.05], optic: [0, 0.098, 0], grip: [0, -0.095, 0.155], magMesh: mag, boltMesh: bolt });
  },

  msr() {
    const { root, body, rig } = makeRig('msr', 'sr_msr_octagonal_handguard_modular_fde');
    body.add(chamferBox('fde', 0.046, 0.054, 0.32, 0, 0.008, 0.02, 0.004));
    body.add(rail(-0.36, 0.14, 0.04, 0.028, 0.036));
    body.add(ejectionPort(0.024, 0.022, 0.025, 0.068, 0.018, 1, 'darkSteel'));
    body.add(magRelease(0.024, -0.02, -0.01, 'darkSteel'));
    body.add(receiverPins(-0.08, 0.115, -0.008, 0.024, 'chrome'));
    body.add(triggerGuard(0.075, -0.02, 'darkSteel', 0.012));
    // Octagonal tubular slotted MSR forend
    body.add(cyl('fde', 0.03, 0.03, 0.32, 8, 0, 0.016, -0.26));
    for (let i = 0; i < 4; i++) body.add(box('voidBlack', 0.064, 0.014, 0.036, 0, 0.016, -0.15 - i * 0.062));
    body.add(tube('steel', 0.013, -0.4, -0.73, 0.02));
    body.add(muzzleBrake('darkSteel', 0.017, 0.062, -0.755, 0.02, 0, 2));
    // Modular adjustable folding cheek stock with adjustment knob
    body.add(chamferBox('fde', 0.038, 0.042, 0.24, 0, 0.008, 0.29, 0.003));
    body.add(chamferBox('rubber', 0.042, 0.034, 0.11, 0, 0.04, 0.3, 0.003));
    body.add(cyl('chrome', 0.007, 0.007, 0.048, 8, 0, 0.022, 0.3, 0, 0, Math.PI / 2));
    body.add(chamferBox('rubber', 0.044, 0.118, 0.02, 0, -0.012, 0.42, 0.003));
    body.add(rifleGrip('mattePoly', [0.11, -0.022, 0.15, -0.022, 0.18, -0.128, 0.135, -0.135], 0.03));
    body.add(scope(0.28, 0.025, -0.02, 0.09, 'tan', 2));
    const mag = new T.Group();
    mag.add(chamferBox('darkSteel', 0.03, 0.128, 0.072, 0, -0.082, -0.05, 0.003));
    mag.add(box('steel', 0.034, 0.01, 0.078, 0, -0.148, -0.05));
    const bolt = boltHandle(0.032, 0.02, 0.072);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.02, -0.79], eject: [0.028, 0.022, 0.03], mag: [0, -0.042, -0.05], bolt: [0.05, 0.016, 0.072], optic: [0, 0.09, -0.02], grip: [0, -0.088, 0.14], magMesh: mag, boltMesh: bolt });
  },

  l96a1() {
    const { root, body, rig } = makeRig('l96a1', 'sr_l96a1_od_thumbhole_awm');
    // Iconic OD green Accuracy International thumbhole chassis
    body.add(ext('od', 0.048, [-0.28, 0.022, 0.12, 0.022, 0.39, 0.018, 0.39, -0.105, 0.24, -0.088, 0.14, -0.045, -0.28, -0.028]));
    body.add(box('voidBlack', 0.052, 0.042, 0.095, 0, -0.03, 0.23));
    body.add(chamferBox('rubber', 0.05, 0.118, 0.018, 0, -0.044, 0.396, 0.003));
    body.add(cyl('chrome', 0.007, 0.007, 0.056, 8, 0, -0.005, 0.31, 0, 0, Math.PI / 2)); // cheek knob
    body.add(chamferBox('darkSteel', 0.04, 0.038, 0.24, 0, 0.036, 0.0, 0.003));
    body.add(ejectionPort(0.022, 0.036, 0.025, 0.068, 0.016, 1, 'darkSteel'));
    body.add(triggerGuard(0.088, -0.038, 'darkSteel', 0.012));
    body.add(receiverPins(-0.08, 0.11, 0.0, 0.025, 'chrome'));
    body.add(tube('darkSteel', 0.014, -0.12, -0.745, 0.028));
    body.add(muzzleBrake('darkSteel', 0.018, 0.062, -0.775, 0.028, 0, 2));
    body.add(bipod(-0.28, -0.028, 0.22));
    body.add(scope(0.28, 0.025, -0.01, 0.098, 'darkSteel', 2));
    const mag = new T.Group();
    mag.add(chamferBox('parker', 0.032, 0.118, 0.074, 0, -0.075, -0.045, 0.003));
    mag.add(box('darkSteel', 0.036, 0.01, 0.08, 0, -0.135, -0.045));
    const bolt = boltHandle(0.03, 0.034, 0.082);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.028, -0.805], eject: [0.028, 0.034, 0.03], mag: [0, -0.042, -0.045], bolt: [0.048, 0.03, 0.082], optic: [0, 0.098, -0.01], grip: [0, -0.068, 0.155], magMesh: mag, boltMesh: bolt });
  },

  dragunov() {
    const { root, body, rig } = makeRig('dragunov', 'sr_dragunov_svd_skeletonwood_pso1');
    body.add(chamferBox('steel', 0.04, 0.05, 0.26, 0, 0.008, 0.02, 0.003));
    body.add(chamferBox('darkSteel', 0.038, 0.024, 0.24, 0, 0.036, 0.02, 0.003));
    body.add(ejectionPort(0.022, 0.022, 0.02, 0.068, 0.016, 1, 'darkSteel'));
    body.add(receiverPins(-0.07, 0.1, -0.006, 0.021, 'chrome'));
    body.add(triggerGuard(0.075, -0.018, 'darkSteel', 0.012));
    // Slender ventilated wooden SVD handguard + long thin barrel + slotted SVD flash hider
    body.add(chamferBox('wood', 0.04, 0.036, 0.28, 0, 0.008, -0.25, 0.003));
    for (let i = 0; i < 4; i++) body.add(box('voidBlack', 0.044, 0.008, 0.028, 0, 0.016, -0.15 - i * 0.06));
    body.add(box('darkSteel', 0.042, 0.038, 0.016, 0, 0.008, -0.385)); // handguard ferrule
    body.add(tube('darkSteel', 0.01, -0.38, -0.78, 0.018));
    body.add(cyl('darkSteel', 0.014, 0.011, 0.075, 10, 0, 0.018, -0.805));
    body.add(cyl('voidBlack', 0.0065, 0.0065, 0.01, 8, 0, 0.018, -0.842));
    // Classic skeleton wooden thumbhole stock + leather cheek pad
    body.add(ext('wood', 0.036, [0.145, 0.026, 0.4, -0.016, 0.4, -0.118, 0.145, -0.032]));
    body.add(box('voidBlack', 0.04, 0.044, 0.115, 0, -0.034, 0.265));
    body.add(chamferBox('rubber', 0.04, 0.022, 0.095, 0, 0.022, 0.285, 0.003));
    body.add(box('steel', 0.038, 0.1, 0.008, 0, -0.067, 0.404));
    // Side-offset PSO-1 angled scope
    const sc = scope(0.22, 0.022, 0.02, 0.088, 'parker', 2);
    sc.position.x = -0.012;
    body.add(sc);
    const mag = new T.Group();
    mag.add(ext('parker', 0.024, [-0.078, -0.02, -0.015, -0.02, -0.032, -0.125, -0.095, -0.118]));
    mag.add(box('darkSteel', 0.028, 0.009, 0.066, 0, -0.122, -0.064, 0.1, 0, 0));
    const bolt = boltHandle(0.03, 0.022, 0.02);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.018, -0.845], eject: [0.028, 0.022, 0.02], mag: [0, -0.035, -0.045], bolt: [0.044, 0.02, 0.02], optic: [-0.012, 0.088, 0.02], grip: [0, -0.068, 0.155], magMesh: mag, boltMesh: bolt });
  },

  hdr() {
    const { root, body, rig } = makeRig('hdr', 'sr_hdr_heavy_shrouded_hugebrake');
    body.add(chamferBox('parker', 0.058, 0.076, 0.4, 0, 0.008, 0.02, 0.004));
    body.add(rail(-0.18, 0.18, 0.05, 0.028, 0.04));
    body.add(ejectionPort(0.03, 0.024, 0.03, 0.082, 0.022, 1, 'darkSteel'));
    body.add(magRelease(0.03, -0.032, -0.012, 'darkSteel'));
    body.add(receiverPins(-0.11, 0.14, -0.014, 0.03, 'chrome'));
    body.add(triggerGuard(0.078, -0.032, 'darkSteel', 0.014));
    body.add(chamferBox('mattePoly', 0.058, 0.066, 0.28, 0, 0.012, -0.28, 0.004));
    for (let i = 0; i < 4; i++) body.add(box('voidBlack', 0.061, 0.016, 0.032, 0, 0.012, -0.19 - i * 0.058));
    body.add(tube('darkSteel', 0.02, -0.4, -0.82, 0.022));
    body.add(muzzleBrake('darkSteel', 0.022, 0.085, -0.86, 0.022, 0, 3));
    body.add(chamferBox('mattePoly', 0.056, 0.098, 0.2, 0, 0.002, 0.31, 0.004));
    body.add(chamferBox('rubber', 0.058, 0.118, 0.024, 0, 0.002, 0.42, 0.004));
    body.add(rifleGrip('polymer', [0.115, -0.03, 0.16, -0.03, 0.19, -0.138, 0.145, -0.145], 0.034));
    body.add(scope(0.32, 0.028, -0.02, 0.1, 'mattePoly', 2));
    const mag = new T.Group();
    mag.add(chamferBox('darkSteel', 0.04, 0.152, 0.105, 0, -0.098, -0.065, 0.003));
    mag.add(box('steel', 0.044, 0.012, 0.112, 0, -0.175, -0.065));
    const bolt = boltHandle(0.038, 0.022, 0.078);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.905], eject: [0.034, 0.024, 0.03], mag: [0, -0.05, -0.065], bolt: [0.054, 0.018, 0.078], optic: [0, 0.1, -0.02], grip: [0, -0.092, 0.148], magMesh: mag, boltMesh: bolt });
  },

  ax50() {
    const { root, body, rig } = makeRig('ax50', 'sr_ax50_widerail_monopod_baffle');
    body.add(chamferBox('gunmetal', 0.056, 0.068, 0.42, 0, 0.01, -0.04, 0.004));
    body.add(rail(-0.26, 0.16, 0.05, 0.028, 0.042));
    body.add(ejectionPort(0.029, 0.024, 0.03, 0.078, 0.02, 1, 'darkSteel'));
    body.add(magRelease(0.029, -0.026, -0.005, 'darkSteel'));
    body.add(receiverPins(-0.11, 0.135, -0.01, 0.029, 'chrome'));
    body.add(triggerGuard(0.08, -0.026, 'darkSteel', 0.014));
    for (let i = 0; i < 4; i++) body.add(box('voidBlack', 0.06, 0.018, 0.036, 0, 0.012, -0.14 - i * 0.058));
    body.add(tube('darkSteel', 0.018, -0.25, -0.76, 0.022));
    body.add(muzzleBrake('steel', 0.02, 0.078, -0.8, 0.022, 0, 2));
    // Flared stock with rear monopod spike & cheek riser knob
    body.add(chamferBox('mattePoly', 0.052, 0.088, 0.21, 0, 0.002, 0.28, 0.004));
    body.add(cyl('chrome', 0.007, 0.007, 0.06, 8, 0, 0.024, 0.3, 0, 0, Math.PI / 2));
    body.add(chamferBox('rubber', 0.054, 0.104, 0.02, 0, 0.002, 0.39, 0.003));
    body.add(cyl('darkSteel', 0.008, 0.006, 0.075, 8, 0, -0.075, 0.34, 0, 0, 0));
    body.add(cyl('rubber', 0.011, 0.009, 0.016, 8, 0, -0.11, 0.34, 0, 0, 0));
    body.add(rifleGrip('polymer', [0.115, -0.028, 0.16, -0.028, 0.19, -0.135, 0.145, -0.142], 0.034));
    body.add(scope(0.3, 0.026, -0.02, 0.098, 'darkSteel', 2));
    const mag = new T.Group();
    mag.add(chamferBox('parker', 0.038, 0.142, 0.098, 0, -0.09, -0.055, 0.003));
    mag.add(box('darkSteel', 0.042, 0.012, 0.104, 0, -0.162, -0.055));
    const bolt = boltHandle(0.036, 0.024, 0.075);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.845], eject: [0.034, 0.024, 0.03], mag: [0, -0.048, -0.055], bolt: [0.052, 0.02, 0.075], optic: [0, 0.098, -0.02], grip: [0, -0.09, 0.145], magMesh: mag, boltMesh: bolt });
  },

  kar98k() {
    const { root, body, rig } = makeRig('kar98k', 'sr_kar98k_ww2_wood_barrelbands_clip');
    // Classic WWII full-length walnut rifle stock with steel buttplate & takedown disc
    body.add(ext('walnut', 0.04, [-0.52, 0.018, 0.14, 0.02, 0.4, -0.042, 0.4, -0.135, 0.14, -0.032, -0.52, -0.012]));
    body.add(box('steel', 0.042, 0.096, 0.009, 0, -0.088, 0.404));
    body.add(cyl('chrome', 0.01, 0.01, 0.043, 10, 0, -0.08, 0.28, 0, 0, Math.PI / 2)); // bolt takedown disc
    body.add(triggerGuard(0.11, -0.034, 'darkSteel', 0.012));
    body.add(slingLoop(-0.022, -0.068, 0.34, 'steel'));
    // Metal barrel bands with retaining screws + exposed steel barrel
    body.add(box('steel', 0.044, 0.038, 0.024, 0, 0.008, -0.26));
    body.add(cyl('chrome', 0.003, 0.003, 0.048, 6, 0, -0.002, -0.26, 0, 0, Math.PI / 2));
    body.add(box('steel', 0.044, 0.038, 0.028, 0, 0.008, -0.49));
    body.add(cyl('chrome', 0.003, 0.003, 0.048, 6, 0, -0.002, -0.49, 0, 0, Math.PI / 2));
    body.add(tube('darkSteel', 0.011, 0.02, -0.72, 0.028));
    body.add(cyl('voidBlack', 0.006, 0.006, 0.008, 8, 0, 0.028, -0.722));
    body.add(chamferBox('darkSteel', 0.03, 0.024, 0.16, 0, 0.026, 0.04, 0.003));
    body.add(box('steel', 0.008, 0.028, 0.012, 0, 0.046, -0.69));
    body.add(torus('steel', 0.012, 0.0022, Math.PI * 2, 0, 0.052, -0.69, 0, 0, 0)); // hooded front sight
    body.add(box('steel', 0.024, 0.018, 0.032, 0, 0.044, -0.14));
    // Internal stripper clip + bent WWII bolt handle
    const mag = box('brass', 0.016, 0.048, 0.058, 0, 0.048, 0.02);
    const bolt = boltHandle(0.028, 0.028, 0.095, 'chrome');
    bolt.rotation.z = -0.35;
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.028, -0.725], eject: [0, 0.048, 0.025], mag: [0, 0.045, 0.02], bolt: [0.045, 0.018, 0.095], optic: [0, 0.064, 0.02], grip: [0, -0.058, 0.165], magMesh: mag, boltMesh: bolt });
  },

  lw3_tundra() {
    const { root, body, rig } = makeRig('lw3_tundra', 'sr_lw3_tundra_arctic_thumbhole_winter');
    body.add(ext('arctic', 0.048, [-0.29, 0.022, 0.12, 0.022, 0.39, 0.018, 0.39, -0.105, 0.24, -0.088, 0.14, -0.045, -0.29, -0.028]));
    body.add(chamferBox('mattePoly', 0.05, 0.03, 0.11, 0, 0.036, 0.29, 0.003));
    body.add(chamferBox('rubber', 0.05, 0.118, 0.018, 0, -0.044, 0.396, 0.003));
    body.add(cyl('chrome', 0.007, 0.007, 0.056, 8, 0, 0.016, 0.3, 0, 0, Math.PI / 2));
    body.add(chamferBox('darkSteel', 0.04, 0.036, 0.24, 0, 0.036, 0.0, 0.003));
    body.add(ejectionPort(0.022, 0.036, 0.025, 0.068, 0.016, 1, 'darkSteel'));
    body.add(triggerGuard(0.088, -0.038, 'darkSteel', 0.012));
    body.add(receiverPins(-0.08, 0.11, 0.0, 0.025, 'chrome'));
    body.add(tube('steel', 0.014, -0.12, -0.725, 0.028));
    body.add(muzzleBrake('darkSteel', 0.018, 0.058, -0.755, 0.028, 0, 2));
    body.add(bipod(-0.29, -0.028, 0.22));
    body.add(scope(0.28, 0.025, -0.01, 0.098, 'arctic', 2));
    const mag = new T.Group();
    mag.add(chamferBox('darkSteel', 0.03, 0.12, 0.072, 0, -0.075, -0.045, 0.003));
    mag.add(box('steel', 0.034, 0.01, 0.078, 0, -0.136, -0.045));
    const bolt = boltHandle(0.03, 0.034, 0.08);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.028, -0.785], eject: [0.028, 0.034, 0.03], mag: [0, -0.042, -0.045], bolt: [0.048, 0.03, 0.08], optic: [0, 0.098, -0.01], grip: [0, -0.068, 0.155], magMesh: mag, boltMesh: bolt });
  },

  dsr50() {
    const { root, body, rig } = makeRig('dsr50', 'sr_dsr50_bullpup_50cal_heavyshroud');
    // Massive futuristic bullpup .50 BMG chassis
    body.add(chamferBox('darkSteel', 0.062, 0.096, 0.56, 0, 0.006, 0.02, 0.004));
    body.add(chamferBox('tan', 0.064, 0.058, 0.28, 0, 0.012, -0.18, 0.004));
    for (let i = 0; i < 4; i++) body.add(box('voidBlack', 0.067, 0.014, 0.032, 0, 0.012, -0.1 - i * 0.052));
    body.add(rail(-0.24, 0.22, 0.06, 0.028, 0.044));
    body.add(ejectionPort(0.032, 0.024, 0.14, 0.082, 0.022, 1, 'darkSteel'));
    body.add(receiverPins(-0.14, 0.18, -0.016, 0.032, 'chrome'));
    body.add(triggerGuard(-0.026, -0.042, 'darkSteel', 0.014));
    body.add(tube('steel', 0.019, -0.26, -0.76, 0.022));
    body.add(muzzleBrake('darkSteel', 0.022, 0.082, -0.8, 0.022, 0, 3));
    body.add(bipod(-0.24, -0.032, 0.24));
    body.add(rifleGrip('polymer', [0.0, -0.036, 0.045, -0.036, 0.075, -0.145, 0.032, -0.152], 0.034));
    body.add(chamferBox('rubber', 0.062, 0.105, 0.024, 0, 0.006, 0.308, 0.004));
    body.add(scope(0.3, 0.028, -0.02, 0.102, 'darkSteel', 2));
    // Rear-mounted bullpup oversized .50 cal mag
    const mag = new T.Group();
    mag.add(chamferBox('parker', 0.04, 0.148, 0.105, 0, -0.102, 0.175, 0.003));
    mag.add(box('darkSteel', 0.044, 0.012, 0.112, 0, -0.177, 0.175));
    const bolt = boltHandle(0.04, 0.022, 0.16);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.845], eject: [0.036, 0.024, 0.14], mag: [0, -0.055, 0.175], bolt: [0.056, 0.018, 0.16], optic: [0, 0.102, -0.02], grip: [0, -0.095, 0.04], magMesh: mag, boltMesh: bolt });
  },
};
