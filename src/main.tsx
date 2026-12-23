import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { settleExpired } from './online/record';
import './styles.css';

settleExpired();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
