import React from 'react';

interface StickerGraphicProps {
  stickerId: string;
  className?: string;
}

export const StickerGraphic: React.FC<StickerGraphicProps> = ({ stickerId, className = 'w-full h-full' }) => {
  switch (stickerId) {
    case 'washi-pink':
      return (
        <svg viewBox="0 0 160 36" className={className} fill="none">
          <path
            d="M4 2L156 1L152 10L157 18L153 27L156 34L4 35L7 25L2 17L6 9L4 2Z"
            fill="#FBCFE8"
            fillOpacity="0.82"
          />
          <circle cx="24" cy="18" r="3" fill="#F472B6" fillOpacity="0.45" />
          <circle cx="52" cy="12" r="2.5" fill="#F472B6" fillOpacity="0.45" />
          <circle cx="82" cy="22" r="3" fill="#F472B6" fillOpacity="0.45" />
          <circle cx="112" cy="13" r="2.5" fill="#F472B6" fillOpacity="0.45" />
          <circle cx="138" cy="20" r="3" fill="#F472B6" fillOpacity="0.45" />
        </svg>
      );
    case 'washi-blue':
      return (
        <svg viewBox="0 0 160 36" className={className} fill="none">
          <path
            d="M4 2L156 1L152 10L157 18L153 27L156 34L4 35L7 25L2 17L6 9L4 2Z"
            fill="#BAE6FD"
            fillOpacity="0.82"
          />
          <path d="M16 18H144" stroke="#38BDF8" strokeOpacity="0.4" strokeWidth="2" strokeDasharray="6 6" />
        </svg>
      );
    case 'washi-lavender':
      return (
        <svg viewBox="0 0 160 36" className={className} fill="none">
          <path
            d="M4 2L156 1L152 10L157 18L153 27L156 34L4 35L7 25L2 17L6 9L4 2Z"
            fill="#DDD6FE"
            fillOpacity="0.84"
          />
          <path d="M12 10L24 26M36 10L48 26M60 10L72 26M84 10L96 26M108 10L120 26M132 10L144 26" stroke="#A78BFA" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'washi-mint':
      return (
        <svg viewBox="0 0 160 36" className={className} fill="none">
          <path
            d="M4 2L156 1L152 10L157 18L153 27L156 34L4 35L7 25L2 17L6 9L4 2Z"
            fill="#BBF7D0"
            fillOpacity="0.82"
          />
          <path d="M14 18C24 10 34 26 44 18C54 10 64 26 74 18C84 10 94 26 104 18C114 10 124 26 134 18C140 13 146 18 148 18" stroke="#34D399" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'sticky-yellow':
      return (
        <svg viewBox="0 0 140 140" className={className} fill="none">
          <rect x="6" y="8" width="128" height="126" rx="4" fill="#FEF08A" />
          <path d="M6 122L134 122L126 134H6V122Z" fill="#FDE047" fillOpacity="0.55" />
          <rect x="44" y="2" width="52" height="14" rx="2" fill="#BAE6FD" fillOpacity="0.78" />
          <line x1="20" y1="42" x2="118" y2="42" stroke="#CA8A04" strokeOpacity="0.25" strokeWidth="1.5" />
          <line x1="20" y1="66" x2="118" y2="66" stroke="#CA8A04" strokeOpacity="0.25" strokeWidth="1.5" />
          <line x1="20" y1="90" x2="118" y2="90" stroke="#CA8A04" strokeOpacity="0.25" strokeWidth="1.5" />
        </svg>
      );
    case 'sticky-pink':
      return (
        <svg viewBox="0 0 140 140" className={className} fill="none">
          <rect x="6" y="8" width="128" height="126" rx="6" fill="#FCE7F3" stroke="#F9A8D4" strokeWidth="1.5" />
          <rect x="44" y="2" width="52" height="14" rx="2" fill="#DDD6FE" fillOpacity="0.82" />
          <circle cx="24" cy="36" r="4" fill="#F472B6" />
          <line x1="36" y1="36" x2="116" y2="36" stroke="#F472B6" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
          <line x1="20" y1="62" x2="116" y2="62" stroke="#F472B6" strokeOpacity="0.25" strokeWidth="1.5" />
          <line x1="20" y1="86" x2="116" y2="86" stroke="#F472B6" strokeOpacity="0.25" strokeWidth="1.5" />
        </svg>
      );
    case 'bookmark-ribbon':
      return (
        <svg viewBox="0 0 64 110" className={className} fill="none">
          <path d="M10 4H54V104L32 86L10 104V4Z" fill="#DDD6FE" stroke="#8B5CF6" strokeWidth="2" strokeLinejoin="round" />
          <path d="M32 24L35.5 31.5L43.5 32.5L37.5 38L39 46L32 42L25 46L26.5 38L20.5 32.5L28.5 31.5L32 24Z" fill="#FDE047" stroke="#8B5CF6" strokeWidth="1.5" />
        </svg>
      );
    case 'star-pastel':
      return (
        <svg viewBox="0 0 72 72" className={className} fill="none">
          <path
            d="M36 6L44.2 23.6L63.5 26.1L49.3 39.5L52.9 58.6L36 49.3L19.1 58.6L22.7 39.5L8.5 26.1L27.8 23.6L36 6Z"
            fill="#FDE68A"
            stroke="#D97706"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="30" cy="33" r="2.2" fill="#92400E" />
          <circle cx="42" cy="33" r="2.2" fill="#92400E" />
          <path d="M32 39C34 41.5 38 41.5 40 39" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'heart-pink':
      return (
        <svg viewBox="0 0 72 72" className={className} fill="none">
          <path
            d="M36 60C36 60 11 44.5 11 25.8C11 17.5 17.5 11 25.5 11C30.3 11 34.4 13.4 36 16.8C37.6 13.4 41.7 11 46.5 11C54.5 11 61 17.5 61 25.8C61 44.5 36 60 36 60Z"
            fill="#FBCFE8"
            stroke="#DB2777"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M21 21C22.5 18 25.5 16.5 28 16.5" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'moon-lavender':
      return (
        <svg viewBox="0 0 76 76" className={className} fill="none">
          <path
            d="M46 12C30.5 12 18 24.5 18 40C18 55.5 30.5 68 46 68C51.8 68 57.2 66.2 61.6 63.2C50.4 61.8 41.8 52.1 41.8 40.3C41.8 28.5 50.4 18.8 61.6 17.4C57.2 14.4 51.8 12 46 12Z"
            fill="#DDD6FE"
            stroke="#7C3AED"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="57" cy="28" r="2.5" fill="#FDE047" />
          <circle cx="62" cy="40" r="1.8" fill="#A78BFA" />
        </svg>
      );
    case 'leaf-mint':
      return (
        <svg viewBox="0 0 84 96" className={className} fill="none">
          <path d="M42 88C42 62 42 36 42 14" stroke="#059669" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M42 26C42 26 22 18 18 8C30 8 42 16 42 26Z" fill="#A7F3D0" stroke="#059669" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M42 44C42 44 64 36 68 24C56 24 42 34 42 44Z" fill="#A7F3D0" stroke="#059669" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M42 60C42 60 18 54 14 42C26 42 42 50 42 60Z" fill="#6EE7B7" stroke="#059669" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M42 74C42 74 62 68 66 56C54 56 42 64 42 74Z" fill="#6EE7B7" stroke="#059669" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
    case 'cloud-blue':
      return (
        <svg viewBox="0 0 108 68" className={className} fill="none">
          <path
            d="M28 56H82C92 56 99 49 99 40C99 31.8 92.8 25.1 84.8 24.1C82.4 14.3 73.6 7 63 7C51.6 7 42.1 15.5 40.7 26.5C38.6 25.5 36.2 25 33.7 25C23.9 25 16 32.9 16 42.7C16 50.2 21.3 56 28 56Z"
            fill="#E0F2FE"
            stroke="#0284C7"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'check-badge':
      return (
        <svg viewBox="0 0 88 88" className={className} fill="none">
          <circle cx="44" cy="44" r="36" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2.5" strokeDasharray="5 3" />
          <path d="M29 45L39 55L59 33" stroke="#15803D" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'important-flag':
      return (
        <svg viewBox="0 0 118 46" className={className} fill="none">
          <path d="M8 6H110L100 23L110 40H8V6Z" fill="#FCE7F3" stroke="#DB2777" strokeWidth="2" strokeLinejoin="round" />
          <text x="54" y="27" textAnchor="middle" fill="#9D174D" fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
            IMPORTANT
          </text>
        </svg>
      );
    case 'bulb-idea':
      return (
        <svg viewBox="0 0 78 88" className={className} fill="none">
          <path
            d="M39 14C26.8 14 17 23.8 17 36C17 44.3 21.6 51.5 28.4 55.3L30 65H48L49.6 55.3C56.4 51.5 61 44.3 61 36C61 23.8 51.2 14 39 14Z"
            fill="#FEF3C7"
            stroke="#D97706"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect x="30" y="68" width="18" height="5" rx="2.5" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />
          <rect x="33" y="75" width="12" height="4" rx="2" fill="#94A3B8" />
          <path d="M39 5V9M12 18L15 21M66 18L63 21M6 36H10M68 36H72" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'arrow-curved':
      return (
        <svg viewBox="0 0 96 64" className={className} fill="none">
          <path d="M12 46C28 16 56 14 82 28" stroke="#7C3AED" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M71 16L84 29L66 34" stroke="#7C3AED" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <circle cx="24" cy="24" r="18" fill="#EDE9FE" stroke="#8B5CF6" strokeWidth="2" />
        </svg>
      );
  }
};
