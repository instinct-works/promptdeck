export default function StarryStill() {
  return (
    <svg className="bg-svg" viewBox="0 0 100 200" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0%" stopColor="#0B1B3A" />
          <stop offset="55%" stopColor="#1B3A6B" />
          <stop offset="100%" stopColor="#3E73B1" />
        </linearGradient>
        <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#F4D35E" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#F4D35E" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="100" height="200" fill="url(#sky)" />
      <circle cx="30" cy="38" r="16" fill="url(#glow)" />
      <circle cx="30" cy="38" r="5.5" fill="#F4D35E" opacity="0.9" />
      <path d="M74 30a9 9 0 1 0 6 15 10 10 0 0 1-6-15z" fill="#F7E7A1" opacity="0.9" />
      {[
        [14, 22, 0.7], [50, 18, 0.5], [62, 52, 0.9], [22, 70, 0.6], [80, 88, 0.7],
        [38, 108, 0.5], [68, 130, 0.8], [18, 150, 0.6], [88, 168, 0.7], [46, 184, 0.5],
      ].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#F4D35E" opacity="0.75" />
      ))}
      <path d="M0 160c18-10 32 6 50 0s34-12 50-2v42H0z" fill="#0B1B3A" opacity="0.55" />
    </svg>
  );
}
