import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { isNativeApp } from './services/api.ts';

if (!isNativeApp() && 'serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.warn('Service worker registration skipped:', err);
    });
  });
}

createRoot(document.getElementById('root')!).render(<App />);
