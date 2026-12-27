// 8 bespoke Launcher & Special (ln) viewmodel builders — RPG-7, AT4, SMAW, M79, China Lake, Crossbow, Ballistic Knife, Riot Shield.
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
  triggerGuard,
  reticleDot,
  makeRig,
  finishRig,
} from './primitives.js';

export const LN_BUILDERS = {
  rpg7() {
    const { root, body, rig } = makeRig('rpg7', 'ln_rpg7_tube_woodwrap_pg7warhead');
    // Long open launch tube + venturi exhaust flare + reinforcement bands
    body.add(tube('parker', 0.034, 0.42, -0.46, 0.02, 0, 16));
    body.add(cyl('darkSteel', 0.052, 0.034, 0.12, 16, 0, 0.02, 0.46));
    body.add(cyl('voidBlack', 0.04, 0.04, 0.012, 14, 0, 0.02, 0.518));
    body.add(torus('steel', 0.036, 0.0035, Math.PI * 2, 0, 0.02, -0.44, 0, 0, 0));
    body.add(torus('steel', 0.036, 0.0035, Math.PI * 2, 0, 0.02, 0.34, 0, 0, 0));
    // Wooden center heat shield wrap with steel clamp straps
    body.add(tube('wood', 0.04, 0.18, -0.18, 0.02, 0, 14));
    for (const cz of [-0.14, 0.0, 0.14]) {
      body.add(torus('darkSteel', 0.041, 0.0028, Math.PI * 2, 0, 0.02, cz, 0, 0, 0));
    }
    // Twin curved wooden pistol grips + trigger guard
    body.add(ext('wood', 0.028, [-0.14, -0.01, -0.1, -0.01, -0.085, -0.13, -0.125, -0.135]));
    body.add(triggerGuard(-0.145, -0.012, 'darkSteel', 0.012));
    body.add(ext('wood', 0.028, [0.06, -0.01, 0.1, -0.01, 0.11, -0.115, 0.075, -0.12]));
    body.add(chamferBox('darkSteel', 0.012, 0.068, 0.018, 0, 0.088, -0.34, 0.002));
    body.add(box('steel', 0.022, 0.006, 0.018, 0, 0.095, -0.34));
    body.add(box('darkSteel', 0.016, 0.042, 0.018, 0, 0.072, -0.08)); // rear tangent sight
    // Iconic oversized olive-green conical PG-7 warhead protruding from muzzle!
    const warhead = new T.Group();
    warhead.add(cyl('od', 0.054, 0.028, 0.12, 14, 0, 0.02, -0.54));
    warhead.add(cone('od', 0.054, 0.16, 14, 0, 0.02, -0.68));
    warhead.add(cyl('yellowBand', 0.0545, 0.0545, 0.014, 14, 0, 0.02, -0.605));
    warhead.add(cyl('brass', 0.012, 0.012, 0.055, 10, 0, 0.02, -0.77));
    root.add(warhead);
    return finishRig(root, body, rig, { muzzle: [0, 0.02, -0.78], eject: [0, 0.02, 0.52], mag: [0, 0.02, -0.54], bolt: [0, 0.058, -0.2], optic: [0, 0.095, -0.34], grip: [0, -0.085, -0.105], warheadMesh: warhead });
  },

  at4() {
    const { root, body, rig } = makeRig('at4', 'ln_at4_od_rubberbumpers_yellowband');
    body.add(tube('od', 0.056, 0.44, -0.48, 0.02, 0, 18));
    // Heavy black rubber front/rear bumper collars
    body.add(cyl('rubber', 0.066, 0.062, 0.065, 18, 0, 0.02, -0.47));
    body.add(cyl('rubber', 0.068, 0.064, 0.072, 18, 0, 0.02, 0.44));
    body.add(cyl('voidBlack', 0.05, 0.05, 0.012, 16, 0, 0.02, 0.474));
    // Iconic yellow stencil band & dark retention rings
    body.add(cyl('yellowBand', 0.058, 0.058, 0.055, 18, 0, 0.02, -0.28));
    body.add(torus('darkSteel', 0.0585, 0.003, Math.PI * 2, 0, 0.02, 0.14, 0, 0, 0));
    body.add(torus('darkSteel', 0.0585, 0.003, Math.PI * 2, 0, 0.02, -0.12, 0, 0, 0));
    // Side flip-up sight block + shoulder stop + red safety bar
    body.add(chamferBox('mattePoly', 0.032, 0.058, 0.085, -0.058, 0.045, -0.12, 0.003));
    body.add(box('redAccent', 0.016, 0.012, 0.042, 0, 0.082, -0.06));
    body.add(chamferBox('rubber', 0.04, 0.088, 0.05, 0, -0.06, 0.08, 0.004));
    const warhead = cyl('voidBlack', 0.044, 0.044, 0.02, 14, 0, 0.02, -0.495);
    root.add(warhead);
    return finishRig(root, body, rig, { muzzle: [0, 0.02, -0.52], eject: [0, 0.02, 0.48], mag: [0, 0.02, -0.2], bolt: [0, 0.082, -0.08], optic: [-0.058, 0.075, -0.12], grip: [0, -0.072, -0.08], warheadMesh: warhead });
  },

  smaw() {
    const { root, body, rig } = makeRig('smaw', 'ln_smaw_twintube_spottingrifle');
    // Main launch tube + flared front shroud + clamp rings
    body.add(tube('od', 0.046, 0.36, -0.44, 0.022, 0, 16));
    body.add(cyl('darkSteel', 0.054, 0.048, 0.14, 16, 0, 0.022, 0.32));
    body.add(cyl('voidBlack', 0.042, 0.042, 0.012, 14, 0, 0.022, 0.388));
    body.add(torus('steel', 0.048, 0.003, Math.PI * 2, 0, 0.022, -0.26, 0, 0, 0));
    body.add(torus('steel', 0.048, 0.003, Math.PI * 2, 0, 0.022, 0.04, 0, 0, 0));
    // Signature side-mounted spotting rifle tube with mounting brackets
    body.add(tube('darkSteel', 0.014, 0.08, -0.36, -0.02, 0.056, 10));
    body.add(box('steel', 0.036, 0.016, 0.02, 0.038, -0.01, -0.26));
    body.add(box('steel', 0.036, 0.016, 0.02, 0.038, -0.01, 0.02));
    body.add(box('redAccent', 0.022, 0.022, 0.032, 0.056, -0.02, -0.37));
    body.add(chamferBox('mattePoly', 0.032, 0.055, 0.095, -0.052, 0.05, -0.08, 0.003));
    const smawLens = cyl('opticLens', 0.012, 0.012, 0.0025, 12, -0.052, 0.058, -0.128);
    smawLens.renderOrder = 4;
    body.add(smawLens);
    body.add(reticleDot(-0.052, 0.058, -0.124, 0.01, 'dot', '#ff2d1f'));
    body.add(ext('polymer', 0.032, [-0.14, -0.015, -0.095, -0.015, -0.08, -0.135, -0.125, -0.142]));
    body.add(triggerGuard(-0.148, -0.018, 'darkSteel', 0.012));
    const warhead = cyl('tan', 0.04, 0.04, 0.08, 12, 0, 0.022, -0.42);
    root.add(warhead);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.47], eject: [0, 0.022, 0.42], mag: [0, 0.022, 0.25], bolt: [0, 0.07, -0.02], optic: [-0.052, 0.058, -0.08], grip: [0, -0.088, -0.1], warheadMesh: warhead });
  },

  m79_thumper() {
    const { root, body, rig } = makeRig('m79_thumper', 'ln_m79_thumper_breakaction_40mm_wood');
    body.add(chamferBox('parker', 0.056, 0.068, 0.12, 0, 0.01, 0.04, 0.003));
    body.add(cyl('chrome', 0.006, 0.006, 0.06, 8, 0, -0.008, -0.014, 0, 0, Math.PI / 2)); // hinge pin
    body.add(box('steel', 0.018, 0.01, 0.038, 0, 0.048, 0.068)); // barrel latch
    body.add(triggerGuard(0.086, -0.024, 'darkSteel', 0.014));
    body.add(ext('wood', 0.042, [0.1, 0.012, 0.38, -0.058, 0.38, -0.155, 0.1, -0.032]));
    body.add(chamferBox('rubber', 0.044, 0.096, 0.016, 0, -0.106, 0.386, 0.003));
    // Tall iconic ladder leaf sight with horizontal range rungs!
    body.add(box('darkSteel', 0.034, 0.092, 0.008, 0, 0.088, -0.02));
    for (let i = 0; i < 4; i++) {
      body.add(box('arctic', 0.028, 0.003, 0.01, 0, 0.062 + i * 0.018, -0.02));
    }
    // Short fat hinged 40mm break-action barrel
    const breakGrp = new T.Group();
    breakGrp.position.set(0, -0.01, -0.015);
    breakGrp.add(tube('darkSteel', 0.034, 0, -0.34, 0.022, 0, 16));
    breakGrp.add(cyl('voidBlack', 0.024, 0.024, 0.014, 14, 0, 0.022, -0.336));
    breakGrp.add(chamferBox('wood', 0.054, 0.036, 0.18, 0, -0.012, -0.14, 0.003));
    const warhead = cyl('brass', 0.028, 0.028, 0.068, 12, 0, 0.022, -0.03);
    breakGrp.add(warhead);
    root.add(breakGrp);
    return finishRig(root, body, rig, { muzzle: [0, 0.012, -0.365], eject: [0, 0.025, 0.0], mag: [0, 0.012, -0.03], bolt: [0, 0.052, 0.06], optic: [0, 0.12, -0.02], grip: [0, -0.065, 0.145], breakBarrelMesh: breakGrp, warheadMesh: warhead });
  },

  china_lake() {
    const { root, body, rig } = makeRig('china_lake', 'ln_china_lake_pump_40mm_twintube');
    body.add(chamferBox('darkSteel', 0.064, 0.092, 0.24, 0, 0.014, 0.02, 0.004));
    body.add(triggerGuard(0.088, -0.03, 'darkSteel', 0.014));
    body.add(ext('wood', 0.044, [0.14, 0.012, 0.4, -0.052, 0.4, -0.15, 0.14, -0.032]));
    body.add(chamferBox('rubber', 0.046, 0.098, 0.016, 0, -0.101, 0.406, 0.003));
    // Oversized fat 40mm barrel + under-barrel magazine tube + barrel clamp
    body.add(tube('darkSteel', 0.03, -0.1, -0.46, 0.036, 0, 16));
    body.add(cyl('voidBlack', 0.022, 0.022, 0.012, 14, 0, 0.036, -0.458));
    body.add(tube('parker', 0.028, -0.1, -0.44, -0.024, 0, 14));
    body.add(box('steel', 0.064, 0.064, 0.018, 0, 0.006, -0.42));
    // Leaf ladder sight
    body.add(box('darkSteel', 0.028, 0.052, 0.008, 0, 0.086, -0.06));
    const pump = new T.Group();
    pump.add(chamferBox('wood', 0.068, 0.052, 0.175, 0, -0.028, -0.27, 0.003));
    for (let i = 0; i < 4; i++) pump.add(box('walnut', 0.071, 0.038, 0.008, 0, -0.028, -0.215 - i * 0.036));
    const warhead = cyl('brass', 0.026, 0.026, 0.062, 12, 0.034, 0.02, 0.02);
    root.add(pump, warhead);
    return finishRig(root, body, rig, { muzzle: [0, 0.036, -0.47], eject: [0.036, 0.022, 0.02], mag: [0, -0.024, -0.2], bolt: [0.034, 0.02, 0.02], optic: [0, 0.09, -0.06], grip: [0, -0.068, 0.16], pumpMesh: pump, warheadMesh: warhead });
  },

  crossbow() {
    const { root, body, rig } = makeRig('crossbow', 'ln_crossbow_curvedlimbs_bolt_string');
    body.add(chamferBox('mattePoly', 0.042, 0.048, 0.56, 0, 0.008, -0.04, 0.004));
    body.add(rail(-0.18, 0.08, 0.042, 0.026, 0.032));
    body.add(triggerGuard(0.068, -0.018, 'polymer', 0.012));
    // Swept horizontal curved bow limbs + riser clamp + eccentric cam pulleys + taut bowstring
    body.add(chamferBox('steel', 0.068, 0.032, 0.042, 0, 0.016, -0.315, 0.003));
    body.add(chamferBox('darkSteel', 0.24, 0.024, 0.022, -0.12, 0.018, -0.29, 0.002, 0, 0.42, 0));
    body.add(chamferBox('darkSteel', 0.24, 0.024, 0.022, 0.12, 0.018, -0.29, 0.002, 0, -0.42, 0));
    body.add(cyl('chrome', 0.02, 0.02, 0.014, 12, -0.225, 0.018, -0.24, 0, 0, 0));
    body.add(cyl('chrome', 0.02, 0.02, 0.014, 12, 0.225, 0.018, -0.24, 0, 0, 0));
    body.add(box('titanium', 0.44, 0.003, 0.003, 0, 0.022, -0.19));
    body.add(ext('polymer', 0.03, [0.1, -0.02, 0.14, -0.02, 0.165, -0.125, 0.12, -0.132]));
    body.add(chamferBox('mattePoly', 0.038, 0.072, 0.18, 0, -0.008, 0.28, 0.004));
    body.add(box('rubber', 0.04, 0.076, 0.014, 0, -0.008, 0.372));
    // Loaded carbon bolt arrow with red fletching
    const boltArrow = new T.Group();
    boltArrow.add(tube('titanium', 0.006, 0.0, -0.46, 0.028, 0, 8));
    boltArrow.add(cone('chrome', 0.014, 0.048, 6, 0, 0.028, -0.484));
    boltArrow.add(box('redAccent', 0.028, 0.004, 0.055, 0, 0.028, -0.04));
    root.add(boltArrow);
    return finishRig(root, body, rig, { muzzle: [0, 0.028, -0.51], eject: [0, 0.04, -0.06], mag: [0, 0.028, -0.12], bolt: [0, 0.028, -0.04], optic: [0, 0.06, -0.04], grip: [0, -0.085, 0.13], warheadMesh: boltArrow });
  },

  ballistic_knife() {
    const { root, body, rig } = makeRig('ballistic_knife', 'ln_ballistic_knife_springhandle_blade');
    // Chunky cylindrical machined spring-loaded launcher handle with knurled rings & guard
    body.add(cyl('mattePoly', 0.022, 0.024, 0.19, 14, 0, -0.02, 0.04, Math.PI / 2, 0, 0));
    for (let i = 0; i < 4; i++) body.add(torus('rubber', 0.024, 0.0022, Math.PI * 2, 0, -0.02, -0.01 + i * 0.032, 0, 0, 0));
    body.add(cyl('chrome', 0.026, 0.026, 0.018, 14, 0, -0.02, -0.055));
    body.add(chamferBox('darkSteel', 0.016, 0.064, 0.012, 0, -0.02, -0.062, 0.002));
    body.add(box('redAccent', 0.014, 0.016, 0.028, 0, 0.006, 0.02));
    // Detachable spear-point spring blade with fuller groove
    const blade = new T.Group();
    blade.add(box('chrome', 0.008, 0.032, 0.16, 0, -0.02, -0.145));
    blade.add(box('darkSteel', 0.0095, 0.006, 0.11, 0, -0.02, -0.135));
    blade.add(cone('chrome', 0.018, 0.065, 4, 0, -0.02, -0.255));
    root.add(blade);
    return finishRig(root, body, rig, { muzzle: [0, -0.02, -0.29], eject: [0, 0.01, 0.04], mag: [0, -0.02, -0.14], bolt: [0, 0.008, 0.02], optic: [0, 0.015, 0.0], grip: [0, -0.025, 0.06], warheadMesh: blade });
  },

  riot_shield() {
    const { root, body, rig } = makeRig('riot_shield', 'ln_riot_shield_armored_viewport_rivets');
    // Tall curved composite ballistic shield body with chamfered bezel trims
    body.add(chamferBox('darkSteel', 0.42, 0.68, 0.034, 0, -0.05, -0.22, 0.004));
    body.add(chamferBox('darkSteel', 0.12, 0.68, 0.032, -0.24, -0.05, -0.195, 0.004, 0, 0.36, 0));
    body.add(chamferBox('darkSteel', 0.12, 0.68, 0.032, 0.24, -0.05, -0.195, 0.004, 0, -0.36, 0));
    // Armored transparent glass viewport slit + bezel gasket frame (glass transparency preserved!)
    body.add(box('glass', 0.26, 0.105, 0.04, 0, 0.14, -0.22));
    body.add(chamferBox('parker', 0.3, 0.018, 0.046, 0, 0.198, -0.22, 0.002));
    body.add(chamferBox('parker', 0.3, 0.018, 0.046, 0, 0.082, -0.22, 0.002));
    body.add(box('parker', 0.02, 0.132, 0.046, -0.14, 0.14, -0.22));
    body.add(box('parker', 0.02, 0.132, 0.046, 0.14, 0.14, -0.22));
    // Strobe / tactical light bar strip under viewport
    body.add(box('steel', 0.18, 0.02, 0.044, 0, 0.054, -0.22));
    // Side rivets & interior grab bar
    for (let i = 0; i < 4; i++) {
      body.add(cyl('chrome', 0.008, 0.008, 0.042, 8, -0.175, -0.24 + i * 0.14, -0.22));
      body.add(cyl('chrome', 0.008, 0.008, 0.042, 8, 0.175, -0.24 + i * 0.14, -0.22));
    }
    body.add(tube('rubber', 0.014, -0.15, 0.15, -0.04, 0.0, 10));
    return finishRig(root, body, rig, { muzzle: [0, 0.0, -0.28], eject: [0, 0, -0.2], mag: [0, 0, -0.2], bolt: [0, 0, -0.2], optic: [0, 0.14, -0.22], grip: [0, -0.04, -0.15] });
  },
};
