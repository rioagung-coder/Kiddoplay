import type { ColorObjectKind } from '../../data/arenaData';
import { IllustratedIconTile, type IllustratedIconId } from './IllustratedIconTile';

interface PhonicsObjectArtProps {
  kind: ColorObjectKind;
  size?: number;
  colorOverride?: string;
}

const KIND_TO_ILLUSTRATION: Record<ColorObjectKind, IllustratedIconId> = {
  apple: 'apple',
  orange: 'orange',
  sun: 'sun',
  leaf: 'leaf',
  drop: 'drop',
  grapes: 'grapes',
  flower: 'flower',
  cookie: 'cookie',
  hat: 'hat',
  cloud: 'cloud',
  pebble: 'pebble',
  umbrella: 'umbrella',
  star: 'star',
  pear: 'pear',
};

export function PhonicsObjectArt({ kind, size = 34 }: PhonicsObjectArtProps) {
  return <IllustratedIconTile id={KIND_TO_ILLUSTRATION[kind]} size={size} />;
}

interface CountableObjectsProps {
  kind: ColorObjectKind;
  count: number;
}

export function CountableObjects({ kind, count }: CountableObjectsProps) {
  const iconSize = count <= 3 ? 44 : count <= 6 ? 34 : 28;
  return (
    <div
      className="flex flex-wrap items-center justify-center gap-1.5 min-h-[46px]"
      aria-label={`${count} objek`}
    >
      {Array.from({ length: count }).map((_, i) => (
        <PhonicsObjectArt key={i} kind={kind} size={iconSize} />
      ))}
    </div>
  );
}
