export default function BoreasWind({ paused }: { paused: boolean }) {
  const petals = Array.from({ length: 12 }, (_, i) => ({
    left: 6 + ((i * 8.3) % 88),
    delay: -(i * 1.7),
    dur: 14 + (i % 5) * 3,
    size: 2 + (i % 3),
  }));
  return (
    <div className={`bg-boreas${paused ? ' paused' : ''}`} aria-hidden>
      <div className="bg-boreas-sky" />
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className={`bg-boreas-streak s${i}`} />
      ))}
      {petals.map((p, i) => (
        <span
          key={i}
          className="bg-petal"
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
          }}
        />
      ))}
    </div>
  );
}
