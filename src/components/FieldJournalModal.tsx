import React, { useState } from 'react';
import { CITY_ZONES, HOTSPOTS } from '../data/worldData';
import { NPCS } from '../data/npcs';
import { ArtifactPhoto, ChatLogEntry, GameProgress, StudentNote } from '../types';
import { downloadFieldJournalPdf } from '../utils/pdfExport';
import { NpcPortrait } from './NpcPortrait';
import { PhotoLightbox } from './PhotoLightbox';

interface FieldJournalModalProps {
  progress: GameProgress;
  onAddNote: (topic: string, text: string) => void;
  onUpdateNote: (noteId: string, topic: string, text: string) => void;
  onDeleteNote: (noteId: string) => void;
  onUpdateTravelerName: (rawName: string) => void;
  onClose: () => void;
}

type JournalTab = 'notes' | 'citizens' | 'discoveries' | 'vocab' | 'sources';

const NOTE_TOPICS = [
  'General Observation',
  'Social Classes & Heterarchy',
  'Architecture & Platforms',
  'Water & Sanitation',
  'Trade, Weights & Script',
  'Agriculture & Climate',
] as const;

const REFLECTION_PROMPTS = [
  'What surprised me most about Mohenjo-daro is...',
  'Comparing different social classes, I noticed that...',
  'Unlike Egypt or Mesopotamia, Mohenjo-daro was unique because...',
  'Indus farmers prepared for changing weather and drought by...',
] as const;

export const FieldJournalModal: React.FC<FieldJournalModalProps> = ({
  progress,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onUpdateTravelerName,
  onClose,
}) => {
  const {
    talkedNpcIds,
    askedChoiceIds,
    npcChatLogs,
    studentNotes,
    discoveredHotspotIds,
    completedMiniGames,
  } = progress;

  const [tab, setTab] = useState<JournalTab>('notes');
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});
  const [expandedPhoto, setExpandedPhoto] = useState<ArtifactPhoto | null>(null);
  const [noteTopic, setNoteTopic] = useState<string>(NOTE_TOPICS[0]);
  const [noteText, setNoteText] = useState<string>('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState<string>(
    progress.travelerName === 'Time Traveler' ? '' : progress.travelerName
  );
  const [pdfExportedNotice, setPdfExportedNotice] = useState<boolean>(false);

  const toggleNpcChat = (npcId: string) => {
    setCollapsedIds((prev) => ({ ...prev, [npcId]: !prev[npcId] }));
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteText.trim().slice(0, 1200);
    if (!trimmed) return;
    if (editingNoteId) {
      onUpdateNote(editingNoteId, noteTopic, trimmed);
      setEditingNoteId(null);
    } else {
      onAddNote(noteTopic, trimmed);
    }
    setNoteText('');
  };

  const handleStartEditNote = (note: StudentNote) => {
    setEditingNoteId(note.id);
    setNoteTopic(note.topic);
    setNoteText(note.text);
  };

  const handleCancelEdit = () => {
    setEditingNoteId(null);
    setNoteText('');
  };

  const handlePromptClick = (starter: string) => {
    setNoteText((prev) => (prev.trim().length === 0 ? `${starter} ` : `${prev.trim()}\n${starter} `));
  };

  const handleExportPdf = () => {
    if (nameDraft.trim()) {
      onUpdateTravelerName(nameDraft);
    }
    const exportSnapshot: GameProgress = {
      ...progress,
      travelerName: nameDraft.trim() ? nameDraft.trim().slice(0, 24) : progress.travelerName,
    };
    downloadFieldJournalPdf(exportSnapshot);
    setPdfExportedNotice(true);
    window.setTimeout(() => setPdfExportedNotice(false), 2600);
  };

  const vocabItems = HOTSPOTS.filter((h) => h.vocabTerm).map((h) => ({
    id: h.id,
    discovered: discoveredHotspotIds.includes(h.id),
    word: h.vocabTerm!.word,
    definition: h.vocabTerm!.definition,
    source: h.sourceCitation,
  }));

  const currentLocationName = CITY_ZONES[progress.currentZone].name;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="journal-title">
      <div className="modal-card journal-modal">
        <div className="modal-header">
          <div>
            <span className="category-pill">Modern Time-Traveler’s Notebook</span>
            <h2 id="journal-title" className="modal-title">
              📓 Chrono-Field Journal
            </h2>
          </div>
          <div className="journal-header-actions">
            <button
              type="button"
              className="btn-accent journal-pdf-btn"
              onClick={handleExportPdf}
            >
              {pdfExportedNotice ? '✓ PDF Downloaded!' : '📄 Export PDF'}
            </button>
            <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close field journal">
              ✕
            </button>
          </div>
        </div>

        <div className="journal-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'notes'}
            className={tab === 'notes' ? 'tab-btn tab-btn-active' : 'tab-btn'}
            onClick={() => setTab('notes')}
          >
            📝 My Notes ({studentNotes.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'citizens'}
            className={tab === 'citizens' ? 'tab-btn tab-btn-active' : 'tab-btn'}
            onClick={() => setTab('citizens')}
          >
            Citizens &amp; Chats ({talkedNpcIds.length}/{NPCS.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'discoveries'}
            className={tab === 'discoveries' ? 'tab-btn tab-btn-active' : 'tab-btn'}
            onClick={() => setTab('discoveries')}
          >
            Discoveries ({discoveredHotspotIds.length}/{HOTSPOTS.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'vocab'}
            className={tab === 'vocab' ? 'tab-btn tab-btn-active' : 'tab-btn'}
            onClick={() => setTab('vocab')}
          >
            Word Vault ({vocabItems.filter((v) => v.discovered).length}/{vocabItems.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'sources'}
            className={tab === 'sources' ? 'tab-btn tab-btn-active' : 'tab-btn'}
            onClick={() => setTab('sources')}
          >
            Sources &amp; Badges
          </button>
        </div>

        <div className="journal-content">
          {tab === 'notes' && (
            <div className="notes-panel">
              <div className="notes-meta-bar">
                <label htmlFor="journal-student-name" className="notes-name-label">
                  Student Name (shown on PDF export):
                </label>
                <input
                  id="journal-student-name"
                  type="text"
                  className="notes-name-input"
                  maxLength={24}
                  placeholder="e.g., Maya, Leo, or Time Traveler"
                  value={nameDraft}
                  onChange={(e) => {
                    setNameDraft(e.target.value);
                    onUpdateTravelerName(e.target.value);
                  }}
                />
                <span className="notes-location-pill">📍 {currentLocationName}</span>
              </div>

              <form className="note-composer" onSubmit={handleSaveNote}>
                <div className="note-composer-top">
                  <label htmlFor="note-topic-select" className="notes-field-label">
                    {editingNoteId ? 'Editing Note · Topic:' : 'New Field Note · Topic:'}
                  </label>
                  <select
                    id="note-topic-select"
                    className="note-topic-select"
                    value={noteTopic}
                    onChange={(e) => setNoteTopic(e.target.value)}
                  >
                    {NOTE_TOPICS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="prompt-chips-row">
                  <span className="prompt-chips-label">Need a starter?</span>
                  {REFLECTION_PROMPTS.map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      className="prompt-chip-btn"
                      onClick={() => handlePromptClick(starter)}
                    >
                      + “{starter}”
                    </button>
                  ))}
                </div>

                <textarea
                  className="note-textarea"
                  rows={4}
                  maxLength={1200}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Jot down what you noticed, questions you have, or clues about what made Mohenjo-daro unique..."
                  aria-label="Write your field journal note"
                />

                <div className="note-composer-footer">
                  <span className="note-char-count">{noteText.length}/1200 characters · Auto-included in PDF export</span>
                  <div className="note-composer-btns">
                    {editingNoteId && (
                      <button type="button" className="btn-secondary" onClick={handleCancelEdit}>
                        Cancel
                      </button>
                    )}
                    <button type="submit" className="btn-primary" disabled={noteText.trim().length === 0}>
                      {editingNoteId ? 'Update Note' : '+ Save Note'}
                    </button>
                  </div>
                </div>
              </form>

              {studentNotes.length === 0 ? (
                <div className="notes-empty-state">
                  No personal notes yet! Write your observations above as you explore Mohenjo-daro, then click{' '}
                  <strong>📄 Export PDF</strong> to download your complete Field Journal for class.
                </div>
              ) : (
                <div className="saved-notes-list">
                  {studentNotes.map((note) => (
                    <article key={note.id} className="saved-note-card">
                      <div className="saved-note-header">
                        <div className="saved-note-meta">
                          <span className="category-pill">{note.topic}</span>
                          {note.createdAt && <span className="saved-note-time">{note.createdAt}</span>}
                        </div>
                        <div className="saved-note-actions">
                          <button
                            type="button"
                            className="note-action-btn"
                            onClick={() => handleStartEditNote(note)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="note-action-btn note-action-delete"
                            onClick={() => onDeleteNote(note.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <p className="saved-note-body">{note.text}</p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'citizens' && (
            <div className="journal-citizens-list">
              {NPCS.map((npc) => {
                const met = talkedNpcIds.includes(npc.id);
                const savedLogs = npcChatLogs[npc.id] ?? [];
                const logs: ChatLogEntry[] =
                  savedLogs.length > 0
                    ? savedLogs
                    : npc.choices
                        .filter((c) => askedChoiceIds.includes(c.id))
                        .map((c) => ({
                          id: c.id,
                          question: c.playerPrompt,
                          reply: c.npcReply,
                          modernReaction: c.modernReaction,
                          archaeologistNote: c.archaeologistNote,
                          sourceCitation: c.sourceCitation,
                          unlocksConcept: c.unlocksConcept,
                        }));
                const isExpanded = !collapsedIds[npc.id];

                return (
                  <div key={npc.id} className={met ? 'journal-card journal-citizen-card' : 'journal-card journal-card-locked'}>
                    <div className="journal-npc-header">
                      <div className="journal-npc-row">
                        <NpcPortrait npc={npc} size="sm" />
                        <div>
                          <span className="class-pill">{npc.socialClass}</span>
                          <h3>{met ? `${npc.name} — ${npc.title}` : 'Unmet Citizen'}</h3>
                        </div>
                      </div>
                      {met && logs.length > 0 && (
                        <button
                          type="button"
                          className="journal-chat-toggle"
                          onClick={() => toggleNpcChat(npc.id)}
                          aria-expanded={isExpanded}
                        >
                          {isExpanded ? `▾ Hide Chat (${logs.length})` : `▸ Show Chat (${logs.length})`}
                        </button>
                      )}
                    </div>

                    <p>
                      {met
                        ? npc.classPerspective
                        : 'Walk through Mohenjo-daro to find and interview this citizen about their social role!'}
                    </p>

                    {met && logs.length === 0 && (
                      <div className="journal-chat-empty">
                        Met {npc.name}! Ask them a question next time you visit to record your interview here.
                      </div>
                    )}

                    {met && logs.length > 0 && isExpanded && (
                      <div className="journal-chat-log" aria-label={`Recorded conversation with ${npc.name}`}>
                        <div className="journal-chat-heading">💬 Recorded Interview Transcript</div>
                        {logs.map((entry) => (
                          <div key={entry.id} className="journal-chat-exchange">
                            <div className="journal-chat-q">
                              <strong>You:</strong> {entry.question}
                            </div>
                            <div className="journal-chat-a">
                              <strong>{npc.name}:</strong> {entry.reply}
                            </div>
                            {entry.unlocksConcept && (
                              <div className="journal-chat-concept">★ {entry.unlocksConcept}</div>
                            )}
                            {entry.archaeologistNote && (
                              <div className="journal-chat-note">
                                <strong>Source Note:</strong> {entry.archaeologistNote}
                                {entry.sourceCitation && (
                                  <span className="source-cite"> [{entry.sourceCitation}]</span>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'discoveries' && (
            <div className="journal-grid">
              {HOTSPOTS.map((hs) => {
                const found = discoveredHotspotIds.includes(hs.id);
                return (
                  <div key={hs.id} className={found ? 'journal-card' : 'journal-card journal-card-locked'}>
                    <span className="category-pill">{hs.category}</span>
                    <h3>{found ? hs.title : `Undiscovered Clue (${hs.shortLabel})`}</h3>
                    {found && hs.gallery && hs.gallery[0] && (
                      <button
                        type="button"
                        className="gallery-img-btn journal-thumb-btn"
                        onClick={() => setExpandedPhoto(hs.gallery![0])}
                        aria-label={`View full image and zoom: ${hs.gallery[0].caption}`}
                      >
                        <img
                          src={hs.gallery[0].src}
                          alt={hs.gallery[0].alt}
                          className="journal-thumb"
                        />
                        <span className="gallery-zoom-pill">🔍 View Full &amp; Zoom</span>
                      </button>
                    )}
                    <p>
                      {found
                        ? hs.summary
                        : 'Look for glowing golden stars while exploring the city to unlock this archaeological record!'}
                    </p>
                    {found && <div className="source-cite">Source: {hs.sourceCitation}</div>}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'vocab' && (
            <div className="journal-grid">
              {vocabItems.map((v) => (
                <div key={v.id} className={v.discovered ? 'journal-card' : 'journal-card journal-card-locked'}>
                  <h3>{v.word}</h3>
                  <p>
                    {v.discovered
                      ? v.definition
                      : 'Inspect the matching landmark in Mohenjo-daro to unlock this archaeology term!'}
                  </p>
                  {v.discovered && <div className="source-cite">{v.source}</div>}
                </div>
              ))}
            </div>
          )}

          {tab === 'sources' && (
            <div className="sources-panel">
              <div className="badge-shelf">
                <h3>🏅 Hands-On Challenges Earned</h3>
                <div className="badge-row">
                  <div className={completedMiniGames.includes('weights') ? 'earned-badge' : 'locked-badge'}>
                    ⚖️ Master Weighmaster (Chert Stone Weights)
                  </div>
                  <div className={completedMiniGames.includes('drainage') ? 'earned-badge' : 'locked-badge'}>
                    💧 Civic Water Engineer (Drainage Blueprint)
                  </div>
                  <div className={completedMiniGames.includes('farming') ? 'earned-badge' : 'locked-badge'}>
                    🌾 Master Indus Agronomist (Farming Strategy)
                  </div>
                </div>
              </div>

              <div className="bibliography-box">
                <h3>📚 Primary Archaeological Research Used in This Game</h3>
                <ul>
                  <li>
                    <strong>Green, Adam S. (2017).</strong> “Mohenjo-Daro’s Small Public Structures: Heterarchy,
                    Collective Action and a Re-visitation of Old Interpretations with GIS and 3D Modelling.”{' '}
                    <em>Cambridge Archaeological Journal</em> 28(2), 205–223.
                  </li>
                  <li>
                    <strong>Jansen, Michael R. N. (1993).</strong> “Mohenjo-daro: Type Site of the Earliest Urbanization
                    Process in South Asia.” <em>Studies in the History of Art</em>, Vol. 31, National Gallery of Art,
                    pp. 35–51.
                  </li>
                  <li>
                    <strong>Bates, Jennifer &amp; Jungwoo Choi (2023).</strong> “Different strategies in Indus
                    agriculture: the goals and outcomes of farming choices.” <em>Antiquity</em> 97(396), 1488–1500.
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      {expandedPhoto && (
        <PhotoLightbox photo={expandedPhoto} onClose={() => setExpandedPhoto(null)} />
      )}
    </div>
  );
};
