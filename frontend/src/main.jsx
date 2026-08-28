import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ClerkProvider } from '@clerk/clerk-react'
import './index.css'
import App from './App.jsx'

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

const hasValidClerkKey = PUBLISHABLE_KEY && 
  (PUBLISHABLE_KEY.startsWith('pk_test_') || PUBLISHABLE_KEY.startsWith('pk_live_')) &&
  !PUBLISHABLE_KEY.includes('placeholder')

// Automatically clean up stale Clerk dev-browser tokens if instance or key was changed
try {
  const storedPk = localStorage.getItem('__clerk_current_pk')
  if (storedPk !== PUBLISHABLE_KEY) {
    const keysToRemove = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && (key.includes('clerk') || key.includes('__clerk') || key.includes('__client'))) {
        keysToRemove.push(key)
      }
    }
    keysToRemove.forEach(k => localStorage.removeItem(k))

    document.cookie.split(';').forEach(c => {
      const name = c.trim().split('=')[0]
      if (name.includes('clerk') || name.includes('__client') || name.includes('__session')) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=localhost;`
      }
    })

    if (PUBLISHABLE_KEY) {
      localStorage.setItem('__clerk_current_pk', PUBLISHABLE_KEY)
    }
  }
} catch (e) {
  // Ignore storage access errors
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {hasValidClerkKey ? (
      <ClerkProvider publishableKey={PUBLISHABLE_KEY} afterSignOutUrl="/">
        <App isClerkConfigured={true} />
      </ClerkProvider>
    ) : (
      <App isClerkConfigured={false} />
    )}
  </StrictMode>,
)


