// App entry point, routing provider, authentication provider, and styles.
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import './style.css';
import faviconUrl from './assets/images/devtrack_logo_icon .ico?url';

const faviconLink = document.querySelector('link[rel="icon"]');
// Browser tab icon setup when the matching link is present.
if (faviconLink) {
  faviconLink.href = faviconUrl;
  faviconLink.type = 'image/x-icon';
}

// Routed application render inside the shared providers.
ReactDOM.createRoot(document.getElementById('app')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
