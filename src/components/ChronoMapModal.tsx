import React from 'react';
import { CITY_ZONES, HOTSPOTS } from '../data/worldData';
import { NPCS } from '../data/npcs';
import { ZoneId } from '../types';

interface ChronoMapModalProps {
  currentZone: ZoneId;
  visitedZones: ZoneId[];
  talkedNpcIds: string[];
  discoveredHotspotIds: string[];
  onFastTravel: (zoneId: ZoneId) => void;
  onClose: () => void;
}

const ZONE_ORDER: ZoneId[] = [
  'great-bath',
  'pillared-hall',
  'hr-neighborhood',
  'crossroads',
  'block1-workshop',
  'river-docks',
  'indus-farmlands',
];

export const ChronoMapModal: React.FC<ChronoMapModalProps> = ({
  currentZone,
  visitedZones,
  talkedNpcIds,
  discoveredHotspotIds,
  onFastTravel,
  onClose,
}) => {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="map-modal-title">
      <div className="modal-card map-modal">
        <div className="modal-header">
          <div>
            <span className="category-pill">GIS Satellite-Inspired City Plan · c. 2200 BCE</span>
            <h2 id="map-modal-title" className="modal-title">
              🗺️ Chrono-Map of Mohenjo-daro
            </h2>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close map">
            ✕
          </button>
        </div>

        <div className="map-body">
          <div className="map-svg-wrap">
            <svg viewBox="0 0 640 330" className="city-overview-svg" role="img" aria-label="Overview map of Mohenjo-daro districts">
              {/* Alluvial Plain background */}
              <rect x="0" y="0" width="640" height="330" rx="14" fill="#EFE0C2" />

              {/* Indus River on the east */}
              <path
                d="M 540 0 C 520 90, 565 180, 525 330 L 640 330 L 640 0 Z"
                fill="#2E93A4"
              />
              <text x="588" y="160" fill="#E8FAFD" fontSize="13" fontWeight="700" textAnchor="middle" transform="rotate(-90 588 160)">
                INDUS RIVER (EAST)
              </text>

              {/* Elevated Western Citadel Mound */}
              <rect x="28" y="34" width="150" height="258" rx="22" fill="#D5A674" stroke="#7A4528" strokeWidth="3" />
              <text x="103" y="56" fill="#3D2212" fontSize="11" fontWeight="700" textAnchor="middle">
                WESTERN CITADEL (+12m)
              </text>

              {/* Lower City Eastern Mounds */}
              <rect x="208" y="34" width="250" height="258" rx="18" fill="#DFBB8B" stroke="#8C5633" strokeWidth="2.5" />
              <text x="333" y="56" fill="#3D2212" fontSize="11" fontWeight="700" textAnchor="middle">
                LOWER CITY GRID (+9–10m)
              </text>

              {/* Connecting Roads */}
              <g stroke="#7A4E2D" strokeWidth="3" strokeDasharray="6 5" opacity="0.7">
                <line x1="103" y1="125" x2="103" y2="220" />
                <line x1="103" y1="125" x2="268" y2="188" />
                <line x1="103" y1="220" x2="380" y2="122" />
                <line x1="268" y1="188" x2="380" y2="122" />
                <line x1="268" y1="188" x2="380" y2="238" />
                <line x1="380" y1="122" x2="380" y2="238" />
                <line x1="380" y1="122" x2="504" y2="122" />
                <line x1="504" y1="122" x2="504" y2="238" />
              </g>

              {/* Compass Rose */}
              <g transform="translate(56, 304)">
                <text x="0" y="0" fill="#4A2E1B" fontSize="11" fontWeight="700">
                  ▲ N · Based on Jansen (1993), Green (2017) &amp; Bates &amp; Choi (2023)
                </text>
              </g>

              {/* Interactive Zone Nodes */}
              {ZONE_ORDER.map((zId) => {
                const z = CITY_ZONES[zId];
                const coords: Record<ZoneId, { cx: number; cy: number }> = {
                  'great-bath': { cx: 103, cy: 125 },
                  'pillared-hall': { cx: 103, cy: 222 },
                  'hr-neighborhood': { cx: 268, cy: 188 },
                  crossroads: { cx: 380, cy: 122 },
                  'block1-workshop': { cx: 380, cy: 238 },
                  'river-docks': { cx: 504, cy: 122 },
                  'indus-farmlands': { cx: 504, cy: 238 },
                };
                const { cx, cy } = coords[zId];
                const isHere = currentZone === zId;
                const isVisited = visitedZones.includes(zId);

                return (
                  <g
                    key={zId}
                    className="map-node-group"
                    onClick={() => onFastTravel(zId)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Fast travel to ${z.name}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onFastTravel(zId);
                      }
                    }}
                  >
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isHere ? 21 : 17}
                      fill={isHere ? '#2563EB' : isVisited ? '#2E8555' : '#C86D2A'}
                      stroke="#FFFDF8"
                      strokeWidth="3"
                    />
                    <text x={cx} y={cy + 4} fill="#FFFFFF" fontSize="11" fontWeight="700" textAnchor="middle">
                      {isHere ? 'YOU' : isVisited ? '✓' : '★'}
                    </text>
                    <rect x={cx - 60} y={cy + 22} width="120" height="20" rx="6" fill="rgba(31, 42, 56, 0.9)" />
                    <text x={cx} y={cy + 35} fill="#FAF5EB" fontSize="9.5" fontWeight="700" textAnchor="middle">
                      {z.areaCode}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="map-district-grid">
            {ZONE_ORDER.map((zId) => {
              const z = CITY_ZONES[zId];
              const zoneNpcs = NPCS.filter((n) => n.zoneId === zId);
              const zoneHotspots = HOTSPOTS.filter((h) => h.zoneId === zId);
              const metCount = zoneNpcs.filter((n) => talkedNpcIds.includes(n.id)).length;
              const clueCount = zoneHotspots.filter((h) => discoveredHotspotIds.includes(h.id)).length;
              const isHere = currentZone === zId;

              return (
                <button
                  key={zId}
                  type="button"
                  className={isHere ? 'district-card district-card-active' : 'district-card'}
                  onClick={() => onFastTravel(zId)}
                >
                  <img
                    src={z.scenePhoto.src}
                    alt={z.scenePhoto.alt}
                    className="district-card-thumb"
                    loading="lazy"
                  />
                  <div className="district-card-top">
                    <strong>{z.name}</strong>
                    <span className="district-elev">{z.areaCode}</span>
                  </div>
                  <div className="district-card-stats">
                    <span>Citizens: {metCount}/{zoneNpcs.length}</span>
                    <span>Clues: {clueCount}/{zoneHotspots.length}</span>
                    <span className="district-go">{isHere ? 'You Are Here' : 'Travel →'}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
