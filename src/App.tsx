import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CITY_ZONES, HOTSPOTS } from './data/worldData';
import { NPCS } from './data/npcs';
import { CityCanvas, NearbyInteractable } from './components/CityCanvas';
import { DialogueModal } from './components/DialogueModal';
import { HotspotModal } from './components/HotspotModal';
import { MiniGameModal } from './components/MiniGameModal';
import { ChronoMapModal } from './components/ChronoMapModal';
import { Citadel3DModal } from './components/Citadel3DModal';
import { CityMiniMap } from './components/CityMiniMap';
import { FieldJournalModal } from './components/FieldJournalModal';
import { EvidenceReportModal } from './components/EvidenceReportModal';
import {
  CITADEL_3D_MODELS,
  Citadel3DModelSpec,
  findCitadel3DModelByObstacle,
} from './data/citadel3dModels';
import { DialogueChoice, GameProgress, Hotspot, NpcCharacter, ZoneId } from './types';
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
  | { type: 'minigame'; game: 'weights' | 'drainage' }
  | { type: 'map' }
  | { type: 'scene-photo' }
  | { type: 'journal' }
  | { type: 'report' }
  | { type: 'citadel-3d'; model: Citadel3DModelSpec }
  | { type: 'confirm-reset' };

export const App: React.FC = () => {
  const existingSave = useMemo(() => loadProgress(), []);
  const [hasStarted, setHasStarted] = useState<boolean>(existingSave !== null);
  const [nameInput, setNameInput] = useState<string>(existingSave?.travelerName ?? '');
  const [progress, setProgress] = useState<GameProgress>(() => existingSave ?? createInitialProgress());

  const [spawnPos, setSpawnPos] = useState<{ x: number; y: number }>(() => {
    const startZone = existingSave?.currentZone ?? 'river-docks';
    return CITY_ZONES[startZone].defaultSpawn;
  });

  const [activeModal, setActiveModal] = useState<ActiveModal>({ type: 'none' });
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

  const handleStartJourney = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizeTravelerName(nameInput);
    const fresh = createInitialProgress(cleanName);
    setProgress(fresh);
    setSpawnPos(CITY_ZONES['river-docks'].defaultSpawn);
    setArrivalMessage(CITY_ZONES['river-docks'].arrivalBanner);
    setHasStarted(true);
    playTone('zone', soundEnabled);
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

  const handleAskChoice = (choice: DialogueChoice) => {
    setProgress((prev) => ({
      ...prev,
      askedChoiceIds: prev.askedChoiceIds.includes(choice.id)
        ? prev.askedChoiceIds
        : [...prev.askedChoiceIds, choice.id],
    }));
  };

  const handleCompleteMiniGame = (game: 'weights' | 'drainage') => {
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

  const handleInspect3DBuilding = useCallback(
    (obstacleId: string) => {
      const found = findCitadel3DModelByObstacle(obstacleId);
      if (!found) return;
      setActiveModal({ type: 'citadel-3d', model: found });
      playTone('discover', soundEnabled);
    },
    [soundEnabled]
  );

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

  // Intro Screen
  if (!hasStarted) {
    return (
      <div className="intro-screen">
        <div className="intro-card">
          <div className="intro-eyebrow">TIME-TRAVEL ARCHAEOLOGY ADVENTURE · GRADES 6–8</div>
          <h1 className="intro-title">Chrono-Footsteps: Mohenjo-daro</h1>
          <p className="intro-subtitle">Indus Valley Civilization · c. 2200 BCE · Sindh, South Asia</p>

          <div className="intro-story">
            <p>
              Strap on your sneakers and power up your <strong>Chrono-Tablet</strong>! You’ve stepped back{' '}
              <strong>4,200 years</strong> into Mohenjo-daro at its peak—a thriving bronze-age metropolis of{' '}
              <strong>40,000 people</strong> beside the mighty Indus River.
            </p>
            <p>
              Walk the straight baked-brick streets, climb the 12-meter Western Citadel, and chat with citizens of{' '}
              <strong>every social class</strong>—from riverboat captains and working-class brick masons to master kiln
              artificers, wealthy courtyard elders, public scribes, and civic coordinators.
            </p>
          </div>

          <div className="intro-highlights">
            <div className="highlight-pill">🚶 Walk 6 Historic Districts</div>
            <div className="highlight-pill">💬 Interview 7 Social Classes</div>
            <div className="highlight-pill">🔎 Uncover 14 Real Clues</div>
            <div className="highlight-pill">⚖️ 2 Hands-On Indus Labs</div>
          </div>

          <form className="intro-form" onSubmit={handleStartJourney}>
            <label htmlFor="explorer-name" className="intro-label">
              Your Modern Explorer Name (optional):
            </label>
            <div className="intro-input-row">
              <input
                id="explorer-name"
                type="text"
                className="intro-input"
                maxLength={24}
                placeholder="e.g., Maya, Leo, or Time Traveler"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
              />
              <button type="submit" className="btn-primary btn-launch">
                Enter Mohenjo-daro →
              </button>
            </div>
          </form>

          <p className="intro-sources">
            Grounded in archaeological research by Adam S. Green (2017, <em>Cambridge Archaeological Journal</em>) &amp;
            Michael R. N. Jansen (1993, <em>National Gallery of Art</em>).
          </p>
        </div>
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
            onInspect3DBuilding={handleInspect3DBuilding}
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
          {(progress.currentZone === 'great-bath' || progress.currentZone === 'pillared-hall') && (
            <button
              type="button"
              className="target-pill target-3d"
              onClick={() => {
                const defaultModel =
                  CITADEL_3D_MODELS.find((m) => m.zoneId === progress.currentZone) ??
                  CITADEL_3D_MODELS[0];
                setActiveModal({ type: 'citadel-3d', model: defaultModel });
                playTone('discover', soundEnabled);
              }}
            >
              🧊 3D Citadel Views
            </button>
          )}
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
          onAskChoice={handleAskChoice}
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
          talkedNpcIds={progress.talkedNpcIds}
          discoveredHotspotIds={progress.discoveredHotspotIds}
          completedMiniGames={progress.completedMiniGames}
          onClose={() => setActiveModal({ type: 'none' })}
        />
      )}

      {activeModal.type === 'report' && (
        <EvidenceReportModal
          progress={progress}
          onAnswerEvidence={handleAnswerEvidence}
          onResetGame={() => setActiveModal({ type: 'confirm-reset' })}
          onClose={() => setActiveModal({ type: 'none' })}
        />
      )}

      {activeModal.type === 'citadel-3d' && (
        <Citadel3DModal
          initialModel={activeModal.model}
          onClose={() => setActiveModal({ type: 'none' })}
        />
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
              <figure className="scene-hero-figure">
                <img
                  src={currentZone.scenePhoto.src}
                  alt={currentZone.scenePhoto.alt}
                  className="scene-hero-img"
                />
                <figcaption className="scene-hero-caption">
                  {currentZone.scenePhoto.caption}
                </figcaption>
              </figure>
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
    </div>
  );
};
