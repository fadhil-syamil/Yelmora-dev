/**
 * Mockup antarmuka yang dibuat dengan kode (bukan gambar stok):
 *  - PhoneMockup : bingkai HP berisi timeline edit video
 *  - TrendCard    : kartu kecil berisi grafik tren naik
 */

export function PhoneMockup({ className = '' }: { className?: string }) {
  const clips = [
    { x: 14, w: 44, fill: '#07DDF7', o: 0.85 },
    { x: 60, w: 30, fill: '#52C4F8', o: 0.7 },
    { x: 92, w: 38, fill: '#9FD3F9', o: 0.55 },
    { x: 132, w: 34, fill: '#0767C4', o: 0.8 },
  ];

  const bars = [3, 7, 5, 10, 6, 12, 8, 5, 9, 13, 7, 4, 8, 11, 6, 9, 12, 5, 7, 10, 4, 8, 11, 6, 9, 13, 7, 5, 10, 8];

  return (
    <svg viewBox="0 0 180 344" aria-hidden className={className}>
      <defs>
        <linearGradient id="pm-screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#07203F" />
          <stop offset="100%" stopColor="#03122B" />
        </linearGradient>
        <linearGradient id="pm-frame" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor="#1B4C8F" />
          <stop offset="100%" stopColor="#0E2F5C" />
        </linearGradient>
      </defs>

      {/* bingkai HP */}
      <rect x="1" y="1" width="178" height="342" rx="30" fill="url(#pm-frame)" stroke="rgba(255,255,255,0.28)" />
      <rect x="7" y="7" width="166" height="330" rx="25" fill="url(#pm-screen)" />

      {/* notch */}
      <rect x="72" y="13" width="36" height="5" rx="2.5" fill="rgba(255,255,255,0.22)" />

      {/* bar atas aplikasi editor */}
      <rect x="19" y="28" width="46" height="5" rx="2.5" fill="rgba(255,255,255,0.3)" />
      <circle cx="150" cy="30" r="4" fill="#07DDF7" opacity="0.9" />

      {/* preview */}
      <rect x="19" y="44" width="142" height="82" rx="8" fill="#0E2E57" stroke="rgba(255,255,255,0.09)" />
      <path d="M84 74.5 L101 85 L84 95.5 Z" fill="#07DDF7" opacity="0.92" />
      <rect x="19" y="112" width="52" height="4" rx="2" fill="rgba(255,255,255,0.16)" />
      <rect x="75" y="112" width="30" height="4" rx="2" fill="rgba(255,255,255,0.1)" />

      {/* rulers waktu */}
      <g fill="rgba(255,255,255,0.22)">
        {[19, 33, 47, 61, 75, 89, 103, 117, 131, 145, 159].map((x) => (
          <rect key={x} x={x} y="136" width="1" height="6" rx="0.5" />
        ))}
      </g>

      {/* track video: klip */}
      {clips.map((clip) => (
        <rect
          key={clip.x}
          x={clip.x}
          y="148"
          width={clip.w}
          height="30"
          rx="4"
          fill={clip.fill}
          opacity={clip.o}
        />
      ))}
      <g fill="#041733" opacity="0.5">
        {clips.map((clip) => (
          <rect key={clip.x} x={clip.x + 6} y="155" width="7" height="7" rx="1.5" />
        ))}
      </g>

      {/* track audio: waveform */}
      <rect x="14" y="186" width="152" height="26" rx="5" fill="rgba(255,255,255,0.05)" />
      <g fill="#52C4F8" opacity="0.75">
        {bars.map((h, i) => (
          <rect key={i} x={17 + i * 5} y={199 - h / 2} width="2.4" height={h} rx="1.2" />
        ))}
      </g>

      {/* track teks */}
      <rect x="14" y="220" width="60" height="16" rx="4" fill="rgba(255,255,255,0.09)" />
      <rect x="80" y="220" width="42" height="16" rx="4" fill="rgba(255,255,255,0.06)" />

      {/* playhead */}
      <rect x="92" y="142" width="1.6" height="98" fill="#07DDF7" />
      <path d="M86 138 L98 138 L92 144 Z" fill="#07DDF7" />

      {/* transport */}
      <g>
        <rect x="19" y="252" width="142" height="3" rx="1.5" fill="rgba(255,255,255,0.12)" />
        <rect x="19" y="252" width="52" height="3" rx="1.5" fill="#07DDF7" />
      </g>
      <rect x="19" y="270" width="34" height="22" rx="7" fill="rgba(255,255,255,0.08)" />
      <rect x="59" y="270" width="34" height="22" rx="7" fill="rgba(255,255,255,0.08)" />
      <rect x="99" y="270" width="62" height="22" rx="7" fill="#07DDF7" opacity="0.92" />

      {/* home indicator */}
      <rect x="66" y="322" width="48" height="3.5" rx="1.75" fill="rgba(255,255,255,0.22)" />
    </svg>
  );
}

export function TrendCard({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 132 92" aria-hidden className={className}>
      <defs>
        <linearGradient id="tc-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#07DDF7" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#07DDF7" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g stroke="rgba(255,255,255,0.1)" strokeWidth="1">
        <line x1="10" y1="24" x2="122" y2="24" />
        <line x1="10" y1="46" x2="122" y2="46" />
        <line x1="10" y1="68" x2="122" y2="68" />
      </g>

      <path
        d="M10 74 L30 70 L48 72 L66 56 L84 50 L100 34 L122 22 L122 84 L10 84 Z"
        fill="url(#tc-fill)"
      />
      <path
        d="M10 74 L30 70 L48 72 L66 56 L84 50 L100 34 L122 22"
        fill="none"
        stroke="#07DDF7"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="122" cy="22" r="3.5" fill="#07DDF7" />
      <circle cx="122" cy="22" r="7" fill="none" stroke="#07DDF7" strokeOpacity="0.35" />
    </svg>
  );
}
