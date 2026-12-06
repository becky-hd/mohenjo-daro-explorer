import React, { useState } from 'react';
import { EVIDENCE_STATEMENTS } from '../data/challenges';
import { GameProgress } from '../types';
import { HOTSPOTS } from '../data/worldData';
import { NPCS } from '../data/npcs';

interface EvidenceReportModalProps {
  progress: GameProgress;
  onAnswerEvidence: (statementId: string, correct: boolean) => void;
  onUpdateTravelerName: (name: string) => void;
  onResetGame: () => void;
  onClose: () => void;
}

export const EvidenceReportModal: React.FC<EvidenceReportModalProps> = ({
  progress,
  onAnswerEvidence,
  onUpdateTravelerName,
  onResetGame,
  onClose,
}) => {
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [nameDraft, setNameDraft] = useState(
    progress.travelerName === 'Time Traveler' ? '' : progress.travelerName
  );

  const handleVote = (id: string, guess: boolean, expected: boolean) => {
    if (answers[id] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [id]: guess }));
    onAnswerEvidence(id, guess === expected);
  };

  const totalAnswered = Object.keys(answers).length;
  const sessionCorrect = EVIDENCE_STATEMENTS.filter(
    (s) => answers[s.id] !== undefined && answers[s.id] === s.isTrueForMohenjoDaro
  ).length;

  const overallPercent = Math.round(
    ((progress.talkedNpcIds.length / NPCS.length) * 40 +
      (progress.discoveredHotspotIds.length / HOTSPOTS.length) * 35 +
      (progress.completedMiniGames.length / 3) * 15 +
      (progress.solvedEvidenceIds.length / EVIDENCE_STATEMENTS.length) * 10)
  );

  const rankTitle =
    overallPercent >= 85
      ? 'Master Indus Time-Archaeologist'
      : overallPercent >= 55
        ? 'Senior Mohenjo-daro Field Researcher'
        : 'Junior Chrono-Explorer';

  const handleCopyReport = async () => {
    const cleanDisplayName = nameDraft.trim() || 'Time Traveler';
    if (nameDraft.trim()) {
      onUpdateTravelerName(nameDraft);
    }
    const text = [
      `HISTORIAN'S FOOTSTEPS: MOHENJO-DARO (c. 2200 BCE) — FIELD REPORT`,
      `Explorer: ${cleanDisplayName}`,
      `Rank: ${rankTitle} (${overallPercent}% Complete)`,
      `Citizens Interviewed: ${progress.talkedNpcIds.length}/${NPCS.length}`,
      `Archaeological Clues Logged: ${progress.discoveredHotspotIds.length}/${HOTSPOTS.length}`,
      `Hands-On Challenges Completed: ${progress.completedMiniGames.length}/3`,
      `Evidence Board Verified: ${progress.solvedEvidenceIds.length}/${EVIDENCE_STATEMENTS.length}`,
      `Sources: Adam S. Green (2017), Cambridge Archaeological Journal; Michael R. N. Jansen (1993), National Gallery of Art; Jennifer Bates & Jungwoo Choi (2023), Antiquity.`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2500);
    } catch {
      setCopiedNotice(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="report-title">
      <div className="modal-card report-modal">
        <div className="modal-header">
          <div>
            <span className="category-pill">Chrono-Tablet Debrief &amp; Mystery Solver</span>
            <h2 id="report-title" className="modal-title">
              🏆 What Made Mohenjo-daro Unique?
            </h2>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close report">
            ✕
          </button>
        </div>

        <div className="report-body">
          <div className="rank-banner">
            <div>
              <div className="rank-label">
                {nameDraft.trim() ? `Explorer Rank · ${nameDraft.trim()}` : 'Explorer Rank'}
              </div>
              <h3 className="rank-name">{rankTitle}</h3>
            </div>
            <div className="rank-metrics">
              <span>{progress.talkedNpcIds.length}/{NPCS.length} Citizens</span>
              <span>{progress.discoveredHotspotIds.length}/{HOTSPOTS.length} Clues</span>
              <span>{overallPercent}% Mastery</span>
            </div>
          </div>

          <p className="report-instructions">
            Test your field evidence! Decide whether each statement about ancient Mohenjo-daro is{' '}
            <strong>TRUE</strong> or a <strong>MYTH (FALSE)</strong> based on your interviews and discoveries.
          </p>

          <div className="evidence-list">
            {EVIDENCE_STATEMENTS.map((stmt) => {
              const userGuess = answers[stmt.id];
              const alreadySolved = progress.solvedEvidenceIds.includes(stmt.id);
              const revealed = userGuess !== undefined || alreadySolved;
              const isCorrect =
                userGuess !== undefined ? userGuess === stmt.isTrueForMohenjoDaro : alreadySolved;

              return (
                <div
                  key={stmt.id}
                  className={
                    !revealed
                      ? 'evidence-card'
                      : isCorrect
                        ? 'evidence-card evidence-correct'
                        : 'evidence-card evidence-wrong'
                  }
                >
                  <p className="evidence-claim">{stmt.claim}</p>
                  {!revealed ? (
                    <div className="evidence-btn-row">
                      <button
                        type="button"
                        className="btn-true"
                        onClick={() => handleVote(stmt.id, true, stmt.isTrueForMohenjoDaro)}
                      >
                        ✓ True for Mohenjo-daro
                      </button>
                      <button
                        type="button"
                        className="btn-false"
                        onClick={() => handleVote(stmt.id, false, stmt.isTrueForMohenjoDaro)}
                      >
                        ✕ Myth (False)
                      </button>
                    </div>
                  ) : (
                    <div className="evidence-result">
                      <strong>{isCorrect ? '✓ Verified!' : '✗ Good try — check the evidence:'}</strong>{' '}
                      {stmt.explanation}
                      <div className="source-cite">Source: {stmt.sourceCitation}</div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {totalAnswered > 0 && (
            <div className="session-score-bar">
              Session Check: {sessionCorrect}/{totalAnswered} verified!
            </div>
          )}

          <div className="report-name-row">
            <label htmlFor="report-student-name" className="report-name-label">
              Name for Class Report (optional):
            </label>
            <input
              id="report-student-name"
              type="text"
              className="report-name-input"
              maxLength={24}
              placeholder="e.g., Maya or Leo"
              value={nameDraft}
              onChange={(e) => {
                setNameDraft(e.target.value);
                onUpdateTravelerName(e.target.value);
              }}
            />
          </div>

          <div className="report-footer-actions">
            <button type="button" className="btn-secondary" onClick={onResetGame}>
              Start New Journey
            </button>
            <div className="report-right-btns">
              <button type="button" className="btn-secondary" onClick={() => void handleCopyReport()}>
                {copiedNotice ? '✓ Copied Field Report!' : '📋 Copy Report for Class'}
              </button>
              <button type="button" className="btn-primary" onClick={onClose}>
                Return to Mohenjo-daro
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
