// 14 bespoke Submachine Gun (smg) viewmodel builders — distinct silhouettes, chamfered receivers, ports, controls & magazines.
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
  flashHider,
  muzzleBrake,
  suppressorCan,
  ejectionPort,
  triggerGuard,
  magRelease,
  receiverPins,
  slingLoop,
  reticleDot,
  reflexOptic,
  makeRig,
  finishRig,
} from './primitives.js';

function curvedMag(m, w, len, bend, z, y) {
  const g = new T.Group();
  g.add(ext(m, w, [
    z - 0.022, y,
    z + 0.022, y,
    z + 0.022 - bend * 0.35, y - len * 0.5,
    z + 0.018 - bend, y - len,
    z - 0.026 - bend, y - len + 0.014,
    z - 0.026 - bend * 0.35, y - len * 0.5,
  ]));
  // Reinforced floorplate & spine rib
  g.add(box('darkSteel', w + 0.004, 0.009, 0.048, 0, y - len + 0.004, z - bend - 0.004, 0.22, 0, 0));
  return g;
}

function grip(m = 'polymer', z = 0.095, y = -0.035) {
  const g = new T.Group();
  g.add(ext(m, 0.028, [z - 0.02, y, z + 0.02, y, z + 0.048, y - 0.115, z + 0.008, y - 0.125]));
  // Subtle rubberized backstrap & base cap
  g.add(box('rubber', 0.024, 0.088, 0.008, 0, y - 0.058, z + 0.034, -0.24, 0, 0));
  g.add(box('darkSteel', 0.026, 0.008, 0.042, 0, y - 0.122, z + 0.028));
  return g;
}

export const SMG_BUILDERS = {
  mp5() {
    const { root, body, rig } = makeRig('mp5', 'smg_mp5_tropical_cockingtube_curved');
    body.add(cyl('darkSteel', 0.021, 0.021, 0.28, 12, 0, 0.022, -0.02));
    body.add(chamferBox('steel', 0.036, 0.044, 0.24, 0, -0.006, 0.02, 0.003));
    body.add(ejectionPort(0.021, 0.022, 0.015, 0.056, 0.016, 1, 'darkSteel'));
    body.add(magRelease(0.021, -0.026, -0.025, 'darkSteel'));
    body.add(receiverPins(-0.072, 0.105, -0.012, 0.02, 'screwMat'));
    body.add(triggerGuard(0.054, -0.026, 'polymer', 0.012));
    body.add(slingLoop(0.022, 0.008, 0.12, 'darkSteel'));
    // Claw-mount top Picatinny rail + AUG-style hollow tubular optic (mp5_aug_scope) at eye-relief z=0.005, axis y=0.088
    body.add(rail(-0.085, 0.095, 0.049, 0.024, 0.028, 'darkSteel'));
    const scopeGrp = new T.Group();
    scopeGrp.name = 'mp5_aug_scope';
    const scZ = 0.005;
    const scY = 0.088;
    const scLen = 0.155;
    const scR = 0.019;
    // Hollow ocular & objective bezels (matches aug_a3 integratedOptic silhouette with open ADS channel)
    scopeGrp.add(torus('darkSteel', scR, 0.0042, Math.PI * 2, 0, scY, scZ + scLen * 0.44, 0, 0, 0));
    scopeGrp.add(torus('darkSteel', scR * 1.06, 0.0046, Math.PI * 2, 0, scY, scZ - scLen * 0.44, 0, 0, 0));
    scopeGrp.add(chamferBox('darkSteel', scR * 0.92, 0.0065, scLen * 0.92, 0, scY + scR + 0.003, scZ, 0.0018));
    scopeGrp.add(chamferBox('darkSteel', 0.006, scR * 1.08, scLen * 0.88, -scR - 0.002, scY, scZ, 0.0015));
    scopeGrp.add(chamferBox('darkSteel', 0.006, scR * 1.08, scLen * 0.88, scR + 0.002, scY, scZ, 0.0015));
    scopeGrp.add(chamferBox('darkSteel', scR * 1.28, 0.007, scLen * 0.86, 0, scY - scR - 0.002, scZ, 0.0018));
    scopeGrp.add(torus('rubber', scR * 1.02, 0.0026, Math.PI * 2, 0, scY, scZ + scLen * 0.46, 0, 0, 0)); // rubber rear eyecup
    // Windage & elevation turrets with brass zero caps
    scopeGrp.add(cyl('screwMat', 0.0062, 0.0062, 0.011, 10, 0, scY + scR + 0.01, scZ - 0.008, 0, 0, 0));
    scopeGrp.add(cyl('brass', 0.0046, 0.0046, 0.003, 10, 0, scY + scR + 0.016, scZ - 0.008, 0, 0, 0));
    scopeGrp.add(cyl('screwMat', 0.0062, 0.0062, 0.011, 10, scR + 0.009, scY, scZ - 0.008, 0, 0, Math.PI / 2));
    scopeGrp.add(cyl('brass', 0.0046, 0.0046, 0.003, 10, scR + 0.015, scY, scZ - 0.008, 0, 0, Math.PI / 2));
    // Mount risers anchored to claw-mount rail with screwMat hex clamp bolts
    for (const dz of [-scLen * 0.28, scLen * 0.26]) {
      scopeGrp.add(chamferBox('darkSteel', 0.024, 0.028, 0.022, 0, scY - scR - 0.015, scZ + dz, 0.002));
      scopeGrp.add(fastener('hex', 'screwMat', 0.014, scY - scR - 0.018, scZ + dz, 0, 0, -Math.PI / 2, 0.0026, 0.0019));
      scopeGrp.add(fastener('hex', 'screwMat', -0.014, scY - scR - 0.018, scZ + dz, 0, 0, Math.PI / 2, 0.0026, 0.0019));
    }
    scopeGrp.add(fastener('torx', 'screwMat', -0.012, scY + scR + 0.003, scZ + scLen * 0.44, Math.PI / 2, 0, 0, 0.002, 0.0015));
    scopeGrp.add(fastener('torx', 'screwMat', 0.012, scY + scR + 0.003, scZ + scLen * 0.44, Math.PI / 2, 0, 0, 0.002, 0.0015));
    // Isolated opticLens (renderOrder=20, depthWrite=false) with explicit _ownedGeo/_ownedMat for leak-free disposal
    const mp5Lens = cyl('opticLens', scR * 0.94, scR * 0.94, 0.002, 16, 0, scY, scZ - scLen * 0.41);
    mp5Lens.geometry = mp5Lens.geometry.clone();
    mp5Lens.material = mp5Lens.material.clone();
    mp5Lens.material.transparent = true;
    mp5Lens.material.opacity = 0.16;
    mp5Lens.material.depthWrite = false;
    mp5Lens.material.side = T.DoubleSide;
    mp5Lens.material.needsUpdate = true;
    mp5Lens.renderOrder = 20;
    mp5Lens.userData = {
      ...mp5Lens.userData,
      matName: 'opticLens',
      isOpticLens: true,
      _ownedGeo: true,
      _ownedMat: true,
      _ownedTex: null,
    };
    scopeGrp.add(mp5Lens);
    // Isolated reticleDot (renderOrder=21, depthTest=false, depthWrite=false)
    const mp5Reticle = reticleDot(0, scY, scZ + scLen * 0.22, scR * 1.12, 'ringdot', '#ff2d1f');
    mp5Reticle.geometry = mp5Reticle.geometry.clone();
    mp5Reticle.material = mp5Reticle.material.clone();
    mp5Reticle.material.depthTest = false;
    mp5Reticle.material.depthWrite = false;
    mp5Reticle.material.transparent = true;
    mp5Reticle.material.needsUpdate = true;
    mp5Reticle.renderOrder = 21;
    mp5Reticle.userData = {
      ...mp5Reticle.userData,
      matName: 'opticReticle',
      isReticle: true,
      _ownedGeo: true,
      _ownedMat: true,
      _ownedTex: null,
    };
    scopeGrp.add(mp5Reticle);
    body.add(scopeGrp);
    // Wide tropical handguard with ventilation ribs + lower rail + mounted vertical foregrip (mp5_foregrip)
    body.add(cyl('mattePoly', 0.025, 0.024, 0.165, 12, 0, 0.004, -0.205));
    for (let i = 0; i < 4; i++) body.add(torus('rubber', 0.0255, 0.0022, Math.PI * 2, 0, 0.004, -0.155 - i * 0.032, 0, 0, 0));
    body.add(rail(-0.27, -0.175, -0.021, 0.022, 0.024, 'darkSteel'));
    const foregripGrp = new T.Group();
    foregripGrp.name = 'mp5_foregrip';
    foregripGrp.add(chamferBox('darkSteel', 0.028, 0.012, 0.044, 0, -0.028, -0.228, 0.002)); // rail clamp block
    foregripGrp.add(fastener('hex', 'screwMat', 0.016, -0.028, -0.214, 0, 0, -Math.PI / 2, 0.0024, 0.0018));
    foregripGrp.add(fastener('hex', 'screwMat', 0.016, -0.028, -0.242, 0, 0, -Math.PI / 2, 0.0024, 0.0018));
    foregripGrp.add(fastener('hex', 'screwMat', -0.016, -0.028, -0.214, 0, 0, Math.PI / 2, 0.0024, 0.0018));
    foregripGrp.add(fastener('hex', 'screwMat', -0.016, -0.028, -0.242, 0, 0, Math.PI / 2, 0.0024, 0.0018));
    foregripGrp.add(cyl('mattePoly', 0.0125, 0.014, 0.098, 12, 0, -0.078, -0.228, 0.04, 0, 0)); // textured grip shaft
    for (let i = 0; i < 4; i++) {
      foregripGrp.add(torus('rubber', 0.0138, 0.0019, Math.PI * 2, 0, -0.052 - i * 0.018, -0.228, Math.PI / 2 + 0.04, 0, 0));
    }
    foregripGrp.add(cyl('darkSteel', 0.0155, 0.014, 0.012, 12, 0, -0.128, -0.226, 0.04, 0, 0)); // flared base cap
    foregripGrp.add(fastener('slot', 'screwMat', 0, -0.1345, -0.226, Math.PI, 0, 0, 0.0032, 0.0016));
    body.add(foregripGrp);
    // Cocking tube + 3-lug muzzle + low backup hood ring (clear sightline below AUG scope)
    body.add(tube('darkSteel', 0.011, -0.14, -0.33, 0.036));
    body.add(box('voidBlack', 0.006, 0.007, 0.09, -0.012, 0.036, -0.22)); // cocking slot
    body.add(tube('steel', 0.009, -0.28, -0.37, 0.016));
    body.add(cyl('darkSteel', 0.012, 0.012, 0.018, 10, 0, 0.016, -0.378)); // 3-lug muzzle collar
    body.add(cyl('voidBlack', 0.006, 0.006, 0.008, 8, 0, 0.016, -0.386));
    body.add(torus('darkSteel', 0.013, 0.0025, Math.PI * 2, 0, 0.052, -0.31, 0, 0, 0));
    body.add(box('redAccent', 0.0025, 0.006, 0.0025, 0, 0.05, -0.31));
    body.add(box('redAccent', 0.008, 0.004, 0.012, -0.02, -0.004, 0.086)); // selector pictograph
    // Retractable dual-rod stock + buttpad screws
    body.add(tube('steel', 0.006, 0.135, 0.3, 0.008, -0.02));
    body.add(tube('steel', 0.006, 0.135, 0.3, 0.008, 0.02));
    body.add(chamferBox('rubber', 0.048, 0.095, 0.018, 0, -0.01, 0.308, 0.003));
    body.add(fastener('slot', 'screwMat', -0.014, 0.018, 0.318, Math.PI / 2, 0, 0, 0.0024, 0.0016));
    body.add(fastener('slot', 'screwMat', 0.014, -0.036, 0.318, Math.PI / 2, 0, 0, 0.0024, 0.0016));
    body.add(fastener('rivet', 'screwMat', 0.022, 0.018, -0.135, 0, 0, -Math.PI / 2, 0.0022, 0.0016));
    body.add(fastener('rivet', 'screwMat', -0.022, 0.018, -0.135, 0, 0, Math.PI / 2, 0.0022, 0.0016));
    body.add(grip('polymer', 0.102, -0.032));
    const mag = curvedMag('parker', 0.022, 0.165, 0.055, -0.048, -0.03);
    const bolt = new T.Group();
    bolt.add(cyl('chrome', 0.007, 0.007, 0.034, 8, -0.028, 0.036, -0.26, 0, 0, Math.PI / 2));
    bolt.add(cyl('rubber', 0.009, 0.009, 0.012, 8, -0.042, 0.036, -0.26, 0, 0, Math.PI / 2));
    root.add(mag, bolt);
    return finishRig(root, body, rig, {
      muzzle: [0, 0.016, -0.385],
      eject: [0.026, 0.02, 0.02],
      mag: [0, -0.032, -0.048],
      bolt: [-0.032, 0.036, -0.26],
      optic: [0, scY, scZ],
      grip: [0, -0.085, 0.105],
      foregrip: [0, -0.072, -0.228],
      foregripMesh: foregripGrp,
      magMesh: mag,
      boltMesh: bolt,
      opticLens: mp5Lens,
      reticleDot: mp5Reticle,
    });
  },

  mp5k() {
    const { root, body, rig } = makeRig('mp5k', 'smg_mp5k_chopped_vfg_nostock');
    // Stamped upper tube with weld ribs & chamfered lower housing
    body.add(cyl('darkSteel', 0.021, 0.021, 0.21, 14, 0, 0.022, -0.01));
    for (const z of [-0.075, 0.07]) body.add(torus('parker', 0.0218, 0.0018, Math.PI * 2, 0, 0.022, z, 0, 0, 0));
    body.add(chamferBox('steel', 0.036, 0.044, 0.19, 0, -0.006, 0.02, 0.003));
    body.add(ejectionPort(0.021, 0.022, 0.015, 0.052, 0.015, 1, 'darkSteel'));
    body.add(magRelease(0.021, -0.026, -0.025, 'darkSteel'));
    body.add(receiverPins(-0.068, 0.095, -0.012, 0.021, 'chrome'));
    body.add(box('redAccent', 0.006, 0.004, 0.012, -0.019, -0.004, 0.074)); // HK selector pictograph
    body.add(triggerGuard(0.046, -0.026, 'polymer', 0.012));
    body.add(slingLoop(-0.021, 0.008, 0.108, 'darkSteel'));
    // Claw-mount top rail + compact transparent CoD-style red-dot sight + cross-bolts & buttcap rivets
    body.add(rail(-0.065, 0.08, 0.048, 0.022, 0.026));
    body.add(reflexOptic(0.01, 0.068, 'darkSteel', 0.022, 0.017, 'dot'));
    for (const cz of [-0.052, 0.068]) {
      body.add(fastener('hex', 'chrome', 0.015, 0.048, cz, 0, 0, -Math.PI / 2, 0.0024, 0.0018));
      body.add(fastener('hex', 'chrome', -0.015, 0.048, cz, 0, 0, Math.PI / 2, 0.0024, 0.0018));
    }
    body.add(fastener('torx', 'steel', 0.015, 0.06, 0.01, 0, 0, -Math.PI / 2, 0.0022, 0.0016));
    body.add(fastener('rivet', 'chrome', 0.021, 0.012, 0.116, 0, 0, -Math.PI / 2, 0.0024, 0.0018));
    body.add(fastener('rivet', 'chrome', -0.021, 0.012, 0.116, 0, 0, Math.PI / 2, 0.0024, 0.0018));
    // Cocking tube + recessed slot above chopped forend
    body.add(tube('darkSteel', 0.01, -0.095, -0.195, 0.036, 0, 10));
    body.add(box('voidBlack', 0.005, 0.006, 0.065, -0.011, 0.036, -0.135));
    // Short chopped forend with ribbed integrated vertical grip & side rail patch
    body.add(chamferBox('mattePoly', 0.038, 0.036, 0.105, 0, 0.006, -0.14, 0.003));
    body.add(box('darkSteel', 0.006, 0.012, 0.068, 0.021, 0.008, -0.14));
    body.add(cyl('polymer', 0.012, 0.013, 0.108, 10, 0, -0.064, -0.145, 0, 0, 0));
    for (let i = 0; i < 4; i++) body.add(torus('rubber', 0.0132, 0.0018, Math.PI * 2, 0, -0.038 - i * 0.02, -0.145, Math.PI / 2, 0, 0));
    body.add(tube('steel', 0.0095, -0.18, -0.236, 0.016, 0, 10));
    body.add(cyl('darkSteel', 0.0125, 0.0125, 0.016, 12, 0, 0.016, -0.241));
    body.add(cyl('voidBlack', 0.0062, 0.0062, 0.008, 8, 0, 0.016, -0.248));
    // Flat buttcap with swivel sling loop (no stock)
    body.add(chamferBox('mattePoly', 0.04, 0.072, 0.02, 0, 0.004, 0.122, 0.003));
    body.add(torus('steel', 0.012, 0.003, Math.PI * 2, 0, 0.004, 0.142));
    // Low front hood ring + low backup rear notch (clear sightline below red dot)
    body.add(torus('darkSteel', 0.012, 0.0025, Math.PI * 2, 0, 0.052, -0.16, 0, 0, 0));
    body.add(box('redAccent', 0.0025, 0.006, 0.0025, 0, 0.05, -0.16));
    body.add(grip('polymer', 0.088, -0.032));
    const mag = curvedMag('parker', 0.022, 0.132, 0.038, -0.044, -0.03);
    mag.add(box('darkSteel', 0.024, 0.095, 0.007, 0, -0.096, -0.058, 0.22, 0, 0)); // spine rib
    mag.add(cyl('brass', 0.0036, 0.0036, 0.018, 6, 0, -0.044, -0.046, 0, 0, Math.PI / 2)); // top round glint
    const bolt = new T.Group();
    bolt.add(cyl('chrome', 0.007, 0.007, 0.03, 8, -0.026, 0.036, -0.14, 0, 0, Math.PI / 2));
    bolt.add(cyl('rubber', 0.0085, 0.0085, 0.01, 8, -0.039, 0.036, -0.14, 0, 0, Math.PI / 2));
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.016, -0.248], eject: [0.026, 0.02, 0.02], mag: [0, -0.032, -0.044], bolt: [-0.03, 0.036, -0.14], optic: [0, 0.068, 0.01], grip: [0, -0.085, 0.09], magMesh: mag, boltMesh: bolt });
  },

  mp7() {
    const { root, body, rig } = makeRig('mp7', 'smg_mp7_pdw_gripmag_foldvfg');
    // Compact boxy German PDW chassis with recessed side vents
    body.add(chamferBox('mattePoly', 0.042, 0.068, 0.30, 0, 0.018, -0.03, 0.004));
    body.add(rail(-0.16, 0.10, 0.056, 0.024, 0.032));
    body.add(ejectionPort(0.022, 0.024, 0.015, 0.052, 0.016, 1, 'darkSteel'));
    body.add(receiverPins(-0.075, 0.092, 0.0, 0.022, 'chrome'));
    body.add(triggerGuard(0.002, -0.014, 'polymer', 0.012));
    body.add(slingLoop(0.022, 0.01, 0.108, 'darkSteel'));
    body.add(box('voidBlack', 0.044, 0.012, 0.065, 0, 0.016, -0.13));
    body.add(tube('steel', 0.009, -0.18, -0.245, 0.022));
    body.add(flashHider('darkSteel', 0.0115, 0.032, -0.254, 0.022));
    // Fold-down ribbed vertical grip ahead of trigger
    body.add(chamferBox('polymer', 0.024, 0.10, 0.028, 0, -0.062, -0.115, 0.0025));
    for (let i = 0; i < 3; i++) body.add(box('rubber', 0.026, 0.008, 0.03, 0, -0.04 - i * 0.024, -0.115));
    // Twin wire telescoping stock
    body.add(box('steel', 0.007, 0.012, 0.19, -0.02, 0.008, 0.21));
    body.add(box('steel', 0.007, 0.012, 0.19, 0.02, 0.008, 0.21));
    body.add(chamferBox('rubber', 0.048, 0.082, 0.016, 0, -0.01, 0.308, 0.003));
    body.add(grip('polymer', 0.042, -0.018));
    body.add(ironSights(-0.15, 0.085, 0.066));
    // Magazine seated inside pistol grip!
    const mag = new T.Group();
    mag.add(box('parker', 0.02, 0.11, 0.036, 0, -0.128, 0.075, -0.14, 0, 0));
    mag.add(box('darkSteel', 0.024, 0.01, 0.042, 0, -0.184, 0.084, -0.14, 0, 0));
    const bolt = chamferBox('gunmetal', 0.024, 0.016, 0.032, 0, 0.036, 0.112, 0.002);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.27], eject: [0.026, 0.024, 0.015], mag: [0, -0.09, 0.068], bolt: [0, 0.036, 0.115], optic: [0, 0.064, -0.02], grip: [0, -0.078, 0.055], magMesh: mag, boltMesh: bolt });
  },

  uzi() {
    const { root, body, rig } = makeRig('uzi', 'smg_uzi_stamped_brick_underfold');
    // Boxy stamped-steel Israeli brick receiver with layered reinforcing ribs & top cover latch
    body.add(chamferBox('parker', 0.046, 0.068, 0.274, 0, 0.018, -0.01, 0.0032));
    body.add(chamferBox('gunmetal', 0.042, 0.01, 0.252, 0, 0.052, -0.006, 0.002));
    body.add(box('darkSteel', 0.05, 0.008, 0.242, 0, 0.032, -0.01));
    body.add(box('darkSteel', 0.05, 0.008, 0.242, 0, 0.004, -0.01));
    body.add(box('steel', 0.018, 0.008, 0.022, 0, 0.058, 0.104)); // top cover release latch
    // Ejection port with recessed bolt-carrier glint & brass chamber hint
    body.add(ejectionPort(0.024, 0.024, 0.004, 0.062, 0.022, 1, 'darkSteel'));
    body.add(box('chrome', 0.006, 0.014, 0.04, 0.0225, 0.024, 0.008));
    body.add(box('brass', 0.005, 0.008, 0.018, 0.0235, 0.022, -0.012));
    // Lower trigger housing, selector & grip safety bar
    body.add(chamferBox('darkSteel', 0.038, 0.018, 0.138, 0, -0.018, 0.03, 0.002));
    body.add(triggerGuard(-0.024, -0.014, 'darkSteel', 0.012));
    body.add(box('redAccent', 0.005, 0.005, 0.01, -0.021, -0.016, 0.022));
    body.add(box('darkSteel', 0.008, 0.01, 0.022, -0.022, -0.016, 0.036));
    body.add(receiverPins(-0.052, 0.092, -0.008, 0.025, 'steel'));
    // Fasteners: top-cover latch hex, rear windage slot screw, forend grip screws, stock hinge bolt, barrel-nut rivet
    body.add(fastener('hex', 'chrome', 0, 0.062, 0.104, 0, 0, 0, 0.0022, 0.0018));
    body.add(fastener('slot', 'chrome', 0.017, 0.06, 0.095, 0, 0, -Math.PI / 2, 0.0026, 0.0018));
    body.add(fastener('slot', 'darkSteel', 0.024, -0.026, -0.09, 0, 0, -Math.PI / 2, 0.0024, 0.0018));
    body.add(fastener('slot', 'darkSteel', -0.024, -0.026, -0.09, 0, 0, Math.PI / 2, 0.0024, 0.0018));
    body.add(fastener('hex', 'chrome', -0.026, -0.016, 0.118, 0, 0, Math.PI / 2, 0.0032, 0.002));
    body.add(fastener('rivet', 'chrome', 0.019, 0.022, -0.156, 0, 0, -Math.PI / 2, 0.0022, 0.0018));
    // Ribbed polymer forend handguard + side sling swivel
    body.add(chamferBox('mattePoly', 0.046, 0.034, 0.114, 0, -0.024, -0.09, 0.003));
    for (let i = 0; i < 6; i++) {
      body.add(box('polymer', 0.049, 0.022, 0.005, 0, -0.026, -0.132 + i * 0.016));
    }
    body.add(cyl('steel', 0.0055, 0.0055, 0.012, 8, -0.026, 0.006, -0.125, 0, 0, Math.PI / 2));
    // Ribbed barrel nut collar + perforated shroud sleeve + recessed bore
    body.add(tube('steel', 0.0115, -0.145, -0.285, 0.022));
    body.add(cyl('darkSteel', 0.018, 0.018, 0.028, 12, 0, 0.022, -0.156));
    for (let i = 0; i < 4; i++) {
      body.add(cyl('gunmetal', 0.0195, 0.0195, 0.004, 12, 0, 0.022, -0.147 - i * 0.006));
    }
    body.add(cyl('darkSteel', 0.015, 0.015, 0.048, 12, 0, 0.022, -0.194));
    for (let i = 0; i < 2; i++) {
      body.add(box('voidBlack', 0.032, 0.007, 0.012, 0, 0.022, -0.184 - i * 0.019));
    }
    body.add(cyl('darkSteel', 0.0135, 0.0135, 0.016, 12, 0, 0.022, -0.278));
    body.add(cyl('voidBlack', 0.0072, 0.0072, 0.009, 10, 0, 0.022, -0.286));
    // Dual-strut under-folding steel stock with locking hinge knuckle & ribbed buttplate
    body.add(cyl('steel', 0.011, 0.011, 0.05, 10, 0, -0.016, 0.118, 0, 0, Math.PI / 2));
    body.add(box('darkSteel', 0.009, 0.011, 0.21, -0.018, -0.02, 0.215));
    body.add(box('darkSteel', 0.009, 0.011, 0.21, 0.018, -0.02, 0.215));
    body.add(chamferBox('steel', 0.044, 0.072, 0.016, 0, -0.028, 0.317, 0.0025));
    for (let i = 0; i < 3; i++) body.add(box('voidBlack', 0.042, 0.004, 0.005, 0, -0.012 - i * 0.016, 0.324));
    // Pistol grip housing with textured rubber panels & rear grip safety bar
    body.add(chamferBox('mattePoly', 0.035, 0.118, 0.048, 0, -0.068, 0.02, 0.0025));
    body.add(chamferBox('rubber', 0.038, 0.088, 0.036, 0, -0.068, 0.018, 0.002));
    body.add(box('darkSteel', 0.016, 0.084, 0.01, 0, -0.068, 0.044)); // grip safety tang
    body.add(cyl('chrome', 0.003, 0.003, 0.04, 8, 0, -0.112, 0.038, 0, 0, Math.PI / 2));
    // Front winged sight hood & rear flip-aperture ears
    body.add(box('darkSteel', 0.005, 0.022, 0.016, -0.012, 0.06, -0.125));
    body.add(box('darkSteel', 0.005, 0.022, 0.016, 0.012, 0.06, -0.125));
    body.add(box('redAccent', 0.004, 0.014, 0.004, 0, 0.06, -0.125));
    body.add(box('darkSteel', 0.005, 0.022, 0.022, -0.014, 0.06, 0.095));
    body.add(box('darkSteel', 0.005, 0.022, 0.022, 0.014, 0.06, 0.095));
    body.add(box('darkSteel', 0.028, 0.008, 0.016, 0, 0.056, 0.095));
    // Extended 32rd stick mag with witness slots & brass round glint
    const mag = new T.Group();
    mag.add(chamferBox('steel', 0.023, 0.145, 0.037, 0, -0.156, 0.02, 0.002));
    for (let i = 0; i < 4; i++) {
      mag.add(cyl('brass', 0.0036, 0.0036, 0.025, 8, 0, -0.132 - i * 0.022, 0.024, 0, 0, Math.PI / 2));
    }
    mag.add(chamferBox('darkSteel', 0.028, 0.011, 0.043, 0, -0.228, 0.02, 0.002));
    // Slotted top cocking knob
    const bolt = new T.Group();
    bolt.add(chamferBox('gunmetal', 0.024, 0.016, 0.032, 0, 0.058, 0.01, 0.002));
    bolt.add(box('chrome', 0.026, 0.005, 0.014, 0, 0.066, 0.01));
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.29], eject: [0.028, 0.024, 0.0], mag: [0, -0.115, 0.02], bolt: [0, 0.058, 0.01], optic: [0, 0.06, 0.01], grip: [0, -0.08, 0.025], magMesh: mag, boltMesh: bolt });
  },

  p90() {
    const { root, body, rig } = makeRig('p90', 'smg_p90_thumbhole_top_horizontal_mag');
    // Sculpted futuristic Belgian thumbhole bullpup chassis with beveled molding ribs
    body.add(ext('mattePoly', 0.056, [-0.21, 0.038, 0.24, 0.038, 0.26, -0.085, 0.14, -0.095, 0.05, -0.085, 0.01, -0.022, -0.05, -0.022, -0.08, -0.092, -0.17, -0.092, -0.22, -0.015]));
    body.add(chamferBox('polymer', 0.06, 0.014, 0.16, 0, -0.005, 0.09, 0.002));
    body.add(chamferBox('polymer', 0.06, 0.012, 0.12, 0, -0.038, -0.125, 0.002));
    // Textured rubber thumbhole grip & buttpad with recessed mounting screws
    body.add(chamferBox('rubber', 0.058, 0.062, 0.042, 0, -0.056, -0.095, 0.003));
    body.add(chamferBox('rubber', 0.06, 0.12, 0.02, 0, -0.024, 0.258, 0.003));
    body.add(cyl('steel', 0.0035, 0.0035, 0.008, 8, -0.016, 0.01, 0.267));
    body.add(cyl('steel', 0.0035, 0.0035, 0.008, 8, 0.016, -0.058, 0.267));
    // Recessed brass ejection chute at bottom heel + rear sling bar
    body.add(chamferBox('darkSteel', 0.036, 0.014, 0.052, 0, -0.092, 0.14, 0.002));
    body.add(box('voidBlack', 0.026, 0.01, 0.04, 0, -0.096, 0.14));
    body.add(box('steel', 0.006, 0.026, 0.012, -0.032, -0.018, 0.21));
    body.add(receiverPins(-0.14, 0.17, 0.018, 0.0295, 'steel'));
    body.add(triggerGuard(-0.082, -0.018, 'polymer', 0.012));
    body.add(box('redAccent', 0.01, 0.006, 0.012, 0, -0.048, -0.052)); // fire selector roller
    // Dual side accessory Picatinny rails + compact right-rail laser pod
    body.add(box('darkSteel', 0.008, 0.016, 0.085, 0.032, 0.016, -0.145));
    body.add(box('darkSteel', 0.008, 0.016, 0.085, -0.032, 0.016, -0.145));
    body.add(chamferBox('darkSteel', 0.018, 0.022, 0.054, 0.042, 0.016, -0.145, 0.002));
    body.add(cyl('redAccent', 0.004, 0.004, 0.006, 8, 0.042, 0.016, -0.173));
    // Reinforced open-frame dual-post carry sight arch (transparent opticLens + glowing ringdot!)
    body.add(chamferBox('darkSteel', 0.007, 0.046, 0.068, -0.017, 0.072, -0.14, 0.0018));
    body.add(chamferBox('darkSteel', 0.007, 0.046, 0.068, 0.017, 0.072, -0.14, 0.0018));
    body.add(chamferBox('darkSteel', 0.04, 0.009, 0.068, 0, 0.095, -0.14, 0.0018));
    body.add(chamferBox('darkSteel', 0.04, 0.009, 0.068, 0, 0.052, -0.14, 0.0018));
    body.add(cyl('steel', 0.0045, 0.0045, 0.008, 8, 0.023, 0.074, -0.14, 0, 0, Math.PI / 2)); // windage dial
    body.add(rail(-0.185, -0.09, 0.099, 0.022, 0.03));
    const p90Lens = box('opticLens', 0.026, 0.03, 0.0022, 0, 0.073, -0.142);
    p90Lens.userData.isOpticLens = true;
    p90Lens.renderOrder = 4;
    body.add(p90Lens);
    body.add(reticleDot(0, 0.073, -0.135, 0.014, 'ringdot', '#ff2d1f'));
    // Fasteners: optic arch rail hex clamps, side rail torx screws, feed-lip rivets, buttplate slot screws
    for (const az of [-0.168, -0.112]) {
      body.add(fastener('hex', 'chrome', 0.021, 0.052, az, 0, 0, -Math.PI / 2, 0.0024, 0.0018));
      body.add(fastener('torx', 'steel', 0.0365, 0.016, az, 0, 0, -Math.PI / 2, 0.0022, 0.0016));
      body.add(fastener('torx', 'steel', -0.0365, 0.016, az, 0, 0, Math.PI / 2, 0.0022, 0.0016));
    }
    body.add(fastener('rivet', 'chrome', 0.029, 0.038, 0.14, 0, 0, -Math.PI / 2, 0.0022, 0.0018));
    body.add(fastener('rivet', 'chrome', -0.029, 0.038, 0.14, 0, 0, Math.PI / 2, 0.0022, 0.0018));
    body.add(fastener('slot', 'chrome', -0.016, 0.01, 0.2685, Math.PI / 2, 0, 0, 0.0028, 0.0018));
    body.add(fastener('slot', 'chrome', 0.016, -0.058, 0.2685, Math.PI / 2, 0, 0, 0.0028, 0.0018));
    // Threaded muzzle collar & slotted birdcage brake
    body.add(tube('steel', 0.0115, -0.2, -0.275, 0.012));
    body.add(cyl('gunmetal', 0.015, 0.015, 0.014, 12, 0, 0.012, -0.228));
    body.add(muzzleBrake('darkSteel', 0.0145, 0.038, -0.276, 0.012, 0, 1));
    // Signature HORIZONTAL translucent top-mounted 50rd magazine with feed ramp & 8 brass 5.7x28mm rounds
    const mag = new T.Group();
    mag.add(chamferBox('transMag', 0.044, 0.029, 0.288, 0, 0.052, 0.055, 0.002));
    mag.add(chamferBox('mattePoly', 0.046, 0.03, 0.03, 0, 0.052, 0.188, 0.002));
    mag.add(chamferBox('darkSteel', 0.046, 0.014, 0.024, 0, 0.052, -0.082, 0.002));
    mag.add(box('polymer', 0.048, 0.007, 0.018, 0, 0.052, 0.012)); // feed-ramp rib
    for (let i = 0; i < 8; i++) {
      mag.add(cyl('brass', 0.0038, 0.0038, 0.036, 8, 0, 0.051, -0.06 + i * 0.031, 0, 0, Math.PI / 2));
    }
    // Ambidextrous left/right charging sliders
    const bolt = new T.Group();
    bolt.add(chamferBox('gunmetal', 0.014, 0.016, 0.032, -0.033, 0.014, -0.12, 0.002));
    bolt.add(chamferBox('gunmetal', 0.012, 0.016, 0.03, 0.031, 0.014, -0.12, 0.002));
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.012, -0.295], eject: [0, -0.095, 0.14], mag: [0, 0.052, 0.055], bolt: [-0.034, 0.014, -0.12], optic: [0, 0.073, -0.14], grip: [0, -0.07, -0.09], magMesh: mag, boltMesh: bolt });
  },

  vector() {
    const { root, body, rig } = makeRig('vector', 'smg_vector_kriss_recoilblock_angledmag');
    // Unmistakable KRISS downward-swept recoil mitigation housing
    body.add(ext('mattePoly', 0.05, [-0.19, 0.046, 0.14, 0.046, 0.14, -0.025, 0.01, -0.035, -0.05, -0.135, -0.165, -0.115, -0.195, -0.01]));
    body.add(rail(-0.18, 0.12, 0.05, 0.024, 0.034));
    body.add(ejectionPort(0.026, 0.024, -0.02, 0.054, 0.018, 1, 'darkSteel'));
    body.add(receiverPins(-0.08, 0.07, -0.018, 0.026, 'chrome'));
    body.add(triggerGuard(0.044, -0.024, 'polymer', 0.012));
    body.add(box('darkSteel', 0.052, 0.03, 0.042, 0, -0.056, -0.16)); // lower rail/light cap
    body.add(tube('steel', 0.012, -0.18, -0.26, 0.024));
    body.add(suppressorCan('darkSteel', 0.019, -0.23, -0.352, 0.024));
    // Skeletonized side-folding stock
    body.add(chamferBox('polymer', 0.024, 0.018, 0.22, 0, 0.024, 0.25, 0.002));
    body.add(chamferBox('polymer', 0.024, 0.018, 0.22, 0, -0.024, 0.25, 0.002));
    body.add(chamferBox('rubber', 0.036, 0.098, 0.02, 0, 0, 0.365, 0.003));
    body.add(slingLoop(0.026, 0.012, 0.135, 'darkSteel'));
    body.add(grip('polymer', 0.095, -0.026));
    body.add(ironSights(-0.17, 0.095, 0.062));
    // Forward-angled Glock-style stick mag inside front block
    const mag = new T.Group();
    mag.add(box('parker', 0.022, 0.16, 0.034, 0, -0.155, -0.105, -0.22, 0, 0));
    mag.add(box('darkSteel', 0.026, 0.01, 0.04, 0, -0.232, -0.088, -0.22, 0, 0));
    const bolt = box('chrome', 0.012, 0.024, 0.038, -0.03, 0.018, -0.08);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.024, -0.355], eject: [0.028, 0.024, -0.02], mag: [0, -0.115, -0.1], bolt: [-0.032, 0.018, -0.08], optic: [0, 0.056, 0.0], grip: [0, -0.082, 0.1], magMesh: mag, boltMesh: bolt });
  },

  ump45() {
    const { root, body, rig } = makeRig('ump45', 'smg_ump45_blocky_straightstick_sidefold');
    // Layered HK polymer upper/lower with chamfered shoulder ribs & side picatinny rails
    body.add(chamferBox('polymer', 0.048, 0.068, 0.32, 0, 0.016, -0.02, 0.004));
    body.add(chamferBox('mattePoly', 0.044, 0.03, 0.21, 0, -0.014, 0.02, 0.003));
    body.add(box('darkSteel', 0.05, 0.005, 0.24, 0, -0.001, -0.01)); // upper/lower seam band
    body.add(rail(-0.16, 0.12, 0.054, 0.026, 0.034));
    // Compact transparent CoD-style ring-dot reflex optic (zero blocking!)
    body.add(reflexOptic(-0.01, 0.074, 'darkSteel', 0.024, 0.018, 'ringdot'));
    body.add(ejectionPort(0.025, 0.022, 0.01, 0.056, 0.018, 1, 'darkSteel'));
    body.add(magRelease(0.025, -0.022, -0.03, 'darkSteel'));
    body.add(receiverPins(-0.078, 0.098, -0.01, 0.026, 'chrome'));
    body.add(box('redAccent', 0.006, 0.004, 0.012, -0.024, -0.008, 0.078)); // selector pictograph
    body.add(triggerGuard(0.05, -0.022, 'polymer', 0.012));
    body.add(slingLoop(0.026, 0.008, 0.132, 'darkSteel'));
    // Left-side charging handle slot + forend vents + side accessory rails
    body.add(box('voidBlack', 0.006, 0.009, 0.095, -0.024, 0.034, -0.14));
    for (let i = 0; i < 3; i++) body.add(box('voidBlack', 0.05, 0.014, 0.026, 0, 0.016, -0.1 - i * 0.036));
    for (const s of [-1, 1]) {
      body.add(box('darkSteel', 0.007, 0.014, 0.09, s * 0.026, 0.012, -0.13));
    }
    body.add(tube('steel', 0.0115, -0.18, -0.3, 0.018, 0, 12));
    body.add(muzzleBrake('darkSteel', 0.0155, 0.034, -0.312, 0.018, 0, 2));
    // Stub angled grip under forend with lower rail collar
    body.add(box('darkSteel', 0.024, 0.008, 0.075, 0, -0.02, -0.145));
    body.add(chamferBox('mattePoly', 0.026, 0.065, 0.032, 0, -0.044, -0.145, 0.002, 0.25, 0, 0));
    body.add(box('rubber', 0.028, 0.046, 0.008, 0, -0.044, -0.132, 0.25, 0, 0));
    // Chunky HK skeleton stock with hinge block & cheek ridge
    body.add(chamferBox('darkSteel', 0.036, 0.056, 0.022, 0, 0.002, 0.138, 0.002));
    body.add(cyl('chrome', 0.005, 0.005, 0.06, 8, -0.018, 0.002, 0.138, 0, 0, 0));
    body.add(chamferBox('polymer', 0.022, 0.018, 0.21, 0, 0.028, 0.24, 0.002));
    body.add(chamferBox('polymer', 0.022, 0.018, 0.21, 0, -0.028, 0.24, 0.002));
    body.add(chamferBox('rubber', 0.038, 0.098, 0.022, 0, 0, 0.352, 0.003));
    body.add(grip('polymer', 0.104, -0.03));
    // Low backup front sight post (keeps red-dot sight picture spotless)
    body.add(box('darkSteel', 0.018, 0.01, 0.014, 0, 0.06, -0.16));
    // Iconic STRAIGHT vertical .45 ACP stick mag with ribs, floorplate & brass witness glints
    const mag = new T.Group();
    mag.add(chamferBox('mattePoly', 0.024, 0.195, 0.042, 0, -0.118, -0.055, 0.002));
    for (let i = 0; i < 3; i++) mag.add(box('darkSteel', 0.026, 0.004, 0.044, 0, -0.08 - i * 0.042, -0.055));
    mag.add(box('darkSteel', 0.028, 0.012, 0.048, 0, -0.216, -0.055));
    mag.add(box('brass', 0.005, 0.062, 0.01, 0.012, -0.115, -0.055)); // witness window glints
    const bolt = new T.Group();
    bolt.add(cyl('chrome', 0.008, 0.008, 0.03, 8, -0.03, 0.034, -0.16, 0, 0, Math.PI / 2));
    bolt.add(cyl('rubber', 0.009, 0.009, 0.01, 8, -0.042, 0.034, -0.16, 0, 0, Math.PI / 2));
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.018, -0.33], eject: [0.028, 0.02, 0.01], mag: [0, -0.045, -0.055], bolt: [-0.032, 0.034, -0.16], optic: [0, 0.074, -0.01], grip: [0, -0.088, 0.108], magMesh: mag, boltMesh: bolt });
  },

  skorpion() {
    const { root, body, rig } = makeRig('skorpion', 'smg_skorpion_vz61_topwire_curved');
    body.add(chamferBox('parker', 0.036, 0.048, 0.22, 0, 0.012, 0.01, 0.003));
    body.add(ejectionPort(0.0, 0.036, 0.02, 0.048, 0.012, 1, 'darkSteel'));
    body.add(triggerGuard(0.042, -0.014, 'darkSteel', 0.01));
    body.add(receiverPins(-0.042, 0.075, -0.004, 0.019, 'chrome'));
    body.add(tube('steel', 0.011, -0.1, -0.19, 0.018));
    body.add(cyl('darkSteel', 0.015, 0.015, 0.026, 10, 0, 0.018, -0.195));
    body.add(cyl('voidBlack', 0.006, 0.006, 0.008, 8, 0, 0.018, -0.207));
    // Signature top-folded wire stock hovering above upper receiver
    body.add(tube('steel', 0.004, -0.11, 0.13, 0.048, -0.014));
    body.add(tube('steel', 0.004, -0.11, 0.13, 0.048, 0.014));
    body.add(chamferBox('steel', 0.036, 0.006, 0.042, 0, 0.048, -0.11, 0.001));
    body.add(grip('wood', 0.095, -0.022));
    // Strongly forward-curved skinny mag
    const mag = new T.Group();
    mag.add(ext('darkSteel', 0.018, [-0.042, -0.014, -0.012, -0.014, -0.024, -0.085, -0.068, -0.155, -0.095, -0.145, -0.056, -0.075]));
    mag.add(box('steel', 0.022, 0.008, 0.032, 0, -0.152, -0.082, 0.35, 0, 0));
    const bolt = cyl('chrome', 0.007, 0.007, 0.044, 8, 0, 0.016, 0.02, 0, 0, Math.PI / 2);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.018, -0.21], eject: [0, 0.042, 0.02], mag: [0, -0.02, -0.028], bolt: [0.026, 0.016, 0.02], optic: [0, 0.052, 0.02], grip: [0, -0.078, 0.095], magMesh: mag, boltMesh: bolt });
  },

  pp19_bizon() {
    const { root, body, rig } = makeRig('pp19_bizon', 'smg_bizon_helical_drum_trianglefold');
    // AK-lineage compact receiver with stamped dust cover
    body.add(chamferBox('steel', 0.042, 0.054, 0.23, 0, 0.002, 0.02, 0.003));
    body.add(chamferBox('darkSteel', 0.04, 0.024, 0.22, 0, 0.034, 0.02, 0.003));
    body.add(ejectionPort(0.022, 0.022, 0.01, 0.062, 0.016, 1, 'darkSteel'));
    body.add(box('steel', 0.006, 0.014, 0.078, 0.023, 0.006, 0.038, 0.08, 0, 0)); // AK selector lever
    body.add(receiverPins(-0.07, 0.096, -0.01, 0.022, 'chrome'));
    body.add(triggerGuard(0.05, -0.026, 'darkSteel', 0.012));
    body.add(slingLoop(-0.024, 0.008, 0.125, 'darkSteel'));
    body.add(tube('steel', 0.011, -0.1, -0.34, 0.018));
    body.add(flashHider('darkSteel', 0.015, 0.036, -0.356, 0.018));
    // Triangle folding stock
    body.add(box('darkSteel', 0.012, 0.012, 0.21, 0, 0.022, 0.24));
    body.add(box('darkSteel', 0.012, 0.012, 0.21, 0, -0.034, 0.24, 0.19, 0, 0));
    body.add(chamferBox('darkSteel', 0.024, 0.096, 0.016, 0, -0.008, 0.342, 0.002));
    body.add(grip('polymer', 0.102, -0.028));
    body.add(ironSights(-0.30, -0.04, 0.054));
    // Signature horizontal cylindrical helical drum magazine under the barrel!
    const mag = new T.Group();
    mag.add(cyl('parker', 0.032, 0.032, 0.235, 16, 0, -0.03, -0.195));
    mag.add(cyl('darkSteel', 0.034, 0.034, 0.014, 16, 0, -0.03, -0.312));
    for (let i = 0; i < 6; i++) mag.add(torus('steel', 0.033, 0.003, Math.PI * 2, 0, -0.03, -0.10 - i * 0.038, 0, 0, 0));
    const bolt = box('chrome', 0.026, 0.012, 0.062, 0.03, 0.024, 0.01);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.018, -0.375], eject: [0.028, 0.024, 0.015], mag: [0, -0.03, -0.195], bolt: [0.032, 0.024, 0.01], optic: [0, 0.052, 0.02], grip: [0, -0.086, 0.106], magMesh: mag, boltMesh: bolt });
  },

  mac10() {
    const { root, body, rig } = makeRig('mac10', 'smg_mac10_stamped_box_straploop');
    body.add(chamferBox('parker', 0.044, 0.062, 0.22, 0, 0.016, 0.0, 0.003));
    body.add(chamferBox('darkSteel', 0.04, 0.026, 0.18, 0, -0.024, 0.01, 0.002));
    body.add(ejectionPort(0.023, 0.022, 0.01, 0.048, 0.018, 1, 'darkSteel'));
    body.add(triggerGuard(-0.024, -0.018, 'darkSteel', 0.012));
    body.add(receiverPins(-0.068, 0.072, -0.012, 0.022, 'steel'));
    body.add(tube('steel', 0.012, -0.11, -0.18, 0.018));
    body.add(cyl('voidBlack', 0.007, 0.007, 0.008, 8, 0, 0.018, -0.182));
    // Front fabric strap hang loop + steel swivel
    body.add(box('tan', 0.016, 0.095, 0.008, 0, -0.065, -0.135));
    body.add(torus('steel', 0.012, 0.0025, Math.PI * 2, 0, -0.016, -0.135, 0, Math.PI / 2, 0));
    // Wire telescoping rear stock
    body.add(tube('steel', 0.005, 0.11, 0.26, 0.014, -0.02));
    body.add(tube('steel', 0.005, 0.11, 0.26, 0.014, 0.02));
    body.add(chamferBox('steel', 0.048, 0.056, 0.01, 0, 0.014, 0.265, 0.002));
    body.add(box('mattePoly', 0.032, 0.112, 0.046, 0, -0.072, 0.025));
    const mag = new T.Group();
    mag.add(box('steel', 0.02, 0.165, 0.034, 0, -0.162, 0.025));
    mag.add(box('darkSteel', 0.024, 0.009, 0.038, 0, -0.246, 0.025));
    const bolt = cyl('darkSteel', 0.01, 0.01, 0.024, 8, 0, 0.058, 0.01, 0, 0, 0);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.018, -0.185], eject: [0.026, 0.022, 0.01], mag: [0, -0.11, 0.025], bolt: [0, 0.058, 0.01], optic: [0, 0.052, 0.01], grip: [0, -0.082, 0.028], magMesh: mag, boltMesh: bolt });
  },

  ppsh41() {
    const { root, body, rig } = makeRig('ppsh41', 'smg_ppsh41_woodstock_perforated_drum');
    // Classic curved Soviet wooden stock + steel buttplate
    body.add(ext('wood', 0.042, [-0.11, 0.012, 0.14, 0.008, 0.36, -0.038, 0.36, -0.12, 0.14, -0.045, -0.11, -0.03]));
    body.add(box('steel', 0.044, 0.084, 0.008, 0, -0.079, 0.364));
    body.add(triggerGuard(0.085, -0.038, 'darkSteel', 0.012));
    body.add(slingLoop(-0.022, -0.068, 0.31, 'steel'));
    // Perforated cylindrical steel barrel jacket with slanted compensator brake
    body.add(tube('darkSteel', 0.022, -0.04, -0.44, 0.024, 0, 14));
    for (let i = 0; i < 6; i++) body.add(box('voidBlack', 0.046, 0.01, 0.024, 0, 0.024, -0.14 - i * 0.045));
    body.add(chamferBox('steel', 0.046, 0.024, 0.042, 0, 0.026, -0.445, 0.002, 0.3, 0, 0));
    body.add(cyl('voidBlack', 0.009, 0.009, 0.012, 8, 0, 0.024, -0.456));
    body.add(ironSights(-0.42, 0.02, 0.054));
    // Huge signature circular 71rd drum magazine with radial ribs!
    const mag = new T.Group();
    mag.add(cyl('parker', 0.072, 0.072, 0.042, 20, 0, -0.068, -0.07));
    mag.add(cyl('darkSteel', 0.024, 0.024, 0.048, 12, 0, -0.068, -0.07));
    mag.add(torus('steel', 0.052, 0.0035, Math.PI * 2, 0, -0.068, -0.092, 0, 0, 0));
    const bolt = cyl('chrome', 0.008, 0.008, 0.034, 8, 0.03, 0.024, 0.02, 0, 0, Math.PI / 2);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.024, -0.465], eject: [0, 0.046, 0.01], mag: [0, -0.068, -0.07], bolt: [0.034, 0.024, 0.02], optic: [0, 0.05, 0.02], grip: [0, -0.052, 0.14], magMesh: mag, boltMesh: bolt });
  },

  thompson() {
    const { root, body, rig } = makeRig('thompson', 'smg_thompson_finned_wood_drum');
    // Heavy squared Chicago typewriter receiver + carved walnut stock
    body.add(chamferBox('darkSteel', 0.044, 0.052, 0.28, 0, 0.02, 0.0, 0.003));
    body.add(ejectionPort(0.023, 0.024, 0.005, 0.06, 0.018, 1, 'darkSteel'));
    body.add(triggerGuard(0.068, -0.018, 'darkSteel', 0.012));
    body.add(receiverPins(-0.078, 0.102, 0.004, 0.023, 'brass'));
    body.add(ext('walnut', 0.04, [0.138, 0.004, 0.38, -0.048, 0.38, -0.145, 0.138, -0.038]));
    body.add(box('steel', 0.042, 0.098, 0.008, 0, -0.096, 0.384)); // buttplate
    body.add(chamferBox('walnut', 0.04, 0.04, 0.16, 0, -0.016, -0.22, 0.003));
    body.add(slingLoop(0.022, -0.072, 0.32, 'brass'));
    // Finned ribbed barrel jacket + Cutts compensator
    body.add(tube('steel', 0.013, -0.14, -0.46, 0.022));
    for (let i = 0; i < 8; i++) body.add(torus('darkSteel', 0.016, 0.003, Math.PI * 2, 0, 0.022, -0.17 - i * 0.025, 0, 0, 0));
    body.add(chamferBox('darkSteel', 0.024, 0.028, 0.056, 0, 0.024, -0.47, 0.002));
    body.add(box('voidBlack', 0.026, 0.008, 0.024, 0, 0.032, -0.47));
    body.add(cyl('voidBlack', 0.007, 0.007, 0.008, 8, 0, 0.022, -0.496));
    body.add(grip('walnut', 0.115, -0.024));
    body.add(ironSights(-0.46, 0.085, 0.056));
    // Iconic radial-ribbed circular drum magazine
    const mag = new T.Group();
    mag.add(cyl('darkSteel', 0.078, 0.078, 0.046, 20, 0, -0.074, -0.088));
    mag.add(torus('steel', 0.052, 0.005, Math.PI * 2, 0, -0.074, -0.112, 0, 0, 0));
    mag.add(torus('steel', 0.052, 0.005, Math.PI * 2, 0, -0.074, -0.064, 0, 0, 0));
    mag.add(cyl('chrome', 0.018, 0.018, 0.052, 10, 0, -0.074, -0.088));
    // Top-mounted Thompson actuator knob
    const bolt = cyl('chrome', 0.011, 0.011, 0.028, 8, 0, 0.058, 0.02, 0, 0, 0);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.498], eject: [0.028, 0.026, 0.01], mag: [0, -0.074, -0.088], bolt: [0, 0.058, 0.02], optic: [0, 0.054, 0.02], grip: [0, -0.085, 0.118], magMesh: mag, boltMesh: bolt });
  },

  cx9() {
    const { root, body, rig } = makeRig('cx9', 'smg_cx9_scorpion_evo_angled');
    body.add(chamferBox('polymer', 0.046, 0.062, 0.34, 0, 0.016, -0.03, 0.004));
    body.add(rail(-0.18, 0.12, 0.05, 0.024, 0.034));
    body.add(ejectionPort(0.024, 0.022, 0.02, 0.054, 0.016, 1, 'darkSteel'));
    body.add(magRelease(0.024, -0.024, -0.02, 'darkSteel'));
    body.add(receiverPins(-0.085, 0.1, -0.008, 0.024, 'chrome'));
    body.add(triggerGuard(0.052, -0.024, 'polymer', 0.012));
    body.add(slingLoop(0.025, 0.008, 0.135, 'darkSteel'));
    for (let i = 0; i < 4; i++) body.add(box('voidBlack', 0.048, 0.014, 0.024, 0, 0.014, -0.11 - i * 0.036));
    body.add(tube('steel', 0.011, -0.2, -0.312, 0.018));
    body.add(muzzleBrake('darkSteel', 0.014, 0.032, -0.324, 0.018, 0, 1));
    // Tall swept Scorpion Evo cheek stock
    body.add(ext('mattePoly', 0.036, [0.135, 0.038, 0.33, 0.018, 0.33, -0.082, 0.22, -0.048, 0.135, -0.015]));
    body.add(chamferBox('rubber', 0.038, 0.104, 0.018, 0, -0.03, 0.338, 0.003));
    body.add(grip('polymer', 0.102, -0.032));
    body.add(ironSights(-0.175, 0.105, 0.062));
    const mag = curvedMag('transMag', 0.023, 0.168, 0.044, -0.042, -0.03);
    const bolt = box('chrome', 0.022, 0.012, 0.028, -0.03, 0.026, -0.145);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.018, -0.34], eject: [0.028, 0.022, 0.02], mag: [0, -0.032, -0.042], bolt: [-0.032, 0.026, -0.145], optic: [0, 0.056, 0.0], grip: [0, -0.085, 0.106], magMesh: mag, boltMesh: bolt });
  },

  lc10() {
    const { root, body, rig } = makeRig('lc10', 'smg_lc10_compact_shroud_cantedmag');
    body.add(chamferBox('gunmetal', 0.042, 0.058, 0.31, 0, 0.018, -0.02, 0.004));
    body.add(rail(-0.15, 0.11, 0.052, 0.024, 0.03));
    body.add(ejectionPort(0.022, 0.022, 0.015, 0.05, 0.016, 1, 'darkSteel'));
    body.add(magRelease(0.022, -0.022, -0.03, 'darkSteel'));
    body.add(receiverPins(-0.072, 0.09, -0.006, 0.022, 'chrome'));
    body.add(triggerGuard(0.046, -0.022, 'mattePoly', 0.012));
    body.add(chamferBox('darkSteel', 0.038, 0.042, 0.14, 0, 0.014, -0.22, 0.003));
    for (let i = 0; i < 3; i++) body.add(box('voidBlack', 0.041, 0.012, 0.022, 0, 0.014, -0.175 - i * 0.04));
    body.add(tube('steel', 0.01, -0.28, -0.326, 0.018));
    body.add(flashHider('darkSteel', 0.012, 0.028, -0.336, 0.018));
    // Minimal telescoping PDW bars
    body.add(tube('titanium', 0.006, 0.13, 0.3, 0.016, -0.018));
    body.add(tube('titanium', 0.006, 0.13, 0.3, 0.016, 0.018));
    body.add(chamferBox('rubber', 0.042, 0.082, 0.016, 0, 0.004, 0.308, 0.003));
    body.add(grip('mattePoly', 0.092, -0.028));
    body.add(ironSights(-0.24, 0.095, 0.062));
    // Slightly forward-canted slim SMG stick mag
    const mag = new T.Group();
    mag.add(box('steel', 0.021, 0.165, 0.038, 0, -0.112, -0.055, -0.1, 0, 0));
    mag.add(box('darkSteel', 0.025, 0.01, 0.042, 0, -0.194, -0.046, -0.1, 0, 0));
    const bolt = cyl('chrome', 0.007, 0.007, 0.028, 8, -0.028, 0.022, -0.06, 0, 0, Math.PI / 2);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.018, -0.348], eject: [0.026, 0.022, 0.015], mag: [0, -0.036, -0.055], bolt: [-0.03, 0.022, -0.06], optic: [0, 0.058, 0.0], grip: [0, -0.082, 0.096], magMesh: mag, boltMesh: bolt });
  },
};
