import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource/cairo/400.css';
import '@fontsource/cairo/700.css';
import './index.css';
import App from './App';
import { detectLanguage, initI18n } from './i18n';

async function start(): Promise<void> {
  await initI18n(detectLanguage());
  const root = document.getElementById('root');
  if (!root) return;
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void start();
