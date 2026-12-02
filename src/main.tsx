import '@fontsource/gloock/400.css';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/cormorant-garamond/600-italic.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/600.css';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { loadLocaleBundle } from './i18n';
import { detectLocaleDefaults } from './utils/currency';

async function bootstrap() {
  const defaults = detectLocaleDefaults();
  if (defaults.language === 'ar') {
    await Promise.all([
      import('@fontsource/el-messiri/500.css'),
      import('@fontsource/el-messiri/600.css'),
      import('@fontsource/el-messiri/700.css'),
      import('@fontsource/ibm-plex-sans-arabic/400.css'),
      import('@fontsource/ibm-plex-sans-arabic/500.css'),
      import('@fontsource/ibm-plex-sans-arabic/600.css'),
      import('@fontsource/ibm-plex-sans-arabic/700.css'),
    ]);
  }
  const initialLocaleBundle = await loadLocaleBundle(defaults.language);
  createRoot(document.getElementById('root')!).render(
    <App
      initialLanguage={defaults.language}
      initialCurrency={defaults.currency}
      initialLocaleBundle={initialLocaleBundle}
    />
  );
}

void bootstrap();
