import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './app/App';
import { AppProvider } from './app/AppContext';
import './styles/app.css';

// použitie uloženého vzhľadu ešte pred prvým vykreslením (bez preblesknutia)
try {
  const t = localStorage.getItem('simona-theme');
  document.documentElement.dataset.theme = t === 'dark' || t === 'system' ? t : 'light';
} catch {
  document.documentElement.dataset.theme = 'light';
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AppProvider>
        <App />
      </AppProvider>
    </BrowserRouter>
  </StrictMode>,
);
