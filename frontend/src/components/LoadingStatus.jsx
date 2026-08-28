import { useState, useEffect } from 'react'
import { Sparkles, Compass, Feather } from 'lucide-react'

const ORACLE_QUOTES = [
  "Consulting ancient scrolls and star charts...",
  "Groq AI is forging multiple branching destinies...",
  "Weaving perils, puzzles, and hidden treasures...",
  "Inscribing choices into the mystical grimoire...",
  "Almost ready for your first passage..."
]

function LoadingStatus({ theme, model }) {
  const [quoteIndex, setQuoteIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % ORACLE_QUOTES.length)
    }, 2000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="grimoire-card skeuo-leather-cover loading-card">
      <div className="parchment-inner">
        <div className="grimoire-corner corner-tl"></div>
        <div className="grimoire-corner corner-tr"></div>
        <div className="grimoire-corner corner-bl"></div>
        <div className="grimoire-corner corner-br"></div>

        <div className="mystic-orb-container">
          <div className="mystic-orb-glow"></div>
          <div className="mystic-astrolabe">
            <Compass size={64} className="astrolabe-icon" />
          </div>
          <div className="floating-feather">
            <Feather size={28} className="feather-icon" />
          </div>
        </div>

        <div className="loading-headings">
          <span className="ink-flourish">&#10086; THE ORACLE AT WORK &#10086;</span>
          <h2 className="grimoire-title">Inscribing: {theme ? `"${theme.slice(0, 30)}..."` : "Your Quest"}</h2>
          
          <div className="model-pill-badge">
            <Sparkles size={14} style={{ marginRight: '6px' }} />
            Powered by Groq &bull; {model || 'Llama 3.3 70B'}
          </div>

          <p className="oracle-quote-text">
            <em>"{ORACLE_QUOTES[quoteIndex]}"</em>
          </p>
        </div>

        <div className="progress-tome-bar">
          <div className="progress-fill-wax"></div>
        </div>
      </div>
    </div>
  )
}

export default LoadingStatus