import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { Toaster } from 'react-hot-toast'

const rootElement = document.getElementById('root')

if (rootElement) {
  createRoot(rootElement).render(
    <React.StrictMode>
      <BrowserRouter>
        <AuthProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
                fontSize: '13px',
                borderRadius: '10px',
                padding: '12px 16px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
              },
              success: {
                iconTheme: { primary: '#16a34a', secondary: '#f0fdf4' },
              },
              error: {
                iconTheme: { primary: '#dc2626', secondary: '#fef2f2' },
              },
            }}
          />
          <App />
        </AuthProvider>
      </BrowserRouter>
    </React.StrictMode>
  )
}
