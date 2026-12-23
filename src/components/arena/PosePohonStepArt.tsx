interface PosePohonStepArtProps {
  stepTitle: string;
}

const SKIN = '#F3C39E';
const SKIN_SHADE = '#E3AA82';
const HAIR = '#3B2820';
const SHIRT = '#72B7AB';
const SHIRT_DARK = '#2A9D8F';
const PANTS = '#264653';
const CHEEK = '#E88C84';

function ChildHead({
  cx = 90,
  cy = 44,
  eyes = 'open',
  smile = 'wide',
}: {
  cx?: number;
  cy?: number;
  eyes?: 'open' | 'closed';
  smile?: 'wide' | 'soft';
}) {
  return (
    <g transform={`translate(${cx} ${cy})`}>
      {/* Hair back */}
      <path
        d="M-19 2 C-22 -16 -10 -24 0 -24 C10 -24 22 -16 19 2 C21 8 18 14 14 14 L-14 14 C-18 14 -21 8 -19 2 Z"
        fill={HAIR}
      />
      {/* Ears */}
      <circle cx="-17" cy="2" r="4" fill={SKIN_SHADE} />
      <circle cx="17" cy="2" r="4" fill={SKIN_SHADE} />
      {/* Face */}
      <ellipse cx="0" cy="2" rx="16.5" ry="15" fill={SKIN} />
      {/* Bangs */}
      <path
        d="M-16 -2 C-12 -16 12 -16 16 -2 C10 -9 4 -8 -2 -4 C-6 -8 -11 -7 -16 -2 Z"
        fill={HAIR}
      />
      {/* Eyes */}
      {eyes === 'closed' ? (
        <>
          <path d="M-9 2 Q-6 5 -3 2" stroke="#264653" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M3 2 Q6 5 9 2" stroke="#264653" strokeWidth="2" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <circle cx="-6" cy="2" r="2.1" fill="#264653" />
          <circle cx="-5.3" cy="1.2" r="0.7" fill="#FFFFFF" />
          <circle cx="6" cy="2" r="2.1" fill="#264653" />
          <circle cx="6.7" cy="1.2" r="0.7" fill="#FFFFFF" />
        </>
      )}
      {/* Cheeks */}
      <ellipse cx="-10.5" cy="7" rx="3.2" ry="2" fill={CHEEK} opacity="0.55" />
      <ellipse cx="10.5" cy="7" rx="3.2" ry="2" fill={CHEEK} opacity="0.55" />
      {/* Smile */}
      {smile === 'wide' ? (
        <path d="M-5 8 Q0 13 5 8" stroke="#264653" strokeWidth="2" strokeLinecap="round" fill="none" />
      ) : (
        <path d="M-4 8.5 Q0 11 4 8.5" stroke="#264653" strokeWidth="1.9" strokeLinecap="round" fill="none" />
      )}
    </g>
  );
}

function MatFloor({ y = 132 }: { y?: number }) {
  return (
    <g>
      <rect x="24" y={y} width="132" height="10" rx="5" fill="#F2E4CE" stroke="#E0CAA8" strokeWidth="1.5" />
      <line x1="36" y1={y + 5} x2="144" y2={y + 5} stroke="#DFC7A2" strokeWidth="1.5" strokeDasharray="6 5" />
    </g>
  );
}

function SoftBackdrop({ tint = '#ECF7F3' }: { tint?: string }) {
  return (
    <g>
      <rect x="0" y="0" width="180" height="156" rx="22" fill={tint} />
      <circle cx="28" cy="28" r="18" fill="#FFFFFF" opacity="0.55" />
      <circle cx="152" cy="36" r="14" fill="#E9C46A" opacity="0.18" />
      <ellipse cx="156" cy="118" rx="10" ry="18" transform="rotate(-18 156 118)" fill="#8FC5B8" opacity="0.35" />
      <ellipse cx="22" cy="116" rx="9" ry="16" transform="rotate(20 22 116)" fill="#8FC5B8" opacity="0.32" />
    </g>
  );
}

function SmallLeaf({ x, y, rot = 0, color = '#5EB06B' }: { x: number; y: number; rot?: number; color?: string }) {
  return (
    <ellipse
      cx={x}
      cy={y}
      rx="6"
      ry="3.2"
      transform={`rotate(${rot} ${x} ${y})`}
      fill={color}
      opacity="0.9"
    />
  );
}

export function PosePohonStepArt({ stepTitle }: PosePohonStepArtProps) {
  const key = stepTitle.toLowerCase();

  const renderPose = () => {
    // 1. Akar Kuat — berdiri tegak, tempel kedua kaki di lantai
    if (key.includes('akar kuat')) {
      return (
        <g>
          <SoftBackdrop tint="#EAF5F0" />
          <MatFloor />
          {/* Grounding root arrows */}
          <g stroke="#2A9D8F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M74 142 L74 148 M70 145 L74 149 L78 145" />
            <path d="M106 142 L106 148 M102 145 L106 149 L110 145" />
          </g>
          {/* Legs firmly planted */}
          <rect x="76" y="96" width="11" height="36" rx="5.5" fill={PANTS} />
          <rect x="93" y="96" width="11" height="36" rx="5.5" fill={PANTS} />
          <ellipse cx="78" cy="133" rx="8" ry="4" fill={SKIN} />
          <ellipse cx="102" cy="133" rx="8" ry="4" fill={SKIN} />
          {/* Arms relaxed at sides */}
          <path d="M72 64 L62 94" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
          <path d="M108 64 L118 94" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
          {/* Tunic */}
          <path d="M71 61 Q90 56 109 61 L112 100 L68 100 Z" fill={SHIRT} />
          <path d="M78 61 Q90 66 102 61" stroke="#E9C46A" strokeWidth="3" fill="none" strokeLinecap="round" />
          <ChildHead cx={90} cy={41} />
        </g>
      );
    }

    // 2. Cabang Tinggi — angkat kaki kiri & kedua tangan ke atas
    if (key.includes('cabang tinggi')) {
      return (
        <g>
          <SoftBackdrop tint="#ECF7F2" />
          <MatFloor />
          {/* Raised tree-branch arms */}
          <path d="M72 64 L54 28" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
          <path d="M108 64 L126 28" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
          <circle cx="52" cy="25" r="5" fill={SKIN} />
          <circle cx="128" cy="25" r="5" fill={SKIN} />
          {/* Tiny leaves on raised branch hands */}
          <SmallLeaf x={44} y={20} rot={-32} />
          <SmallLeaf x={57} y={14} rot={24} color="#84B84D" />
          <SmallLeaf x={136} y={20} rot={32} />
          <SmallLeaf x={123} y={14} rot={-24} color="#84B84D" />
          {/* Standing leg (left viewer side) + bent tree leg (right viewer side) */}
          <rect x="81" y="96" width="11" height="36" rx="5.5" fill={PANTS} />
          <ellipse cx="86" cy="133" rx="8.5" ry="4" fill={SKIN} />
          <path d="M98 98 L116 107 L95 117" stroke={PANTS} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <ellipse cx="94" cy="117" rx="5.5" ry="4.2" fill={SKIN} />
          {/* Tunic */}
          <path d="M71 61 Q90 56 109 61 L112 99 L68 99 Z" fill={SHIRT} />
          <path d="M78 61 Q90 66 102 61" stroke="#E9C46A" strokeWidth="3" fill="none" strokeLinecap="round" />
          <ChildHead cx={90} cy={41} />
        </g>
      );
    }

    // 3. Ganti Kaki — mirror tree pose (raise opposite leg)
    if (key.includes('ganti kaki')) {
      return (
        <g>
          <SoftBackdrop tint="#EAF6F5" />
          <MatFloor />
          {/* Swap indicator curved arrow */}
          <path d="M126 106 Q142 106 142 118 Q142 126 130 126" stroke="#F4A261" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M133 122 L128 126 L133 130" stroke="#F4A261" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Raised arms */}
          <path d="M72 64 L54 28" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
          <path d="M108 64 L126 28" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
          <SmallLeaf x={45} y={21} rot={-28} />
          <SmallLeaf x={135} y={21} rot={28} color="#84B84D" />
          {/* Standing leg (right viewer side) + bent tree leg (left viewer side) */}
          <rect x="88" y="96" width="11" height="36" rx="5.5" fill={PANTS} />
          <ellipse cx="94" cy="133" rx="8.5" ry="4" fill={SKIN} />
          <path d="M82 98 L64 107 L85 117" stroke={PANTS} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <ellipse cx="86" cy="117" rx="5.5" ry="4.2" fill={SKIN} />
          {/* Tunic */}
          <path d="M71 61 Q90 56 109 61 L112 99 L68 99 Z" fill={SHIRT} />
          <path d="M78 61 Q90 66 102 61" stroke="#F4A261" strokeWidth="3" fill="none" strokeLinecap="round" />
          <ChildHead cx={90} cy={41} />
        </g>
      );
    }

    // 4. Daun Bergoyang — wiggling raised fingers with fluttering leaves
    if (key.includes('daun bergoyang')) {
      return (
        <g>
          <SoftBackdrop tint="#EFF7E6" />
          <MatFloor />
          {/* Fluttering leaves & gentle motion curves */}
          <SmallLeaf x={32} y={32} rot={-25} color="#5EB06B" />
          <SmallLeaf x={46} y={14} rot={18} color="#84B84D" />
          <SmallLeaf x={148} y={34} rot={28} color="#5EB06B" />
          <SmallLeaf x={134} y={14} rot={-18} color="#84B84D" />
          <SmallLeaf x={28} y={62} rot={-40} color="#A6CF7A" />
          <SmallLeaf x={152} y={64} rot={42} color="#A6CF7A" />
          <path d="M36 42 Q42 48 36 54" stroke="#84B84D" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M144 42 Q138 48 144 54" stroke="#84B84D" strokeWidth="2" strokeLinecap="round" fill="none" />
          {/* Wiggling arms */}
          <path d="M72 64 L52 38" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
          <path d="M108 64 L128 38" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
          {/* Spread wiggling fingers */}
          <g stroke={SKIN} strokeWidth="2.8" strokeLinecap="round">
            <line x1="50" y1="36" x2="42" y2="29" /><line x1="52" y1="34" x2="49" y2="24" /><line x1="55" y1="35" x2="57" y2="26" />
            <line x1="130" y1="36" x2="138" y2="29" /><line x1="128" y1="34" x2="131" y2="24" /><line x1="125" y1="35" x2="123" y2="26" />
          </g>
          {/* Legs */}
          <rect x="76" y="96" width="11" height="36" rx="5.5" fill={PANTS} />
          <rect x="93" y="96" width="11" height="36" rx="5.5" fill={PANTS} />
          <ellipse cx="78" cy="133" rx="8" ry="4" fill={SKIN} />
          <ellipse cx="102" cy="133" rx="8" ry="4" fill={SKIN} />
          {/* Tunic */}
          <path d="M71 61 Q90 56 109 61 L112 99 L68 99 Z" fill={SHIRT} />
          <path d="M78 61 Q90 66 102 61" stroke="#E9C46A" strokeWidth="3" fill="none" strokeLinecap="round" />
          <ChildHead cx={90} cy={41} />
        </g>
      );
    }

    // 5. Pohon Tinggi — tiptoes + hands reaching extra high
    if (key.includes('pohon tinggi')) {
      return (
        <g>
          <SoftBackdrop tint="#FEF7E6" />
          <MatFloor y={136} />
          {/* Upward stretch arrows */}
          <g stroke="#E9A825" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M90 12 L90 4 M86 8 L90 4 L94 8" />
            <path d="M58 134 L58 124 M54 128 L58 124 L62 128" />
            <path d="M122 134 L122 124 M118 128 L122 124 L126 128" />
          </g>
          {/* Arms stretched super straight high */}
          <path d="M74 56 L70 16" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
          <path d="M106 56 L110 16" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
          {/* Legs on tiptoes */}
          <rect x="77" y="88" width="10.5" height="39" rx="5.2" fill={PANTS} />
          <rect x="92.5" y="88" width="10.5" height="39" rx="5.2" fill={PANTS} />
          {/* Angled tiptoe feet */}
          <ellipse cx="80" cy="131" rx="6" ry="3.8" transform="rotate(28 80 131)" fill={SKIN} />
          <ellipse cx="100" cy="131" rx="6" ry="3.8" transform="rotate(-28 100 131)" fill={SKIN} />
          {/* Tunic lifted slightly higher */}
          <path d="M72 55 Q90 50 108 55 L111 92 L69 92 Z" fill={SHIRT} />
          <path d="M79 55 Q90 60 101 55" stroke="#E9C46A" strokeWidth="3" fill="none" strokeLinecap="round" />
          <ChildHead cx={90} cy={35} />
        </g>
      );
    }

    // 6. Pohon Kecil — crouching small like a sprouting seed
    if (key.includes('pohon kecil')) {
      return (
        <g>
          <SoftBackdrop tint="#EDF6EA" />
          <MatFloor />
          {/* Cute green sprout popping gently above head */}
          <path d="M90 66 L90 48" stroke="#5EB06B" strokeWidth="3" strokeLinecap="round" />
          <path d="M90 54 Q76 42 74 56 Q84 60 90 54 Z" fill="#84B84D" />
          <path d="M90 54 Q104 42 106 56 Q96 60 90 54 Z" fill="#5EB06B" />
          {/* Downward tuck arrows */}
          <path d="M46 72 L46 86 M42 82 L46 86 L50 82" stroke="#2A9D8F" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M134 72 L134 86 M130 82 L134 86 L138 82" stroke="#2A9D8F" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Tucked crouched legs */}
          <ellipse cx="90" cy="118" rx="30" ry="15" fill={PANTS} />
          <ellipse cx="78" cy="131" rx="8" ry="4.5" fill={SKIN} />
          <ellipse cx="102" cy="131" rx="8" ry="4.5" fill={SKIN} />
          {/* Rounded crouched back */}
          <ellipse cx="90" cy="102" rx="28" ry="20" fill={SHIRT} />
          {/* Arms hugging knees */}
          <path d="M68 100 Q72 118 86 118" stroke={SKIN} strokeWidth="8.5" strokeLinecap="round" fill="none" />
          <path d="M112 100 Q108 118 94 118" stroke={SKIN} strokeWidth="8.5" strokeLinecap="round" fill="none" />
          <ChildHead cx={90} cy={80} smile="soft" />
        </g>
      );
    }

    // 7. Mekar Kembali — standing tall opening arms wide
    if (key.includes('mekar kembali')) {
      return (
        <g>
          <SoftBackdrop tint="#FDF3EA" />
          <MatFloor />
          {/* Wide open blooming sparkle arcs */}
          <path d="M24 66 L14 66 M19 61 L14 66 L19 71" stroke="#F4A261" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M156 66 L166 66 M161 61 L166 66 L161 71" stroke="#F4A261" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="38" cy="40" r="3.5" fill="#E9C46A" />
          <circle cx="142" cy="40" r="3.5" fill="#E07A9A" />
          <circle cx="90" cy="14" r="3" fill="#2A9D8F" />
          {/* Wide open arms */}
          <path d="M70 66 L34 62" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
          <path d="M110 66 L146 62" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
          {/* Legs */}
          <rect x="75" y="96" width="11" height="36" rx="5.5" fill={PANTS} />
          <rect x="94" y="96" width="11" height="36" rx="5.5" fill={PANTS} />
          <ellipse cx="77" cy="133" rx="8" ry="4" fill={SKIN} />
          <ellipse cx="103" cy="133" rx="8" ry="4" fill={SKIN} />
          {/* Tunic */}
          <path d="M71 61 Q90 56 109 61 L112 99 L68 99 Z" fill={SHIRT} />
          <path d="M78 61 Q90 66 102 61" stroke="#E07A9A" strokeWidth="3" fill="none" strokeLinecap="round" />
          <ChildHead cx={90} cy={41} />
        </g>
      );
    }

    // 8. Dengar Angin — closed eyes peaceful listening to breath
    if (key.includes('dengar angin')) {
      return (
        <g>
          <SoftBackdrop tint="#EBF4F9" />
          <MatFloor />
          {/* Gentle breeze / breath wave lines */}
          <g stroke="#7BC4E2" strokeWidth="2.5" strokeLinecap="round" fill="none">
            <path d="M22 44 Q34 38 46 44 Q54 48 60 44" />
            <path d="M16 58 Q30 52 42 58" />
            <path d="M120 44 Q132 38 144 44 Q154 48 162 44" />
            <path d="M134 58 Q148 52 162 58" />
          </g>
          {/* Legs */}
          <rect x="76" y="96" width="11" height="36" rx="5.5" fill={PANTS} />
          <rect x="93" y="96" width="11" height="36" rx="5.5" fill={PANTS} />
          <ellipse cx="78" cy="133" rx="8" ry="4" fill={SKIN} />
          <ellipse cx="102" cy="133" rx="8" ry="4" fill={SKIN} />
          {/* Tunic */}
          <path d="M71 61 Q90 56 109 61 L112 99 L68 99 Z" fill={SHIRT} />
          {/* Hands gently resting over heart */}
          <path d="M71 65 Q70 84 86 78" stroke={SKIN} strokeWidth="8.5" strokeLinecap="round" fill="none" />
          <path d="M109 65 Q110 84 94 78" stroke={SKIN} strokeWidth="8.5" strokeLinecap="round" fill="none" />
          <path d="M90 83 C84 78 83 73 87 71 C89 70 90 72 90 73 C90 72 91 70 93 71 C97 73 96 78 90 83 Z" fill="#E07A9A" opacity="0.85" />
          <ChildHead cx={90} cy={41} eyes="closed" smile="soft" />
        </g>
      );
    }

    // 9. Tepuk Bahu — proud self-pat on shoulders
    if (key.includes('tepuk bahu')) {
      return (
        <g>
          <SoftBackdrop tint="#FEF4F2" />
          <MatFloor />
          {/* Tiny proud stars & pat sparkles */}
          <g fill="#E9C46A">
            <path d="M52 28 L55 35 L62 35 L56 39 L58 46 L52 42 L46 46 L48 39 L42 35 L49 35 Z" />
            <path d="M128 28 L131 35 L138 35 L132 39 L134 46 L128 42 L122 46 L124 39 L118 35 L125 35 Z" />
          </g>
          {/* Legs */}
          <rect x="76" y="96" width="11" height="36" rx="5.5" fill={PANTS} />
          <rect x="93" y="96" width="11" height="36" rx="5.5" fill={PANTS} />
          <ellipse cx="78" cy="133" rx="8" ry="4" fill={SKIN} />
          <ellipse cx="102" cy="133" rx="8" ry="4" fill={SKIN} />
          {/* Tunic */}
          <path d="M71 61 Q90 56 109 61 L112 99 L68 99 Z" fill={SHIRT} />
          {/* Arms crossed gently patting own shoulders */}
          <path d="M70 67 Q74 86 106 66" stroke={SKIN_SHADE} strokeWidth="8.5" strokeLinecap="round" fill="none" />
          <path d="M110 67 Q106 86 74 66" stroke={SKIN} strokeWidth="8.5" strokeLinecap="round" fill="none" />
          <circle cx="73" cy="64" r="4.5" fill={SKIN} />
          <circle cx="107" cy="64" r="4.5" fill={SKIN_SHADE} />
          {/* Tap lines at shoulders */}
          <path d="M62 56 Q66 52 70 55" stroke="#F4A261" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M118 56 Q114 52 110 55" stroke="#F4A261" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <ChildHead cx={90} cy={41} />
        </g>
      );
    }

    // 10. Angin Berhembus — swaying arms gently left & right
    return (
      <g>
        <SoftBackdrop tint="#EAF4F2" />
        <MatFloor />
        {/* Sway arcs left & right */}
        <path d="M36 26 Q66 10 92 14" stroke="#2A9D8F" strokeWidth="2.4" strokeDasharray="4 4" strokeLinecap="round" fill="none" />
        <path d="M40 20 L34 26 L42 29" stroke="#2A9D8F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M144 30 Q124 14 98 14" stroke="#2A9D8F" strokeWidth="2.4" strokeDasharray="4 4" strokeLinecap="round" fill="none" />
        <path d="M140 23 L146 30 L138 32" stroke="#2A9D8F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {/* Gentle swaying leaves */}
        <SmallLeaf x={32} y={56} rot={-32} color="#5EB06B" />
        <SmallLeaf x={148} y={58} rot={18} color="#84B84D" />
        {/* Legs grounded */}
        <rect x="76" y="96" width="11" height="36" rx="5.5" fill={PANTS} />
        <rect x="93" y="96" width="11" height="36" rx="5.5" fill={PANTS} />
        <ellipse cx="78" cy="133" rx="8" ry="4" fill={SKIN} />
        <ellipse cx="102" cy="133" rx="8" ry="4" fill={SKIN} />
        {/* Gently tilted upper body + swaying arms */}
        <g transform="rotate(-10 90 96)">
          <path d="M72 64 L54 28" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
          <path d="M108 64 L126 28" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
          <path d="M71 61 Q90 56 109 61 L112 99 L68 99 Z" fill={SHIRT} />
          <path d="M78 61 Q90 66 102 61" stroke={SHIRT_DARK} strokeWidth="3" fill="none" strokeLinecap="round" />
          <ChildHead cx={90} cy={41} />
        </g>
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 180 156"
      className="w-44 h-38 mx-auto rounded-3xl border border-[#CBE4DC] bg-[#ECF7F3] shadow-xs"
      role="img"
      aria-label={`Ilustrasi gerakan ${stepTitle}`}
    >
      {renderPose()}
    </svg>
  );
}
