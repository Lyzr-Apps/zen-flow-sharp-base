'use client'

import { useState, useRef } from 'react'
import { FaCamera, FaImage, FaBolt, FaTimes, FaCheckCircle, FaExclamationCircle, FaTrash } from 'react-icons/fa'
import Header from '@/components/Header'
import BottomNav from '@/components/BottomNav'
import VoiceButton from '@/components/VoiceButton'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import type { PlantDetectionResponse, OutbreakData } from '@/lib/types'

const PLANT_DETECTION_AGENT_ID = '69860f19812c228b6df027c9'
const OUTBREAK_MONITOR_AGENT_ID = '69860f384960d911281c76d9'

export default function ScannerPage() {
  const [cameraActive, setCameraActive] = useState(false)
  const [flashOn, setFlashOn] = useState(false)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [scanning, setScanning] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const [plantData, setPlantData] = useState<PlantDetectionResponse | null>(null)
  const [outbreakAlert, setOutbreakAlert] = useState<OutbreakData | null>(null)
  const [error, setError] = useState('')
  const [pointsAnimation, setPointsAnimation] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      setSelectedImage(e.target?.result as string)
      setCameraActive(false)
    }
    reader.readAsDataURL(file)

    // Upload and scan
    await scanImage(file)
  }

  const scanImage = async (file: File) => {
    setScanning(true)
    setError('')
    setPlantData(null)
    setOutbreakAlert(null)

    try {
      // Upload image first
      const uploadResult = await uploadFiles(file)

      if (!uploadResult.success || uploadResult.asset_ids.length === 0) {
        setError('Failed to upload image')
        setScanning(false)
        return
      }

      // Call Plant Detection Agent
      const detectionResult = await callAIAgent(
        'Analyze this plant image and identify the species. Check if it is invasive.',
        PLANT_DETECTION_AGENT_ID,
        { assets: uploadResult.asset_ids }
      )

      if (detectionResult.success) {
        // Parse plant detection response
        const result = detectionResult.response.result

        const plantResponse: PlantDetectionResponse = {
          species: result.species || result.plant_name || 'Unknown Plant',
          confidence: result.confidence || result.confidence_percentage || 85,
          invasive: result.invasive === true || result.is_invasive === true,
          destruction_instructions: result.destruction_instructions || result.removal_method,
          points_earned: result.invasive ? 50 : 25
        }

        setPlantData(plantResponse)
        setShowResults(true)

        // Trigger points animation
        if (plantResponse.points_earned) {
          setPointsAnimation(true)
          setTimeout(() => setPointsAnimation(false), 2000)
        }

        // Check for outbreak patterns
        if (plantResponse.invasive) {
          checkOutbreak(plantResponse.species)
        }
      } else {
        setError(detectionResult.error || 'Plant detection failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Scanning failed')
    } finally {
      setScanning(false)
    }
  }

  const checkOutbreak = async (species: string) => {
    try {
      const outbreakResult = await callAIAgent(
        `Check for outbreak patterns of ${species} in surrounding area`,
        OUTBREAK_MONITOR_AGENT_ID
      )

      if (outbreakResult.success) {
        const result = outbreakResult.response.result

        const outbreakData: OutbreakData = {
          outbreak_detected: result.outbreak_detected === true,
          threat_level: result.threat_level || 'medium',
          affected_area: result.affected_area || 'Your region',
          description: result.description || `Multiple sightings of ${species} detected nearby`,
          recommended_action: result.recommended_action || 'Report and remove immediately'
        }

        if (outbreakData.outbreak_detected) {
          setOutbreakAlert(outbreakData)
        }
      }
    } catch (err) {
      console.error('Outbreak check failed:', err)
    }
  }

  const handleCapture = () => {
    // Simulate camera capture - in production would use actual camera API
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 480
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.fillStyle = '#4ade80'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = '#ffffff'
      ctx.font = '24px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('Sample Plant Image', canvas.width / 2, canvas.height / 2)
    }

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' })
        const url = URL.createObjectURL(blob)
        setSelectedImage(url)
        setCameraActive(false)
        scanImage(file)
      }
    })
  }

  const resetScanner = () => {
    setSelectedImage(null)
    setShowResults(false)
    setPlantData(null)
    setOutbreakAlert(null)
    setError('')
    setCameraActive(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header farmName="Green Valley Farm" points={1250} carbonCredits={45.8} />

      <main className="container mx-auto px-4 py-6">
        {/* Outbreak Alert Banner */}
        {outbreakAlert && outbreakAlert.outbreak_detected && (
          <div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-4 shadow-md mb-6">
            <div className="flex items-start space-x-3">
              <FaExclamationCircle className="text-red-600 text-xl mt-1" />
              <div>
                <h3 className="font-bold text-red-800">Outbreak Alert - {outbreakAlert.threat_level.toUpperCase()}</h3>
                <p className="text-sm text-red-700 mt-1">{outbreakAlert.description}</p>
                <p className="text-sm text-red-600 mt-2 font-medium">
                  Action: {outbreakAlert.recommended_action}
                </p>
              </div>
            </div>
          </div>
        )}

        {!cameraActive && !selectedImage && (
          <div className="space-y-4">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">Plant Scanner</h1>

            {/* Camera Button */}
            <button
              onClick={() => setCameraActive(true)}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow"
            >
              <FaCamera className="text-4xl mx-auto mb-2" />
              <p className="font-bold text-lg">Open Camera</p>
              <p className="text-sm text-blue-100 mt-1">Capture plant image</p>
            </button>

            {/* Gallery Upload Button */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full bg-white text-gray-800 border-2 border-gray-300 rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow"
            >
              <FaImage className="text-4xl mx-auto mb-2 text-gray-600" />
              <p className="font-bold text-lg">Upload from Gallery</p>
              <p className="text-sm text-gray-600 mt-1">Select existing photo</p>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />

            {/* Info Card */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
              <h3 className="font-bold text-blue-800 mb-2">How It Works</h3>
              <ul className="space-y-2 text-sm text-blue-700">
                <li className="flex items-start space-x-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>Capture or upload a clear photo of the plant</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>AI identifies species and checks if invasive</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>Earn points for scanning and removing invasives</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>Get outbreak alerts if patterns detected nearby</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* Camera Interface */}
        {cameraActive && (
          <div className="fixed inset-0 bg-black z-50">
            <div className="relative w-full h-full">
              {/* Camera preview simulation */}
              <div className="w-full h-full bg-gradient-to-br from-green-900 to-green-700 flex items-center justify-center">
                <div className="text-white text-center">
                  <FaCamera className="text-6xl mx-auto mb-4 opacity-50" />
                  <p className="text-lg opacity-75">Camera Preview</p>
                </div>
              </div>

              {/* Guide Frame */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="border-4 border-white border-dashed rounded-lg w-80 h-80 opacity-50"></div>
              </div>

              {/* Top Controls */}
              <div className="absolute top-4 left-4 right-4 flex justify-between items-center">
                <button
                  onClick={() => setCameraActive(false)}
                  className="bg-black bg-opacity-50 text-white rounded-full p-3"
                >
                  <FaTimes className="text-xl" />
                </button>
                <button
                  onClick={() => setFlashOn(!flashOn)}
                  className={`bg-black bg-opacity-50 text-white rounded-full p-3 ${
                    flashOn ? 'text-yellow-300' : ''
                  }`}
                >
                  <FaBolt className="text-xl" />
                </button>
              </div>

              {/* Bottom Controls */}
              <div className="absolute bottom-8 left-0 right-0 flex justify-center items-center space-x-4">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-white bg-opacity-30 rounded-full p-4"
                >
                  <FaImage className="text-white text-2xl" />
                </button>

                {/* Capture Button */}
                <button
                  onClick={handleCapture}
                  className="bg-white rounded-full p-6 shadow-lg border-4 border-white"
                >
                  <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-blue-600"></div>
                </button>

                <div className="w-16"></div>
              </div>
            </div>
          </div>
        )}

        {/* Scanning Animation */}
        {scanning && selectedImage && (
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-green-600 mx-auto mb-4"></div>
            <p className="text-lg font-bold text-gray-800">Analyzing Plant...</p>
            <p className="text-sm text-gray-600 mt-2">AI is identifying species</p>
          </div>
        )}

        {/* Results Modal */}
        {showResults && plantData && !scanning && (
          <div className="bg-white rounded-lg shadow-xl overflow-hidden">
            {/* Image Preview */}
            {selectedImage && (
              <div className="relative h-64 bg-gray-200">
                <img src={selectedImage} alt="Scanned plant" className="w-full h-full object-cover" />
                <button
                  onClick={resetScanner}
                  className="absolute top-4 right-4 bg-white rounded-full p-2 shadow-lg"
                >
                  <FaTimes className="text-gray-600" />
                </button>
              </div>
            )}

            <div className="p-6">
              {/* Species Name */}
              <h2 className="text-2xl font-bold text-gray-800 mb-2">{plantData.species}</h2>

              {/* Confidence Meter */}
              <div className="mb-4">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm text-gray-600">Confidence</span>
                  <span className="text-sm font-bold text-gray-800">{plantData.confidence}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full transition-all"
                    style={{ width: `${plantData.confidence}%` }}
                  ></div>
                </div>
              </div>

              {/* Invasive Status */}
              <div
                className={`rounded-lg p-4 mb-4 ${
                  plantData.invasive
                    ? 'bg-red-50 border-2 border-red-300'
                    : 'bg-green-50 border-2 border-green-300'
                }`}
              >
                <div className="flex items-center space-x-2 mb-2">
                  {plantData.invasive ? (
                    <FaExclamationCircle className="text-red-600 text-2xl" />
                  ) : (
                    <FaCheckCircle className="text-green-600 text-2xl" />
                  )}
                  <h3 className={`font-bold text-lg ${plantData.invasive ? 'text-red-800' : 'text-green-800'}`}>
                    {plantData.invasive ? 'INVASIVE SPECIES' : 'Safe Plant'}
                  </h3>
                </div>

                {plantData.invasive && plantData.destruction_instructions && (
                  <div className="mt-3">
                    <p className="text-sm font-medium text-red-700 mb-1">Destruction Instructions:</p>
                    <p className="text-sm text-red-600">{plantData.destruction_instructions}</p>
                  </div>
                )}
              </div>

              {/* Points Earned */}
              {plantData.points_earned && (
                <div
                  className={`bg-gradient-to-r from-yellow-400 to-yellow-500 text-white rounded-lg p-4 text-center mb-4 ${
                    pointsAnimation ? 'animate-pulse' : ''
                  }`}
                >
                  <p className="text-sm font-medium">Points Earned</p>
                  <p className="text-3xl font-bold">+{plantData.points_earned}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="space-y-3">
                {plantData.invasive && (
                  <button className="w-full bg-red-600 text-white rounded-lg py-3 font-bold hover:bg-red-700 transition-colors flex items-center justify-center space-x-2">
                    <FaTrash />
                    <span>Mark as Destroyed</span>
                  </button>
                )}

                <button
                  onClick={resetScanner}
                  className="w-full bg-green-600 text-white rounded-lg py-3 font-bold hover:bg-green-700 transition-colors"
                >
                  Scan Another Plant
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-300 rounded-lg p-4">
            <p className="text-red-800 font-medium">{error}</p>
            <button
              onClick={resetScanner}
              className="mt-2 text-red-600 hover:text-red-800 underline text-sm"
            >
              Try Again
            </button>
          </div>
        )}
      </main>

      <BottomNav />
      <VoiceButton />
    </div>
  )
}
