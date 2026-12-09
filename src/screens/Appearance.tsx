import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ChevronDown, Heart, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../store';
import { useNav } from '../nav';
import { backgrounds, CUSTOM_BACKGROUND_ID } from '../theme/backgrounds';
import { GLASS_STYLES, resolveGlass } from '../theme/glass';
import { useTheme } from '../theme/ThemeProvider';
import Slider from '../components/Slider';
import Switch from '../components/Switch';
import { backgroundFromFile } from '../core/photo';
import { config } from '../config';
import type { GlassFine, GlassStyleId, Palette } from '../core/types';

const DYNAMIC_COLORS_SUPPORTED = false;

const gradientOf = (palette: Palette): string =>
  `linear-gradient(165deg, ${palette.primary} 0%, ${palette.secondary} 58%, ${palette.accent} 100%)`;

export default function Appearance() {
  const { t } = useTranslation();
  const nav = useNav();
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  const setCustomBackground = useStore((s) => s.setCustomBackground);
  const customSrc = useStore((s) => s.customSrc);
  const { tokens, glass } = useTheme();
  const [openFine, setOpenFine] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const fine: GlassFine = settings.glassFine ?? {
    blur: glass.blur,
    opacity: glass.opacity,
    saturation: glass.saturation,
    border: glass.border,
    noise: glass.noise,
    radius: glass.radius,
  };

  const setFine = (patch: Partial<GlassFine>): void => setSettings({ glassFine: { ...fine, ...patch } });

  const currentPalette = useMemo<Palette>(
    () => backgrounds.find((b) => b.id === settings.backgroundId)?.palette ?? settings.customPalette ?? backgrounds[0].palette,
    [settings.backgroundId, settings.customPalette],
  );

  const backgroundPaint =
    settings.backgroundId === CUSTOM_BACKGROUND_ID && customSrc ? `url(${customSrc}) center / cover` : gradientOf(currentPalette);

  const pickPhoto = async (file: File | undefined): Promise<void> => {
    if (!file) return;
    const { dataUrl, palette } = await backgroundFromFile(file);
    await setCustomBackground(dataUrl, palette);
  };

  const thumbFor = (id: string, palette: Palette): string =>
    id === CUSTOM_BACKGROUND_ID && customSrc ? `url(${customSrc}) center / cover` : gradientOf(palette);

  return (
    <div className="screen">
      <div className="header">
        <button type="button" className="icon-btn" onClick={nav.back} aria-label={t('back')}>
          <ArrowLeft size={22} />
        </button>
      </div>
      <div className="scroll" style={{ paddingTop: 0 }}>
        <h1 className="title" style={{ marginBottom: 14 }}>{t('appearance')}</h1>

        <div className="glass card">
          <h2 className="card-title">{t('mode')}</h2>
          <div className="pill-row">
            <button type="button" className={`pill-btn${settings.mode === 'light' ? ' active' : ''}`} onClick={() => setSettings({ mode: 'light' })}>
              {t('light')}
            </button>
            <button type="button" className={`pill-btn${settings.mode === 'dark' ? ' active' : ''}`} onClick={() => setSettings({ mode: 'dark' })}>
              {t('dark')}
            </button>
          </div>
          <div className="divider" style={{ margin: '16px 0 4px' }} />
          <div className="row-between">
            <span className="label" style={{ flex: 1 }}>{t('glass_buttons')}</span>
            <Switch checked={settings.glassButtons} onChange={(v) => setSettings({ glassButtons: v })} label={t('glass_buttons')} />
          </div>
          <p className="hint">{t('glass_buttons_sub')}</p>
          {DYNAMIC_COLORS_SUPPORTED && (
            <>
              <div className="divider" style={{ margin: '12px 0 4px' }} />
              <div className="row-between">
                <div style={{ flex: 1 }}>
                  <span className="label">{t('dynamic_colors')}</span>
                  <p className="hint">{t('dynamic_colors_sub')}</p>
                </div>
                <Switch checked={settings.dynamicColors} onChange={(v) => setSettings({ dynamicColors: v })} label={t('dynamic_colors')} />
              </div>
            </>
          )}
        </div>

        <div className="glass card">
          <h2 className="card-title">{t('background')}</h2>
          <p className="hint">{t('background_desc')}</p>
          <div className="thumb-row" style={{ marginTop: 12 }}>
            {backgrounds.map((bg) => (
              <button
                key={bg.id}
                type="button"
                className={`bg-thumb${settings.backgroundId === bg.id ? ' selected' : ''}`}
                onClick={() => setSettings({ backgroundId: bg.id })}
                aria-label={bg.id}
              >
                <span className="bg-thumb-inner" style={{ background: thumbFor(bg.id, bg.palette) }} />
              </button>
            ))}
            {customSrc && (
              <button
                type="button"
                className={`bg-thumb${settings.backgroundId === CUSTOM_BACKGROUND_ID ? ' selected' : ''}`}
                onClick={() => setSettings({ backgroundId: CUSTOM_BACKGROUND_ID })}
                aria-label={t('photo_from_phone')}
              >
                <span className="bg-thumb-inner" style={{ background: thumbFor(CUSTOM_BACKGROUND_ID, currentPalette) }} />
              </button>
            )}
            <button type="button" className="bg-thumb add" onClick={() => fileRef.current?.click()} aria-label={t('photo_from_phone')}>
              <Plus size={20} />
            </button>
          </div>
          <button type="button" className="pill-btn outlined" style={{ marginTop: 14 }} onClick={() => fileRef.current?.click()}>
            {t('photo_from_phone')}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(e) => {
              void pickPhoto(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>

        <div className="glass card">
          <h2 className="card-title">{t('glass_style')}</h2>
          <div className="glass-row">
            {GLASS_STYLES.map((style) => {
              const preview = resolveGlass(style.id, null, true, tokens);
              return (
                <button
                  key={style.id}
                  type="button"
                  className={`glass-tile${settings.glassStyleId === style.id ? ' selected' : ''}`}
                  onClick={() => setSettings({ glassStyleId: style.id as GlassStyleId, glassFine: null })}
                >
                  <span className="sq" style={{ background: backgroundPaint }}>
                    <span
                      className="pill"
                      style={{
                        background: `rgb(${preview.tintTriplet} / ${Math.min(0.9, preview.opacity + 0.15)})`,
                        backdropFilter: `blur(${Math.min(12, preview.blur / 2)}px) saturate(${preview.saturation})`,
                        WebkitBackdropFilter: `blur(${Math.min(12, preview.blur / 2)}px) saturate(${preview.saturation})`,
                        border: `1px solid rgba(255,255,255,${preview.border + 0.1})`,
                      }}
                    />
                  </span>
                  <span>{t(`glass_${style.id}`)}</span>
                </button>
              );
            })}
          </div>

          <button type="button" className="row-between" style={{ width: '100%', marginTop: 14 }} onClick={() => setOpenFine((v) => !v)}>
            <span className="label">{t('fine_tune')}</span>
            <motion.span animate={{ rotate: openFine ? 180 : 0 }} transition={{ duration: 0.18 }}>
              <ChevronDown size={18} />
            </motion.span>
          </button>
          <AnimatePresence initial={false}>
            {openFine && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.24 }} style={{ overflow: 'hidden' }}>
                <Slider label={t('blur')} value={fine.blur} min={0} max={50} step={1} onChange={(v) => setFine({ blur: v })} format={(v) => `${Math.round(v)} px`} />
                <Slider label={t('transparency')} value={1 - fine.opacity} min={0} max={0.95} step={0.01} onChange={(v) => setFine({ opacity: 1 - v })} format={(v) => `${Math.round(v * 100)}%`} />
                <Slider label={t('saturation')} value={fine.saturation} min={1} max={2.2} step={0.05} onChange={(v) => setFine({ saturation: v })} format={(v) => `${v.toFixed(2)}×`} />
                <Slider label={t('border')} value={fine.border} min={0} max={1} step={0.02} onChange={(v) => setFine({ border: v })} format={(v) => `${Math.round(v * 100)}%`} />
                <Slider label={t('grain')} value={fine.noise} min={0} max={0.1} step={0.005} onChange={(v) => setFine({ noise: v })} format={(v) => `${(v * 100).toFixed(1)}%`} />
                <Slider label={t('corner_radius')} value={fine.radius} min={12} max={36} step={1} onChange={(v) => setFine({ radius: v })} format={(v) => `${Math.round(v)} dp`} />
                <button type="button" className="small-btn" style={{ marginTop: 8 }} onClick={() => setSettings({ glassFine: null })}>
                  {t('reset')}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div style={{ textAlign: 'center', padding: '10px 0 4px' }}>
          {config.donateUrl !== '' && (
            <a className="pill-btn outlined" href={config.donateUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: 'auto', padding: '0 22px', textDecoration: 'none', marginBottom: 12 }}>
              <Heart size={16} /> {t('donate')}
            </a>
          )}
          <p className="hint">{t('version')} {config.version}</p>
          <p className="hint">{config.copyrightLine}</p>
        </div>
      </div>
    </div>
  );
}
