// React uygulamasını başlatır ve ortak stil dosyalarını yükler.
import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/archivo/standard.css';
import App from './App.jsx';
import './styles.css';
import './studio-theme.css';
import './project.css';

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
