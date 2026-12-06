export interface Box3D {
  /** Center X, Y (height upward), Z */
  x: number;
  y: number;
  z: number;
  /** Width (X), Height (Y), Depth (Z) */
  w: number;
  h: number;
  d: number;
  color: string;
  stroke?: string;
  isWater?: boolean;
  isEmissive?: boolean;
}

export interface Citadel3DModelSpec {
  id: string;
  obstacleIds: string[];
  zoneId: 'great-bath' | 'pillared-hall';
  title: string;
  subtitle: string;
  eraLabel: string;
  summary: string;
  architecturalFacts: string[];
  sourceCitation: string;
  defaultYaw: number;
  defaultPitch: number;
  defaultZoom: number;
  boxes: Box3D[];
}

function buildGreatBathBoxes(): Box3D[] {
  const boxes: Box3D[] = [];
  // Raised Citadel mud-brick substructure podium
  boxes.push({ x: 0, y: -18, z: 0, w: 230, h: 24, d: 185, color: '#C59260' });
  // Baked-brick paved terrace floor
  boxes.push({ x: 0, y: -4, z: 0, w: 214, h: 6, d: 170, color: '#D9AE7E' });

  // Outer courtyard walls (West, East, North, South low entry)
  boxes.push({ x: -96, y: 20, z: 0, w: 12, h: 42, d: 162, color: '#B85D3B' });
  boxes.push({ x: 96, y: 20, z: 0, w: 12, h: 42, d: 162, color: '#B85D3B' });
  boxes.push({ x: 0, y: 20, z: -76, w: 204, h: 42, d: 12, color: '#AE5233' });
  // South wall with wide central gateway
  boxes.push({ x: -60, y: 18, z: 76, w: 84, h: 38, d: 12, color: '#B85D3B' });
  boxes.push({ x: 60, y: 18, z: 76, w: 84, h: 38, d: 12, color: '#B85D3B' });

  // Side private bathing chambers (West wing interior partitions)
  for (let i = -1; i <= 1; i++) {
    boxes.push({ x: -80, y: 16, z: i * 42, w: 24, h: 34, d: 6, color: '#A14C2E' });
  }

  // Shaded Veranda / Colonnade Roofs around all 4 sides (with timber eaves)
  boxes.push({ x: -78, y: 42, z: 0, w: 46, h: 6, d: 158, color: '#8A4F2C' });
  boxes.push({ x: 78, y: 42, z: 0, w: 46, h: 6, d: 158, color: '#8A4F2C' });
  boxes.push({ x: 0, y: 42, z: -60, w: 196, h: 6, d: 40, color: '#945631' });
  boxes.push({ x: 0, y: 42, z: 62, w: 196, h: 6, d: 36, color: '#945631' });

  // Terracotta parapet coping along outer roof edge
  boxes.push({ x: -98, y: 47, z: 0, w: 6, h: 5, d: 162, color: '#CC714A' });
  boxes.push({ x: 98, y: 47, z: 0, w: 6, h: 5, d: 162, color: '#CC714A' });
  boxes.push({ x: 0, y: 47, z: -78, w: 202, h: 5, d: 6, color: '#CC714A' });

  // Square baked-brick colonnade pillars framing the open central skywell
  const pillarPositions: Array<[number, number]> = [
    [-58, -42], [-29, -42], [0, -42], [29, -42], [58, -42],
    [-58, 45], [-29, 45], [0, 45], [29, 45], [58, 45],
    [-58, -14], [-58, 15],
    [58, -14], [58, 15],
  ];
  for (const [px, pz] of pillarPositions) {
    boxes.push({ x: px, y: 19, z: pz, w: 8, h: 40, d: 8, color: '#C66A43' });
  }

  // Raised bitumen-sealed coping around the Great Bath tank
  boxes.push({ x: 0, y: 1, z: -31, w: 86, h: 5, d: 6, color: '#5D3C2C' });
  boxes.push({ x: 0, y: 1, z: 33, w: 86, h: 5, d: 6, color: '#5D3C2C' });
  boxes.push({ x: -41, y: 1, z: 1, w: 6, h: 5, d: 64, color: '#5D3C2C' });
  boxes.push({ x: 41, y: 1, z: 1, w: 6, h: 5, d: 64, color: '#5D3C2C' });

  // Shimmering turquoise 160 m³ pool water surface
  boxes.push({ x: 0, y: -1, z: 1, w: 76, h: 3, d: 58, color: '#2CA5B8', isWater: true });

  // North & South brick staircases descending into the water
  for (let s = 0; s < 3; s++) {
    boxes.push({ x: 0, y: 1 - s * 1.1, z: -24 + s * 4.5, w: 26, h: 2.2, d: 4.5, color: '#C98556' });
    boxes.push({ x: 0, y: 1 - s * 1.1, z: 26 - s * 4.5, w: 26, h: 2.2, d: 4.5, color: '#C98556' });
  }

  return boxes;
}

function buildWellHouseBoxes(): Box3D[] {
  const boxes: Box3D[] = [];
  // Platform floor
  boxes.push({ x: 0, y: -22, z: 0, w: 185, h: 26, d: 165, color: '#C59260' });
  boxes.push({ x: 0, y: -7, z: 0, w: 170, h: 6, d: 150, color: '#DFBC8D' });

  // Open-front shaded brick well-room walls (cutaway on south/east so you see inside!)
  boxes.push({ x: -64, y: 22, z: -10, w: 14, h: 52, d: 112, color: '#B85D3B' });
  boxes.push({ x: 0, y: 22, z: -60, w: 142, h: 52, d: 14, color: '#A84E30' });
  boxes.push({ x: 64, y: 22, z: -38, w: 14, h: 52, d: 58, color: '#B85D3B' });

  // Roof beams & shaded roof over rear half
  boxes.push({ x: 0, y: 50, z: -28, w: 148, h: 7, d: 82, color: '#8A4F2C' });
  boxes.push({ x: 0, y: 55, z: -64, w: 150, h: 5, d: 7, color: '#CC714A' });

  // Giant Citadel brick well shaft (octagonal ring built from brick segments)
  const wellR = 26;
  const segs = 8;
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    boxes.push({
      x: Math.cos(a) * wellR,
      y: 6,
      z: Math.sin(a) * wellR - 4,
      w: 16,
      h: 22,
      d: 16,
      color: i % 2 === 0 ? '#BD5E3B' : '#A94F2F',
    });
  }
  // Deep groundwater gleaming inside the well
  boxes.push({ x: 0, y: 8, z: -4, w: 34, h: 4, d: 34, color: '#1F7E94', isWater: true });

  // Timber windlass / pulley frame spanning the well
  boxes.push({ x: -34, y: 22, z: -4, w: 6, h: 42, d: 6, color: '#6E4124' });
  boxes.push({ x: 34, y: 22, z: -4, w: 6, h: 42, d: 6, color: '#6E4124' });
  boxes.push({ x: 0, y: 42, z: -4, w: 78, h: 6, d: 6, color: '#8C5835' });
  // Hanging rope & water jar
  boxes.push({ x: 0, y: 28, z: -4, w: 2.5, h: 24, d: 2.5, color: '#D4B27A' });

  // Baked-brick feeder water channel leading out toward the Great Bath
  boxes.push({ x: 46, y: -1, z: 26, w: 64, h: 7, d: 18, color: '#A54E30' });
  boxes.push({ x: 46, y: 2, z: 26, w: 62, h: 2.5, d: 10, color: '#34A8BC', isWater: true });

  // Resting terracotta water jars beside the well
  boxes.push({ x: -42, y: 2, z: 36, w: 12, h: 14, d: 12, color: '#C85A34' });
  boxes.push({ x: -24, y: 0, z: 42, w: 10, h: 11, d: 10, color: '#B64C2A' });

  return boxes;
}

function buildBundWallBoxes(): Box3D[] {
  const boxes: Box3D[] = [];
  // Ancient low alluvial Indus floodplain + seasonal floodwater lapping at the base
  boxes.push({ x: 45, y: -38, z: 0, w: 165, h: 8, d: 180, color: '#BFA074' });
  boxes.push({ x: 88, y: -33, z: 0, w: 78, h: 3, d: 176, color: '#2F95A8', isWater: true });

  // Stepped giant mud-brick retaining bund (sloping embankment lifting +12m!)
  boxes.push({ x: -24, y: -24, z: 0, w: 146, h: 22, d: 166, color: '#B88456' });
  boxes.push({ x: -32, y: -4, z: 0, w: 132, h: 20, d: 162, color: '#C49263' });
  boxes.push({ x: -40, y: 15, z: 0, w: 116, h: 18, d: 158, color: '#CFA071' });

  // Outer baked-brick armor revetment facing the floodwaters
  boxes.push({ x: 38, y: -22, z: 0, w: 14, h: 26, d: 166, color: '#AD5535' });
  boxes.push({ x: 26, y: -2, z: 0, w: 14, h: 22, d: 162, color: '#BA603E' });
  boxes.push({ x: 14, y: 17, z: 0, w: 12, h: 20, d: 158, color: '#C66B46' });

  // Upper Citadel terrace paving (+12m above plain!)
  boxes.push({ x: -44, y: 26, z: 0, w: 108, h: 6, d: 152, color: '#E3C496' });

  // Parapet wall & watchtower bastion on top of the bund
  boxes.push({ x: 10, y: 36, z: -38, w: 10, h: 16, d: 72, color: '#B55736' });
  boxes.push({ x: 10, y: 36, z: 46, w: 10, h: 16, d: 56, color: '#B55736' });
  boxes.push({ x: -22, y: 42, z: -48, w: 48, h: 28, d: 44, color: '#C46842' });
  boxes.push({ x: -22, y: 57, z: -48, w: 52, h: 4, d: 48, color: '#8A4B2B' });

  // Broad brick ramp climbing up from the lower terrace
  for (let r = 0; r < 5; r++) {
    boxes.push({
      x: 52 - r * 11,
      y: -26 + r * 11,
      z: 6,
      w: 16,
      h: 10,
      d: 28,
      color: '#D49E6A',
    });
  }

  return boxes;
}

function buildGranaryPlatformBoxes(): Box3D[] {
  const boxes: Box3D[] = [];
  // Massive Citadel mud-brick podium
  boxes.push({ x: 0, y: -24, z: 0, w: 230, h: 26, d: 175, color: '#C49261' });

  // Western brick loading bay alcove (Wheeler 1950 / Jansen Fig. 12!)
  boxes.push({ x: -94, y: -4, z: 0, w: 38, h: 16, d: 64, color: '#B45B3A' });
  boxes.push({ x: -102, y: 8, z: -26, w: 18, h: 18, d: 12, color: '#A14B2D' });
  boxes.push({ x: -102, y: 8, z: 26, w: 18, h: 18, d: 12, color: '#A14B2D' });

  // Grid of baked-brick foundation blocks separated by criss-crossing ventilation air ducts!
  const cols = [-52, -18, 16, 50, 84];
  const rows = [-44, 0, 44];
  for (const cx of cols) {
    for (const cz of rows) {
      boxes.push({ x: cx, y: 2, z: cz, w: 24, h: 24, d: 30, color: '#BC5F3D' });
    }
  }

  // Heavy timber floor joists resting across the ventilated brick piers
  for (const cz of [-56, -22, 22, 56]) {
    boxes.push({ x: 16, y: 16, z: cz, w: 168, h: 5, d: 6, color: '#6E4124' });
  }

  // Timber & mud-plaster upper Granary Hall superstructure
  boxes.push({ x: 16, y: 38, z: 0, w: 162, h: 38, d: 120, color: '#D7A36E' });
  // Vertical timber structural ribs along the facade
  for (let rx = -56; rx <= 88; rx += 24) {
    boxes.push({ x: rx, y: 38, z: 61, w: 5, h: 38, d: 3, color: '#6B3E22' });
    boxes.push({ x: rx, y: 38, z: -61, w: 5, h: 38, d: 3, color: '#6B3E22' });
  }

  // Flat timber-beamed roof with ventilated clerestory ridge
  boxes.push({ x: 16, y: 59, z: 0, w: 170, h: 6, d: 128, color: '#8A4F2C' });
  boxes.push({ x: 16, y: 68, z: 0, w: 128, h: 12, d: 52, color: '#C66A43' });
  boxes.push({ x: 16, y: 76, z: 0, w: 136, h: 5, d: 58, color: '#7A4324' });

  return boxes;
}

function buildPillaredHallBoxes(): Box3D[] {
  const boxes: Box3D[] = [];
  // Dedicated Area L mud-brick foundation platform
  boxes.push({ x: 0, y: -20, z: 0, w: 220, h: 22, d: 185, color: '#C69564' });
  // Paved baked-brick assembly floor
  boxes.push({ x: 0, y: -7, z: 0, w: 204, h: 6, d: 170, color: '#E2C396' });

  // Paved raised seating benches along the hall aisles
  for (const rz of [-46, 0, 46]) {
    boxes.push({ x: 0, y: -2, z: rz, w: 168, h: 5, d: 12, color: '#C98354' });
  }

  // 20 massive square baked-brick piers (5 columns x 4 rows — Area L Pillared Hall!)
  const pCols = [-72, -36, 0, 36, 72];
  const pRows = [-60, -20, 20, 60];
  for (const px of pCols) {
    for (const pz of pRows) {
      boxes.push({ x: px, y: 18, z: pz, w: 12, h: 44, d: 12, color: '#BC5F3D' });
      // Stone/brick capital cap
      boxes.push({ x: px, y: 41, z: pz, w: 15, h: 4, d: 15, color: '#9E482A' });
    }
  }

  // Low perimeter walls with open breezy colonnade sides
  boxes.push({ x: 0, y: 10, z: -80, w: 196, h: 28, d: 10, color: '#B35535' });
  boxes.push({ x: -96, y: 8, z: 0, w: 10, h: 24, d: 166, color: '#B35535' });

  // Timber roof girders & cutaway shaded roof so students can see the 20 pillars inside!
  for (const px of pCols) {
    boxes.push({ x: px, y: 45, z: 0, w: 6, h: 5, d: 150, color: '#6E4124' });
  }
  boxes.push({ x: 0, y: 50, z: -38, w: 192, h: 6, d: 86, color: '#8F5330' });
  boxes.push({ x: 0, y: 55, z: -78, w: 196, h: 5, d: 6, color: '#CC714A' });

  return boxes;
}

function buildWeighingPavilionBoxes(): Box3D[] {
  const boxes: Box3D[] = [];
  // Raised brick terrace plinth
  boxes.push({ x: 0, y: -16, z: 0, w: 185, h: 18, d: 140, color: '#C69564' });
  boxes.push({ x: 0, y: -5, z: 0, w: 170, h: 5, d: 126, color: '#E3C598' });

  // Four corner brick & timber posts
  const posts: Array<[number, number]> = [
    [-68, -46], [68, -46], [-68, 46], [68, 46],
    [0, -46], [0, 46],
  ];
  for (const [px, pz] of posts) {
    boxes.push({ x: px, y: 22, z: pz, w: 9, h: 48, d: 9, color: '#8A5230' });
  }

  // Striped woven canopy roof (alternating Indus terracotta-red & cream fabric bands!)
  for (let i = -3; i <= 3; i++) {
    boxes.push({
      x: i * 22,
      y: 48,
      z: 0,
      w: 22,
      h: 5,
      d: 108,
      color: i % 2 === 0 ? '#B93829' : '#F4E6CE',
    });
  }

  // Central stone weighing table
  boxes.push({ x: 0, y: 7, z: 0, w: 72, h: 18, d: 34, color: '#B9784E' });
  // Standardized cubical chert stone weights lined up on the table!
  boxes.push({ x: -24, y: 20, z: 4, w: 10, h: 10, d: 10, color: '#5E686F' });
  boxes.push({ x: -10, y: 19, z: 4, w: 8, h: 8, d: 8, color: '#6E787F' });
  boxes.push({ x: 2, y: 18, z: 4, w: 6, h: 6, d: 6, color: '#7E888F' });
  // Wooden balance stand
  boxes.push({ x: 20, y: 26, z: -2, w: 4, h: 20, d: 4, color: '#5E341B' });
  boxes.push({ x: 20, y: 34, z: -2, w: 28, h: 3, d: 3, color: '#7A4728' });

  // Trade cargo crates & sealed pottery jars ready for river shipment
  boxes.push({ x: -50, y: 8, z: 22, w: 22, h: 20, d: 22, color: '#C98A54' });
  boxes.push({ x: -50, y: 24, z: 22, w: 16, h: 12, d: 16, color: '#B47642' });
  boxes.push({ x: 52, y: 7, z: -16, w: 16, h: 18, d: 16, color: '#C15532' });
  boxes.push({ x: 52, y: 6, z: 10, w: 14, h: 15, d: 14, color: '#AE4727' });

  return boxes;
}

export const CITADEL_3D_MODELS: Citadel3DModelSpec[] = [
  {
    id: 'great-bath-3d',
    obstacleIds: ['great-bath-tank-rect', 'colonnade-west', 'colonnade-north'],
    zoneId: 'great-bath',
    title: 'The Great Bath & Colonnaded Veranda',
    subtitle: 'Western Citadel · Area SD · Prime Reconstruction (c. 2200 BCE)',
    eraLabel: 'Elevated +12m · 160 Cubic Meters',
    summary:
      'In its prime, the Great Bath stood at the center of a shaded, colonnaded brick courtyard with side changing rooms and timber-roofed verandas. Waterproof bitumen sealed the tightly fitted baked bricks so the 160-cubic-meter tank stayed filled with fresh water high atop the Citadel.',
    architecturalFacts: [
      'Held 160 cubic meters (~42,000 gallons) of fresh water — completely unique to Mohenjo-daro.',
      'Broad brick staircases descended into the tank at both the northern and southern ends.',
      'Surrounding pillared verandas and side chambers gave shade and privacy for public rituals.',
    ],
    sourceCitation: 'Jansen (1993), Fig. 3, pp. 46, 48; Green (2017), p. 210',
    defaultYaw: 0.62,
    defaultPitch: 0.48,
    defaultZoom: 1.0,
    boxes: buildGreatBathBoxes(),
  },
  {
    id: 'citadel-well-3d',
    obstacleIds: ['citadel-big-well'],
    zoneId: 'great-bath',
    title: 'Giant Citadel Well House & Feeder Channel',
    subtitle: 'Western Citadel · One of Only Six Giant Citadel Wells',
    eraLabel: 'Deep Baked-Brick Shaft · Gravity Feed',
    summary:
      'While the Lower City relied on over 700 neighborhood wells, the Citadel had just six extra-large cylindrical wells. Built from precision wedge-shaped baked bricks inside shaded rooms, this giant well fed fresh groundwater through brick channels directly into the Great Bath!',
    architecturalFacts: [
      'Only 6 wells—but unusually massive ones—supplied the entire Western Citadel.',
      'Special curved/wedge baked bricks resisted intense underground soil pressure.',
      'Connected via brick feeder drains to keep the Great Bath clean and fresh.',
    ],
    sourceCitation: 'Jansen (1993), pp. 39, 46 (Fig. 5)',
    defaultYaw: 0.58,
    defaultPitch: 0.44,
    defaultZoom: 1.15,
    boxes: buildWellHouseBoxes(),
  },
  {
    id: 'citadel-bund-3d',
    obstacleIds: ['citadel-terrace-wall'],
    zoneId: 'great-bath',
    title: 'Citadel Retaining Wall (Bund) & Flood Platform',
    subtitle: 'Cross-Section Reconstruction · 10–12 Meters Above Floodplain',
    eraLabel: 'Type 1 Foundation Substructure',
    summary:
      'Over 600 drillings proved that Mohenjo-daro’s Citadel rests on a colossal artificial platform enclosed by a sloping mud-brick retaining wall (bund) armored with baked brick. It lifted the Citadel 10 to 12 meters above the ancient Indus floodplain—safely above the heaviest annual floods!',
    architecturalFacts: [
      'Ancient surrounding plains are now buried under 7+ meters of Indus river silt.',
      'Sloping mud-brick retaining walls held packed earth fill beneath the entire Citadel.',
      'Broad brick ramps led citizens and supply carts up from the Lower City onto the platform.',
    ],
    sourceCitation: 'Jansen (1993), pp. 43–44, Figs. 12–13; Green (2017), p. 209',
    defaultYaw: 0.72,
    defaultPitch: 0.42,
    defaultZoom: 1.05,
    boxes: buildBundWallBoxes(),
  },
  {
    id: 'granary-platform-3d',
    obstacleIds: ['granary-platform-west'],
    zoneId: 'pillared-hall',
    title: 'The Great Hall / Ventilated Loading Platform',
    subtitle: 'Western Citadel · Mud-Brick Podium & Air-Duct Plinths',
    eraLabel: 'Timber Superstructure · Ventilated Base',
    summary:
      'Excavated beside the Great Bath, this gigantic baked-brick podium featured a western loading alcove and rows of thick brick piers separated by criss-crossing air ducts. In its prime, heavy wooden joists supported a grand, cool, ventilated timber superstructure overhead!',
    architecturalFacts: [
      'Air ducts between the brick piers circulated dry breezes beneath the wooden floor.',
      'A recessed brick alcove on the western side served as an elevated loading bay.',
      'Modern scholars debate whether it stored civic grain or served as a massive public hall.',
    ],
    sourceCitation: 'Jansen (1993), Fig. 12, pp. 43–44 & Note 4; Green (2017), p. 210',
    defaultYaw: 0.56,
    defaultPitch: 0.44,
    defaultZoom: 1.0,
    boxes: buildGranaryPlatformBoxes(),
  },
  {
    id: 'pillared-hall-3d',
    obstacleIds: [
      'council-dais',
      'pillar-1',
      'pillar-2',
      'pillar-3',
      'pillar-4',
      'pillar-5',
      'pillar-6',
      'pillar-7',
      'pillar-8',
    ],
    zoneId: 'pillared-hall',
    title: 'The Pillared Assembly Hall (Area L)',
    subtitle: 'Southern Citadel · 20 Brick Piers on a Dedicated Platform',
    eraLabel: 'Public Civic Gathering Hall',
    summary:
      'Built atop its own dedicated mud-brick platform in the Southern Citadel, the Pillared Assembly Hall featured twenty sturdy square baked-brick piers arranged in neat rows, supporting a shaded timber roof with paved walkways and benches for large civic gatherings and inter-group councils.',
    architecturalFacts: [
      'Stood on a dedicated single-building foundation platform (Jansen’s Platform Type 2).',
      '20 brick piers created wide, cool shaded aisles without needing a royal throne room.',
      'Open, accessible design fits Mohenjo-daro’s heterarchical collective decision-making.',
    ],
    sourceCitation: 'Jansen (1993), p. 43; Green (2017), pp. 210, 216',
    defaultYaw: 0.65,
    defaultPitch: 0.46,
    defaultZoom: 1.0,
    boxes: buildPillaredHallBoxes(),
  },
  {
    id: 'weighing-pavilion-3d',
    obstacleIds: ['weighing-stall'],
    zoneId: 'pillared-hall',
    title: 'Citadel Weighing Terrace & Trade Pavilion',
    subtitle: 'Southern Citadel · Standardized Chert Weights & Seal Exchange',
    eraLabel: 'Inter-City Trade Hub',
    summary:
      'Under colorful woven canopies supported by timber posts on a brick plinth, weighmasters and traveling envoys from Harappa, Dholavira, and Rakhigarhi verified cargo using standardized cubical chert stone weights and carved steatite stamp seals.',
    architecturalFacts: [
      'Identical binary chert weight cubes (1, 2, 4, 8, 16, 32, 64) were used across 1 million sq. km.',
      'Allowed culturally diverse groups across 5 independent cities to trade fairly.',
      'Clay sealings pressed with animal-and-script stamps authenticated each shipment.',
    ],
    sourceCitation: 'Green (2017), pp. 207–208; Jansen (1993), p. 36',
    defaultYaw: 0.55,
    defaultPitch: 0.42,
    defaultZoom: 1.12,
    boxes: buildWeighingPavilionBoxes(),
  },
];

export function findCitadel3DModelByObstacle(obstacleId: string): Citadel3DModelSpec | null {
  return CITADEL_3D_MODELS.find((m) => m.obstacleIds.includes(obstacleId)) ?? null;
}
