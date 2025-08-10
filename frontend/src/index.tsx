import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Debug line to check if root element exists
const rootElement = document.getElementById('root');
console.log('Root element found:', rootElement);

if (!rootElement) {
  throw new Error('Root element with id="root" not found in HTML!');
}

const root = ReactDOM.createRoot(rootElement);
root.render(<App />);
