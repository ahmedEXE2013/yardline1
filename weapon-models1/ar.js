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
    // Chunky monolithic extruded aluminum FDE upper
    body.add(box('fde', 0.052, 0.072, 0.45, 0, 0.02, -0.09));
    body.add(box('tan', 0.048, 0.036, 0.25, 0, -0.03, 0.02));
    body.add(rail(-0.30, 0.12, 0.06, 0.028, 0.042));
    body.add(ejectionPort(0.0265, 0.022, 0.02, 0.062, 0.018, 1, 'darkSteel'));
    body.add(magRelease(0.025, -0.028, -0.02, 'darkSteel'));
    body.add(receiverPins(-0.088, 0.105, -0.018, 0.0255, 'screwMat'));
    body.add(triggerGuard(0.062, -0.046, 'mattePoly', 0.012));
    // P90-style open-frame dual-post carry sight reflex optic mounted on monolithic rail (eye-relief z=-0.025, axis y=0.092)
    const opticGrp = new T.Group();
    opticGrp.name = 'scarh_p90_optic';
    opticGrp.add(chamferBox('darkSteel', 0.038, 0.011, 0.074, 0, 0.068, -0.025, 0.0018)); // rail clamp base
    opticGrp.add(chamferBox('darkSteel', 0.007, 0.048, 0.068, -0.017, 0.092, -0.025, 0.0018)); // left arch post
    opticGrp.add(chamferBox('darkSteel', 0.007, 0.048, 0.068, 0.017, 0.092, -0.025, 0.0018));  // right arch post
    opticGrp.add(chamferBox('darkSteel', 0.042, 0.009, 0.068, 0, 0.115, -0.025, 0.0018));     // top protective bridge
    opticGrp.add(cyl('screwMat', 0.0046, 0.0046, 0.009, 10, 0.024, 0.092, -0.025, 0, 0, Math.PI / 2)); // windage turret
    opticGrp.add(cyl('brass', 0.0038, 0.0038, 0.004, 10, 0.0285, 0.092, -0.025, 0, 0, Math.PI / 2));   // windage zero cap
    opticGrp.add(cyl('screwMat', 0.0048, 0.0048, 0.008, 10, 0, 0.123, -0.025)); // elevation turret
    opticGrp.add(cyl('brass', 0.0038, 0.0038, 0.003, 10, 0, 0.1275, -0.025));   // elevation zero cap
    // Optic mount hex clamp bolts & rear housing torx fasteners (screwMat)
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
      _ownedTex: null, // shared cached reticle CanvasTexture owned by primitives.js reticle cache
    };
    opticGrp.add(scarReticle);
    body.add(opticGrp);
    // Fasteners: rail hex screws, barrel clamp torx bolts, gas-block cross pins, brass deflector rivet, stock hinge slot bolt, cheek-riser lock screw
    for (const rz of [-0.26, -0.14, 0.08]) {
      body.add(fastener('hex', 'screwMat', 0, 0.0645, rz, 0, 0, 0, 0.0024, 0.0018));
    }
    for (const bz of [-0.25, -0.20, -0.15]) {
      body.add(fastener('torx', 'screwMat', 0.027, 0.02, bz, 0, 0, -Math.PI / 2, 0.003, 0.0022));
      body.add(fastener('torx', 'screwMat', -0.027, 0.02, bz, 0, 0, Math.PI / 2, 0.003, 0.0022));
    }
    body.add(fastener('rivet', 'screwMat', 0.027, 0.016, 0.060, 0, 0, -Math.PI / 2, 0.0022, 0.0018)); // brass deflector pin
    body.add(fastener('rivet', 'screwMat', -0.0255, -0.028, -0.020, 0, 0, Math.PI / 2, 0.0022, 0.0018)); // mag-well latch pin
    body.add(fastener('slot', 'screwMat', -0.025, 0.006, 0.135, 0, 0, Math.PI / 2, 0.0036, 0.0024));
    body.add(fastener('hex', 'screwMat', 0.024, 0.046, 0.205, 0, 0, -Math.PI / 2, 0.0026, 0.002));
    // Side vents + lower rail + heavy fluted barrel with thermal heat-tinted collar & gas block
    for (let i = 0; i < 4; i++) body.add(box('voidBlack', 0.055, 0.018, 0.03, 0, 0.018, -0.15 - i * 0.042));
    body.add(box('darkSteel', 0.026, 0.012, 0.18, 0, -0.02, -0.21));
    body.add(tube('steel', 0.012, -0.31, -0.56, 0.022));
    body.add(tube('copper', 0.0132, -0.33, -0.42, 0.022)); // subtle thermal heat-tinted barrel zone
    body.add(box('darkSteel', 0.024, 0.034, 0.042, 0, 0.026, -0.345)); // adjustable gas block
    body.add(fastener('hex', 'screwMat', 0.013, 0.026, -0.345, 0, 0, -Math.PI / 2, 0.0022, 0.0018));
    body.add(fastener('hex', 'screwMat', -0.013, 0.026, -0.345, 0, 0, Math.PI / 2, 0.0022, 0.0018));
    body.add(box('darkSteel', 0.028, 0.032, 0.045, 0, 0.022, -0.565));
    // Iconic chunky UGG boot cheek-riser stock
    body.add(box('fde', 0.044, 0.092, 0.16, 0, -0.01, 0.215));
    body.add(box('tan', 0.046, 0.034, 0.12, 0, 0.046, 0.205));
    body.add(box('fde', 0.048, 0.118, 0.065, 0, -0.02, 0.325));
    body.add(box('rubber', 0.046, 0.124, 0.02, 0, -0.02, 0.362));
    body.add(fastener('slot', 'screwMat', -0.012, 0.02, 0.372, Math.PI / 2, 0, 0, 0.0028, 0.002));
    body.add(fastener('slot', 'screwMat', 0.012, -0.06, 0.372, Math.PI / 2, 0, 0, 0.0028, 0.002));
    body.add(arGrip('mattePoly', 0.118, -0.038));
    body.add(ironSights(-0.295, 0.105, 0.072));
    // Straight heavy 7.62 steel magazine with reinforced floorplate & baseplate pin
    const mag = new T.Group();
    mag.add(box('tan', 0.03, 0.168, 0.064, 0, -0.118, -0.048));
    mag.add(box('darkSteel', 0.034, 0.01, 0.07, 0, -0.205, -0.048));
    mag.add(fastener('rivet', 'screwMat', 0.018, -0.198, -0.048, 0, 0, -Math.PI / 2, 0.002, 0.0016));
    // Side reciprocating charging handle
    const bolt = new T.Group();
    bolt.add(box('darkSteel', 0.028, 0.012, 0.022, -0.034, 0.026, -0.105));
    bolt.add(cyl('screwMat', 0.008, 0.008, 0.028, 8, -0.046, 0.026, -0.105, 0, 0, Math.PI / 2));
    root.add(mag, bolt);
    return finishRig(root, body, rig, {
      muzzle: [0, 0.022, -0.585],
      eject: [0.03, 0.025, 0.02],
      mag: [0, -0.045, -0.048],
      bolt: [-0.04, 0.026, -0.105],
      optic: [0, 0.092, -0.025],
      grip: [0, -0.09, 0.12],
      magMesh: mag,
      boltMesh: bolt,
      opticLens: scarLens,
      reticleDot: scarReticle,
    });
  },

  ak47() {
    const { root, body, rig } = makeRig('ak47', 'ar_ak47_stamped_wood_frontlug');
    // Stamped steel receiver + ribbed dust cover
    body.add(box('steel', 0.044, 0.056, 0.24, 0, -0.004, 0.02));
    body.add(box('darkSteel', 0.042, 0.026, 0.23, 0, 0.032, 0.02));
    for (let i = 0; i < 4; i++) body.add(box('parker', 0.044, 0.005, 0.008, 0, 0.046, -0.06 + i * 0.048));
    // Wooden palm-swell lower handguard + upper gas tube wood
    body.add(box('wood', 0.048, 0.038, 0.175, 0, -0.008, -0.2));
    body.add(cyl('wood', 0.019, 0.019, 0.155, 10, 0, 0.034, -0.2));
    body.add(tube('steel', 0.011, -0.1, -0.55, 0.012));
    body.add(tube('darkSteel', 0.01, -0.28, -0.37, 0.036));
    body.add(ext('darkSteel', 0.02, [-0.365, 0.008, -0.34, 0.008, -0.325, 0.046, -0.352, 0.046]));
    // Hooded front sight + slanted AKM brake
    body.add(box('darkSteel', 0.016, 0.052, 0.018, 0, 0.032, -0.495));
    body.add(cyl('steel', 0.014, 0.014, 0.042, 10, 0, 0.012, -0.555, Math.PI / 2, 0, 0));
    // Sloped classic wooden rifle stock
    body.add(ext('wood', 0.038, [0.138, 0.026, 0.355, -0.026, 0.355, -0.115, 0.138, -0.028]));
    body.add(box('steel', 0.04, 0.095, 0.012, 0, -0.068, 0.358));
    body.add(arGrip('wood', 0.105, -0.03));
    body.add(ironSights(-0.495, -0.075, 0.052));
    // Curved steel AK magazine anchored cleanly for front-lug hinge rotation
    const mag = curvedMag('parker', 0.028, 0.195, 0.075, -0.04, -0.036);
    const bolt = new T.Group();
    bolt.add(box('chrome', 0.009, 0.016, 0.095, 0.024, 0.024, 0.01));
    bolt.add(cyl('chrome', 0.008, 0.007, 0.034, 8, 0.04, 0.024, -0.01, 0, 0, Math.PI / 2));
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.012, -0.578], eject: [0.028, 0.024, 0.01], mag: [0, -0.04, -0.04], bolt: [0.04, 0.024, -0.01], optic: [0, 0.052, 0.0], grip: [0, -0.088, 0.112], magMesh: mag, boltMesh: bolt });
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
    // Curved compact Israeli bullpup body
    body.add(ext('polymer', 0.054, [-0.20, 0.052, 0.26, 0.052, 0.28, -0.062, 0.12, -0.065, 0.02, -0.045, -0.20, -0.032]));
    body.add(rail(-0.18, 0.16, 0.055, 0.026, 0.034));
    body.add(ejectionPort(0.028, 0.02, 0.145, 0.06, 0.018, 1, 'darkSteel'));
    body.add(magRelease(0.028, -0.028, 0.14, 'darkSteel'));
    body.add(receiverPins(-0.14, 0.19, -0.012, 0.028, 'chrome'));
    body.add(triggerGuard(-0.05, -0.046, 'mattePoly', 0.014));
    // Wide signature cutlass handguard bow
    body.add(ext('mattePoly', 0.024, [-0.11, -0.028, -0.04, -0.095, 0.02, -0.095, 0.02, -0.11, -0.055, -0.11, -0.13, -0.028]));
    // Open-frame MARS armored reflex optic (hollow sight channel — zero opaque center blocking!)
    body.add(chamferBox('darkSteel', 0.038, 0.012, 0.095, 0, 0.062, -0.06, 0.002));
    body.add(chamferBox('darkSteel', 0.0055, 0.034, 0.072, -0.016, 0.082, -0.06, 0.0015));
    body.add(chamferBox('darkSteel', 0.0055, 0.034, 0.072, 0.016, 0.082, -0.06, 0.0015));
    body.add(chamferBox('darkSteel', 0.038, 0.006, 0.072, 0, 0.1, -0.06, 0.0015));
    const marsLens = box('opticLens', 0.026, 0.026, 0.0024, 0, 0.082, -0.086);
    marsLens.userData.isOpticLens = true;
    marsLens.renderOrder = 4;
    body.add(marsLens);
    body.add(reticleDot(0, 0.082, -0.074, 0.016, 'ringdot', '#ff2d1f'));
    // Fasteners: MARS mount hex bolts, windage torx dial, rail screws, barrel clamp pin, buttpad slot screws
    for (const dz of [-0.088, -0.032]) {
      body.add(fastener('hex', 'chrome', 0.02, 0.062, dz, 0, 0, -Math.PI / 2, 0.0026, 0.002));
    }
    body.add(fastener('torx', 'steel', 0.0195, 0.082, -0.056, 0, 0, -Math.PI / 2, 0.0026, 0.0018));
    body.add(fastener('hex', 'chrome', -0.028, 0.028, -0.17, 0, 0, Math.PI / 2, 0.0028, 0.002));
    body.add(fastener('slot', 'darkSteel', -0.014, 0.024, 0.296, Math.PI / 2, 0, 0, 0.0028, 0.002));
    body.add(fastener('slot', 'darkSteel', 0.014, -0.036, 0.296, Math.PI / 2, 0, 0, 0.0028, 0.002));
    body.add(tube('steel', 0.011, -0.2, -0.40, 0.02));
    body.add(tube('darkSteel', 0.014, -0.37, -0.415, 0.02));
    body.add(box('rubber', 0.052, 0.112, 0.02, 0, -0.006, 0.285));
    body.add(arGrip('polymer', -0.015, -0.042));
    const mag = new T.Group();
    mag.add(curvedMag('parker', 0.026, 0.175, 0.032, 0.165, -0.045));
    mag.add(box('darkSteel', 0.03, 0.01, 0.06, 0, -0.222, 0.131));
    const bolt = cyl('chrome', 0.009, 0.009, 0.03, 8, -0.034, 0.032, -0.12, 0, 0, Math.PI / 2);
    root.add(mag, bolt);
    return finishRig(root, body, rig, { muzzle: [0, 0.02, -0.42], eject: [0.03, 0.02, 0.14], mag: [0, -0.048, 0.165], bolt: [-0.036, 0.032, -0.12], optic: [0, 0.082, -0.06], grip: [0, -0.088, -0.01], magMesh: mag, boltMesh: bolt });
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
