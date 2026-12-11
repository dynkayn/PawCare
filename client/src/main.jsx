import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { Toaster } from 'react-hot-toast'
import App from './App'
import ErrorBoundary from './components/common/ErrorBoundary'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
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
                <ErrorBoundary>
                  <App />
                </ErrorBoundary>
                <Toaster
                  position="top-center"
                  toastOptions={{
                    duration: 3200,
                    styles: {
                      borderRadius: '12px',
                      fontSize: '14px',
                      padding: '12px 16px',
                    },
                  }}
                />
              </CartProvider>
            </AuthProvider>
          </HomeContentProvider>
        </SettingsProvider>
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>
)
