import { useState, useEffect } from 'react'
import confetti from 'canvas-confetti'
import {
  BookOpen,
  Trophy,
  Skull,
  RotateCcw,
  PlusCircle,
  Share2,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Volume2,
  VolumeX
} from 'lucide-react'

// Web Audio sound synthesizer for immersive skeuomorphic clicks
const playAudioEffect = (type, enabled) => {
  if (!enabled) return
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)

    if (type === 'page') {
      osc.type = 'sine'
      osc.frequency.setValueAtTime(420, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.12)
      gain.gain.setValueAtTime(0.15, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12)
      osc.start()
      osc.stop(ctx.currentTime + 0.12)
    } else if (type === 'win') {
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(523.25, ctx.currentTime) // C5
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1) // E5
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2) // G5
      osc.frequency.setValueAtTime(1046.50, ctx.currentTime + 0.3) // C6
      gain.gain.setValueAtTime(0.2, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6)
      osc.start()
      osc.stop(ctx.currentTime + 0.6)
    } else if (type === 'lose') {
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(300, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.4)
      gain.gain.setValueAtTime(0.2, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4)
      osc.start()
      osc.stop(ctx.currentTime + 0.4)
    }
  } catch (e) {
    // Ignore audio errors if audio context blocked
  }
}

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V']

function StoryGame({ story, onNewStory }) {
  const [currentNodeId, setCurrentNodeId] = useState(null)
  const [currentNode, setCurrentNode] = useState(null)
  const [options, setOptions] = useState([])
  const [isEnding, setIsEnding] = useState(false)
  const [isWinningEnding, setIsWinningEnding] = useState(false)
  const [stepCount, setStepCount] = useState(1)
  const [pathHistory, setPathHistory] = useState([])
  const [soundEnabled, setSoundEnabled] = useState(true)

  useEffect(() => {
    if (story && story.root_node) {
      const rootNodeId = story.root_node.id
      setCurrentNodeId(rootNodeId)
      setPathHistory([story.root_node.content.slice(0, 45) + '...'])
    }
  }, [story])

  useEffect(() => {
    if (currentNodeId && story && story.all_nodes) {
      const node = story.all_nodes[currentNodeId]
      if (!node) return

      setCurrentNode(node)
      setIsEnding(Boolean(node.is_ending))
      setIsWinningEnding(Boolean(node.is_winning_ending))

      if (!node.is_ending && node.options && node.options.length > 0) {
        setOptions(node.options)
      } else {
        setOptions([])
      }

      // Handle endings
      if (node.is_ending) {
        if (node.is_winning_ending) {
          playAudioEffect('win', soundEnabled)
          confetti({
            particleCount: 120,
            spread: 80,
            origin: { y: 0.6 },
            colors: ['#ffd700', '#d4af37', '#ffffff', '#e67e22']
          })
        } else {
          playAudioEffect('lose', soundEnabled)
        }
      }
    }
  }, [currentNodeId, story, soundEnabled])

  const chooseOption = (optionId, optionText) => {
    playAudioEffect('page', soundEnabled)
    setStepCount((prev) => prev + 1)
    setPathHistory((prev) => [...prev, optionText])
    setCurrentNodeId(optionId)
  }

  const restartStory = () => {
    playAudioEffect('page', soundEnabled)
    if (story && story.root_node) {
      setStepCount(1)
      setPathHistory([story.root_node.content.slice(0, 45) + '...'])
      setCurrentNodeId(story.root_node.id)
    }
  }

  return (
    <div className="tome-wrapper">
      {/* Grimoire Bound Book Container */}
      <div className="grimoire-book skeuo-leather-cover">
        {/* Leather Trim & Rivets */}
        <div className="book-spine-crease"></div>
        <div className="book-corner corner-tl"></div>
        <div className="book-corner corner-tr"></div>
        <div className="book-corner corner-bl"></div>
        <div className="book-corner corner-br"></div>

        {/* Parchment Spread */}
        <div className="book-parchment-spread">
          {/* Header Plaque */}
          <div className="story-header-plaque">
            <div className="plaque-left">
              <span className="chapter-badge">Chapter &bull; Passage {stepCount}</span>
              <h2 className="story-title-embossed">{story?.title || 'An Epic Adventure'}</h2>
            </div>

            <div className="plaque-right">
              <button
                className="sound-toggle-btn"
                onClick={() => setSoundEnabled(!soundEnabled)}
                title={soundEnabled ? 'Disable sound effects' : 'Enable sound effects'}
              >
                {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
              </button>
            </div>
          </div>

          <div className="story-pages-layout">
            {/* Story Content Card */}
            <div className="page-content-area">
              {currentNode && (
                <div className="story-node-box">
                  <div className="parchment-text">
                    <p className="narrative-paragraph">
                      <span className="drop-cap">{currentNode.content.charAt(0)}</span>
                      {currentNode.content.slice(1)}
                    </p>
                  </div>

                  {/* Ending States */}
                  {isEnding ? (
                    <div className={`story-outcome-card ${isWinningEnding ? 'outcome-victory' : 'outcome-defeat'}`}>
                      <div className={`wax-seal-large ${isWinningEnding ? 'seal-gold' : 'seal-crimson'}`}>
                        {isWinningEnding ? <Trophy size={36} /> : <Skull size={36} />}
                      </div>

                      <h3 className="outcome-title">
                        {isWinningEnding ? 'TRIUMPH ACHIEVED!' : 'YOUR JOURNEY HAS ENDED'}
                      </h3>

                      <p className="outcome-desc">
                        {isWinningEnding
                          ? 'Against perilous odds, your wisdom and courage have led you to a glorious victory!'
                          : 'Fate was merciless on this path. Your adventure concludes in the shadows.'}
                      </p>

                      <div className="ending-actions">
                        <button onClick={restartStory} className="skeuo-btn skeuo-btn-gold">
                          <RotateCcw size={18} style={{ marginRight: '6px' }} />
                          Replay Adventure
                        </button>
                        {onNewStory && (
                          <button onClick={onNewStory} className="skeuo-btn skeuo-btn-silver">
                            <PlusCircle size={18} style={{ marginRight: '6px' }} />
                            New Quest
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    /* Interactive Choices */
                    <div className="story-choices-container">
                      <div className="choices-heading">
                        <Sparkles size={16} className="sparkle-icon" />
                        <span>What course shall you choose?</span>
                      </div>

                      <div className="options-grid">
                        {options.map((option, index) => (
                          <button
                            key={index}
                            onClick={() => chooseOption(option.node_id, option.text)}
                            className="choice-beveled-card"
                          >
                            <div className="choice-numeral">
                              {ROMAN_NUMERALS[index] || index + 1}
                            </div>
                            <div className="choice-text">
                              {option.text}
                            </div>
                            <ArrowRight size={18} className="choice-arrow" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Book Controls & Navigation Footer */}
          <div className="tome-footer-controls">
            <button onClick={restartStory} className="skeuo-btn skeuo-btn-sm skeuo-btn-silver">
              <RotateCcw size={15} style={{ marginRight: '5px' }} />
              Restart from Beginning
            </button>

            {onNewStory && (
              <button onClick={onNewStory} className="skeuo-btn skeuo-btn-sm skeuo-btn-gold">
                <PlusCircle size={15} style={{ marginRight: '5px' }} />
                Embark on New Adventure
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default StoryGame