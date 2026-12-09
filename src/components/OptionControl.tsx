import { Info } from 'lucide-react';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import type { OptionDef } from '../core/types';
import { isOn } from '../core/optionParser';
import { spring, dur } from '../theme/motion';
import { useTheme } from '../theme/ThemeProvider';

type Props = {
  option: OptionDef;
  value: string;
  lockedReason?: string;
  onChange: (value: string) => void;
  onHint: () => void;
  shake?: boolean;
};

export default function OptionControl({ option, value, lockedReason, onChange, onHint, shake }: Props) {
  const { t } = useTranslation();
  const { motion: level } = useTheme();
  const locked = Boolean(lockedReason);
  const on = isOn(value);
  const quick = level === 'full' ? spring.snappy : { duration: level === 'off' ? 0 : dur.micro };

  const info = option.hint ? (
    <button type="button" className="icon-btn" style={{ width: 28, height: 28 }} onClick={onHint} aria-label={t('hint')}>
      <Info size={15} />
    </button>
  ) : null;

  if (option.kind === 'choice') {
    const choices = option.choices ?? [];
    const index = Math.max(0, choices.indexOf(value.toUpperCase()));
    return (
      <div style={{ marginTop: 10, opacity: locked ? 0.4 : 1 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="label">{option.label}</span>
          {info}
        </div>
        <div className="segmented" style={{ marginTop: 8 }}>
          <motion.span
            className="thumb"
            layout
            transition={quick}
            style={{ width: `calc(${100 / Math.max(1, choices.length)}% - 8px)`, insetInlineStart: `calc(${(index * 100) / Math.max(1, choices.length)}% + 4px)` }}
          />
          {choices.map((choice) => (
            <button key={choice} type="button" disabled={locked} className={value.toUpperCase() === choice ? 'active' : ''} onClick={() => onChange(choice)}>
              {choice}
            </button>
          ))}
        </div>
        {locked && <p className="hint" style={{ marginTop: 6 }}>{lockedReason}</p>}
      </div>
    );
  }

  if (option.kind === 'text') {
    return (
      <motion.div
        animate={shake ? { x: [0, -6, 6, -6, 6, 0] } : { x: 0 }}
        transition={{ duration: 0.22 }}
        style={{ marginTop: 10 }}
      >
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="label">
            {option.label}
            {option.required ? ' *' : ''}
          </span>
          {info}
        </div>
        <input
          className="text-input"
          style={{ marginTop: 8 }}
          value={value}
          placeholder={option.placeholder ?? ''}
          disabled={locked}
          onChange={(e) => onChange(e.target.value)}
        />
        {locked && <p className="hint" style={{ marginTop: 6 }}>{lockedReason}</p>}
      </motion.div>
    );
  }

  return (
    <div style={{ marginTop: 10, opacity: locked ? 0.4 : 1 }}>
      <div className="row" style={{ gap: 6 }}>
        <motion.button
          type="button"
          className={`option-pill${on ? ' on' : ''}${locked ? ' locked' : ''}`}
          onClick={() => onChange(on ? 'OFF' : 'ON')}
          disabled={locked}
          whileTap={{ scale: 0.97 }}
        >
          <motion.span
            animate={{ backgroundColor: on ? 'var(--on-primary)' : 'var(--muted)' }}
            transition={quick}
            style={{ width: 10, height: 10, borderRadius: 999, display: 'inline-block' }}
          />
          {option.icon && <span>{option.icon}</span>}
          {option.label}
        </motion.button>
        {info}
      </div>
      {option.allowText && on && !locked && (
        <motion.input
          className="text-input"
          style={{ marginTop: 8 }}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={quick}
          placeholder={t('optional')}
          value={isOn(value) && !['ON', 'TRUE', 'YES'].includes(value.toUpperCase()) ? value : ''}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {locked && <p className="hint" style={{ marginTop: 6 }}>{lockedReason}</p>}
    </div>
  );
}
