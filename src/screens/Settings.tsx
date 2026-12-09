import { useRef, useState } from 'react';
import { ChevronRight, Download, RotateCcw, Upload } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { useStore } from '../store';
import { useNav } from '../nav';
import { changeLanguage, LANGS, type LangCode } from '../i18n';
import { buildBackup, parseBackup } from '../core/backup';
import { config } from '../config';
import licenses from '../licenses.json';
import type { Preset, Settings as SettingsType } from '../core/types';

type Pending = { presets: Preset[]; settings: SettingsType };

export default function SettingsScreen() {
  const { t } = useTranslation();
  const nav = useNav();
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  const presets = useStore((s) => s.presets);
  const replaceAll = useStore((s) => s.replaceAll);
  const resetApp = useStore((s) => s.resetApp);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [showLicenses, setShowLicenses] = useState(false);

  const flash = (message: string): void => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2400);
  };

  const exportBackup = async (): Promise<void> => {
    const json = buildBackup(presets, settings);
    if (Capacitor.isNativePlatform()) {
      const saved = await Filesystem.writeFile({ path: 'promptdeck-backup.json', data: json, directory: Directory.Cache, encoding: Encoding.UTF8 });
      await Share.share({ title: config.appName, files: [saved.uri] });
    } else {
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'promptdeck-backup.json';
      link.click();
      URL.revokeObjectURL(url);
    }
    flash(t('export_done'));
  };

  const readImport = async (file: File | undefined): Promise<void> => {
    if (!file) return;
    try {
      const parsed = parseBackup(await file.text());
      setPending(parsed);
    } catch {
      flash(t('import_failed'));
    }
  };

  const applyImport = async (mode: 'merge' | 'replace'): Promise<void> => {
    if (!pending) return;
    if (mode === 'replace') {
      await replaceAll(pending.presets, pending.settings);
    } else {
      const byId = new Map(presets.map((p) => [p.id, p]));
      for (const preset of pending.presets) byId.set(preset.id, preset);
      await replaceAll(Array.from(byId.values()), settings);
    }
    setPending(null);
    flash(t('import_done'));
  };

  return (
    <div className="screen">
      <div className="header">
        <h1 className="title" style={{ flex: 1 }}>{t('settings')}</h1>
      </div>
      <div className="scroll">
        <div className="glass card">
          <button type="button" className="row-between" style={{ width: '100%' }} onClick={() => nav.go({ name: 'appearance' })}>
            <span className="label">{t('appearance')}</span>
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="glass card">
          <p className="label">{t('language')}</p>
          {LANGS.map((lang) => (
            <button
              key={lang.code}
              type="button"
              className="row-between"
              style={{ width: '100%' }}
              onClick={() => {
                setSettings({ language: lang.code });
                void changeLanguage(lang.code as LangCode);
              }}
            >
              <span className={settings.language === lang.code ? 'label' : 'hint'}>{lang.label}</span>
              {settings.language === lang.code && <span style={{ color: 'var(--primary)' }}>●</span>}
            </button>
          ))}
        </div>

        <div className="glass card">
          <p className="label">{t('motion')}</p>
          <div className="segmented" style={{ marginTop: 10 }}>
            {(['full', 'reduced', 'off'] as const).map((key) => (
              <button key={key} type="button" className={settings.motion === key ? 'active' : ''} onClick={() => setSettings({ motion: key })}>
                {t(`motion_${key}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="glass card">
          <p className="label">{t('data')}</p>
          <button type="button" className="menu-item" onClick={() => void exportBackup()}>
            <Download size={17} /> {t('export_data')}
          </button>
          <button type="button" className="menu-item" onClick={() => fileRef.current?.click()}>
            <Upload size={17} /> {t('import_data')}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            style={{ display: 'none' }}
            onChange={(e) => {
              void readImport(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          {pending && (
            <div className="row" style={{ marginTop: 8 }}>
              <button type="button" className="pill-btn outlined" onClick={() => void applyImport('merge')}>{t('import_merge')}</button>
              <button type="button" className="pill-btn primary" onClick={() => void applyImport('replace')}>{t('import_replace')}</button>
            </div>
          )}
          <div className="divider" style={{ margin: '10px 0' }} />
          <button type="button" className="menu-item" style={{ color: '#ff8f86' }} onClick={() => setConfirmReset(true)}>
            <RotateCcw size={17} /> {t('reset_app')}
          </button>
          {confirmReset && (
            <div>
              <p className="hint">{t('reset_confirm')}</p>
              <div className="row" style={{ marginTop: 8 }}>
                <button type="button" className="pill-btn outlined" onClick={() => setConfirmReset(false)}>{t('cancel')}</button>
                <button
                  type="button"
                  className="pill-btn primary"
                  onClick={() => {
                    void resetApp();
                    setConfirmReset(false);
                  }}
                >
                  {t('reset_app')}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="glass card">
          <p className="label">{t('about')}</p>
          <p className="hint" style={{ marginTop: 6 }}>{config.appName} · {t('version')} {config.version}</p>
          <p className="hint" style={{ marginTop: 6 }}>{t('offline_note')}</p>
          <p className="hint" style={{ marginTop: 6 }}>{t('about_themes_note')}</p>
          <button type="button" className="menu-item" style={{ marginTop: 6 }} onClick={() => setShowLicenses((v) => !v)}>
            {t('licenses')}
          </button>
          {showLicenses && (
            <div style={{ maxHeight: 220, overflowY: 'auto' }}>
              {licenses.map((entry) => (
                <p key={entry.name} className="hint" style={{ fontFamily: 'ui-monospace, monospace', fontSize: 12 }}>
                  {entry.name} {entry.version} · {entry.license}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
      {toast && <div className="glass snackbar">{toast}</div>}
    </div>
  );
}
