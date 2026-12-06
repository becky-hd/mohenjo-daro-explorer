import React, { useState } from 'react';
import {
  DRAINAGE_STEPS,
  FARMING_SCENARIOS,
  INDUS_WEIGHT_DENOMINATIONS,
  WEIGHT_ORDERS,
} from '../data/challenges';
import { ArtifactPhoto } from '../types';
import { PhotoLightbox, ZoomableFigure } from './PhotoLightbox';

interface MiniGameModalProps {
  game: 'weights' | 'drainage' | 'farming';
  alreadyCompleted: boolean;
  onComplete: (game: 'weights' | 'drainage' | 'farming') => void;
  onClose: () => void;
}

const SHUFFLED_DRAIN_IDS = ['step-chute', 'step-well', 'step-drain', 'step-platform'];

export const MiniGameModal: React.FC<MiniGameModalProps> = ({
  game,
  alreadyCompleted,
  onComplete,
  onClose,
}) => {
  // Weights mini-game state
  const [orderIndex, setOrderIndex] = useState(0);
  const [selectedWeights, setSelectedWeights] = useState<number[]>([]);
  const [weightFeedback, setWeightFeedback] = useState<string>('');
  const [weightsWon, setWeightsWon] = useState(alreadyCompleted && game === 'weights');

  // Drainage blueprint mini-game state
  const [chosenOrder, setChosenOrder] = useState<string[]>([]);
  const [drainFeedback, setDrainFeedback] = useState<string>('');
  const [drainWon, setDrainWon] = useState(alreadyCompleted && game === 'drainage');

  // Farming strategy mini-game state
  const [farmIndex, setFarmIndex] = useState(0);
  const [farmOutcome, setFarmOutcome] = useState<{ ok: boolean; text: string } | null>(null);
  const [farmWon, setFarmWon] = useState(alreadyCompleted && game === 'farming');
  const [expandedPhoto, setExpandedPhoto] = useState<ArtifactPhoto | null>(null);

  if (game === 'weights') {
    const currentOrder = WEIGHT_ORDERS[orderIndex];
    const currentTotal = selectedWeights.reduce((acc, w) => acc + w, 0);
    const diff = currentTotal - currentOrder.targetUnits;

    const toggleWeight = (w: number) => {
      setWeightFeedback('');
      setSelectedWeights((prev) =>
        prev.includes(w) ? prev.filter((item) => item !== w) : [...prev, w]
      );
    };

    const handleCheckScale = () => {
      if (currentTotal === currentOrder.targetUnits) {
        if (orderIndex < WEIGHT_ORDERS.length - 1) {
          setWeightFeedback(`Perfect balance! ${currentTotal} units verified with Harappan chert cubes!`);
          setTimeout(() => {
            setOrderIndex((idx) => idx + 1);
            setSelectedWeights([]);
            setWeightFeedback('');
          }, 950);
        } else {
          setWeightsWon(true);
          setWeightFeedback('All 3 inter-city shipments balanced! You earned the Master Weighmaster Stamp!');
          onComplete('weights');
        }
      } else if (currentTotal < currentOrder.targetUnits) {
        setWeightFeedback(`Too light by ${currentOrder.targetUnits - currentTotal} units! ${currentOrder.hint}`);
      } else {
        setWeightFeedback(`Too heavy by ${currentTotal - currentOrder.targetUnits} units! Remove a cube and try again.`);
      }
    };

    const beamTiltClass =
      diff === 0 ? 'scale-beam scale-balanced' : diff < 0 ? 'scale-beam scale-left' : 'scale-beam scale-right';

    return (
      <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="minigame-title">
        <div className="modal-card minigame-modal">
          <div className="modal-header">
            <div>
              <span className="category-pill">Hands-On Indus Math & Trade</span>
              <h2 id="minigame-title" className="modal-title">
                ⚖️ Standardized Chert Stone Weights
              </h2>
            </div>
            <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close challenge">
              ✕
            </button>
          </div>

          <div className="minigame-body">
            <div className="minigame-photo-strip">
              <ZoomableFigure
                photo={{
                  src: '/images/indus-chert-weights.jpg',
                  alt: 'Seven graduated cubical banded chert stone weights from Mohenjo-daro',
                  caption: 'Standardized Indus cubical chert weights (binary ratios 1–64)',
                }}
                imgClassName="gallery-img gallery-img-compact"
                onZoom={setExpandedPhoto}
              />
              <ZoomableFigure
                photo={{
                  src: '/images/indus-balance-scale.jpg',
                  alt: 'Ancient Harappan merchant weighing red carnelian beads against cubical chert stone weights',
                  caption: 'Balancing carnelian beads against chert cubes on a Harappan scale',
                }}
                imgClassName="gallery-img gallery-img-compact"
                onZoom={setExpandedPhoto}
              />
            </div>

            <p className="minigame-intro">
              Across 1 million square kilometers, Indus traders used binary stone weight cubes (1, 2, 4, 8, 16, 32) so
              cities could trade fairly without a royal tax emperor! Select chert cubes to balance each shipment.
            </p>

            {weightsWon ? (
              <div className="victory-banner">
                <h3>🏆 Master Weighmaster Badge Unlocked!</h3>
                <p>
                  You balanced every shipment using Mohenjo-daro’s standardized binary chert weights—just like merchants
                  from Harappa, Dholavira, and Mohenjo-daro did over 4,200 years ago!
                </p>
                <p className="source-cite">Source: Green (2017), p. 208</p>
              </div>
            ) : (
              <>
                <div className="order-card">
                  <div>
                    <span className="order-step">
                      Shipment {orderIndex + 1} of {WEIGHT_ORDERS.length} · {currentOrder.origin}
                    </span>
                    <div className="order-item">{currentOrder.item}</div>
                  </div>
                  <div className="order-target">Target: {currentOrder.targetUnits} units</div>
                </div>

                <div className="scale-visual" aria-live="polite">
                  <div className={beamTiltClass}>
                    <div className="scale-pan">
                      <span className="pan-label">Trade Cargo</span>
                      <strong>{currentOrder.targetUnits} u</strong>
                    </div>
                    <div className="scale-pivot">▲</div>
                    <div className="scale-pan">
                      <span className="pan-label">Your Chert Cubes</span>
                      <strong>{currentTotal} u</strong>
                    </div>
                  </div>
                </div>

                <div className="weight-cube-row">
                  {INDUS_WEIGHT_DENOMINATIONS.map((w) => {
                    const active = selectedWeights.includes(w);
                    return (
                      <button
                        key={w}
                        type="button"
                        className={active ? 'weight-cube weight-cube-active' : 'weight-cube'}
                        onClick={() => toggleWeight(w)}
                        aria-pressed={active}
                      >
                        <span className="cube-num">{w}</span>
                        <span className="cube-unit">unit{w > 1 ? 's' : ''}</span>
                      </button>
                    );
                  })}
                </div>

                {weightFeedback && <div className="minigame-feedback">{weightFeedback}</div>}

                <div className="modal-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setSelectedWeights([]);
                      setWeightFeedback('');
                    }}
                  >
                    Clear Pan
                  </button>
                  <button type="button" className="btn-primary" onClick={handleCheckScale}>
                    Verify Balance
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
        {expandedPhoto && (
          <PhotoLightbox photo={expandedPhoto} onClose={() => setExpandedPhoto(null)} />
        )}
      </div>
    );
  }

  if (game === 'farming') {
    const scenario = FARMING_SCENARIOS[farmIndex];

    const handleChooseFarmOption = (opt: (typeof scenario.options)[number]) => {
      setFarmOutcome({ ok: opt.isBest, text: opt.outcome });
      if (opt.isBest) {
        if (farmIndex < FARMING_SCENARIOS.length - 1) {
          setTimeout(() => {
            setFarmIndex((i) => i + 1);
            setFarmOutcome(null);
          }, 1600);
        } else {
          setFarmWon(true);
          onComplete('farming');
        }
      }
    };

    return (
      <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="farm-game-title">
        <div className="modal-card minigame-modal">
          <div className="modal-header">
            <div>
              <span className="category-pill">Indus Archaeobotany &amp; Climate Resilience</span>
              <h2 id="farm-game-title" className="modal-title">
                🌾 Indus Farming Strategy Challenge
              </h2>
            </div>
            <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close challenge">
              ✕
            </button>
          </div>

          <div className="minigame-body">
            <div className="minigame-photo-strip">
              <ZoomableFigure
                photo={{
                  src: '/images/indus-farmlands-scene.jpg',
                  alt: 'Terraced wheat, barley, millet, and cotton fields south of Mohenjo-daro',
                  caption: 'Balancing urban cereal harvests with diverse multi-season crops',
                }}
                imgClassName="gallery-img gallery-img-compact"
                onZoom={setExpandedPhoto}
              />
              <ZoomableFigure
                photo={{
                  src: '/images/indus-crops-baskets.jpg',
                  alt: 'Ancient Indus crops including wheat, barley, millets, rice, chickpeas, cotton, dates, and melons',
                  caption: 'Three-season Indus crops: Rabi, Kharif & Zaid (Bates & Choi 2023)',
                }}
                imgClassName="gallery-img gallery-img-compact"
                onZoom={setExpandedPhoto}
              />
            </div>

            {farmWon ? (
              <div className="victory-banner">
                <h3>🌾 Master Indus Agronomist Badge Unlocked!</h3>
                <p>
                  You mastered the real farming decisions studied by archaeobotanists: big cities needed high-yield
                  winter wheat &amp; barley, while diverse village polyculture, millets, and <em>maslin</em> delivered
                  long-term resilience during climate change!
                </p>
                <p className="source-cite">Source: Bates &amp; Choi (2023), Antiquity 97(396), pp. 1492–1497</p>
              </div>
            ) : (
              <>
                <div className="order-card">
                  <div>
                    <span className="order-step">
                      Region {farmIndex + 1} of {FARMING_SCENARIOS.length} · {scenario.region}
                    </span>
                    <div className="order-item">{scenario.challenge}</div>
                  </div>
                </div>

                <div className="drain-step-list">
                  {scenario.options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className="drain-step-btn"
                      onClick={() => handleChooseFarmOption(opt)}
                    >
                      <span className="drain-order-badge">🌾</span>
                      <div className="drain-step-text">
                        <strong>{opt.label}</strong>
                        <span>{opt.detail}</span>
                      </div>
                    </button>
                  ))}
                </div>

                {farmOutcome && (
                  <div className={farmOutcome.ok ? 'victory-banner' : 'minigame-feedback'}>
                    {farmOutcome.text}
                    <div className="source-cite">Source: {scenario.sourceCitation}</div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
        {expandedPhoto && (
          <PhotoLightbox photo={expandedPhoto} onClose={() => setExpandedPhoto(null)} />
        )}
      </div>
    );
  }

  // Drainage & Water Blueprint Challenge
  const shuffledSteps = SHUFFLED_DRAIN_IDS.map((id) =>
    DRAINAGE_STEPS.find((s) => s.id === id)!
  );

  const handleToggleDrainStep = (stepId: string) => {
    setDrainFeedback('');
    setChosenOrder((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId]
    );
  };

  const handleCheckDrainage = () => {
    if (chosenOrder.length !== DRAINAGE_STEPS.length) {
      setDrainFeedback('Select all 4 stages in the exact order water flows through a Mohenjo-daro home!');
      return;
    }
    const isCorrect = chosenOrder.every((id, idx) => {
      const step = DRAINAGE_STEPS.find((s) => s.id === id);
      return step && step.correctOrder === idx + 1;
    });

    if (isCorrect) {
      setDrainWon(true);
      setDrainFeedback('Brilliant engineering! Every house—rich or modest—connected smoothly into Mohenjo-daro’s brick sewer grid!');
      onComplete('drainage');
    } else {
      setDrainFeedback('Not quite! Hint: Start by drawing clean water from a neighborhood well, then trace where the water goes next.');
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="drain-title">
      <div className="modal-card minigame-modal">
        <div className="modal-header">
          <div>
            <span className="category-pill">Indus Civil Engineering</span>
            <h2 id="drain-title" className="modal-title">
              💧 Water & Street Drainage Blueprint
            </h2>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close challenge">
            ✕
          </button>
        </div>

        <div className="minigame-body">
          <div className="minigame-photo-strip">
            <ZoomableFigure
              photo={{
                src: '/images/hr-indoor-bath-drain.jpg',
                alt: 'Ancient Mohenjo-daro indoor paved baked-brick bathing platform draining through a wall chute',
                caption: 'Indoor sloped baked-brick bathing platform & terracotta wall chute',
              }}
              imgClassName="gallery-img gallery-img-compact"
              onZoom={setExpandedPhoto}
            />
            <ZoomableFigure
              photo={{
                src: '/images/hr-courtyard-drains.jpg',
                alt: 'Area HR residential lane with cylindrical brick well and covered baked-brick street drain',
                caption: 'Neighborhood brick well & covered street drain in Area HR',
              }}
              imgClassName="gallery-img gallery-img-compact"
              onZoom={setExpandedPhoto}
            />
          </div>

          <p className="minigame-intro">
            Kavi wants to see if a modern traveler understands Mohenjo-daro’s 4,200-year-old indoor plumbing! Click the
            4 engineering steps in order from <strong>Step 1 → Step 4</strong>.
          </p>

          {drainWon ? (
            <div className="victory-banner">
              <h3>💧 Civic Water Engineer Badge Unlocked!</h3>
              <p>
                You mapped the complete flow: <strong>Brick Well → Paved Bathing Platform → Wall Chute → Covered Street Drain!</strong>{' '}
                Best of all, even the smallest working-class house was connected to this clean-water system.
              </p>
              <p className="source-cite">Source: Jansen (1993), pp. 36, 46; Green (2017), p. 209</p>
            </div>
          ) : (
            <>
              <div className="drain-step-list">
                {shuffledSteps.map((step) => {
                  const pos = chosenOrder.indexOf(step.id);
                  const cleanTitle = step.label.replace(/^\d+\.\s*/, '');
                  return (
                    <button
                      key={step.id}
                      type="button"
                      className={pos >= 0 ? 'drain-step-btn drain-step-selected' : 'drain-step-btn'}
                      onClick={() => handleToggleDrainStep(step.id)}
                    >
                      <span className="drain-order-badge">{pos >= 0 ? `#${pos + 1}` : '+'}</span>
                      <div className="drain-step-text">
                        <strong>{cleanTitle}</strong>
                        <span>{step.description}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {drainFeedback && <div className="minigame-feedback">{drainFeedback}</div>}

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setChosenOrder([]);
                    setDrainFeedback('');
                  }}
                >
                  Reset Order
                </button>
                <button type="button" className="btn-primary" onClick={handleCheckDrainage}>
                  Test Water Flow
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {expandedPhoto && (
        <PhotoLightbox photo={expandedPhoto} onClose={() => setExpandedPhoto(null)} />
      )}
    </div>
  );
};
