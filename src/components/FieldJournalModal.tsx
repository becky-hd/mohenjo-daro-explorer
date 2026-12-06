import React, { useState } from 'react';
import { HOTSPOTS } from '../data/worldData';
import { NPCS } from '../data/npcs';
import { ChatLogEntry } from '../types';
import { NpcPortrait } from './NpcPortrait';

interface FieldJournalModalProps {
  talkedNpcIds: string[];
  askedChoiceIds: string[];
  npcChatLogs: Record<string, ChatLogEntry[]>;
  discoveredHotspotIds: string[];
  completedMiniGames: ('weights' | 'drainage' | 'farming')[];
  onClose: () => void;
}

type JournalTab = 'citizens' | 'discoveries' | 'vocab' | 'sources';

export const FieldJournalModal: React.FC<FieldJournalModalProps> = ({
  talkedNpcIds,
  askedChoiceIds,
  npcChatLogs,
  discoveredHotspotIds,
  completedMiniGames,
  onClose,
}) => {
  const [tab, setTab] = useState<JournalTab>('citizens');
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});

  const toggleNpcChat = (npcId: string) => {
    setCollapsedIds((prev) => ({ ...prev, [npcId]: !prev[npcId] }));
  };

  const vocabItems = HOTSPOTS.filter((h) => h.vocabTerm).map((h) => ({
    id: h.id,
    discovered: discoveredHotspotIds.includes(h.id),
    word: h.vocabTerm!.word,
    definition: h.vocabTerm!.definition,
    source: h.sourceCitation,
  }));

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
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close field journal">
            ✕
          </button>
        </div>

        <div className="journal-tabs" role="tablist">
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
                      <img
                        src={hs.gallery[0].src}
                        alt={hs.gallery[0].alt}
                        className="journal-thumb"
                      />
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
    </div>
  );
};
