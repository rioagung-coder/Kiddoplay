import {
  Activity,
  AlarmClock,
  Bath,
  Bed,
  Bell,
  Bike,
  Blocks,
  BookOpen,
  BriefcaseMedical,
  Bug,
  Bus,
  Car,
  ChefHat,
  CircleCheck,
  Clock,
  CloudRain,
  Disc,
  DoorClosed,
  Droplets,
  Ear,
  Eye,
  Fan,
  Feather,
  Flame,
  Footprints,
  Frown,
  Gamepad2,
  Glasses,
  Hand,
  Hash,
  Heart,
  HeartHandshake,
  Home,
  Lamp,
  Mail,
  Maximize2,
  Minimize2,
  Music,
  Palette,
  Plug,
  Ruler,
  Sailboat,
  Scissors,
  Search,
  ShieldAlert,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Smile,
  Snowflake,
  Sofa,
  Sparkles,
  Sprout,
  Stethoscope,
  SunMedium,
  Thermometer,
  Timer,
  TrainFront,
  Trees,
  Triangle,
  Tv,
  Users,
  Utensils,
  Volume1,
  Volume2,
  Waves,
  Wind,
  Zap,
} from 'lucide-react';
import type { ColorObjectKind } from '../../data/arenaData';
import { PhonicsObjectArt } from './PhonicsObjectArt';

interface GameElementArtProps {
  label: string;
  /** Used only when `label` itself has no specific match (e.g., Action step titles falling back to game title). */
  fallbackLabel?: string;
  color?: string;
  objectKind?: ColorObjectKind;
  size?: number;
}

/** Bespoke cute storybook mini-SVGs so every animal, fruit, vehicle, food, and object shows its TRUE picture. */
function CustomMiniSvg({ kind, size }: { kind: string; size: number }) {
  switch (kind) {
    case 'cat':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M9 14L10 6l6 5M27 14l-1-8-6 5" fill="#F4A261" />
          <circle cx="18" cy="20" r="10.5" fill="#F4A261" />
          <circle cx="14.5" cy="19" r="1.4" fill="#264653" />
          <circle cx="21.5" cy="19" r="1.4" fill="#264653" />
          <path d="M16.5 22l1.5 1.4 1.5-1.4" fill="#D96B52" />
          <path d="M8 21h4M24 21h4M8 23.5l4-1M28 23.5l-4-1" stroke="#264653" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'cow':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <ellipse cx="9" cy="13" rx="3.5" ry="2.5" fill="#264653" transform="rotate(-20 9 13)" />
          <ellipse cx="27" cy="13" rx="3.5" ry="2.5" fill="#264653" transform="rotate(20 27 13)" />
          <path d="M13 9c-1-2.5 0-4 2-4M23 9c1-2.5 0-4-2-4" stroke="#E9C46A" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="8.5" y="11" width="19" height="17" rx="8" fill="#F7F3EB" stroke="#264653" strokeWidth="1.6" />
          <circle cx="13" cy="16" r="2.6" fill="#264653" />
          <circle cx="22.5" cy="17.5" r="1.4" fill="#264653" />
          <circle cx="14.5" cy="17.5" r="1.4" fill="#264653" />
          <rect x="11" y="21" width="14" height="6.5" rx="3.2" fill="#F2B8A2" />
          <circle cx="15" cy="24.2" r="1" fill="#6E4032" />
          <circle cx="21" cy="24.2" r="1" fill="#6E4032" />
        </svg>
      );
    case 'duck':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <ellipse cx="19" cy="23" rx="10" ry="7" fill="#E9C46A" />
          <circle cx="14" cy="13" r="6.5" fill="#E9C46A" />
          <ellipse cx="8" cy="14" rx="4" ry="2" fill="#F4A261" />
          <circle cx="12.5" cy="12" r="1.3" fill="#264653" />
          <path d="M16 22c3-1 6-1 8 1.5-2 2.5-6 3-8-1.5Z" fill="#D9A83B" />
        </svg>
      );
    case 'chicken':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M14 9c0-3 2-4 3.5-2.5 1.2-2.2 4-1.5 4 1.5 1.5-.8 3 .5 2.5 2.5" fill="#D95D4C" />
          <ellipse cx="18" cy="22" rx="10" ry="8" fill="#FFF8EE" stroke="#C9B79C" strokeWidth="1.2" />
          <circle cx="16" cy="13.5" r="6.2" fill="#FFF8EE" stroke="#C9B79C" strokeWidth="1.2" />
          <path d="M9.5 14l-3.8 1.6 3.8 1.6V14Z" fill="#F4A261" />
          <circle cx="14" cy="13" r="1.3" fill="#264653" />
          <path d="M16 22c3.5-1.5 6.5-1 8.5 1.8-2.2 2.8-6.5 3-8.5-1.8Z" fill="#E9C46A" />
          <path d="M15 30v2M21 30v2" stroke="#F4A261" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'dog':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <ellipse cx="8.5" cy="18" rx="3.5" ry="7" fill="#7A4F30" />
          <ellipse cx="27.5" cy="18" rx="3.5" ry="7" fill="#7A4F30" />
          <circle cx="18" cy="19" r="9.5" fill="#C48B5B" />
          <circle cx="14.5" cy="17.5" r="1.4" fill="#264653" />
          <circle cx="21.5" cy="17.5" r="1.4" fill="#264653" />
          <ellipse cx="18" cy="22" rx="3" ry="2.2" fill="#264653" />
          <path d="M18 24.2v1.8" stroke="#D96B52" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'horse':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M10 11L9 4l6 4M22 10l4-5 1 6" fill="#8D5524" />
          <path d="M15 7c4-2 8 1 9 6-3-2-6-2-9-1V7Z" fill="#4A2B13" />
          <path d="M11 12c0-3 3.5-5 7.5-5s7.5 2 8 6l1.5 11c.3 3-2.2 5.5-6.5 5.5H15c-3.5 0-5.5-2.5-5-5.5L11 12Z" fill="#A06535" />
          <ellipse cx="18.5" cy="25" rx="6.5" ry="4" fill="#E3C19F" />
          <circle cx="15" cy="15.5" r="1.3" fill="#264653" />
          <circle cx="22" cy="15.5" r="1.3" fill="#264653" />
          <circle cx="16.2" cy="25" r="1" fill="#4A2B13" />
          <circle cx="20.8" cy="25" r="1" fill="#4A2B13" />
        </svg>
      );
    case 'goat':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M13 10C11.5 6 10 5 8.5 5.5M23 10c1.5-4 3-5 4.5-4.5" stroke="#8C6D46" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="8.5" cy="14" rx="3.2" ry="1.8" fill="#D9C5A7" transform="rotate(-18 8.5 14)" />
          <ellipse cx="27.5" cy="14" rx="3.2" ry="1.8" fill="#D9C5A7" transform="rotate(18 27.5 14)" />
          <path d="M11 12c0-2.5 3-4.5 7-4.5s7 2 7 4.5l-1 10.5c-.3 3.2-2.8 5-6 5s-5.7-1.8-6-5L11 12Z" fill="#EADBC8" stroke="#A68B6B" strokeWidth="1.2" />
          <path d="M16 27.5l2 4 2-4" fill="#8C6D46" />
          <circle cx="15" cy="16" r="1.3" fill="#264653" />
          <circle cx="21" cy="16" r="1.3" fill="#264653" />
          <ellipse cx="18" cy="22.5" rx="2" ry="1.4" fill="#6E4F33" />
        </svg>
      );
    case 'rabbit':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <ellipse cx="14" cy="10" rx="2.8" ry="7" fill="#EDE4D8" stroke="#B8A99A" strokeWidth="1.2" />
          <ellipse cx="22" cy="10" rx="2.8" ry="7" fill="#EDE4D8" stroke="#B8A99A" strokeWidth="1.2" />
          <ellipse cx="14" cy="10" rx="1.2" ry="4.5" fill="#F2B8C6" />
          <ellipse cx="22" cy="10" rx="1.2" ry="4.5" fill="#F2B8C6" />
          <circle cx="18" cy="22" r="9" fill="#EDE4D8" stroke="#B8A99A" strokeWidth="1.2" />
          <circle cx="14.5" cy="21" r="1.3" fill="#264653" />
          <circle cx="21.5" cy="21" r="1.3" fill="#264653" />
          <circle cx="18" cy="24" r="1.4" fill="#E07A9A" />
        </svg>
      );
    case 'elephant':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="8" cy="18" r="6" fill="#8C9AA1" />
          <circle cx="28" cy="18" r="6" fill="#8C9AA1" />
          <circle cx="18" cy="17.5" r="9" fill="#9AAAB2" />
          <path d="M18 19v8c0 2.5-2.5 3-3.5 1.8" stroke="#9AAAB2" strokeWidth="4.8" strokeLinecap="round" fill="none" />
          <circle cx="14.5" cy="16" r="1.3" fill="#264653" />
          <circle cx="21.5" cy="16" r="1.3" fill="#264653" />
        </svg>
      );
    case 'whale':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M6 21c0-6 5-10 13-10 6 0 11 4 11 10 0 4-3 6-8 6H12c-4 0-6-2.5-6-6Z" fill="#4B82A8" />
          <path d="M29 20l4-4v8l-4-4Z" fill="#4B82A8" />
          <path d="M8 24c4-2 8-2 12 0 1 .5 1 2 0 2.5H10c-2 0-2.5-1.5-2-2.5Z" fill="#CFE4F2" />
          <circle cx="12" cy="18.5" r="1.4" fill="#fff" />
          <circle cx="12" cy="18.5" r="0.7" fill="#264653" />
          <path d="M15 9c0-2-2-3-3-3M17 9c0-2 2-3 3-3" stroke="#7BC4E2" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'dolphin':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M6 21c2-7 8-12 16-10 5 1 8 5 9 9l-3 1c-4-3-9-3-14 0l-5 1-3-1Z" fill="#5BA4CF" />
          <path d="M16 11l3-5 3 5h-6Z" fill="#4B82A8" />
          <path d="M28 20l4.5-2.5-1 5L28 20Z" fill="#4B82A8" />
          <path d="M10 21c4-2 9-2 13 0-3 3-8 4-13 0Z" fill="#DCEFF9" />
          <path d="M6 21l-3.5 1.5L7 23" fill="#5BA4CF" />
          <circle cx="12.5" cy="17.5" r="1.2" fill="#264653" />
        </svg>
      );
    case 'frog':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="4" fill="#48A868" />
          <circle cx="24" cy="12" r="4" fill="#48A868" />
          <circle cx="12" cy="12" r="1.8" fill="#fff" />
          <circle cx="24" cy="12" r="1.8" fill="#fff" />
          <circle cx="12" cy="12" r="1" fill="#264653" />
          <circle cx="24" cy="12" r="1" fill="#264653" />
          <ellipse cx="18" cy="21" rx="11.5" ry="8.5" fill="#48A868" />
          <path d="M12.5 22.5c2.5 2.5 8.5 2.5 11 0" stroke="#264653" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'lion':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="12.5" fill="#C87A2B" />
          <circle cx="18" cy="19" r="8.2" fill="#F4C95D" />
          <circle cx="15" cy="17.5" r="1.3" fill="#264653" />
          <circle cx="21" cy="17.5" r="1.3" fill="#264653" />
          <path d="M16.5 21l1.5 1.4 1.5-1.4" fill="#264653" />
        </svg>
      );
    case 'cheetah':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="10.5" cy="11.5" r="3" fill="#E9B84E" />
          <circle cx="25.5" cy="11.5" r="3" fill="#E9B84E" />
          <circle cx="18" cy="19.5" r="9.8" fill="#F2C85B" />
          <circle cx="12.5" cy="14.5" r="1.1" fill="#3D2C1E" />
          <circle cx="23.5" cy="14.5" r="1.1" fill="#3D2C1E" />
          <circle cx="18" cy="13.5" r="1.1" fill="#3D2C1E" />
          <path d="M14.5 20.5c-.6 2.5-1.5 3.5-2.5 4.2M21.5 20.5c.6 2.5 1.5 3.5 2.5 4.2" stroke="#3D2C1E" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="14.5" cy="18.5" r="1.3" fill="#264653" />
          <circle cx="21.5" cy="18.5" r="1.3" fill="#264653" />
          <path d="M16.5 22l1.5 1.3 1.5-1.3" fill="#3D2C1E" />
        </svg>
      );
    case 'fish':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M25 18l7-6v12l-7-6Z" fill="#F4A261" />
          <ellipse cx="16" cy="18" rx="10.5" ry="7.2" fill="#2A9D8F" />
          <circle cx="11" cy="16.5" r="1.5" fill="#fff" />
          <circle cx="11" cy="16.5" r="0.8" fill="#264653" />
          <path d="M17 13c1.8 3 1.8 7 0 10" stroke="#E9C46A" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'banana':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path
            d="M27 8c-2 11-10 18-19 18-1.5 0-2-2.5-.5-3.2 7-2 12-7.5 14.5-15.2.5-1.5 5-1.1 5 .4Z"
            fill="#E9C46A"
            stroke="#C99A2E"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path d="M25.5 7l2-2" stroke="#6E4F33" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'mango':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M22 8c2-2 5-2 6 0-1 2.5-3.5 3.2-6 1.5Z" fill="#3E8F64" />
          <path d="M21 9c6 1 9 7 7 14-2 6-9 8-14 6-5-2-6-6-3-10 2-3 2-8 10-10Z" fill="#F4A261" />
          <path d="M14 25c4 2 9 0 11-5" stroke="#E9C46A" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'carrot':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M24 11c2-3 5-4 6-3-1 2-2.5 3.5-5 4M22 10c0-3.5 1.5-5.5 3-5.5 0 2.5-.5 4-2 5.5" stroke="#3E8F64" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M24.5 11.5L9 28c-1 1-2.5-.5-1.5-1.5L19.5 10.5c2-1.8 6.8-.8 5 1Z" fill="#F4A261" />
        </svg>
      );
    case 'spinach':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M18 29V18" stroke="#2A6F4E" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="12" cy="18" rx="6" ry="9" fill="#3E8F64" transform="rotate(-22 12 18)" />
          <ellipse cx="24" cy="18" rx="6" ry="9" fill="#2A9D8F" transform="rotate(22 24 18)" />
          <ellipse cx="18" cy="13" rx="5.5" ry="7.5" fill="#48A868" />
        </svg>
      );
    case 'watermelon':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M5 17a13 13 0 0 0 26 0H5Z" fill="#3E8F64" />
          <path d="M8 17a10 10 0 0 0 20 0H8Z" fill="#D95D4C" />
          <circle cx="14" cy="21" r="1.1" fill="#264653" />
          <circle cx="18" cy="23" r="1.1" fill="#264653" />
          <circle cx="22" cy="21" r="1.1" fill="#264653" />
        </svg>
      );
    case 'lemon':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <ellipse cx="18" cy="18" rx="11.5" ry="8.5" fill="#F2D04E" transform="rotate(-22 18 18)" />
          <circle cx="7.5" cy="22" r="2.2" fill="#F2D04E" />
          <circle cx="28.5" cy="14" r="2.2" fill="#F2D04E" />
          <path d="M13 15c2-1.5 5-2 8-1.5" stroke="#FFF9D6" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'lime':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="10.5" fill="#6BB84D" />
          <circle cx="18" cy="18" r="8" fill="#A9DF6C" />
          <path d="M18 10v16M10 18h16M12.5 12.5l11 11M23.5 12.5l-11 11" stroke="#FFFDF9" strokeWidth="1.4" />
        </svg>
      );
    case 'starfruit':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M18 5l3.9 8.1 8.9 1.2-6.5 6.2 1.6 8.8L18 25l-7.9 4.3 1.6-8.8-6.5-6.2 8.9-1.2L18 5Z" fill="#E9C46A" stroke="#99A832" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="18" cy="18" r="1.4" fill="#8C6D23" />
        </svg>
      );
    case 'date':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <ellipse cx="14" cy="20" rx="6.5" ry="9" fill="#6E3B23" transform="rotate(-18 14 20)" />
          <ellipse cx="22.5" cy="18.5" rx="6" ry="8.5" fill="#8C4E2E" transform="rotate(14 22.5 18.5)" />
          <path d="M11 16c1-2 2.5-3 4-3.5M20 15c1-1.5 2-2.5 3.5-2.5" stroke="#C68B66" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'bread':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M8 16c0-4 4-7 10-7s10 3 10 7c0 2-1 3-2 3.5V27a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2v-7.5C9 19 8 18 8 16Z" fill="#E9B872" stroke="#A66E38" strokeWidth="1.6" />
          <path d="M12.5 18.5v7.5a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-7.5c0-3-2.5-5-5.5-5s-5.5 2-5.5 5Z" fill="#FCF0D5" />
        </svg>
      );
    case 'octopus':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="14" r="8.5" fill="#7D6A9E" />
          <path d="M10 21c-2 4-1 7 1 7M14 22c-1 4 0 7 1.5 7M18 22v7M22 22c1 4 0 7-1.5 7M26 21c2 4 1 7-1 7" stroke="#7D6A9E" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="15" cy="14" r="1.4" fill="#fff" />
          <circle cx="21" cy="14" r="1.4" fill="#fff" />
        </svg>
      );
    case 'crab':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M10 16c-3-4-2-7 1-7M26 16c3-4 2-7-1-7" stroke="#D95D4C" strokeWidth="3.4" strokeLinecap="round" />
          <ellipse cx="18" cy="21" rx="9" ry="6.5" fill="#D95D4C" />
          <circle cx="14.5" cy="19.5" r="1.3" fill="#264653" />
          <circle cx="21.5" cy="19.5" r="1.3" fill="#264653" />
        </svg>
      );
    case 'bee':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <ellipse cx="14" cy="12" rx="4" ry="5.5" fill="#EBF4FA" stroke="#B6D3E5" strokeWidth="1.2" transform="rotate(-25 14 12)" />
          <ellipse cx="22" cy="12" rx="4" ry="5.5" fill="#EBF4FA" stroke="#B6D3E5" strokeWidth="1.2" transform="rotate(25 22 12)" />
          <ellipse cx="18" cy="21" rx="9.5" ry="6.5" fill="#E9C46A" />
          <path d="M14 15.5v11M18 14.5v13M22 15.5v11" stroke="#264653" strokeWidth="2.6" />
          <circle cx="11" cy="19.5" r="1.2" fill="#264653" />
        </svg>
      );
    case 'ant':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M12 13l-3-4M14 13l1-4M14 23l-4 4M18 23v5M23 23l4 4" stroke="#5A3321" strokeWidth="1.6" strokeLinecap="round" />
          <ellipse cx="11" cy="18" rx="4" ry="3.8" fill="#6E3B23" />
          <ellipse cx="18" cy="19.5" rx="3.4" ry="3" fill="#8C4E2E" />
          <ellipse cx="25.5" cy="18.5" rx="5" ry="4" fill="#6E3B23" />
          <circle cx="9.8" cy="17.2" r="1" fill="#fff" />
        </svg>
      );
    case 'deer':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M13 11L10 4M11 7l-3 0M23 11l3-7M25 7h3" stroke="#6E4F33" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="18" cy="20" rx="8" ry="9.5" fill="#C48B5B" />
          <ellipse cx="18" cy="25" rx="4.5" ry="3.5" fill="#F0D8BD" />
          <circle cx="15" cy="18" r="1.3" fill="#264653" />
          <circle cx="21" cy="18" r="1.3" fill="#264653" />
          <circle cx="18" cy="23.5" r="1.5" fill="#3D2C1E" />
        </svg>
      );
    case 'butterfly':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <ellipse cx="11.5" cy="14" rx="6.5" ry="5.5" fill="#E07A9A" />
          <ellipse cx="24.5" cy="14" rx="6.5" ry="5.5" fill="#E07A9A" />
          <ellipse cx="12.5" cy="22.5" rx="5" ry="4.5" fill="#F4A261" />
          <ellipse cx="23.5" cy="22.5" rx="5" ry="4.5" fill="#F4A261" />
          <rect x="16.5" y="10" width="3" height="17" rx="1.5" fill="#264653" />
        </svg>
      );
    case 'giraffe':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="15.5" y="13" width="5" height="18" rx="2.5" fill="#E9C46A" />
          <ellipse cx="18" cy="11" rx="5.5" ry="4.2" fill="#E9C46A" />
          <path d="M15 7.5V5M21 7.5V5" stroke="#9C6B43" strokeWidth="2" strokeLinecap="round" />
          <circle cx="18" cy="20" r="1.8" fill="#C87A2B" />
          <circle cx="17.5" cy="26" r="1.5" fill="#C87A2B" />
          <circle cx="16.5" cy="10.5" r="1" fill="#264653" />
          <circle cx="19.5" cy="10.5" r="1" fill="#264653" />
        </svg>
      );
    case 'turtle':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="27" cy="20" r="3.2" fill="#84B84D" />
          <path d="M7 22c0-7 5-10 10.5-10S26 15 26 22H7Z" fill="#2A9D8F" />
          <path d="M11 22c2-3 5-3 7 0M16 17c2-2 5-2 7 0" stroke="#1F7A6F" strokeWidth="1.6" />
          <ellipse cx="10.5" cy="24" rx="2.5" ry="1.8" fill="#84B84D" />
          <ellipse cx="22.5" cy="24" rx="2.5" ry="1.8" fill="#84B84D" />
        </svg>
      );
    case 'snail':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M7 24h20c2 0 3-2 2-3.5" stroke="#D9A875" strokeWidth="4" strokeLinecap="round" />
          <circle cx="16.5" cy="18" r="7.5" fill="#F4A261" stroke="#C87A2B" strokeWidth="1.5" />
          <path d="M16.5 18a3 3 0 1 1 3-3" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M27 20l2-5M25.5 20l1-5" stroke="#9C6B43" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'caterpillar':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M8 14L6 9M11 14l1-5" stroke="#3E8F64" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="27" cy="22" r="4" fill="#84B84D" />
          <circle cx="21.5" cy="20" r="4.5" fill="#48A868" />
          <circle cx="16" cy="21" r="4.5" fill="#84B84D" />
          <circle cx="10.5" cy="18.5" r="5" fill="#2A9D8F" />
          <circle cx="9.2" cy="17.8" r="1" fill="#fff" />
        </svg>
      );
    case 'broccoli':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="15" y="19" width="6" height="11" rx="2" fill="#84B84D" />
          <circle cx="13" cy="15" r="5.5" fill="#3E8F64" />
          <circle cx="23" cy="15" r="5.5" fill="#3E8F64" />
          <circle cx="18" cy="12" r="6" fill="#2A9D8F" />
        </svg>
      );
    case 'sheep':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="17" r="9.5" fill="#F7F3EB" stroke="#C7D2D9" strokeWidth="1.5" />
          <circle cx="12" cy="14" r="4" fill="#F7F3EB" />
          <circle cx="24" cy="14" r="4" fill="#F7F3EB" />
          <ellipse cx="18" cy="19.5" rx="5.5" ry="5" fill="#45565E" />
          <circle cx="16" cy="18.5" r="1" fill="#fff" />
          <circle cx="20" cy="18.5" r="1" fill="#fff" />
        </svg>
      );
    case 'bird':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M5 17c4-4 9-3 13 2 4-5 9-6 13-2-5 1-8 4-13 9-5-5-8-8-13-9Z" fill="#4B82A8" />
          <circle cx="18" cy="19" r="3.2" fill="#2D6285" />
          <path d="M18 15l1.8-2.5L16.2 14" fill="#F4A261" />
        </svg>
      );
    case 'cheese':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M6 25L18 9l12 16H6Z" fill="#E9C46A" stroke="#C99A2E" strokeWidth="1.3" strokeLinejoin="round" />
          <circle cx="16" cy="20" r="2" fill="#C99A2E" />
          <circle cx="22" cy="22" r="1.5" fill="#C99A2E" />
        </svg>
      );
    case 'honey':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="10" y="13" width="16" height="16" rx="5" fill="#E9A825" />
          <rect x="12" y="8" width="12" height="5" rx="2" fill="#9C6B43" />
          <path d="M12 19h12" stroke="#FCF5DE" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'balloon':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M18 24v7" stroke="#6B848E" strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="18" cy="14" rx="8.5" ry="10" fill="#E07A9A" />
          <ellipse cx="14.5" cy="10.5" rx="2" ry="3.2" fill="#fff" fillOpacity="0.4" />
        </svg>
      );
    case 'penguin':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <ellipse cx="18" cy="20" rx="9.5" ry="11.5" fill="#264653" />
          <ellipse cx="18" cy="22" rx="6" ry="8" fill="#FFFDF9" />
          <circle cx="14.8" cy="14" r="1.4" fill="#FFFDF9" />
          <circle cx="21.2" cy="14" r="1.4" fill="#FFFDF9" />
          <circle cx="14.8" cy="14" r="0.7" fill="#264653" />
          <circle cx="21.2" cy="14" r="0.7" fill="#264653" />
          <path d="M15.8 16.5L18 19.2l2.2-2.7H15.8Z" fill="#F4A261" />
          <ellipse cx="14" cy="30.5" rx="3" ry="1.6" fill="#F4A261" />
          <ellipse cx="22" cy="30.5" rx="3" ry="1.6" fill="#F4A261" />
        </svg>
      );
    case 'helicopter':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M6 10h24M18 10v4" stroke="#264653" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M24 20h7l1-3" stroke="#2A9D8F" strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx="16" cy="20" rx="9.5" ry="6.2" fill="#2A9D8F" />
          <path d="M9 19c1-3 4-4 7-4v6H9v-2Z" fill="#DCEFF9" />
          <path d="M10 28h12M13 26v2M19 26v2" stroke="#264653" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'pedicab':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M7 18c0-6 5-9 11-9h2v13H7v-4Z" fill="#E9C46A" stroke="#B88E28" strokeWidth="1.4" />
          <path d="M20 20h7l2-7" stroke="#2A9D8F" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="11" cy="25" r="4.2" fill="#FFFDF9" stroke="#264653" strokeWidth="2" />
          <circle cx="26" cy="25" r="4.2" fill="#FFFDF9" stroke="#264653" strokeWidth="2" />
        </svg>
      );
    case 'rainbow':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M5 25a13 13 0 0 1 26 0" stroke="#D95D4C" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M8.5 25a9.5 9.5 0 0 1 19 0" stroke="#F4A261" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M12 25a6 6 0 0 1 12 0" stroke="#E9C46A" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <path d="M15.2 25a2.8 2.8 0 0 1 5.6 0" stroke="#2A9D8F" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'crescent':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M22.5 7.5a11 11 0 1 0 6 19.5 9 9 0 1 1-6-19.5Z" fill="#E9C46A" stroke="#C99A2E" strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="25" cy="12" r="1.5" fill="#F4A261" />
          <circle cx="28" cy="17" r="1" fill="#E9C46A" />
        </svg>
      );
    case 'pizza':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M18 6L30 27H6L18 6Z" fill="#F2C85B" stroke="#C87A2B" strokeWidth="2" strokeLinejoin="round" />
          <path d="M7 26h22" stroke="#D9A05B" strokeWidth="4" strokeLinecap="round" />
          <circle cx="18" cy="16" r="2" fill="#D95D4C" />
          <circle cx="14.5" cy="21" r="1.8" fill="#D95D4C" />
          <circle cx="21.5" cy="21" r="1.8" fill="#D95D4C" />
        </svg>
      );
    case 'pillow':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="6" y="10" width="24" height="16" rx="7" fill="#DCEFF9" stroke="#7BC4E2" strokeWidth="1.6" />
          <path d="M10 15c5 2 11 2 16 0" stroke="#A7D6EC" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'sock':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M14 7h9v13c0 3-1 5-4 6l-6 2.5c-3 1-5-1.5-4-4.2l1-2.3 4-1.5V7Z" fill="#E07A9A" />
          <path d="M14 11h9M14 15h9" stroke="#FFFDF9" strokeWidth="2.2" />
        </svg>
      );
    case 'mudshirt':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M11 8l3-2h8l3 2 5 5-4 4-3-2v13H13V15l-3 2-4-4 5-5Z" fill="#E9D8C0" stroke="#9C8468" strokeWidth="1.3" strokeLinejoin="round" />
          <circle cx="16" cy="20" r="2.6" fill="#7A4F30" />
          <circle cx="21" cy="24" r="2" fill="#8C5A34" />
          <circle cx="19" cy="15" r="1.4" fill="#7A4F30" />
        </svg>
      );
    case 'soup':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M14 11c-1-2 1-3 0-5M19 11c-1-2 1-3 0-5M24 11c-1-2 1-3 0-5" stroke="#B6C6CC" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M7 17h22a11 11 0 0 1-22 0Z" fill="#2A9D8F" />
          <ellipse cx="18" cy="17" rx="11" ry="3.2" fill="#F4A261" />
          <circle cx="14.5" cy="17" r="1.2" fill="#3E8F64" />
          <circle cx="21" cy="17.3" r="1.2" fill="#E9C46A" />
        </svg>
      );
    case 'tea':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M14 10c-1-1.5 1-3 0-4.5M19 10c-1-1.5 1-3 0-4.5" stroke="#B6C6CC" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M9 13h15v9a6 6 0 0 1-6 6h-3a6 6 0 0 1-6-6v-9Z" fill="#F4E4C9" stroke="#9C6B43" strokeWidth="1.5" />
          <path d="M24 15h3a3 3 0 0 1 0 6h-3" stroke="#9C6B43" strokeWidth="2" />
          <ellipse cx="16.5" cy="14" rx="6.5" ry="1.8" fill="#A06535" />
        </svg>
      );
    case 'soap':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="7" y="15" width="22" height="12" rx="5" fill="#7BC4E2" stroke="#4B82A8" strokeWidth="1.4" />
          <circle cx="12" cy="12" r="3" fill="#EBF4FA" stroke="#7BC4E2" strokeWidth="1.2" />
          <circle cx="18" cy="10" r="3.6" fill="#EBF4FA" stroke="#7BC4E2" strokeWidth="1.2" />
          <circle cx="24" cy="13" r="2.2" fill="#EBF4FA" stroke="#7BC4E2" strokeWidth="1.2" />
        </svg>
      );
    case 'shoe':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M8 23V12h7l3 7c5 0 10 2 11 6H8v-2Z" fill="#4B82A8" stroke="#2D6285" strokeWidth="1.4" strokeLinejoin="round" />
          <rect x="7" y="24" width="23" height="3.5" rx="1.6" fill="#FFFDF9" stroke="#2D6285" strokeWidth="1.2" />
        </svg>
      );
    case 'toothbrush':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M8 26L25 9" stroke="#2A9D8F" strokeWidth="4" strokeLinecap="round" />
          <rect x="20" y="6" width="9" height="5" rx="1.5" fill="#FFFDF9" stroke="#2A9D8F" strokeWidth="1.4" transform="rotate(45 24 8)" />
          <circle cx="12" cy="13" r="2.2" fill="#EBF4FA" stroke="#7BC4E2" strokeWidth="1.2" />
          <circle cx="16" cy="9" r="1.4" fill="#EBF4FA" stroke="#7BC4E2" strokeWidth="1" />
        </svg>
      );
    case 'teddy':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="10.5" cy="12" r="4" fill="#A06535" />
          <circle cx="25.5" cy="12" r="4" fill="#A06535" />
          <circle cx="18" cy="20" r="10" fill="#B87A4B" />
          <ellipse cx="18" cy="23.5" rx="4.2" ry="3.2" fill="#EDD2B2" />
          <circle cx="14.5" cy="18" r="1.3" fill="#264653" />
          <circle cx="21.5" cy="18" r="1.3" fill="#264653" />
          <circle cx="18" cy="22.5" r="1.5" fill="#3D2C1E" />
        </svg>
      );
    case 'ball':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="11" fill="#F4A261" stroke="#D96B52" strokeWidth="1.4" />
          <path d="M18 7a11 11 0 0 1 0 22M7 18h22" stroke="#FFFDF9" strokeWidth="2.2" />
          <circle cx="18" cy="18" r="3" fill="#2A9D8F" />
        </svg>
      );
    case 'drum':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="11.5" fill="#D4A024" stroke="#8C6D23" strokeWidth="2" />
          <circle cx="18" cy="18" r="5" fill="#F2C85B" stroke="#8C6D23" strokeWidth="1.6" />
        </svg>
      );
    default:
      return null;
  }
}

const COLOR_DOT_MAP: Array<[RegExp, string]> = [
  [/bilang red|benda merah/, '#D95D4C'],
  [/bilang blue|benda biru|cari biru/, '#4B82A8'],
];

function resolveArtForKey(rawLabel: string, color: string, size: number) {
  const key = rawLabel.toLowerCase();

  // Check exact color swatch steps first
  for (const [re, hex] of COLOR_DOT_MAP) {
    if (re.test(key)) {
      return (
        <span
          className="rounded-full border-4 border-white shadow-sm shrink-0"
          style={{ backgroundColor: hex, width: Math.max(28, size - 4), height: Math.max(28, size - 4) }}
          aria-hidden="true"
        />
      );
    }
  }

  // Exact priority phrases to avoid substring/theme collisions
  if (/es batu/.test(key)) return iconBadge(<Snowflake className="w-5 h-5" />, color, size);
  if (/kamar mandi/.test(key)) return iconBadge(<Bath className="w-5 h-5" />, color, size);
  if (/jam bulat|jam dinding/.test(key)) return iconBadge(<Clock className="w-5 h-5" />, color, size);
  if (/segitiga pizza|\bpizza\b/.test(key)) return <CustomMiniSvg kind="pizza" size={size} />;
  if (/segitiga atap|\bsegitiga\b/.test(key)) return iconBadge(<Triangle className="w-5 h-5" />, color, size);
  if (/kaus lumpur/.test(key)) return <CustomMiniSvg kind="mudshirt" size={size} />;
  if (/kaus kaki/.test(key)) return <CustomMiniSvg kind="sock" size={size} />;
  if (/jeruk nipis/.test(key)) return <CustomMiniSvg kind="lime" size={size} />;
  if (/tetes lemon|\blemon\b|\basam\b/.test(key)) return <CustomMiniSvg kind="lemon" size={size} />;
  if (/mangkuk sup|sendok sup|\bsup\b/.test(key)) return <CustomMiniSvg kind="soup" size={size} />;
  if (/sikat|gigi/.test(key)) return <CustomMiniSvg kind="toothbrush" size={size} />;
  if (/bantal|selimut/.test(key)) return <CustomMiniSvg kind="pillow" size={size} />;
  if (/pelangi/.test(key)) return <CustomMiniSvg kind="rainbow" size={size} />;
  if (/bulan|malam/.test(key)) return <CustomMiniSvg kind="crescent" size={size} />;
  if (/alarm/.test(key)) return iconBadge(<AlarmClock className="w-5 h-5" />, color, size);
  if (/colokan|listrik/.test(key)) return iconBadge(<Plug className="w-5 h-5" />, color, size);
  if (/petir/.test(key)) return iconBadge(<Zap className="w-5 h-5" />, color, size);
  if (/coba minum|\bhaus\b|\bminum air\b/.test(key)) return iconBadge(<Droplets className="w-5 h-5" />, color, size);
  if (/coba sentuh|sentuh tekstur/.test(key)) return iconBadge(<Hand className="w-5 h-5" />, color, size);
  if (/lempar sendok|\bsendok\b/.test(key)) return iconBadge(<Utensils className="w-5 h-5" />, color, size);
  if (/stetoskop|\bdokter\b/.test(key)) return iconBadge(<Stethoscope className="w-5 h-5" />, color, size);
  if (/\blumba-lumba\b/.test(key)) return <CustomMiniSvg kind="dolphin" size={size} />;
  if (/\bbayam\b/.test(key)) return <CustomMiniSvg kind="spinach" size={size} />;
  if (/\bayam\b/.test(key)) return <CustomMiniSvg kind="chicken" size={size} />;
  if (/\bkambing\b/.test(key)) return <CustomMiniSvg kind="goat" size={size} />;
  if (/\bkuda\b/.test(key)) return <CustomMiniSvg kind="horse" size={size} />;
  if (/\bcheetah\b/.test(key)) return <CustomMiniSvg kind="cheetah" size={size} />;
  if (/\bulat\b/.test(key)) return <CustomMiniSvg kind="caterpillar" size={size} />;
  if (/\bmangga\b/.test(key)) return <CustomMiniSvg kind="mango" size={size} />;
  if (/\bbelimbing\b/.test(key)) return <CustomMiniSvg kind="starfruit" size={size} />;
  if (/\bkurma\b/.test(key)) return <CustomMiniSvg kind="date" size={size} />;
  if (/\broti\b/.test(key)) return <CustomMiniSvg kind="bread" size={size} />;
  if (/\bsemut\b/.test(key)) return <CustomMiniSvg kind="ant" size={size} />;
  if (/\brusa\b/.test(key)) return <CustomMiniSvg kind="deer" size={size} />;
  if (/\bhelikopter\b/.test(key)) return <CustomMiniSvg kind="helicopter" size={size} />;
  if (/\bbecak\b/.test(key)) return <CustomMiniSvg kind="pedicab" size={size} />;
  if (/\bbiji\b/.test(key)) return iconBadge(<Sprout className="w-5 h-5" />, color, size);
  if (/\bteh\b/.test(key)) return <CustomMiniSvg kind="tea" size={size} />;
  if (/\bsabun\b/.test(key)) return <CustomMiniSvg kind="soap" size={size} />;
  if (/\bsepatu\b/.test(key)) return <CustomMiniSvg kind="shoe" size={size} />;
  if (/\bboneka\b/.test(key)) return <CustomMiniSvg kind="teddy" size={size} />;
  if (/\bbola\b|\broda\b/.test(key)) return <CustomMiniSvg kind="ball" size={size} />;
  if (/\bgong\b|\bdrum\b/.test(key)) return <CustomMiniSvg kind="drum" size={size} />;
  if (/\belang\b|\bburung\b/.test(key)) return <CustomMiniSvg kind="bird" size={size} />;
  if (/hitung 1-2-3|hitung bersama/.test(key)) return iconBadge(<Hash className="w-5 h-5" />, color, size);
  if (/bandingkan ukuran|ukur dengan tangan/.test(key)) return iconBadge(<Ruler className="w-5 h-5" />, color, size);
  if (/sebut bentuk/.test(key)) return iconBadge(<Blocks className="w-5 h-5" />, color, size);
  if (/sebut warna|muda atau tua/.test(key)) return iconBadge(<Palette className="w-5 h-5" />, color, size);
  if (/kembalikan rapi|susun rapi|dirapikan|beres/.test(key)) return iconBadge(<CircleCheck className="w-5 h-5" />, color, size);
  if (/kamar tidur|tidur|ngantuk/.test(key)) return iconBadge(<Bed className="w-5 h-5" />, color, size);

  // Direct PhonicsObjectArt matches
  const directObject: Array<[RegExp, ColorObjectKind]> = [
    [/\bapel\b|\bapple\b/, 'apple'],
    [/\bjeruk\b|\borange\b/, 'orange'],
    [/\bmatahari\b|\bsun\b/, 'sun'],
    [/\bdaun\b|\bbambu\b|\btanaman\b/, 'leaf'],
    [/\btetes\b|\bair\b|\bcuci\b|\bhujan\b|\bgerimis\b/, 'drop'],
    [/\banggur\b|\bgrape/, 'grapes'],
    [/\bbunga\b|\bflower\b/, 'flower'],
    [/\bbiskuit\b|\bkue\b|\bcookie\b/, 'cookie'],
    [/\btopi\b|\bhat\b/, 'hat'],
    [/\bawan\b|\bkapas\b|\bcloud\b/, 'cloud'],
    [/\bbatu\b|\bpebble\b/, 'pebble'],
    [/\bpayung\b|\bumbrella\b/, 'umbrella'],
    [/\bbintang\b|\bstar\b/, 'star'],
    [/\bpir\b|\bpear\b/, 'pear'],
  ];
  for (const [re, kind] of directObject) {
    if (re.test(key)) return <PhonicsObjectArt kind={kind} size={size} />;
  }

  // Bespoke custom mini-SVGs
  const customMap: Array<[RegExp, string]> = [
    [/\bkucing\b|\bcat\b/, 'cat'],
    [/\bsapi\b|\bcow\b/, 'cow'],
    [/\bbebek\b|\bduck\b/, 'duck'],
    [/\banjing\b|\bdog\b/, 'dog'],
    [/\bkelinci\b|\brabbit\b/, 'rabbit'],
    [/\bgajah\b|\belephant\b/, 'elephant'],
    [/\bpaus\b|\bwhale\b/, 'whale'],
    [/\bkatak\b|\bfrog\b/, 'frog'],
    [/\bsinga\b|\blion\b/, 'lion'],
    [/\bikan\b|\bfish\b/, 'fish'],
    [/\bpisang\b|\bbanana\b/, 'banana'],
    [/\bwortel\b|\bcarrot\b/, 'carrot'],
    [/\bsemangka\b/, 'watermelon'],
    [/\bgurita\b|\boctopus\b/, 'octopus'],
    [/\bkepiting\b|\bcrab\b/, 'crab'],
    [/\blebah\b|\bbee\b/, 'bee'],
    [/\bkupu/, 'butterfly'],
    [/\bjerapah\b|\bgiraffe\b/, 'giraffe'],
    [/\bkura/, 'turtle'],
    [/\bsiput\b/, 'snail'],
    [/\bbrokoli\b/, 'broccoli'],
    [/\bdomba\b|\bsheep\b/, 'sheep'],
    [/\bkeju\b/, 'cheese'],
    [/\bmadu\b/, 'honey'],
    [/\bbalon\b/, 'balloon'],
    [/\bpenguin\b/, 'penguin'],
  ];
  for (const [re, kind] of customMap) {
    if (re.test(key)) return <CustomMiniSvg kind={kind} size={size} />;
  }

  // Lucide icon badges for remaining concepts/actions/places/emotions
  const cls = 'w-5 h-5';
  if (/pesawat|\bpilot\b/.test(key)) return iconBadge(<PlaneIcon />, color, size);
  if (/mobil|\bsopir\b/.test(key)) return iconBadge(<Car className={cls} />, color, size);
  if (/\bbus\b/.test(key)) return iconBadge(<Bus className={cls} />, color, size);
  if (/kapal/.test(key)) return iconBadge(<Sailboat className={cls} />, color, size);
  if (/kereta/.test(key)) return iconBadge(<TrainFront className={cls} />, color, size);
  if (/sepeda/.test(key)) return iconBadge(<Bike className={cls} />, color, size);
  if (/laba-laba/.test(key)) return iconBadge(<Bug className={cls} />, color, size);
  if (/berburu|\bcari\b|bawa kemari|lihat sekitar/.test(key)) return iconBadge(<Search className={cls} />, color, size);
  if (/\bmata\b|lihat/.test(key)) return iconBadge(<Eye className={cls} />, color, size);
  if (/telinga|dengar/.test(key)) return iconBadge(<Ear className={cls} />, color, size);
  if (/kaki|langkah|jalan|sepatu|tumit/.test(key)) return iconBadge(<Footprints className={cls} />, color, size);
  if (/tangan|tepuk|\bhalo\b|\btos\b|jari|pergelangan|cubitan/.test(key)) return iconBadge(<Hand className={cls} />, color, size);
  if (/peluk|sayang|jantung/.test(key)) return iconBadge(<Heart className={cls} />, color, size);
  if (/hidung|cium|napas|angin|tiup/.test(key)) return iconBadge(<Wind className={cls} />, color, size);
  if (/koki|masak/.test(key)) return iconBadge(<ChefHat className={cls} />, color, size);
  if (/petani|sawah/.test(key)) return iconBadge(<Sprout className={cls} />, color, size);
  if (/guru|buku|baca|kertas/.test(key)) return iconBadge(<BookOpen className={cls} />, color, size);
  if (/kurir|surat|\bpos\b/.test(key)) return iconBadge(<Mail className={cls} />, color, size);
  if (/dapur|piring|mangkuk/.test(key)) return iconBadge(<Utensils className={cls} />, color, size);
  if (/handuk|\bmandi\b/.test(key)) return iconBadge(<Bath className={cls} />, color, size);
  if (/ruang tamu|sofa|kursi|meja/.test(key)) return iconBadge(<Sofa className={cls} />, color, size);
  if (/rumah|atap|garasi|teras/.test(key)) return iconBadge(<Home className={cls} />, color, size);
  if (/pohon|halaman|taman|kayu|hutan/.test(key)) return iconBadge(<Trees className={cls} />, color, size);
  if (/pintu/.test(key)) return iconBadge(<DoorClosed className={cls} />, color, size);
  if (/\bjam\b|waktu/.test(key)) return iconBadge(<Clock className={cls} />, color, size);
  if (/\bbel\b/.test(key)) return iconBadge(<Bell className={cls} />, color, size);
  if (/lampu/.test(key)) return iconBadge(<Lamp className={cls} />, color, size);
  if (/salju|dingin|kulkas/.test(key)) return iconBadge(<Snowflake className={cls} />, color, size);
  if (/panas|kompor/.test(key)) return iconBadge(<Flame className={cls} />, color, size);
  if (/\bcepat\b/.test(key)) return iconBadge(<Zap className={cls} />, color, size);
  if (/\btv\b|televisi/.test(key)) return iconBadge(<Tv className={cls} />, color, size);
  if (/kipas/.test(key)) return iconBadge(<Fan className={cls} />, color, size);
  if (/kacamata/.test(key)) return iconBadge(<Glasses className={cls} />, color, size);
  if (/baju|kaus|jaket/.test(key)) return iconBadge(<Shirt className={cls} />, color, size);
  if (/balok|kotak/.test(key)) return iconBadge(<Blocks className={cls} />, color, size);
  if (/maaf|tolong|ortu|ayah|bunda|berikan|terima kasih|thank/.test(key)) return iconBadge(<HeartHandshake className={cls} />, color, size);
  if (/senang|ceria|tenang|manis|ramah|lucu|bangga|tertawa|senyum|doa|favorit/.test(key)) return iconBadge(<Smile className={cls} />, color, size);
  if (/sedih|marah|takut|kaget|terkejut/.test(key)) return iconBadge(<Frown className={cls} />, color, size);
  if (/bulu/.test(key)) return iconBadge(<Feather className={cls} />, color, size);
  if (/bisik|pelan|lembut/.test(key)) return iconBadge(<Volume1 className={cls} />, color, size);
  if (/klakson|keras|ramai|suara|teriak|ketuk/.test(key)) return iconBadge(<Volume2 className={cls} />, color, size);
  if (/kecil|mini/.test(key)) return iconBadge(<Minimize2 className={cls} />, color, size);
  if (/tinggi|panjang|besar/.test(key)) return iconBadge(<Maximize2 className={cls} />, color, size);
  if (/aman|bijak/.test(key)) return iconBadge(<ShieldCheck className={cls} />, color, size);
  if (/awas|bahaya|ambil saja|boleh pegang|lempar|tinggal|pergi|diam|sendiri/.test(key)) return iconBadge(<ShieldAlert className={cls} />, color, size);
  if (/kancing/.test(key)) return iconBadge(<Disc className={cls} />, color, size);
  if (/lapar|permen/.test(key)) return <PhonicsObjectArt kind="cookie" size={size} />;
  if (/segar/.test(key)) return iconBadge(<Sparkles className={cls} />, color, size);
  if (/lambat/.test(key)) return iconBadge(<Timer className={cls} />, color, size);
  if (/piknik|belanja/.test(key)) return iconBadge(<ShoppingBag className={cls} />, color, size);
  if (/ayunan/.test(key)) return iconBadge(<Feather className={cls} />, color, size);
  if (/musik|konser|lagu|nada/.test(key)) return iconBadge(<Music className={cls} />, color, size);
  if (/warna|pelukis/.test(key)) return iconBadge(<Palette className={cls} />, color, size);
  if (/laut|ombak/.test(key)) return iconBadge(<Waves className={cls} />, color, size);
  if (/bantu|orang|teman/.test(key)) return iconBadge(<Users className={cls} />, color, size);
  if (/sakit/.test(key)) return iconBadge(<BriefcaseMedical className={cls} />, color, size);
  if (/suhu/.test(key)) return iconBadge(<Thermometer className={cls} />, color, size);
  if (/gunting/.test(key)) return iconBadge(<Scissors className={cls} />, color, size);
  if (/cerah|terang|selamat pagi/.test(key)) return iconBadge(<SunMedium className={cls} />, color, size);
  if (/lompat|putar|goyang|miring|bahu|geleng|regang|jongkok|gerak|main|lari|beku|cair|berat|fokus|buka|tutup|duduk|berdiri|turun|naik|meraih|raih|sebut/.test(key)) {
    return iconBadge(<Activity className={cls} />, color, size);
  }
  if (/gerimis|hujan/.test(key)) return iconBadge(<CloudRain className={cls} />, color, size);
  return null;
}

function PlaneIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
    </svg>
  );
}

function iconBadge(icon: React.ReactNode, color: string, size: number) {
  return (
    <span
      className="rounded-2xl text-white flex items-center justify-center shrink-0"
      style={{ backgroundColor: color, width: size, height: size }}
      aria-hidden="true"
    >
      {icon}
    </span>
  );
}

export function GameElementArt({
  label,
  fallbackLabel,
  color = '#2A9D8F',
  objectKind,
  size = 34,
}: GameElementArtProps) {
  if (objectKind) {
    return <PhonicsObjectArt kind={objectKind} size={size} />;
  }

  const primary = resolveArtForKey(label, color, size);
  if (primary) return primary;

  if (fallbackLabel) {
    const fb = resolveArtForKey(fallbackLabel, color, size);
    if (fb) return fb;
  }

  return iconBadge(<Gamepad2 className="w-5 h-5" />, color, size);
}
