import { ArtifactPhoto } from '../types';

export interface BuildingPhotoSpec {
  obstacleId: string;
  title: string;
  subtitle: string;
  badge: string;
  summary: string;
  highlights: string[];
  photo: ArtifactPhoto;
  sourceCitation: string;
}

export const BUILDING_PHOTOS: Record<string, BuildingPhotoSpec> = {
  'wealthy-hr-house': {
    obstacleId: 'wealthy-hr-house',
    title: 'Area HR — Grand Courtyard House',
    subtitle: 'Lower City Residential Quarter · Prosperous Two-Storey Residence',
    badge: '1.5m Walls · Upper Storey',
    summary:
      'Sir John Marshall was so impressed by the engineering of this large Area HR residence that he opened Mohenjo-daro’s first excavation report describing it! Massive 1.5-meter-thick baked-brick walls enclosed a private, sunlit central courtyard with its own cylindrical well, paved indoor bathroom, and brick staircases climbing to a cool second storey.',
    highlights: [
      'Walls up to 1.5 meters thick stabilized both the house and its neighbors.',
      'Private entrance, central courtyard, private brick well, and indoor bathroom.',
      'Followed one of Mohenjo-daro’s five standardized courtyard house models (Sarcina 1979).',
    ],
    photo: {
      src: '/images/hr-grand-courtyard-house.jpg',
      alt: 'Sunlit open central courtyard of a wealthy two-storey Area HR house with 1.5-meter baked-brick walls, private brick well, staircase to wooden upper balcony, and family members',
      caption: 'Inside a Grand Area HR Courtyard House — Open skywell for light and cooling breezes, private brick well, and stairs up to the second storey.',
    },
    sourceCitation: 'Green (2017), p. 210 (citing Marshall 2004 [1931], 17 & Sarcina 1979)',
  },

  'south-hr-block-west': {
    obstacleId: 'south-hr-block-west',
    title: 'Courtyard Residence II — Hearth & Craft Home',
    subtitle: 'Area HR · Multi-Use Family Courtyard House',
    badge: 'Hearth · Weaving & Storage',
    summary:
      'Hundreds of multi-roomed courtyard residences filled Mohenjo-daro’s eastern mounds. Families organized daily life around an open central courtyard containing a cooking hearth, grain-grinding stones, weaving and craft work areas, and cool surrounding storage and sleeping rooms.',
    highlights: [
      'Open courtyards provided natural light while blank outer street walls protected family privacy.',
      'Included dedicated spaces for cooking hearths, household crafts, and multi-use living.',
      'Connected directly into the neighborhood’s shared covered brick street drains.',
    ],
    photo: {
      src: '/images/hr-courtyard-hearth-home.jpg',
      alt: 'Inside a sunlit Mohenjo-daro multi-room courtyard home showing a clay cooking hearth with terracotta pots, grain-grinding quern, weaving loom, and baked-brick rooms',
      caption: 'Daily Life in Courtyard Residence II — Cooking hearth, grain grinding, and household crafts arranged around a bright, private central courtyard.',
    },
    sourceCitation: 'Green (2017), p. 210; Jansen (1993), pp. 36, 46',
  },

  'modest-mason-house': {
    obstacleId: 'modest-mason-house',
    title: 'Modest Artisan Residence',
    subtitle: 'Area HR · Working-Class Civic Builder’s Home',
    badge: 'Indoor Bath → Street Drain',
    summary:
      'Right across the lane from grand two-storey homes stood modest single-storey houses occupied by working-class artisans and brick-masons like Kavi. Even the smallest dwelling in Mohenjo-daro boasted a waterproof baked-brick bathing platform linked by a wall chute to the street sewer—proving clean sanitation belonged to everybody!',
    highlights: [
      'Not segregated into poor slums—lived side by side with wealthy households along the same lanes.',
      'Had its own sloped red baked-brick indoor bathing platform draining into covered street sewers.',
      'Shared nearby neighborhood brick wells just steps from the front door.',
    ],
    photo: {
      src: '/images/hr-modest-artisan-home.jpg',
      alt: 'Inside a modest single-storey working-class brick-mason home in Area HR with wooden brick molds, small hearth, terracotta jars, and a sloped brick indoor bathing corner draining through the wall',
      caption: 'Inside a Working-Class Artisan’s Residence — Compact, clean baked-brick rooms with bricklaying tools and indoor plumbing connected straight to the street drain.',
    },
    sourceCitation: 'Jansen (1993), p. 46; Green (2017), pp. 209–210',
  },

  'south-hr-block-east': {
    obstacleId: 'south-hr-block-east',
    title: 'Corner-Bonded Brick Block',
    subtitle: 'Area HR · Master Masonry & Stratigraphic Evolution',
    badge: '3/4 & 1/4 Corner Bricks',
    summary:
      'Mohenjo-daro’s masons engineered interlocking brick walls that stood for centuries. Archaeologists discovered that earlier (lower) building phases started wall corners with alternating three-quarter-length bricks, while later (upper) renovations shifted to quarter-length corner bricks!',
    highlights: [
      'Standardized kiln-baked bricks resisted groundwater and annual Indus humidity.',
      'When old floors sank or dampened, residents packed them cleanly and built higher levels on top.',
      'Neighboring simultaneous houses in Area HR could differ in floor height by up to 3 meters.',
    ],
    photo: {
      src: '/images/hr-indoor-bath-drain.jpg',
      alt: 'Precision interlocking baked-brick masonry courses and terracotta drain chute in an Area HR residence',
      caption: 'Precision Baked-Brick Bonding — Interlocking brick courses and water-tight channels engineered to last for centuries.',
    },
    sourceCitation: 'Jansen (1993), pp. 41, 43',
  },

  'block-9-house': {
    obstacleId: 'block-9-house',
    title: 'Block 9 Houses — Smaller Late-Phase Homes',
    subtitle: 'Area DK-G South · Urban Transformation Along Central Street',
    badge: 'Late Period · Urban Shift',
    summary:
      'GIS mapping of Ernest Mackay’s plans revealed that Mohenjo-daro’s neighborhoods changed dramatically over time! As giant enclosed compounds like Block 1 and Block 11 were dismantled, Blocks 9A, 9, 6, 5, and 3 filled with smaller, lively family houses packed close to Central Street and First Street.',
    highlights: [
      'Shows an increase in the number of distinct social groups living near major thoroughfares.',
      'Reflects a shift away from massive private "palaces" toward smaller homes and shared public hubs.',
      'Narrow residential lanes shifted over time while main streets stayed aligned for centuries.',
    ],
    photo: {
      src: '/images/block9-late-houses.jpg',
      alt: 'Row of smaller late-phase baked-brick family houses lining a narrow tidy lane off Central Street in Block 9 with wooden doorways, terracotta jars, and chatting neighbors',
      caption: 'Block 9 Late-Phase Neighborhood — Smaller, closely built baked-brick family homes lining clean lanes just off Central Street (Green 2017, pp. 211–214).',
    },
    sourceCitation: 'Green (2017), pp. 211, 213–214, Fig. 3',
  },

  'block-6-house': {
    obstacleId: 'block-6-house',
    title: 'Block 6 Shops — First Street Commercial Frontage',
    subtitle: 'Area DK-G South · Bustling North–South Thoroughfare',
    badge: 'First Street · Crafts & Trade',
    summary:
      'Fronting Mohenjo-daro’s wide north–south First Street right south of the Block 6A public office, Block 6 bustled with everyday trade! Beneath woven shade awnings, artisans and merchants exchanged painted pottery, carnelian beads, white conch-shell bangles, woven cotton, and three-season farm produce.',
    highlights: [
      'Positioned along First Street, the primary north–south artery of everyday life and transactions.',
      'Connected directly to dispersed craft workshops making beads, shells, pottery, and seals.',
      'Merchants used standardized cubical chert weights and carved steatite seals for fair trade.',
    ],
    photo: {
      src: '/images/block6-first-street-shops.jpg',
      alt: 'Bustling Block 6 street-front shops along First Street under red-and-cream striped awnings displaying painted Indus pottery, carnelian beads, shell bangles, woven cotton, and grain',
      caption: 'Block 6 Shops Along First Street — Shaded street-front stalls selling carnelian beads, conch-shell bangles, painted pottery, and cotton textiles.',
    },
    sourceCitation: 'Green (2017), pp. 208–209, 211, Fig. 3',
  },

  'block-8a': {
    obstacleId: 'block-8a',
    title: 'Block 8A — The Travelers’ Hostel',
    subtitle: 'Area DK-G South · Overhanging Two-Storey Public Structure',
    badge: '1.5m Wall · Public Lane Well',
    summary:
      'Ernest Mackay suggested Block 8A served as a hostel or boarding house and storage hall for travelers and "city fathers." Adam Green’s 3D modeling confirmed it lacked private house hearths or courtyards, had thick 1.5 m walls and interior buttresses supporting an overhanging upper storey above Central Street, and grew MORE open over time as builders added street doors and opened its well directly to the public lane!',
    highlights: [
      '1.5-meter northern wall aligned closely with neighboring Block 6A—possibly once one single complex!',
      'Sturdy interior brick buttresses supported an upper floor overhanging Central Street.',
      'In later phases, its well was walled off from inside and opened straight to the public lane.',
    ],
    photo: {
      src: '/images/block8a-hostel-interior.jpg',
      alt: 'Architectural reconstruction of Block 8A Travelers Hostel showing 1.5-meter baked-brick walls, brick buttresses supporting a timber overhanging upper floor over Central Street, sleeping mats, storage, and lane well',
      caption: 'Block 8A Travelers’ Hostel — Thick 1.5 m brick walls, interior buttresses supporting an overhanging second floor, open street doorways, and a lane-accessible well (Green 2017, Figs. 6–9).',
    },
    sourceCitation: 'Green (2017), pp. 213–216, Figs. 6–9 (citing Mackay 1938, 92–95)',
  },

  'block-6a': {
    obstacleId: 'block-6a',
    title: 'Block 6A — Public Letter Writers’ Office',
    subtitle: 'Area DK-G South · Intersection of First & Central Streets',
    badge: '1.35m Wall · Street Bench',
    summary:
      'Right on the prominent corner of First Street and Central Street stood Block 6A, a remarkably thick-walled public structure (1.35 m north wall) with ceiling pillars, a small lane-side guardroom/monitor chamber, and an external brick bench along its southeast corner where crowds from different social groups gathered to meet public scribes and administrative clerks.',
    highlights: [
      'External southeast bench welcomed people to aggregate right in a public street.',
      'High permeability: new street-facing doorways were added in Late II & I phases.',
      'Acted as a shared civic interface enabling collective action across social boundaries.',
    ],
    photo: {
      src: '/images/blocks-6a-8a-street.jpg',
      alt: 'Street-level view of Block 6A corner public bench with townspeople conversing and Block 8A hostel and lane well across the narrow side lane',
      caption: 'Block 6A & Block 8A Crossroads Hub — Street-facing public bench and open lane well welcoming diverse neighborhoods (Green 2017, pp. 213–216).',
    },
    sourceCitation: 'Green (2017), pp. 213–216, Figs. 6–9 (citing Mackay 1938, 75–77)',
  },
};
