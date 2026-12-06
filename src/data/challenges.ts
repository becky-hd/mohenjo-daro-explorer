import { EvidenceStatement } from '../types';

export interface WeightOrder {
  id: string;
  item: string;
  origin: string;
  targetUnits: number;
  hint: string;
}

export const WEIGHT_ORDERS: WeightOrder[] = [
  {
    id: 'order-carnelian',
    item: 'Carnelian Beads from Gujarat',
    origin: 'Dholavira Merchant',
    targetUnits: 10,
    hint: 'Combine binary Indus weights (8 + 2 = 10)!',
  },
  {
    id: 'order-steatite',
    item: 'Raw Steatite Soapstone Blocks',
    origin: 'Taran’s Seal & Glaze Workshop',
    targetUnits: 21,
    hint: 'Try 16 + 4 + 1 = 21!',
  },
  {
    id: 'order-copper',
    item: 'Copper Ingots for Bronze Tools',
    origin: 'Harappa Riverboat Shipment',
    targetUnits: 44,
    hint: 'Try 32 + 8 + 4 = 44!',
  },
];

export const INDUS_WEIGHT_DENOMINATIONS = [1, 2, 4, 8, 16, 32] as const;

export interface DrainageStep {
  id: string;
  label: string;
  description: string;
  correctOrder: number;
}

export const DRAINAGE_STEPS: DrainageStep[] = [
  {
    id: 'step-well',
    label: '1. Draw Clean Water from a Brick Well',
    description: 'Over 700 baked-brick wells bring fresh groundwater right into Mohenjo-daro’s neighborhoods.',
    correctOrder: 1,
  },
  {
    id: 'step-platform',
    label: '2. Wash on a Sloped Bathing Platform',
    description: 'Even the smallest working-class house has a waterproof baked-brick bathing floor.',
    correctOrder: 2,
  },
  {
    id: 'step-chute',
    label: '3. Flow Out Through a Wall Brick Chute',
    description: 'Used water exits cleanly through the outer brick wall instead of puddling in the courtyard.',
    correctOrder: 3,
  },
  {
    id: 'step-drain',
    label: '4. Drain Into Covered Street Sewers & Soak Pits',
    description: 'Interconnected street drains carry wastewater away while the 10-meter platform keeps river floods out!',
    correctOrder: 4,
  },
];

export const EVIDENCE_STATEMENTS: EvidenceStatement[] = [
  {
    id: 'ev-1',
    claim: 'Mohenjo-daro was ruled by a single deified god-king who built giant royal tombs and golden statues of himself.',
    isTrueForMohenjoDaro: false,
    explanation:
      'FALSE! Unlike Egypt or Mesopotamia, archaeologists have found NO royal tombs, NO giant statues of rulers, and NO single king’s palace. Evidence points to a heterarchy where multiple groups shared power.',
    sourceCitation: 'Jansen (1993), p. 48; Green (2017), pp. 205–208',
  },
  {
    id: 'ev-2',
    claim: 'Even the smallest working-class homes had paved bathing platforms connected to covered street drains or soak pits.',
    isTrueForMohenjoDaro: true,
    explanation:
      'TRUE! Clean water (700+ wells) and sanitation were at everybody’s disposal—not reserved only for wealthy households.',
    sourceCitation: 'Jansen (1993), p. 46; Green (2017), p. 209',
  },
  {
    id: 'ev-3',
    claim: 'Builders raised the entire city 9 to 12 meters above the ancient plain on artificial mud-brick platforms to survive Indus floods.',
    isTrueForMohenjoDaro: true,
    explanation:
      'TRUE! Massive mud-brick retaining walls (bunds) and four types of platforms protected Mohenjo-daro from annual floods while keeping it close to the river for fast boat trade.',
    sourceCitation: 'Jansen (1993), pp. 43–44, 47',
  },
  {
    id: 'ev-4',
    claim: 'Small street-corner buildings like Blocks 6A and 8A were locked private mansions with only one hidden entrance.',
    isTrueForMohenjoDaro: false,
    explanation:
      'FALSE! Green’s GIS and 3D modeling showed Blocks 6A and 8A had high permeability—a public street bench, lane-accessible well, and MORE street doorways added over time to serve multiple social groups.',
    sourceCitation: 'Green (2017), pp. 213–216, Figs. 6–9',
  },
  {
    id: 'ev-5',
    claim: 'Traders across five independent Indus cities used identical cubical chert weights and carved steatite stamp seals.',
    isTrueForMohenjoDaro: true,
    explanation:
      'TRUE! Standardized stone weights and stamp seals allowed diverse communities across 1 million sq. km to cooperate fairly without a centralized emperor.',
    sourceCitation: 'Green (2017), pp. 207–208; Jansen (1993), p. 36',
  },
  {
    id: 'ev-6',
    claim: 'Modern historians have completely deciphered the Indus script and can read all of Mohenjo-daro’s books and laws.',
    isTrueForMohenjoDaro: false,
    explanation:
      'FALSE! The Indus script remains undeciphered today—making archaeology, architecture, GIS, and 3D modeling our primary keys to unlocking Mohenjo-daro’s story!',
    sourceCitation: 'Jansen (1993), p. 35; Green (2017), pp. 206, 211',
  },
];
