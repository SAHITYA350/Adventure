import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton,
  useUser
} from '@clerk/clerk-react'
import { BookOpen, Sparkles, Key, Compass, Shield, Cpu } from 'lucide-react'
import StoryLoader from './components/StoryLoader'
import StoryGenerator from './components/StoryGenerator'
import './App.css'

const GROQ_MODELS = [
  { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B (Versatile - Recommended)', badge: 'Free / Best' },
  { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B (Instant)', badge: 'Free / Fast' },
  { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B (32k Context)', badge: 'Free' },
  { id: 'gemma2-9b-it', name: 'Gemma 2 9B (Google)', badge: 'Free' },
]

function HeaderBar({ isClerkConfigured, selectedModel, setSelectedModel }) {
  const [showConfigModal, setShowConfigModal] = useState(false)

  return (
    <header className="skeuo-header">
      <div className="header-inner">
        <Link to="/" className="brand-badge">
          <div className="wax-logo">
            <Compass className="icon-spin" size={24} />
          </div>
          <div className="brand-text">
            <h1 className="embossed-title">CHRONICLES OF AI</h1>
            <span className="sub-title">Choose Your Own Adventure &bull; Powered by Groq</span>
          </div>
        </Link>

        <div className="header-controls">
          {/* Model Selector */}
          <div className="model-selector-wrapper">
            <Cpu size={16} className="model-icon" />
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="skeuo-select"
              title="Select Groq AI Model"
            >
              {GROQ_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {/* Clerk Auth Section */}
          <div className="auth-section">
            {isClerkConfigured ? (
              <>
                <SignedOut>
                  <div className="auth-btn-group">
                    <SignInButton mode="modal">
                      <button className="skeuo-btn skeuo-btn-sm skeuo-btn-silver">
                        Sign In
                      </button>
                    </SignInButton>
                    <SignUpButton mode="modal">
                      <button className="skeuo-btn skeuo-btn-sm skeuo-btn-gold">
                        Sign Up
                      </button>
                    </SignUpButton>
                  </div>
                </SignedOut>

                <SignedIn>
                  <div className="user-profile-badge">
                    <UserButton
                      showName={true}
                      appearance={{
                        elements: {
                          userButtonAvatarBox: 'user-avatar-gold-border',
                          userButtonOuterIdentifier: 'user-name-embossed'
                        }
                      }}
                    />
                  </div>
                </SignedIn>
              </>
            ) : (
              <button
                onClick={() => setShowConfigModal(true)}
                className="skeuo-btn skeuo-btn-sm skeuo-btn-amber"
                title="Clerk Auth Setup Guide"
              >
                <Key size={14} style={{ marginRight: '6px' }} />
                Setup Clerk Auth
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Config Guide Modal */}
      {showConfigModal && (
        <div className="modal-overlay" onClick={() => setShowConfigModal(false)}>
          <div className="modal-content skeuo-parchment" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <Shield size={24} className="gold-icon" />
              <h3>Clerk Authentication Setup</h3>
              <button className="close-btn" onClick={() => setShowConfigModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <p>To enable <strong>Google Login</strong> and <strong>Email OTP / Forgot Password</strong>:</p>
              <ol className="setup-steps">
                <li>Log in to <a href="https://dashboard.clerk.com" target="_blank" rel="noreferrer">dashboard.clerk.com</a>.</li>
                <li>Go to <strong>API Keys</strong> and copy your <code>Publishable Key</code> (starts with <code>pk_test_...</code>).</li>
                <li>Paste it in <code>frontend/.env</code> as:
                  <pre className="code-snippet">VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here</pre>
                </li>
                <li>In Clerk Dashboard &gt; <strong>Social Connections</strong>, toggle <strong>Google</strong> ON.</li>
                <li>In Clerk Dashboard &gt; <strong>Email, Phone, Username</strong>, ensure <strong>Email OTP</strong> and <strong>Password Reset OTP</strong> are ON.</li>
              </ol>
            </div>
            <div className="modal-footer">
              <button className="skeuo-btn skeuo-btn-gold" onClick={() => setShowConfigModal(false)}>
                Got It!
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

function App({ isClerkConfigured = false }) {
  const [selectedModel, setSelectedModel] = useState('llama-3.3-70b-versatile')

  return (
    <Router>
      <div className="adventure-desk">
        <HeaderBar
          isClerkConfigured={isClerkConfigured}
          selectedModel={selectedModel}
          setSelectedModel={setSelectedModel}
        />

        <main className="main-stage">
          <Routes>
            <Route path="/story/:id" element={<StoryLoader />} />
            <Route path="/" element={<StoryGenerator selectedModel={selectedModel} />} />
          </Routes>
        </main>

        <footer className="skeuo-footer">
          <div className="footer-brass">
            <span>&bull; Powered by Groq Ultra-Fast AI &bull; Branching Story Engine &bull;</span>
          </div>
        </footer>
      </div>
    </Router>
  )
}

export default App

