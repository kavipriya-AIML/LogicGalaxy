import React from 'react';
import ReactDOM from 'react-dom/client';
import { ClerkProvider } from '@clerk/react';
import { dark } from '@clerk/ui/themes';
import App from './App';
import './index.css';

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.warn('Service worker registration skipped:', err);
    });
  });
}

const CLERK_KEY = (import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined)?.trim();

const rootContent = CLERK_KEY ? (
  <ClerkProvider
    publishableKey={CLERK_KEY}
    appearance={{
      theme: dark,
      variables: {
        colorPrimary: '#06b6d4',
        colorBackground: '#0b1124',
        colorInput: '#050816',
        colorForeground: '#f8fafc',
        borderRadius: '0.75rem',
      },
    }}
  >
    <App />
  </ClerkProvider>
) : (
  <App />
);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>{rootContent}</React.StrictMode>
);
