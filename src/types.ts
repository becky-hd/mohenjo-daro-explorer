export type ZoneId =
  | 'river-docks'
  | 'indus-farmlands'
  | 'crossroads'
  | 'block1-workshop'
  | 'hr-neighborhood'
  | 'great-bath'
  | 'pillared-hall';

export type SocialClassTag =
  | 'Merchant & River Guild'
  | 'Rural Farming Community'
  | 'Civic Scribe & Clerk'
  | 'Master Craft Artificer'
  | 'Working-Class Civic Builder'
  | 'Wealthy Household Elder'
  | 'Citadel Civic Coordinator'
  | 'Inter-City Envoy';

export type Direction = 'north' | 'south' | 'east' | 'west';

export interface RectObstacle {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind:
    | 'brick-building'
    | 'courtyard-house'
    | 'modest-house'
    | 'public-hall'
    | 'great-bath-pool'
    | 'kiln-room'
    | 'river'
    | 'bund-wall'
    | 'pillar'
    | 'well'
    | 'bench'
    | 'brick-pile'
    | 'market-stall'
    | 'granary-platform'
    | 'crop-field'
    | 'threshing-floor';
  label?: string;
  sublabel?: string;
  height?: number;
  roofTone?: 'terracotta' | 'ochre' | 'sandstone' | 'timber' | 'citadel' | 'wheat' | 'millet';
  walkable?: boolean;
}

export interface ZoneExit {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  targetZone: ZoneId;
  spawnX: number;
  spawnY: number;
  label: string;
  direction: Direction;
}

export interface ArtifactPhoto {
  src: string;
  alt: string;
  caption: string;
}

export interface Hotspot {
  id: string;
  zoneId: ZoneId;
  x: number;
  y: number;
  title: string;
  shortLabel: string;
  icon: 'seal' | 'well' | 'drain' | 'kiln' | 'bench' | 'boat' | 'bund' | 'weights' | 'bath' | 'bricks' | 'sign' | 'pillar' | 'mystery' | 'wall' | 'wheat' | 'millet';
  category: 'Architecture' | 'Water & Hygiene' | 'Trade & Script' | 'Social Life' | 'Agriculture & Climate';
  summary: string;
  modernComparison: string;
  gallery?: ArtifactPhoto[];
  vocabTerm?: {
    word: string;
    definition: string;
  };
  sourceCitation: string;
}

export interface DialogueChoice {
  id: string;
  playerPrompt: string;
  npcReply: string;
  modernReaction: string;
  archaeologistNote: string;
  sourceCitation: string;
  unlocksConcept?: string;
  triggersMiniGame?: 'weights' | 'drainage' | 'farming';
  artifactPhoto?: ArtifactPhoto;
}

export interface KeywordAnswer {
  keywords: string[];
  npcReply: string;
  archaeologistNote: string;
  sourceCitation: string;
}

export interface NpcCharacter {
  id: string;
  name: string;
  title: string;
  socialClass: SocialClassTag;
  zoneId: ZoneId;
  x: number;
  y: number;
  avatarStyle: {
    skin: string;
    tunic: string;
    shawl: string;
    accent: string;
    hair: string;
    accessory: 'turban' | 'headband' | 'necklace' | 'apron' | 'scarf' | 'crown-band' | 'bangles';
  };
  greeting: string;
  classPerspective: string;
  choices: DialogueChoice[];
  keywordAnswers: KeywordAnswer[];
  fallbackReply: string;
}

export interface AmbientProp {
  kind: 'palm' | 'pottery' | 'cart' | 'boat' | 'drain-channel' | 'banner' | 'awning' | 'steps' | 'street-label';
  x: number;
  y: number;
  w?: number;
  h?: number;
  label?: string;
  color?: string;
}

export interface CityZone {
  id: ZoneId;
  name: string;
  ancientSubtitle: string;
  elevationLabel: string;
  areaCode: string;
  groundColor: string;
  streetColor: string;
  ambientHint: string;
  arrivalBanner: string;
  scenePhoto: ArtifactPhoto;
  mapCoords: { x: number; y: number };
  defaultSpawn: { x: number; y: number };
  obstacles: RectObstacle[];
  exits: ZoneExit[];
  props: AmbientProp[];
}

export interface EvidenceStatement {
  id: string;
  claim: string;
  isTrueForMohenjoDaro: boolean;
  explanation: string;
  sourceCitation: string;
}

export interface ChatLogEntry {
  id: string;
  question: string;
  reply: string;
  modernReaction?: string;
  archaeologistNote?: string;
  sourceCitation?: string;
  unlocksConcept?: string;
  triggersMiniGame?: 'weights' | 'drainage' | 'farming';
  artifactPhoto?: ArtifactPhoto;
}

export interface StudentNote {
  id: string;
  topic: string;
  text: string;
  createdAt: string;
}

export interface GameProgress {
  travelerName: string;
  currentZone: ZoneId;
  visitedZones: ZoneId[];
  talkedNpcIds: string[];
  askedChoiceIds: string[];
  npcChatLogs: Record<string, ChatLogEntry[]>;
  studentNotes: StudentNote[];
  discoveredHotspotIds: string[];
  completedMiniGames: ('weights' | 'drainage' | 'farming')[];
  solvedEvidenceIds: string[];
  evidenceScore: number;
}
