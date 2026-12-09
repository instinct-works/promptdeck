import { useMemo, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { newId, useStore } from '../store';
import { useNav } from '../nav';
import { mergeOptions, parseOptions } from '../core/optionParser';
import type { OptionDef, Preset, PresetSize, PresetStyle } from '../core/types';
import { ICON_NAMES, PresetIcon } from '../components/icons';
import { presetColor } from '../components/PresetTile';

const SIZES: PresetSize[] = ['small', 'wide', 'large'];
const STYLES: PresetStyle[] = ['glass', 'solid', 'outline'];
const TOKENS = ['primary', 'secondary', 'accent'];

function blank(): Preset {
  const now = Date.now();
  return {
    id: newId(),
    title: '',
    icon: 'Sparkles',
    color: 'primary',
    size: 'small',
    style: 'glass',
    category: 'General',
    pinned: false,
    order: now,
    text: '',
    optionOverrides: {},
    lastValues: {},
    createdAt: now,
    updatedAt: now,
  };
}

export default function Editor({ presetId }: { presetId: string | null }) {
  const { t } = useTranslation();
  const nav = useNav();
  const presets = useStore((s) => s.presets);
  const addPreset = useStore((s) => s.addPreset);
  const updatePreset = useStore((s) => s.updatePreset);
  const existing = presetId ? presets.find((p) => p.id === presetId) ?? null : null;
  const [draft, setDraft] = useState<Preset>(() => existing ?? blank());
  const [iconQuery, setIconQuery] = useState('');

  const patch = (next: Partial<Preset>) => {
    setDraft((d) => ({ ...d, ...next }));
    if (existing) updatePreset(existing.id, next);
  };

  const options = useMemo(() => mergeOptions(parseOptions(draft.text), draft.optionOverrides), [draft.text, draft.optionOverrides]);
  const icons = useMemo(() => {
    const q = iconQuery.trim().toLowerCase();
    return q ? ICON_NAMES.filter((n) => n.toLowerCase().includes(q)) : ICON_NAMES;
  }, [iconQuery]);

  const setOverride = (key: string, patchOption: Partial<OptionDef>) => {
    const current = draft.optionOverrides[key] ?? {};
    patch({ optionOverrides: { ...draft.optionOverrides, [key]: { ...current, ...patchOption } } });
  };

  const save = () => {
    if (!existing) addPreset({ ...draft, title: draft.title || t('untitled'), updatedAt: Date.now() });
    nav.back();
  };

  return (
    <div className="screen">
      <div className="header">
        <button type="button" className="icon-btn glass" onClick={nav.back} aria-label={t('back')}>
          <ArrowLeft size={20} />
        </button>
        <h1 className="title" style={{ flex: 1, fontSize: 24 }}>{existing ? t('edit') : t('add_preset_title')}</h1>
        {!existing && (
          <button type="button" className="icon-btn glass" onClick={save} aria-label={t('save')}>
            <Check size={20} />
          </button>
        )}
      </div>

      <div className="scroll">
        <div className="glass card">
          <p className="label">{t('title')}</p>
          <input className="text-input" style={{ marginTop: 8 }} value={draft.title} onChange={(e) => patch({ title: e.target.value })} />

          <p className="label" style={{ marginTop: 16 }}>{t('icon')}</p>
          <div className="row" style={{ marginTop: 8, gap: 8 }}>
            <span className="icon-cell" style={{ width: 46, height: 46 }}>
              <PresetIcon name={draft.icon} size={22} />
            </span>
            <input className="text-input" style={{ flex: 1 }} placeholder={t('search')} value={iconQuery} onChange={(e) => setIconQuery(e.target.value)} />
            <input
              className="text-input"
              style={{ width: 74, textAlign: 'center' }}
              placeholder={t('emoji')}
              value={ICON_NAMES.includes(draft.icon) ? '' : draft.icon}
              onChange={(e) => patch({ icon: e.target.value.slice(0, 4) || 'Sparkles' })}
            />
          </div>
          <div className="icon-grid">
            {icons.map((name) => (
              <button key={name} type="button" className={`icon-cell${draft.icon === name ? ' selected' : ''}`} onClick={() => patch({ icon: name })} aria-label={name}>
                <PresetIcon name={name} size={18} />
              </button>
            ))}
          </div>

          <p className="label" style={{ marginTop: 16 }}>{t('color')}</p>
          <div className="swatches" style={{ marginTop: 8 }}>
            {TOKENS.map((token) => (
              <button
                key={token}
                type="button"
                className={`swatch${draft.color === token ? ' selected' : ''}`}
                style={{ background: presetColor(token) }}
                onClick={() => patch({ color: token })}
                aria-label={token}
              />
            ))}
            <input type="color" value={/^#/.test(draft.color) ? draft.color : '#3E73B1'} onChange={(e) => patch({ color: e.target.value.toUpperCase() })} style={{ width: 34, height: 34, border: 'none', background: 'none' }} />
          </div>

          <p className="label" style={{ marginTop: 16 }}>{t('size')}</p>
          <div className="segmented" style={{ marginTop: 8 }}>
            {SIZES.map((size) => (
              <button key={size} type="button" className={draft.size === size ? 'active' : ''} onClick={() => patch({ size })}>
                {t(size)}
              </button>
            ))}
          </div>

          <p className="label" style={{ marginTop: 16 }}>{t('style')}</p>
          <div className="segmented" style={{ marginTop: 8 }}>
            {STYLES.map((style) => (
              <button key={style} type="button" className={draft.style === style ? 'active' : ''} onClick={() => patch({ style })}>
                {t(style)}
              </button>
            ))}
          </div>

          <p className="label" style={{ marginTop: 16 }}>{t('category')}</p>
          <input className="text-input" style={{ marginTop: 8 }} value={draft.category} onChange={(e) => patch({ category: e.target.value })} />
        </div>

        <div className="glass card">
          <p className="label">{t('prompt_text')}</p>
          <textarea className="text-area" style={{ marginTop: 8 }} value={draft.text} onChange={(e) => patch({ text: e.target.value })} placeholder={t('prompt_placeholder')} />
        </div>

        <div className="glass card">
          <p className="label">{t('detected_options')}</p>
          {options.length === 0 && <p className="hint" style={{ marginTop: 8 }}>{t('no_options_detected')}</p>}
          {options.map((option) => (
            <div className="detected-item" key={option.key}>
              <div className="row-between" style={{ minHeight: 0 }}>
                <span className="hint" style={{ fontFamily: 'ui-monospace, monospace' }}>{option.key}</span>
                <span className="hint">{t(option.kind === 'toggle' ? 'on_off' : option.kind)}</span>
              </div>
              <input className="text-input" style={{ marginTop: 6 }} value={option.label} onChange={(e) => setOverride(option.key, { label: e.target.value })} />
              <div className="option-row">
                <button type="button" className={`small-btn${option.adultOnly ? ' active' : ''}`} onClick={() => setOverride(option.key, { adultOnly: !option.adultOnly })}>
                  {t('adults_only')}
                </button>
                <select
                  className="small-btn"
                  value={option.dependsOn ?? ''}
                  onChange={(e) => setOverride(option.key, { dependsOn: e.target.value || undefined })}
                  style={{ background: 'transparent' }}
                >
                  <option value="">{t('linked_to')}: —</option>
                  {options.filter((o) => o.key !== option.key).map((o) => (
                    <option key={o.key} value={o.key}>{o.key}</option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
