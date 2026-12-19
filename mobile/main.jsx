import React from 'react';
import { createRoot } from 'react-dom/client';
import '../resources/css/app.css';
import { StudentPortalApp } from '../resources/js/StudentPortalApp.jsx';

const container = document.getElementById('root');

if (container) {
    createRoot(container).render(
        <React.StrictMode>
            <StudentPortalApp />
        </React.StrictMode>,
    );
}
