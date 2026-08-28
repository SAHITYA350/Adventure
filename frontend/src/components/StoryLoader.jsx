import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import LoadingStatus from './LoadingStatus.jsx'
import StoryGame from './StoryGame.jsx'
import { API_BASE_URL } from '../util.js'
import { AlertCircle, RotateCcw } from 'lucide-react'

function StoryLoader() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [story, setStory] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadStory(id)
  }, [id])

  const loadStory = async (storyId) => {
    setLoading(true)
    setError(null)

    try {
      const response = await axios.get(`${API_BASE_URL}/stories/${storyId}/complete`)
      setStory(response.data)
      setLoading(false)
    } catch (err) {
      if (err.response?.status === 404) {
        setError("This parchment or chapter could not be located in the archives.")
      } else {
        setError("Failed to unseal this story parchment.")
      }
      setLoading(false)
    }
  }

  const createNewStory = () => {
    navigate('/')
  }

  if (loading) {
    return <LoadingStatus theme="Chapter" />
  }

  if (error) {
    return (
      <div className="story-loader-wrapper">
        <div className="skeuo-error-scroll">
          <div className="error-wax-seal">
            <AlertCircle size={28} />
          </div>
          <div className="error-scroll-body">
            <h3>Chronicle Missing</h3>
            <p>{error}</p>
            <button onClick={createNewStory} className="skeuo-btn skeuo-btn-gold skeuo-btn-sm">
              <RotateCcw size={16} style={{ marginRight: '6px' }} />
              Return to Story Inscriber
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (story) {
    return (
      <div className="story-loader-wrapper">
        <StoryGame story={story} onNewStory={createNewStory} />
      </div>
    )
  }

  return null
}

export default StoryLoader

