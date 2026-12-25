import type { ReactNode } from 'react';
import type { ColorObjectKind } from '../../data/arenaData';
import { IllustratedIconTile, matchIllustratedIcon } from './IllustratedIconTile';
import { PhonicsObjectArt } from './PhonicsObjectArt';

interface GameElementArtProps {
  label: string;
  /** Used only when `label` itself has no specific match (e.g., Action step titles falling back to game title). */
  fallbackLabel?: string;
  color?: string;
  objectKind?: ColorObjectKind;
  size?: number;
}

const INK = '#4B3A2C';

/**
 * Shared Montessori picture-book tile frame matching IllustratedIconTile
 * so every single concept (emotions, senses, body parts, household items)
 * shares the exact same cream-bordered pastel aesthetic.
 */
function StorybookTile({
  bg,
  size,
  children,
}: {
  bg: string;
  size: number;
  children: ReactNode;
}) {
  const isTiny = size < 28;
  return (
    <span
      className={`inline-block bg-[#FFFDF9] border border-[#D9CBB4] shadow-[0_1px_2px_rgba(38,70,83,0.08)] shrink-0 select-none ${
        isTiny ? 'rounded-[22%] p-[1px]' : 'rounded-[24%] p-[2px]'
      }`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <span
        className="w-full h-full rounded-[18%] flex items-center justify-center overflow-hidden"
        style={{ backgroundColor: bg }}
      >
        <svg viewBox="0 0 48 48" className="w-[88%] h-[88%]" fill="none" aria-hidden="true">
          {children}
        </svg>
      </span>
    </span>
  );
}

/** Hand-drawn Montessori storybook SVGs for concepts outside the 112 watercolor sprite atlas. */
function ConceptStorybookArt({ kind, size }: { kind: string; size: number }) {
  switch (kind) {
    case 'mudshirt':
      return (
        <StorybookTile bg="#F5E5C3" size={size}>
          <path
            d="M14 11l4-3h12l4 3 7 6-5 5-4-2.5V39H16V19.5L12 22l-5-5 7-6Z"
            fill="#F3E5CE"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="21" cy="25" r="3.4" fill="#8C5936" />
          <circle cx="29" cy="31" r="2.7" fill="#784A2B" />
          <circle cx="25" cy="19" r="2" fill="#8C5936" />
          <circle cx="19" cy="33" r="1.7" fill="#9E6A45" />
        </StorybookTile>
      );
    case 'triangle':
      return (
        <StorybookTile bg="#D8E8DD" size={size}>
          <path
            d="M24 9L40 37H8L24 9Z"
            fill="#E79362"
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M24 16L33 33H15L24 16Z" fill="#F2B888" fillOpacity="0.65" />
        </StorybookTile>
      );
    case 'bathtub':
      return (
        <StorybookTile bg="#D5E6EE" size={size}>
          <circle cx="16" cy="15" r="4.5" fill="#FFFDF9" stroke={INK} strokeWidth="1.5" />
          <circle cx="24" cy="13" r="5.5" fill="#FFFDF9" stroke={INK} strokeWidth="1.5" />
          <circle cx="32" cy="16" r="4" fill="#FFFDF9" stroke={INK} strokeWidth="1.5" />
          <path
            d="M8 22h32v5a11 11 0 0 1-11 11H19A11 11 0 0 1 8 27v-5Z"
            fill="#FFFDF9"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M6 22h36" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M14 38l-2 3M34 38l2 3" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        </StorybookTile>
      );
    case 'sofa':
      return (
        <StorybookTile bg="#F6E2B3" size={size}>
          <rect x="11" y="14" width="26" height="14" rx="5" fill="#6AA898" stroke={INK} strokeWidth="2" />
          <rect x="7" y="22" width="7" height="13" rx="3.5" fill="#518F80" stroke={INK} strokeWidth="2" />
          <rect x="34" y="22" width="7" height="13" rx="3.5" fill="#518F80" stroke={INK} strokeWidth="2" />
          <rect x="12" y="25" width="24" height="10" rx="3" fill="#7ABAA9" stroke={INK} strokeWidth="2" />
          <path d="M13 35v4M35 35v4" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        </StorybookTile>
      );
    case 'door':
      return (
        <StorybookTile bg="#D8E8DD" size={size}>
          <path
            d="M14 39V16a10 10 0 0 1 20 0v23H14Z"
            fill="#C98D5A"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M18 35V18a6 6 0 0 1 12 0v17H18Z"
            fill="#DFAA78"
            stroke={INK}
            strokeWidth="1.4"
          />
          <circle cx="29" cy="27" r="2.2" fill="#F2C85B" stroke={INK} strokeWidth="1.3" />
        </StorybookTile>
      );
    case 'glasses':
      return (
        <StorybookTile bg="#F4C7B3" size={size}>
          <circle cx="15" cy="25" r="7.5" fill="#DCEFF9" stroke={INK} strokeWidth="2.2" />
          <circle cx="33" cy="25" r="7.5" fill="#DCEFF9" stroke={INK} strokeWidth="2.2" />
          <path d="M22.5 24.5c1-1.5 2-1.5 3 0" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M7.5 24l3-7M40.5 24l-3-7" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        </StorybookTile>
      );
    case 'fan':
      return (
        <StorybookTile bg="#D5E6EE" size={size}>
          <circle cx="24" cy="20" r="12" fill="#FFFDF9" stroke={INK} strokeWidth="2" />
          <ellipse cx="24" cy="13.5" rx="3" ry="5" fill="#5FA9A0" stroke={INK} strokeWidth="1.4" />
          <ellipse cx="18.5" cy="23.5" rx="3" ry="5" fill="#5FA9A0" stroke={INK} strokeWidth="1.4" transform="rotate(-120 18.5 23.5)" />
          <ellipse cx="29.5" cy="23.5" rx="3" ry="5" fill="#5FA9A0" stroke={INK} strokeWidth="1.4" transform="rotate(120 29.5 23.5)" />
          <circle cx="24" cy="20" r="3" fill="#E9C46A" stroke={INK} strokeWidth="1.5" />
          <path d="M24 32v7M16 39h16" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        </StorybookTile>
      );
    case 'tv':
      return (
        <StorybookTile bg="#F6E2B3" size={size}>
          <path d="M18 10l6 6 6-6" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="8" y="16" width="32" height="22" rx="5" fill="#C98D5A" stroke={INK} strokeWidth="2" />
          <rect x="12" y="20" width="19" height="14" rx="3" fill="#B7DFEB" stroke={INK} strokeWidth="1.6" />
          <circle cx="35.5" cy="23" r="2" fill="#E76F51" stroke={INK} strokeWidth="1.2" />
          <circle cx="35.5" cy="29" r="2" fill="#E9C46A" stroke={INK} strokeWidth="1.2" />
        </StorybookTile>
      );
    case 'scissors':
      return (
        <StorybookTile bg="#F4C7B3" size={size}>
          <path d="M19 25L36 12M19 23L36 36" stroke="#CBD5D9" strokeWidth="4" strokeLinecap="round" />
          <path d="M19 25L36 12M19 23L36 36" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="13" cy="17" r="5" fill="#E76F51" stroke={INK} strokeWidth="2" />
          <circle cx="13" cy="31" r="5" fill="#E76F51" stroke={INK} strokeWidth="2" />
          <circle cx="24" cy="24" r="2" fill="#E9C46A" stroke={INK} strokeWidth="1.3" />
        </StorybookTile>
      );
    case 'stethoscope':
      return (
        <StorybookTile bg="#D8E8DD" size={size}>
          <path
            d="M14 10v9a8 8 0 0 0 16 0v-9"
            stroke={INK}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M22 27v5a6 6 0 0 0 12 0v-4"
            stroke="#2A9D8F"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="34" cy="25" r="4" fill="#F2C85B" stroke={INK} strokeWidth="1.8" />
          <circle cx="14" cy="10" r="2" fill={INK} />
          <circle cx="30" cy="10" r="2" fill={INK} />
        </StorybookTile>
      );
    case 'plug':
      return (
        <StorybookTile bg="#F4C7B3" size={size}>
          <path d="M19 9v8M29 9v8" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          <path
            d="M14 17h20v6a10 10 0 0 1-20 0v-6Z"
            fill="#E76F51"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M24 33v7" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        </StorybookTile>
      );
    case 'blocks':
      return (
        <StorybookTile bg="#F6E2B3" size={size}>
          <rect x="9" y="24" width="14" height="14" rx="3" fill="#E76F51" stroke={INK} strokeWidth="2" />
          <rect x="25" y="24" width="14" height="14" rx="3" fill="#2A9D8F" stroke={INK} strokeWidth="2" />
          <rect x="17" y="10" width="14" height="14" rx="3" fill="#F2C85B" stroke={INK} strokeWidth="2" />
          <circle cx="24" cy="17" r="2.2" fill="#FFFDF9" />
          <circle cx="16" cy="31" r="2.2" fill="#FFFDF9" />
          <circle cx="32" cy="31" r="2.2" fill="#FFFDF9" />
        </StorybookTile>
      );
    case 'mail':
      return (
        <StorybookTile bg="#D5E6EE" size={size}>
          <rect x="8" y="13" width="32" height="22" rx="4" fill="#FFF8EA" stroke={INK} strokeWidth="2" />
          <path d="M9 15l15 11 15-11" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="24" cy="25" r="3" fill="#E76F51" stroke={INK} strokeWidth="1.4" />
        </StorybookTile>
      );
    case 'bell':
      return (
        <StorybookTile bg="#F6E2B3" size={size}>
          <path
            d="M24 10c-7 0-11 5-11 12v6l-3 3h28l-3-3v-6c0-7-4-12-11-12Z"
            fill="#F2C85B"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="35" r="3" fill="#C98D5A" stroke={INK} strokeWidth="1.8" />
          <path d="M24 7v3" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        </StorybookTile>
      );
    case 'button':
      return (
        <StorybookTile bg="#D8E8DD" size={size}>
          <circle cx="24" cy="24" r="14" fill="#E79362" stroke={INK} strokeWidth="2.2" />
          <circle cx="24" cy="24" r="10" fill="#F2B888" stroke={INK} strokeWidth="1.4" />
          <circle cx="20.5" cy="20.5" r="1.8" fill={INK} />
          <circle cx="27.5" cy="20.5" r="1.8" fill={INK} />
          <circle cx="20.5" cy="27.5" r="1.8" fill={INK} />
          <circle cx="27.5" cy="27.5" r="1.8" fill={INK} />
        </StorybookTile>
      );
    case 'shoppingBag':
      return (
        <StorybookTile bg="#F6E2B3" size={size}>
          <path d="M16 19c0-5 3.5-8 8-8s8 3 8 8" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <path
            d="M10 19h28l-3 18a3 3 0 0 1-3 2.5H16a3 3 0 0 1-3-2.5L10 19Z"
            fill="#D99B58"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M12 26h24M14 33h20" stroke={INK} strokeWidth="1.5" strokeOpacity="0.6" />
        </StorybookTile>
      );
    case 'palette':
      return (
        <StorybookTile bg="#D5E6EE" size={size}>
          <path
            d="M24 9c-9 0-15 6.5-15 15s6 14 14 14c3 0 5-1.5 5-3.8 0-1.5-.8-2.6-.8-3.7 0-1.6 1.2-2.5 3-2.5h3c4 0 6.8-2.8 6.8-6.8C40 14 33 9 24 9Z"
            fill="#E7C28F"
            stroke={INK}
            strokeWidth="2"
          />
          <circle cx="17" cy="20" r="2.8" fill="#E76F51" />
          <circle cx="24" cy="16" r="2.8" fill="#F2C85B" />
          <circle cx="31" cy="20" r="2.8" fill="#2A9D8F" />
          <circle cx="18" cy="28" r="2.8" fill="#5BA4CF" />
        </StorybookTile>
      );
    case 'numbers':
      return (
        <StorybookTile bg="#D8E8DD" size={size}>
          <rect x="7" y="13" width="11" height="22" rx="3" fill="#F2C85B" stroke={INK} strokeWidth="1.8" />
          <rect x="19" y="10" width="11" height="22" rx="3" fill="#E79362" stroke={INK} strokeWidth="1.8" />
          <rect x="31" y="15" width="10" height="22" rx="3" fill="#5FA9A0" stroke={INK} strokeWidth="1.8" />
          <text x="12.5" y="28" textAnchor="middle" fill={INK} fontSize="11" fontWeight="800">1</text>
          <text x="24.5" y="25" textAnchor="middle" fill={INK} fontSize="11" fontWeight="800">2</text>
          <text x="36" y="30" textAnchor="middle" fill={INK} fontSize="11" fontWeight="800">3</text>
        </StorybookTile>
      );
    case 'ruler':
      return (
        <StorybookTile bg="#F6E2B3" size={size}>
          <g transform="rotate(-32 24 24)">
            <rect x="6" y="17" width="36" height="14" rx="3" fill="#E6B668" stroke={INK} strokeWidth="2" />
            <path d="M12 17v5M18 17v3.5M24 17v5M30 17v3.5M36 17v5" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          </g>
        </StorybookTile>
      );
    case 'search':
      return (
        <StorybookTile bg="#D5E6EE" size={size}>
          <path d="M29 29l10 10" stroke="#A66D42" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M29 29l10 10" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <circle cx="21" cy="21" r="11" fill="#E6F4F8" stroke={INK} strokeWidth="2.4" />
          <path d="M15 18a6.5 6.5 0 0 1 6-5" stroke="#FFFDF9" strokeWidth="2.2" strokeLinecap="round" />
        </StorybookTile>
      );
    case 'happy':
      return (
        <StorybookTile bg="#F6E2B3" size={size}>
          <circle cx="24" cy="24" r="14" fill="#FCE08B" stroke={INK} strokeWidth="2.2" />
          <circle cx="15.5" cy="26" r="2.6" fill="#F29E8E" fillOpacity="0.65" />
          <circle cx="32.5" cy="26" r="2.6" fill="#F29E8E" fillOpacity="0.65" />
          <circle cx="19" cy="21" r="1.9" fill={INK} />
          <circle cx="29" cy="21" r="1.9" fill={INK} />
          <path d="M17.5 27.5c2 3.8 11 3.8 13 0" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        </StorybookTile>
      );
    case 'sad':
      return (
        <StorybookTile bg="#D5E6EE" size={size}>
          <circle cx="24" cy="24" r="14" fill="#CBE3F0" stroke={INK} strokeWidth="2.2" />
          <circle cx="19" cy="21.5" r="1.9" fill={INK} />
          <circle cx="29" cy="21.5" r="1.9" fill={INK} />
          <path d="M18.5 31c2-3 9-3 11 0" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M32 25c1.5 2 1.5 4 0 4.5s-1.5-2.5 0-4.5Z" fill="#5BA4CF" stroke={INK} strokeWidth="1" />
        </StorybookTile>
      );
    case 'angry':
      return (
        <StorybookTile bg="#F4C7B3" size={size}>
          <circle cx="24" cy="24" r="14" fill="#F09C7F" stroke={INK} strokeWidth="2.2" />
          <path d="M15.5 17.5l5.5 2.5M32.5 17.5L27 20" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="19" cy="22.5" r="1.8" fill={INK} />
          <circle cx="29" cy="22.5" r="1.8" fill={INK} />
          <path d="M18.5 31c2-2.6 9-2.6 11 0" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        </StorybookTile>
      );
    case 'surprised':
      return (
        <StorybookTile bg="#F6E2B3" size={size}>
          <circle cx="24" cy="24" r="14" fill="#FCE08B" stroke={INK} strokeWidth="2.2" />
          <circle cx="19" cy="20" r="2.2" fill={INK} />
          <circle cx="29" cy="20" r="2.2" fill={INK} />
          <ellipse cx="24" cy="29.5" rx="3.4" ry="4.2" fill="#E76F51" stroke={INK} strokeWidth="1.8" />
        </StorybookTile>
      );
    case 'sleepy':
      return (
        <StorybookTile bg="#D5E6EE" size={size}>
          <rect x="8" y="23" width="32" height="12" rx="4" fill="#6AA898" stroke={INK} strokeWidth="2" />
          <rect x="10" y="19" width="11" height="7" rx="3.5" fill="#FFFDF9" stroke={INK} strokeWidth="1.8" />
          <path d="M8 16v22M40 24v14" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M29 12h6l-6 6h6" stroke={INK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </StorybookTile>
      );
    case 'hug':
      return (
        <StorybookTile bg="#F4C7B3" size={size}>
          <path
            d="M24 38S10 29.5 10 19.5a8 8 0 0 1 14-5.2A8 8 0 0 1 38 19.5C38 29.5 24 38 24 38Z"
            fill="#E76F51"
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M16 19c0-2.5 2-4.5 4.5-4.5" stroke="#FFFDF9" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7" />
        </StorybookTile>
      );
    case 'eye':
      return (
        <StorybookTile bg="#D8E8DD" size={size}>
          <path
            d="M7 24c4.5-8 10.5-11 17-11s12.5 3 17 11c-4.5 8-10.5 11-17 11S11.5 32 7 24Z"
            fill="#FFFDF9"
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="24" r="6.5" fill="#5FA9A0" stroke={INK} strokeWidth="1.8" />
          <circle cx="24" cy="24" r="3" fill={INK} />
          <circle cx="26" cy="21.5" r="1.4" fill="#FFFDF9" />
        </StorybookTile>
      );
    case 'ear':
      return (
        <StorybookTile bg="#F6E2B3" size={size}>
          <path
            d="M17 18a9 9 0 1 1 16 5c0 4-3 6-4 9-1 3-3 5-6 5s-5-2-5-5"
            fill="#F4C5A3"
            stroke={INK}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path d="M22 19a4 4 0 0 1 6 3.5c0 2-2 3-2.5 5" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        </StorybookTile>
      );
    case 'nose':
      return (
        <StorybookTile bg="#D5E6EE" size={size}>
          <path d="M9 21h18a4 4 0 1 0-4-4" stroke="#2A9D8F" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M12 28h23a4 4 0 1 1-4 4" stroke="#5FA9A0" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M8 25h11" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.6" />
        </StorybookTile>
      );
    case 'hand':
      return (
        <StorybookTile bg="#F6E2B3" size={size}>
          <path
            d="M16 25V14a2.2 2.2 0 1 1 4.4 0v8V11.5a2.2 2.2 0 1 1 4.4 0V22V13a2.2 2.2 0 1 1 4.4 0v9v-6a2.2 2.2 0 1 1 4.4 0v12c0 6.5-4.5 11-11 11-5.5 0-9.5-3.2-11.4-8.5l-2-4.8a2.3 2.3 0 0 1 4-2.2L16 25Z"
            fill="#F4C5A3"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </StorybookTile>
      );
    case 'foot':
      return (
        <StorybookTile bg="#D8E8DD" size={size}>
          <ellipse cx="17" cy="27" rx="5.5" ry="9" fill="#E79362" stroke={INK} strokeWidth="2" transform="rotate(-10 17 27)" />
          <circle cx="13" cy="14" r="2" fill="#E79362" stroke={INK} strokeWidth="1.5" />
          <circle cx="17.5" cy="12.5" r="2" fill="#E79362" stroke={INK} strokeWidth="1.5" />
          <circle cx="21.5" cy="14.5" r="1.8" fill="#E79362" stroke={INK} strokeWidth="1.5" />
          <ellipse cx="31" cy="29" rx="5.2" ry="8.5" fill="#F2B888" stroke={INK} strokeWidth="2" transform="rotate(10 31 29)" />
          <circle cx="27.5" cy="17" r="1.8" fill="#F2B888" stroke={INK} strokeWidth="1.5" />
          <circle cx="31.5" cy="15.5" r="2" fill="#F2B888" stroke={INK} strokeWidth="1.5" />
          <circle cx="35.5" cy="17" r="1.8" fill="#F2B888" stroke={INK} strokeWidth="1.5" />
        </StorybookTile>
      );
    case 'shieldSafe':
      return (
        <StorybookTile bg="#D8E8DD" size={size}>
          <path
            d="M24 8l13 5v11c0 8-5.5 13.5-13 16-7.5-2.5-13-8-13-16V13l13-5Z"
            fill="#5FA9A0"
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M18 24l4.2 4.2L31 19" stroke="#FFFDF9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </StorybookTile>
      );
    case 'shieldAlert':
      return (
        <StorybookTile bg="#F4C7B3" size={size}>
          <path
            d="M24 9L40 37H8L24 9Z"
            fill="#F2C85B"
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M24 19v8" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="24" cy="32" r="2" fill={INK} />
        </StorybookTile>
      );
    case 'soundSoft':
      return (
        <StorybookTile bg="#D5E6EE" size={size}>
          <path
            d="M11 35c5-12 13-21 25-24-3 12-11 20-21 22l-4 2Z"
            fill="#7EC4CF"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M11 35L31 15" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        </StorybookTile>
      );
    case 'soundLoud':
      return (
        <StorybookTile bg="#F6E2B3" size={size}>
          <path
            d="M11 20h7l10-7v22l-10-7h-7v-8Z"
            fill="#E79362"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M33 18c2.5 3 2.5 9 0 12M37 14c4 5 4 15 0 20" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        </StorybookTile>
      );
    case 'sizeSmall':
      return (
        <StorybookTile bg="#D8E8DD" size={size}>
          <rect x="18" y="23" width="12" height="12" rx="3" fill="#E79362" stroke={INK} strokeWidth="2" />
          <path d="M12 13l5 5M36 13l-5 5" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        </StorybookTile>
      );
    case 'sizeBig':
      return (
        <StorybookTile bg="#F6E2B3" size={size}>
          <rect x="11" y="11" width="26" height="26" rx="5" fill="#5FA9A0" stroke={INK} strokeWidth="2.2" />
          <path d="M17 24h14M24 17v14" stroke="#FFFDF9" strokeWidth="2.6" strokeLinecap="round" />
        </StorybookTile>
      );
    case 'speedSlow':
      return (
        <StorybookTile bg="#D5E6EE" size={size}>
          <path
            d="M15 10h18v5l-7 9 7 9v5H15v-5l7-9-7-9v-5Z"
            fill="#FCE08B"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M13 10h22M13 38h22" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        </StorybookTile>
      );
    case 'thermometer':
      return (
        <StorybookTile bg="#F4C7B3" size={size}>
          <path
            d="M20 11a4 4 0 0 1 8 0v16.5a7.5 7.5 0 1 1-8 0V11Z"
            fill="#FFFDF9"
            stroke={INK}
            strokeWidth="2"
          />
          <circle cx="24" cy="33" r="4.5" fill="#E76F51" />
          <path d="M24 20v12" stroke="#E76F51" strokeWidth="3" strokeLinecap="round" />
        </StorybookTile>
      );
    case 'driver':
      return (
        <StorybookTile bg="#D5E6EE" size={size}>
          {/* Smiling driver character in peaked cap holding steering wheel */}
          <path d="M13 44v-5c0-4 4.5-6.5 11-6.5s11 2.5 11 6.5v5H13Z" fill="#4B7B9D" stroke={INK} strokeWidth="2" />
          <path d="M21 32.5l3 5 3-5" fill="#F2C85B" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="24" cy="21" r="8.2" fill="#F4C5A3" stroke={INK} strokeWidth="2" />
          <path d="M15 16.5c1-5 4.5-7.5 9-7.5s8 2.5 9 7.5H15Z" fill="#375B78" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M13.5 16.5h21" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="24" cy="12.5" r="1.5" fill="#F2C85B" />
          <circle cx="21" cy="21" r="1.2" fill={INK} />
          <circle cx="27" cy="21" r="1.2" fill={INK} />
          <path d="M21.5 24.5c1.2 1.4 3.8 1.4 5 0" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
          {/* Steering wheel */}
          <circle cx="24" cy="37.5" r="6.5" fill="none" stroke={INK} strokeWidth="2.4" />
          <circle cx="24" cy="37.5" r="1.8" fill="#E79362" stroke={INK} strokeWidth="1.3" />
          <path d="M18 37.5h4.2M25.8 37.5H30M24 39.3V44" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        </StorybookTile>
      );
    case 'movement':
      return (
        <StorybookTile bg="#F6E2B3" size={size}>
          <circle cx="24" cy="13" r="4.5" fill="#F4C5A3" stroke={INK} strokeWidth="2" />
          <path
            d="M13 21l11 3 11-3M24 18v11l-7 9M24 29l7 9"
            stroke={INK}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </StorybookTile>
      );
    default:
      return (
        <StorybookTile bg="#D8E8DD" size={size}>
          <path
            d="M24 9l4.2 9.2 10 1.2-7.4 6.9 2 9.9L24 31.4l-8.8 4.8 2-9.9-7.4-6.9 10-1.2L24 9Z"
            fill="#F2C85B"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </StorybookTile>
      );
  }
}

const COLOR_SWATCH_MAP: Array<[RegExp, string, string]> = [
  [/bilang red|benda merah/, '#D95D4C', '#F8DFDA'],
  [/bilang blue|benda biru|cari biru/, '#4B82A8', '#D9EAF4'],
];

function resolveArtForKey(rawLabel: string, size: number) {
  const key = rawLabel.toLowerCase();

  // 1. Pure color-hunt steps get a framed watercolor paint swatch
  for (const [re, hex, bg] of COLOR_SWATCH_MAP) {
    if (re.test(key)) {
      return (
        <StorybookTile bg={bg} size={size}>
          <circle cx="24" cy="24" r="14" fill={hex} stroke={INK} strokeWidth="2.2" />
          <path d="M17 19a7.5 7.5 0 0 1 7-4" stroke="#FFFDF9" strokeWidth="2.4" strokeLinecap="round" strokeOpacity="0.65" />
        </StorybookTile>
      );
    }
  }

  // 2. Exact priority exceptions before general sprite matching
  if (/kaus lumpur/.test(key)) return <ConceptStorybookArt kind="mudshirt" size={size} />;
  if (/segitiga atap|\bsegitiga\b/.test(key) && !/pizza/.test(key)) {
    return <ConceptStorybookArt kind="triangle" size={size} />;
  }
  if (/kamar mandi|handuk/.test(key)) return <ConceptStorybookArt kind="bathtub" size={size} />;
  if (/kamar tidur|\btidur\b|ngantuk/.test(key)) return <ConceptStorybookArt kind="sleepy" size={size} />;
  if (/coba sentuh|sentuh tekstur/.test(key)) return <ConceptStorybookArt kind="hand" size={size} />;
  if (/stetoskop|\bsakit\b/.test(key)) return <ConceptStorybookArt kind="stethoscope" size={size} />;
  if (/\bsopir\b|\bsupir\b|\bdriver\b/.test(key)) return <ConceptStorybookArt kind="driver" size={size} />;
  if (/colokan|listrik/.test(key)) return <ConceptStorybookArt kind="plug" size={size} />;
  if (/hitung 1-2-3|hitung bersama/.test(key)) return <ConceptStorybookArt kind="numbers" size={size} />;
  if (/bandingkan ukuran|ukur dengan tangan/.test(key)) return <ConceptStorybookArt kind="ruler" size={size} />;
  if (/sebut bentuk|balok|kotak/.test(key)) return <ConceptStorybookArt kind="blocks" size={size} />;
  if (/sebut warna|muda atau tua|warna/.test(key)) return <ConceptStorybookArt kind="palette" size={size} />;

  // 3. Real-element 112-icon Montessori watercolor sprite catalog!
  const spriteId = matchIllustratedIcon(rawLabel);
  if (spriteId) {
    return <IllustratedIconTile id={spriteId} size={size} />;
  }

  // 4. Warm Montessori storybook illustrations for emotions, body parts, household & actions
  if (/berburu|\bcari\b|bawa kemari|lihat sekitar/.test(key)) return <ConceptStorybookArt kind="search" size={size} />;
  if (/\bmata\b|lihat/.test(key)) return <ConceptStorybookArt kind="eye" size={size} />;
  if (/telinga|dengar/.test(key)) return <ConceptStorybookArt kind="ear" size={size} />;
  if (/kaki|langkah|jalan|tumit/.test(key)) return <ConceptStorybookArt kind="foot" size={size} />;
  if (/tangan|tepuk|\bhalo\b|\btos\b|jari|pergelangan|cubitan/.test(key)) return <ConceptStorybookArt kind="hand" size={size} />;
  if (/hidung|cium|napas|angin|tiup/.test(key)) return <ConceptStorybookArt kind="nose" size={size} />;
  if (/peluk|sayang|jantung|maaf|tolong|ortu|ayah|bunda|berikan|terima kasih|thank|bantu|orang|teman/.test(key)) {
    return <ConceptStorybookArt kind="hug" size={size} />;
  }
  if (/senang|ceria|tenang|manis|ramah|lucu|bangga|tertawa|senyum|doa|favorit/.test(key)) {
    return <ConceptStorybookArt kind="happy" size={size} />;
  }
  if (/marah/.test(key)) return <ConceptStorybookArt kind="angry" size={size} />;
  if (/kaget|terkejut|takut/.test(key)) return <ConceptStorybookArt kind="surprised" size={size} />;
  if (/sedih|menangis/.test(key)) return <ConceptStorybookArt kind="sad" size={size} />;
  if (/ruang tamu|sofa|kursi|meja/.test(key)) return <ConceptStorybookArt kind="sofa" size={size} />;
  if (/pintu/.test(key)) return <ConceptStorybookArt kind="door" size={size} />;
  if (/\bbel\b/.test(key)) return <ConceptStorybookArt kind="bell" size={size} />;
  if (/\btv\b|televisi/.test(key)) return <ConceptStorybookArt kind="tv" size={size} />;
  if (/kipas/.test(key)) return <ConceptStorybookArt kind="fan" size={size} />;
  if (/kacamata/.test(key)) return <ConceptStorybookArt kind="glasses" size={size} />;
  if (/gunting/.test(key)) return <ConceptStorybookArt kind="scissors" size={size} />;
  if (/kurir|surat|\bpos\b/.test(key)) return <ConceptStorybookArt kind="mail" size={size} />;
  if (/kancing/.test(key)) return <ConceptStorybookArt kind="button" size={size} />;
  if (/piknik|belanja/.test(key)) return <ConceptStorybookArt kind="shoppingBag" size={size} />;
  if (/bulu|ayunan|bisik|pelan|lembut/.test(key)) return <ConceptStorybookArt kind="soundSoft" size={size} />;
  if (/keras|ramai|suara|teriak|ketuk/.test(key)) return <ConceptStorybookArt kind="soundLoud" size={size} />;
  if (/kecil|mini/.test(key)) return <ConceptStorybookArt kind="sizeSmall" size={size} />;
  if (/tinggi|panjang|besar/.test(key)) return <ConceptStorybookArt kind="sizeBig" size={size} />;
  if (/aman|bijak|kembalikan rapi|susun rapi|dirapikan|beres/.test(key)) {
    return <ConceptStorybookArt kind="shieldSafe" size={size} />;
  }
  if (/awas|bahaya|ambil saja|boleh pegang|lempar|tinggal|pergi|diam|sendiri/.test(key)) {
    return <ConceptStorybookArt kind="shieldAlert" size={size} />;
  }
  if (/lambat/.test(key)) return <ConceptStorybookArt kind="speedSlow" size={size} />;
  if (/\bcepat\b/.test(key)) return <IllustratedIconTile id="lightning" size={size} />;
  if (/suhu/.test(key)) return <ConceptStorybookArt kind="thermometer" size={size} />;
  if (/segar/.test(key)) return <IllustratedIconTile id="star" size={size} />;
  if (
    /lompat|putar|goyang|miring|bahu|geleng|regang|jongkok|gerak|main|lari|beku|cair|berat|fokus|buka|tutup|duduk|berdiri|turun|naik|meraih|raih|sebut/.test(
      key
    )
  ) {
    return <ConceptStorybookArt kind="movement" size={size} />;
  }

  return null;
}

export function GameElementArt({
  label,
  fallbackLabel,
  objectKind,
  size = 44,
}: GameElementArtProps) {
  if (objectKind) {
    return <PhonicsObjectArt kind={objectKind} size={size} />;
  }

  const primary = resolveArtForKey(label, size);
  if (primary) return primary;

  if (fallbackLabel) {
    const fb = resolveArtForKey(fallbackLabel, size);
    if (fb) return fb;
  }

  return <ConceptStorybookArt kind="default" size={size} />;
}
