import { AnimatePresence, motion } from 'motion/react';
import type { Settings } from '../core/types';
import { CUSTOM_BACKGROUND_ID } from './backgrounds';
import { useTheme } from './ThemeProvider';
import StarrySwirl from './backgrounds/StarrySwirl';
import StarryStill from './backgrounds/StarryStill';
import BoreasWind from './backgrounds/BoreasWind';
import LeReveShapes from './backgrounds/LeReveShapes';

export default function Background({ settings, customSrc }: { settings: Settings; customSrc: string | null }) {
  const { mode, motion: level, palette } = useTheme();
  const animated = level === 'full';
  const id = settings.backgroundId;
  const scrim = mode === 'dark' ? 'rgba(4,8,20,0.35)' : 'rgba(255,255,255,0.35)';

  const layer = () => {
    if (id === CUSTOM_BACKGROUND_ID) {
      return customSrc ? <img className="bg-photo" src={customSrc} alt="" /> : <StarryStill />;
    }
    if (id === 'starry-swirl') return animated ? <StarrySwirl palette={palette} /> : <StarryStill />;
    if (id === 'boreas-wind') return <BoreasWind paused={!animated} />;
    if (id === 'le-reve-shapes') return <LeReveShapes paused={!animated} />;
    return <StarryStill />;
  };

  return (
    <div className="bg-root" aria-hidden>
      <AnimatePresence initial={false}>
        <motion.div
          key={`${id}-${animated ? 'a' : 's'}`}
          className="bg-layer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {layer()}
        </motion.div>
      </AnimatePresence>
      <div className="bg-scrim" style={{ background: scrim }} />
    </div>
  );
}
