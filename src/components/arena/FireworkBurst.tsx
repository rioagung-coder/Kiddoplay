import type { CSSProperties } from 'react';

interface FireworkBurstProps {
  /** Increment this counter each time a correct answer should trigger a fresh burst. */
  burstId: number;
}

interface BurstCluster {
  id: string;
  left: string;
  top: string;
  delayMs: number;
  ringSize: number;
  ringColor: string;
  sparks: Array<{
    angle: number;
    dist: number;
    color: string;
    size: number;
    shape: 'dot' | 'ray';
  }>;
}

const PALETTE = ['#2A9D8F', '#E9C46A', '#F4A261', '#E76F51', '#5E9AC2', '#E07A9A'];

function createCluster(
  id: string,
  left: string,
  top: string,
  delayMs: number,
  ringSize: number,
  ringColor: string,
  count: number,
  baseDist: number,
  colorOffset: number
): BurstCluster {
  const sparks = Array.from({ length: count }, (_, idx) => {
    const angle = Math.round((360 / count) * idx + (idx % 2 === 0 ? 0 : 6));
    const dist = baseDist + (idx % 3) * 12;
    const color = PALETTE[(idx + colorOffset) % PALETTE.length];
    const shape: 'dot' | 'ray' = idx % 2 === 0 ? 'ray' : 'dot';
    const size = shape === 'ray' ? 11 : 7;
    return { angle, dist, color, size, shape };
  });

  return { id, left, top, delayMs, ringSize, ringColor, sparks };
}

const CLUSTERS: BurstCluster[] = [
  createCluster('center', '50%', '34%', 0, 118, '#E9C46A', 14, 52, 0),
  createCluster('left', '22%', '26%', 150, 86, '#2A9D8F', 10, 38, 2),
  createCluster('right', '78%', '28%', 260, 88, '#F4A261', 10, 40, 4),
];

const STARS = [
  { id: 's1', left: '50%', top: '34%', size: 22, color: '#E9C46A', delayMs: 20 },
  { id: 's2', left: '22%', top: '26%', size: 16, color: '#2A9D8F', delayMs: 170 },
  { id: 's3', left: '78%', top: '28%', size: 17, color: '#E76F51', delayMs: 280 },
  { id: 's4', left: '37%', top: '18%', size: 13, color: '#F4A261', delayMs: 210 },
  { id: 's5', left: '64%', top: '20%', size: 13, color: '#5E9AC2', delayMs: 320 },
];

export function FireworkBurst({ burstId }: FireworkBurstProps) {
  if (burstId <= 0) return null;

  return (
    <div
      key={burstId}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-3xl"
    >
      {CLUSTERS.map((cluster) => (
        <div
          key={cluster.id}
          className="absolute"
          style={{ left: cluster.left, top: cluster.top }}
        >
          {/* Soft expanding glow ring */}
          <span
            className="animate-fw-ring absolute block rounded-full border-2"
            style={
              {
                width: cluster.ringSize,
                height: cluster.ringSize,
                borderColor: cluster.ringColor,
                '--fw-delay': `${cluster.delayMs}ms`,
              } as CSSProperties
            }
          />

          {/* Radiating firework sparks */}
          {cluster.sparks.map((spark, idx) => (
            <span
              key={idx}
              className="animate-fw-spark absolute block rounded-full"
              style={
                {
                  width: spark.shape === 'ray' ? 4 : spark.size,
                  height: spark.shape === 'ray' ? spark.size : spark.size,
                  backgroundColor: spark.color,
                  boxShadow: `0 0 6px ${spark.color}66`,
                  '--fw-angle': `${spark.angle}deg`,
                  '--fw-dist': `${spark.dist}px`,
                  '--fw-delay': `${cluster.delayMs + (idx % 3) * 28}ms`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      ))}

      {/* Gentle twinkling 4-point stars */}
      {STARS.map((star) => (
        <svg
          key={star.id}
          width={star.size}
          height={star.size}
          viewBox="0 0 24 24"
          fill="none"
          className="animate-fw-star absolute"
          style={
            {
              left: star.left,
              top: star.top,
              '--fw-delay': `${star.delayMs}ms`,
            } as CSSProperties
          }
        >
          <path
            d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z"
            fill={star.color}
          />
        </svg>
      ))}
    </div>
  );
}
