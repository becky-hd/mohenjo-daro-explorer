import React from 'react';
import { CITY_ZONES } from '../data/worldData';
import { ZoneId } from '../types';

interface CityMiniMapProps {
  currentZone: ZoneId;
  visitedZones: ZoneId[];
  onFastTravel: (zoneId: ZoneId) => void;
  onExpandMap: () => void;
}

const MINI_NODES: Array<{ id: ZoneId; cx: number; cy: number; short: string }> = [
  { id: 'great-bath', cx: 36, cy: 40, short: 'Bath' },
  { id: 'pillared-hall', cx: 36, cy: 82, short: 'Hall' },
  { id: 'hr-neighborhood', cx: 94, cy: 64, short: 'HR' },
  { id: 'crossroads', cx: 136, cy: 40, short: '6A/8A' },
  { id: 'block1-workshop', cx: 136, cy: 86, short: 'Kilns' },
  { id: 'river-docks', cx: 180, cy: 44, short: 'Docks' },
  { id: 'indus-farmlands', cx: 180, cy: 86, short: 'Farms' },
];

export const CityMiniMap: React.FC<CityMiniMapProps> = ({
  currentZone,
  visitedZones,
  onFastTravel,
  onExpandMap,
}) => {
  const activeZone = CITY_ZONES[currentZone];

  return (
    <aside className="city-minimap" aria-label="City mini-map showing your location in Mohenjo-daro">
      <div className="minimap-header">
        <span className="minimap-title">Mohenjo-daro Map</span>
        <button
          type="button"
          className="minimap-expand-btn"
          onClick={onExpandMap}
          title="Open full Chrono-Map"
          aria-label="Open full Chrono-Map"
        >
          ⤢
        </button>
      </div>

      <svg
        viewBox="0 0 224 114"
        className="minimap-svg"
        role="img"
        aria-label={`Currently in ${activeZone.name}`}
      >
        {/* Alluvial plain */}
        <rect x="0" y="0" width="224" height="114" rx="8" fill="#EFE0C2" />

        {/* Indus River (East) */}
        <path
          d="M 192 0 C 185 34, 200 70, 187 114 L 224 114 L 224 0 Z"
          fill="#2E93A4"
        />

        {/* Western Citadel Mound */}
        <rect x="10" y="14" width="52" height="90" rx="10" fill="#D5A674" stroke="#7A4528" strokeWidth="1.6" />
        <text x="36" y="24" fill="#3D2212" fontSize="6.5" fontWeight="800" textAnchor="middle">
          CITADEL
        </text>

        {/* Lower City Mound */}
        <rect x="70" y="14" width="90" height="90" rx="8" fill="#DFBB8B" stroke="#8C5633" strokeWidth="1.4" />
        <text x="115" y="24" fill="#3D2212" fontSize="6.5" fontWeight="800" textAnchor="middle">
          LOWER CITY
        </text>

        {/* River label */}
        <text x="208" y="60" fill="#E8FAFD" fontSize="6.5" fontWeight="800" textAnchor="middle" transform="rotate(-90 208 60)">
          INDUS
        </text>

        {/* Connecting paths */}
        <g stroke="#7A4E2D" strokeWidth="1.5" strokeDasharray="3 2.5" opacity="0.75">
          <line x1="36" y1="40" x2="36" y2="82" />
          <line x1="36" y1="40" x2="94" y2="64" />
          <line x1="36" y1="82" x2="136" y2="40" />
          <line x1="94" y1="64" x2="136" y2="40" />
          <line x1="94" y1="64" x2="136" y2="86" />
          <line x1="136" y1="40" x2="136" y2="86" />
          <line x1="136" y1="40" x2="180" y2="44" />
          <line x1="180" y1="44" x2="180" y2="86" />
        </g>

        {/* District nodes */}
        {MINI_NODES.map((node) => {
          const isHere = node.id === currentZone;
          const isVisited = visitedZones.includes(node.id);
          const zone = CITY_ZONES[node.id];

          return (
            <g
              key={node.id}
              className="minimap-node"
              onClick={() => onFastTravel(node.id)}
              role="button"
              tabIndex={0}
              aria-label={`Travel to ${zone.name}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onFastTravel(node.id);
                }
              }}
            >
              <title>{zone.name}</title>
              {isHere && (
                <circle
                  cx={node.cx}
                  cy={node.cy}
                  r="11.5"
                  className="minimap-pulse-ring"
                  fill="rgba(37, 99, 235, 0.28)"
                  stroke="#2563EB"
                  strokeWidth="1.4"
                />
              )}
              <circle
                cx={node.cx}
                cy={node.cy}
                r={isHere ? 6.5 : 5}
                fill={isHere ? '#2563EB' : isVisited ? '#2E8555' : '#C86D2A'}
                stroke="#FFFDF8"
                strokeWidth="1.5"
              />
              <text
                x={node.cx}
                y={node.cy + 14.5}
                fill={isHere ? '#14337A' : '#3B2316'}
                fontSize="6.8"
                fontWeight="800"
                textAnchor="middle"
              >
                {node.short}
              </text>
            </g>
          );
        })}

        {/* Compass */}
        <text x="8" y="110" fill="#5A3923" fontSize="6.2" fontWeight="800">
          ▲ N
        </text>
      </svg>

      <div className="minimap-location-caption">
        <span className="minimap-you-dot" aria-hidden="true" />
        <span className="minimap-location-text">{activeZone.areaCode}</span>
      </div>
    </aside>
  );
};
