// 9 bespoke Pistol (hg) viewmodel builders — slides, rotating revolver cylinder, suppressor, extended mags.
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
  reflexOptic,
  suppressorCan,
  ejectionPort,
  reticleDot,
  makeRig,
  finishRig,
} from './primitives.js';

function pGrip(m = 'polymer', z = 0.095, w = 0.032, h = 0.135) {
  const g = new T.Group();
  g.add(ext(m, w, [z - 0.028, -0.02, z + 0.024, -0.02, z + 0.056, -0.02 - h, z + 0.002, -0.02 - h - 0.008]));
  // Contoured backstrap insert for crisp silhouette break
  g.add(box('rubber', w * 0.72, h * 0.78, 0.008, 0, -0.02 - h * 0.45, z + 0.04, -0.22, 0, 0));
  return g;
}

function pGuard(z = 0.025, m = 'darkSteel') {
  const g = new T.Group();
  g.add(ext(m, 0.012, [
    z - 0.05, -0.022,
    z - 0.044, -0.068,
    z + 0.038, -0.068,
    z + 0.042, -0.022,
    z + 0.032, -0.022,
    z + 0.028, -0.058,
    z - 0.036, -0.058,
    z - 0.038, -0.022,
  ]));
  // Curved trigger blade inside guard
  g.add(box('steel', 0.006, 0.026, 0.006, 0, -0.036, z + 0.006, -0.34, 0, 0));
  return g;
}

function pControls(halfW = 0.016, zMag = 0.052, zSlide = 0.01) {
  const g = new T.Group();
  g.add(cyl('chrome', 0.004, 0.004, 0.006, 8, -halfW, -0.028, zMag, 0, 0, Math.PI / 2)); // mag release
  g.add(box('darkSteel', 0.005, 0.006, 0.026, -halfW, -0.004, zSlide)); // slide stop
  return g;
}

export const HG_BUILDERS = {
  m1911() {
    const { root, body, rig } = makeRig('m1911', 'hg_m1911_slim_walnut_beavertail');
    body.add(chamferBox('chrome', 0.026, 0.026, 0.22, 0, -0.016, 0.008, 0.0025));
    body.add(pGrip('walnut', 0.095, 0.028, 0.13));
    body.add(pGuard(0.028, 'chrome'));
    body.add(pControls(0.015, 0.056, 0.018));
    body.add(box('steel', 0.01, 0.022, 0.016, 0, 0.014, 0.125, -0.5, 0, 0));
    body.add(tube('darkSteel', 0.009, -0.09, -0.155, 0.014));
    body.add(cyl('voidBlack', 0.0058, 0.0058, 0.008, 8, 0, 0.014, -0.156));
    const slide = new T.Group();
    slide.add(chamferBox('parker', 0.028, 0.032, 0.245, 0, 0.014, -0.012, 0.003));
    slide.add(ejectionPort(0.014, 0.018, 0.01, 0.044, 0.012, 1, 'darkSteel'));
    for (let i = 0; i < 4; i++) slide.add(box('darkSteel', 0.031, 0.022, 0.005, 0, 0.014, 0.062 + i * 0.011));
    slide.add(box('darkSteel', 0.008, 0.012, 0.01, 0, 0.034, -0.118));
    slide.add(box('redAccent', 0.003, 0.003, 0.003, 0, 0.036, -0.113));
    slide.add(box('darkSteel', 0.018, 0.012, 0.012, 0, 0.034, 0.092));
    const mag = new T.Group();
    mag.add(box('steel', 0.018, 0.118, 0.036, 0, -0.108, 0.112, -0.22, 0, 0));
    mag.add(box('darkSteel', 0.022, 0.009, 0.042, 0, -0.165, 0.125, -0.22, 0, 0));
    root.add(slide, mag);
    return finishRig(root, body, rig, { muzzle: [0, 0.014, -0.16], eject: [0.02, 0.02, 0.01], mag: [0, -0.08, 0.105], bolt: [0, 0.02, 0.08], optic: [0, 0.036, 0.02], grip: [0, -0.085, 0.102], slideMesh: slide, magMesh: mag });
  },

  usp45() {
    const { root, body, rig } = makeRig('usp45', 'hg_usp45_suppressed_tallsights');
    // Layered HK polymer chassis with beveled dust cover & crisp slide-to-frame seam channel
    body.add(chamferBox('mattePoly', 0.036, 0.032, 0.23, 0, -0.016, -0.008, 0.003));
    body.add(box('voidBlack', 0.0375, 0.0026, 0.226, 0, -0.001, -0.01)); // slide-to-frame seam recess
    body.add(box('steel', 0.034, 0.0018, 0.205, 0, 0.0002, -0.008)); // machined rail edge highlight
    body.add(rail(-0.11, -0.03, -0.034, 0.02, 0.026, 'darkSteel'));
    body.add(pGrip('polymer', 0.096, 0.034, 0.132));
    body.add(chamferBox('rubber', 0.036, 0.072, 0.034, 0, -0.076, 0.114, 0.002, -0.22, 0, 0));
    body.add(chamferBox('darkSteel', 0.037, 0.009, 0.048, 0, -0.122, 0.125, 0.002, -0.22, 0, 0));
    body.add(pGuard(0.025, 'mattePoly'));
    body.add(pControls(0.02, 0.056, 0.014));
    // Hammer spur & frame safety/decocker with visible screwMat pins/fasteners
    body.add(box('steel', 0.009, 0.02, 0.015, 0, 0.012, 0.118, -0.45, 0, 0));
    body.add(box('darkSteel', 0.006, 0.008, 0.024, -0.0205, -0.002, 0.068)); // HK safety lever
    body.add(box('redAccent', 0.004, 0.004, 0.006, -0.0225, 0.003, 0.062)); // fire indicator dot
    body.add(cyl('screwMat', 0.003, 0.003, 0.041, 8, 0, -0.012, -0.018, 0, 0, Math.PI / 2)); // takedown cross-pin
    body.add(cyl('screwMat', 0.0026, 0.0026, 0.040, 8, 0, -0.016, 0.034, 0, 0, Math.PI / 2)); // trigger housing pin
    body.add(cyl('screwMat', 0.0026, 0.0026, 0.040, 8, 0, -0.02, 0.082, 0, 0, Math.PI / 2)); // sear pin
    for (const rz of [-0.092, -0.048]) {
      body.add(fastener('hex', 'screwMat', 0.0135, -0.033, rz, 0, 0, -Math.PI / 2, 0.0021, 0.0015));
      body.add(fastener('hex', 'screwMat', -0.0135, -0.033, rz, 0, 0, Math.PI / 2, 0.0021, 0.0015));
    }
    body.add(fastener('rivet', 'screwMat', 0.0185, -0.012, -0.018, 0, 0, -Math.PI / 2, 0.0022, 0.0016));
    body.add(fastener('rivet', 'screwMat', -0.0185, -0.016, 0.034, 0, 0, Math.PI / 2, 0.002, 0.0015));
    body.add(fastener('rivet', 'screwMat', 0.0185, -0.02, 0.082, 0, 0, -Math.PI / 2, 0.002, 0.0015));
    body.add(fastener('torx', 'screwMat', 0.0185, -0.106, 0.132, 0, 0, -Math.PI / 2, 0.0019, 0.0014));
    body.add(fastener('torx', 'screwMat', -0.0185, -0.106, 0.132, 0, 0, Math.PI / 2, 0.0019, 0.0014));
    // Threaded barrel adapter collar + knurled thread rings + matte suppressor with baffle seams & recessed bore
    body.add(tube('steel', 0.0112, -0.118, -0.146, 0.018, 0, 12)); // exposed threaded barrel neck
    for (let t = 0; t < 4; t++) {
      body.add(torus('screwMat', 0.0118, 0.0012, Math.PI * 2, 0, 0.018, -0.128 - t * 0.0045, 0, 0, 0));
    }
    body.add(cyl('screwMat', 0.0155, 0.0155, 0.012, 12, 0, 0.018, -0.144)); // thread protector / piston collar
    body.add(suppressorCan('darkSteel', 0.02, -0.146, -0.358, 0.018));
    for (let k = 0; k < 3; k++) {
      body.add(torus('screwMat', 0.0208, 0.0014, Math.PI * 2, 0, 0.018, -0.156 - k * 0.006, 0, 0, 0)); // knurled mount ring
    }
    // Slide assembly with chamfered top flat, front/rear serrations, ejection port, extractor & tall suppressor sights
    const slide = new T.Group();
    slide.add(chamferBox('steel', 0.036, 0.038, 0.245, 0, 0.016, -0.01, 0.003));
    slide.add(chamferBox('gunmetal', 0.028, 0.004, 0.228, 0, 0.036, -0.01, 0.001));
    slide.add(ejectionPort(0.019, 0.02, 0.008, 0.048, 0.014, 1, 'darkSteel'));
    slide.add(box('brass', 0.006, 0.009, 0.03, 0.0172, 0.02, 0.008)); // .45 ACP chamber glint
    slide.add(box('screwMat', 0.0035, 0.0055, 0.024, 0.0188, 0.02, 0.036)); // extractor hook bar
    slide.add(fastener('rivet', 'screwMat', 0.0188, 0.022, 0.056, 0, 0, -Math.PI / 2, 0.0018, 0.0012));
    for (let i = 0; i < 6; i++) slide.add(box('darkSteel', 0.039, 0.024, 0.0042, 0, 0.016, 0.054 + i * 0.009));
    for (let i = 0; i < 3; i++) slide.add(box('darkSteel', 0.039, 0.021, 0.0038, 0, 0.016, -0.104 + i * 0.0085));
    // Suppressor-height 3-dot sights (clear over suppressor tube)
    slide.add(box('darkSteel', 0.008, 0.02, 0.01, 0, 0.044, -0.118));
    slide.add(box('arctic', 0.0035, 0.004, 0.0035, 0, 0.048, -0.112));
    slide.add(box('darkSteel', 0.022, 0.018, 0.014, 0, 0.044, 0.095));
    slide.add(box('arctic', 0.0032, 0.0035, 0.0035, -0.0065, 0.048, 0.101));
    slide.add(box('arctic', 0.0032, 0.0035, 0.0035, 0.0065, 0.048, 0.101));
    slide.add(fastener('hex', 'screwMat', 0, 0.053, 0.095, 0, 0, 0, 0.0017, 0.0012));
    const mag = new T.Group();
    mag.add(box('parker', 0.024, 0.12, 0.04, 0, -0.112, 0.114, -0.22, 0, 0));
    for (let i = 0; i < 4; i++) {
      mag.add(cyl('brass', 0.0036, 0.0036, 0.026, 8, 0, -0.072 - i * 0.018, 0.108 + i * 0.004, 0, 0, Math.PI / 2));
    }
    mag.add(chamferBox('mattePoly', 0.028, 0.011, 0.046, 0, -0.17, 0.127, 0.002, -0.22, 0, 0));
    mag.add(fastener('rivet', 'screwMat', 0, -0.176, 0.127, Math.PI, 0, 0, 0.002, 0.0013));
    root.add(slide, mag);
    return finishRig(root, body, rig, { muzzle: [0, 0.018, -0.365], eject: [0.022, 0.024, 0.01], mag: [0, -0.082, 0.105], bolt: [0, 0.024, 0.085], optic: [0, 0.044, 0.02], grip: [0, -0.085, 0.102], slideMesh: slide, magMesh: mag });
  },

  desert_eagle() {
    const { root, body, rig } = makeRig('desert_eagle', 'hg_deagle_triangular_chrome_heavy');
    // Massive machined brushed-chrome frame + crisp dark slide-to-frame seam channel
    body.add(chamferBox('chrome', 0.044, 0.038, 0.28, 0, -0.018, -0.02, 0.003));
    body.add(box('voidBlack', 0.0455, 0.003, 0.272, 0, -0.0005, -0.018)); // slide-to-frame seam
    body.add(box('darkSteel', 0.042, 0.002, 0.24, 0, 0.001, -0.016)); // rail track liner
    body.add(pGrip('rubber', 0.102, 0.042, 0.145));
    // Wraparound textured grip side panels with 4 visible hex screws
    body.add(chamferBox('rubber', 0.046, 0.088, 0.042, 0, -0.082, 0.118, 0.0025, -0.2, 0, 0));
    for (const sx of [-0.0238, 0.0238]) {
      const rz = sx > 0 ? -Math.PI / 2 : Math.PI / 2;
      body.add(fastener('hex', 'screwMat', sx, -0.056, 0.108, 0, 0, rz, 0.0026, 0.0018));
      body.add(fastener('hex', 'screwMat', sx, -0.108, 0.122, 0, 0, rz, 0.0026, 0.0018));
    }
    body.add(chamferBox('darkSteel', 0.044, 0.01, 0.056, 0, -0.16, 0.132, 0.002, -0.2, 0, 0));
    body.add(pGuard(0.026, 'chrome'));
    body.add(pControls(0.024, 0.058, 0.02));
    // Exposed hammer spur & frame cross-pins (screwMat)
    body.add(box('darkSteel', 0.012, 0.022, 0.018, 0, 0.016, 0.128, -0.45, 0, 0));
    body.add(cyl('screwMat', 0.0036, 0.0036, 0.048, 8, 0, -0.014, -0.028, 0, 0, Math.PI / 2)); // takedown pivot
    body.add(cyl('screwMat', 0.003, 0.003, 0.048, 8, 0, -0.018, 0.044, 0, 0, Math.PI / 2)); // trigger pin
    body.add(cyl('screwMat', 0.003, 0.003, 0.048, 8, 0, -0.018, 0.098, 0, 0, Math.PI / 2)); // hammer pin
    // Signature huge triangular heavy barrel profile + recessed .50 AE bore + rail fasteners
    body.add(ext('chrome', 0.042, [-0.21, 0.036, -0.04, 0.04, -0.04, -0.008, -0.21, -0.004]));
    body.add(box('darkSteel', 0.044, 0.004, 0.155, 0, 0.012, -0.125)); // barrel side flute groove
    body.add(rail(-0.18, -0.06, 0.041, 0.024, 0.026, 'chrome'));
    for (const rz of [-0.165, -0.075]) {
      body.add(fastener('hex', 'screwMat', 0, 0.045, rz, 0, 0, 0, 0.0022, 0.0015));
    }
    body.add(cyl('darkSteel', 0.014, 0.014, 0.012, 12, 0, 0.018, -0.212)); // muzzle crown ring
    body.add(tube('voidBlack', 0.01, -0.205, -0.219, 0.018));
    // Slide assembly with chamfered rear section, ejection port, .50 AE brass glint, safety lever & serrations
    const slide = new T.Group();
    slide.add(chamferBox('chrome', 0.046, 0.042, 0.175, 0, 0.018, 0.035, 0.003));
    slide.add(ejectionPort(0.0235, 0.022, 0.012, 0.056, 0.016, 1, 'darkSteel'));
    slide.add(box('brass', 0.008, 0.011, 0.036, 0.0215, 0.022, 0.012)); // .50 AE chamber glint
    slide.add(box('screwMat', 0.004, 0.006, 0.028, 0.0235, 0.022, 0.048)); // heavy extractor bar
    slide.add(box('darkSteel', 0.052, 0.01, 0.02, 0, 0.026, 0.095)); // ambi safety wing
    slide.add(box('redAccent', 0.005, 0.005, 0.006, -0.0265, 0.026, 0.088)); // safety red dot
    slide.add(fastener('rivet', 'screwMat', 0.0265, 0.026, 0.095, 0, 0, -Math.PI / 2, 0.0022, 0.0014));
    slide.add(fastener('rivet', 'screwMat', -0.0265, 0.026, 0.095, 0, 0, Math.PI / 2, 0.0022, 0.0014));
    for (let i = 0; i < 6; i++) slide.add(box('darkSteel', 0.048, 0.026, 0.0042, 0, 0.018, 0.062 + i * 0.0095));
    // Contrast combat sights (white rear outline dots + orange/red front blade)
    slide.add(box('darkSteel', 0.012, 0.016, 0.014, 0, 0.046, -0.195));
    slide.add(box('redAccent', 0.0045, 0.005, 0.004, 0, 0.049, -0.189));
    slide.add(box('darkSteel', 0.026, 0.016, 0.016, 0, 0.046, 0.102));
    slide.add(box('arctic', 0.004, 0.004, 0.004, -0.0075, 0.049, 0.109));
    slide.add(box('arctic', 0.004, 0.004, 0.004, 0.0075, 0.049, 0.109));
    const mag = new T.Group();
    mag.add(box('steel', 0.028, 0.132, 0.048, 0, -0.125, 0.122, -0.2, 0, 0));
    for (let i = 0; i < 4; i++) {
      mag.add(cyl('brass', 0.0046, 0.0046, 0.03, 8, 0, -0.08 - i * 0.02, 0.114 + i * 0.0042, 0, 0, Math.PI / 2));
    }
    mag.add(chamferBox('darkSteel', 0.032, 0.012, 0.054, 0, -0.19, 0.135, 0.002, -0.2, 0, 0));
    mag.add(fastener('rivet', 'screwMat', 0, -0.197, 0.135, Math.PI, 0, 0, 0.0022, 0.0014));
    root.add(slide, mag);
    return finishRig(root, body, rig, { muzzle: [0, 0.018, -0.222], eject: [0.028, 0.026, 0.015], mag: [0, -0.09, 0.112], bolt: [0, 0.024, 0.095], optic: [0, 0.046, -0.04], grip: [0, -0.09, 0.106], slideMesh: slide, magMesh: mag });
  },

  m9() {
    const { root, body, rig } = makeRig('m9', 'hg_m9_beretta_opentop_slide');
    body.add(chamferBox('darkSteel', 0.034, 0.03, 0.22, 0, -0.016, 0.002, 0.0025));
    body.add(pGrip('mattePoly', 0.098, 0.032, 0.132));
    body.add(pGuard(0.026, 'darkSteel'));
    body.add(pControls(0.018, 0.056, 0.016));
    // Exposed chrome barrel visible through open-top Beretta slide + recessed bore
    body.add(tube('chrome', 0.011, 0.02, -0.175, 0.018));
    body.add(cyl('voidBlack', 0.006, 0.006, 0.008, 8, 0, 0.018, -0.176));
    body.add(box('steel', 0.01, 0.022, 0.016, 0, 0.014, 0.124, -0.4, 0, 0));
    const slide = new T.Group();
    slide.add(chamferBox('darkSteel', 0.01, 0.03, 0.23, -0.014, 0.014, -0.004, 0.0015));
    slide.add(chamferBox('darkSteel', 0.01, 0.03, 0.23, 0.014, 0.014, -0.004, 0.0015));
    slide.add(chamferBox('darkSteel', 0.038, 0.032, 0.068, 0, 0.014, 0.082, 0.002));
    slide.add(box('redAccent', 0.005, 0.005, 0.006, -0.02, 0.018, 0.09)); // safety indicator dot
    const mag = new T.Group();
    mag.add(box('steel', 0.022, 0.118, 0.038, 0, -0.112, 0.114, -0.22, 0, 0));
    mag.add(box('darkSteel', 0.026, 0.009, 0.044, 0, -0.168, 0.127, -0.22, 0, 0));
    root.add(slide, mag);
    return finishRig(root, body, rig, { muzzle: [0, 0.018, -0.18], eject: [0, 0.036, 0.0], mag: [0, -0.082, 0.105], bolt: [0, 0.02, 0.082], optic: [0, 0.036, 0.04], grip: [0, -0.085, 0.104], slideMesh: slide, magMesh: mag });
  },

  glock18() {
    const { root, body, rig } = makeRig('glock18', 'hg_glock18_brickslide_ext33rd');
    // Layered Austrian polymer frame, chamfered dust cover & under-rail laser pod
    body.add(chamferBox('mattePoly', 0.036, 0.028, 0.214, 0, -0.015, -0.002, 0.003));
    body.add(box('polymer', 0.038, 0.006, 0.13, 0, -0.006, 0.022));
    body.add(rail(-0.098, -0.028, -0.032, 0.02, 0.026, 'mattePoly'));
    // Compact under-rail tactical laser module
    body.add(chamferBox('darkSteel', 0.024, 0.018, 0.044, 0, -0.04, -0.068, 0.002));
    body.add(cyl('redAccent', 0.004, 0.004, 0.006, 8, 0, -0.04, -0.091));
    body.add(cyl('steel', 0.0035, 0.0035, 0.028, 8, 0, -0.032, -0.056, 0, 0, Math.PI / 2));
    body.add(pGrip('polymer', 0.096, 0.033, 0.128));
    // Stippled rubber side grip panels + flared magwell rim
    body.add(chamferBox('rubber', 0.035, 0.068, 0.032, 0, -0.072, 0.112, 0.002, -0.22, 0, 0));
    body.add(chamferBox('darkSteel', 0.036, 0.009, 0.046, 0, -0.116, 0.122, 0.002, -0.22, 0, 0));
    body.add(pGuard(0.022, 'mattePoly'));
    body.add(box('chrome', 0.004, 0.018, 0.005, 0, -0.036, 0.028, -0.15, 0, 0)); // trigger safety blade
    body.add(pControls(0.019, 0.05, 0.01));
    // Takedown latch bar & frame cross-pins + laser clamp hex screw + RMR optic-plate torx screws
    body.add(box('steel', 0.04, 0.008, 0.011, 0, -0.01, -0.012));
    body.add(cyl('steel', 0.0032, 0.0032, 0.04, 8, 0, -0.012, 0.026, 0, 0, Math.PI / 2));
    body.add(cyl('steel', 0.0032, 0.0032, 0.04, 8, 0, -0.022, 0.072, 0, 0, Math.PI / 2));
    body.add(fastener('hex', 'chrome', 0.013, -0.04, -0.068, 0, 0, -Math.PI / 2, 0.0022, 0.0016));
    body.add(fastener('rivet', 'chrome', -0.0175, -0.012, 0.026, 0, 0, Math.PI / 2, 0.002, 0.0014));
    body.add(fastener('rivet', 'chrome', 0.0175, -0.022, 0.072, 0, 0, -Math.PI / 2, 0.002, 0.0014));
    // Boxy Austrian slide with front & rear serrations, brass chamber glint & full-auto selector
    const slide = new T.Group();
    slide.add(chamferBox('darkSteel', 0.035, 0.033, 0.228, 0, 0.016, -0.008, 0.0028));
    slide.add(chamferBox('gunmetal', 0.031, 0.005, 0.214, 0, 0.033, -0.008, 0.001));
    slide.add(fastener('torx', 'chrome', -0.009, 0.036, 0.058, 0, 0, 0, 0.0018, 0.0012));
    slide.add(fastener('torx', 'chrome', 0.009, 0.036, 0.058, 0, 0, 0, 0.0018, 0.0012));
    slide.add(ejectionPort(0.0185, 0.02, 0.006, 0.046, 0.014, 1, 'darkSteel'));
    slide.add(box('brass', 0.006, 0.009, 0.028, 0.0165, 0.02, 0.008)); // chambered 9mm brass glint
    for (let i = 0; i < 6; i++) slide.add(box('steel', 0.037, 0.024, 0.0035, 0, 0.016, 0.044 + i * 0.0085));
    for (let i = 0; i < 4; i++) slide.add(box('steel', 0.037, 0.022, 0.0032, 0, 0.016, -0.095 + i * 0.008));
    slide.add(cyl('steel', 0.0105, 0.0105, 0.012, 12, 0, 0.016, -0.118));
    slide.add(cyl('voidBlack', 0.0062, 0.0062, 0.01, 10, 0, 0.016, -0.123));
    // Full-auto selector paddle + detent pin on left rear of slide
    slide.add(chamferBox('darkSteel', 0.011, 0.018, 0.018, -0.02, 0.016, 0.094, 0.0015));
    slide.add(box('redAccent', 0.006, 0.009, 0.01, -0.024, 0.016, 0.094));
    slide.add(cyl('chrome', 0.0028, 0.0028, 0.006, 6, -0.024, 0.026, 0.094, 0, 0, Math.PI / 2));
    // High-vis tritium 3-dot sights
    slide.add(box('darkSteel', 0.009, 0.011, 0.012, 0, 0.037, -0.109));
    slide.add(box('redAccent', 0.005, 0.005, 0.004, 0, 0.039, -0.104));
    slide.add(box('darkSteel', 0.024, 0.011, 0.012, 0, 0.037, 0.09));
    slide.add(box('arctic', 0.005, 0.005, 0.004, -0.007, 0.039, 0.095));
    slide.add(box('arctic', 0.005, 0.005, 0.004, 0.007, 0.039, 0.095));
    // Extended 33-round stick magazine with witness slots & visible brass rounds
    const mag = new T.Group();
    mag.add(chamferBox('parker', 0.023, 0.228, 0.037, 0, -0.148, 0.118, 0.002, -0.22, 0, 0));
    mag.add(box('mattePoly', 0.025, 0.118, 0.032, 0, -0.194, 0.129, -0.22, 0, 0));
    for (let i = 0; i < 6; i++) {
      mag.add(cyl('brass', 0.0036, 0.0036, 0.026, 8, 0, -0.15 - i * 0.018, 0.122 + i * 0.004, 0, 0, Math.PI / 2));
    }
    mag.add(chamferBox('darkSteel', 0.028, 0.014, 0.044, 0, -0.26, 0.144, 0.002, -0.22, 0, 0));
    root.add(slide, mag);
    return finishRig(root, body, rig, { muzzle: [0, 0.016, -0.126], eject: [0.02, 0.022, 0.01], mag: [0, -0.082, 0.105], bolt: [0, 0.022, 0.08], optic: [0, 0.04, 0.02], grip: [0, -0.082, 0.1], slideMesh: slide, magMesh: mag });
  },

  python_357() {
    const { root, body, rig } = makeRig('python_357', 'hg_python357_chrome_revolver_cylinder');
    // Classic chrome Colt Python full-underlug ventilated barrel rib + ejector rod
    body.add(chamferBox('chrome', 0.034, 0.056, 0.14, 0, 0.004, 0.02, 0.003));
    body.add(chamferBox('chrome', 0.022, 0.044, 0.2, 0, 0.012, -0.145, 0.0025));
    for (let i = 0; i < 3; i++) body.add(box('voidBlack', 0.025, 0.008, 0.032, 0, 0.028, -0.09 - i * 0.052));
    body.add(tube('chrome', 0.0055, -0.045, -0.185, -0.006)); // ejector rod
    body.add(cyl('steel', 0.007, 0.007, 0.014, 8, -0.018, 0.006, -0.005)); // cylinder crane pin
    body.add(box('redAccent', 0.004, 0.009, 0.01, 0, 0.038, -0.232)); // red ramp front sight
    body.add(tube('voidBlack', 0.008, -0.238, -0.252, 0.022));
    body.add(ext('walnut', 0.034, [0.072, -0.006, 0.115, -0.012, 0.145, -0.135, 0.092, -0.142, 0.068, -0.04]));
    body.add(cyl('brass', 0.006, 0.006, 0.036, 8, 0, -0.05, 0.104, 0, 0, Math.PI / 2)); // grip medallion
    body.add(pGuard(0.028, 'chrome'));
    body.add(box('chrome', 0.01, 0.026, 0.018, 0, 0.036, 0.095, -0.45, 0, 0));
    // Signature rotating fluted 6-chamber revolver cylinder with brass case rims!
    const cylMesh = new T.Group();
    cylMesh.position.set(0, 0.006, -0.005);
    cylMesh.add(cyl('chrome', 0.028, 0.028, 0.068, 16, 0, 0, 0));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      cylMesh.add(cyl('voidBlack', 0.007, 0.007, 0.072, 6, Math.cos(a) * 0.016, Math.sin(a) * 0.016, 0));
      cylMesh.add(cyl('brass', 0.0065, 0.0065, 0.004, 8, Math.cos(a) * 0.016, Math.sin(a) * 0.016, 0.034));
    }
    root.add(cylMesh);
    return finishRig(root, body, rig, { muzzle: [0, 0.022, -0.255], eject: [0.028, 0.006, -0.005], mag: [0, 0.006, -0.005], bolt: [0, 0.036, 0.095], optic: [0, 0.038, -0.04], grip: [0, -0.085, 0.105], cylinderMesh: cylMesh });
  },

  cz75() {
    const { root, body, rig } = makeRig('cz75', 'hg_cz75_internal_rails_contoured');
    // Sleek contoured low-bore CZ75 frame embracing slide
    body.add(chamferBox('steel', 0.034, 0.036, 0.225, 0, -0.01, 0.002, 0.003));
    body.add(pGrip('rubber', 0.096, 0.032, 0.13));
    body.add(pGuard(0.026, 'steel'));
    body.add(pControls(0.018, 0.056, 0.015));
    body.add(box('darkSteel', 0.01, 0.022, 0.016, 0, 0.018, 0.122, -0.45, 0, 0));
    const slide = new T.Group();
    slide.add(chamferBox('parker', 0.028, 0.026, 0.225, 0, 0.016, -0.005, 0.0025));
    slide.add(ejectionPort(0.015, 0.02, 0.008, 0.042, 0.012, 1, 'darkSteel'));
    for (let i = 0; i < 4; i++) slide.add(box('darkSteel', 0.03, 0.018, 0.004, 0, 0.016, 0.056 + i * 0.009));
    slide.add(cyl('voidBlack', 0.0058, 0.0058, 0.008, 8, 0, 0.016, -0.118));
    slide.add(box('darkSteel', 0.008, 0.012, 0.01, 0, 0.034, -0.108));
    slide.add(box('darkSteel', 0.018, 0.012, 0.012, 0, 0.034, 0.09));
    const mag = new T.Group();
    mag.add(box('darkSteel', 0.021, 0.12, 0.036, 0, -0.11, 0.114, -0.22, 0, 0));
    mag.add(box('steel', 0.025, 0.009, 0.042, 0, -0.167, 0.127, -0.22, 0, 0));
    root.add(slide, mag);
    return finishRig(root, body, rig, { muzzle: [0, 0.016, -0.125], eject: [0.02, 0.022, 0.01], mag: [0, -0.08, 0.104], bolt: [0, 0.022, 0.08], optic: [0, 0.036, 0.02], grip: [0, -0.084, 0.102], slideMesh: slide, magMesh: mag });
  },

  five_seven() {
    const { root, body, rig } = makeRig('five_seven', 'hg_fiveseven_elongated_angular_poly');
    // Elongated Belgian FDE polymer chassis with angled dust cover & under-rail
    body.add(chamferBox('tan', 0.034, 0.028, 0.248, 0, -0.014, -0.012, 0.003));
    body.add(chamferBox('mattePoly', 0.036, 0.007, 0.19, 0, -0.003, -0.018, 0.001));
    body.add(rail(-0.122, -0.036, -0.031, 0.019, 0.025, 'darkSteel'));
    body.add(pGrip('tan', 0.104, 0.031, 0.132));
    // Checkered FDE side grip panels + beveled magwell rim
    body.add(chamferBox('rubber', 0.033, 0.072, 0.034, 0, -0.074, 0.114, 0.002, -0.2, 0, 0));
    body.add(chamferBox('darkSteel', 0.035, 0.009, 0.049, 0, -0.118, 0.124, 0.002, -0.2, 0, 0));
    body.add(pGuard(0.028, 'tan'));
    body.add(pControls(0.018, 0.058, 0.016));
    // Chrome takedown button + ambidextrous red-tipped thumb safety above trigger guard
    body.add(cyl('chrome', 0.005, 0.005, 0.04, 8, 0, -0.011, -0.022, 0, 0, Math.PI / 2));
    body.add(box('darkSteel', 0.041, 0.007, 0.018, 0, -0.006, 0.03));
    body.add(box('redAccent', 0.043, 0.005, 0.006, 0, -0.006, 0.024));
    body.add(cyl('darkSteel', 0.0032, 0.0032, 0.039, 8, 0, -0.02, 0.074, 0, 0, Math.PI / 2));
    body.add(fastener('hex', 'chrome', 0.0135, -0.031, -0.078, 0, 0, -Math.PI / 2, 0.0022, 0.0016));
    body.add(fastener('rivet', 'chrome', -0.018, -0.006, 0.036, 0, 0, Math.PI / 2, 0.002, 0.0014));
    body.add(fastener('rivet', 'chrome', 0.018, -0.02, 0.074, 0, 0, -Math.PI / 2, 0.002, 0.0014));
    // Sculpted stepped Belgian polymer-shrouded slide with front & rear serrations
    const slide = new T.Group();
    slide.add(chamferBox('mattePoly', 0.031, 0.032, 0.252, 0, 0.016, -0.012, 0.0032));
    slide.add(chamferBox('darkSteel', 0.025, 0.007, 0.228, 0, 0.033, -0.012, 0.0015));
    // Compact lower-profile tar-style open-frame mini reflex optic mounted on slide (axis y=0.052, eye-relief z=0.054)
    const opticGrp = new T.Group();
    opticGrp.name = 'five_seven_mini_reflex';
    opticGrp.add(chamferBox('darkSteel', 0.026, 0.006, 0.04, 0, 0.038, 0.054, 0.0012)); // slide clamp plate
    opticGrp.add(chamferBox('darkSteel', 0.004, 0.026, 0.032, -0.011, 0.052, 0.054, 0.0012)); // left arch post
    opticGrp.add(chamferBox('darkSteel', 0.004, 0.026, 0.032, 0.011, 0.052, 0.054, 0.0012)); // right arch post
    opticGrp.add(chamferBox('darkSteel', 0.026, 0.005, 0.032, 0, 0.065, 0.054, 0.0012)); // top bridge
    opticGrp.add(cyl('screwMat', 0.0032, 0.0032, 0.006, 8, 0.0155, 0.052, 0.054, 0, 0, Math.PI / 2)); // windage turret
    opticGrp.add(cyl('brass', 0.0025, 0.0025, 0.0028, 8, 0.0185, 0.052, 0.054, 0, 0, Math.PI / 2)); // windage zero cap
    opticGrp.add(cyl('screwMat', 0.0034, 0.0034, 0.0055, 8, 0, 0.0695, 0.054)); // elevation turret
    opticGrp.add(cyl('brass', 0.0025, 0.0025, 0.0026, 8, 0, 0.0725, 0.054)); // elevation zero cap
    for (const dz of [0.042, 0.066]) {
      opticGrp.add(fastener('hex', 'screwMat', 0.014, 0.038, dz, 0, 0, -Math.PI / 2, 0.0018, 0.0014));
      opticGrp.add(fastener('hex', 'screwMat', -0.014, 0.038, dz, 0, 0, Math.PI / 2, 0.0018, 0.0014));
    }
    opticGrp.add(fastener('torx', 'screwMat', -0.01, 0.065, 0.0705, Math.PI / 2, 0, 0, 0.0016, 0.0012));
    opticGrp.add(fastener('torx', 'screwMat', 0.01, 0.065, 0.0705, Math.PI / 2, 0, 0, 0.0016, 0.0012));
    // Isolated opticLens (renderOrder=20, depthWrite=false) with explicit _ownedGeo/_ownedMat for leak-free disposal
    const fsLens = box('opticLens', 0.018, 0.021, 0.0018, 0, 0.052, 0.052);
    fsLens.geometry = fsLens.geometry.clone();
    fsLens.material = fsLens.material.clone();
    fsLens.material.transparent = true;
    fsLens.material.opacity = 0.16;
    fsLens.material.depthWrite = false;
    fsLens.material.side = T.DoubleSide;
    fsLens.material.needsUpdate = true;
    fsLens.renderOrder = 20;
    fsLens.userData = {
      ...fsLens.userData,
      matName: 'opticLens',
      isOpticLens: true,
      _ownedGeo: true,
      _ownedMat: true,
      _ownedTex: null,
    };
    opticGrp.add(fsLens);
    // Isolated reticleDot (renderOrder=21, depthTest=false, depthWrite=false) with explicit _ownedGeo/_ownedMat/_ownedTex ownership
    const fsReticle = reticleDot(0, 0.052, 0.058, 0.0095, 'ringdot', '#ff2d1f');
    fsReticle.geometry = fsReticle.geometry.clone();
    fsReticle.material = fsReticle.material.clone();
    fsReticle.material.depthTest = false;
    fsReticle.material.depthWrite = false;
    fsReticle.material.transparent = true;
    fsReticle.material.needsUpdate = true;
    fsReticle.renderOrder = 21;
    fsReticle.userData = {
      ...fsReticle.userData,
      matName: 'opticReticle',
      isReticle: true,
      _ownedGeo: true,
      _ownedMat: true,
      _ownedTex: null,
    };
    opticGrp.add(fsReticle);
    slide.add(opticGrp);
    slide.add(ejectionPort(0.0165, 0.02, 0.006, 0.048, 0.014, 1, 'darkSteel'));
    slide.add(box('brass', 0.006, 0.008, 0.032, 0.0148, 0.02, 0.008)); // 5.7x28mm chamber glint
    for (let i = 0; i < 6; i++) slide.add(box('darkSteel', 0.034, 0.023, 0.0036, 0, 0.016, 0.05 + i * 0.009));
    for (let i = 0; i < 4; i++) slide.add(box('darkSteel', 0.034, 0.02, 0.0034, 0, 0.016, -0.106 + i * 0.008));
    // Chamfered muzzle crown & deep bore
    slide.add(cyl('steel', 0.0095, 0.0095, 0.012, 12, 0, 0.016, -0.136));
    slide.add(cyl('voidBlack', 0.0052, 0.0052, 0.01, 10, 0, 0.016, -0.14));
    // High-vis white 3-dot combat sights
    slide.add(box('darkSteel', 0.009, 0.012, 0.012, 0, 0.038, -0.123));
    slide.add(box('arctic', 0.0045, 0.0045, 0.004, 0, 0.04, -0.118));
    slide.add(box('darkSteel', 0.024, 0.012, 0.014, 0, 0.038, 0.095));
    slide.add(box('arctic', 0.0045, 0.0045, 0.004, -0.007, 0.04, 0.101));
    slide.add(box('arctic', 0.0045, 0.0045, 0.004, 0.007, 0.04, 0.101));
    // Translucent 20rd polymer mag with stacked brass 5.7x28mm rounds
    const mag = new T.Group();
    mag.add(chamferBox('transMag', 0.021, 0.128, 0.045, 0, -0.112, 0.118, 0.002, -0.2, 0, 0));
    mag.add(box('darkSteel', 0.018, 0.006, 0.038, 0, -0.16, 0.127, -0.2, 0, 0));
    for (let i = 0; i < 6; i++) {
      mag.add(cyl('brass', 0.0033, 0.0033, 0.036, 8, 0, -0.068 - i * 0.014, 0.11 + i * 0.0028));
    }
    mag.add(chamferBox('tan', 0.026, 0.012, 0.052, 0, -0.174, 0.131, 0.002, -0.2, 0, 0));
    root.add(slide, mag);
    return finishRig(root, body, rig, {
      muzzle: [0, 0.016, -0.145],
      eject: [0.02, 0.024, 0.01],
      mag: [0, -0.082, 0.108],
      bolt: [0, 0.024, 0.085],
      optic: [0, 0.052, 0.054],
      grip: [0, -0.084, 0.105],
      slideMesh: slide,
      magMesh: mag,
      opticLens: fsLens,
      reticleDot: fsReticle,
    });
  },

  kap40() {
    const { root, body, rig } = makeRig('kap40', 'hg_kap40_machinepistol_wrapshroud');
    // Chunky futuristic machine-pistol chassis with front wraparound shroud
    body.add(chamferBox('mattePoly', 0.044, 0.052, 0.27, 0, 0.012, -0.02, 0.003));
    body.add(chamferBox('tan', 0.046, 0.086, 0.045, 0, -0.042, -0.105, 0.003));
    body.add(pGuard(0.024, 'polymer'));
    body.add(pControls(0.023, 0.056, 0.016));
    body.add(pGrip('polymer', 0.096, 0.036, 0.132));
    body.add(tube('darkSteel', 0.012, -0.14, -0.195, 0.02));
    body.add(cyl('voidBlack', 0.007, 0.007, 0.008, 8, 0, 0.02, -0.196));
    const slide = new T.Group();
    slide.add(chamferBox('gunmetal', 0.038, 0.028, 0.16, 0, 0.038, 0.02, 0.003));
    slide.add(reflexOptic(0.05, 0.06, 'darkSteel', 0.024, 0.016));
    const mag = new T.Group();
    mag.add(box('parker', 0.026, 0.175, 0.042, 0, -0.135, 0.114, -0.2, 0, 0));
    mag.add(box('darkSteel', 0.03, 0.011, 0.048, 0, -0.22, 0.131, -0.2, 0, 0));
    root.add(slide, mag);
    return finishRig(root, body, rig, { muzzle: [0, 0.02, -0.2], eject: [0.026, 0.028, 0.01], mag: [0, -0.082, 0.106], bolt: [0, 0.038, 0.08], optic: [0, 0.058, 0.02], grip: [0, -0.086, 0.102], slideMesh: slide, magMesh: mag });
  },
};
