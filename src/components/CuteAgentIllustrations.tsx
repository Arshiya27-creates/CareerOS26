import React from 'react';

export const CareerOSRocketLogo: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="cos-rocket-grad" x1="12" y1="52" x2="54" y2="10" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6366F1" />
        <stop offset="55%" stopColor="#8B5CF6" />
        <stop offset="100%" stopColor="#38BDF8" />
      </linearGradient>
      <linearGradient id="cos-wing-grad" x1="10" y1="40" x2="40" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#818CF8" />
        <stop offset="100%" stopColor="#C4B5FD" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="28" fill="#EEF2FF" />
    <path
      d="M47.5 16.5C37.5 16.5 27.5 22.5 21 31.5L15 33.5L22.5 41L24.5 48.5L32.5 42.5C41.5 36 47.5 26 47.5 16.5Z"
      fill="url(#cos-rocket-grad)"
    />
    <path d="M16 40L11 49L20 44L16 40Z" fill="#60A5FA" />
    <path d="M24 31L18 27L22 35L24 31Z" fill="url(#cos-wing-grad)" />
    <path d="M33 40L37 46L29 42L33 40Z" fill="url(#cos-wing-grad)" />
    <circle cx="36.5" cy="27.5" r="4.5" fill="white" fillOpacity="0.92" />
    <path d="M36.5 24.5L37.4 26.6L39.5 27.5L37.4 28.4L36.5 30.5L35.6 28.4L33.5 27.5L35.6 26.6L36.5 24.5Z" fill="#6D5DF6" />
  </svg>
);

export type MascotMood = 'happy' | 'waving' | 'thinking' | 'speaking';

export const CuteRobotAgent: React.FC<{
  className?: string;
  mood?: MascotMood;
  animate?: boolean;
}> = ({ className = 'w-36 h-36', mood = 'happy', animate = true }) => {
  const uid = React.useId().replace(/:/g, '');
  const glowId = `robot-glow-${uid}`;
  const shellId = `robot-shell-${uid}`;
  const visorId = `robot-visor-${uid}`;
  const accentId = `robot-accent-${uid}`;
  const cyanId = `robot-cyan-${uid}`;
  const icyId = `robot-icy-${uid}`;

  const isWaving = mood === 'waving';
  const isThinking = mood === 'thinking';
  const isSpeaking = mood === 'speaking';

  return (
    <svg
      viewBox="0 0 180 190"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} ${animate ? 'careeros-mascot-float' : ''}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.65" />
          <stop offset="55%" stopColor="#C4B5FD" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#A5B4FC" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={shellId} x1="40" y1="25" x2="140" y2="155" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="58%" stopColor="#EFF6FF" />
          <stop offset="100%" stopColor="#DDD6FE" />
        </linearGradient>
        <linearGradient id={icyId} x1="40" y1="40" x2="140" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#C4B5FD" />
        </linearGradient>
        <linearGradient id={visorId} x1="54" y1="54" x2="126" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E1B4B" />
          <stop offset="100%" stopColor="#312E81" />
        </linearGradient>
        <linearGradient id={accentId} x1="30" y1="50" x2="150" y2="130" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#A78BFA" />
        </linearGradient>
        <linearGradient id={cyanId} x1="65" y1="70" x2="115" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>

      {/* Soft shadow / icy-lavender halo */}
      <ellipse cx="90" cy="171" rx="46" ry="10" fill="#818CF8" fillOpacity="0.2" />
      <circle cx="90" cy="88" r="70" fill={`url(#${glowId})`} />

      {/* Top antenna */}
      <rect x="87" y="18" width="6" height="14" rx="3" fill="#A5B4FC" />
      <g className={animate && (isThinking || isSpeaking) ? 'careeros-mascot-antenna' : ''}>
        <circle
          cx="90"
          cy="15"
          r="7.5"
          fill={isThinking ? '#C4B5FD' : '#67E8F9'}
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />
      </g>

      {/* Left arm (animated wave when waving) */}
      <g
        transform="rotate(-24 44 126)"
        className={animate && isWaving ? 'careeros-mascot-wave' : ''}
      >
        <rect
          x="26"
          y="96"
          width="16"
          height="36"
          rx="8"
          fill={`url(#${shellId})`}
          stroke="#C7D2FE"
          strokeWidth="2"
        />
        <circle cx="34" cy="94" r="9" fill="#E0F2FE" stroke="#A5B4FC" strokeWidth="2" />
      </g>

      {/* Right arm */}
      <g transform={isThinking ? 'rotate(-16 136 126)' : 'rotate(14 136 128)'}>
        <rect
          x="136"
          y="114"
          width="16"
          height="32"
          rx="8"
          fill={`url(#${shellId})`}
          stroke="#C7D2FE"
          strokeWidth="2"
        />
        <circle cx="144" cy="146" r="8" fill="#E0F2FE" stroke="#A5B4FC" strokeWidth="2" />
      </g>

      {/* Body */}
      <rect
        x="58"
        y="115"
        width="64"
        height="46"
        rx="22"
        fill={`url(#${shellId})`}
        stroke="#C7D2FE"
        strokeWidth="2"
      />
      {/* Chest core */}
      <circle
        cx="90"
        cy="138"
        r="13.5"
        fill={`url(#${icyId})`}
        stroke="#FFFFFF"
        strokeWidth="1.5"
        className={animate && (isSpeaking || isThinking) ? 'careeros-mascot-antenna' : ''}
      />
      <path
        d="M90 130L92.5 135.5L98 138L92.5 140.5L90 146L87.5 140.5L82 138L87.5 135.5L90 130Z"
        fill="#6C5DF6"
      />

      {/* Little feet */}
      <rect x="65" y="154" width="18" height="12" rx="6" fill="#A5B4FC" />
      <rect x="97" y="154" width="18" height="12" rx="6" fill="#A5B4FC" />

      {/* Headphones */}
      <rect x="33" y="62" width="14" height="34" rx="7" fill={`url(#${accentId})`} stroke="#FFFFFF" strokeWidth="2" />
      <rect x="133" y="62" width="14" height="34" rx="7" fill={`url(#${accentId})`} stroke="#FFFFFF" strokeWidth="2" />
      <path d="M44 65C44 40 136 40 136 65" stroke="#A5B4FC" strokeWidth="5" strokeLinecap="round" />

      {/* Head */}
      <rect
        x="42"
        y="34"
        width="96"
        height="78"
        rx="34"
        fill={`url(#${shellId})`}
        stroke="#FFFFFF"
        strokeWidth="3"
      />

      {/* Dark glowing visor */}
      <rect x="52" y="48" width="76" height="50" rx="22" fill={`url(#${visorId})`} />
      {/* Visor reflection */}
      <path d="M62 55C70 52 84 52 94 54" stroke="#FFFFFF" strokeOpacity="0.24" strokeWidth="3" strokeLinecap="round" />

      {/* Expressive glowing cyan eyes */}
      <g className={animate && !isThinking ? 'careeros-mascot-blink' : ''}>
        {isThinking ? (
          <>
            <circle cx="72" cy="70" r="4.8" fill={`url(#${cyanId})`} />
            <circle cx="108" cy="70" r="4.8" fill={`url(#${cyanId})`} />
            <circle cx="73.5" cy="68.5" r="1.5" fill="#FFFFFF" />
            <circle cx="109.5" cy="68.5" r="1.5" fill="#FFFFFF" />
          </>
        ) : (
          <>
            <path d="M66 72C68.5 66.5 75.5 66.5 78 72" stroke={`url(#${cyanId})`} strokeWidth="4.2" strokeLinecap="round" />
            <path d="M102 72C104.5 66.5 111.5 66.5 114 72" stroke={`url(#${cyanId})`} strokeWidth="4.2" strokeLinecap="round" />
          </>
        )}
      </g>

      {/* Cute rosy cheeks */}
      <ellipse cx="66" cy="80" rx="5" ry="2.8" fill="#F472B6" fillOpacity="0.45" />
      <ellipse cx="114" cy="80" rx="5" ry="2.8" fill="#F472B6" fillOpacity="0.45" />

      {/* Mouth expression */}
      {isThinking ? (
        <circle cx="90" cy="82" r="3" stroke={`url(#${cyanId})`} strokeWidth="2.8" />
      ) : isSpeaking ? (
        <path
          d="M83 80C85.5 87 94.5 87 97 80Z"
          fill={`url(#${cyanId})`}
          fillOpacity="0.88"
        />
      ) : (
        <path d="M82 81C85 86 95 86 98 81" stroke={`url(#${cyanId})`} strokeWidth="3.5" strokeLinecap="round" />
      )}

      {/* Subtle spark lines */}
      {isWaving && (
        <>
          <path d="M150 38L158 30" stroke="#818CF8" strokeWidth="3" strokeLinecap="round" />
          <path d="M156 48L166 45" stroke="#60A5FA" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};

export const NextStepLaptopVisual: React.FC<{ badges?: string[]; className?: string }> = ({
  badges = ['HTML', 'CSS', 'JS'],
  className = 'w-32 h-24',
}) => (
  <svg viewBox="0 0 180 130" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <ellipse cx="88" cy="108" rx="68" ry="15" fill="#DDD6FE" fillOpacity="0.55" />
    <circle cx="84" cy="64" r="46" fill="#EDE9FE" fillOpacity="0.7" />
    {/* Laptop Screen */}
    <rect x="34" y="28" width="92" height="58" rx="9" fill="#312E81" stroke="#A5B4FC" strokeWidth="2.5" />
    <rect x="40" y="34" width="80" height="46" rx="5" fill="#1E1B4B" />
    <text x="80" y="63" textAnchor="middle" fill="#67E8F9" fontSize="20" fontWeight="700" fontFamily="monospace">
      {'</>'}
    </text>
    {/* Laptop Base */}
    <path d="M22 88H138L146 98C146 101 143 103 139 103H21C17 103 14 101 14 98L22 88Z" fill="#E0E7FF" stroke="#A5B4FC" strokeWidth="1.5" />
    <rect x="66" y="92" width="28" height="4" rx="2" fill="#A5B4FC" />

    {/* Floating Tech Chips */}
    <g transform="translate(110 14)">
      <rect width="46" height="22" rx="7" fill="#60A5FA" />
      <text x="23" y="15" textAnchor="middle" fill="white" fontSize="10" fontWeight="700" fontFamily="sans-serif">
        {badges[0] || 'HTML'}
      </text>
    </g>
    <g transform="translate(122 44)">
      <rect width="44" height="22" rx="7" fill="#8B5CF6" />
      <text x="22" y="15" textAnchor="middle" fill="white" fontSize="10" fontWeight="700" fontFamily="sans-serif">
        {badges[1] || 'CSS'}
      </text>
    </g>
    <g transform="translate(114 74)">
      <rect width="40" height="22" rx="7" fill="#FBBF24" />
      <text x="20" y="15" textAnchor="middle" fill="#1E1B4B" fontSize="10" fontWeight="800" fontFamily="sans-serif">
        {badges[2] || 'JS'}
      </text>
    </g>
  </svg>
);

export const AchievementMedalVisual: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="medal-hex" x1="12" y1="10" x2="60" y2="62" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#A78BFA" />
        <stop offset="50%" stopColor="#60A5FA" />
        <stop offset="100%" stopColor="#F472B6" />
      </linearGradient>
    </defs>
    <path d="M36 6L60 20V52L36 66L12 52V20L36 6Z" fill="url(#medal-hex)" />
    <path d="M36 12L54 22.5V49.5L36 60L18 49.5V22.5L36 12Z" fill="#6366F1" fillOpacity="0.85" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="1.5" />
    <path
      d="M36 21L40.4 30.2L50.5 31.6L43.2 38.7L44.9 48.8L36 44L27.1 48.8L28.8 38.7L21.5 31.6L31.6 30.2L36 21Z"
      fill="#FCD34D"
      stroke="#FEF3C7"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

export const TrophyEmblemVisual: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <path d="M15 10H33V21C33 26.5 29 31 24 31C19 31 15 26.5 15 21V10Z" fill="#FBBF24" stroke="#F59E0B" strokeWidth="1.5" />
    <path d="M15 13H10C10 18 12.5 21 15 21" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M33 13H38C38 18 35.5 21 33 21" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
    <rect x="21.5" y="30" width="5" height="7" fill="#F59E0B" />
    <rect x="16" y="36" width="16" height="4" rx="2" fill="#D97706" />
    <path d="M24 14L25.4 17.2L28.8 17.6L26.2 19.9L26.9 23.2L24 21.5L21.1 23.2L21.8 19.9L19.2 17.6L22.6 17.2L24 14Z" fill="#FEF3C7" />
  </svg>
);
