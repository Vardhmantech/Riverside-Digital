/**
 * The zebrafant facing forward inside a round badge — the mascot as an emblem
 * (services orbit core). Cream elephant head with zebra stripes, big ears,
 * tusks and a ringed trunk. Decorative.
 */
export function ZebrafantBadge({ className = "" }: { className?: string }) {
  const ink = "#1c1611";
  const cream = "#f6efe1";
  return (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="zbBg" cx="50%" cy="42%" r="62%">
          <stop offset="0" stopColor="#ffd59a" />
          <stop offset=".6" stopColor="#e8a24c" />
          <stop offset="1" stopColor="#a85f22" />
        </radialGradient>
        <clipPath id="zbClip">
          <circle cx="60" cy="60" r="56" />
        </clipPath>
      </defs>
      <circle cx="60" cy="60" r="56" fill="url(#zbBg)" />
      <g clipPath="url(#zbClip)" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
        {/* ears */}
        <path d="M42 42 C20 26 4 48 9 70 C13 88 32 92 44 80 Z" fill={cream} strokeWidth="2.6" />
        <path d="M78 42 C100 26 116 48 111 70 C107 88 88 92 76 80 Z" fill={cream} strokeWidth="2.6" />
        <path d="M14 56 Q24 52 34 58 M12 68 Q22 64 34 70 M18 80 Q28 76 38 80" fill="none" strokeWidth="3" />
        <path d="M106 56 Q96 52 86 58 M108 68 Q98 64 86 70 M102 80 Q92 76 82 80" fill="none" strokeWidth="3" />
        {/* head + trunk */}
        <path
          d="M60 26 C80 26 88 42 86 58 C85 68 78 74 70 76 C69 88 70 98 74 106 C70 112 60 112 56 106 C51 96 51 86 50 76 C42 74 35 68 34 58 C32 42 40 26 60 26 Z"
          fill={cream}
          strokeWidth="2.6"
        />
        {/* stripes */}
        <path d="M44 38 Q60 30 76 38" fill="none" strokeWidth="3.2" />
        <path d="M40 48 Q46 44 52 46 M80 48 Q74 44 68 46" fill="none" strokeWidth="3" />
        <path d="M37 60 Q42 58 46 62 M83 60 Q78 58 74 62" fill="none" strokeWidth="2.8" />
        <path d="M53 84 Q60 88 68 84 M53 94 Q61 98 70 94 M57 103 Q63 106 71 103" fill="none" strokeWidth="2.8" />
        {/* tusks */}
        <path d="M50 76 Q42 84 46 92" fill="none" stroke={cream} strokeWidth="4" />
        <path d="M70 76 Q78 84 74 92" fill="none" stroke={cream} strokeWidth="4" />
        <path d="M50 76 Q42 84 46 92 M70 76 Q78 84 74 92" fill="none" strokeWidth="1.2" />
      </g>
      {/* eyes */}
      <circle cx="51" cy="54" r="3.4" fill={ink} />
      <circle cx="69" cy="54" r="3.4" fill={ink} />
      <circle cx="52.2" cy="52.8" r="1.1" fill="#fff" />
      <circle cx="70.2" cy="52.8" r="1.1" fill="#fff" />
      <circle cx="60" cy="60" r="56" fill="none" stroke="rgba(255,236,200,.8)" strokeWidth="2" />
    </svg>
  );
}
