import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CITY_ZONES, HOTSPOTS } from './data/worldData';
import { BUILDING_PHOTOS, BuildingPhotoSpec } from './data/buildingPhotos';
import { NPCS } from './data/npcs';
import { CityCanvas, NearbyInteractable } from './components/CityCanvas';
import { DialogueModal } from './components/DialogueModal';
import { HotspotModal } from './components/HotspotModal';
import { MiniGameModal } from './components/MiniGameModal';
import { ChronoMapModal } from './components/ChronoMapModal';
import { CityMiniMap } from './components/CityMiniMap';
import { FieldJournalModal } from './components/FieldJournalModal';
import { EvidenceReportModal } from './components/EvidenceReportModal';
import { PhotoLightbox, ZoomableFigure } from './components/PhotoLightbox';
import { ArtifactPhoto, ChatLogEntry, DialogueChoice, GameProgress, Hotspot, NpcCharacter, ZoneId } from './types';
import {
  clearProgress,
  createInitialProgress,
  loadProgress,
  sanitizeTravelerName,
  saveProgress,
} from './utils/storage';
import { playTone } from './utils/sound';

type ActiveModal =
  | { type: 'none' }
  | { type: 'npc'; npc: NpcCharacter }
  | { type: 'hotspot'; hotspot: Hotspot; isFirst: boolean }
  | { type: 'minigame'; game: 'weights' | 'drainage' | 'farming' }
  | { type: 'map' }
  | { type: 'scene-photo' }
  | { type: 'building-photo'; building: BuildingPhotoSpec }
  | { type: 'journal' }
  | { type: 'report' }
  | { type: 'confirm-reset' };

const INTRO_MYSTERIES = [
  {
    id: 'mystery-kings',
    tag: 'MYSTERY #1 · NO ROYAL PALACE',
    headline: '40,000 Citizens — Zero Deified Kings?',
    caption: 'While Egypt built pyramids for pharaohs, Mohenjo-daro built the Great Bath, 700 wells, and shared public halls.',
    src: '/images/citadel-great-bath.jpg',
    alt: 'Mohenjo-daro Great Bath atop the Western Citadel overlooking the Lower City and Indus River',
  },
  {
    id: 'mystery-script',
    tag: 'MYSTERY #2 · UNBROKEN CODE',
    headline: 'A 4,200-Year-Old Secret Script',
    caption: 'Carved steatite seals and street signboards linked a million square kilometers — and no scholar has cracked the code yet.',
    src: '/images/indus-elephant-seal.jpg',
    alt: 'Carved ancient steatite elephant stamp seal with undeciphered Indus Valley script symbols',
  },
  {
    id: 'mystery-plumbing',
    tag: 'MYSTERY #3 · BRONZE AGE PLUMBING',
    headline: 'Covered Sewers for Every Home',
    caption: 'Even the smallest working-class houses had sloped brick bathing platforms draining straight into covered street sewers.',
    src: '/images/hr-courtyard-drains.jpg',
    alt: 'Area HR residential lane with grand and modest homes sharing a brick well and covered street drain',
  },
  {
    id: 'mystery-trade',
    tag: 'MYSTERY #4 · RIVER & HARVESTS',
    headline: 'Boats, Chert Weights & Three-Season Farms',
    caption: 'Lifted 10 meters above floods on mud-brick platforms, riverboats and resilient farms sustained a thriving metropolis.',
    src: '/images/indus-river-docks.jpg',
    alt: 'High-prowed wooden Harappan sailboats moored along the Indus River docks below Mohenjo-daro',
  },
] as const;

export const App: React.FC = () => {
  const existingSave = useMemo(() => loadProgress(), []);
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [introSlide, setIntroSlide] = useState<number>(0);
  const [progress, setProgress] = useState<GameProgress>(() => existingSave ?? createInitialProgress());

  const [spawnPos, setSpawnPos] = useState<{ x: number; y: number }>(() => {
    const startZone = existingSave?.currentZone ?? 'river-docks';
    return CITY_ZONES[startZone].defaultSpawn;
  });

  const [activeModal, setActiveModal] = useState<ActiveModal>({ type: 'none' });
  const [lightboxPhoto, setLightboxPhoto] = useState<ArtifactPhoto | null>(null);
  const [nearby, setNearby] = useState<NearbyInteractable | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [dpadVector, setDpadVector] = useState<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const [arrivalMessage, setArrivalMessage] = useState<string>(
    CITY_ZONES[progress.currentZone].arrivalBanner
  );

  // Persist progress safely
  useEffect(() => {
    if (hasStarted) {
      saveProgress(progress);
    }
  }, [progress, hasStarted]);

  // Auto-hide arrival banner after 7 seconds
  useEffect(() => {
    if (!arrivalMessage) return;
    const timer = window.setTimeout(() => setArrivalMessage(''), 7000);
    return () => window.clearTimeout(timer);
  }, [arrivalMessage]);

  const currentZone = CITY_ZONES[progress.currentZone];
  const zoneNpcs = useMemo(
    () => NPCS.filter((n) => n.zoneId === progress.currentZone),
    [progress.currentZone]
  );
  const zoneHotspots = useMemo(
    () => HOTSPOTS.filter((h) => h.zoneId === progress.currentZone),
    [progress.currentZone]
  );

  const handleStartJourney = () => {
    const fresh = createInitialProgress();
    setProgress(fresh);
    setSpawnPos(CITY_ZONES['river-docks'].defaultSpawn);
    setArrivalMessage(CITY_ZONES['river-docks'].arrivalBanner);
    setHasStarted(true);
    playTone('zone', soundEnabled);
  };

  const handleUpdateTravelerName = (rawName: string) => {
    setProgress((prev) => ({
      ...prev,
      travelerName: sanitizeTravelerName(rawName),
    }));
  };

  const handleZoneTransition = useCallback(
    (targetZone: ZoneId, spawnX: number, spawnY: number) => {
      setProgress((prev) => ({
        ...prev,
        currentZone: targetZone,
        visitedZones: prev.visitedZones.includes(targetZone)
          ? prev.visitedZones
          : [...prev.visitedZones, targetZone],
      }));
      setSpawnPos({ x: spawnX, y: spawnY });
      setNearby(null);
      setArrivalMessage(CITY_ZONES[targetZone].arrivalBanner);
      playTone('zone', soundEnabled);
    },
    [soundEnabled]
  );

  const handleFastTravel = (targetZone: ZoneId) => {
    const dest = CITY_ZONES[targetZone];
    setActiveModal({ type: 'none' });
    handleZoneTransition(targetZone, dest.defaultSpawn.x, dest.defaultSpawn.y);
  };

  const handleOpenNpc = useCallback(
    (npc: NpcCharacter) => {
      setProgress((prev) => ({
        ...prev,
        talkedNpcIds: prev.talkedNpcIds.includes(npc.id)
          ? prev.talkedNpcIds
          : [...prev.talkedNpcIds, npc.id],
      }));
      setActiveModal({ type: 'npc', npc });
      playTone('chat', soundEnabled);
    },
    [soundEnabled]
  );

  const handleOpenHotspot = useCallback(
    (hotspot: Hotspot) => {
      const isFirst = !progress.discoveredHotspotIds.includes(hotspot.id);
      if (isFirst) {
        setProgress((prev) => ({
          ...prev,
          discoveredHotspotIds: prev.discoveredHotspotIds.includes(hotspot.id)
            ? prev.discoveredHotspotIds
            : [...prev.discoveredHotspotIds, hotspot.id],
        }));
      }
      setActiveModal({ type: 'hotspot', hotspot, isFirst });
      playTone('discover', soundEnabled);
    },
    [progress.discoveredHotspotIds, soundEnabled]
  );

  const handleOpenBuildingPhoto = useCallback(
    (obstacleId: string) => {
      const building = BUILDING_PHOTOS[obstacleId];
      if (!building) return;
      setActiveModal({ type: 'building-photo', building });
      playTone('discover', soundEnabled);
    },
    [soundEnabled]
  );

  const handleAskChoice = (choice: DialogueChoice) => {
    setProgress((prev) => ({
      ...prev,
      askedChoiceIds: prev.askedChoiceIds.includes(choice.id)
        ? prev.askedChoiceIds
        : [...prev.askedChoiceIds, choice.id],
    }));
  };

  const handleLogNpcChat = useCallback((npcId: string, entry: ChatLogEntry) => {
    setProgress((prev) => {
      const existing = prev.npcChatLogs[npcId] ?? [];
      const alreadyLoggedSameQuestion = existing.some(
        (item) => item.question === entry.question && item.reply === entry.reply
      );
      const nextLogs = alreadyLoggedSameQuestion ? existing : [...existing, entry].slice(-40);
      return {
        ...prev,
        npcChatLogs: {
          ...prev.npcChatLogs,
          [npcId]: nextLogs,
        },
      };
    });
  }, []);

  const handleAddNote = useCallback((topic: string, text: string) => {
    const trimmed = text.trim().slice(0, 1200);
    if (!trimmed) return;
    const timestamp = new Date().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
    setProgress((prev) => ({
      ...prev,
      studentNotes: [
        {
          id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          topic: topic.trim().slice(0, 48) || 'General Observation',
          text: trimmed,
          createdAt: timestamp,
        },
        ...prev.studentNotes,
      ].slice(0, 60),
    }));
  }, []);

  const handleUpdateNote = useCallback((noteId: string, topic: string, text: string) => {
    const trimmed = text.trim().slice(0, 1200);
    if (!trimmed) return;
    setProgress((prev) => ({
      ...prev,
      studentNotes: prev.studentNotes.map((n) =>
        n.id === noteId
          ? { ...n, topic: topic.trim().slice(0, 48) || 'General Observation', text: trimmed }
          : n
      ),
    }));
  }, []);

  const handleDeleteNote = useCallback((noteId: string) => {
    setProgress((prev) => ({
      ...prev,
      studentNotes: prev.studentNotes.filter((n) => n.id !== noteId),
    }));
  }, []);

  const handleCompleteMiniGame = (game: 'weights' | 'drainage' | 'farming') => {
    setProgress((prev) => ({
      ...prev,
      completedMiniGames: prev.completedMiniGames.includes(game)
        ? prev.completedMiniGames
        : [...prev.completedMiniGames, game],
    }));
    playTone('success', soundEnabled);
  };

  const handleAnswerEvidence = (statementId: string, correct: boolean) => {
    if (!correct) return;
    setProgress((prev) => ({
      ...prev,
      solvedEvidenceIds: prev.solvedEvidenceIds.includes(statementId)
        ? prev.solvedEvidenceIds
        : [...prev.solvedEvidenceIds, statementId],
      evidenceScore: prev.solvedEvidenceIds.includes(statementId)
        ? prev.evidenceScore
        : prev.evidenceScore + 1,
    }));
    playTone('discover', soundEnabled);
  };

  const handleTriggerNearby = () => {
    if (!nearby) return;
    if (nearby.kind === 'npc') {
      const npc = NPCS.find((n) => n.id === nearby.id);
      if (npc) handleOpenNpc(npc);
    } else {
      const hs = HOTSPOTS.find((h) => h.id === nearby.id);
      if (hs) handleOpenHotspot(hs);
    }
  };

  const handleConfirmReset = () => {
    clearProgress();
    const fresh = createInitialProgress(progress.travelerName);
    setProgress(fresh);
    setSpawnPos(CITY_ZONES['river-docks'].defaultSpawn);
    setArrivalMessage(CITY_ZONES['river-docks'].arrivalBanner);
    setActiveModal({ type: 'none' });
  };

  const handleResumeJourney = () => {
    setHasStarted(true);
    playTone('zone', soundEnabled);
  };

  // Intro Screen
  if (!hasStarted) {
    const activeMystery = INTRO_MYSTERIES[introSlide];
    const hasSavedProgress =
      progress.talkedNpcIds.length > 0 ||
      progress.discoveredHotspotIds.length > 0 ||
      progress.visitedZones.length > 1;

    return (
      <div className="intro-screen">
        <div className="intro-shell">
          {/* Left Column: Cinematic Mystery Preview */}
          <div className="intro-visual-col">
            <div className="intro-hero-frame">
              <img
                src={activeMystery.src}
                alt={activeMystery.alt}
                className="intro-hero-img"
              />
              <div className="intro-hero-scrim" />
              <div className="intro-signal-badge">● CHRONO-LENS FEED · c. 2200 BCE</div>
              <button
                type="button"
                className="intro-zoom-btn"
                onClick={() =>
                  setLightboxPhoto({
                    src: activeMystery.src,
                    alt: activeMystery.alt,
                    caption: `${activeMystery.headline} — ${activeMystery.caption}`,
                  })
                }
                aria-label={`View full image and zoom: ${activeMystery.headline}`}
              >
                🔍 Full Image
              </button>
              <div className="intro-hero-overlay">
                <span className="intro-mystery-tag">{activeMystery.tag}</span>
                <h2 className="intro-mystery-headline">{activeMystery.headline}</h2>
                <p className="intro-mystery-caption">{activeMystery.caption}</p>
              </div>
            </div>

            <div className="intro-thumb-strip" role="tablist" aria-label="Preview mysteries of Mohenjo-daro">
              {INTRO_MYSTERIES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === introSlide}
                  className={idx === introSlide ? 'intro-thumb-btn intro-thumb-active' : 'intro-thumb-btn'}
                  onClick={() => setIntroSlide(idx)}
                >
                  <img src={item.src} alt={item.alt} className="intro-thumb-img" />
                  <span className="intro-thumb-label">#{idx + 1}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Mission Briefing & Portal Launch */}
          <div className="intro-card">
            <div className="intro-eyebrow">TIME-TRAVEL ARCHAEOLOGY MISSION · GRADES 6–8</div>
            <h1 className="intro-title">Historian’s Footsteps: Mohenjo-daro</h1>
            <p className="intro-subtitle">
              A City of 40,000 People. Zero Kings. One Unsolved Script.
            </p>

            <div className="intro-story">
              <p>
                Power up your <strong>Chrono-Tablet</strong> and step back <strong>4,200 years</strong> into the largest
                metropolis of the Indus Valley Civilization at its peak.
              </p>
              <p>
                Walk straight baked-brick streets, climb the 12-meter Western Citadel, and interview citizens of{' '}
                <strong>every social class</strong>—from riverboat captains, farmers, and working-class masons to master
                kiln artificers, wealthy courtyard elders, public scribes, and civic coordinators.
              </p>
            </div>

            <div className="intro-highlights">
              <div className="highlight-pill">🚶 7 Historic Districts</div>
              <div className="highlight-pill">💬 8 Social Classes</div>
              <div className="highlight-pill">🔎 16 Real Artifacts</div>
              <div className="highlight-pill">🌾 3 Hands-On Labs</div>
            </div>

            {hasSavedProgress ? (
              <div className="intro-resume-box">
                <div>
                  <div className="resume-label">Active Expedition Ready</div>
                  <div className="resume-meta">
                    {progress.talkedNpcIds.length}/{NPCS.length} Citizens ·{' '}
                    {progress.discoveredHotspotIds.length}/{HOTSPOTS.length} Clues
                  </div>
                </div>
                <div className="intro-action-pair">
                  <button type="button" className="btn-primary btn-launch" onClick={handleResumeJourney}>
                    Resume Expedition →
                  </button>
                  <button type="button" className="btn-secondary" onClick={handleStartJourney}>
                    Start Fresh
                  </button>
                </div>
              </div>
            ) : (
              <div className="intro-launch-wrap">
                <button type="button" className="btn-primary btn-launch" onClick={handleStartJourney}>
                  Step Through the Chrono-Portal →
                </button>
              </div>
            )}

            <p className="intro-sources">
              Grounded in research by Adam S. Green (2017, <em>Cambridge Archaeological Journal</em>), Michael R. N.
              Jansen (1993, <em>National Gallery of Art</em>), &amp; Jennifer Bates &amp; Jungwoo Choi (2023,{' '}
              <em>Antiquity</em>).
            </p>
          </div>
        </div>

        {lightboxPhoto && (
          <PhotoLightbox photo={lightboxPhoto} onClose={() => setLightboxPhoto(null)} />
        )}
      </div>
    );
  }

  return (
    <div className="app-shell">
      {/* Top HUD Bar */}
      <header className="hud-header">
        <div className="hud-location">
          <div className="hud-brand-tag">MOHENJO-DARO · c. 2200 BCE</div>
          <h1 className="hud-zone-title">{currentZone.name}</h1>
          <div className="hud-zone-sub">
            <span>{currentZone.ancientSubtitle}</span>
            <span className="elev-badge">{currentZone.elevationLabel}</span>
          </div>
        </div>

        <div className="hud-right">
          <div className="hud-stats" aria-label="Exploration progress">
            <div className="stat-chip">
              <span className="stat-label">Citizens</span>
              <strong>
                {progress.talkedNpcIds.length}/{NPCS.length}
              </strong>
            </div>
            <div className="stat-chip">
              <span className="stat-label">Clues</span>
              <strong>
                {progress.discoveredHotspotIds.length}/{HOTSPOTS.length}
              </strong>
            </div>
          </div>

          <nav className="hud-nav" aria-label="Chrono-Tablet tools">
            <button
              type="button"
              className="hud-btn"
              onClick={() => setActiveModal({ type: 'scene-photo' })}
            >
              📷 Scene Photo
            </button>
            <button
              type="button"
              className="hud-btn"
              onClick={() => setActiveModal({ type: 'map' })}
            >
              🗺️ Chrono-Map
            </button>
            <button
              type="button"
              className="hud-btn"
              onClick={() => setActiveModal({ type: 'journal' })}
            >
              📓 Field Journal
            </button>
            <button
              type="button"
              className="hud-btn hud-btn-gold"
              onClick={() => setActiveModal({ type: 'report' })}
            >
              🏆 Evidence Report
            </button>
            <button
              type="button"
              className="hud-btn hud-btn-icon"
              onClick={() => setHasStarted(false)}
              aria-label="Return to Title Screen"
              title="Title Screen"
            >
              🏠
            </button>
            <button
              type="button"
              className="hud-btn hud-btn-icon"
              onClick={() => setSoundEnabled((s) => !s)}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              title={soundEnabled ? 'Sound On' : 'Sound Off'}
            >
              {soundEnabled ? '🔊' : '🔇'}
            </button>
          </nav>
        </div>
      </header>

      {/* Main Playable 2.5D World Stage */}
      <main className="stage-container">
        <div className="canvas-frame">
          <CityCanvas
            zoneId={progress.currentZone}
            spawnPos={spawnPos}
            isPaused={activeModal.type !== 'none'}
            talkedNpcIds={progress.talkedNpcIds}
            discoveredHotspotIds={progress.discoveredHotspotIds}
            dpadVector={dpadVector}
            onZoneTransition={handleZoneTransition}
            onOpenNpc={handleOpenNpc}
            onOpenHotspot={handleOpenHotspot}
            onOpenBuildingPhoto={handleOpenBuildingPhoto}
            onNearbyChange={setNearby}
          />

          {/* Arrival Toast Banner */}
          {arrivalMessage && (
            <div className="arrival-toast" role="status">
              <span>✨ {arrivalMessage}</span>
              <button
                type="button"
                className="toast-dismiss"
                onClick={() => setArrivalMessage('')}
                aria-label="Dismiss arrival message"
              >
                ✕
              </button>
            </div>
          )}

          {/* Proximity Quick Action Button */}
          {nearby && activeModal.type === 'none' && (
            <div className="proximity-bar">
              <button type="button" className="proximity-btn" onClick={handleTriggerNearby}>
                <span className="key-cap">E</span>
                <span>
                  <strong>{nearby.label}</strong> · {nearby.sublabel}
                </span>
              </button>
            </div>
          )}

          {/* Always-Visible City Mini-Map in Lower-Left Corner */}
          <CityMiniMap
            currentZone={progress.currentZone}
            visitedZones={progress.visitedZones}
            onFastTravel={handleFastTravel}
            onExpandMap={() => setActiveModal({ type: 'map' })}
          />

          {/* Compact Touch / Mouse D-Pad in Bottom-Right */}
          <div className="dpad-cluster" aria-label="Directional walk controls">
            <button
              type="button"
              className="dpad-btn dpad-up"
              aria-label="Walk North"
              onPointerDown={() => setDpadVector({ dx: 0, dy: -1 })}
              onPointerUp={() => setDpadVector({ dx: 0, dy: 0 })}
              onPointerLeave={() => setDpadVector({ dx: 0, dy: 0 })}
            >
              ▲
            </button>
            <div className="dpad-mid">
              <button
                type="button"
                className="dpad-btn"
                aria-label="Walk West"
                onPointerDown={() => setDpadVector({ dx: -1, dy: 0 })}
                onPointerUp={() => setDpadVector({ dx: 0, dy: 0 })}
                onPointerLeave={() => setDpadVector({ dx: 0, dy: 0 })}
              >
                ◀
              </button>
              <button
                type="button"
                className="dpad-btn"
                aria-label="Walk South"
                onPointerDown={() => setDpadVector({ dx: 0, dy: 1 })}
                onPointerUp={() => setDpadVector({ dx: 0, dy: 0 })}
                onPointerLeave={() => setDpadVector({ dx: 0, dy: 0 })}
              >
                ▼
              </button>
              <button
                type="button"
                className="dpad-btn"
                aria-label="Walk East"
                onPointerDown={() => setDpadVector({ dx: 1, dy: 0 })}
                onPointerUp={() => setDpadVector({ dx: 0, dy: 0 })}
                onPointerLeave={() => setDpadVector({ dx: 0, dy: 0 })}
              >
                ▶
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom District Checklist & Controls Hint */}
      <footer className="hud-footer">
        <div className="district-checklist">
          <span className="checklist-label">In This District:</span>
          {zoneNpcs.map((npc) => {
            const met = progress.talkedNpcIds.includes(npc.id);
            return (
              <button
                key={npc.id}
                type="button"
                className={met ? 'target-pill target-done' : 'target-pill target-npc'}
                onClick={() => handleOpenNpc(npc)}
              >
                {met ? '✓' : '💬'} {npc.name} ({npc.socialClass})
              </button>
            );
          })}
          {zoneHotspots.map((hs) => {
            const found = progress.discoveredHotspotIds.includes(hs.id);
            return (
              <button
                key={hs.id}
                type="button"
                className={found ? 'target-pill target-done' : 'target-pill target-clue'}
                onClick={() => handleOpenHotspot(hs)}
              >
                {found ? '✓' : '★'} {hs.shortLabel}
              </button>
            );
          })}
        </div>
        <div className="controls-hint">
          Move: <strong>WASD / Arrows / Click</strong> · Interact: <strong>E / Space / Click</strong>
        </div>
      </footer>

      {/* Active Modals */}
      {activeModal.type === 'npc' && (
        <DialogueModal
          npc={activeModal.npc}
          askedChoiceIds={progress.askedChoiceIds}
          chatHistory={progress.npcChatLogs[activeModal.npc.id] ?? []}
          onAskChoice={handleAskChoice}
          onLogChat={handleLogNpcChat}
          onStartMiniGame={(game) => setActiveModal({ type: 'minigame', game })}
          onClose={() => setActiveModal({ type: 'none' })}
        />
      )}

      {activeModal.type === 'hotspot' && (
        <HotspotModal
          hotspot={activeModal.hotspot}
          isFirstDiscovery={activeModal.isFirst}
          onClose={() => setActiveModal({ type: 'none' })}
        />
      )}

      {activeModal.type === 'minigame' && (
        <MiniGameModal
          game={activeModal.game}
          alreadyCompleted={progress.completedMiniGames.includes(activeModal.game)}
          onComplete={handleCompleteMiniGame}
          onClose={() => setActiveModal({ type: 'none' })}
        />
      )}

      {activeModal.type === 'map' && (
        <ChronoMapModal
          currentZone={progress.currentZone}
          visitedZones={progress.visitedZones}
          talkedNpcIds={progress.talkedNpcIds}
          discoveredHotspotIds={progress.discoveredHotspotIds}
          onFastTravel={handleFastTravel}
          onClose={() => setActiveModal({ type: 'none' })}
        />
      )}

      {activeModal.type === 'journal' && (
        <FieldJournalModal
          progress={progress}
          onAddNote={handleAddNote}
          onUpdateNote={handleUpdateNote}
          onDeleteNote={handleDeleteNote}
          onUpdateTravelerName={handleUpdateTravelerName}
          onClose={() => setActiveModal({ type: 'none' })}
        />
      )}

      {activeModal.type === 'report' && (
        <EvidenceReportModal
          progress={progress}
          onAnswerEvidence={handleAnswerEvidence}
          onUpdateTravelerName={handleUpdateTravelerName}
          onResetGame={() => setActiveModal({ type: 'confirm-reset' })}
          onClose={() => setActiveModal({ type: 'none' })}
        />
      )}

      {activeModal.type === 'building-photo' && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="building-photo-title"
          onClick={() => setActiveModal({ type: 'none' })}
        >
          <div className="modal-card scene-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div className="hotspot-badges">
                  <span className="category-pill">📷 Building Reconstruction</span>
                  <span className="new-discovery-pill">{activeModal.building.badge}</span>
                </div>
                <h2 id="building-photo-title" className="modal-title">
                  {activeModal.building.title}
                </h2>
                <p className="npc-perspective">{activeModal.building.subtitle}</p>
              </div>
              <button
                type="button"
                className="icon-close-btn"
                onClick={() => setActiveModal({ type: 'none' })}
                aria-label="Close building photo"
              >
                ✕
              </button>
            </div>
            <div className="scene-modal-body">
              <ZoomableFigure
                photo={activeModal.building.photo}
                figureClassName="scene-hero-figure"
                imgClassName="scene-hero-img"
                captionClassName="scene-hero-caption"
                onZoom={setLightboxPhoto}
              />
              <p className="hotspot-summary">{activeModal.building.summary}</p>
              <div className="building-highlights-box">
                <div className="box-label">🏛️ Architectural Details</div>
                <ul>
                  {activeModal.building.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="citation-footer">
                <strong>Primary Scholarship Source:</strong> {activeModal.building.sourceCitation}
              </div>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => setActiveModal({ type: 'none' })}
              >
                Back to Street
              </button>
            </div>
          </div>
        </div>
      )}

      {activeModal.type === 'scene-photo' && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="scene-photo-title"
          onClick={() => setActiveModal({ type: 'none' })}
        >
          <div className="modal-card scene-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div className="hotspot-badges">
                  <span className="category-pill">{currentZone.areaCode}</span>
                  <span className="new-discovery-pill">{currentZone.elevationLabel}</span>
                </div>
                <h2 id="scene-photo-title" className="modal-title">
                  {currentZone.name} — In Its Prime
                </h2>
                <p className="npc-perspective">{currentZone.ancientSubtitle}</p>
              </div>
              <button
                type="button"
                className="icon-close-btn"
                onClick={() => setActiveModal({ type: 'none' })}
                aria-label="Close location photo"
              >
                ✕
              </button>
            </div>
            <div className="scene-modal-body">
              <ZoomableFigure
                photo={currentZone.scenePhoto}
                figureClassName="scene-hero-figure"
                imgClassName="scene-hero-img"
                captionClassName="scene-hero-caption"
                onZoom={setLightboxPhoto}
              />
              <p className="scene-ambient-hint">💡 {currentZone.ambientHint}</p>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => setActiveModal({ type: 'none' })}
              >
                Back to Exploring
              </button>
            </div>
          </div>
        </div>
      )}

      {activeModal.type === 'confirm-reset' && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="reset-title">
          <div className="modal-card reset-modal">
            <h2 id="reset-title" className="modal-title">
              Restart Your Mohenjo-daro Journey?
            </h2>
            <p>
              This will clear your discovered clues, citizen interviews, and badges so you can explore ancient
              Mohenjo-daro again from the Indus Riverbank.
            </p>
            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={() => setActiveModal({ type: 'report' })}>
                Cancel
              </button>
              <button type="button" className="btn-danger" onClick={handleConfirmReset}>
                Yes, Start Fresh
              </button>
            </div>
          </div>
        </div>
      )}
      {lightboxPhoto && (
        <PhotoLightbox photo={lightboxPhoto} onClose={() => setLightboxPhoto(null)} />
      )}
    </div>
  );
};
