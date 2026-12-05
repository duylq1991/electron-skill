import React from 'react';
import { createRoot } from 'react-dom/client';
import { Notes } from './features/notes/Notes.jsx';
import './style.css';
createRoot(document.getElementById('root')).render(<Notes />);
