import { GameProgress, ZoneId } from '../types';

const STORAGE_KEY = 'chrono_mohenjo_daro_progress_v1';

const VALID_ZONES: ReadonlySet<ZoneId> = new Set([
  'river-docks',
  'indus-farmlands',
  'crossroads',
  'block1-workshop',
  'hr-neighborhood',
  'great-bath',
  'pillared-hall',
]);

export function createInitialProgress(travelerName = 'Time Traveler'): GameProgress {
  return {
    travelerName: sanitizeTravelerName(travelerName),
    currentZone: 'river-docks',
    visitedZones: ['river-docks'],
    talkedNpcIds: [],
    askedChoiceIds: [],
    discoveredHotspotIds: [],
    completedMiniGames: [],
    solvedEvidenceIds: [],
    evidenceScore: 0,
  };
}

export function sanitizeTravelerName(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9 '\-_]/g, '').trim().slice(0, 24);
  return cleaned.length > 0 ? cleaned : 'Time Traveler';
}

function isStringArray(val: unknown): val is string[] {
  return Array.isArray(val) && val.every((item) => typeof item === 'string' && item.length <= 64);
}

export function loadProgress(): GameProgress | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const obj = parsed as Record<string, unknown>;

    const currentZone =
      typeof obj.currentZone === 'string' && VALID_ZONES.has(obj.currentZone as ZoneId)
        ? (obj.currentZone as ZoneId)
        : 'river-docks';

    const visitedZones = isStringArray(obj.visitedZones)
      ? (obj.visitedZones.filter((z) => VALID_ZONES.has(z as ZoneId)) as ZoneId[])
      : ['river-docks' as ZoneId];

    const completedMiniGames = isStringArray(obj.completedMiniGames)
      ? (obj.completedMiniGames.filter(
          (m) => m === 'weights' || m === 'drainage' || m === 'farming'
        ) as ('weights' | 'drainage' | 'farming')[])
      : [];

    return {
      travelerName: typeof obj.travelerName === 'string' ? sanitizeTravelerName(obj.travelerName) : 'Time Traveler',
      currentZone,
      visitedZones: visitedZones.length > 0 ? visitedZones : ['river-docks'],
      talkedNpcIds: isStringArray(obj.talkedNpcIds) ? obj.talkedNpcIds : [],
      askedChoiceIds: isStringArray(obj.askedChoiceIds) ? obj.askedChoiceIds : [],
      discoveredHotspotIds: isStringArray(obj.discoveredHotspotIds) ? obj.discoveredHotspotIds : [],
      completedMiniGames,
      solvedEvidenceIds: isStringArray(obj.solvedEvidenceIds) ? obj.solvedEvidenceIds : [],
      evidenceScore: typeof obj.evidenceScore === 'number' && Number.isFinite(obj.evidenceScore) ? Math.max(0, Math.min(100, Math.floor(obj.evidenceScore))) : 0,
    };
  } catch {
    return null;
  }
}

export function saveProgress(progress: GameProgress): void {
  try {
    // Non-sensitive educational game progress only (no credentials, tokens, or PII).
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Gracefully ignore storage quota or private-mode restrictions.
  }
}

export function clearProgress(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
