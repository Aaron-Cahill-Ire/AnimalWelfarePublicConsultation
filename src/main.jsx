import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './components/App';
import './index.css';

/**
 * Application Entry Point
 * 
 * This is the main entry point for the Animal Welfare Submission Assistant.
 * It renders the App component into the DOM root element.
 */
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);


