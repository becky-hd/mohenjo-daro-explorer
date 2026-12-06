import React from 'react';
import { Hotspot } from '../types';

interface HotspotModalProps {
  hotspot: Hotspot;
  isFirstDiscovery: boolean;
  onClose: () => void;
}

export const HotspotModal: React.FC<HotspotModalProps> = ({
  hotspot,
  isFirstDiscovery,
  onClose,
}) => {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="hotspot-modal-title">
      <div className="modal-card hotspot-modal">
        <div className="modal-header hotspot-header">
          <div>
            <div className="hotspot-badges">
              <span className="category-pill">{hotspot.category}</span>
              {isFirstDiscovery && <span className="new-discovery-pill">★ NEW FIELD DISCOVERY!</span>}
            </div>
            <h2 id="hotspot-modal-title" className="modal-title">
              {hotspot.title}
            </h2>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close discovery">
            ✕
          </button>
        </div>

        <div className="hotspot-body">
          <p className="hotspot-summary">{hotspot.summary}</p>

          <div className="modern-box">
            <div className="box-label">🎒 Modern Traveler’s Takeaway</div>
            <p>{hotspot.modernComparison}</p>
          </div>

          {hotspot.vocabTerm && (
            <div className="vocab-box">
              <div className="box-label">📖 Archaeology Word Vault</div>
              <p>
                <strong>{hotspot.vocabTerm.word}:</strong> {hotspot.vocabTerm.definition}
              </p>
            </div>
          )}

          <div className="citation-footer">
            <strong>Primary Scholarship Source:</strong> {hotspot.sourceCitation}
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-primary" onClick={onClose}>
            Saved to Field Journal — Keep Exploring
          </button>
        </div>
      </div>
    </div>
  );
};
