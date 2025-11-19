import { StrictMode } from 'react';
import * as React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './styles/table-compact.css';
import App from './App.tsx';

// Runtime integrity check (only logs in production preview build)
if (!import.meta.env.DEV) {
  // Basic sanity assertions to help diagnose blank screen hook dispatcher issues
  console.info('[diag] React version', React.version);
  if (!React.useRef) {
    console.error('[diag] React.useRef missing – possible duplicate React or broken prebundle');
  }
}

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('#root element not found');

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>
);
