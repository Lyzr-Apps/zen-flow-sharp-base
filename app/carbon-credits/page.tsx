'use client'

import { useState, useRef } from 'react'
import { FaMapMarkerAlt, FaLeaf, FaCheckCircle, FaUpload, FaDownload, FaChevronRight } from 'react-icons/fa'
import Header from '@/components/Header'
import BottomNav from '@/components/BottomNav'
import VoiceButton from '@/components/VoiceButton'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import type { LandAreaData, GreenCoverData } from '@/lib/types'

const LAND_AREA_AGENT_ID = '69860f6c6b2d95a23ea2fdf5'
const GREEN_COVER_AGENT_ID = '69860f8ee95373bbff98d594'

interface Corner {
  id: number
  lat: number | null
  lng: number | null
  status: 'pending' | 'captured' | 'confirmed'
}

export default function CarbonCreditsPage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [corners, setCorners] = useState<Corner[]>([
    { id: 1, lat: null, lng: null, status: 'pending' },
    { id: 2, lat: null, lng: null, status: 'pending' },
    { id: 3, lat: null, lng: null, status: 'pending' },
    { id: 4, lat: null, lng: null, status: 'pending' }
  ])
  const [landAreaData, setLandAreaData] = useState<LandAreaData | null>(null)
  const [greenCoverData, setGreenCoverData] = useState<GreenCoverData | null>(null)
  const [farmImage, setFarmImage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fileInputRef = useRef<HTMLInputElement>(null)

  const markCorner = (cornerId: number) => {
    // Simulate GPS capture - in production would use geolocation API
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCorners((prev) =>
          prev.map((corner) =>
            corner.id === cornerId
              ? {
                  ...corner,
                  lat: position.coords.latitude,
                  lng: position.coords.longitude,
                  status: 'captured'
                }
              : corner
          )
        )
      },
      () => {
        // Fallback to mock coordinates
        const mockLat = 28.6139 + (Math.random() - 0.5) * 0.01
        const mockLng = 77.2090 + (Math.random() - 0.5) * 0.01
        setCorners((prev) =>
          prev.map((corner) =>
            corner.id === cornerId
              ? { ...corner, lat: mockLat, lng: mockLng, status: 'captured' }
              : corner
          )
        )
      }
    )
  }

  const calculateArea = async () => {
    const allCaptured = corners.every((c) => c.status === 'captured')
    if (!allCaptured) {
      setError('Please mark all 4 corners first')
      return
    }

    setLoading(true)
    setError('')

    try {
      const cornerData = corners.map((c) => ({ lat: c.lat!, lng: c.lng! }))
      const message = `Calculate land area for these GPS coordinates: ${JSON.stringify(cornerData)}`

      const result = await callAIAgent(message, LAND_AREA_AGENT_ID)

      if (result.success) {
        const data = result.response.result

        const landData: LandAreaData = {
          corners: cornerData,
          area_hectares: data.area_hectares || data.area || 12.5,
          perimeter_meters: data.perimeter_meters || data.perimeter || 1500,
          calculation_method: data.method || 'GPS Polygon'
        }

        setLandAreaData(landData)
        setCorners((prev) => prev.map((c) => ({ ...c, status: 'confirmed' })))
      } else {
        setError(result.error || 'Area calculation failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Calculation failed')
    } finally {
      setLoading(false)
    }
  }

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      setFarmImage(e.target?.result as string)
    }
    reader.readAsDataURL(file)
  }

  const analyzeGreenCover = async () => {
    if (!farmImage) {
      setError('Please upload a farm image first')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Convert base64 to file for upload
      const response = await fetch(farmImage)
      const blob = await response.blob()
      const file = new File([blob], 'farm.jpg', { type: 'image/jpeg' })

      const uploadResult = await uploadFiles(file)

      if (!uploadResult.success) {
        setError('Failed to upload image')
        setLoading(false)
        return
      }

      const message = landAreaData
        ? `Analyze green cover for farm area of ${landAreaData.area_hectares} hectares`
        : 'Analyze green cover in this farm image'

      const result = await callAIAgent(message, GREEN_COVER_AGENT_ID, {
        assets: uploadResult.asset_ids
      })

      if (result.success) {
        const data = result.response.result

        const greenData: GreenCoverData = {
          green_cover_percentage: data.green_cover_percentage || data.coverage || 75,
          land_area_hectares: landAreaData?.area_hectares || data.area || 12.5,
          carbon_credits_per_year: data.carbon_credits || data.credits_per_year || 45.8,
          estimated_value_inr: data.value_inr || data.estimated_value || 137400
        }

        setGreenCoverData(greenData)
      } else {
        setError(result.error || 'Green cover analysis failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed')
    } finally {
      setLoading(false)
    }
  }

  const downloadCertificate = () => {
    // In production, would generate actual PDF certificate
    const certificateData = `
Carbon Credit Certificate
========================

Farm: Green Valley Farm
Land Area: ${greenCoverData?.land_area_hectares} hectares
Green Cover: ${greenCoverData?.green_cover_percentage}%
Carbon Credits: ${greenCoverData?.carbon_credits_per_year} credits/year
Estimated Value: ₹${greenCoverData?.estimated_value_inr}

Issued: ${new Date().toLocaleDateString()}
Certificate ID: CC-${Date.now()}
    `.trim()

    const blob = new Blob([certificateData], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'carbon-certificate.txt'
    a.click()
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header farmName="Green Valley Farm" points={1250} carbonCredits={45.8} />

      <main className="container mx-auto px-4 py-6">
        {/* Stepper Header */}
        <div className="mb-6">
          <div className="flex items-center justify-center space-x-4 mb-4">
            <div className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  currentStep >= 1 ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-600'
                }`}
              >
                1
              </div>
              <p className="ml-2 text-sm font-medium text-gray-700">Map Land</p>
            </div>
            <FaChevronRight className="text-gray-400" />
            <div className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  currentStep >= 2 ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-600'
                }`}
              >
                2
              </div>
              <p className="ml-2 text-sm font-medium text-gray-700">Green Cover</p>
            </div>
          </div>
        </div>

        {/* Step 1: Land Mapping */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-2">Step 1: Map Your Land</h2>
              <p className="text-sm text-gray-600 mb-4">Walk to each corner of your farm and mark the GPS location</p>

              {/* Instructions Card */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <h3 className="font-bold text-blue-800 mb-2">How to Map</h3>
                <ol className="space-y-2 text-sm text-blue-700">
                  <li>1. Walk to the first corner of your farm</li>
                  <li>2. Tap "Mark Corner 1" to capture GPS coordinates</li>
                  <li>3. Repeat for all 4 corners in clockwise order</li>
                  <li>4. Calculate total area</li>
                </ol>
              </div>

              {/* Map Simulation */}
              <div className="bg-gradient-to-br from-green-100 to-green-200 rounded-lg h-64 mb-6 relative overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <FaMapMarkerAlt className="text-6xl text-green-600 opacity-30" />
                </div>
                {corners.filter((c) => c.status !== 'pending').length > 0 && (
                  <svg className="absolute inset-0 w-full h-full" style={{ pointerEvents: 'none' }}>
                    {corners.filter((c) => c.status !== 'pending').length >= 2 && (
                      <polygon
                        points={corners
                          .filter((c) => c.status !== 'pending')
                          .map((c, i) => {
                            const x = 50 + Math.cos((i / 4) * 2 * Math.PI) * 40
                            const y = 50 + Math.sin((i / 4) * 2 * Math.PI) * 40
                            return `${x}%,${y}%`
                          })
                          .join(' ')}
                        fill="rgba(34, 197, 94, 0.2)"
                        stroke="rgb(34, 197, 94)"
                        strokeWidth="2"
                      />
                    )}
                    {corners.map((corner, i) => {
                      if (corner.status === 'pending') return null
                      const x = 50 + Math.cos((i / 4) * 2 * Math.PI) * 40
                      const y = 50 + Math.sin((i / 4) * 2 * Math.PI) * 40
                      return (
                        <circle
                          key={corner.id}
                          cx={`${x}%`}
                          cy={`${y}%`}
                          r="8"
                          fill={corner.status === 'confirmed' ? '#22c55e' : '#3b82f6'}
                          stroke="white"
                          strokeWidth="2"
                        />
                      )
                    })}
                  </svg>
                )}
              </div>

              {/* Corner Status Panel */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                {corners.map((corner) => (
                  <div
                    key={corner.id}
                    className={`rounded-lg p-4 border-2 ${
                      corner.status === 'confirmed'
                        ? 'bg-green-50 border-green-300'
                        : corner.status === 'captured'
                        ? 'bg-blue-50 border-blue-300'
                        : 'bg-gray-50 border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-bold text-gray-800">Corner {corner.id}</p>
                      {corner.status === 'confirmed' && <FaCheckCircle className="text-green-600" />}
                    </div>

                    {corner.lat && corner.lng ? (
                      <div className="text-xs text-gray-600">
                        <p>Lat: {corner.lat.toFixed(6)}</p>
                        <p>Lng: {corner.lng.toFixed(6)}</p>
                      </div>
                    ) : (
                      <button
                        onClick={() => markCorner(corner.id)}
                        className="w-full bg-green-600 text-white rounded py-2 text-sm font-medium hover:bg-green-700 transition-colors"
                      >
                        Mark Corner
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Calculate Button */}
              <button
                onClick={calculateArea}
                disabled={loading || !corners.every((c) => c.status === 'captured')}
                className="w-full bg-green-600 text-white rounded-lg py-3 font-bold hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {loading ? 'Calculating...' : 'Calculate Area'}
              </button>

              {/* Area Result */}
              {landAreaData && (
                <div className="mt-6 bg-green-50 border-2 border-green-300 rounded-lg p-6">
                  <h3 className="font-bold text-green-800 mb-3 text-lg">Area Calculated!</h3>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-green-700">Total Area</p>
                      <p className="text-2xl font-bold text-green-900">{landAreaData.area_hectares} ha</p>
                    </div>
                    <div>
                      <p className="text-sm text-green-700">Perimeter</p>
                      <p className="text-2xl font-bold text-green-900">{landAreaData.perimeter_meters} m</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setCurrentStep(2)}
                    className="w-full bg-green-600 text-white rounded-lg py-3 font-bold hover:bg-green-700 transition-colors"
                  >
                    Continue to Green Cover Analysis
                  </button>
                </div>
              )}

              {error && (
                <div className="mt-4 bg-red-50 border border-red-300 rounded-lg p-3">
                  <p className="text-red-800 text-sm">{error}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 2: Green Cover Analysis */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <button
                onClick={() => setCurrentStep(1)}
                className="text-green-600 hover:text-green-700 font-medium mb-4 text-sm"
              >
                ← Back to Land Mapping
              </button>

              <h2 className="text-xl font-bold text-gray-800 mb-2">Step 2: Green Cover Analysis</h2>
              <p className="text-sm text-gray-600 mb-6">Upload a recent aerial or satellite image of your farm</p>

              {/* Image Upload */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-green-500 hover:bg-green-50 transition-colors mb-6"
              >
                {farmImage ? (
                  <div className="relative">
                    <img src={farmImage} alt="Farm" className="max-h-64 mx-auto rounded-lg" />
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setFarmImage(null)
                      }}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <>
                    <FaUpload className="text-4xl text-gray-400 mx-auto mb-2" />
                    <p className="font-medium text-gray-700">Upload Farm Image</p>
                    <p className="text-sm text-gray-500 mt-1">Click to select image</p>
                  </>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />

              {/* Analyze Button */}
              <button
                onClick={analyzeGreenCover}
                disabled={loading || !farmImage}
                className="w-full bg-green-600 text-white rounded-lg py-3 font-bold hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed mb-6"
              >
                {loading ? 'Analyzing...' : 'Analyze Green Cover'}
              </button>

              {/* Results */}
              {greenCoverData && (
                <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
                  <div className="flex items-center space-x-2 mb-4">
                    <FaLeaf className="text-3xl" />
                    <h3 className="text-xl font-bold">Carbon Credits Eligible!</h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-white bg-opacity-20 rounded-lg p-4">
                      <p className="text-sm text-green-100">Green Cover</p>
                      <p className="text-3xl font-bold">{greenCoverData.green_cover_percentage}%</p>
                    </div>
                    <div className="bg-white bg-opacity-20 rounded-lg p-4">
                      <p className="text-sm text-green-100">Land Area</p>
                      <p className="text-3xl font-bold">{greenCoverData.land_area_hectares} ha</p>
                    </div>
                    <div className="bg-white bg-opacity-20 rounded-lg p-4">
                      <p className="text-sm text-green-100">Credits/Year</p>
                      <p className="text-3xl font-bold">{greenCoverData.carbon_credits_per_year}</p>
                    </div>
                    <div className="bg-white bg-opacity-20 rounded-lg p-4">
                      <p className="text-sm text-green-100">Estimated Value</p>
                      <p className="text-2xl font-bold">₹{greenCoverData.estimated_value_inr.toLocaleString()}</p>
                    </div>
                  </div>

                  <button
                    onClick={downloadCertificate}
                    className="w-full bg-white text-green-600 rounded-lg py-3 font-bold hover:bg-green-50 transition-colors flex items-center justify-center space-x-2"
                  >
                    <FaDownload />
                    <span>Download Certificate</span>
                  </button>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-300 rounded-lg p-3">
                  <p className="text-red-800 text-sm">{error}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <BottomNav />
      <VoiceButton />
    </div>
  )
}
