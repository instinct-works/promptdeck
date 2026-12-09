export default function LeReveShapes({ paused }: { paused: boolean }) {
  return (
    <div className={`bg-reve${paused ? ' paused' : ''}`} aria-hidden>
      <div className="bg-reve-base" />
      <span className="bg-reve-shape violet" />
      <span className="bg-reve-shape yellow" />
      <span className="bg-reve-shape rose" />
      <span className="bg-reve-shape red" />
      <span className="bg-reve-shape cream" />
    </div>
  );
}
