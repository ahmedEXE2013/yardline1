// Yardline — Large iGPU-Safe Urban District Maps
// Maps:
//   1. atlas_downtown     ("Downtown District")     — Multi-block avenues, intersections, corner plaza lobbies/balconies, elevated skybridge overpass, flanking alleys
//   2. medina_port_sector ("Old Quarter & Docks")   — Courtyard/street grid, twin cargo warehouses with wide roll-up bays, elevated loading-dock catwalk, container lanes
//
// Performance contract (Intel HD Graphics 4400 / integrated GPUs):
//   - Reuses the arena's shared worldMats (0: wall, 1: crate, 2: stone, 3: tile) via caller-provided add().
//   - Every structural block merges into just 4 static BufferGeometry draw calls with frustumCulled = true.
//   - Zero extra per-building dynamic lights or unique unshared materials.
//   - Deterministic cleanup via disposeUrbanDistrict(group) checking _ownedGeo / _ownedMat / _ownedTex.

export const URBAN_MAPS = Object.freeze({
  atlas_downtown: Object.freeze({
    id: 'atlas_downtown',
    name: 'Downtown District',
    half: 108,
    roadLen: 204,
    spawnZ: 68,
    spawnX: 0,
    density: 0.9,
    minimapSpan: 112,
    theme: 'urban_downtown',
    desc: 'Multi-block boulevard, 4 corner plaza towers with walkable lobbies & upper balconies, central skybridge overpass, and flanking alleys.',
    palette: Object.freeze({
      ambient: 0xc2d0dc,
      sky: 0x7ca2c8,
      fog: 0x8ea8c2,
      fogNear: 52,
      fogFar: 225,
      groundTint: 0x737982,
      roadColor: 0x454a52,
      laneColor: 0xdcc57a,
    }),
    alphaSpawns: Object.freeze([
      [0, 68], [-8, 68], [8, 68], [-16, 62], [16, 62], [0, 74],
    ]),
    bravoSpawns: Object.freeze([
      [0, -68], [-8, -68], [8, -68], [-16, -62], [16, -62], [0, -74],
    ]),
    previewRects: Object.freeze([
      // Perimeter blocks & corner towers
      { x: -46, z: -42, w: 30, d: 28, c: '#5b6572' },
      { x: 46, z: -42, w: 30, d: 28, c: '#5b6572' },
      { x: -46, z: 42, w: 30, d: 28, c: '#5b6572' },
      { x: 46, z: 42, w: 30, d: 28, c: '#5b6572' },
      // Skybridge overpass across center avenue
      { x: 0, z: 0, w: 58, d: 8, c: '#7a8899' },
      // Boulevard mid-block office facades
      { x: -72, z: 0, w: 20, d: 34, c: '#4d5663' },
      { x: 72, z: 0, w: 20, d: 34, c: '#4d5663' },
      // Central fountain / planter islands
      { x: 0, z: -26, w: 12, d: 6, c: '#9aa4b0' },
      { x: 0, z: 26, w: 12, d: 6, c: '#9aa4b0' },
      // Roads
      { x: 0, z: 0, w: 14, d: 198, c: '#383d45', isRoad: true },
      { x: 0, z: 0, w: 198, d: 14, c: '#383d45', isRoad: true },
    ]),
  }),

  medina_port_sector: Object.freeze({
    id: 'medina_port_sector',
    name: 'Old Quarter & Docks',
    half: 104,
    roadLen: 196,
    spawnZ: 64,
    spawnX: 0,
    density: 0.95,
    minimapSpan: 108,
    theme: 'urban_port',
    desc: 'Courtyard market grid, twin cargo warehouses with wide roll-up bays, elevated loading-dock catwalk, and shipping-container flanks.',
    palette: Object.freeze({
      ambient: 0xd8c9b4,
      sky: 0x8db2d0,
      fog: 0xbfa98f,
      fogNear: 48,
      fogFar: 215,
      groundTint: 0x8b8071,
      roadColor: 0x524d46,
      laneColor: 0xd2b483,
    }),
    alphaSpawns: Object.freeze([
      [0, 64], [-10, 64], [10, 64], [-22, 56], [22, 56], [0, 70],
    ]),
    bravoSpawns: Object.freeze([
      [0, -64], [-10, -64], [10, -64], [-22, -56], [22, -56], [0, -70],
    ]),
    previewRects: Object.freeze([
      // Twin dock cargo warehouses
      { x: -42, z: -26, w: 30, d: 22, c: '#7a6350' },
      { x: 42, z: 26, w: 30, d: 22, c: '#7a6350' },
      // Old quarter courtyard walls
      { x: 42, z: -38, w: 26, d: 24, c: '#9e8870' },
      { x: -42, z: 38, w: 26, d: 24, c: '#9e8870' },
      // Loading-dock elevated catwalk bridge
      { x: 0, z: 0, w: 50, d: 7, c: '#6e767d' },
      // Shipping container lanes
      { x: -74, z: 0, w: 12, d: 28, c: '#8a5244' },
      { x: 74, z: 0, w: 12, d: 28, c: '#486a7c' },
      { x: -20, z: 2, w: 10, d: 18, c: '#5c6b58' },
      { x: 20, z: -2, w: 10, d: 18, c: '#8a6844' },
      // Cross roads
      { x: 0, z: 0, w: 13, d: 190, c: '#433f3a', isRoad: true },
      { x: 0, z: 0, w: 190, d: 13, c: '#433f3a', isRoad: true },
    ]),
  }),

  avenue_blocks: Object.freeze({
    id: 'avenue_blocks',
    name: 'Avenue Blocks',
    half: 118,
    roadLen: 224,
    spawnZ: 78,
    spawnX: 0,
    density: 0.92,
    minimapSpan: 122,
    theme: 'urban_avenue',
    desc: 'Large city district with 3-story apartment blocks, commercial storefronts, wide avenue, sidewalks, crosswalks, intersections, streetlights, alleys, and tactical cover.',
    palette: Object.freeze({
      ambient: 0xc5d2de,
      sky: 0x7ca2c8,
      fog: 0x91abc2,
      fogNear: 56,
      fogFar: 245,
      groundTint: 0x6f757e,
      roadColor: 0x3b4048,
      laneColor: 0xe6d07f,
    }),
    alphaSpawns: Object.freeze([
      [0, 78], [-9, 78], [9, 78], [-18, 72], [18, 72], [0, 86],
    ]),
    bravoSpawns: Object.freeze([
      [0, -78], [-9, -78], [9, -78], [-18, -72], [18, -72], [0, -86],
    ]),
    previewRects: Object.freeze([
      // Main N-S avenue & E-W cross avenues
      { x: 0, z: 0, w: 16, d: 224, c: '#353a42', isRoad: true },
      { x: 0, z: -28, w: 220, d: 14, c: '#353a42', isRoad: true },
      { x: 0, z: 28, w: 220, d: 14, c: '#353a42', isRoad: true },
      // Sidewalks flanking main avenue
      { x: -11, z: 0, w: 6, d: 224, c: '#6e7580', isRoad: true },
      { x: 11, z: 0, w: 6, d: 224, c: '#6e7580', isRoad: true },
      // 4 multi-story apartment blocks
      { x: -50, z: -60, w: 32, d: 26, c: '#5c6674' },
      { x: 50, z: -60, w: 32, d: 26, c: '#5c6674' },
      { x: -50, z: 60, w: 32, d: 26, c: '#5c6674' },
      { x: 50, z: 60, w: 32, d: 26, c: '#5c6674' },
      // Mid-block commercial buildings
      { x: -52, z: 0, w: 28, d: 24, c: '#7a6856' },
      { x: 52, z: 0, w: 28, d: 24, c: '#7a6856' },
      // Outer alley flanking apartments
      { x: -92, z: 0, w: 20, d: 34, c: '#4d5663' },
      { x: 92, z: 0, w: 20, d: 34, c: '#4d5663' },
      // Crosswalks at intersections
      { x: 0, z: -19, w: 14, d: 3.5, c: '#dcd8ce', isRoad: true },
      { x: 0, z: -37, w: 14, d: 3.5, c: '#dcd8ce', isRoad: true },
      { x: 0, z: 19, w: 14, d: 3.5, c: '#dcd8ce', isRoad: true },
      { x: 0, z: 37, w: 14, d: 3.5, c: '#dcd8ce', isRoad: true },
    ]),
  }),

  // --- Dedicated Battle Royale Giant Maps (iGPU-safe merged worldMats) ---
  br_megacity: Object.freeze({
    id: 'br_megacity',
    name: 'Megacity Basin (BR)',
    isBR: true,
    half: 168,
    roadLen: 320,
    spawnZ: 122,
    spawnX: 0,
    density: 0.88,
    minimapSpan: 174,
    theme: 'urban_br_megacity',
    desc: 'Giant multi-district BR city: 4 outer apartment quadrants, central highway skybridge, commercial plazas, container logistics yard, and wide sightlines.',
    palette: Object.freeze({
      ambient: 0xc4d2de,
      sky: 0x769ec6,
      fog: 0x8eaac4,
      fogNear: 78,
      fogFar: 330,
      groundTint: 0x6c737c,
      roadColor: 0x383d45,
      laneColor: 0xe6d07f,
    }),
    alphaSpawns: Object.freeze([
      [0, 122], [-28, 118], [28, 118], [-64, 96], [64, 96], [0, -122],
    ]),
    bravoSpawns: Object.freeze([
      [0, -122], [-28, -118], [28, -118], [-64, -96], [64, -96], [0, 122],
    ]),
    previewRects: Object.freeze([
      { x: 0, z: 0, w: 16, d: 320, c: '#353a42', isRoad: true },
      { x: 0, z: 0, w: 320, d: 16, c: '#353a42', isRoad: true },
      { x: 0, z: -74, w: 280, d: 12, c: '#3c424b', isRoad: true },
      { x: 0, z: 74, w: 280, d: 12, c: '#3c424b', isRoad: true },
      // Outer district apartment blocks
      { x: -94, z: -102, w: 38, d: 30, c: '#5c6674' },
      { x: 94, z: -102, w: 38, d: 30, c: '#5c6674' },
      { x: -94, z: 102, w: 38, d: 30, c: '#5c6674' },
      { x: 94, z: 102, w: 38, d: 30, c: '#5c6674' },
      // Mid-ring commercial plazas
      { x: -56, z: -38, w: 28, d: 24, c: '#7a6856' },
      { x: 56, z: -38, w: 28, d: 24, c: '#7a6856' },
      { x: -56, z: 38, w: 28, d: 24, c: '#7a6856' },
      { x: 56, z: 38, w: 28, d: 24, c: '#7a6856' },
      // Central skybridge overpass
      { x: 0, z: 0, w: 62, d: 9, c: '#8191a3' },
      // East/West logistics yards
      { x: -124, z: 0, w: 24, d: 52, c: '#8a5244' },
      { x: 124, z: 0, w: 24, d: 52, c: '#486a7c' },
    ]),
  }),

  br_coast_basin: Object.freeze({
    id: 'br_coast_basin',
    name: 'Coastal Basin (BR)',
    isBR: true,
    half: 162,
    roadLen: 304,
    spawnZ: 114,
    spawnX: 0,
    density: 0.85,
    minimapSpan: 168,
    theme: 'urban_br_coast',
    desc: 'Expansive harbor BR zone: twin cargo warehouses, coastal watchtowers, old-quarter compounds, container corridors, and open beach flanks.',
    palette: Object.freeze({
      ambient: 0xd8cab6,
      sky: 0x86aecf,
      fog: 0xbda88e,
      fogNear: 74,
      fogFar: 320,
      groundTint: 0x887d6d,
      roadColor: 0x4f4a43,
      laneColor: 0xd6b885,
    }),
    alphaSpawns: Object.freeze([
      [0, 114], [-34, 108], [34, 108], [-82, 72], [82, 72], [0, -114],
    ]),
    bravoSpawns: Object.freeze([
      [0, -114], [-34, -108], [34, -108], [-82, -72], [82, -72], [0, 114],
    ]),
    previewRects: Object.freeze([
      { x: 0, z: 0, w: 14, d: 304, c: '#433f3a', isRoad: true },
      { x: 0, z: 0, w: 304, d: 14, c: '#433f3a', isRoad: true },
      // Twin dock cargo warehouses
      { x: -78, z: -48, w: 34, d: 24, c: '#7a6350' },
      { x: 78, z: 48, w: 34, d: 24, c: '#7a6350' },
      // Coastal watchtowers / courtyard compounds
      { x: 78, z: -64, w: 28, d: 26, c: '#9e8870' },
      { x: -78, z: 64, w: 28, d: 26, c: '#9e8870' },
      // Outer compounds
      { x: -46, z: -108, w: 24, d: 20, c: '#8f7d65' },
      { x: 46, z: 108, w: 24, d: 20, c: '#8f7d65' },
      // Loading-dock catwalk
      { x: 0, z: 0, w: 58, d: 8, c: '#6e767d' },
      // Container lanes
      { x: -120, z: 0, w: 16, d: 44, c: '#8a5244' },
      { x: 120, z: 0, w: 16, d: 44, c: '#486a7c' },
    ]),
  }),
});

export const URBAN_MAP_KEYS = Object.freeze(Object.keys(URBAN_MAPS));
export const BR_MAP_KEYS = Object.freeze(URBAN_MAP_KEYS.filter((k) => !!URBAN_MAPS[k]?.isBR));
export const STANDARD_MAP_KEYS = Object.freeze(URBAN_MAP_KEYS.filter((k) => !URBAN_MAPS[k]?.isBR));

export function isUrbanMap(mapKey) {
  return Object.hasOwn(URBAN_MAPS, String(mapKey || ''));
}

export function isBRMap(mapKey) {
  return isUrbanMap(mapKey) && !!URBAN_MAPS[mapKey]?.isBR;
}

export function getUrbanMapSpec(mapKey) {
  return isUrbanMap(mapKey) ? URBAN_MAPS[mapKey] : null;
}

// Helper: deterministic box-grid stairs rising along +/-Z or +/-X with safe walkable step height (<= 0.45m)
function _addStairs(add, mat, cx, cz, dirX, dirZ, width, totalH, steps, baseY = 0) {
  const stepH = totalH / steps;
  const run = 0.72;
  for (let i = 0; i < steps; i++) {
    const h = stepH * (i + 1);
    const offset = (i - (steps - 1) * 0.5) * run;
    const x = cx + dirX * offset;
    const z = cz + dirZ * offset;
    const w = dirX !== 0 ? run + 0.08 : width;
    const d = dirZ !== 0 ? run + 0.08 : width;
    add(mat, x, baseY + h * 0.5, z, w, h, d);
  }
}

// Helper: hollow corner tower / plaza building with open ground-floor lobby, roof parapet, and optional upper balcony
function _addPlazaTower(add, roofs, footprints, cx, cz, w, d, levels = 2, opts = {}) {
  const wallT = 1.05;
  const floorH = 4.6;
  const doorW = Math.max(4.4, opts.doorW || 5.2);
  const sideMat = opts.wallMat ?? 0;
  const deckMat = opts.deckMat ?? 3;
  const trimMat = opts.trimMat ?? 2;

  footprints.push({ x0: cx - w * 0.5 - 3, x1: cx + w * 0.5 + 3, z0: cz - d * 0.5 - 3, z1: cz + d * 0.5 + 3 });

  // Ground-floor slab
  add(trimMat, cx, 0.14, cz, w + 1.2, 0.28, d + 1.2);

  // Build N floors with wide doorways facing center avenue so rooms stay playable from every flank
  for (let lv = 0; lv < levels; lv++) {
    const y0 = 0.28 + lv * floorH;
    const yc = y0 + floorH * 0.5;
    const winH = lv === 0 ? 3.5 : 1.5;

    // North & South walls with wide lobby/window openings
    for (const sz of [-1, 1]) {
      const wz = cz + sz * (d * 0.5 - wallT * 0.5);
      const segW = (w - doorW) * 0.5;
      add(sideMat, cx - (doorW * 0.5 + segW * 0.5), yc, wz, segW, floorH, wallT);
      add(sideMat, cx + (doorW * 0.5 + segW * 0.5), yc, wz, segW, floorH, wallT);
      if (lv > 0) {
        add(sideMat, cx, y0 + 0.55, wz, doorW, 1.1, wallT); // waist-high window sill
      }
      add(sideMat, cx, y0 + floorH - 0.55, wz, doorW, 1.1, wallT); // lintel
      // Trim cornice
      add(trimMat, cx, y0 + floorH + 0.08, wz + sz * 0.22, w + 0.5, 0.26, 0.65);
    }

    // East & West walls with flanking passages on ground floor, shooting apertures above
    for (const sx of [-1, 1]) {
      const wx = cx + sx * (w * 0.5 - wallT * 0.5);
      const segD = (d - doorW) * 0.5;
      add(sideMat, wx, yc, cz - (doorW * 0.5 + segD * 0.5), wallT, floorH, segD);
      add(sideMat, wx, yc, cz + (doorW * 0.5 + segD * 0.5), wallT, floorH, segD);
      if (lv > 0) {
        add(sideMat, wx, y0 + 0.55, cz, wallT, 1.1, doorW);
      }
      add(sideMat, wx, y0 + floorH - 0.55, cz, wallT, 1.1, doorW);
      if (winH < 2) {
        add(trimMat, wx + sx * 0.22, y0 + floorH + 0.08, cz, 0.65, 0.26, d + 0.5);
      }
    }

    // Interior ceiling / second floor deck slab
    const topY = y0 + floorH;
    add(deckMat, cx, topY, cz, w - 0.2, 0.34, d - 0.2);

    // Subtle interior cover column/crate
    add(1, cx + (cx > 0 ? -3.2 : 3.2), y0 + 0.8, cz + (cz > 0 ? -2.2 : 2.2), 2.1, 1.6, 2.1);
  }

  // Roof parapet wall (provides rooftop cover silhouette)
  const roofY = 0.28 + levels * floorH;
  const parH = 1.15;
  add(trimMat, cx, roofY + parH * 0.5, cz - d * 0.5 + 0.45, w, parH, 0.72);
  add(trimMat, cx, roofY + parH * 0.5, cz + d * 0.5 - 0.45, w, parH, 0.72);
  add(trimMat, cx - w * 0.5 + 0.45, roofY + parH * 0.5, cz, 0.72, parH, d);
  add(trimMat, cx + w * 0.5 - 0.45, roofY + parH * 0.5, cz, 0.72, parH, d);

  // Exterior corner piers for crisp urban facade contrast
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      add(trimMat, cx + sx * (w * 0.5 + 0.12), roofY * 0.5, cz + sz * (d * 0.5 + 0.12), 1.35, roofY, 1.35);
    }
  }

  // Exterior roof/balcony access stair on the center-facing flank when enabled
  if (opts.hasStair) {
    const towardX = cx > 0 ? -1 : 1;
    const stairX = cx + towardX * (w * 0.5 + 2.15);
    _addStairs(add, trimMat, stairX, cz, 0, cz > 0 ? -1 : 1, 3.2, 4.88, 12, 0);
  }

  roofs.push([cx, cz, w, d, roofY + 0.18]);
}

// Helper: wide-bay cargo warehouse with roll-up front/back openings, loading dock apron, and crate stacks
function _addWarehouse(add, roofs, footprints, cx, cz, w, d, h = 6.2, opts = {}) {
  const wallT = 0.9;
  const bayW = Math.min(8.5, w * 0.46);
  const sideMat = opts.wallMat ?? 2;
  const roofMat = opts.roofMat ?? 3;
  const trimMat = opts.trimMat ?? 0;

  footprints.push({ x0: cx - w * 0.5 - 4, x1: cx + w * 0.5 + 4, z0: cz - d * 0.5 - 4, z1: cz + d * 0.5 + 4 });

  // Raised floor plinth
  add(trimMat, cx, 0.15, cz, w + 1.0, 0.30, d + 1.0);

  // North & South long walls with huge roll-up bay apertures
  for (const sz of [-1, 1]) {
    const wz = cz + sz * (d * 0.5 - wallT * 0.5);
    const segW = (w - bayW) * 0.5;
    add(sideMat, cx - (bayW * 0.5 + segW * 0.5), h * 0.5, wz, segW, h, wallT);
    add(sideMat, cx + (bayW * 0.5 + segW * 0.5), h * 0.5, wz, segW, h, wallT);
    add(trimMat, cx, h - 0.65, wz, bayW, 1.3, wallT + 0.25); // roll-up lintel housing
  }

  // East & West walls with pedestrian flank door
  const sideDoor = 4.0;
  for (const sx of [-1, 1]) {
    const wx = cx + sx * (w * 0.5 - wallT * 0.5);
    const segD = (d - sideDoor) * 0.5;
    add(sideMat, wx, h * 0.5, cz - (sideDoor * 0.5 + segD * 0.5), wallT, h, segD);
    add(sideMat, wx, h * 0.5, cz + (sideDoor * 0.5 + segD * 0.5), wallT, h, segD);
    add(trimMat, wx, h - 1.05, cz, wallT, 2.1, sideDoor);
  }

  // Flat corrugated warehouse roof deck + low parapet
  add(roofMat, cx, h + 0.22, cz, w + 0.8, 0.44, d + 0.8);
  add(trimMat, cx, h + 0.8, cz - d * 0.5, w + 0.8, 0.72, 0.6);
  add(trimMat, cx, h + 0.8, cz + d * 0.5, w + 0.8, 0.72, 0.6);

  // Interior forklift / pallet crate stacks for tactical CQB splits
  add(1, cx - w * 0.24, 1.25, cz - d * 0.14, 2.8, 2.5, 2.8);
  add(1, cx + w * 0.22, 1.0, cz + d * 0.16, 3.2, 2.0, 2.2);
  add(1, cx + w * 0.22, 2.75, cz + d * 0.16, 1.8, 1.5, 1.8);
  roofs.push([cx, cz, w, d, h + 0.44]);
}

// Helper: elevated skybridge or loading-dock catwalk spanning the main north-south avenue
function _addOverpassBridge(add, cx, cz, spanW, deckD, deckY, matDeck = 3, matRail = 2, addRamps = true) {
  // Deck slab
  add(matDeck, cx, deckY, cz, spanW, 0.46, deckD);
  // Side low safety parapets (crouchable cover, clear sightline)
  add(matRail, cx, deckY + 0.72, cz - deckD * 0.5 + 0.28, spanW, 1.0, 0.56);
  add(matRail, cx, deckY + 0.72, cz + deckD * 0.5 - 0.28, spanW, 1.0, 0.56);
  // Support columns strictly outside the main center driving lane (|x| >= 11m)
  for (const sx of [-1, 1]) {
    add(matRail, cx + sx * 12.2, deckY * 0.5, cz - deckD * 0.42, 1.35, deckY, 1.35);
    add(matRail, cx + sx * 12.2, deckY * 0.5, cz + deckD * 0.42, 1.35, deckY, 1.35);
    if (sx * spanW * 0.44 > 14 || sx * spanW * 0.44 < -14) {
      add(matRail, cx + sx * (spanW * 0.44), deckY * 0.5, cz, 1.4, deckY, 2.0);
    }
  }
  // Dual stepped access ramps at both ends so players and bots can fight up and over the overpass
  if (addRamps) {
    _addStairs(add, matRail, cx - spanW * 0.5 - 3.9, cz, 1, 0, deckD - 1.2, deckY, 11, 0);
    _addStairs(add, matRail, cx + spanW * 0.5 + 3.9, cz, -1, 0, deckD - 1.2, deckY, 11, 0);
  }
}

// Helper: concrete Jersey barrier cluster for mid-street cover
function _addBarrier(add, x, z, rot90 = false, len = 4.6) {
  const w = rot90 ? 0.92 : len;
  const d = rot90 ? len : 0.92;
  add(2, x, 0.62, z, w, 1.24, d);
  add(3, x, 0.18, z, rot90 ? 1.32 : len + 0.12, 0.36, rot90 ? len + 0.12 : 1.32);
}

// Helper: shipping container block (hollow-free static cover block, fast iGPU merging)
function _addContainer(add, x, z, len = 12, width = 3.2, height = 3.2, rot90 = false, mat = 1) {
  const w = rot90 ? width : len;
  const d = rot90 ? len : width;
  add(mat, x, height * 0.5, z, w, height, d);
  // Corner frame ribs
  add(2, x, height + 0.1, z, w + 0.16, 0.2, d + 0.16);
}

// Helper: 3-story residential apartment block with hollow walkable lobby, recessed window ledges, balconies, rooftop parapet & exterior stairs
function _addApartmentBlock(add, roofs, footprints, cx, cz, w, d, levels = 3, opts = {}) {
  _addPlazaTower(add, roofs, footprints, cx, cz, w, d, levels, {
    wallMat: opts.wallMat ?? 0,
    deckMat: opts.deckMat ?? 3,
    trimMat: opts.trimMat ?? 2,
    doorW: opts.doorW ?? 5.6,
    hasStair: opts.hasStair ?? true,
  });
  // Recessed balcony ledges along avenue-facing facade for crisp apartment block silhouette
  const faceDir = cx < 0 ? 1 : -1;
  const bx = cx + faceDir * (w * 0.5 + 0.95);
  for (let lv = 1; lv < levels; lv++) {
    const by = 0.28 + lv * 4.6;
    add(2, bx, by + 0.15, cz - d * 0.24, 1.9, 0.3, 4.8);
    add(0, bx + faceDir * 0.85, by + 0.65, cz - d * 0.24, 0.22, 1.0, 4.8);
    add(2, bx, by + 0.15, cz + d * 0.24, 1.9, 0.3, 4.8);
    add(0, bx + faceDir * 0.85, by + 0.65, cz + d * 0.24, 0.22, 1.0, 4.8);
  }
  // Rooftop HVAC utility housing (cover + skyline silhouette)
  const roofY = 0.28 + levels * 4.6;
  add(0, cx - w * 0.22, roofY + 0.95, cz + d * 0.18, 3.4, 1.9, 2.8);
  add(1, cx + w * 0.24, roofY + 0.7, cz - d * 0.2, 2.6, 1.4, 2.2);
}

// Helper: commercial building with wide storefront bay, projecting awning, and low roof sign parapet
function _addCommercialBuilding(add, roofs, footprints, cx, cz, w, d, opts = {}) {
  _addPlazaTower(add, roofs, footprints, cx, cz, w, d, 2, {
    wallMat: opts.wallMat ?? 2,
    deckMat: opts.deckMat ?? 3,
    trimMat: opts.trimMat ?? 0,
    doorW: opts.doorW ?? 6.4,
    hasStair: opts.hasStair ?? false,
  });
  const faceDir = cx < 0 ? 1 : -1;
  // Storefront awning facing the central avenue
  add(1, cx + faceDir * (w * 0.5 + 1.15), 3.65, cz, 2.3, 0.28, d * 0.82);
  // Roof signage parapet facing the street
  const roofY = 0.28 + 2 * 4.6;
  add(0, cx + faceDir * (w * 0.5 - 0.55), roofY + 1.5, cz, 0.55, 1.5, d * 0.54);
}

// Helper: crosswalk zebra bars laid flush on avenue surface (batched into shared trim material)
function _addCrosswalk(add, cx, cz, horizontal = true, width = 13.6) {
  const stripes = 6;
  const step = width / stripes;
  for (let i = 0; i < stripes; i++) {
    const offset = -width * 0.5 + step * (i + 0.5);
    if (horizontal) {
      add(0, cx + offset, 0.035, cz, step * 0.52, 0.05, 3.2);
    } else {
      add(0, cx, 0.035, cz + offset, 3.2, 0.05, step * 0.52);
    }
  }
}

// Helper: streetlight pole + cantilever arm + lamp head (strictly off-lane, batched geometry)
function _addStreetLight(add, x, z, armDirX = 1) {
  add(2, x, 3.6, z, 0.36, 7.2, 0.36);
  add(2, x + armDirX * 1.15, 7.05, z, 2.3, 0.24, 0.24);
  add(0, x + armDirX * 2.1, 6.88, z, 0.72, 0.24, 0.42);
}

export function populateUrbanDistrict(mapKey, M, rng, add, roofs, footprints, towerSpots) {
  const spec = getUrbanMapSpec(mapKey);
  if (!spec) return { built: false, mapKey };

  // Reserve central avenue + spawn zones in footprints so no secondary props collide with spawns
  footprints.push({ x0: -12, x1: 12, z0: spec.spawnZ - 14, z1: spec.spawnZ + 14 });
  footprints.push({ x0: -12, x1: 12, z0: -spec.spawnZ - 14, z1: -spec.spawnZ + 14 });

  if (mapKey === 'atlas_downtown') {
    // 4 Corner Plaza Multi-Level Towers (walkable lobbies, balconies, exterior stairs toward avenue)
    _addPlazaTower(add, roofs, footprints, -46, -42, 26, 24, 2, { wallMat: 0, deckMat: 3, trimMat: 2, hasStair: true });
    _addPlazaTower(add, roofs, footprints, 46, -42, 26, 24, 2, { wallMat: 0, deckMat: 3, trimMat: 2, hasStair: true });
    _addPlazaTower(add, roofs, footprints, -46, 42, 26, 24, 2, { wallMat: 0, deckMat: 3, trimMat: 2, hasStair: true });
    _addPlazaTower(add, roofs, footprints, 46, 42, 26, 24, 2, { wallMat: 0, deckMat: 3, trimMat: 2, hasStair: true });

    // Central Elevated Skybridge Overpass linking east and west mid-town districts
    _addOverpassBridge(add, 0, 0, 48, 7.6, 4.6, 3, 2, true);
    towerSpots.push([0, 0, 4.86]);

    // West & East Mid-Block Commercial Facades (creating crisp flanking service alleys)
    _addPlazaTower(add, roofs, footprints, -74, 0, 18, 30, 2, { wallMat: 2, deckMat: 3, trimMat: 0, doorW: 4.8 });
    _addPlazaTower(add, roofs, footprints, 74, 0, 18, 30, 2, { wallMat: 2, deckMat: 3, trimMat: 0, doorW: 4.8 });

    // Street-level planters / fountain medians (broken sightlines down main N-S boulevard)
    for (const mz of [-28, 28]) {
      add(2, 0, 0.58, mz, 9.5, 1.16, 4.4);
      add(3, 0, 1.24, mz, 8.2, 0.28, 3.2);
      // Corner bollards & waist-high cover
      add(0, -5.6, 0.65, mz, 0.85, 1.3, 0.85);
      add(0, 5.6, 0.65, mz, 0.85, 1.3, 0.85);
    }

    // Spawn plaza jersey barriers & tactical kiosks
    for (const sz of [-54, 54]) {
      _addBarrier(add, -9.5, sz, false, 4.4);
      _addBarrier(add, 9.5, sz, false, 4.4);
      add(1, -18.5, 0.95, sz * 0.92, 2.8, 1.9, 2.2);
      add(1, 18.5, 0.95, sz * 0.92, 2.8, 1.9, 2.2);
    }

    // East-West avenue cover barriers + bus-stop/kiosk slabs
    for (const mx of [-24, 24]) {
      _addBarrier(add, mx, -15, true, 4.6);
      _addBarrier(add, mx, 15, true, 4.6);
      add(0, mx, 1.5, -24, 5.2, 3.0, 2.8);
      add(0, mx, 1.5, 24, 5.2, 3.0, 2.8);
    }

    // Outer alley perimeter supply crates & low garden walls
    for (const ax of [-88, 88]) {
      for (const az of [-54, -28, 28, 54]) {
        add(1, ax, 1.1, az, 3.2, 2.2, 2.6);
      }
      add(2, ax, 1.25, 0, 1.4, 2.5, 14);
    }
    // North & South avenue end backdrops (low civic retaining walls framing spawn)
    for (const sz of [-84, 84]) {
      add(2, -26, 1.3, sz, 18, 2.6, 1.4);
      add(2, 26, 1.3, sz, 18, 2.6, 1.4);
      add(0, 0, 1.8, sz + (sz > 0 ? 5 : -5), 22, 3.6, 1.6);
    }

    // Streetlight/utility pillars along main boulevard (strictly off-lane)
    for (let z = -66; z <= 66; z += 22) {
      if (Math.abs(z) < 10) continue;
      add(2, -8.5, 3.2, z, 0.45, 6.4, 0.45);
      add(2, 8.5, 3.2, z, 0.45, 6.4, 0.45);
    }

    return { built: true, mapKey, spec, landmarkCount: 8 };
  }

  if (mapKey === 'avenue_blocks') {
    // Raised sidewalks along both sides of the main N-S avenue (broken cleanly at E-W cross intersections z = ±28)
    const sideSegments = [
      [-86, -42],
      [-14, 14],
      [42, 86],
    ];
    for (const [z0, z1] of sideSegments) {
      const len = z1 - z0;
      const cz = (z0 + z1) * 0.5;
      add(3, -11.2, 0.11, cz, 5.2, 0.22, len);
      add(3, 11.2, 0.11, cz, 5.2, 0.22, len);
      // Curbs
      add(2, -8.55, 0.12, cz, 0.28, 0.24, len);
      add(2, 8.55, 0.12, cz, 0.28, 0.24, len);
    }

    // Crosswalks at both major intersections (z = ±28) & pedestrian E-W crossings
    for (const iz of [-28, 28]) {
      _addCrosswalk(add, 0, iz - 8.6, true, 14.0);
      _addCrosswalk(add, 0, iz + 8.6, true, 14.0);
      _addCrosswalk(add, -11.6, iz, false, 11.6);
      _addCrosswalk(add, 11.6, iz, false, 11.6);
    }

    // 4 Multi-story 3-level Apartment Blocks flanking upper & lower avenue quadrants
    _addApartmentBlock(add, roofs, footprints, -50, -60, 32, 26, 3, { wallMat: 0, deckMat: 3, trimMat: 2, hasStair: true });
    _addApartmentBlock(add, roofs, footprints, 50, -60, 32, 26, 3, { wallMat: 0, deckMat: 3, trimMat: 2, hasStair: true });
    _addApartmentBlock(add, roofs, footprints, -50, 60, 32, 26, 3, { wallMat: 0, deckMat: 3, trimMat: 2, hasStair: true });
    _addApartmentBlock(add, roofs, footprints, 50, 60, 32, 26, 3, { wallMat: 0, deckMat: 3, trimMat: 2, hasStair: true });

    // 2 Mid-block Commercial Storefront Buildings between the cross avenues
    _addCommercialBuilding(add, roofs, footprints, -52, 0, 28, 24, { wallMat: 2, deckMat: 3, trimMat: 0, doorW: 6.4 });
    _addCommercialBuilding(add, roofs, footprints, 52, 0, 28, 24, { wallMat: 2, deckMat: 3, trimMat: 0, doorW: 6.4 });

    // Outer service-alley flanking 2-story apartments (creating parallel flanking lanes)
    _addApartmentBlock(add, roofs, footprints, -92, 0, 20, 34, 2, { wallMat: 2, deckMat: 3, trimMat: 0, hasStair: false });
    _addApartmentBlock(add, roofs, footprints, 92, 0, 20, 34, 2, { wallMat: 2, deckMat: 3, trimMat: 0, hasStair: false });

    // Central median islands & planter cover along main avenue (breaks direct spawn-to-spawn sniping)
    for (const mz of [-48, 0, 48]) {
      add(2, 0, 0.56, mz, 5.4, 1.12, 8.2);
      add(3, 0, 1.18, mz, 4.4, 0.24, 6.8);
      if (mz === 0) towerSpots.push([0, 0, 1.3]);
    }

    // Tactical cover props: Jersey barriers, bus-stop kiosks, delivery crates near alleys & intersections
    for (const sz of [-66, 66]) {
      _addBarrier(add, -12.0, sz, false, 4.6);
      _addBarrier(add, 12.0, sz, false, 4.6);
      add(1, -24, 1.0, sz * 0.94, 3.0, 2.0, 2.4);
      add(1, 24, 1.0, sz * 0.94, 3.0, 2.0, 2.4);
    }
    for (const mx of [-26, 26]) {
      // Bus-stop shelter kiosks on cross avenue flanks
      add(0, mx, 1.5, -18, 5.6, 3.0, 2.2);
      add(0, mx, 1.5, 18, 5.6, 3.0, 2.2);
      _addBarrier(add, mx, -37, true, 4.8);
      _addBarrier(add, mx, 37, true, 4.8);
    }
    // Alley delivery crate clusters
    for (const ax of [-74, 74]) {
      for (const az of [-60, -28, 28, 60]) {
        add(1, ax, 1.0, az, 3.0, 2.0, 2.6);
      }
      add(2, ax, 1.25, -42, 1.4, 2.5, 8.0);
      add(2, ax, 1.25, 42, 1.4, 2.5, 8.0);
    }

    // Spawn plaza civic retaining backdrops (protected Alpha/Bravo spawns)
    for (const sz of [-96, 96]) {
      add(2, -28, 1.4, sz, 22, 2.8, 1.6);
      add(2, 28, 1.4, sz, 22, 2.8, 1.6);
      add(0, 0, 2.0, sz + (sz > 0 ? 5.5 : -5.5), 24, 4.0, 1.6);
    }

    // Streetlights lining the main avenue (strictly on sidewalks)
    for (const lz of [-74, -48, -14, 14, 48, 74]) {
      _addStreetLight(add, -9.8, lz, 1);
      _addStreetLight(add, 9.8, lz, -1);
    }
    // Cross-avenue intersection streetlights
    for (const lx of [-34, 34]) {
      _addStreetLight(add, lx, -21, 0);
      _addStreetLight(add, lx, 21, 0);
    }

    return { built: true, mapKey, spec, landmarkCount: 12 };
  }

  if (mapKey === 'br_megacity') {
    // Raised sidewalks flanking central N-S spine (broken cleanly at cross avenues z = ±74 and z = 0)
    for (const [z0, z1] of [[-144, -84], [-64, -12], [12, 64], [84, 144]]) {
      const len = z1 - z0;
      const cz = (z0 + z1) * 0.5;
      add(3, -11.4, 0.11, cz, 5.2, 0.22, len);
      add(3, 11.4, 0.11, cz, 5.2, 0.22, len);
    }

    // Crosswalks at major intersections
    for (const iz of [-74, 0, 74]) {
      _addCrosswalk(add, 0, iz - 9.5, true, 14.0);
      _addCrosswalk(add, 0, iz + 9.5, true, 14.0);
    }

    // 4 Outer Quadrant 3-Story Apartment Districts (stairs + balconies)
    _addApartmentBlock(add, roofs, footprints, -94, -104, 34, 26, 3, { wallMat: 0, deckMat: 3, trimMat: 2, hasStair: true });
    _addApartmentBlock(add, roofs, footprints, 94, -104, 34, 26, 3, { wallMat: 0, deckMat: 3, trimMat: 2, hasStair: true });
    _addApartmentBlock(add, roofs, footprints, -94, 104, 34, 26, 3, { wallMat: 0, deckMat: 3, trimMat: 2, hasStair: true });
    _addApartmentBlock(add, roofs, footprints, 94, 104, 34, 26, 3, { wallMat: 0, deckMat: 3, trimMat: 2, hasStair: true });

    // 4 Mid-Ring Commercial Storefront Plazas
    _addCommercialBuilding(add, roofs, footprints, -56, -40, 28, 22, { wallMat: 2, deckMat: 3, trimMat: 0, doorW: 6.4 });
    _addCommercialBuilding(add, roofs, footprints, 56, -40, 28, 22, { wallMat: 2, deckMat: 3, trimMat: 0, doorW: 6.4 });
    _addCommercialBuilding(add, roofs, footprints, -56, 40, 28, 22, { wallMat: 2, deckMat: 3, trimMat: 0, doorW: 6.4 });
    _addCommercialBuilding(add, roofs, footprints, 56, 40, 28, 22, { wallMat: 2, deckMat: 3, trimMat: 0, doorW: 6.4 });

    // Central Highway Overpass Skybridge (key landmark & elevated sightline)
    _addOverpassBridge(add, 0, 0, 56, 8.2, 4.6, 3, 2, true);
    towerSpots.push([0, 0, 4.86]);
    towerSpots.push([-56, -40, 4.2]);
    towerSpots.push([56, 40, 4.2]);

    // North & South Entry Plaza Compounds
    _addPlazaTower(add, roofs, footprints, -40, -124, 24, 20, 2, { wallMat: 0, deckMat: 3, trimMat: 2, hasStair: true });
    _addPlazaTower(add, roofs, footprints, 40, 124, 24, 20, 2, { wallMat: 0, deckMat: 3, trimMat: 2, hasStair: true });

    // West & East Logistics Container Yards
    for (const sx of [-1, 1]) {
      for (const cz of [-28, -12, 12, 28]) {
        _addContainer(add, sx * 124, cz, 14, 3.6, 3.2, true, cz > 0 ? 1 : 0);
      }
      _addContainer(add, sx * 102, 0, 12, 3.4, 3.0, false, 1);
      // Flanking service walls breaking long sniper lines
      add(2, sx * 144, 1.4, -56, 1.5, 2.8, 24);
      add(2, sx * 144, 1.4, 56, 1.5, 2.8, 24);
    }

    // Boulevard cover islands, kiosks & Jersey barriers
    for (const mz of [-102, -46, 46, 102]) {
      add(2, 0, 0.56, mz, 5.8, 1.12, 7.6);
      add(3, 0, 1.18, mz, 4.6, 0.24, 6.4);
      _addBarrier(add, -14, mz * 0.72, false, 4.8);
      _addBarrier(add, 14, mz * 0.72, false, 4.8);
    }
    for (const mx of [-84, -32, 32, 84]) {
      _addBarrier(add, mx, -74, true, 5.0);
      _addBarrier(add, mx, 74, true, 5.0);
      add(1, mx, 1.0, -14, 3.2, 2.0, 2.6);
      add(1, mx, 1.0, 14, 3.2, 2.0, 2.6);
    }

    // Streetlights lining the main avenue (low static geometry cost)
    for (const lz of [-116, -86, -54, -22, 22, 54, 86, 116]) {
      _addStreetLight(add, -10.2, lz, 1);
      _addStreetLight(add, 10.2, lz, -1);
    }

    // Deterministic peripheral cover clusters (supply crates & barricades)
    for (let i = 0; i < 16; i++) {
      const px = (rng() > 0.5 ? 1 : -1) * (36 + rng() * 108);
      const pz = (rng() - 0.5) * 240;
      if (Math.abs(pz) < 16 || Math.abs(Math.abs(pz) - 74) < 12) continue;
      add(1, px, 0.9, pz, 2.8, 1.8, 2.4);
    }

    return { built: true, mapKey, spec, landmarkCount: 16 };
  }

  if (mapKey === 'br_coast_basin') {
    // Twin massive cargo warehouses flanking central harbor highway
    _addWarehouse(add, roofs, footprints, -78, -48, 34, 24, 6.4, { wallMat: 2, roofMat: 3, trimMat: 0 });
    _addWarehouse(add, roofs, footprints, 78, 48, 34, 24, 6.4, { wallMat: 2, roofMat: 3, trimMat: 0 });

    // Coastal watchtower / courtyard compounds
    _addPlazaTower(add, roofs, footprints, 78, -64, 28, 24, 2, { wallMat: 2, deckMat: 3, trimMat: 0, doorW: 5.2, hasStair: true });
    _addPlazaTower(add, roofs, footprints, -78, 64, 28, 24, 2, { wallMat: 2, deckMat: 3, trimMat: 0, doorW: 5.2, hasStair: true });
    _addPlazaTower(add, roofs, footprints, -46, -108, 24, 20, 2, { wallMat: 0, deckMat: 3, trimMat: 2, hasStair: true });
    _addPlazaTower(add, roofs, footprints, 46, 108, 24, 20, 2, { wallMat: 0, deckMat: 3, trimMat: 2, hasStair: true });

    // Central Elevated Loading-Dock Catwalk Bridge
    _addOverpassBridge(add, 0, 0, 54, 7.2, 4.4, 3, 2, true);
    towerSpots.push([0, 0, 4.66]);
    towerSpots.push([78, -64, 4.0]);
    towerSpots.push([-78, 64, 4.0]);

    // Outer Shipping Container Corridors
    for (const sx of [-1, 1]) {
      _addContainer(add, sx * 120, -24, 15, 3.5, 3.2, true, 1);
      _addContainer(add, sx * 120, 0, 14, 3.5, 3.2, true, 0);
      _addContainer(add, sx * 120, 24, 15, 3.5, 3.2, true, 1);
      _addContainer(add, sx * 36, sx * -26, 13, 3.2, 3.0, false, 1);
      _addContainer(add, sx * 34, sx * 28, 12, 3.2, 3.0, true, 0);
    }

    // Coastal seawall parapets along North/South rims
    for (const sz of [-138, 138]) {
      add(2, -52, 1.45, sz, 38, 2.9, 1.8);
      add(2, 52, 1.45, sz, 38, 2.9, 1.8);
      add(2, 0, 1.9, sz + (sz > 0 ? 5 : -5), 24, 3.8, 1.8);
    }

    // Market arcade walls & dockside jersey barriers
    for (const sz of [-84, -36, 36, 84]) {
      _addBarrier(add, -12, sz, false, 4.8);
      _addBarrier(add, 12, sz, false, 4.8);
      add(1, -30, 1.05, sz * 0.9, 3.2, 2.1, 2.4);
      add(1, 30, 1.05, sz * 0.9, 3.2, 2.1, 2.4);
    }

    // Harbor cargo pallets & natural rock-like stone cover outcrops
    for (let i = 0; i < 18; i++) {
      const px = (rng() > 0.5 ? 1 : -1) * (24 + rng() * 116);
      const pz = (rng() - 0.5) * 232;
      if (Math.abs(pz) < 14) continue;
      add(i % 2 ? 1 : 2, px, 0.85, pz, 2.6 + (i % 3) * 0.6, 1.7, 2.2);
    }

    return { built: true, mapKey, spec, landmarkCount: 14 };
  }

  // mapKey === 'medina_port_sector' ("Old Quarter & Docks")
  // Twin Cargo Warehouses with wide roll-up bays
  _addWarehouse(add, roofs, footprints, -42, -26, 28, 20, 6.2, { wallMat: 2, roofMat: 3, trimMat: 0 });
  _addWarehouse(add, roofs, footprints, 42, 26, 28, 20, 6.2, { wallMat: 2, roofMat: 3, trimMat: 0 });

  // Old Quarter courtyard buildings (warm stone multi-door layouts)
  _addPlazaTower(add, roofs, footprints, 42, -38, 24, 22, 2, { wallMat: 2, deckMat: 3, trimMat: 0, doorW: 5.0, hasStair: true });
  _addPlazaTower(add, roofs, footprints, -42, 38, 24, 22, 2, { wallMat: 2, deckMat: 3, trimMat: 0, doorW: 5.0, hasStair: true });

  // Elevated Loading-Dock Catwalk Bridge crossing central dock road
  _addOverpassBridge(add, 0, 0, 42, 6.8, 4.2, 3, 2, true);
  towerSpots.push([0, 0, 4.46]);

  // Shipping Container Flanking Corridors (clean parallel lanes, tactical head-glitches)
  _addContainer(add, -74, -14, 13, 3.4, 3.2, true, 1);
  _addContainer(add, -74, 14, 13, 3.4, 3.2, true, 0);
  _addContainer(add, -68, 0, 12, 3.4, 3.2, true, 1);

  _addContainer(add, 74, -14, 13, 3.4, 3.2, true, 0);
  _addContainer(add, 74, 14, 13, 3.4, 3.2, true, 1);
  _addContainer(add, 68, 0, 12, 3.4, 3.2, true, 1);

  // Mid-dock staggered container lane splits
  _addContainer(add, -20, -16, 11, 3.2, 3.0, true, 1);
  _addContainer(add, 20, 16, 11, 3.2, 3.0, true, 1);
  _addContainer(add, -18, 20, 9.5, 3.2, 3.0, false, 0);
  _addContainer(add, 18, -20, 9.5, 3.2, 3.0, false, 0);

  // Courtyard arcade colonnade walls around center cross-street
  for (const sx of [-1, 1]) {
    add(2, sx * 12, 1.0, -48, 8.5, 2.0, 1.2);
    add(2, sx * 12, 1.0, 48, 8.5, 2.0, 1.2);
    // Low market stalls
    add(1, sx * 18, 0.72, -38, 4.2, 1.44, 2.4);
    add(1, sx * 18, 0.72, 38, 4.2, 1.44, 2.4);
  }

  // Dockyard jersey barriers & cargo crates near spawns
  for (const sz of [-50, 50]) {
    _addBarrier(add, -8.5, sz, false, 4.2);
    _addBarrier(add, 8.5, sz, false, 4.2);
    add(1, -24, 1.15, sz * 1.1, 3.0, 2.3, 2.4);
    add(1, 24, 1.15, sz * 1.1, 3.0, 2.3, 2.4);
  }

  // Harbor seawall / old-quarter parapet framing north & south edges
  for (const sz of [-82, 82]) {
    add(2, -28, 1.45, sz, 22, 2.9, 1.6);
    add(2, 28, 1.45, sz, 22, 2.9, 1.6);
    add(2, 0, 1.9, sz + (sz > 0 ? 4 : -4), 18, 3.8, 1.6);
  }

  // Random minor wooden cargo pallets near perimeter walls (deterministic via rng)
  for (let i = 0; i < 8; i++) {
    const px = (rng() > 0.5 ? 1 : -1) * (54 + rng() * 24);
    const pz = (rng() - 0.5) * 116;
    if (Math.abs(pz) < 12) continue;
    add(1, px, 0.75, pz, 2.1, 1.5, 2.1);
  }

  return { built: true, mapKey, spec, landmarkCount: 9 };
}

// Deterministic cleanup helper for any optional owned urban props attached to a group
export function disposeUrbanDistrict(group) {
  if (!group) return { geos: 0, mats: 0, texs: 0 };
  let geos = 0;
  let mats = 0;
  let texs = 0;
  const seenGeo = new Set();
  const seenMat = new Set();
  const seenTex = new Set();
  group.traverse?.((obj) => {
    const ud = obj.userData || {};
    if (ud._ownedGeo && obj.geometry && !seenGeo.has(obj.geometry)) {
      seenGeo.add(obj.geometry);
      obj.geometry.dispose?.();
      geos++;
    }
    if (ud._ownedMat && obj.material) {
      const arr = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of arr) {
        if (!m || seenMat.has(m)) continue;
        seenMat.add(m);
        if (ud._ownedTex && m.map && !seenTex.has(m.map)) {
          seenTex.add(m.map);
          m.map.dispose?.();
          texs++;
        }
        m.dispose?.();
        mats++;
      }
    }
  });
  return { geos, mats, texs };
}
