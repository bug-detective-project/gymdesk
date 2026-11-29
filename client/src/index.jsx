import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router';
import App from './App';
import { createAppStore } from './store';
import { loadLocation, persistLocation } from './store/locationSlice';
import '@fontsource-variable/inter';
import './styles/base.css';
import './styles/app.css';

const store = createAppStore({ location: loadLocation() });
persistLocation(store);

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>,
);
