'use client'

import { useState } from 'react'
import { FaMicrophone, FaTimes } from 'react-icons/fa'
import { callAIAgent } from '@/lib/aiAgent'

const VOICE_AGENT_ID = '69860ffbb659262a2205ba20'

export default function VoiceButton() {
  const [isOpen, setIsOpen] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [response, setResponse] = useState('')
  const [error, setError] = useState('')

  const handleVoiceInput = async () => {
    setIsListening(true)
    setError('')

    // Simulated voice input for now - in production would use Web Speech API
    setTimeout(async () => {
      const simulatedTranscript = 'Check my carbon credits'
      setTranscript(simulatedTranscript)
      setIsListening(false)

      // Process with voice agent
      const result = await callAIAgent(simulatedTranscript, VOICE_AGENT_ID)

      if (result.success) {
        const voiceResponse = result.response.result
        setResponse(voiceResponse.action || voiceResponse.transcribed_text || 'Command processed')
      } else {
        setError(result.error || 'Voice processing failed')
      }
    }, 2000)
  }

  return (
    <>
      {/* Floating Voice Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 right-4 z-50 bg-green-600 text-white rounded-full p-4 shadow-lg hover:bg-green-700 transition-all"
      >
        <FaMicrophone className="text-2xl" />
      </button>

      {/* Voice Overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">Voice Assistant</h3>
              <button
                onClick={() => {
                  setIsOpen(false)
                  setTranscript('')
                  setResponse('')
                  setError('')
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <FaTimes className="text-xl" />
              </button>
            </div>

            <div className="text-center">
              <button
                onClick={handleVoiceInput}
                disabled={isListening}
                className={`mx-auto mb-4 rounded-full p-8 transition-all ${
                  isListening
                    ? 'bg-red-500 animate-pulse'
                    : 'bg-green-600 hover:bg-green-700'
                }`}
              >
                <FaMicrophone className="text-4xl text-white" />
              </button>

              <p className="text-sm text-gray-600 mb-4">
                {isListening ? 'Listening...' : 'Tap to speak'}
              </p>

              {transcript && (
                <div className="bg-gray-100 rounded-lg p-3 mb-3">
                  <p className="text-sm font-medium text-gray-700">You said:</p>
                  <p className="text-gray-800">{transcript}</p>
                </div>
              )}

              {response && (
                <div className="bg-green-50 rounded-lg p-3 mb-3">
                  <p className="text-sm font-medium text-green-700">Response:</p>
                  <p className="text-gray-800">{response}</p>
                </div>
              )}

              {error && (
                <div className="bg-red-50 rounded-lg p-3">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <div className="mt-4 text-xs text-gray-500">
                <p>Try saying:</p>
                <p className="italic">"Check my carbon credits"</p>
                <p className="italic">"Find best markets for wheat"</p>
                <p className="italic">"Scan this plant"</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
