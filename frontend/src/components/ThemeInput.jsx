import { useState } from 'react'
import { Sparkles, Wand2, Compass, Flame, Skull, Rocket, Castle, ShieldAlert } from 'lucide-react'

const THEME_PRESETS = [
  {
    title: "Dragon's Lair",
    icon: Flame,
    desc: "Delve into volcanic ruins to retrieve the Sun Crystal from an ancient wyrm.",
    prompt: "A dangerous fantasy dungeon crawl where you infiltrate an active volcano to steal the Sun Crystal from an elder dragon."
  },
  {
    title: "Cyberpunk Heist",
    icon: Sparkles,
    desc: "In neon-soaked Neo-Tokyo, hack a megacorp's orbital databank.",
    prompt: "A high-stakes cyberpunk thriller in Neo-Tokyo where a rogue cyborg hacker plans an impossible raid on a megacorporation's AI vault."
  },
  {
    title: "Haunted Manor",
    icon: Skull,
    desc: "Survive midnight in Ravencrest Manor where paintings watch your every step.",
    prompt: "A gothic horror mystery in Ravencrest Manor, an eerie Victorian mansion filled with occult traps, restless spirits, and shifting hallways."
  },
  {
    title: "Cosmic Odyssey",
    icon: Rocket,
    desc: "Investigate a derelict alien space cruiser drifting near a black hole.",
    prompt: "A hard sci-fi cosmic adventure investigating an ancient derelict alien starship adrift at the event horizon of a supermassive black hole."
  },
  {
    title: "Kingdom's Fate",
    icon: Castle,
    desc: "As a royal envoy, negotiate peace or unleash war between rival empires.",
    prompt: "An epic medieval political intrigue and kingdom adventure where your decisions decide whether two mighty empires forge peace or fall into total war."
  }
]

function ThemeInput({ onSubmit, selectedModel }) {
  const [theme, setTheme] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!theme.trim()) {
      setError('Please enter an adventure theme or select one of the scrolls below')
      return
    }
    setError('')
    onSubmit(theme)
  }

  const handleSelectPreset = (presetPrompt) => {
    setTheme(presetPrompt)
    setError('')
    onSubmit(presetPrompt)
  }

  return (
    <div className="grimoire-card skeuo-leather-cover">
      <div className="parchment-inner">
        <div className="grimoire-ribbon"></div>
        <div className="grimoire-corner corner-tl"></div>
        <div className="grimoire-corner corner-tr"></div>
        <div className="grimoire-corner corner-bl"></div>
        <div className="grimoire-corner corner-br"></div>

        <div className="card-heading">
          <span className="ink-flourish">&#10086; CHAPTER ONE &#10086;</span>
          <h2 className="grimoire-title">Inscribe Your Quest</h2>
          <p className="parchment-subtitle">
            Enter any theme or choose a legendary chronicle below. The Groq Oracle will craft an entirely unique, multi-path branching adventure.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="theme-form">
          <div className="parchment-input-group">
            <textarea
              rows={3}
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              placeholder="Describe your quest (e.g. In a sunken submerged city, an underwater explorer discovers an ancient Atlantean power source...)"
              className={`parchment-textarea ${error ? 'input-error' : ''}`}
            />
            {error && <p className="error-scroll-text">{error}</p>}
          </div>

          <div className="form-actions">
            <button type="submit" className="skeuo-btn skeuo-btn-lg skeuo-btn-gold">
              <Wand2 size={20} style={{ marginRight: '8px' }} />
              Forge Adventure
            </button>
          </div>
        </form>

        <div className="presets-shelf">
          <div className="shelf-divider">
            <span className="divider-label">Or Inscribe a Legendary Scroll</span>
          </div>

          <div className="preset-grid">
            {THEME_PRESETS.map((preset, index) => {
              const IconComp = preset.icon
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleSelectPreset(preset.prompt)}
                  className="preset-card"
                >
                  <div className="preset-icon-badge">
                    <IconComp size={18} />
                  </div>
                  <div className="preset-info">
                    <h4>{preset.title}</h4>
                    <p>{preset.desc}</p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ThemeInput