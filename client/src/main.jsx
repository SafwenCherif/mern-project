import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './redux/store';
import { AuthProvider } from './context/AuthContext';
import App from './App';
import './index.css';

// 1. Provider (outermost) gives every component access to the Redux store.
// 2. AuthProvider wraps the router, so every page (and the Navbar) can call useAuth().
// 3. BrowserRouter gives the app clean URLs (/events/123) using the History API.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <AuthProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AuthProvider>
    </Provider>
  </React.StrictMode>
);
