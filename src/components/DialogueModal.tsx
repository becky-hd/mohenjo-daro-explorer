import React, { useState } from 'react';
import { ArtifactPhoto, DialogueChoice, NpcCharacter } from '../types';
import { NpcPortrait } from './NpcPortrait';

interface DialogueModalProps {
  npc: NpcCharacter;
  askedChoiceIds: string[];
  onAskChoice: (choice: DialogueChoice) => void;
  onStartMiniGame: (game: 'weights' | 'drainage' | 'farming') => void;
  onClose: () => void;
}

interface ChatEntry {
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

export const DialogueModal: React.FC<DialogueModalProps> = ({
  npc,
  askedChoiceIds,
  onAskChoice,
  onStartMiniGame,
  onClose,
}) => {
  const [entries, setEntries] = useState<ChatEntry[]>([]);
  const [customQuestion, setCustomQuestion] = useState('');

  const handleSelectChoice = (choice: DialogueChoice) => {
    onAskChoice(choice);
    setEntries((prev) => [
      ...prev,
      {
        id: `${choice.id}-${prev.length}`,
        question: choice.playerPrompt,
        reply: choice.npcReply,
        modernReaction: choice.modernReaction,
        archaeologistNote: choice.archaeologistNote,
        sourceCitation: choice.sourceCitation,
        unlocksConcept: choice.unlocksConcept,
        triggersMiniGame: choice.triggersMiniGame,
        artifactPhoto: choice.artifactPhoto,
      },
    ]);
  };

  const handleAskCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customQuestion.trim().slice(0, 120);
    if (!trimmed) return;
    const lower = trimmed.toLowerCase();

    const matched = npc.keywordAnswers.find((ka) =>
      ka.keywords.some((kw) => lower.includes(kw))
    );

    if (matched) {
      setEntries((prev) => [
        ...prev,
        {
          id: `custom-${prev.length}`,
          question: trimmed,
          reply: matched.npcReply,
          archaeologistNote: matched.archaeologistNote,
          sourceCitation: matched.sourceCitation,
        },
      ]);
    } else {
      setEntries((prev) => [
        ...prev,
        {
          id: `custom-${prev.length}`,
          question: trimmed,
          reply: npc.fallbackReply,
        },
      ]);
    }
    setCustomQuestion('');
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="npc-modal-title">
      <div className="modal-card dialogue-modal">
        <div className="modal-header dialogue-header">
          <div className="npc-header-left">
            <NpcPortrait npc={npc} size="lg" />
            <div>
              <span className="class-pill">{npc.socialClass}</span>
              <h2 id="npc-modal-title" className="modal-title">
                {npc.name} — <span className="npc-role-sub">{npc.title}</span>
              </h2>
              <p className="npc-perspective">{npc.classPerspective}</p>
            </div>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close conversation">
            ✕
          </button>
        </div>

        <div className="dialogue-body">
          {/* Initial Greeting */}
          <div className="chat-bubble npc-bubble">
            <div className="bubble-speaker">{npc.name}</div>
            <p>{npc.greeting}</p>
          </div>

          {/* Conversation History */}
          {entries.map((entry) => (
            <div key={entry.id} className="chat-exchange">
              <div className="chat-bubble player-bubble">
                <div className="bubble-speaker">You (Modern Traveler)</div>
                <p>{entry.question}</p>
              </div>

              <div className="chat-bubble npc-bubble">
                <div className="bubble-speaker">{npc.name}</div>
                <p>{entry.reply}</p>
                {entry.artifactPhoto && (
                  <figure className="dialogue-photo-figure">
                    <img
                      src={entry.artifactPhoto.src}
                      alt={entry.artifactPhoto.alt}
                      className="dialogue-photo-img"
                    />
                    <figcaption className="gallery-caption">{entry.artifactPhoto.caption}</figcaption>
                  </figure>
                )}
                {entry.modernReaction && (
                  <div className="modern-reaction">
                    <strong>Your Reaction:</strong> “{entry.modernReaction}”
                  </div>
                )}
                {entry.unlocksConcept && (
                  <div className="concept-unlocked-tag">
                    ★ Key Idea Logged: {entry.unlocksConcept}
                  </div>
                )}
                {entry.archaeologistNote && (
                  <div className="archaeologist-note">
                    <strong>Archaeologist’s Source Note:</strong> {entry.archaeologistNote}
                    {entry.sourceCitation && (
                      <span className="source-cite"> [{entry.sourceCitation}]</span>
                    )}
                  </div>
                )}
                {entry.triggersMiniGame && (
                  <button
                    type="button"
                    className="btn-accent mini-game-launch-btn"
                    onClick={() => onStartMiniGame(entry.triggersMiniGame!)}
                  >
                    {entry.triggersMiniGame === 'weights'
                      ? '⚖️ Try the Indus Stone Weights Challenge!'
                      : entry.triggersMiniGame === 'drainage'
                        ? '💧 Try the Water & Drainage Blueprint Challenge!'
                        : '🌾 Try the Indus Farming & Climate Strategy Challenge!'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="dialogue-footer">
          <div className="topic-prompt-label">Ask {npc.name} a question:</div>
          <div className="choice-grid">
            {npc.choices.map((choice) => {
              const asked = askedChoiceIds.includes(choice.id);
              return (
                <button
                  key={choice.id}
                  type="button"
                  className={asked ? 'choice-btn choice-btn-asked' : 'choice-btn'}
                  onClick={() => handleSelectChoice(choice)}
                >
                  <span className="choice-badge">{asked ? '✓' : '?'}</span>
                  <span>{choice.playerPrompt}</span>
                </button>
              );
            })}
          </div>

          <form className="custom-ask-form" onSubmit={handleAskCustom}>
            <input
              type="text"
              className="custom-ask-input"
              value={customQuestion}
              onChange={(e) => setCustomQuestion(e.target.value)}
              maxLength={120}
              placeholder={`Or type your own question for ${npc.name} (e.g., "Where is the king?" or "How do drains work?")`}
              aria-label={`Ask ${npc.name} a custom question`}
            />
            <button type="submit" className="btn-primary">
              Ask
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
