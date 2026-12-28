// 16 bespoke Assault Rifle (ar) viewmodel builders — distinct silhouettes & sub-family parts.
import * as T from '../three.module.min.js';
import {
  box,
  cyl,
  tube,
  cone,
  torus,
  ext,
  chamferBox,
  fastener,
  rail,
  ironSights,
  scope,
  integratedOptic,
  reticleDot,
  ejectionPort,
  triggerGuard,
  magRelease,
  receiverPins,
  slingLoop,
  makeRig,
  finishRig,
} from './primitives.js';

function curvedMag(m, w, len, bend, z, y) {
  return ext(m, w, [z - 0.028, y, z + 0.028, y, z + 0.028 - bend * 0.35, y - len * 0.52, z + 0.024 - bend, y - len, z - 0.032 - bend, y - len + 0.018, z - 0.034 - bend * 0.35, y - len * 0.48]);
}

function arGrip(m = 'polymer', z = 0.115, y = -0.04) {
  return ext(m, 0.03, [z - 0.022, y, z + 0.022, y, z + 0.056, y - 0.12, z + 0.012, y - 0.132]);
}

export const AR_BUILDERS = {
  m4a1() {
    const { root, body, rig } = makeRig('m4a1', 'ar_m4a1_quadrail_a2front_sopmod');
    body.add(box('darkSteel', 0.044, 0.058, 0.23, 0, 0.018, 0.02));
    body.add(box('steel', 0.042, 0.042, 0.21, 0, -0.024, 0.03));
    body.add(rail(-0.27, 0.11, 0.051));
    // Delta ring + quad-rail carbine handguard
    body.add(cyl('parker', 0.029, 0.026, 0.024, 12, 0, 0.02, -0.105));
    body.add(box('darkSteel', 0.052, 0.052, 0.18, 0, 0.02, -0.205));
    for (let i = 0; i < 6; i++) {
      body.add(box('steel', 0.058, 0.01, 0.012, 0, 0.02, -0.13 - i * 0.028));
      body.add(box('steel', 0.012, 0.058, 0.012, 0, 0.02, -0.13 - i * 0.028));
    }
    // Exposed barrel + A2 triangle front sight + birdcage
    body.add(tube('steel', 0.01, -0.295, -0.52, 0.02));
    body.add(ext('darkSteel', 0.016, [-0.365, 0.01, -0.34, 0.01, -0.352, 0.088]));
    body.add(tube('darkSteel', 0.015, -0.515, -0.555, 0.02));
    // Buffer tube + SOPMOD crane stock
    body.add(tube('steel', 0.018, 0.135, 0.34, 0.02));
    body.add(box('mattePoly', 0.05, 0.072, 0.125, 0, 0.002, 0.315));
    body.add(box('rubber', 0.044, 0.115, 0.018, 0, -0.018, 0.382));
    body.add(arGrip('polymer', 0.115, -0.036));
    body.add(ironSights(-0.352, 0.095, 0.068));
    const mag = curvedMag('parker', 0.026, 0.175, 0.038, -0.042, -0.04);
    const bolt = box('chrome', 0.012, 0.016, 0.058, 0.024, 0.02, 0.03);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.02, -0.56], eject: [0.026, 0.024, 0.025], mag: [0, -0.045, -0.042], bolt: [0.026, 0.02, 0.03], optic: [0, 0.058, 0.02], grip: [0, -0.09, 0.12], magMesh: mag, boltMesh: bolt });
  },

  scar_h() {
    const { root, body, rig } = makeRig('scar_h', 'ar_scarh_monolithic_fde_uggboot');

    // --- Monolithic extruded aluminum FDE upper receiver ---
    body.add(chamferBox('fde', 0.052, 0.072, 0.452, 0, 0.022, -0.09, 0.004));
    // Stepped top crown ridge & machined front barrel-trunnion collar
    body.add(chamferBox('fde', 0.042, 0.012, 0.440, 0, 0.054, -0.088, 0.002));
    body.add(chamferBox('fde', 0.056, 0.068, 0.044, 0, 0.020, -0.296, 0.003));
    // Longitudinal lightening grooves / stiffening ribs on both flanks
    for (const s of [-1, 1]) {
      body.add(box('tan', 0.003, 0.010, 0.285, s * 0.0265, 0.044, -0.080));
      body.add(box('voidBlack', 0.002, 0.003, 0.282, s * 0.0266, 0.036, -0.080));
    }
    // Left-side reciprocating charging-handle track slot + right witness channel
    body.add(box('voidBlack', 0.005, 0.010, 0.165, -0.0255, 0.027, -0.092));
    body.add(box('darkSteel', 0.003, 0.003, 0.168, -0.0265, 0.033, -0.092));
    body.add(box('darkSteel', 0.003, 0.003, 0.168, -0.0265, 0.021, -0.092));
    body.add(box('voidBlack', 0.004, 0.009, 0.150, 0.0255, 0.027, -0.098));
    // 4 recessed side barrel-cooling vents per side
    for (let i = 0; i < 4; i++) {
      const vz = -0.152 - i * 0.038;
      body.add(box('voidBlack', 0.055, 0.016, 0.026, 0, 0.016, vz));
      body.add(box('darkSteel', 0.056, 0.003, 0.028, 0, 0.025, vz));
      body.add(box('darkSteel', 0.056, 0.003, 0.028, 0, 0.007, vz));
    }

    // --- Continuous top Picatinny rail + left/right/bottom accessory rails ---
    body.add(rail(-0.305, 0.125, 0.061, 0.024, 0.040, 'darkSteel'));
    // Left & right side Picatinny accessory rails
    for (const s of [-1, 1]) {
      body.add(box('darkSteel', 0.007, 0.018, 0.145, s * 0.029, 0.008, -0.210));
      for (let i = 0; i < 6; i++) {
        body.add(box('gunmetal', 0.004, 0.020, 0.011, s * 0.032, 0.008, -0.268 + i * 0.023));
      }
      body.add(fastener('hex', 'screwMat', s * 0.033, 0.008, -0.258, 0, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0.0020, 0.0016));
      body.add(fastener('hex', 'screwMat', s * 0.033, 0.008, -0.162, 0, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0.0020, 0.0016));
    }
    // Bottom accessory Picatinny rail for support hand anchor
    body.add(box('darkSteel', 0.028, 0.010, 0.178, 0, -0.018, -0.215));
    for (let i = 0; i < 7; i++) {
      body.add(box('gunmetal', 0.032, 0.005, 0.011, 0, -0.024, -0.292 + i * 0.025));
    }

    // --- Ejection port, hinged dust-cover seam, brass deflector & casing hook ---
    body.add(ejectionPort(0.0265, 0.024, 0.024, 0.068, 0.019, 1, 'darkSteel'));
    body.add(chamferBox('fde', 0.014, 0.018, 0.020, 0.031, 0.024, 0.068, 0.002, 0, -0.45, 0));
    body.add(box('darkSteel', 0.004, 0.016, 0.009, 0.035, 0.024, 0.061, 0, -0.35, 0)); // deflector armor plate
    body.add(box('gunmetal', 0.005, 0.004, 0.016, 0.028, 0.028, 0.002)); // extractor / casing ejection hook
    body.add(fastener('rivet', 'screwMat', 0.027, 0.015, 0.066, 0, 0, -Math.PI / 2, 0.0022, 0.0018));

    // --- Polymer lower receiver, flared 7.62 magwell, ambidextrous controls ---
    body.add(chamferBox('tan', 0.047, 0.038, 0.246, 0, -0.030, 0.022, 0.003));
    // Flared magwell skirt collar
    body.add(chamferBox('tan', 0.052, 0.016, 0.082, 0, -0.048, -0.046, 0.0025));
    body.add(box('voidBlack', 0.036, 0.008, 0.068, 0, -0.056, -0.046));
    // Ambidextrous magazine release buttons + left/right bolt catch paddles
    body.add(magRelease(0.025, -0.028, -0.016, 'darkSteel'));
    body.add(magRelease(-0.025, -0.028, -0.016, 'darkSteel'));
    body.add(box('darkSteel', 0.006, 0.024, 0.012, -0.026, -0.018, 0.004)); // left bolt catch paddle
    body.add(box('darkSteel', 0.006, 0.018, 0.012, 0.026, -0.018, 0.004));  // right bolt catch tab
    // Ambidextrous fire selector switches (Safe/Semi/Auto) + red indicator pips
    for (const s of [-1, 1]) {
      body.add(cyl('screwMat', 0.006, 0.006, 0.005, 8, s * 0.025, -0.022, 0.084, 0, 0, Math.PI / 2));
      body.add(box('darkSteel', 0.005, 0.006, 0.020, s * 0.027, -0.022, 0.092, 0.22, 0, 0));
      body.add(box('redAccent', 0.002, 0.0035, 0.0035, s * 0.0245, -0.014, 0.082));
      body.add(box('arctic', 0.002, 0.0035, 0.0035, s * 0.0245, -0.014, 0.091));
    }
    body.add(receiverPins(-0.088, 0.105, -0.018, 0.0255, 'screwMat'));
    body.add(triggerGuard(0.062, -0.047, 'mattePoly', 0.013));

    // --- P90-style open-frame holographic/reflex optic (renderOrder 20/21 isolation preserved) ---
    const opticGrp = new T.Group();
    opticGrp.name = 'scarh_p90_optic';
    opticGrp.add(chamferBox('darkSteel', 0.038, 0.011, 0.074, 0, 0.068, -0.025, 0.0018)); // rail clamp base
    opticGrp.add(box('gunmetal', 0.006, 0.008, 0.026, -0.021, 0.068, -0.025)); // QD throw lever base
    opticGrp.add(box('darkSteel', 0.005, 0.007, 0.024, -0.024, 0.068, -0.036, 0, 0.22, 0)); // QD latch arm
    opticGrp.add(chamferBox('darkSteel', 0.007, 0.048, 0.068, -0.017, 0.092, -0.025, 0.0018)); // left arch post
    opticGrp.add(chamferBox('darkSteel', 0.007, 0.048, 0.068, 0.017, 0.092, -0.025, 0.0018));  // right arch post
    opticGrp.add(chamferBox('darkSteel', 0.042, 0.009, 0.068, 0, 0.115, -0.025, 0.0018));     // top protective bridge
    opticGrp.add(cyl('screwMat', 0.0046, 0.0046, 0.009, 10, 0.024, 0.092, -0.025, 0, 0, Math.PI / 2)); // windage turret
    opticGrp.add(cyl('brass', 0.0038, 0.0038, 0.004, 10, 0.0285, 0.092, -0.025, 0, 0, Math.PI / 2));   // windage zero cap
    opticGrp.add(cyl('screwMat', 0.0048, 0.0048, 0.008, 10, 0, 0.123, -0.025)); // elevation turret
    opticGrp.add(cyl('brass', 0.0038, 0.0038, 0.003, 10, 0, 0.1275, -0.025));   // elevation zero cap
    for (const az of [-0.050, 0.0]) {
      opticGrp.add(fastener('hex', 'screwMat', 0.021, 0.070, az, 0, 0, -Math.PI / 2, 0.0024, 0.0019));
      opticGrp.add(fastener('hex', 'screwMat', -0.021, 0.070, az, 0, 0, Math.PI / 2, 0.0024, 0.0019));
    }
    opticGrp.add(fastener('torx', 'screwMat', -0.017, 0.115, 0.0095, Math.PI / 2, 0, 0, 0.0021, 0.0016));
    opticGrp.add(fastener('torx', 'screwMat', 0.017, 0.115, 0.0095, Math.PI / 2, 0, 0, 0.0021, 0.0016));
    // Isolated opticLens (renderOrder=20, depthWrite=false) with explicit _ownedGeo/_ownedMat for leak-free disposal
    const scarLens = box('opticLens', 0.026, 0.030, 0.0022, 0, 0.092, -0.027);
    scarLens.geometry = scarLens.geometry.clone();
    scarLens.material = scarLens.material.clone();
    scarLens.material.transparent = true;
    scarLens.material.opacity = 0.16;
    scarLens.material.depthWrite = false;
    scarLens.material.side = T.DoubleSide;
    scarLens.material.needsUpdate = true;
    scarLens.renderOrder = 20;
    scarLens.userData = {
      ...scarLens.userData,
      matName: 'opticLens',
      isOpticLens: true,
      _ownedGeo: true,
      _ownedMat: true,
      _ownedTex: null,
    };
    opticGrp.add(scarLens);
    // Isolated reticleDot (renderOrder=21, depthTest=false) with explicit _ownedGeo/_ownedMat/_ownedTex ownership
    const scarReticle = reticleDot(0, 0.092, -0.020, 0.014, 'ringdot', '#ff2d1f');
    scarReticle.geometry = scarReticle.geometry.clone();
    scarReticle.material = scarReticle.material.clone();
    scarReticle.material.depthTest = false;
    scarReticle.material.depthWrite = false;
    scarReticle.material.transparent = true;
    scarReticle.material.needsUpdate = true;
    scarReticle.renderOrder = 21;
    scarReticle.userData = {
      ...scarReticle.userData,
      matName: 'opticReticle',
      isReticle: true,
      _ownedGeo: true,
      _ownedMat: true,
      _ownedTex: null,
    };
    opticGrp.add(scarReticle);
    body.add(opticGrp);

    // --- Fasteners: rail hex screws, barrel-clamp Torx bolts, hinge bolt ---
    for (const rz of [-0.26, -0.14, 0.08]) {
      body.add(fastener('hex', 'screwMat', 0, 0.0645, rz, 0, 0, 0, 0.0024, 0.0018));
    }
    for (const bz of [-0.25, -0.20, -0.15]) {
      body.add(fastener('torx', 'screwMat', 0.0275, 0.02, bz, 0, 0, -Math.PI / 2, 0.003, 0.0022));
      body.add(fastener('torx', 'screwMat', -0.0275, 0.02, bz, 0, 0, Math.PI / 2, 0.003, 0.0022));
    }
    body.add(fastener('rivet', 'screwMat', -0.0255, -0.028, -0.020, 0, 0, Math.PI / 2, 0.0022, 0.0018));
    body.add(fastener('slot', 'screwMat', -0.026, 0.008, 0.135, 0, 0, Math.PI / 2, 0.0038, 0.0024));

    // --- Heavy fluted 7.62 barrel, adjustable gas block, regulator & dual-baffle muzzle brake ---
    body.add(tube('gunmetal', 0.0124, -0.312, -0.548, 0.022, 0, 12));
    // Subtle fluted ribs around heavy barrel
    for (let f = 0; f < 4; f++) {
      const ang = (f / 4) * Math.PI * 2 + Math.PI * 0.25;
      body.add(box('darkSteel', 0.004, 0.004, 0.16, Math.cos(ang) * 0.0112, 0.022 + Math.sin(ang) * 0.0112, -0.452, 0, 0, ang));
    }
    body.add(tube('copper', 0.0132, -0.332, -0.405, 0.022, 0, 12)); // thermal heat-tinted collar band
    // Adjustable gas block + 2-position regulator knob + gas-block cross pins
    body.add(chamferBox('darkSteel', 0.026, 0.044, 0.046, 0, 0.030, -0.345, 0.002));
    body.add(cyl('screwMat', 0.007, 0.006, 0.018, 8, 0, 0.046, -0.376, Math.PI / 2, 0, 0));
    body.add(box('chrome', 0.012, 0.003, 0.006, 0, 0.046, -0.386));
    body.add(fastener('hex', 'screwMat', 0.014, 0.024, -0.345, 0, 0, -Math.PI / 2, 0.0022, 0.0018));
    body.add(fastener('hex', 'screwMat', -0.014, 0.024, -0.345, 0, 0, Math.PI / 2, 0.0022, 0.0018));
    // Slotted dual-baffle muzzle brake (with crush washer & recessed dark bore)
    body.add(cyl('steel', 0.0145, 0.0145, 0.008, 12, 0, 0.022, -0.546));
    body.add(chamferBox('darkSteel', 0.028, 0.030, 0.052, 0, 0.022, -0.576, 0.0025));
    for (const bz of [-0.566, -0.586]) {
      body.add(box('voidBlack', 0.031, 0.014, 0.010, 0, 0.022, bz));
    }
    body.add(cyl('voidBlack', 0.0078, 0.0078, 0.012, 10, 0, 0.022, -0.602));

    // --- Flip-up front sight (on gas block) + folded backup rear aperture sight ---
    body.add(box('darkSteel', 0.024, 0.008, 0.022, 0, 0.055, -0.345));
    body.add(box('darkSteel', 0.0035, 0.020, 0.010, -0.009, 0.066, -0.345));
    body.add(box('darkSteel', 0.0035, 0.020, 0.010, 0.009, 0.066, -0.345));
    body.add(box('darkSteel', 0.003, 0.018, 0.008, 0, 0.065, -0.345));
    body.add(box('redAccent', 0.003, 0.004, 0.004, 0, 0.074, -0.340));
    // Rear folded low-profile iron sight behind optic
    body.add(box('darkSteel', 0.034, 0.010, 0.028, 0, 0.068, 0.108));
    body.add(cyl('steel', 0.004, 0.004, 0.038, 8, 0, 0.069, 0.108, 0, 0, Math.PI / 2));

    // --- Iconic Ugg-boot side-folding stock with hinge knuckle, cheek riser & rubber buttpad ---
    // Folding hinge knuckle on left rear receiver edge
    body.add(chamferBox('darkSteel', 0.022, 0.062, 0.024, -0.022, 0.008, 0.138, 0.002));
    body.add(cyl('screwMat', 0.006, 0.006, 0.070, 8, -0.026, 0.008, 0.138, 0, 0, 0));
    body.add(box('darkSteel', 0.010, 0.018, 0.014, 0.024, 0.006, 0.136)); // folding release button
    // Telescoping stock strut + adjustable cheek rest + boot toe + ribbed rubber pad
    body.add(chamferBox('fde', 0.044, 0.088, 0.165, 0, -0.008, 0.218, 0.0035));
    body.add(chamferBox('tan', 0.046, 0.032, 0.125, 0, 0.046, 0.208, 0.003)); // cheek riser
    body.add(fastener('hex', 'screwMat', 0.024, 0.046, 0.185, 0, 0, -Math.PI / 2, 0.0024, 0.0018));
    body.add(fastener('hex', 'screwMat', 0.024, 0.046, 0.232, 0, 0, -Math.PI / 2, 0.0024, 0.0018));
    body.add(chamferBox('fde', 0.048, 0.124, 0.072, 0, -0.022, 0.326, 0.004)); // Ugg-boot toe
    body.add(box('voidBlack', 0.050, 0.018, 0.024, 0, -0.058, 0.326)); // hollow sling cutout slot
    body.add(chamferBox('rubber', 0.046, 0.128, 0.022, 0, -0.022, 0.366, 0.003)); // rubberized buttpad
    for (let r = 0; r < 5; r++) {
      body.add(box('mattePoly', 0.044, 0.006, 0.006, 0, -0.072 + r * 0.024, 0.376));
    }
    body.add(fastener('slot', 'screwMat', -0.012, 0.020, 0.377, Math.PI / 2, 0, 0, 0.0028, 0.002));
    body.add(fastener('slot', 'screwMat', 0.012, -0.062, 0.377, Math.PI / 2, 0, 0, 0.0028, 0.002));

    // --- Dual QD sling swivel loops ---
    body.add(slingLoop(-0.029, 0.006, 0.148, 'darkSteel'));
    body.add(slingLoop(-0.030, 0.010, -0.255, 'darkSteel'));

    // --- Ergonomic textured pistol grip with finger nub & cap ---
    body.add(arGrip('mattePoly', 0.118, -0.038));
    body.add(box('polymer', 0.031, 0.016, 0.012, 0, -0.095, 0.112, 0.25, 0, 0)); // finger groove nub
    body.add(chamferBox('darkSteel', 0.032, 0.010, 0.048, 0, -0.172, 0.150, 0.002)); // grip floor cap

    // --- Angled 7.62×51mm 20-round magazine with witness ribs, floorplate & visible brass round ---
    const mag = new T.Group();
    mag.name = 'scarh_mag_762';
    mag.position.set(0, -0.045, -0.048);
    // Feed-lip collar seated inside magwell
    mag.add(box('darkSteel', 0.031, 0.024, 0.062, 0, -0.004, 0));
    // Visible top brass 7.62×51mm cartridge peeking between feed lips
    mag.add(cyl('brass', 0.0056, 0.0058, 0.048, 8, -0.005, 0.010, -0.004, Math.PI / 2, 0, 0));
    mag.add(cone('copper', 0.0054, 0.016, 8, -0.005, 0.010, -0.034, -Math.PI / 2));
    // Slightly-angled extruded 7.62 steel magazine body
    mag.add(ext('tan', 0.030, [
      -0.032, -0.004,
      0.032, -0.004,
      0.028, -0.092,
      0.020, -0.156,
      -0.044, -0.154,
      -0.036, -0.088,
    ]));
    // Twin stamped reinforcement / witness ribs along left & right flanks
    for (const s of [-1, 1]) {
      mag.add(box('fde', 0.003, 0.128, 0.009, s * 0.016, -0.082, -0.014, -0.05, 0, 0));
      mag.add(box('fde', 0.003, 0.128, 0.009, s * 0.016, -0.082, 0.010, -0.05, 0, 0));
    }
    // Reinforced steel floorplate & baseplate locking pin
    mag.add(chamferBox('darkSteel', 0.035, 0.012, 0.072, 0, -0.159, -0.012, 0.002));
    mag.add(fastener('rivet', 'screwMat', 0.0185, -0.153, -0.012, 0, 0, -Math.PI / 2, 0.0021, 0.0017));

    // --- Left/ambidextrous reciprocating charging handle ---
    const bolt = new T.Group();
    bolt.name = 'scarh_charging_handle';
    bolt.position.set(-0.040, 0.027, -0.105);
    bolt.add(box('darkSteel', 0.032, 0.011, 0.020, 0.008, 0, 0));
    bolt.add(cyl('screwMat', 0.0085, 0.0085, 0.030, 10, -0.007, 0, 0, 0, 0, Math.PI / 2));
    bolt.add(cyl('darkSteel', 0.0092, 0.0092, 0.006, 10, -0.022, 0, 0, 0, 0, Math.PI / 2)); // knurled knob tip
    root.add(mag, bolt);

    return finishRig(root, body, rig, {
      muzzle: [0, 0.022, -0.602],
      eject: [0.032, 0.025, 0.022],
      mag: [0, -0.045, -0.048],
      bolt: [-0.044, 0.027, -0.105],
      optic: [0, 0.092, -0.025],
      grip: [0, -0.09, 0.12],
      foregrip: [0, -0.022, -0.225],
      magMesh: mag,
      boltMesh: bolt,
      opticLens: scarLens,
      reticleDot: scarReticle,
    });
  },

  ak47() {
    const { root, body, rig } = makeRig('ak47', 'ar_ak47_stamped_akm_frontlug_v2');
    // --- Stamped 1mm steel receiver (authentic AKM silhouette & dimples) ---
    body.add(chamferBox('steel', 0.044, 0.056, 0.252, 0, -0.004, 0.018, 0.0028));
    // Lower receiver mag-well stamping dimples & reinforcement plates
    for (const side of [-1, 1]) {
      body.add(box('voidBlack', 0.0025, 0.014, 0.036, side * 0.0222, -0.012, -0.038));
      body.add(box('darkSteel', 0.003, 0.018, 0.042, side * 0.0218, -0.012, -0.038));
      // Front/rear trunnion rails & axis reinforcement
      body.add(box('darkSteel', 0.0022, 0.005, 0.226, side * 0.0224, 0.023, 0.018)); // dust-cover seam recess
    }
    // Authentic left-side Warsaw Pact dovetail optic rail plate
    body.add(chamferBox('darkSteel', 0.006, 0.024, 0.098, -0.0245, 0.004, 0.042, 0.0012));
    body.add(box('voidBlack', 0.002, 0.006, 0.094, -0.0268, 0.004, 0.042));
    for (const rz of [0.008, 0.042, 0.076]) {
      body.add(fastener('rivet', 'screwMat', -0.0282, 0.004, rz, 0, 0, Math.PI / 2, 0.0024, 0.002));
    }
    // Right-side iconic AK stamped fire selector lever + detent notches
    body.add(box('darkSteel', 0.0045, 0.014, 0.094, 0.0242, 0.002, 0.036, 0.08, 0, 0));
    body.add(box('steel', 0.0065, 0.007, 0.016, 0.0265, -0.003, -0.006, 0.08, 0, 0)); // selector finger tab
    body.add(fastener('rivet', 'screwMat', 0.0258, 0.004, 0.080, 0, 0, -Math.PI / 2, 0.0034, 0.0024)); // pivot boss
    body.add(box('voidBlack', 0.002, 0.003, 0.008, 0.0225, 0.012, -0.002)); // auto detent notch
    body.add(box('voidBlack', 0.002, 0.003, 0.008, 0.0225, -0.001, -0.004)); // semi detent notch

    // Authentic trunnion rivet clusters & receiver cross-pins (screwMat)
    for (const side of [-1, 1]) {
      for (const [ry, rz] of [
        [0.012, -0.088], [-0.010, -0.088], [0.008, -0.072], // front trunnion
        [0.014, 0.118], [-0.010, 0.126],                    // rear trunnion
        [-0.018, 0.014], [-0.018, 0.044],                   // FCG trigger/hammer axis pins
      ]) {
        body.add(fastener('rivet', 'screwMat', side * 0.023, ry, rz, 0, 0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0.0024, 0.002));
      }
    }
    body.add(receiverPins(-0.082, 0.116, -0.016, 0.023, 'screwMat'));
    // Dark recessed ejection port cutout on right upper receiver + top edge lip
    body.add(ejectionPort(0.0228, 0.023, 0.010, 0.096, 0.019, 1, 'voidBlack'));
    // AK-pattern paddle magazine release & stamped trigger guard
    body.add(triggerGuard(0.068, -0.032, 'darkSteel', 0.013));
    body.add(magRelease(0.0, -0.036, 0.016, 'darkSteel'));
    body.add(box('darkSteel', 0.014, 0.026, 0.010, 0, -0.044, 0.018, 0.22, 0, 0)); // center paddle lever
    body.add(fastener('rivet', 'screwMat', 0.012, -0.036, 0.018, 0, 0, -Math.PI / 2, 0.0018, 0.002));

    // --- Ribbed stamped dust cover with crisp seam & rear latch button ---
    body.add(chamferBox('darkSteel', 0.043, 0.024, 0.238, 0, 0.034, 0.018, 0.0038));
    body.add(box('voidBlack', 0.0446, 0.0032, 0.236, 0, 0.0235, 0.018)); // horizontal dust-cover seam
    for (let i = 0; i < 5; i++) {
      body.add(chamferBox('parker', 0.044, 0.0048, 0.009, 0, 0.0472, -0.068 + i * 0.042, 0.0012));
    }
    body.add(box('steel', 0.012, 0.012, 0.014, 0, 0.032, 0.141)); // rear dust-cover guide button
    body.add(fastener('slot', 'screwMat', 0, 0.032, 0.149, Math.PI / 2, 0, 0, 0.0028, 0.002));

    // --- Rear tangent sight block + notched leaf + front hooded sight ---
    body.add(chamferBox('darkSteel', 0.036, 0.028, 0.068, 0, 0.038, -0.102, 0.002));
    body.add(box('steel', 0.020, 0.006, 0.052, 0, 0.053, -0.092, -0.04, 0, 0)); // tangent leaf ramp
    body.add(box('darkSteel', 0.024, 0.008, 0.009, 0, 0.055, -0.096)); // elevation slider
    body.add(ironSights(-0.492, -0.072, 0.056));

    // --- Wooden laminated palm-swell lower handguard & upper gas-tube cover ---
    const lowerHg = ext('wood', 0.050, [
      -0.288, -0.020, -0.118, -0.026, -0.114, 0.014, -0.288, 0.014,
    ]);
    body.add(lowerHg);
    // Palm-swell grip ribs on both sides of lower handguard
    for (const side of [-1, 1]) {
      body.add(chamferBox('wood', 0.007, 0.020, 0.132, side * 0.0265, -0.006, -0.204, 0.0024));
      for (let v = 0; v < 2; v++) {
        body.add(box('voidBlack', 0.003, 0.006, 0.036, side * 0.0298, 0.009, -0.168 - v * 0.058)); // cooling vents
      }
    }
    // Upper gas-tube wood shroud + stamped steel retainer caps & ferrules
    body.add(cyl('wood', 0.0205, 0.0205, 0.146, 12, 0, 0.035, -0.202));
    body.add(cyl('darkSteel', 0.0218, 0.0218, 0.014, 12, 0, 0.035, -0.126)); // rear gas-tube collar
    body.add(cyl('darkSteel', 0.0222, 0.0222, 0.014, 12, 0, 0.035, -0.278)); // front gas-tube collar
    body.add(chamferBox('darkSteel', 0.054, 0.044, 0.015, 0, -0.005, -0.292, 0.002)); // front lower retainer cap
    body.add(slingLoop(-0.0285, -0.005, -0.292, 'darkSteel'));
    body.add(fastener('rivet', 'screwMat', 0.028, -0.005, -0.292, 0, 0, -Math.PI / 2, 0.002, 0.0018));
    body.add(fastener('rivet', 'screwMat', -0.024, 0.035, -0.126, 0, 0, Math.PI / 2, 0.002, 0.0018));

    // --- Stepped chrome-lined barrel, cleaning rod, gas tube & 45° gas block ---
    body.add(tube('steel', 0.0124, -0.105, -0.352, 0.012, 0, 12)); // heavy rear barrel journal
    body.add(tube('steel', 0.0108, -0.348, -0.548, 0.012, 0, 12)); // forward barrel section
    body.add(tube('darkSteel', 0.0036, -0.285, -0.506, -0.005, 0, 8)); // under-barrel cleaning rod
    body.add(tube('darkSteel', 0.0108, -0.278, -0.362, 0.036, 0, 10)); // exposed steel gas tube
    // Iconic 45° AKM gas block + twin barrel pins + bayonet lug
    body.add(ext('darkSteel', 0.022, [
      -0.370, 0.006, -0.340, 0.006, -0.326, 0.048, -0.354, 0.048,
    ]));
    body.add(box('darkSteel', 0.014, 0.010, 0.022, 0, -0.002, -0.360)); // bayonet lug
    body.add(fastener('rivet', 'screwMat', 0.012, 0.012, -0.355, 0, 0, -Math.PI / 2, 0.002, 0.0018));
    body.add(fastener('rivet', 'screwMat', -0.012, 0.012, -0.355, 0, 0, Math.PI / 2, 0.002, 0.0018));

    // --- Hooded front sight tower + elevation post + slanted AKM muzzle brake ---
    body.add(box('darkSteel', 0.020, 0.056, 0.024, 0, 0.032, -0.492));
    body.add(cyl('darkSteel', 0.014, 0.014, 0.024, 10, 0, 0.012, -0.492)); // FSB barrel collar
    body.add(cyl('steel', 0.006, 0.006, 0.026, 8, 0, 0.036, -0.492, 0, 0, Math.PI / 2)); // windage drum
    body.add(box('darkSteel', 0.004, 0.020, 0.004, 0, 0.056, -0.492)); // front sight pin
    body.add(torus('darkSteel', 0.013, 0.0026, Math.PI * 1.15, 0, 0.056, -0.492, 0, 0, -Math.PI * 0.08)); // protective hood
    // Slanted AKM directional compensator / muzzle brake with bore & detent pin
    body.add(cyl('darkSteel', 0.0138, 0.0138, 0.036, 12, 0, 0.012, -0.562));
    body.add(ext('steel', 0.025, [-0.578, 0.001, -0.596, 0.004, -0.584, 0.026, -0.576, 0.026])); // angled slant cut
    body.add(cyl('voidBlack', 0.0068, 0.0068, 0.008, 10, 0, 0.012, -0.584)); // dark bore crown
    body.add(fastener('rivet', 'screwMat', 0, 0.026, -0.542, 0, 0, 0, 0.0018, 0.0022)); // muzzle detent pin

    // --- Classic sloped laminated wooden buttstock + tang + steel buttplate ---
    body.add(ext('wood', 0.038, [
      0.136, 0.026, 0.362, -0.022, 0.362, -0.118, 0.136, -0.030,
    ]));
    // Stock wrist steel tang & dual mounting screws
    body.add(box('darkSteel', 0.020, 0.006, 0.058, 0, 0.024, 0.160, -0.21, 0, 0));
    body.add(fastener('slot', 'screwMat', 0, 0.028, 0.152, -0.21, 0, 0, 0.0024, 0.002));
    body.add(fastener('slot', 'screwMat', 0, 0.020, 0.180, -0.21, 0, 0, 0.0024, 0.002));
    // Ribbed steel buttplate with trapdoor cleaning-kit oval + twin screws
    body.add(chamferBox('darkSteel', 0.041, 0.100, 0.014, 0, -0.070, 0.365, 0.002));
    body.add(cyl('voidBlack', 0.007, 0.007, 0.003, 10, 0, -0.070, 0.371));
    body.add(fastener('slot', 'screwMat', 0, -0.034, 0.373, Math.PI / 2, 0, 0, 0.0026, 0.002));
    body.add(fastener('slot', 'screwMat', 0, -0.106, 0.373, Math.PI / 2, 0, 0, 0.0026, 0.002));
    body.add(slingLoop(-0.021, -0.088, 0.315, 'darkSteel'));

    // --- Contoured wooden/bakelite AK pistol grip + steel collar + bottom bolt ---
    body.add(box('darkSteel', 0.034, 0.008, 0.044, 0, -0.030, 0.106)); // grip ferrule plate
    body.add(arGrip('bakelite', 0.105, -0.032));
    body.add(fastener('slot', 'screwMat', 0, -0.165, 0.140, Math.PI, 0, 0, 0.0028, 0.002));

    // --- Curved 7.62x39mm banana magazine pivoted at authentic front lug ---
    const mag = new T.Group();
    mag.name = 'ak47_banana_mag';
    mag.position.set(0, -0.034, -0.068);
    // Curved stamped steel shell relative to front-lug hinge (0,0,0)
    const magPts = [
      0.0, 0.0,
      0.060, 0.0,
      0.056, -0.056,
      0.036, -0.118,
      0.004, -0.172,
      -0.026, -0.205,
      -0.080, -0.184,
      -0.052, -0.150,
      -0.022, -0.098,
      -0.004, -0.045,
    ];
    mag.add(ext('parker', 0.028, magPts));
    // Authentic stamped horizontal stiffening ribs following the magazine arc
    for (const [ry, rz, rx] of [
      [-0.046, 0.026, -0.20],
      [-0.092, 0.012, -0.34],
      [-0.138, -0.012, -0.48],
    ]) {
      mag.add(box('darkSteel', 0.031, 0.007, 0.052, 0, ry, rz, rx, 0, 0));
    }
    // Front/rear locking lugs + stamped steel floorplate + baseplate pin
    mag.add(box('darkSteel', 0.018, 0.010, 0.012, 0, -0.002, -0.003));
    mag.add(box('darkSteel', 0.020, 0.012, 0.010, 0, -0.006, 0.062));
    mag.add(chamferBox('darkSteel', 0.032, 0.010, 0.062, 0, -0.197, -0.054, 0.0015, -0.42, 0, 0));
    mag.add(fastener('rivet', 'screwMat', 0, -0.203, -0.055, Math.PI, 0, 0, 0.0022, 0.0018));

    // --- Reciprocating chrome bolt carrier & upward-swept charging handle ---
    const bolt = new T.Group();
    bolt.name = 'ak47_bolt_carrier';
    bolt.position.set(0.022, 0.023, 0.008);
    bolt.add(chamferBox('chrome', 0.011, 0.019, 0.096, 0, 0, 0, 0.0016));
    bolt.add(box('steel', 0.008, 0.009, 0.034, 0.006, -0.002, -0.018)); // carrier cam shoulder
    bolt.add(cyl('chrome', 0.0055, 0.0072, 0.032, 10, 0.017, 0.002, -0.022, 0, 0, Math.PI / 2 - 0.14)); // handle stem
    bolt.add(cyl('titanium', 0.0078, 0.0068, 0.010, 10, 0.032, 0.004, -0.022, 0, 0, Math.PI / 2 - 0.14)); // handle knob

    root.add(mag, bolt);
    const out = finishRig(root, body, rig, {
      muzzle: [0, 0.012, -0.594],
      eject: [0.028, 0.024, 0.010],
      mag: [0, -0.034, -0.068],
      bolt: [0.042, 0.025, -0.014],
      optic: [0, 0.058, -0.030],
      grip: [0, -0.088, 0.112],
      foregrip: [0, -0.014, -0.205],
      magMesh: mag,
      boltMesh: bolt,
    });
    // Explicit rest/ADS/hand-anchor calibration metadata for fp & reload controller parity
    out.userData.adsOffset = Object.freeze({ x: 0, y: -0.056, z: -0.26, adsFov: 52, eyeReliefZ: 0.02 });
    out.userData.handAnchors = Object.freeze({
      rightGrip: Object.freeze([0, -0.088, 0.112]),
      leftHandguard: Object.freeze([0, -0.014, -0.205]),
      magWellPivot: Object.freeze([0, -0.034, -0.068]),
      chargingHandle: Object.freeze([0.054, 0.027, -0.014]),
    });
    return out;
  },

  ak74u_ar() {
    const { root, body, rig } = makeRig('ak74u_ar', 'ar_ak74u_krinkov_booster_trianglefold');
    body.add(box('steel', 0.043, 0.055, 0.22, 0, -0.002, 0.02));
    body.add(box('darkSteel', 0.04, 0.024, 0.21, 0, 0.032, 0.02));
    // Short Krinkov birch handguard
    body.add(box('birch', 0.047, 0.038, 0.115, 0, -0.004, -0.155));
    body.add(cyl('birch', 0.019, 0.019, 0.105, 10, 0, 0.034, -0.155));
    // Chopped barrel + iconic conical flared Krinkov flash booster
    body.add(tube('steel', 0.011, -0.1, -0.275, 0.012));
    body.add(cyl('darkSteel', 0.02, 0.015, 0.068, 12, 0, 0.012, -0.308));
    // Triangle wire side-folding stock
    body.add(box('darkSteel', 0.012, 0.012, 0.215, -0.008, 0.022, 0.235, -0.06, 0, 0));
    body.add(box('darkSteel', 0.012, 0.012, 0.22, -0.008, -0.034, 0.235, 0.19, 0, 0));
    body.add(box('darkSteel', 0.024, 0.098, 0.016, -0.008, -0.01, 0.34));
    body.add(arGrip('bakelite', 0.104, -0.028));
    body.add(ironSights(-0.235, -0.04, 0.056));
    const mag = curvedMag('bakelite', 0.027, 0.185, 0.058, -0.038, -0.036);
    const bolt = box('chrome', 0.026, 0.012, 0.065, 0.03, 0.024, 0.012);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.012, -0.345], eject: [0.028, 0.024, 0.015], mag: [0, -0.038, -0.038], bolt: [0.034, 0.024, 0.012], optic: [0, 0.052, 0.01], grip: [0, -0.086, 0.11], magMesh: mag, boltMesh: bolt });
  },

  famas() {
    const { root, body, rig } = makeRig('famas', 'ar_famas_bullpup_carryhandle_bipod');
    // Sleek polymer bullpup body
    body.add(box('mattePoly', 0.048, 0.095, 0.48, 0, -0.005, 0.04));
    // Iconic tall carrying handle bridge arch
    body.add(box('polymer', 0.034, 0.022, 0.29, 0, 0.095, -0.01));
    body.add(box('polymer', 0.032, 0.056, 0.026, 0, 0.064, -0.145));
    body.add(box('polymer', 0.032, 0.056, 0.026, 0, 0.064, 0.125));
    // Thin French barrel + folded side bipod legs
    body.add(tube('steel', 0.009, -0.19, -0.44, 0.022));
    body.add(tube('darkSteel', 0.013, -0.40, -0.455, 0.022));
    body.add(cyl('darkSteel', 0.006, 0.006, 0.24, 6, -0.03, 0.02, -0.16));
    body.add(cyl('darkSteel', 0.006, 0.006, 0.24, 6, 0.03, 0.02, -0.16));
    body.add(arGrip('polymer', -0.01, -0.045));
    body.add(box('rubber', 0.048, 0.102, 0.02, 0, -0.005, 0.288));
    body.add(ironSights(-0.14, 0.115, 0.11));
    // Rear bullpup straight 25-round mag
    const mag = box('steel', 0.024, 0.155, 0.054, 0, -0.118, 0.175);
    // Top-mounted charging handle inside carry handle
    const bolt = box('gunmetal', 0.014, 0.022, 0.038, 0, 0.068, -0.03);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.46], eject: [0.028, 0.018, 0.15], mag: [0, -0.05, 0.175], bolt: [0, 0.068, -0.03], optic: [0, 0.112, -0.01], grip: [0, -0.092, -0.005], magMesh: mag, boltMesh: bolt });
  },

  aug_a3() {
    const { root, body, rig } = makeRig('aug_a3', 'ar_aug_od_bullpup_swarovski_optic');
    // Rounded OD green Steyr bullpup shell
    body.add(box('od', 0.052, 0.088, 0.44, 0, -0.008, 0.06));
    body.add(box('darkSteel', 0.04, 0.04, 0.21, 0, 0.038, -0.02));
    body.add(rail(-0.115, 0.075, 0.058, 0.026, 0.034));
    body.add(ejectionPort(0.027, 0.016, 0.145, 0.06, 0.018, 1, 'darkSteel'));
    body.add(magRelease(0.026, -0.03, 0.205, 'darkSteel'));
    body.add(receiverPins(-0.085, 0.165, -0.02, 0.027, 'chrome'));
    body.add(triggerGuard(-0.055, -0.048, 'od', 0.014));
    // Open-frame hollow tubular Swarovski optic (clear ADS channel + AR lenses + ringdot reticle!)
    body.add(integratedOptic(0.16, 0.019, -0.02, 0.088, 'od', 'ringdot'));
    // Fasteners: optic riser hex bolts, quick-change barrel latch bolt, foregrip pivot screw, buttpad slot screws
    for (const dz of [-0.065, 0.022]) {
      body.add(fastener('hex', 'chrome', 0.014, 0.052, dz, 0, 0, -Math.PI / 2, 0.0028, 0.002));
    }
    body.add(fastener('torx', 'steel', 0.021, 0.034, -0.105, 0, 0, -Math.PI / 2, 0.003, 0.0022));
    body.add(fastener('hex', 'chrome', -0.014, -0.026, -0.18, 0, 0, Math.PI / 2, 0.0026, 0.002));
    body.add(fastener('slot', 'darkSteel', -0.014, 0.018, 0.296, Math.PI / 2, 0, 0, 0.0028, 0.002));
    body.add(fastener('slot', 'darkSteel', 0.014, -0.034, 0.296, Math.PI / 2, 0, 0, 0.0028, 0.002));
    body.add(tube('steel', 0.01, -0.15, -0.46, 0.02));
    body.add(tube('darkSteel', 0.014, -0.43, -0.47, 0.02));
    // Iconic vertical forward grip
    body.add(cyl('mattePoly', 0.012, 0.013, 0.105, 10, 0, -0.075, -0.18, 0.08, 0, 0));
    body.add(arGrip('od', -0.015, -0.04));
    body.add(box('rubber', 0.05, 0.096, 0.022, 0, -0.008, 0.285));
    // Translucent rear waffle magazine with floorplate
    const mag = new T.Group();
    mag.add(curvedMag('transMag', 0.026, 0.175, 0.022, 0.175, -0.045));
    mag.add(box('darkSteel', 0.03, 0.01, 0.06, 0, -0.222, 0.151));
    const bolt = cyl('chrome', 0.009, 0.009, 0.032, 8, -0.032, 0.032, -0.06, 0, 0, Math.PI / 2);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.02, -0.475], eject: [0.03, 0.015, 0.14], mag: [0, -0.045, 0.175], bolt: [-0.034, 0.032, -0.06], optic: [0, 0.088, -0.02], grip: [0, -0.09, -0.01], magMesh: mag, boltMesh: bolt });
  },

  m16a4() {
    const { root, body, rig } = makeRig('m16a4', 'ar_m16a4_20in_ribbed_fixedstock');
    body.add(box('darkSteel', 0.044, 0.056, 0.24, 0, 0.018, 0.02));
    body.add(box('steel', 0.042, 0.04, 0.21, 0, -0.022, 0.03));
    // Detachable tall carry handle
    body.add(box('darkSteel', 0.03, 0.018, 0.155, 0, 0.088, 0.02));
    body.add(box('darkSteel', 0.028, 0.038, 0.022, 0, 0.062, -0.048));
    body.add(box('darkSteel', 0.028, 0.038, 0.022, 0, 0.062, 0.088));
    // Long ribbed A2 rifle handguard + full 20-inch barrel
    body.add(cyl('mattePoly', 0.028, 0.028, 0.27, 12, 0, 0.018, -0.235));
    for (let i = 0; i < 8; i++) body.add(torus('polymer', 0.029, 0.003, Math.PI * 2, 0, 0.018, -0.12 - i * 0.032, 0, 0, 0));
    body.add(tube('steel', 0.01, -0.37, -0.66, 0.018));
    body.add(ext('darkSteel', 0.016, [-0.51, 0.01, -0.485, 0.01, -0.498, 0.088]));
    body.add(tube('darkSteel', 0.014, -0.65, -0.695, 0.018));
    // Fixed full-length A2 rifle stock
    body.add(ext('mattePoly', 0.042, [0.135, 0.042, 0.39, 0.03, 0.39, -0.095, 0.135, -0.018]));
    body.add(box('rubber', 0.044, 0.125, 0.016, 0, -0.032, 0.396));
    body.add(arGrip('mattePoly', 0.115, -0.036));
    body.add(ironSights(-0.498, 0.085, 0.088));
    const mag = curvedMag('parker', 0.025, 0.175, 0.036, -0.042, -0.038);
    const bolt = box('chrome', 0.012, 0.015, 0.055, 0.024, 0.02, 0.03);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.018, -0.7], eject: [0.028, 0.022, 0.02], mag: [0, -0.042, -0.042], bolt: [0.026, 0.02, 0.03], optic: [0, 0.096, 0.02], grip: [0, -0.09, 0.118], magMesh: mag, boltMesh: bolt });
  },

  g36c() {
    const { root, body, rig } = makeRig('g36c', 'ar_g36c_carryrail_skeletonfold_coupledmag');
    body.add(box('polymer', 0.048, 0.072, 0.36, 0, 0.012, -0.04));
    // Low slotted G36C carry-rail arch
    body.add(box('mattePoly', 0.03, 0.014, 0.27, 0, 0.078, -0.02));
    body.add(box('mattePoly', 0.028, 0.028, 0.032, 0, 0.058, -0.14));
    body.add(box('mattePoly', 0.028, 0.028, 0.032, 0, 0.058, 0.095));
    body.add(rail(-0.15, 0.11, 0.088, 0.026, 0.028));
    // Compact vented forend + short barrel
    for (let i = 0; i < 3; i++) body.add(box('voidBlack', 0.052, 0.018, 0.034, 0, 0.008, -0.11 - i * 0.046));
    body.add(tube('steel', 0.011, -0.22, -0.37, 0.018));
    body.add(tube('darkSteel', 0.014, -0.35, -0.39, 0.018));
    // Skeletonized side-folding HK stock
    body.add(box('polymer', 0.02, 0.016, 0.22, 0, 0.022, 0.245));
    body.add(box('polymer', 0.02, 0.016, 0.22, 0, -0.026, 0.245));
    body.add(box('rubber', 0.038, 0.096, 0.024, 0, -0.004, 0.362));
    body.add(arGrip('polymer', 0.105, -0.032));
    body.add(ironSights(-0.145, 0.105, 0.092));
    // Translucent coupled magazine with side clips
    const mag = box('transMag', 0.028, 0.17, 0.056, 0, -0.115, -0.04, 0.06, 0, 0);
    const bolt = box('gunmetal', 0.018, 0.012, 0.042, 0, 0.054, -0.04);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.018, -0.395], eject: [0.028, 0.018, 0.025], mag: [0, -0.04, -0.04], bolt: [0, 0.054, -0.04], optic: [0, 0.092, -0.02], grip: [0, -0.088, 0.108], magMesh: mag, boltMesh: bolt });
  },

  acr() {
    const { root, body, rig } = makeRig('acr', 'ar_acr_masada_adaptive_monolith');
    // Sleek tapered Masada monolithic upper
    body.add(box('tan', 0.046, 0.058, 0.38, 0, 0.022, -0.05));
    body.add(box('mattePoly', 0.044, 0.034, 0.22, 0, -0.022, 0.02));
    body.add(rail(-0.23, 0.13, 0.054, 0.026, 0.036));
    // Slotted adaptive polymer handguard
    body.add(box('tan', 0.046, 0.048, 0.17, 0, 0.012, -0.225));
    for (let i = 0; i < 4; i++) body.add(box('voidBlack', 0.05, 0.012, 0.024, 0, 0.012, -0.16 - i * 0.036));
    body.add(tube('steel', 0.01, -0.30, -0.53, 0.02));
    body.add(tube('darkSteel', 0.015, -0.50, -0.545, 0.02));
    // Sleek adjustable ACR folding stock with cheek comb
    body.add(ext('tan', 0.04, [0.135, 0.046, 0.355, 0.032, 0.355, -0.08, 0.24, -0.06, 0.135, -0.012]));
    body.add(box('rubber', 0.042, 0.112, 0.018, 0, -0.024, 0.362));
    body.add(arGrip('mattePoly', 0.112, -0.032));
    body.add(ironSights(-0.225, 0.115, 0.066));
    const mag = curvedMag('mattePoly', 0.026, 0.172, 0.036, -0.044, -0.036);
    const bolt = cyl('darkSteel', 0.008, 0.008, 0.028, 8, -0.032, 0.028, -0.12, 0, 0, Math.PI / 2);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.02, -0.55], eject: [0.028, 0.022, 0.02], mag: [0, -0.04, -0.044], bolt: [-0.034, 0.028, -0.12], optic: [0, 0.06, 0.0], grip: [0, -0.088, 0.116], magMesh: mag, boltMesh: bolt });
  },

  tar21() {
    const { root, body, rig } = makeRig('tar21', 'ar_tar21_tavor_mars_cutlass');
    // Sculpted bullpup polymer receiver shell (rear housing + main hull + sloped cheek riser)
    body.add(ext('polymer', 0.056, [-0.215, 0.048, 0.258, 0.052, 0.282, 0.030, 0.282, -0.062, 0.118, -0.066, 0.02, -0.046, -0.215, -0.030]));
    body.add(chamferBox('polymer', 0.058, 0.036, 0.165, 0, 0.030, 0.175, 0.004)); // reinforced rear action housing
    body.add(chamferBox('polymer', 0.048, 0.016, 0.155, 0, 0.054, 0.185, 0.003)); // sculpted cheek rest ridge
    body.add(chamferBox('mattePoly', 0.059, 0.004, 0.44, 0, 0.004, 0.03, 0.001)); // polymer mold parting seam
    body.add(chamferBox('darkSteel', 0.052, 0.016, 0.044, 0, 0.022, -0.212, 0.002)); // front trunnion collar
    // Continuous top Picatinny rail + lower & side accessory rails
    body.add(rail(-0.195, 0.165, 0.057, 0.026, 0.034));
    body.add(rail(-0.20, -0.095, -0.035, 0.020, 0.024));
    body.add(box('darkSteel', 0.006, 0.016, 0.072, 0.031, 0.012, -0.152));
    body.add(box('darkSteel', 0.006, 0.016, 0.072, -0.031, 0.012, -0.152));
    for (let i = 0; i < 4; i++) {
      const sz = -0.180 + i * 0.019;
      body.add(box('voidBlack', 0.007, 0.006, 0.008, 0.032, 0.012, sz));
      body.add(box('voidBlack', 0.007, 0.006, 0.008, -0.032, 0.012, sz));
    }
    // Ventilated forearm / handguard with 4 recessed cooling slots per side
    body.add(chamferBox('polymer', 0.058, 0.054, 0.135, 0, 0.012, -0.150, 0.003));
    for (let i = 0; i < 4; i++) {
      const vz = -0.194 + i * 0.028;
      body.add(box('voidBlack', 0.004, 0.011, 0.018, 0.0295, 0.016, vz));
      body.add(box('voidBlack', 0.004, 0.011, 0.018, -0.0295, 0.016, vz));
      body.add(box('darkSteel', 0.003, 0.002, 0.020, 0.0305, 0.0225, vz));
      body.add(box('darkSteel', 0.003, 0.002, 0.020, -0.0305, 0.0225, vz));
    }
    // Recessed left-side charging-handle track slot + right witness channel
    body.add(box('voidBlack', 0.005, 0.012, 0.132, -0.0295, 0.032, -0.115));
    body.add(box('darkSteel', 0.004, 0.004, 0.136, -0.030, 0.039, -0.115));
    body.add(box('voidBlack', 0.004, 0.008, 0.068, 0.0295, 0.032, -0.115));
    // Recessed ejection port, molded brass deflector lip & left-side ambidextrous cover plate
    body.add(ejectionPort(0.030, 0.020, 0.150, 0.068, 0.020, 1, 'darkSteel'));
    body.add(chamferBox('mattePoly', 0.012, 0.022, 0.024, 0.032, 0.020, 0.192, 0.002)); // angled brass deflector
    body.add(chamferBox('darkSteel', 0.004, 0.022, 0.068, -0.0295, 0.020, 0.150, 0.001)); // ambi port cover
    // Bullpup magazine catch, rear bolt-release paddle & ambidextrous fire selector with white/red pips
    body.add(magRelease(0.030, -0.030, 0.138, 'darkSteel'));
    body.add(magRelease(-0.030, -0.030, 0.138, 'darkSteel'));
    body.add(chamferBox('darkSteel', 0.018, 0.010, 0.022, 0, -0.068, 0.212, 0.0015)); // underside bolt-release paddle
    for (const sx of [-1, 1]) {
      body.add(cyl('darkSteel', 0.007, 0.007, 0.006, 10, sx * 0.030, -0.010, 0.014, 0, 0, Math.PI / 2));
      body.add(box('darkSteel', 0.005, 0.004, 0.018, sx * 0.0315, -0.010, 0.006, 0.35, 0, 0));
      body.add(box('chrome', 0.002, 0.004, 0.004, sx * 0.030, 0.002, 0.012)); // Safe pip
      body.add(box('brass', 0.002, 0.004, 0.004, sx * 0.030, 0.000, 0.022));  // Semi/Auto indicator pip
    }
    body.add(receiverPins(-0.145, 0.205, -0.014, 0.0295, 'screwMat'));
    // Flared bullpup magwell funnel behind grip
    body.add(chamferBox('mattePoly', 0.044, 0.018, 0.080, 0, -0.056, 0.165, 0.003));
    body.add(box('voidBlack', 0.030, 0.006, 0.064, 0, -0.065, 0.165));
    // Angled trigger guard & textured trigger shoe
    body.add(triggerGuard(-0.052, -0.046, 'mattePoly', 0.014));
    body.add(box('darkSteel', 0.007, 0.024, 0.008, 0, -0.056, -0.046, 0.22, 0, 0));
    // Wide signature cutlass bow handguard with retention rivets
    body.add(ext('mattePoly', 0.026, [-0.118, -0.026, -0.042, -0.098, 0.022, -0.098, 0.022, -0.112, -0.058, -0.112, -0.136, -0.026]));
    body.add(fastener('rivet', 'screwMat', 0.0145, -0.058, -0.088, 0, 0, -Math.PI / 2, 0.0022, 0.0017));
    body.add(fastener('rivet', 'screwMat', -0.0145, -0.058, -0.088, 0, 0, Math.PI / 2, 0.0022, 0.0017));
    // Integrated/rail-mounted P90/MARS-style open-frame reflex optic (eye-relief z=-0.055, axis y=0.088)
    const opticGrp = new T.Group();
    opticGrp.name = 'tar21_p90_optic';
    opticGrp.add(chamferBox('darkSteel', 0.040, 0.012, 0.084, 0, 0.064, -0.055, 0.0018)); // rail clamp base
    opticGrp.add(chamferBox('darkSteel', 0.007, 0.044, 0.072, -0.0175, 0.088, -0.055, 0.0018)); // left arch post
    opticGrp.add(chamferBox('darkSteel', 0.007, 0.044, 0.072, 0.0175, 0.088, -0.055, 0.0018));  // right arch post
    opticGrp.add(chamferBox('darkSteel', 0.042, 0.009, 0.072, 0, 0.110, -0.055, 0.0018));      // top protective bridge
    opticGrp.add(box('mattePoly', 0.036, 0.005, 0.010, 0, 0.105, -0.018)); // rear anti-glare rainlip
    opticGrp.add(chamferBox('screwMat', 0.006, 0.009, 0.022, -0.0225, 0.065, -0.055, 0.001)); // QD throw lever
    opticGrp.add(cyl('screwMat', 0.0044, 0.0044, 0.0085, 10, 0.024, 0.088, -0.055, 0, 0, Math.PI / 2)); // windage turret
    opticGrp.add(cyl('brass', 0.0036, 0.0036, 0.0038, 10, 0.0285, 0.088, -0.055, 0, 0, Math.PI / 2));   // windage zero cap
    opticGrp.add(cyl('screwMat', 0.0046, 0.0046, 0.0078, 10, 0, 0.118, -0.055)); // elevation turret
    opticGrp.add(cyl('brass', 0.0036, 0.0036, 0.0032, 10, 0, 0.1225, -0.055));   // elevation zero cap
    for (const dz of [-0.085, -0.025]) {
      opticGrp.add(fastener('hex', 'screwMat', 0.0215, 0.065, dz, 0, 0, -Math.PI / 2, 0.0024, 0.0019));
      opticGrp.add(fastener('hex', 'screwMat', -0.0215, 0.065, dz, 0, 0, Math.PI / 2, 0.0024, 0.0019));
    }
    opticGrp.add(fastener('torx', 'screwMat', -0.0175, 0.110, -0.0185, Math.PI / 2, 0, 0, 0.002, 0.0015));
    opticGrp.add(fastener('torx', 'screwMat', 0.0175, 0.110, -0.0185, Math.PI / 2, 0, 0, 0.002, 0.0015));
    // Isolated opticLens (renderOrder=20, depthWrite=false) with explicit ownership for leak-free disposal
    const tarLens = box('opticLens', 0.026, 0.028, 0.0022, 0, 0.088, -0.058);
    tarLens.geometry = tarLens.geometry.clone();
    tarLens.material = tarLens.material.clone();
    tarLens.material.transparent = true;
    tarLens.material.opacity = 0.16;
    tarLens.material.depthWrite = false;
    tarLens.material.side = T.DoubleSide;
    tarLens.material.needsUpdate = true;
    tarLens.renderOrder = 20;
    tarLens.userData = {
      ...tarLens.userData,
      matName: 'opticLens',
      isOpticLens: true,
      _ownedGeo: true,
      _ownedMat: true,
      _ownedTex: null,
    };
    opticGrp.add(tarLens);
    // Isolated reticleDot (renderOrder=21, depthTest=false, depthWrite=false)
    const tarReticle = reticleDot(0, 0.088, -0.050, 0.014, 'ringdot', '#ff2d1f');
    tarReticle.geometry = tarReticle.geometry.clone();
    tarReticle.material = tarReticle.material.clone();
    tarReticle.material.depthTest = false;
    tarReticle.material.depthWrite = false;
    tarReticle.material.transparent = true;
    tarReticle.material.needsUpdate = true;
    tarReticle.renderOrder = 21;
    tarReticle.userData = {
      ...tarReticle.userData,
      matName: 'opticReticle',
      isReticle: true,
      _ownedGeo: true,
      _ownedMat: true,
      _ownedTex: null,
    };
    opticGrp.add(tarReticle);
    body.add(opticGrp);
    // Fasteners: rail hex screws, forearm clamp bolts, deflector & mag-well rivets, buttpad slot screws
    for (const rz of [-0.155, -0.01, 0.125]) {
      body.add(fastener('hex', 'screwMat', 0, 0.062, rz, 0, 0, 0, 0.0023, 0.0017));
    }
    for (const bz of [-0.185, -0.13]) {
      body.add(fastener('torx', 'screwMat', 0.0295, 0.026, bz, 0, 0, -Math.PI / 2, 0.0026, 0.002));
      body.add(fastener('torx', 'screwMat', -0.0295, 0.026, bz, 0, 0, Math.PI / 2, 0.0026, 0.002));
    }
    body.add(fastener('rivet', 'screwMat', 0.030, 0.018, 0.182, 0, 0, -Math.PI / 2, 0.0022, 0.0018));
    body.add(fastener('rivet', 'screwMat', -0.030, -0.028, 0.14, 0, 0, Math.PI / 2, 0.0022, 0.0018));
    body.add(fastener('slot', 'screwMat', -0.014, 0.024, 0.298, Math.PI / 2, 0, 0, 0.0028, 0.002));
    body.add(fastener('slot', 'screwMat', 0.014, -0.036, 0.298, Math.PI / 2, 0, 0, 0.0028, 0.002));
    // Fluted 5.56 barrel, thermal copper heat collar, adjustable gas block & slotted flash hider / brake
    body.add(tube('steel', 0.011, -0.205, -0.405, 0.02));
    body.add(tube('copper', 0.0124, -0.22, -0.345, 0.02));
    body.add(chamferBox('darkSteel', 0.024, 0.032, 0.038, 0, 0.025, -0.275, 0.002)); // bullpup gas block collar
    body.add(cyl('screwMat', 0.006, 0.006, 0.014, 8, 0, 0.036, -0.298, Math.PI / 2, 0, 0)); // regulator knob
    body.add(fastener('hex', 'screwMat', 0.013, 0.025, -0.275, 0, 0, -Math.PI / 2, 0.0021, 0.0017));
    body.add(fastener('hex', 'screwMat', -0.013, 0.025, -0.275, 0, 0, Math.PI / 2, 0.0021, 0.0017));
    // Birdcage flash hider / muzzle brake with radial ports
    body.add(tube('darkSteel', 0.0145, -0.372, -0.422, 0.02));
    for (const ang of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      body.add(box('voidBlack', 0.005, 0.004, 0.016, Math.sin(ang) * 0.0135, 0.02 + Math.cos(ang) * 0.0135, -0.402, 0, 0, -ang));
    }
    body.add(box('darkSteel', 0.016, 0.016, 0.006, 0, 0.02, -0.424)); // crown ring lip
    // Ribbed rubberized buttpad & dual QD sling loops
    body.add(chamferBox('rubber', 0.054, 0.114, 0.020, 0, -0.006, 0.287, 0.003));
    for (let i = 0; i < 4; i++) {
      body.add(box('voidBlack', 0.044, 0.005, 0.004, 0, 0.032 - i * 0.026, 0.298));
    }
    body.add(slingLoop(-0.031, -0.018, 0.236, 'screwMat'));
    body.add(slingLoop(0.031, 0.008, -0.175, 'screwMat'));
    body.add(arGrip('polymer', -0.015, -0.042));
    // Rear bullpup curved 30rd magazine with ribs, floorplate & brass top round (origin at magSocket)
    const mag = new T.Group();
    mag.name = 'tar21_mag_556';
    mag.position.set(0, -0.045, 0.165);
    mag.add(ext('parker', 0.026, [-0.028, 0, 0.028, 0, 0.017, -0.091, -0.004, -0.175, -0.060, -0.157, -0.045, -0.084]));
    for (let i = 0; i < 4; i++) {
      const ry = -0.028 - i * 0.030;
      const rz = -i * 0.0065;
      mag.add(box('darkSteel', 0.029, 0.0045, 0.046, 0, ry, rz));
    }
    mag.add(chamferBox('darkSteel', 0.031, 0.011, 0.062, 0, -0.177, -0.034, 0.0015));
    mag.add(fastener('rivet', 'screwMat', 0.0165, -0.169, -0.034, 0, 0, -Math.PI / 2, 0.002, 0.0016));
    mag.add(cyl('brass', 0.0042, 0.0042, 0.040, 8, 0.003, -0.002, 0, Math.PI / 2, 0, 0)); // top 5.56 casing
    mag.add(cone('copper', 0.0040, 0.012, 8, 0.003, -0.002, -0.024, -Math.PI / 2, 0, 0)); // copper spitzer tip
    // Left-side reciprocating bullpup charging handle (origin at boltSocket)
    const bolt = new T.Group();
    bolt.name = 'tar21_charging_handle';
    bolt.position.set(-0.030, 0.032, -0.12);
    bolt.add(box('darkSteel', 0.024, 0.010, 0.020, 0, 0, 0));
    bolt.add(cyl('screwMat', 0.0095, 0.0095, 0.030, 10, -0.009, 0, 0, 0, 0, Math.PI / 2));
    bolt.add(cyl('darkSteel', 0.0105, 0.0105, 0.008, 10, -0.022, 0, 0, 0, 0, Math.PI / 2)); // knurled knob tip
    root.add(mag, bolt);
    return finishRig(root, body, rig, {
      muzzle: [0, 0.02, -0.428],
      eject: [0.03, 0.02, 0.145],
      mag: [0, -0.045, 0.165],
      bolt: [-0.039, 0.032, -0.12],
      optic: [0, 0.088, -0.055],
      grip: [0, -0.088, -0.01],
      foregrip: [0, -0.022, -0.19],
      magMesh: mag,
      boltMesh: bolt,
      opticLens: tarLens,
      reticleDot: tarReticle,
    });
  },

  fal() {
    const { root, body, rig } = makeRig('fal', 'ar_fal_slender_trihandguard_20rd');
    // Long slender Cold War battle rifle receiver
    body.add(box('steel', 0.04, 0.054, 0.28, 0, 0.008, 0.02));
    // Triangular slotted handguard + long slender barrel
    body.add(ext('mattePoly', 0.044, [-0.36, 0.028, -0.11, 0.034, -0.11, -0.022, -0.36, -0.008]));
    for (let i = 0; i < 4; i++) body.add(box('voidBlack', 0.046, 0.008, 0.028, 0, 0.014, -0.15 - i * 0.045));
    body.add(tube('steel', 0.01, -0.36, -0.68, 0.018));
    body.add(tube('darkSteel', 0.013, -0.64, -0.71, 0.018));
    // Classic carry handle wire loop
    body.add(torus('steel', 0.022, 0.004, Math.PI, 0.018, 0.044, -0.095, 0, Math.PI / 2, 0));
    body.add(ext('wood', 0.038, [0.15, 0.026, 0.39, -0.022, 0.39, -0.115, 0.15, -0.024]));
    body.add(box('rubber', 0.04, 0.096, 0.016, 0, -0.068, 0.394));
    body.add(arGrip('polymer', 0.125, -0.032));
    body.add(ironSights(-0.37, 0.105, 0.058));
    const mag = box('parker', 0.028, 0.155, 0.062, 0, -0.105, -0.045, 0.03, 0, 0);
    const bolt = cyl('chrome', 0.008, 0.008, 0.028, 8, -0.028, 0.018, 0.01, 0, 0, Math.PI / 2);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.018, -0.715], eject: [0.026, 0.02, 0.01], mag: [0, -0.04, -0.045], bolt: [-0.032, 0.018, 0.01], optic: [0, 0.044, 0.02], grip: [0, -0.09, 0.126], magMesh: mag, boltMesh: bolt });
  },

  galil() {
    const { root, body, rig } = makeRig('galil', 'ar_galil_wirefold_longvent_35rd');
    body.add(box('parker', 0.046, 0.056, 0.25, 0, 0.002, 0.02));
    body.add(box('darkSteel', 0.044, 0.028, 0.23, 0, 0.034, 0.02));
    // Long wooden/metal vented handguard
    body.add(box('walnut', 0.048, 0.042, 0.21, 0, -0.004, -0.21));
    body.add(tube('steel', 0.011, -0.31, -0.56, 0.016));
    body.add(tube('darkSteel', 0.01, -0.28, -0.39, 0.038));
    body.add(tube('darkSteel', 0.014, -0.53, -0.575, 0.016));
    // Signature dual-tube Galil folding stock
    body.add(tube('steel', 0.008, 0.14, 0.35, 0.026));
    body.add(tube('steel', 0.008, 0.14, 0.35, -0.034));
    body.add(box('darkSteel', 0.03, 0.094, 0.022, 0, -0.004, 0.358));
    body.add(arGrip('polymer', 0.112, -0.03));
    body.add(ironSights(-0.39, 0.105, 0.062));
    // Tall 35-round curved steel mag
    const mag = curvedMag('parker', 0.027, 0.215, 0.072, -0.042, -0.038);
    const bolt = cyl('chrome', 0.008, 0.008, 0.032, 8, 0.032, 0.026, 0.0, 0, 0, Math.PI / 2);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.016, -0.58], eject: [0.028, 0.024, 0.01], mag: [0, -0.042, -0.042], bolt: [0.034, 0.026, 0], optic: [0, 0.056, 0.02], grip: [0, -0.088, 0.116], magMesh: mag, boltMesh: bolt });
  },

  kilo141() {
    const { root, body, rig } = makeRig('kilo141', 'ar_kilo141_hk433_mlok_windowmag');
    // Squared modern monolithic HK433 upper
    body.add(box('gunmetal', 0.046, 0.062, 0.42, 0, 0.02, -0.06));
    body.add(box('mattePoly', 0.044, 0.032, 0.22, 0, -0.02, 0.02));
    body.add(rail(-0.27, 0.14, 0.054, 0.025, 0.036));
    for (let i = 0; i < 4; i++) body.add(box('voidBlack', 0.049, 0.014, 0.026, 0, 0.012, -0.14 - i * 0.038));
    body.add(tube('steel', 0.01, -0.27, -0.51, 0.02));
    body.add(tube('darkSteel', 0.014, -0.48, -0.535, 0.02));
    // Modern angular cheek-riser folding stock
    body.add(ext('mattePoly', 0.04, [0.14, 0.042, 0.34, 0.034, 0.34, -0.072, 0.25, -0.05, 0.14, -0.01]));
    body.add(box('rubber', 0.042, 0.108, 0.016, 0, -0.02, 0.348));
    body.add(arGrip('mattePoly', 0.112, -0.034));
    body.add(ironSights(-0.255, 0.125, 0.066));
    const mag = new T.Group();
    mag.add(curvedMag('mattePoly', 0.026, 0.172, 0.038, -0.042, -0.038));
    mag.add(box('brass', 0.028, 0.048, 0.014, 0, -0.112, -0.052));
    const bolt = box('chrome', 0.014, 0.014, 0.028, -0.03, 0.026, -0.12);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.02, -0.54], eject: [0.028, 0.022, 0.02], mag: [0, -0.042, -0.042], bolt: [-0.032, 0.026, -0.12], optic: [0, 0.062, 0.01], grip: [0, -0.088, 0.116], magMesh: mag, boltMesh: bolt });
  },

  grau556() {
    const { root, body, rig } = makeRig('grau556', 'ar_grau556_sig_cylindrical_vented');
    body.add(box('steel', 0.042, 0.052, 0.24, 0, 0.016, 0.02));
    body.add(rail(-0.08, 0.12, 0.046, 0.025, 0.032));
    // Slender cylindrical SIG 552/553 vented steel handguard
    body.add(cyl('parker', 0.024, 0.026, 0.23, 12, 0, 0.018, -0.215));
    for (let i = 0; i < 5; i++) body.add(box('voidBlack', 0.05, 0.01, 0.016, 0, 0.018, -0.13 - i * 0.038));
    body.add(cyl('titanium', 0.027, 0.027, 0.018, 12, 0, 0.018, -0.33));
    body.add(tube('steel', 0.009, -0.335, -0.56, 0.018));
    body.add(tube('darkSteel', 0.013, -0.535, -0.578, 0.018));
    // Iconic hollow triangle folding stock
    body.add(box('steel', 0.018, 0.012, 0.21, 0, 0.024, 0.24));
    body.add(box('steel', 0.018, 0.012, 0.21, 0, -0.03, 0.24, 0.14, 0, 0));
    body.add(box('rubber', 0.036, 0.095, 0.02, 0, -0.006, 0.348));
    body.add(arGrip('mattePoly', 0.11, -0.03));
    body.add(ironSights(-0.33, 0.105, 0.058));
    const mag = curvedMag('transMag', 0.025, 0.168, 0.032, -0.04, -0.036);
    const bolt = cyl('chrome', 0.007, 0.007, 0.028, 8, 0.03, 0.018, 0.01, 0, 0, Math.PI / 2);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.018, -0.582], eject: [0.028, 0.02, 0.018], mag: [0, -0.04, -0.04], bolt: [0.032, 0.018, 0.01], optic: [0, 0.052, 0.02], grip: [0, -0.088, 0.112], magMesh: mag, boltMesh: bolt });
  },

  mcx_spear() {
    const { root, body, rig } = makeRig('mcx_spear', 'ar_mcx_integralsuppressor_minimalstock');
    // Tan anodized upper + slim MLOK rail enclosing integral suppressor
    body.add(box('tan', 0.044, 0.056, 0.25, 0, 0.02, 0.02));
    body.add(box('darkSteel', 0.042, 0.046, 0.23, 0, 0.016, -0.215));
    body.add(rail(-0.31, 0.13, 0.051, 0.026, 0.034));
    // Long integrated cylindrical suppressor protruding from rail
    body.add(tube('titanium', 0.02, -0.24, -0.56, 0.018, 0, 14));
    body.add(cyl('darkSteel', 0.021, 0.021, 0.018, 14, 0, 0.018, -0.555));
    // Minimalist side-folding single-strut stock
    body.add(box('darkSteel', 0.016, 0.022, 0.22, 0, 0.016, 0.245));
    body.add(box('rubber', 0.034, 0.105, 0.02, 0, -0.012, 0.358));
    body.add(arGrip('mattePoly', 0.112, -0.032));
    body.add(ironSights(-0.30, 0.115, 0.062));
    const mag = curvedMag('tan', 0.026, 0.172, 0.034, -0.042, -0.036);
    const bolt = box('chrome', 0.022, 0.012, 0.034, -0.032, 0.024, -0.04);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.018, -0.568], eject: [0.028, 0.022, 0.02], mag: [0, -0.04, -0.042], bolt: [-0.034, 0.024, -0.04], optic: [0, 0.056, 0.02], grip: [0, -0.088, 0.116], magMesh: mag, boltMesh: bolt });
  },

  dmr_gewehr() {
    const { root, body, rig } = makeRig('dmr_gewehr', 'ar_g3_rollerdelayed_drumrear_wideforearm');
    // HK G3 roller-delayed fluted tubular upper
    body.add(cyl('parker', 0.024, 0.024, 0.3, 12, 0, 0.024, -0.01));
    body.add(box('steel', 0.04, 0.048, 0.26, 0, -0.008, 0.02));
    // Wide dark polymer G3 forearm
    body.add(box('mattePoly', 0.054, 0.052, 0.26, 0, 0.006, -0.25));
    body.add(tube('steel', 0.011, -0.37, -0.62, 0.02));
    body.add(tube('darkSteel', 0.015, -0.59, -0.635, 0.02));
    // Iconic hooded drum rear sight + HK hooded front sight ring
    body.add(cyl('darkSteel', 0.018, 0.018, 0.026, 12, 0, 0.058, 0.09, Math.PI / 2, 0, 0));
    body.add(torus('darkSteel', 0.016, 0.003, Math.PI * 2, 0, 0.056, -0.44, 0, 0, 0));
    // Straight heavy G3 stock
    body.add(ext('od', 0.04, [0.135, 0.036, 0.37, 0.016, 0.37, -0.09, 0.135, -0.018]));
    body.add(box('rubber', 0.042, 0.108, 0.016, 0, -0.038, 0.376));
    body.add(arGrip('od', 0.118, -0.03));
    const mag = box('parker', 0.029, 0.165, 0.064, 0, -0.112, -0.045);
    const bolt = cyl('chrome', 0.008, 0.008, 0.034, 8, -0.032, 0.034, -0.31, 0, 0, Math.PI / 2);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.02, -0.64], eject: [0.028, 0.02, 0.015], mag: [0, -0.042, -0.045], bolt: [-0.034, 0.034, -0.31], optic: [0, 0.058, 0.02], grip: [0, -0.088, 0.12], magMesh: mag, boltMesh: bolt });
  },
};
