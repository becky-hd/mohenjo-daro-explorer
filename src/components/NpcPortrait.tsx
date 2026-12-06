import React from 'react';
import { NpcCharacter } from '../types';

interface NpcPortraitProps {
  npc: NpcCharacter;
  size?: 'sm' | 'lg';
}

export const NpcPortrait: React.FC<NpcPortraitProps> = ({ npc, size = 'lg' }) => {
  const { skin, tunic, shawl, accent, hair, accessory } = npc.avatarStyle;
  const cls = size === 'sm' ? 'npc-portrait npc-portrait-sm' : 'npc-portrait npc-portrait-lg';

  return (
    <svg viewBox="0 0 120 120" className={cls} role="img" aria-label={`Portrait of ${npc.name}`}>
      <defs>
        <radialGradient id={`bg-${npc.id}`} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FAF0DC" />
          <stop offset="100%" stopColor="#DEC094" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="56" fill={`url(#bg-${npc.id})`} stroke="#7D422D" strokeWidth="4" />

      {/* Shoulders & Tunic */}
      <path d="M 22 114 C 24 84, 38 78, 60 78 C 82 78, 96 84, 98 114 Z" fill={tunic} stroke="#2B1B12" strokeWidth="2.5" />
      {/* Draped Indus Shawl (inspired by the Priest-King trefoil robe style) */}
      <path d="M 28 84 L 88 106 L 82 115 L 24 96 Z" fill={shawl} stroke="#2B1B12" strokeWidth="1.5" />
      <circle cx="44" cy="95" r="2.5" fill={accent} />
      <circle cx="60" cy="101" r="2.5" fill={accent} />
      <circle cx="74" cy="106" r="2.5" fill={accent} />

      {/* Neck */}
      <rect x="52" y="66" width="16" height="16" rx="6" fill={skin} />

      {/* Carnelian / Gold Necklace for necklace or bangles */}
      {(accessory === 'necklace' || accessory === 'bangles') && (
        <path d="M 46 80 Q 60 92 74 80" fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" />
      )}

      {/* Apron straps for kiln artificer */}
      {accessory === 'apron' && (
        <>
          <rect x="44" y="82" width="32" height="32" rx="4" fill="#5D3220" stroke="#2B1B12" strokeWidth="1.5" />
          <line x1="48" y1="78" x2="48" y2="85" stroke="#5D3220" strokeWidth="4" />
          <line x1="72" y1="78" x2="72" y2="85" stroke="#5D3220" strokeWidth="4" />
        </>
      )}

      {/* Head */}
      <ellipse cx="60" cy="49" rx="22" ry="24" fill={skin} stroke="#2B1B12" strokeWidth="2.2" />

      {/* Hair */}
      <path d="M 38 45 C 38 22, 82 22, 82 45 C 76 34, 44 34, 38 45 Z" fill={hair} />

      {/* Accessories */}
      {accessory === 'turban' && (
        <g>
          <path d="M 34 38 C 36 17, 84 17, 86 38 Z" fill={shawl} stroke="#2B1B12" strokeWidth="2" />
          <path d="M 38 35 Q 60 27 82 35" fill="none" stroke={accent} strokeWidth="3.5" />
        </g>
      )}
      {(accessory === 'headband' || accessory === 'crown-band') && (
        <g>
          <rect x="38" y="34" width="44" height="6" rx="3" fill={accent} stroke="#2B1B12" strokeWidth="1.5" />
          <circle cx="60" cy="37" r="4.5" fill="#FAF5EB" stroke="#2B1B12" strokeWidth="1.5" />
        </g>
      )}
      {accessory === 'scarf' && (
        <path d="M 39 36 Q 60 22 81 36 L 78 42 Q 60 32 42 42 Z" fill={shawl} stroke="#2B1B12" strokeWidth="1.5" />
      )}

      {/* Facial Features */}
      <circle cx="51" cy="50" r="2.7" fill="#1D1410" />
      <circle cx="69" cy="50" r="2.7" fill="#1D1410" />
      <path d="M 46 44 Q 51 42 55 44" fill="none" stroke="#1D1410" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 65 44 Q 69 42 74 44" fill="none" stroke="#1D1410" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 53 61 Q 60 66 67 61" fill="none" stroke="#4D2418" strokeWidth="2.2" strokeLinecap="round" />

      {/* Elder beard for Dara */}
      {npc.id === 'dara-elder' && (
        <path d="M 42 58 Q 60 76 78 58 Q 74 72 60 75 Q 46 72 42 58 Z" fill={hair} opacity="0.9" />
      )}
    </svg>
  );
};
