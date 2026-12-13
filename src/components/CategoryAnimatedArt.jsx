import React from 'react';

const CARD_THEMES = {
  Technology: {
    bg: 'from-[#071E19] via-[#0B2E26] to-[#0A1824]',
    glow: 'bg-[#17D059]/20',
  },
  Cultural: {
    bg: 'from-[#220E36] via-[#3B175E] to-[#16102B]',
    glow: 'bg-[#E879F9]/20',
  },
  Sports: {
    bg: 'from-[#261409] via-[#47220D] to-[#17110E]',
    glow: 'bg-[#FB923C]/20',
  },
  Workshops: {
    bg: 'from-[#0A1E33] via-[#103457] to-[#0B1724]',
    glow: 'bg-[#38BDF8]/20',
  },
  Seminars: {
    bg: 'from-[#131836] via-[#212A5C] to-[#0F1326]',
    glow: 'bg-[#818CF8]/20',
  },
  Competitions: {
    bg: 'from-[#261B06] via-[#47330A] to-[#17130A]',
    glow: 'bg-[#FBBF24]/20',
  },
  Entrepreneurship: {
    bg: 'from-[#082423] via-[#0F423E] to-[#091A19]',
    glow: 'bg-[#2DD4BF]/20',
  },
  Academic: {
    bg: 'from-[#101C33] via-[#192F54] to-[#0D1526]',
    glow: 'bg-[#60A5FA]/20',
  },
  'Music and Entertainment': {
    bg: 'from-[#2E0B22] via-[#54143D] to-[#1A0B17]',
    glow: 'bg-[#F472B6]/20',
  },
};

export default function CategoryAnimatedArt({ categoryId }) {
  const theme = CARD_THEMES[categoryId] || CARD_THEMES.Technology;

  return (
    <div
      className={`relative w-full h-full bg-gradient-to-br ${theme.bg} overflow-hidden select-none`}
    >
      {/* Subtle architectural dot grid */}
      <div
        className="absolute inset-0 opacity-20 transition-opacity duration-500 group-hover:opacity-35"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)',
          backgroundSize: '12px 12px',
        }}
      />

      {/* Ambient corner glow that intensifies on hover */}
      <div
        className={`absolute -top-6 -right-6 w-28 h-28 rounded-full ${theme.glow} blur-2xl transition-all duration-500 group-hover:scale-150 group-hover:opacity-100 opacity-75`}
      />

      <svg
        viewBox="0 0 160 104"
        className="relative z-10 w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.06]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="cp-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id="cp-emerald" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4ADE80" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id="cp-sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        </defs>
        {renderArtwork(categoryId)}
      </svg>

      {/* Diagonal sheen sweep on hover */}
      <div className="cp-card-sheen" />
    </div>
  );
}

function renderArtwork(id) {
  switch (id) {
    case 'Technology':
      return (
        <g>
          <path d="M18 24 H56 L68 36 H102" stroke="#17D059" strokeWidth="1.25" strokeOpacity="0.4" fill="none" />
          <path d="M144 64 H116 L104 52 H84" stroke="#38BDF8" strokeWidth="1.25" strokeOpacity="0.4" fill="none" />
          <circle cx="56" cy="24" r="2" fill="#17D059" className="cp-anim-pulse" />
          <circle cx="116" cy="64" r="2" fill="#38BDF8" className="cp-anim-pulse" />
          <g className="cp-hover-lift">
            <g className="cp-anim-float">
              <rect x="66" y="16" width="36" height="36" rx="8" fill="#0B2920" stroke="url(#cp-emerald)" strokeWidth="1.5" />
              <rect x="75" y="25" width="18" height="18" rx="4" fill="#17D059" fillOpacity="0.18" stroke="#4ADE80" strokeWidth="1" />
              <circle cx="84" cy="34" r="3.5" fill="#4ADE80" className="cp-anim-pulse" />
            </g>
          </g>
          <text x="114" y="27" fill="#7DD3FC" fillOpacity="0.75" fontSize="10" fontFamily="monospace" className="cp-anim-float">
            {'{ }'}
          </text>
        </g>
      );

    case 'Cultural':
      return (
        <g>
          <polygon points="44,0 18,96 70,96" fill="#C084FC" fillOpacity="0.15" className="cp-anim-spotlight" />
          <polygon points="122,0 96,96 148,96" fill="#F472B6" fillOpacity="0.14" className="cp-anim-spotlight" />
          <g className="cp-hover-lift">
            <g className="cp-anim-float">
              <circle cx="60" cy="26" r="2.5" fill="#F472B6" />
              <circle cx="112" cy="22" r="2" fill="#C084FC" />
              <rect x="100" y="38" width="5" height="5" rx="1" fill="#FBBF24" transform="rotate(24 102 40)" />
              <path d="M84 18 L87.5 26.5 L96 30 L87.5 33.5 L84 42 L80.5 33.5 L72 30 L80.5 26.5 Z" fill="#E879F9" fillOpacity="0.9" />
            </g>
          </g>
        </g>
      );

    case 'Sports':
      return (
        <g>
          <path d="M26 66 Q86 48 142 66" stroke="#FB923C" strokeWidth="1.25" strokeOpacity="0.35" strokeDasharray="3 3" fill="none" />
          <g className="cp-hover-lift">
            <g className="cp-anim-bounce">
              <circle cx="88" cy="34" r="15" fill="#EA580C" stroke="#FDBA74" strokeWidth="1.4" />
              <path d="M73 34 H103 M88 19 V49 M77 23 Q88 34 77 45 M99 23 Q88 34 99 45" stroke="#7C2D12" strokeWidth="1.25" fill="none" />
            </g>
          </g>
          <ellipse cx="88" cy="57" rx="11" ry="2.5" fill="#000" fillOpacity="0.35" className="cp-anim-pulse" />
        </g>
      );

    case 'Workshops':
      return (
        <g>
          <g className="cp-anim-spin">
            <circle cx="54" cy="34" r="12" fill="none" stroke="#38BDF8" strokeWidth="3.5" strokeDasharray="4.5 3" />
            <circle cx="54" cy="34" r="4.5" fill="#38BDF8" fillOpacity="0.35" />
          </g>
          <g className="cp-hover-lift">
            <g className="cp-anim-float">
              <rect x="74" y="16" width="56" height="38" rx="7" fill="#0D243B" stroke="url(#cp-sky)" strokeWidth="1.3" />
              <circle cx="82" cy="23" r="1.5" fill="#F87171" />
              <circle cx="87" cy="23" r="1.5" fill="#FBBF24" />
              <circle cx="92" cy="23" r="1.5" fill="#4ADE80" />
              <rect x="81" y="30" width="26" height="3" rx="1.5" fill="#38BDF8" />
              <rect x="81" y="37" width="40" height="3" rx="1.5" fill="#93C5FD" fillOpacity="0.55" />
              <rect x="81" y="44" width="20" height="3" rx="1.5" fill="#17D059" />
            </g>
          </g>
        </g>
      );

    case 'Seminars':
      return (
        <g>
          <circle cx="86" cy="34" r="17" fill="none" stroke="#818CF8" strokeWidth="1.2" className="cp-anim-pulse" />
          <circle cx="86" cy="34" r="26" fill="none" stroke="#818CF8" strokeWidth="1" strokeOpacity="0.45" className="cp-anim-pulse" />
          <g className="cp-hover-lift">
            <g className="cp-anim-float">
              <rect x="80" y="19" width="12" height="20" rx="6" fill="#A5B4FC" />
              <path d="M74 32 A12 12 0 0 0 98 32" stroke="#E0E7FF" strokeWidth="1.8" fill="none" />
              <line x1="86" y1="44" x2="86" y2="53" stroke="#E0E7FF" strokeWidth="1.8" />
              <line x1="78" y1="53" x2="94" y2="53" stroke="#E0E7FF" strokeWidth="1.8" strokeLinecap="round" />
            </g>
          </g>
        </g>
      );

    case 'Competitions':
      return (
        <g>
          <g className="cp-hover-lift">
            <g className="cp-anim-float">
              <path d="M72 17 H100 V29 C100 38 94 44 86 44 C78 44 72 38 72 29 Z" fill="url(#cp-gold)" />
              <path d="M72 21 H64 C64 29 68 32 72 32 M100 21 H108 C108 29 104 32 100 32" stroke="#FDE68A" strokeWidth="1.8" fill="none" />
              <rect x="83" y="44" width="6" height="7" fill="#D97706" />
              <rect x="76" y="51" width="20" height="4" rx="2" fill="#FDE68A" />
            </g>
          </g>
          <circle cx="56" cy="22" r="2.2" fill="#FDE68A" className="cp-anim-pulse" />
          <circle cx="116" cy="26" r="2.2" fill="#4ADE80" className="cp-anim-pulse" />
        </g>
      );

    case 'Entrepreneurship':
      return (
        <g>
          <polyline points="24,58 54,46 78,50 120,22" fill="none" stroke="#2DD4BF" strokeWidth="1.6" strokeOpacity="0.6" />
          <g className="cp-hover-lift">
            <g className="cp-anim-float">
              <path d="M94 15 C102 21 104 33 98 43 L86 43 C80 33 82 21 94 15 Z" fill="#14B8A6" stroke="#99F6E4" strokeWidth="1.3" />
              <circle cx="92" cy="28" r="3.2" fill="#0F172A" stroke="#99F6E4" strokeWidth="1.1" />
              <path d="M88 43 L92 52 L96 43 Z" fill="#F59E0B" className="cp-anim-pulse" />
            </g>
          </g>
        </g>
      );

    case 'Academic':
      return (
        <g>
          <g className="cp-hover-lift">
            <g className="cp-anim-float">
              <polygon points="86,14 114,26 86,38 58,26" fill="url(#cp-sky)" stroke="#BFDBFE" strokeWidth="1.25" />
              <path d="M70 32 V44 C70 48 102 48 102 44 V32" fill="#1D4ED8" fillOpacity="0.85" />
              <line x1="110" y1="28" x2="110" y2="42" stroke="#FBBF24" strokeWidth="1.8" />
              <circle cx="110" cy="43" r="2.3" fill="#FBBF24" />
            </g>
          </g>
        </g>
      );

    case 'Music and Entertainment':
    default:
      return (
        <g>
          <g className="cp-hover-lift">
            <rect x="58" y="28" width="6.5" height="24" rx="3.25" fill="#F472B6" className="cp-anim-eq-1" />
            <rect x="70" y="18" width="6.5" height="34" rx="3.25" fill="#E879F9" className="cp-anim-eq-2" />
            <rect x="82" y="14" width="6.5" height="38" rx="3.25" fill="#38BDF8" className="cp-anim-eq-3" />
            <rect x="94" y="21" width="6.5" height="31" rx="3.25" fill="#C084FC" className="cp-anim-eq-4" />
            <rect x="106" y="29" width="6.5" height="23" rx="3.25" fill="#F472B6" className="cp-anim-eq-2" />
          </g>
          <text x="122" y="26" fill="#F9A8D4" fontSize="13" className="cp-anim-float">
            ♪
          </text>
        </g>
      );
  }
}
