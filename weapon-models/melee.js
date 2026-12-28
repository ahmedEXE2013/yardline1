// 6 bespoke Melee (melee) viewmodel builders — distinct blades, ring, axe spike, bat taper, wrench jaw.
import * as T from '../three.module.min.js';
import { box, cyl, cone, torus, ext, chamferBox, makeRig, finishRig } from './primitives.js';

export const MELEE_BUILDERS = {
  combat_knife() {
    const { root, body, rig } = makeRig('combat_knife', 'melee_combat_knife_kabar_sawback');
    // Stacked-leather Ka-Bar ribbed handle, brass pommel cap, & chamfered steel crossguard
    body.add(cyl('walnut', 0.018, 0.018, 0.135, 12, 0, -0.01, 0.04, Math.PI / 2, 0, 0));
    for (let i = 0; i < 5; i++) body.add(torus('rubber', 0.019, 0.002, Math.PI * 2, 0, -0.01, -0.01 + i * 0.024, 0, 0, 0));
    body.add(cyl('brass', 0.02, 0.018, 0.014, 10, 0, -0.01, 0.112)); // pommel cap
    body.add(chamferBox('darkSteel', 0.012, 0.072, 0.014, 0, -0.01, -0.032, 0.002));
    // Sweeping clip-point blade with fuller groove & sawback teeth
    body.add(ext('chrome', 0.008, [-0.038, 0.008, -0.22, 0.016, -0.275, -0.012, -0.215, -0.032, -0.038, -0.028]));
    body.add(box('darkSteel', 0.01, 0.006, 0.11, 0, -0.006, -0.11));
    for (let i = 0; i < 5; i++) body.add(box('steel', 0.009, 0.006, 0.007, 0, 0.013 + i * 0.001, -0.065 - i * 0.022));
    return finishRig(root, body, rig, { muzzle: [0, -0.01, -0.28], eject: [0, 0, 0], mag: [0, 0, 0], bolt: [0, 0, 0], optic: [0, 0.02, -0.1], grip: [0, -0.01, 0.05] });
  },

  karambit() {
    const { root, body, rig } = makeRig('karambit', 'melee_karambit_curved_talon_ring');
    // Iconic oversized finger retention ring with chamfered collar & pinned grip scales
    body.add(torus('darkSteel', 0.026, 0.007, Math.PI * 2, 0, -0.018, 0.1, 0, Math.PI / 2, 0));
    body.add(torus('chrome', 0.026, 0.0022, Math.PI * 2, 0, -0.018, 0.1, 0, Math.PI / 2, 0));
    body.add(ext('mattePoly', 0.02, [-0.015, 0.01, 0.08, 0.004, 0.08, -0.032, -0.015, -0.026]));
    body.add(cyl('chrome', 0.0038, 0.0038, 0.023, 8, 0, -0.01, 0.015, 0, 0, Math.PI / 2));
    body.add(cyl('chrome', 0.0038, 0.0038, 0.023, 8, 0, -0.012, 0.056, 0, 0, Math.PI / 2));
    // Dramatic curved claw talon blade with spine jimping
    body.add(ext('titanium', 0.007, [-0.012, 0.008, -0.095, -0.004, -0.165, -0.058, -0.19, -0.125, -0.132, -0.072, -0.068, -0.034, -0.012, -0.024]));
    for (let i = 0; i < 4; i++) body.add(box('darkSteel', 0.009, 0.005, 0.005, 0, 0.007 - i * 0.003, -0.028 - i * 0.016));
    return finishRig(root, body, rig, { muzzle: [0, -0.12, -0.195], eject: [0, 0, 0], mag: [0, 0, 0], bolt: [0, 0, 0], optic: [0, 0.02, -0.02], grip: [0, -0.012, 0.04] });
  },

  tactical_axe() {
    const { root, body, rig } = makeRig('tactical_axe', 'melee_tactical_axe_blade_rearspike');
    // Composite tomahawk handle shaft with rubberized grip wrap & bolt-pinned cheeks
    body.add(ext('mattePoly', 0.024, [-0.016, 0.12, 0.016, 0.12, 0.022, -0.28, -0.018, -0.28], 0, 0, -0.08, 0, Math.PI / 2, 0));
    for (let i = 0; i < 4; i++) body.add(box('rubber', 0.027, 0.014, 0.042, 0, -0.23 + i * 0.034, -0.08));
    body.add(cyl('chrome', 0.0045, 0.0045, 0.03, 8, 0, 0.072, -0.078, 0, 0, Math.PI / 2));
    body.add(cyl('chrome', 0.0045, 0.0045, 0.03, 8, 0, 0.092, -0.078, 0, 0, Math.PI / 2));
    // Aggressive beveled front blade + rear piercing spike
    body.add(ext('darkSteel', 0.014, [-0.085, 0.095, -0.185, 0.135, -0.19, 0.005, -0.085, 0.042]));
    body.add(ext('chrome', 0.01, [-0.175, 0.132, -0.195, 0.136, -0.198, 0.002, -0.175, 0.006]));
    body.add(ext('darkSteel', 0.012, [-0.065, 0.095, 0.028, 0.082, -0.065, 0.052]));
    return finishRig(root, body, rig, { muzzle: [0, 0.08, -0.2], eject: [0, 0, 0], mag: [0, 0, 0], bolt: [0, 0, 0], optic: [0, 0.12, -0.08], grip: [0, -0.14, -0.08] });
  },

  machete() {
    const { root, body, rig } = makeRig('machete', 'melee_machete_long_wide_jungleblade');
    body.add(ext('polymer', 0.024, [-0.02, 0.012, 0.11, 0.006, 0.11, -0.036, -0.02, -0.028]));
    // Full-tang brass rivets & lanyard hole
    for (const rz of [0.005, 0.045, 0.085]) {
      body.add(cyl('brass', 0.004, 0.004, 0.027, 8, 0, -0.012, rz, 0, 0, Math.PI / 2));
    }
    body.add(cyl('voidBlack', 0.0045, 0.0045, 0.028, 8, 0, -0.022, 0.098, 0, 0, Math.PI / 2));
    // Long wide sweeping jungle blade flaring toward belly tip
    body.add(ext('steel', 0.007, [-0.02, 0.014, -0.34, 0.022, -0.44, -0.008, -0.39, -0.058, -0.22, -0.046, -0.02, -0.024]));
    body.add(ext('chrome', 0.006, [-0.02, -0.02, -0.22, -0.044, -0.39, -0.058, -0.44, -0.01, -0.38, -0.048, -0.22, -0.036, -0.02, -0.016]));
    return finishRig(root, body, rig, { muzzle: [0, -0.01, -0.445], eject: [0, 0, 0], mag: [0, 0, 0], bolt: [0, 0, 0], optic: [0, 0.03, -0.16], grip: [0, -0.015, 0.05] });
  },

  baseball_bat() {
    const { root, body, rig } = makeRig('baseball_bat', 'melee_baseball_bat_tapered_ash');
    // Taped knob + ribbed pine-tar grip wrap + smooth flared ash barrel + cupped end
    body.add(cyl('rubber', 0.016, 0.02, 0.018, 14, 0, -0.01, 0.125));
    body.add(cyl('mattePoly', 0.014, 0.013, 0.16, 14, 0, -0.01, 0.04));
    for (let i = 0; i < 6; i++) body.add(torus('rubber', 0.0142, 0.0018, Math.PI * 2, 0, -0.01, -0.025 + i * 0.024, 0, 0, 0));
    body.add(cyl('birch', 0.024, 0.014, 0.18, 16, 0, -0.01, -0.13));
    body.add(cyl('birch', 0.034, 0.024, 0.24, 16, 0, -0.01, -0.34));
    body.add(cone('birch', 0.034, 0.022, 16, 0, -0.01, -0.471));
    body.add(cyl('walnut', 0.018, 0.018, 0.008, 12, 0, -0.01, -0.48)); // cupped end recess
    return finishRig(root, body, rig, { muzzle: [0, -0.01, -0.485], eject: [0, 0, 0], mag: [0, 0, 0], bolt: [0, 0, 0], optic: [0, 0.025, -0.2], grip: [0, -0.01, 0.05] });
  },

  wrench() {
    const { root, body, rig } = makeRig('wrench', 'melee_wrench_crescent_cjaw_knurl');
    // Forged steel flat shaft with chamfered beam edges, stamped recess, & hang hole
    body.add(chamferBox('chrome', 0.012, 0.034, 0.34, 0, -0.01, -0.06, 0.002));
    body.add(box('parker', 0.014, 0.014, 0.22, 0, -0.01, -0.05));
    body.add(cyl('voidBlack', 0.007, 0.007, 0.016, 8, 0, -0.01, 0.085, 0, 0, Math.PI / 2));
    // Heavy offset crescent C-shaped jaw head + grooved worm-gear thumbwheel
    body.add(ext('chrome', 0.018, [-0.21, 0.028, -0.285, 0.048, -0.325, 0.015, -0.285, 0.004, -0.265, -0.026, -0.315, -0.038, -0.285, -0.068, -0.21, -0.042]));
    body.add(box('darkSteel', 0.019, 0.006, 0.04, 0, 0.008, -0.29)); // jaw guide track
    body.add(cyl('darkSteel', 0.012, 0.012, 0.026, 12, 0, -0.01, -0.248, 0, 0, Math.PI / 2));
    body.add(torus('steel', 0.0125, 0.002, Math.PI * 2, 0, -0.01, -0.248, 0, Math.PI / 2, 0));
    return finishRig(root, body, rig, { muzzle: [0, -0.01, -0.33], eject: [0, 0, 0], mag: [0, 0, 0], bolt: [0, 0, 0], optic: [0, 0.03, -0.2], grip: [0, -0.01, 0.06] });
  },
};
