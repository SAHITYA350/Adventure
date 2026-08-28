import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import ThemeInput from "./ThemeInput.jsx"
import LoadingStatus from "./LoadingStatus.jsx"
import { API_BASE_URL } from "../util.js"
import { AlertCircle, RotateCcw } from "lucide-react"

function StoryGenerator({ selectedModel }) {
    const navigate = useNavigate()
    const [theme, setTheme] = useState("")
    const [jobId, setJobId] = useState(null)
    const [jobStatus, setJobStatus] = useState(null)
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        let pollInterval

        if (jobId && (jobStatus === "pending" || jobStatus === "processing")) {
            pollInterval = setInterval(() => {
                pollJobStatus(jobId)
            }, 2500)
        }

        return () => {
            if (pollInterval) {
                clearInterval(pollInterval)
            }
        }
    }, [jobId, jobStatus])

    const generateStory = async (questTheme) => {
        setLoading(true)
        setError(null)
        setTheme(questTheme)

        try {
            const response = await axios.post(`${API_BASE_URL}/stories/create`, {
                theme: questTheme,
                model_name: selectedModel
            })
            const { job_id, status } = response.data
            setJobId(job_id)
            setJobStatus(status)

            pollJobStatus(job_id)
        } catch (e) {
            setLoading(false)
            setError(`Failed to invoke the Groq Oracle: ${e.response?.data?.detail || e.message}`)
        }
    }

    const pollJobStatus = async (id) => {
        try {
            const response = await axios.get(`${API_BASE_URL}/jobs/${id}`)
            const { status, story_id, error: jobError } = response.data
            setJobStatus(status)

            if (status === "completed" && story_id) {
                fetchStory(story_id)
            } else if (status === "failed" || jobError) {
                setError(jobError || "The Oracle failed to inscribe this chapter.")
                setLoading(false)
            }
        } catch (e) {
            if (e.response?.status !== 404) {
                setError(`Failed to check story status: ${e.message}`)
                setLoading(false)
            }
        }
    }

    const fetchStory = async (id) => {
        try {
            setLoading(false)
            setJobStatus("completed")
            navigate(`/story/${id}`)
        } catch (e) {
            setError(`Failed to load story parchment: ${e.message}`)
            setLoading(false)
        }
    }

    const reset = () => {
        setJobId(null)
        setJobStatus(null)
        setError(null)
        setTheme("")
        setLoading(false)
    }

    return (
        <div className="story-generator-container">
            {error && (
                <div className="skeuo-error-scroll">
                    <div className="error-wax-seal">
                        <AlertCircle size={28} />
                    </div>
                    <div className="error-scroll-body">
                        <h3>A Misfortune Has Occurred</h3>
                        <p>{error}</p>
                        <button onClick={reset} className="skeuo-btn skeuo-btn-silver skeuo-btn-sm">
                            <RotateCcw size={16} style={{ marginRight: '6px' }} />
                            Try Another Quest
                        </button>
                    </div>
                </div>
            )}

            {!jobId && !error && !loading && (
                <ThemeInput onSubmit={generateStory} selectedModel={selectedModel} />
            )}

            {loading && <LoadingStatus theme={theme} model={selectedModel} />}
        </div>
    )
}

export default StoryGenerator