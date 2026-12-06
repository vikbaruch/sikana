import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './lib/auth';
import { ThemeProvider } from './lib/theme';
import { ToastProvider } from './lib/toast';
import { registerSW } from './lib/pwa';
import './index.css';

const tree = (
  <StrictMode><BrowserRouter><ThemeProvider><AuthProvider><ToastProvider><App /></ToastProvider></AuthProvider></ThemeProvider></BrowserRouter></StrictMode>
);
const root = document.getElementById('root')!;
// Prerendered public pages are hydrated; the app shell (empty root) is rendered fresh.
if (root.children.length) hydrateRoot(root, tree); else createRoot(root).render(tree);
registerSW();
