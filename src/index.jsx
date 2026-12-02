import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './containers/App.jsx';
import { readStoredTheme } from './hooks/useTheme.js';
import './styles/main.scss';

document.documentElement.dataset.theme = readStoredTheme();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
