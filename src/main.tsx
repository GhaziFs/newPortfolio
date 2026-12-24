
import React from 'react';
import ReactDOM from 'react-dom/client';
// The particles experiment. The site's own page is App.tsx with index.css, unused on this branch.
import App from './particles/App';
import './particles/particles.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
