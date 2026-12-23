import type { ColorObjectKind } from '../../data/arenaData';

interface PhonicsObjectArtProps {
  kind: ColorObjectKind;
  size?: number;
  colorOverride?: string;
}

const DEFAULT_COLORS: Record<ColorObjectKind, string> = {
  apple: '#D95D4C',
  orange: '#F4A261',
  sun: '#E9C46A',
  leaf: '#2A9D8F',
  drop: '#4682B4',
  grapes: '#7D6A9E',
  flower: '#E07A9A',
  cookie: '#9C6B43',
  hat: '#2F3E46',
  cloud: '#FFFFFF',
  pebble: '#8C9AA1',
  umbrella: '#7BC4E2',
  star: '#D4A024',
  pear: '#84B84D',
};

export function PhonicsObjectArt({ kind, size = 28, colorOverride }: PhonicsObjectArtProps) {
  const fill = colorOverride ?? DEFAULT_COLORS[kind];

  switch (kind) {
    case 'apple':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M18 11c-1-4 1-6 4-7" stroke="#6E4F33" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M19 9c2.5-3 6-3.2 7.5-1.5-2 2.4-5 3-7.5 1.5Z" fill="#4B9A6E" />
          <path
            d="M18 12.2c-2.6-2-8-1.4-9.8 3.6-2.1 5.7 1.2 14.2 6.3 15.2 1.7.3 2.5-.5 3.5-.5s1.8.8 3.5.5c5.1-1 8.4-9.5 6.3-15.2-1.8-5-7.2-5.6-9.8-3.6Z"
            fill={fill}
          />
          <path d="M13 15.5c-1.2 1.5-1.4 3.5-1 5" stroke="#fff" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'orange':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="19.5" r="11" fill={fill} />
          <path d="M18 8.5c1.5-2.5 4.2-3.5 6.5-2.5-1.2 2.5-3.8 3.8-6.5 2.5Z" fill="#4B9A6E" />
          <path d="M18 8.8V6" stroke="#6E4F33" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="14" cy="15.5" r="1.4" fill="#fff" fillOpacity="0.5" />
          <circle cx="22.5" cy="21" r="1" fill="#A9581A" fillOpacity="0.35" />
          <circle cx="16.5" cy="24" r="1" fill="#A9581A" fillOpacity="0.35" />
        </svg>
      );
    case 'sun':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="7.5" fill={fill} stroke="#C9992E" strokeWidth="1.2" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="18"
              y1="4.5"
              x2="18"
              y2="8"
              stroke={fill}
              strokeWidth="2.8"
              strokeLinecap="round"
              transform={`rotate(${deg} 18 18)`}
            />
          ))}
        </svg>
      );
    case 'leaf':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path
            d="M28 7C16 7 8 14 8 27c13 0 20-8 20-20Z"
            fill={fill}
          />
          <path d="M8 27c4.5-6 10-11 16.5-15.5" stroke="#fff" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
          <path d="M8 27l-2.5 3" stroke="#1E756B" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'drop':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path
            d="M18 5c5.5 7.5 10 13 10 18.5a10 10 0 1 1-20 0C8 18 12.5 12.5 18 5Z"
            fill={fill}
          />
          <path d="M13.5 22.5c0-2.5 1-4.5 2.5-6.5" stroke="#fff" strokeOpacity="0.5" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'grapes':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M18 10V5.5" stroke="#6E4F33" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M18 8c3-2.5 6-2 7.5-.2-2.2 2-5 2.1-7.5.2Z" fill="#4B9A6E" />
          <circle cx="13.5" cy="14" r="4.2" fill={fill} />
          <circle cx="22.5" cy="14" r="4.2" fill={fill} />
          <circle cx="18" cy="14.5" r="4.2" fill={fill} opacity="0.92" />
          <circle cx="14.5" cy="20.5" r="4.2" fill={fill} />
          <circle cx="21.5" cy="20.5" r="4.2" fill={fill} />
          <circle cx="18" cy="26.5" r="4.2" fill={fill} />
          <circle cx="12.5" cy="13" r="1" fill="#fff" fillOpacity="0.5" />
          <circle cx="17" cy="25.5" r="1" fill="#fff" fillOpacity="0.45" />
        </svg>
      );
    case 'flower':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          {[0, 72, 144, 216, 288].map((deg) => (
            <circle
              key={deg}
              cx="18"
              cy="10.5"
              r="5.6"
              fill={fill}
              transform={`rotate(${deg} 18 18)`}
            />
          ))}
          <circle cx="18" cy="18" r="5" fill="#F4C95D" />
        </svg>
      );
    case 'cookie':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="11.5" fill={fill} />
          <circle cx="13.5" cy="14" r="1.9" fill="#4B2F1B" />
          <circle cx="21.5" cy="13.5" r="1.7" fill="#4B2F1B" />
          <circle cx="18" cy="20" r="2" fill="#4B2F1B" />
          <circle cx="12.5" cy="22.5" r="1.5" fill="#4B2F1B" />
          <circle cx="23.5" cy="22" r="1.6" fill="#4B2F1B" />
        </svg>
      );
    case 'hat':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M9.5 23L12 10.5a3 3 0 0 1 3-2.5h6a3 3 0 0 1 3 2.5L26.5 23h-17Z" fill={fill} />
          <rect x="10.5" y="19" width="15" height="3" rx="1" fill="#F4A261" />
          <ellipse cx="18" cy="24.5" rx="13.5" ry="3.8" fill={fill} />
        </svg>
      );
    case 'cloud':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path
            d="M11.5 26h14a6 6 0 0 0 .8-11.95A7.5 7.5 0 0 0 12 12.2 5.8 5.8 0 0 0 11.5 26Z"
            fill={fill}
            stroke="#C7D2D9"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'pebble':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path
            d="M6.5 20.5c0-6.2 5-10.5 11.8-10.5 6.8 0 11.2 4.1 11.2 9.8 0 5.5-4.3 8.7-11.3 8.7-7 0-11.7-2.6-11.7-8Z"
            fill={fill}
          />
          <ellipse cx="14.5" cy="15.5" rx="4" ry="2" fill="#fff" fillOpacity="0.35" transform="rotate(-15 14.5 15.5)" />
        </svg>
      );
    case 'umbrella':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M18 6v21a2.5 2.5 0 0 1-5 0" stroke="#526E79" strokeWidth="2.3" strokeLinecap="round" fill="none" />
          <path
            d="M5.5 19.5C6.5 11.5 11.6 7.5 18 7.5s11.5 4 12.5 12c-2.5-1.4-4.5-1.4-6.3 0-2-1.4-4.2-1.4-6.2 0-2-1.4-4.2-1.4-6.2 0-1.8-1.4-3.8-1.4-6.3 0Z"
            fill={fill}
          />
        </svg>
      );
    case 'star':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path
            d="M18 4.8l3.7 7.6 8.3 1.2-6 5.9 1.4 8.3-7.4-3.9-7.4 3.9 1.4-8.3-6-5.9 8.3-1.2L18 4.8Z"
            fill={fill}
            stroke="#B48414"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'pear':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M18 8.5c0-2.5 1-3.8 2.5-4.5" stroke="#6E4F33" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M19 7c2.2-2.2 5-2 6-.4-1.8 1.8-4.2 2-6 .4Z" fill="#4B9A6E" />
          <path
            d="M18 9c-3 0-4.2 3.2-4.6 6.2-.5 3.3-3.9 5.5-3.9 9.2 0 4.5 3.8 7.3 8.5 7.3s8.5-2.8 8.5-7.3c0-3.7-3.4-5.9-3.9-9.2C22.2 12.2 21 9 18 9Z"
            fill={fill}
          />
          <path d="M13.5 23c-.5 1.5 0 3.2 1.2 4.3" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
  }
}

interface CountableObjectsProps {
  kind: ColorObjectKind;
  count: number;
}

export function CountableObjects({ kind, count }: CountableObjectsProps) {
  const iconSize = count <= 3 ? 28 : count <= 6 ? 22 : 18;
  return (
    <div
      className="flex flex-wrap items-center gap-1 min-h-[42px]"
      aria-label={`${count} objek`}
    >
      {Array.from({ length: count }).map((_, i) => (
        <PhonicsObjectArt key={i} kind={kind} size={iconSize} />
      ))}
    </div>
  );
}
