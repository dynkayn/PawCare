import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import App from './App'
import AppToaster from './components/common/AppToaster'
import ErrorBoundary from './components/common/ErrorBoundary'
import { AuthProvider } from './context/AuthContext'
import { LogoutProvider } from './context/LogoutContext'
import { CartProvider } from './context/CartContext'
import { FavoritesProvider } from './context/FavoritesContext'
import { SettingsProvider } from './context/SettingsContext'
import { HomeContentProvider } from './context/HomeContentContext'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <SettingsProvider>
          <HomeContentProvider>
            <AuthProvider>
              <CartProvider>
                <FavoritesProvider>
                  <LogoutProvider>
                    <ErrorBoundary>
                      <App />
                    </ErrorBoundary>
                  </LogoutProvider>
                </FavoritesProvider>
                <AppToaster />
              </CartProvider>
            </AuthProvider>
          </HomeContentProvider>
        </SettingsProvider>
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>
)
