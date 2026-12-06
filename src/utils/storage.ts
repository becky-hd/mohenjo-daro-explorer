import { ChatLogEntry, GameProgress, StudentNote, ZoneId } from '../types';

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
    npcChatLogs: {},
    studentNotes: [],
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

function sanitizeChatLogs(raw: unknown): Record<string, ChatLogEntry[]> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, ChatLogEntry[]> = {};
  for (const [npcId, list] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof npcId !== 'string' || npcId.length > 48 || !Array.isArray(list)) continue;
    const validEntries: ChatLogEntry[] = [];
    for (const item of list.slice(-40)) {
      if (!item || typeof item !== 'object') continue;
      const e = item as Record<string, unknown>;
      if (typeof e.id !== 'string' || typeof e.question !== 'string' || typeof e.reply !== 'string') {
        continue;
      }
      const entry: ChatLogEntry = {
        id: e.id.slice(0, 80),
        question: e.question.slice(0, 240),
        reply: e.reply.slice(0, 1200),
      };
      if (typeof e.modernReaction === 'string') entry.modernReaction = e.modernReaction.slice(0, 300);
      if (typeof e.archaeologistNote === 'string') entry.archaeologistNote = e.archaeologistNote.slice(0, 600);
      if (typeof e.sourceCitation === 'string') entry.sourceCitation = e.sourceCitation.slice(0, 180);
      if (typeof e.unlocksConcept === 'string') entry.unlocksConcept = e.unlocksConcept.slice(0, 120);
      if (e.triggersMiniGame === 'weights' || e.triggersMiniGame === 'drainage' || e.triggersMiniGame === 'farming') {
        entry.triggersMiniGame = e.triggersMiniGame;
      }
      if (e.artifactPhoto && typeof e.artifactPhoto === 'object') {
        const p = e.artifactPhoto as Record<string, unknown>;
        if (
          typeof p.src === 'string' &&
          p.src.startsWith('/images/') &&
          typeof p.alt === 'string' &&
          typeof p.caption === 'string'
        ) {
          entry.artifactPhoto = {
            src: p.src.slice(0, 120),
            alt: p.alt.slice(0, 240),
            caption: p.caption.slice(0, 300),
          };
        }
      }
      validEntries.push(entry);
    }
    if (validEntries.length > 0) {
      result[npcId] = validEntries;
    }
  }
  return result;
}

function sanitizeStudentNotes(raw: unknown): StudentNote[] {
  if (!Array.isArray(raw)) return [];
  const notes: StudentNote[] = [];
  for (const item of raw.slice(-60)) {
    if (!item || typeof item !== 'object') continue;
    const n = item as Record<string, unknown>;
    if (typeof n.id !== 'string' || typeof n.text !== 'string') continue;
    const text = n.text.trim().slice(0, 1200);
    if (!text) continue;
    notes.push({
      id: n.id.slice(0, 64),
      topic: typeof n.topic === 'string' && n.topic.trim() ? n.topic.trim().slice(0, 48) : 'General',
      text,
      createdAt: typeof n.createdAt === 'string' ? n.createdAt.slice(0, 40) : '',
    });
  }
  return notes;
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
      npcChatLogs: sanitizeChatLogs(obj.npcChatLogs),
      studentNotes: sanitizeStudentNotes(obj.studentNotes),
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
