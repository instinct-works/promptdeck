import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, Reorder, motion } from 'motion/react';
import { Plus, Search, Trash2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { newId, ordered, useStore } from '../store';
import { useNav } from '../nav';
import PresetTile from '../components/PresetTile';
import Sheet from '../components/Sheet';
import { spring } from '../theme/motion';
import { useTheme } from '../theme/ThemeProvider';
import { seedPrompt } from '../seed/seed';
import type { Preset } from '../core/types';

const LONG_PRESS_MS = 450;

export default function Library() {
  const { t } = useTranslation();
  const nav = useNav();
  const { motion: level } = useTheme();
  const presets = useStore((s) => s.presets);
  const addPreset = useStore((s) => s.addPreset);
  const updatePreset = useStore((s) => s.updatePreset);
  const removePreset = useStore((s) => s.removePreset);
  const restorePreset = useStore((s) => s.restorePreset);
  const duplicatePreset = useStore((s) => s.duplicatePreset);
  const reorder = useStore((s) => s.reorder);
  const saveSeedPrompt = useStore((s) => s.saveSeedPrompt);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [editMode, setEditMode] = useState(false);
  const [menuFor, setMenuFor] = useState<Preset | null>(null);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState('');
  const [deleted, setDeleted] = useState<Preset | null>(null);
  const [seedDraft, setSeedDraft] = useState('');
  const pressTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!deleted) return;
    const id = window.setTimeout(() => setDeleted(null), 6000);
    return () => window.clearTimeout(id);
  }, [deleted]);

  const categories = useMemo(() => {
    const set = new Set(presets.map((p) => p.category).filter(Boolean));
    return ['all', ...Array.from(set)];
  }, [presets]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ordered(presets).filter((p) => {
      const inCategory = category === 'all' || p.category === category;
      const matches = !q || p.title.toLowerCase().includes(q) || p.text.toLowerCase().includes(q);
      return inCategory && matches;
    });
  }, [presets, query, category]);

  const ids = list.map((p) => p.id);

  const startPress = (preset: Preset) => {
    pressTimer.current = window.setTimeout(() => setMenuFor(preset), LONG_PRESS_MS);
  };
  const cancelPress = () => {
    if (pressTimer.current) window.clearTimeout(pressTimer.current);
    pressTimer.current = null;
  };

  const createFromDraft = () => {
    const text = draft.trim();
    if (!text) return;
    const now = Date.now();
    const preset: Preset = {
      id: newId(),
      title: text.split('\n')[0].slice(0, 60) || t('untitled'),
      icon: 'Sparkles',
      color: 'primary',
      size: 'small',
      style: 'glass',
      category: 'General',
      pinned: false,
      order: now,
      text,
      optionOverrides: {},
      lastValues: {},
      createdAt: now,
      updatedAt: now,
    };
    addPreset(preset);
    setCreating(false);
    setDraft('');
    nav.go({ name: 'editor', id: preset.id });
  };

  const remove = (preset: Preset) => {
    removePreset(preset.id);
    setMenuFor(null);
    setDeleted(preset);
  };

  return (
    <div className="screen">
      <div className="header">
        <h1 className="title" style={{ flex: 1 }}>{t('presets')}</h1>
        <button type="button" className="small-btn" onClick={() => setEditMode((v) => !v)}>
          {editMode ? t('done') : t('edit_mode')}
        </button>
      </div>

      <div className="scroll">
        <div className="search-row">
          <label className="search-box">
            <Search size={17} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('search')} />
          </label>
        </div>
        <div className="chips">
          {categories.map((c) => (
            <button key={c} type="button" className={`chip${category === c ? ' active' : ''}`} onClick={() => setCategory(c)}>
              {c === 'all' ? t('all') : c}
            </button>
          ))}
        </div>

        {presets.length === 0 && (
          <div className="empty">
            <svg width="96" height="96" viewBox="0 0 96 96" fill="none" aria-hidden>
              <rect x="10" y="16" width="34" height="26" rx="8" stroke="currentColor" strokeWidth="2" opacity="0.5" />
              <rect x="52" y="16" width="34" height="26" rx="8" stroke="currentColor" strokeWidth="2" opacity="0.5" />
              <rect x="10" y="50" width="76" height="30" rx="10" stroke="currentColor" strokeWidth="2" opacity="0.7" />
              <path d="M26 65h16M42 65h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
            </svg>
            <p className="subtitle" style={{ textAlign: 'center' }}>{t('empty_library')}</p>
            {!seedPrompt && (
              <div className="glass card" style={{ width: '100%', textAlign: 'start', marginBottom: 80 }}>
                <p className="label">{t('seed_missing')}</p>
                <p className="hint">{t('seed_missing_hint')}</p>
                <textarea className="text-area" style={{ minHeight: 140, marginTop: 10 }} value={seedDraft} onChange={(e) => setSeedDraft(e.target.value)} />
                <button type="button" className="pill-btn primary" style={{ marginTop: 10, width: '100%' }} onClick={() => { if (seedDraft.trim()) saveSeedPrompt(seedDraft.trim()); setSeedDraft(''); }}>
                  {t('save_seed')}
                </button>
              </div>
            )}
          </div>
        )}

        {list.length > 0 && (
          <Reorder.Group as="div" axis="y" values={ids} onReorder={(next) => reorder(next as string[])} className="grid">
            {list.map((preset) => (
              <Reorder.Item
                key={preset.id}
                value={preset.id}
                as="div"
                dragListener={editMode}
                layoutId={`preset-${preset.id}`}
                className={`glass tile ${preset.size} ${preset.style}`}
                style={{ opacity: deleted?.id === preset.id ? 0.4 : 1 }}
                transition={{ layout: spring.ui }}
                whileTap={editMode ? undefined : { scale: 0.97 }}
                animate={editMode && level === 'full' ? { rotate: [-1.2, 1.2] } : { rotate: 0 }}
                onPointerDown={() => startPress(preset)}
                onPointerUp={cancelPress}
                onPointerLeave={cancelPress}
                onPointerCancel={cancelPress}
                onClick={() => {
                  if (editMode) return;
                  cancelPress();
                  nav.go({ name: 'composer', id: preset.id });
                }}
              >
                <PresetTile preset={preset} />
                {editMode && (
                  <button
                    type="button"
                    className="tile-delete"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      remove(preset);
                    }}
                  >
                    <X size={15} />
                  </button>
                )}
              </Reorder.Item>
            ))}
          </Reorder.Group>
        )}
      </div>

      {!(presets.length === 0 && !seedPrompt) && (
        <motion.button type="button" className="fab" whileTap={{ scale: 0.94 }} onClick={() => setCreating(true)} aria-label={t('add_preset')}>
          <Plus size={26} />
        </motion.button>
      )}

      <Sheet open={creating} onClose={() => setCreating(false)}>
        <h2 className="card-title">{t('add_preset_title')}</h2>
        <textarea className="text-area" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t('paste_hint')} />
        <div className="row" style={{ marginTop: 12 }}>
          <button type="button" className="pill-btn outlined" onClick={() => { setCreating(false); setDraft(''); nav.go({ name: 'editor', id: null }); }}>
            {t('write_prompt')}
          </button>
          <button type="button" className="pill-btn primary" onClick={createFromDraft} disabled={!draft.trim()}>
            {t('create')}
          </button>
        </div>
      </Sheet>

      <Sheet open={Boolean(menuFor)} onClose={() => setMenuFor(null)}>
        {menuFor && (
          <>
            <h2 className="card-title" style={{ fontSize: 20 }}>{menuFor.title}</h2>
            <button type="button" className="menu-item" onClick={() => { nav.go({ name: 'editor', id: menuFor.id }); setMenuFor(null); }}>
              {t('edit')}
            </button>
            <button type="button" className="menu-item" onClick={() => { duplicatePreset(menuFor.id); setMenuFor(null); }}>
              {t('duplicate')}
            </button>
            <button type="button" className="menu-item" onClick={() => { updatePreset(menuFor.id, { pinned: !menuFor.pinned }); setMenuFor(null); }}>
              {menuFor.pinned ? t('unpin') : t('pin')}
            </button>
            <button type="button" className="menu-item" style={{ color: '#ff8f86' }} onClick={() => remove(menuFor)}>
              <Trash2 size={17} /> {t('delete')}
            </button>
          </>
        )}
      </Sheet>

      <AnimatePresence>
        {deleted && (
          <motion.div className="glass snackbar" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: 0.2 }}>
            <span>{t('deleted_preset')}</span>
            <button type="button" onClick={() => { restorePreset(deleted); setDeleted(null); }}>
              {t('undo')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
