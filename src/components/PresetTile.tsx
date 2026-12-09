import { Pin } from 'lucide-react';
import type { Preset } from '../core/types';
import { PresetIcon } from './icons';

export function presetColor(color: string): string {
  if (color === 'primary') return 'var(--primary)';
  if (color === 'secondary') return 'var(--secondary)';
  if (color === 'accent') return 'var(--accent)';
  return color;
}

export default function PresetTile({ preset }: { preset: Preset }) {
  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="tile-icon" style={{ color: presetColor(preset.color) }}>
          <PresetIcon name={preset.icon} size={20} />
        </span>
        {preset.pinned && <Pin size={14} className="tile-pin" style={{ position: 'static' }} />}
      </div>
      <div className="tile-title">{preset.title}</div>
    </>
  );
}
