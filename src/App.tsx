import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Library as LibraryIcon, Settings as SettingsIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useStore } from './store';
import { ThemeProvider, useTheme } from './theme/ThemeProvider';
import Background from './theme/Background';
import { NavContext, type Nav, type View } from './nav';
import { changeLanguage, type LangCode } from './i18n';
import { spring, dur } from './theme/motion';
import Library from './screens/Library';
import Editor from './screens/Editor';
import Composer from './screens/Composer';
import SettingsScreen from './screens/Settings';
import Appearance from './screens/Appearance';

function AppInner({ ready }: { ready: boolean }) {
  const [stack, setStack] = useState<View[]>([{ name: 'library' }]);
  const stackRef = useRef(stack);
  stackRef.current = stack;
  const top = stack[stack.length - 1];
  const { motion: motionLevel } = useTheme();

  const go = useCallback((view: View) => setStack((s) => [...s, view]), []);
  const back = useCallback(() => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)), []);
  const tab = useCallback((name: 'library' | 'settings') => setStack([{ name }]), []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const listener = CapacitorApp.addListener('backButton', () => {
      if (stackRef.current.length > 1) setStack((s) => s.slice(0, -1));
      else void CapacitorApp.exitApp();
    });
    return () => {
      void listener.then((handle) => handle.remove());
    };
  }, []);

  const nav: Nav = { view: top, go, back, tab };
  const activeTab = top.name === 'settings' || top.name === 'appearance' ? 'settings' : 'library';
  const layer = top.name !== 'library' && top.name !== 'settings';
  const fade = motionLevel === 'off' ? 0 : motionLevel === 'reduced' ? 0.12 : dur.base;
  const enter = motionLevel === 'full' ? spring.soft : { duration: fade };

  return (
    <NavContext.Provider value={nav}>
      <div className="app">
        <div className="screen" style={{ pointerEvents: layer ? 'none' : 'auto' }}>
          {top.name === 'settings' ? <SettingsScreen /> : top.name === 'library' ? <Library /> : null}
          {!layer && <BottomBar active={activeTab} onPick={tab} />}
        </div>

        <AnimatePresence>
          {top.name === 'composer' && (
            <motion.div key={`composer-${top.id}`} className="screen" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={enter}>
              <Composer presetId={top.id} />
            </motion.div>
          )}
          {top.name === 'editor' && (
            <motion.div key="editor" className="screen" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={enter}>
              <Editor presetId={top.id} />
            </motion.div>
          )}
          {top.name === 'appearance' && (
            <motion.div key="appearance" className="screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: fade }}>
              <Appearance />
            </motion.div>
          )}
        </AnimatePresence>
        {!ready && <div className="screen" style={{ background: 'rgba(6,10,22,0.6)' }} />}
      </div>
    </NavContext.Provider>
  );
}

function BottomBar({ active, onPick }: { active: 'library' | 'settings'; onPick: (name: 'library' | 'settings') => void }) {
  const { t } = useTranslation();
  return (
    <div className="glass bottom-bar">
      <button className={active === 'library' ? 'active' : ''} onClick={() => onPick('library')}>
        <LibraryIcon size={18} />
        {t('library')}
      </button>
      <button className={active === 'settings' ? 'active' : ''} onClick={() => onPick('settings')}>
        <SettingsIcon size={18} />
        {t('settings')}
      </button>
    </div>
  );
}

function Chrome() {
  const { mode } = useTheme();
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    void StatusBar.setStyle({ style: mode === 'dark' ? Style.Dark : Style.Light });
    void StatusBar.setOverlaysWebView({ overlay: true });
  }, [mode]);
  return null;
}

export default function App() {
  const { ready, settings, init, customSrc } = useStore();

  useEffect(() => {
    void init();
  }, [init]);

  useEffect(() => {
    void changeLanguage(settings.language as LangCode);
  }, [settings.language]);

  return (
    <ThemeProvider settings={settings}>
      <Background settings={settings} customSrc={customSrc} />
      <Chrome />
      <AppInner ready={ready} />
    </ThemeProvider>
  );
}
