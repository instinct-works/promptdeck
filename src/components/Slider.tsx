export default function Slider({
  label, value, min, max, step, onChange, suffix = '', format,
}: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; suffix?: string; format?: (v: number) => string }) {
  return (
    <label className="slider">
      <span className="row-between" style={{ minHeight: 0 }}>
        <span className="label" style={{ fontSize: 15 }}>{label}</span>
        <span className="hint">{format ? format(value) : `${Math.round(value * 100) / 100}${suffix}`}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}
