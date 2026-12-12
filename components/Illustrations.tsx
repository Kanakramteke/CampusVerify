export function HeroIllustration() {
  return (
    <svg viewBox="0 0 480 400" className="w-full max-w-lg mx-auto" role="img" aria-label="Verified student ID card with shield and graduation cap">
      <ellipse cx="250" cy="215" rx="215" ry="165" fill="#B0BEC5" opacity=".25" />
      <circle cx="400" cy="90" r="6" fill="#B0BEC5" /><circle cx="70" cy="120" r="4" fill="#B0BEC5" /><path d="M415 150l6 12 12 6-12 6-6 12-6-12-12-6 12-6z" fill="#B0BEC5" opacity=".7" />
      {/* ID card */}
      <g transform="rotate(-4 220 220)">
        <rect x="90" y="110" width="250" height="230" rx="16" fill="#fff" stroke="#B0BEC5" strokeWidth="2" />
        <rect x="90" y="110" width="250" height="14" rx="7" fill="#455A64" opacity=".12" />
        <circle cx="215" cy="175" r="30" fill="#B0BEC5" opacity=".55" /><circle cx="215" cy="167" r="11" fill="#455A64" /><path d="M192 196c4-14 14-18 23-18s19 4 23 18" fill="#455A64" />
        <circle cx="130" cy="235" r="9" fill="#455A64" /><path d="M125 235l4 4 7-8" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <rect x="150" y="231" width="150" height="8" rx="4" fill="#B0BEC5" />
        <circle cx="130" cy="270" r="9" fill="#455A64" /><path d="M125 270l4 4 7-8" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <rect x="150" y="266" width="120" height="8" rx="4" fill="#B0BEC5" />
        <circle cx="130" cy="305" r="9" fill="#455A64" /><path d="M125 305l4 4 7-8" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <rect x="150" y="301" width="90" height="8" rx="4" fill="#B0BEC5" />
      </g>
      {/* Graduation cap */}
      <g transform="translate(250 40) rotate(8)">
        <path d="M0 40l80-34 80 34-80 34z" fill="#263238" /><path d="M36 58v34c0 12 88 12 88 0V58l-44 18z" fill="#455A64" />
        <path d="M150 46v44" stroke="#263238" strokeWidth="3" /><circle cx="150" cy="94" r="5" fill="#263238" />
      </g>
      {/* Shield */}
      <g transform="translate(280 195)"><path d="M70 0l66 24v62c0 52-34 86-66 100C38 172 4 138 4 86V24z" fill="#455A64" /><path d="M70 14l54 20v52c0 42-26 72-54 85-28-13-54-43-54-85V34z" fill="none" stroke="#fff" strokeWidth="2" opacity=".35" /><path d="M40 90l22 22 40-46" stroke="#fff" strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
      <path d="M215 55l4 8 8 4-8 4-4 8-4-8-8-4 8-4z" fill="#455A64" opacity=".6" />
      <path d="M385 40l8-18M395 50l16-8M381 30l-4-14" stroke="#263238" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
export function CampusSilhouette({ className = '' }: { className?: string }) {
  const w = Array.from({ length: 4 }).flatMap((_, r) => Array.from({ length: 6 }).map((__, c) => <rect key={`${r}${c}`} x={60 + c * 38} y={70 + r * 46} width="22" height="28" fill="#B0BEC5" opacity={(r + c) % 3 ? 0.35 : 0.65} />));
  return (<svg viewBox="0 0 360 300" className={className} aria-hidden><rect x="40" y="40" width="280" height="230" fill="#455A64" /><rect x="40" y="40" width="280" height="14" fill="#263238" />{w}<rect x="160" y="220" width="40" height="50" fill="#263238" /><rect x="0" y="270" width="360" height="30" fill="#263238" /><circle cx="22" cy="250" r="22" fill="#455A64" opacity=".7" /><rect x="20" y="250" width="4" height="30" fill="#455A64" /></svg>);
}
