import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Check, ChevronDown, Copy, Share2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Capacitor } from '@capacitor/core';
import { Clipboard } from '@capacitor/clipboard';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Share } from '@capacitor/share';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { useStore } from '../store';
import { useNav } from '../nav';
import { compile } from '../core/compile';
import { defaultValues, isOn, mergeOptions, parseOptions } from '../core/optionParser';
import { adultAllowed, decideGender } from '../core/faces';
import type { OptionDef, Values } from '../core/types';
import OptionControl from '../components/OptionControl';
import ImagePanel, { emptySubject, type SubjectState } from '../components/ImagePanel';
import Sheet from '../components/Sheet';
import { PresetIcon } from '../components/icons';
import { presetColor } from '../components/PresetTile';
import { useTheme } from '../theme/ThemeProvider';

async function toJpegDataUrl(file: File, maxSide = 2048): Promise<string> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.92);
}

export default function Composer({ presetId }: { presetId: string }) {
  const { t } = useTranslation();
  const nav = useNav();
  const { motion: level } = useTheme();
  const preset = useStore((s) => s.presets.find((p) => p.id === presetId));
  const setLastValues = useStore((s) => s.setLastValues);

  const options = useMemo(
    () => (preset ? mergeOptions(parseOptions(preset.text), preset.optionOverrides) : []),
    [preset?.text, preset?.optionOverrides],
  );
  const [values, setValues] = useState<Values>(() => ({ ...defaultValues(options), ...(preset?.lastValues ?? {}) }));
  const [subject, setSubject] = useState<SubjectState>(emptySubject);
  const [hintFor, setHintFor] = useState<OptionDef | null>(null);
  const [previewOpen, setPreviewOpen] = useState(true);
  const [copied, setCopied] = useState(false);
  const [shakeKey, setShakeKey] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [changed, setChanged] = useState<number[]>([]);
  const previous = useRef<string>('');
  const saveTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!preset) return;
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => setLastValues(preset.id, values), 400);
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, [values, preset, setLastValues]);

  const mainFace = subject.mainIndex >= 0 ? subject.faces[subject.mainIndex] : undefined;
  const decision = decideGender(mainFace, subject.override);
  const adultOk = adultAllowed(mainFace, subject.adultConfirmed);

  const compiled = useMemo(
    () => (preset ? compile(preset.text, options, values, { gender: decision.gender, adultConfirmed: adultOk }) : ''),
    [preset?.text, options, values, decision.gender, adultOk],
  );

  useEffect(() => {
    const before = previous.current.split('\n');
    const after = compiled.split('\n');
    const lines: number[] = [];
    for (let i = 0; i < Math.max(before.length, after.length); i += 1) if (before[i] !== after[i]) lines.push(i);
    previous.current = compiled;
    if (lines.length === 0 || previous.current === '') return;
    setChanged(lines);
    const id = window.setTimeout(() => setChanged([]), 1200);
    return () => window.clearTimeout(id);
  }, [compiled]);

  const close = useCallback(() => {
    if (preset) setLastValues(preset.id, values);
    nav.back();
  }, [nav, preset, setLastValues, values]);

  const labelOf = (key: string): string => options.find((o) => o.key === key)?.label ?? key;

  const lockReason = (option: OptionDef): string | undefined => {
    if (option.dependsOn && !isOn(values[option.dependsOn] ?? 'OFF')) return t('needs_option', { option: labelOf(option.dependsOn) });
    if (option.adultOnly && !adultOk) return t('adult_locked');
    return undefined;
  };

  const visible = options.filter((option) => {
    if (!option.showIf) return true;
    if (option.showIf.key !== 'SUBJECT_GENDER') return true;
    if (decision.gender === 'unknown') return true;
    return decision.gender === option.showIf.equals;
  });

  const missingRequired = options.find((o) => o.kind === 'text' && o.required && !(values[o.key] ?? '').trim());

  const copy = async (): Promise<void> => {
    if (missingRequired) {
      setShakeKey(missingRequired.key);
      setToast(t('fill_required'));
      window.setTimeout(() => setShakeKey(null), 600);
      return;
    }
    await Clipboard.write({ string: compiled });
    if (Capacitor.isNativePlatform()) await Haptics.impact({ style: ImpactStyle.Light });
    setCopied(true);
    setToast(t('copy_done'));
    window.setTimeout(() => setCopied(false), 1600);
    window.setTimeout(() => setToast(null), 2000);
  };

  const share = async (): Promise<void> => {
    if (missingRequired) {
      setShakeKey(missingRequired.key);
      setToast(t('fill_required'));
      window.setTimeout(() => setShakeKey(null), 600);
      return;
    }
    const photo = subject.photos[0];
    try {
      if (!photo || !Capacitor.isNativePlatform()) {
        await Share.share({ text: compiled, dialogTitle: preset?.title });
        return;
      }
      const dataUrl = await toJpegDataUrl(photo.file);
      const path = `share-${Date.now()}.jpg`;
      const saved = await Filesystem.writeFile({ path, data: dataUrl.split(',')[1] ?? '', directory: Directory.Cache });
      await Share.share({ text: compiled, files: [saved.uri], dialogTitle: preset?.title });
      await Filesystem.deleteFile({ path, directory: Directory.Cache });
    } catch {
      setToast(t('share_failed'));
      window.setTimeout(() => setToast(null), 2400);
    }
  };

  if (!preset) return null;

  const lines = compiled.split('\n');
  const enter = level === 'full' ? { type: 'spring' as const, stiffness: 220, damping: 26 } : { duration: level === 'off' ? 0 : 0.12 };

  return (
    <div className="screen">
      <motion.div
        layoutId={`preset-${preset.id}`}
        className="glass"
        style={{ margin: 'calc(var(--safe-top) + 8px) 16px 0', padding: '10px 14px', display: 'flex', gap: 10, alignItems: 'center' }}
        transition={enter}
      >
        <button type="button" className="icon-btn" onClick={close} aria-label={t('back')}>
          <ArrowLeft size={20} />
        </button>
        <span className="tile-icon" style={{ color: presetColor(preset.color) }}>
          <PresetIcon name={preset.icon} size={18} />
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="tile-title" style={{ fontSize: 17 }}>{preset.title}</div>
          {preset.category && <div className="hint">{preset.category}</div>}
        </div>
      </motion.div>

      <div className="scroll" style={{ paddingTop: 12 }}>
        <div className="glass card">
          <ImagePanel value={subject} onChange={setSubject} />
        </div>

        <div className="glass card">
          <p className="label">{t('options')}</p>
          {visible.length === 0 && <p className="hint" style={{ marginTop: 8 }}>{t('no_options_detected')}</p>}
          {visible.map((option) => (
            <OptionControl
              key={option.key}
              option={option}
              value={values[option.key] ?? option.defaultValue}
              lockedReason={lockReason(option)}
              shake={shakeKey === option.key}
              onChange={(next) => setValues((v) => ({ ...v, [option.key]: next }))}
              onHint={() => setHintFor(option)}
            />
          ))}
        </div>

        <div className="glass card preview">
          <button type="button" className="row-between" style={{ width: '100%' }} onClick={() => setPreviewOpen((v) => !v)}>
            <span className="label">{t('preview')}</span>
            <motion.span animate={{ rotate: previewOpen ? 0 : -90 }} transition={{ duration: 0.18 }}>
              <ChevronDown size={18} />
            </motion.span>
          </button>
          {previewOpen && (
            <pre style={{ marginTop: 10 }}>
              {lines.map((line, index) => (
                <span key={index}>
                  {changed.includes(index) ? <mark>{line}</mark> : line}
                  {index < lines.length - 1 ? '\n' : ''}
                </span>
              ))}
            </pre>
          )}
        </div>
      </div>

      <div className="glass sticky-bar">
        <button type="button" className="pill-btn primary row" style={{ justifyContent: 'center', gap: 8 }} onClick={() => void copy()}>
          {copied ? <Check size={18} /> : <Copy size={18} />}
          {t('copy_prompt')}
        </button>
        <button type="button" className="pill-btn outlined row" style={{ justifyContent: 'center', gap: 8 }} onClick={() => void share()}>
          <Share2 size={18} />
          {t('share')}
        </button>
      </div>

      <Sheet open={Boolean(hintFor)} onClose={() => setHintFor(null)}>
        {hintFor && (
          <>
            <h2 className="card-title" style={{ fontSize: 20 }}>{hintFor.label}</h2>
            <p className="hint">{hintFor.hint ?? t('optional')}</p>
            {hintFor.choices && (
              <p className="hint" style={{ marginTop: 8 }}>{hintFor.choices.join(' · ')}</p>
            )}
          </>
        )}
      </Sheet>

      {toast && <div className="glass snackbar">{toast}</div>}
    </div>
  );
}
