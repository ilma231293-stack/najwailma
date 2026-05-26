// Import React dan ReactDOM untuk membuat aplikasi React
import React from 'react';
import ReactDOM from 'react-dom/client';
// Import stylesheet global aplikasi
import './index.css';
// Import komponen utama App
import App from './App';

// Buat root React di dalam elemen dengan id "root" di public/index.html
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    {/* Render komponen App */}
    <App />
  </React.StrictMode>
);
