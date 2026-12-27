// 10 bespoke Shotgun (sg) viewmodel builders — pumps, break-actions, lever, drums, twin-tubes.
import * as T from '../three.module.min.js';
import {
  box,
  cyl,
  tube,
  torus,
  ext,
  chamferBox,
  fastener,
  rail,
  ironSights,
  muzzleBrake,
  ejectionPort,
  triggerGuard,
  heatShield,
  receiverPins,
  slingLoop,
  shellHolder,
  reflexOptic,
  makeRig,
  finishRig,
} from './primitives.js';

function woodStock(m = 'wood', z0 = 0.13) {
  const g = new T.Group();
  g.add(ext(m, 0.04, [z0, 0.015, z0 + 0.075, -0.024, z0 + 0.25, -0.068, z0 + 0.25, -0.155, z0 + 0.06, -0.068, z0, -0.032]));
  g.add(chamferBox('rubber', 0.042, 0.092, 0.014, 0, -0.111, z0 + 0.256, 0.002));
  return g;
}

export const SG_BUILDERS = {
  model1887() {
    const { root, body, rig } = makeRig('model1887', 'sg_model1887_leveraction_brass_loop');
    body.add(chamferBox('steel', 0.042, 0.064, 0.19, 0, 0.008, 0.03, 0.003));
    body.add(receiverPins(-0.045, 0.095, -0.004, 0.022, 'brass'));
    body.add(tube('darkSteel', 0.016, -0.06, -0.52, 0.022));
    body.add(cyl('voidBlack', 0.01, 0.01, 0.012, 10, 0, 0.022, -0.522));
    body.add(tube('parker', 0.014, -0.06, -0.49, -0.008));
    body.add(cyl('brass', 0.0165, 0.0165, 0.014, 10, 0, 0.006, -0.46)); // muzzle barrel band
    body.add(cyl('brass', 0.004, 0.004, 0.01, 8, 0, 0.04, -0.51, 0, 0, 0));
    body.add(chamferBox('wood', 0.038, 0.032, 0.16, 0, -0.01, -0.16, 0.003));
    body.add(woodStock('walnut', 0.12));
    // Signature oversized brass lever-action loop underneath!
    const lever = new T.Group();
    lever.add(torus('brass', 0.042, 0.006, Math.PI * 1.4, 0, -0.068, 0.115, 0, Math.PI / 2, Math.PI * 0.25));
    lever.add(box('brass', 0.01, 0.042, 0.014, 0, -0.038, 0.085));
    body.add(lever);
    const bolt = box('chrome', 0.034, 0.014, 0.058, 0, 0.042, 0.025);
    root.add(bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.525], eject: [0, 0.045, 0.025], mag: [0, -0.01, -0.2], bolt: [0, 0.042, 0.025], optic: [0, 0.048, 0.0], grip: [0, -0.055, 0.145], boltMesh: bolt, pumpMesh: lever });
  },

  spas12() {
    const { root, body, rig } = makeRig('spas12', 'sg_spas12_heatshield_foldhook_stock');
    // Layered receiver armor with chamfered top deck, bolt recess & side reinforcement ribs
    body.add(chamferBox('darkSteel', 0.048, 0.064, 0.26, 0, 0.012, 0.02, 0.004));
    body.add(chamferBox('gunmetal', 0.052, 0.016, 0.21, 0, 0.006, 0.025, 0.002));
    body.add(ejectionPort(0.026, 0.02, 0.025, 0.072, 0.021, 1, 'darkSteel'));
    body.add(receiverPins(-0.078, 0.11, -0.008, 0.027, 'chrome'));
    body.add(box('redAccent', 0.005, 0.006, 0.012, -0.026, -0.014, 0.088)); // safety selector accent
    body.add(triggerGuard(0.085, -0.022, 'darkSteel', 0.014));
    body.add(slingLoop(-0.027, -0.004, 0.135, 'darkSteel'));
    body.add(shellHolder(-0.027, 0.012, 0.018, 4, 'mattePoly'));
    // Top picatinny rail + compact transparent CoD-style red-dot optic (unobstructed center view!)
    body.add(rail(-0.095, 0.095, 0.046, 0.024, 0.028));
    body.add(reflexOptic(-0.01, 0.066, 'darkSteel', 0.024, 0.018, 'dot'));
    // Menacing perforated SPAS-12 steel heat shield + collar bands & barrel clamp
    body.add(heatShield('steel', 0.046, 0.036, 0.42, -0.31, 0.03, 7));
    body.add(tube('darkSteel', 0.0155, -0.11, -0.54, 0.022, 0, 12));
    body.add(muzzleBrake('darkSteel', 0.019, 0.036, -0.542, 0.022, 0, 2));
    body.add(tube('parker', 0.0145, -0.11, -0.51, -0.01, 0, 12));
    body.add(box('darkSteel', 0.034, 0.048, 0.016, 0, 0.006, -0.455)); // barrel/mag-tube clamp
    body.add(cyl('chrome', 0.0032, 0.0032, 0.038, 6, 0, 0.006, -0.455, 0, 0, Math.PI / 2));
    body.add(cyl('steel', 0.0165, 0.0165, 0.018, 12, 0, -0.01, -0.512)); // tube endcap
    // Iconic folded skeleton hook stock — split twin struts keep the optic sightline 100% open!
    body.add(chamferBox('darkSteel', 0.044, 0.044, 0.024, 0, 0.024, 0.142, 0.003)); // rear hinge knuckle
    body.add(cyl('chrome', 0.005, 0.005, 0.048, 8, 0, 0.032, 0.142, 0, 0, Math.PI / 2));
    for (const s of [-1, 1]) {
      body.add(chamferBox('darkSteel', 0.007, 0.009, 0.34, s * 0.024, 0.068, -0.05, 0.0015));
    }
    body.add(box('steel', 0.054, 0.009, 0.012, 0, 0.068, -0.22)); // front crossbar
    body.add(torus('steel', 0.028, 0.005, Math.PI * 1.15, 0, 0.072, -0.22, 0, Math.PI / 2, 0));
    // Contoured pistol grip with rubber backstrap
    body.add(ext('polymer', 0.03, [0.11, -0.028, 0.155, -0.028, 0.185, -0.13, 0.14, -0.14]));
    body.add(box('rubber', 0.026, 0.085, 0.009, 0, -0.08, 0.172, -0.28, 0, 0));
    // Chunky ribbed SPAS-12 pump grip with metallic collars
    const pump = new T.Group();
    pump.add(chamferBox('mattePoly', 0.052, 0.044, 0.178, 0, -0.018, -0.27, 0.003));
    for (let i = 0; i < 6; i++) pump.add(box('rubber', 0.056, 0.048, 0.009, 0, -0.018, -0.205 - i * 0.026));
    pump.add(box('darkSteel', 0.054, 0.042, 0.008, 0, -0.018, -0.182));
    pump.add(box('darkSteel', 0.054, 0.042, 0.008, 0, -0.018, -0.358));
    const bolt = new T.Group();
    bolt.add(box('chrome', 0.01, 0.018, 0.065, 0.027, 0.018, 0.025));
    bolt.add(cyl('chrome', 0.005, 0.005, 0.022, 8, 0.038, 0.018, 0.01, 0, 0, Math.PI / 2));
    root.add(pump, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.555], eject: [0.028, 0.02, 0.025], mag: [0, -0.022, -0.02], bolt: [0.028, 0.018, 0.025], optic: [0, 0.066, -0.01], grip: [0, -0.088, 0.145], pumpMesh: pump, boltMesh: bolt });
  },

  m870() {
    const { root, body, rig } = makeRig('m870', 'sg_m870_remington_wood_pump');
    body.add(chamferBox('steel', 0.044, 0.06, 0.24, 0, 0.012, 0.02, 0.003));
    body.add(ejectionPort(0.023, 0.02, 0.025, 0.062, 0.018, 1, 'darkSteel'));
    body.add(receiverPins(-0.06, 0.098, -0.008, 0.023, 'chrome'));
    body.add(triggerGuard(0.082, -0.02, 'darkSteel', 0.012));
    body.add(shellHolder(-0.024, 0.012, 0.018, 4, 'mattePoly'));
    body.add(slingLoop(0.023, -0.07, 0.31, 'darkSteel'));
    body.add(tube('darkSteel', 0.015, -0.1, -0.62, 0.026));
    body.add(cyl('voidBlack', 0.01, 0.01, 0.012, 10, 0, 0.026, -0.622));
    body.add(tube('parker', 0.013, -0.1, -0.56, -0.008));
    body.add(box('darkSteel', 0.032, 0.046, 0.014, 0, 0.008, -0.53)); // mag-tube clamp
    // Bead front sight
    body.add(cyl('brass', 0.004, 0.004, 0.012, 8, 0, 0.044, -0.61, 0, 0, 0));
    body.add(woodStock('wood', 0.135));
    const pump = new T.Group();
    pump.add(cyl('wood', 0.024, 0.024, 0.18, 14, 0, -0.012, -0.28));
    pump.add(cyl('darkSteel', 0.0255, 0.0255, 0.01, 12, 0, -0.012, -0.19)); // front/rear collars
    pump.add(cyl('darkSteel', 0.0255, 0.0255, 0.01, 12, 0, -0.012, -0.37));
    for (let i = 0; i < 6; i++) pump.add(torus('walnut', 0.025, 0.0025, Math.PI * 2, 0, -0.012, -0.215 - i * 0.025, 0, 0, 0));
    const bolt = box('chrome', 0.01, 0.016, 0.056, 0.024, 0.018, 0.025);
    root.add(pump, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.026, -0.625], eject: [0.026, 0.02, 0.025], mag: [0, -0.022, -0.02], bolt: [0.026, 0.018, 0.025], optic: [0, 0.048, 0.02], grip: [0, -0.058, 0.155], pumpMesh: pump, boltMesh: bolt });
  },

  aa12() {
    const { root, body, rig } = makeRig('aa12', 'sg_aa12_bulky_auto_drum');
    // Bulky squared full-auto AA-12 composite shell with side panel seams
    body.add(chamferBox('mattePoly', 0.056, 0.098, 0.56, 0, 0.008, 0.04, 0.005));
    body.add(ejectionPort(0.029, 0.024, 0.02, 0.072, 0.022, 1, 'darkSteel'));
    body.add(receiverPins(-0.14, 0.18, -0.018, 0.029, 'chrome'));
    body.add(triggerGuard(-0.026, -0.042, 'polymer', 0.014));
    body.add(rail(-0.18, 0.18, 0.062, 0.028, 0.04));
    body.add(tube('steel', 0.018, -0.24, -0.44, 0.022));
    body.add(cyl('darkSteel', 0.022, 0.022, 0.036, 12, 0, 0.022, -0.45));
    body.add(cyl('voidBlack', 0.012, 0.012, 0.012, 10, 0, 0.022, -0.464));
    body.add(ext('polymer', 0.034, [0.01, -0.036, 0.055, -0.036, 0.088, -0.14, 0.042, -0.148]));
    body.add(chamferBox('rubber', 0.056, 0.106, 0.02, 0, 0.008, 0.325, 0.004));
    body.add(ironSights(-0.22, 0.16, 0.078));
    // Massive cylindrical 20-shell drum magazine
    const mag = new T.Group();
    mag.add(cyl('darkSteel', 0.085, 0.085, 0.064, 20, 0, -0.095, -0.1));
    mag.add(torus('steel', 0.085, 0.003, Math.PI * 2, 0, -0.095, -0.132, 0, 0, 0));
    mag.add(cyl('redAccent', 0.028, 0.028, 0.07, 12, 0, -0.095, -0.1));
    const bolt = box('chrome', 0.014, 0.018, 0.052, 0.03, 0.024, 0.02);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.468], eject: [0.032, 0.024, 0.02], mag: [0, -0.095, -0.1], bolt: [0.032, 0.024, 0.02], optic: [0, 0.068, 0.0], grip: [0, -0.092, 0.05], magMesh: mag, boltMesh: bolt });
  },

  striker() {
    const { root, body, rig } = makeRig('striker', 'sg_striker_revolver_cylinder_wirestock');
    body.add(chamferBox('darkSteel', 0.046, 0.052, 0.28, 0, 0.02, -0.08, 0.003));
    body.add(triggerGuard(0.058, -0.008, 'darkSteel', 0.012));
    body.add(tube('steel', 0.017, -0.21, -0.42, 0.022));
    body.add(cyl('voidBlack', 0.011, 0.011, 0.01, 10, 0, 0.022, -0.422));
    body.add(chamferBox('mattePoly', 0.036, 0.032, 0.12, 0, -0.022, -0.2, 0.002));
    // Top-folded wire stock + dual grips
    body.add(chamferBox('steel', 0.014, 0.01, 0.26, 0, 0.062, 0.14, 0.002));
    body.add(chamferBox('rubber', 0.042, 0.086, 0.02, 0, 0.01, 0.28, 0.003));
    body.add(ext('polymer', 0.03, [0.085, -0.02, 0.125, -0.02, 0.155, -0.12, 0.11, -0.13]));
    body.add(cyl('polymer', 0.013, 0.013, 0.095, 10, 0, -0.072, -0.19, 0.15, 0, 0));
    // Oversized signature fluted street-sweeper rotating drum cylinder!
    const cylMesh = new T.Group();
    cylMesh.position.set(0, -0.018, -0.035);
    cylMesh.add(cyl('parker', 0.072, 0.072, 0.095, 18, 0, 0, 0));
    cylMesh.add(torus('steel', 0.073, 0.003, Math.PI * 2, 0, 0, -0.046, 0, 0, 0));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      cylMesh.add(cyl('voidBlack', 0.013, 0.013, 0.1, 8, Math.cos(a) * 0.048, Math.sin(a) * 0.048, 0));
      cylMesh.add(cyl('brass', 0.011, 0.011, 0.006, 8, Math.cos(a) * 0.048, Math.sin(a) * 0.048, 0.047));
    }
    const bolt = box('chrome', 0.014, 0.014, 0.042, 0.028, 0.028, -0.03);
    root.add(cylMesh, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.425], eject: [0.042, -0.01, -0.03], mag: [0, -0.018, -0.035], bolt: [0.03, 0.028, -0.03], optic: [0, 0.056, -0.05], grip: [0, -0.082, 0.12], cylinderMesh: cylMesh, boltMesh: bolt });
  },

  olympia() {
    const { root, body, rig } = makeRig('olympia', 'sg_olympia_overunder_breakaction_walnut');
    // Engraved chrome breech receiver + top locking lever + classic walnut stock
    body.add(chamferBox('chrome', 0.04, 0.068, 0.11, 0, 0.008, 0.05, 0.003));
    body.add(box('darkSteel', 0.018, 0.014, 0.045, 0, 0.048, 0.08));
    body.add(cyl('chrome', 0.006, 0.006, 0.044, 8, 0, 0.0, -0.004, 0, 0, Math.PI / 2)); // hinge pin
    body.add(triggerGuard(0.086, -0.026, 'darkSteel', 0.012));
    body.add(woodStock('walnut', 0.105));
    // Over-and-under hinged break-action twin barrels!
    const breakGrp = new T.Group();
    breakGrp.position.set(0, -0.01, -0.005);
    breakGrp.add(tube('darkSteel', 0.014, 0, -0.58, 0.034));
    breakGrp.add(tube('darkSteel', 0.014, 0, -0.58, 0.006));
    breakGrp.add(cyl('voidBlack', 0.009, 0.009, 0.008, 8, 0, 0.034, -0.582));
    breakGrp.add(cyl('voidBlack', 0.009, 0.009, 0.008, 8, 0, 0.006, -0.582));
    breakGrp.add(box('steel', 0.012, 0.008, 0.56, 0, 0.048, -0.29)); // ventilated top rib
    breakGrp.add(chamferBox('walnut', 0.036, 0.03, 0.22, 0, -0.012, -0.14, 0.003));
    breakGrp.add(cyl('brass', 0.004, 0.004, 0.01, 8, 0, 0.056, -0.57, 0, 0, 0));
    root.add(breakGrp);
    return finishRig(root, body, rig, { muzzle: [0, 0.02, -0.59], eject: [0, 0.028, 0.0], mag: [0, 0.01, -0.02], bolt: [0, 0.048, 0.08], optic: [0, 0.056, 0.04], grip: [0, -0.055, 0.135], breakBarrelMesh: breakGrp });
  },

  brecci() {
    const { root, body, rig } = makeRig('brecci', 'sg_brecci_slatted_boxy_flaredmag');
    body.add(chamferBox('gunmetal', 0.05, 0.068, 0.34, 0, 0.016, -0.02, 0.004));
    body.add(ejectionPort(0.026, 0.024, 0.015, 0.066, 0.02, 1, 'darkSteel'));
    body.add(receiverPins(-0.088, 0.11, -0.01, 0.026, 'chrome'));
    body.add(triggerGuard(0.072, -0.018, 'polymer', 0.012));
    // Chunky slatted futuristic heat guard
    body.add(chamferBox('mattePoly', 0.054, 0.056, 0.24, 0, 0.016, -0.25, 0.004));
    for (let i = 0; i < 5; i++) body.add(box('voidBlack', 0.057, 0.02, 0.02, 0, 0.016, -0.16 - i * 0.042));
    body.add(tube('steel', 0.016, -0.36, -0.436, 0.02));
    body.add(muzzleBrake('darkSteel', 0.019, 0.032, -0.436, 0.02, 0, 1));
    body.add(chamferBox('polymer', 0.042, 0.086, 0.18, 0, -0.004, 0.23, 0.004));
    body.add(box('rubber', 0.044, 0.09, 0.014, 0, -0.004, 0.324));
    body.add(ext('polymer', 0.032, [0.095, -0.022, 0.135, -0.022, 0.165, -0.12, 0.12, -0.128]));
    body.add(rail(-0.28, 0.11, 0.054, 0.028, 0.038));
    body.add(ironSights(-0.34, 0.095, 0.066));
    const mag = new T.Group();
    mag.add(chamferBox('darkSteel', 0.042, 0.15, 0.072, 0, -0.098, -0.06, 0.003, 0.06, 0, 0));
    mag.add(box('steel', 0.046, 0.012, 0.078, 0, -0.174, -0.056, 0.06, 0, 0));
    const bolt = box('chrome', 0.02, 0.014, 0.036, 0.032, 0.024, 0.01);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.02, -0.448], eject: [0.03, 0.024, 0.015], mag: [0, -0.045, -0.06], bolt: [0.034, 0.024, 0.01], optic: [0, 0.06, 0.0], grip: [0, -0.085, 0.13], magMesh: mag, boltMesh: bolt });
  },

  r9_0() {
    const { root, body, rig } = makeRig('r9_0', 'sg_r90_twin_parallel_bullpup');
    // Wide squared twin-tube bullpup body
    body.add(chamferBox('mattePoly', 0.078, 0.088, 0.44, 0, 0.01, 0.04, 0.005));
    body.add(ejectionPort(0.04, 0.022, 0.12, 0.07, 0.02, 1, 'darkSteel'));
    body.add(receiverPins(-0.1, 0.16, -0.018, 0.04, 'chrome'));
    body.add(triggerGuard(-0.028, -0.036, 'polymer', 0.014));
    body.add(rail(-0.18, 0.18, 0.058, 0.026, 0.048));
    // Signature twin side-by-side barrels with recessed bores & front bridge
    body.add(tube('darkSteel', 0.015, -0.18, -0.48, 0.024, -0.02));
    body.add(tube('darkSteel', 0.015, -0.18, -0.48, 0.024, 0.02));
    body.add(cyl('voidBlack', 0.009, 0.009, 0.008, 8, -0.02, 0.024, -0.482));
    body.add(cyl('voidBlack', 0.009, 0.009, 0.008, 8, 0.02, 0.024, -0.482));
    body.add(box('steel', 0.076, 0.02, 0.014, 0, 0.024, -0.45));
    body.add(chamferBox('rubber', 0.078, 0.094, 0.02, 0, 0.01, 0.268, 0.004));
    body.add(ext('polymer', 0.032, [0.0, -0.034, 0.045, -0.034, 0.072, -0.13, 0.03, -0.14]));
    body.add(ironSights(-0.17, 0.16, 0.07));
    const pump = new T.Group();
    pump.add(chamferBox('tan', 0.082, 0.038, 0.16, 0, -0.022, -0.26, 0.003));
    for (let i = 0; i < 4; i++) pump.add(box('rubber', 0.085, 0.012, 0.01, 0, -0.022, -0.215 - i * 0.03));
    const bolt = box('chrome', 0.016, 0.014, 0.05, 0.042, 0.022, 0.1);
    root.add(pump, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.024, -0.485], eject: [0.044, 0.022, 0.12], mag: [0, -0.022, -0.2], bolt: [0.044, 0.022, 0.1], optic: [0, 0.066, 0.0], grip: [0, -0.088, 0.04], pumpMesh: pump, boltMesh: bolt });
  },

  haymaker() {
    const { root, body, rig } = makeRig('haymaker', 'sg_haymaker_angular_boxmag_afg');
    body.add(chamferBox('darkSteel', 0.048, 0.066, 0.36, 0, 0.018, -0.02, 0.004));
    body.add(ejectionPort(0.025, 0.022, 0.02, 0.064, 0.02, 1, 'darkSteel'));
    body.add(receiverPins(-0.088, 0.115, -0.008, 0.025, 'chrome'));
    body.add(triggerGuard(0.074, -0.018, 'polymer', 0.012));
    body.add(shellHolder(-0.026, 0.018, 0.02, 4, 'mattePoly'));
    body.add(chamferBox('tan', 0.046, 0.046, 0.18, 0, 0.014, -0.26, 0.003));
    body.add(rail(-0.34, 0.14, 0.056, 0.026, 0.038));
    body.add(tube('steel', 0.016, -0.34, -0.45, 0.02));
    body.add(muzzleBrake('darkSteel', 0.019, 0.034, -0.452, 0.02, 0, 1));
    // Angled foregrip + modern crane stock
    body.add(chamferBox('mattePoly', 0.032, 0.042, 0.085, 0, -0.028, -0.24, 0.003, 0.35, 0, 0));
    body.add(tube('steel', 0.018, 0.16, 0.34, 0.02));
    body.add(chamferBox('tan', 0.048, 0.098, 0.11, 0, -0.008, 0.32, 0.004));
    body.add(box('rubber', 0.05, 0.1, 0.014, 0, -0.008, 0.38));
    body.add(ext('polymer', 0.03, [0.11, -0.022, 0.15, -0.022, 0.18, -0.128, 0.135, -0.136]));
    body.add(ironSights(-0.32, 0.12, 0.068));
    const mag = new T.Group();
    mag.add(chamferBox('parker', 0.036, 0.185, 0.068, 0, -0.118, -0.058, 0.003, 0.08, 0, 0));
    mag.add(box('darkSteel', 0.04, 0.012, 0.074, 0, -0.212, -0.05, 0.08, 0, 0));
    const bolt = box('chrome', 0.014, 0.016, 0.046, 0.028, 0.022, 0.02);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.02, -0.468], eject: [0.028, 0.022, 0.02], mag: [0, -0.048, -0.058], bolt: [0.03, 0.022, 0.02], optic: [0, 0.062, 0.0], grip: [0, -0.086, 0.145], magMesh: mag, boltMesh: bolt });
  },

  kamacho_db() {
    const { root, body, rig } = makeRig('kamacho_db', 'sg_kamacho_db_sawnoff_sidebyside');
    // Stepped engraved parkerized breech receiver + brass rivets & standing breech shield
    body.add(chamferBox('parker', 0.056, 0.054, 0.104, 0, 0.008, 0.04, 0.0035));
    body.add(chamferBox('gunmetal', 0.058, 0.032, 0.076, 0, 0.006, 0.042, 0.002));
    body.add(chamferBox('steel', 0.06, 0.058, 0.016, 0, 0.012, 0.002, 0.002)); // breech face collar
    body.add(cyl('chrome', 0.007, 0.007, 0.064, 10, 0, -0.002, -0.004, 0, 0, Math.PI / 2)); // hinge pivot pin
    for (let i = 0; i < 3; i++) {
      body.add(cyl('brass', 0.0028, 0.0028, 0.061, 8, 0, 0.016 - i * 0.014, 0.026 + i * 0.018, 0, 0, Math.PI / 2));
    }
    // Top thumb break-lever latch + checkered paddle + pivot hex bolt & sideplate slot screws
    body.add(chamferBox('darkSteel', 0.018, 0.012, 0.04, 0, 0.039, 0.07, 0.002));
    body.add(cyl('steel', 0.0075, 0.0075, 0.012, 10, 0, 0.038, 0.052, 0, 0, 0));
    body.add(fastener('hex', 'chrome', 0, 0.0445, 0.052, 0, 0, 0, 0.0024, 0.0018));
    for (const sx of [-1, 1]) {
      body.add(fastener('slot', 'brass', sx * 0.0295, 0.012, 0.036, 0, 0, sx > 0 ? -Math.PI / 2 : Math.PI / 2, 0.0024, 0.0016));
      body.add(fastener('slot', 'chrome', sx * 0.0295, 0.02, 0.064, 0, 0, sx > 0 ? -Math.PI / 2 : Math.PI / 2, 0.0026, 0.0018));
    }
    // Twin sculpted curved external hammers + firing pin collars
    for (const sx of [-1, 1]) {
      body.add(cyl('darkSteel', 0.0055, 0.0055, 0.012, 8, sx * 0.016, 0.02, 0.012));
      body.add(chamferBox('steel', 0.009, 0.028, 0.016, sx * 0.016, 0.038, 0.066, 0.002, -0.35, 0, 0));
      body.add(chamferBox('darkSteel', 0.01, 0.008, 0.014, sx * 0.016, 0.05, 0.073, 0.0015, 0.25, 0, 0));
    }
    // Double triggers inside parkerized guard
    body.add(triggerGuard(0.062, -0.018, 'darkSteel', 0.012));
    body.add(box('steel', 0.004, 0.018, 0.006, -0.005, -0.026, 0.068, -0.2, 0, 0));
    body.add(box('steel', 0.004, 0.018, 0.006, 0.005, -0.026, 0.058, -0.2, 0, 0));
    // Contoured cut-down walnut pistol grip with checkered rubber wrap, brass grip cap & sling stud
    body.add(ext('walnut', 0.038, [0.085, 0.014, 0.165, -0.025, 0.21, -0.11, 0.155, -0.125, 0.085, -0.028]));
    body.add(chamferBox('rubber', 0.041, 0.062, 0.034, 0, -0.062, 0.148, 0.002, 0.3, 0, 0));
    body.add(chamferBox('brass', 0.04, 0.012, 0.056, 0, -0.116, 0.184, 0.002, 0.28, 0, 0));
    body.add(cyl('brass', 0.004, 0.004, 0.014, 8, 0, -0.128, 0.19, 0.3, 0, 0));
    // Hinged twin side-by-side barrels with ventilated center rib, band collar, twin bores & brass 12ga rims
    const breakGrp = new T.Group();
    breakGrp.position.set(0, 0.0, -0.008);
    breakGrp.add(tube('darkSteel', 0.0155, 0, -0.342, 0.018, -0.0165));
    breakGrp.add(tube('darkSteel', 0.0155, 0, -0.342, 0.018, 0.0165));
    // Twin brass 12ga shell rims & red hulls peeking inside breech chambers
    for (const sx of [-1, 1]) {
      breakGrp.add(cyl('brass', 0.0125, 0.0125, 0.012, 12, sx * 0.0165, 0.018, 0.002));
      breakGrp.add(cyl('redAccent', 0.0112, 0.0112, 0.022, 12, sx * 0.0165, 0.018, -0.012));
      breakGrp.add(cyl('steel', 0.0168, 0.0168, 0.014, 12, sx * 0.0165, 0.018, -0.336)); // muzzle crown ring
      breakGrp.add(cyl('voidBlack', 0.0102, 0.0102, 0.009, 10, sx * 0.0165, 0.018, -0.343));
    }
    // Barrel reinforcement band + ventilated top center rib + twin brass beads
    breakGrp.add(chamferBox('gunmetal', 0.064, 0.038, 0.018, 0, 0.017, -0.175, 0.003));
    breakGrp.add(box('steel', 0.009, 0.008, 0.334, 0, 0.031, -0.172));
    for (let i = 0; i < 6; i++) {
      breakGrp.add(box('voidBlack', 0.011, 0.004, 0.022, 0, 0.028, -0.048 - i * 0.048));
    }
    breakGrp.add(cyl('brass', 0.0042, 0.0042, 0.011, 8, 0, 0.037, -0.33, 0, 0, 0));
    breakGrp.add(cyl('brass', 0.0032, 0.0032, 0.008, 8, 0, 0.036, -0.175, 0, 0, 0));
    // Contoured walnut forend with checkered side ribs & steel latch nose cap
    breakGrp.add(chamferBox('walnut', 0.052, 0.026, 0.146, 0, -0.004, -0.088, 0.0035));
    breakGrp.add(chamferBox('steel', 0.048, 0.024, 0.018, 0, -0.003, -0.166, 0.003));
    breakGrp.add(cyl('chrome', 0.004, 0.004, 0.01, 8, 0, -0.016, -0.158, Math.PI / 2, 0, 0));
    breakGrp.add(fastener('hex', 'chrome', 0.0325, 0.017, -0.175, 0, 0, -Math.PI / 2, 0.0026, 0.0018));
    breakGrp.add(fastener('slot', 'brass', 0, -0.0175, -0.095, Math.PI, 0, 0, 0.0026, 0.0018));
    root.add(breakGrp);
    return finishRig(root, body, rig, { muzzle: [0, 0.018, -0.35], eject: [0, 0.03, 0.01], mag: [0, 0.01, -0.02], bolt: [0, 0.038, 0.07], optic: [0, 0.041, 0.02], grip: [0, -0.068, 0.145], breakBarrelMesh: breakGrp });
  },
};
