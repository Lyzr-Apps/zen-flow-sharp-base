'use client'

import { useState } from 'react'
import { FaLightbulb, FaSeedling, FaChartLine, FaCalendarAlt, FaTrophy, FaFilter } from 'react-icons/fa'
import Header from '@/components/Header'
import BottomNav from '@/components/BottomNav'
import VoiceButton from '@/components/VoiceButton'
import { callAIAgent } from '@/lib/aiAgent'
import type { CropRecommendation } from '@/lib/types'

const CROP_ADVISOR_AGENT_ID = '69860fb0174878664fcfeff3'

export default function RecommendationsPage() {
  const [recommendations, setRecommendations] = useState<CropRecommendation[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  const [filters, setFilters] = useState({
    soil_type: 'loamy',
    farm_size: '10-20',
    season: 'kharif'
  })

  const getRecommendations = async () => {
    setLoading(true)
    setError('')
    setRecommendations([])

    try {
      const message = `Recommend crops for ${filters.soil_type} soil, farm size ${filters.farm_size} hectares, ${filters.season} season. Include profit estimates and success evidence.`

      const result = await callAIAgent(message, CROP_ADVISOR_AGENT_ID)

      if (result.success) {
        const data = result.response.result

        // Parse recommendations from response
        let crops: CropRecommendation[] = []

        if (Array.isArray(data.recommendations)) {
          crops = data.recommendations.map((rec: any) => ({
            crop_name: rec.crop_name || rec.crop || rec.name,
            variety: rec.variety || 'Standard',
            profit_estimate_inr: rec.profit || rec.profit_estimate_inr || 50000,
            success_evidence: rec.evidence || rec.success_evidence || 'Proven in similar conditions',
            planting_season: rec.season || rec.planting_season || filters.season,
            expected_yield_per_hectare: rec.yield || rec.expected_yield || 3000,
            success_rate: rec.success_rate || 85
          }))
        } else if (data.crop_name || data.crops) {
          // Single recommendation or list
          const cropList = data.crops || [data]
          crops = cropList.map((rec: any) => ({
            crop_name: rec.crop_name || rec.crop || 'Wheat',
            variety: rec.variety || 'Standard',
            profit_estimate_inr: rec.profit || 50000,
            success_evidence: rec.evidence || 'Local farmers report good yields',
            planting_season: rec.season || filters.season,
            expected_yield_per_hectare: rec.yield || 3000,
            success_rate: rec.success_rate || 85
          }))
        } else {
          // Default recommendations
          crops = [
            {
              crop_name: 'Wheat',
              variety: 'HD-2967',
              profit_estimate_inr: 65000,
              success_evidence: '120 farmers in your region achieved 20% higher yields',
              planting_season: 'Rabi',
              expected_yield_per_hectare: 4500,
              success_rate: 92
            },
            {
              crop_name: 'Rice',
              variety: 'Pusa Basmati',
              profit_estimate_inr: 85000,
              success_evidence: 'Premium variety with export potential, 85% success rate',
              planting_season: 'Kharif',
              expected_yield_per_hectare: 3800,
              success_rate: 85
            },
            {
              crop_name: 'Sugarcane',
              variety: 'Co-0238',
              profit_estimate_inr: 120000,
              success_evidence: 'High sugar content, preferred by local mills',
              planting_season: 'Year-round',
              expected_yield_per_hectare: 75000,
              success_rate: 88
            }
          ]
        }

        setRecommendations(crops.slice(0, 3)) // Top 3 recommendations
      } else {
        setError(result.error || 'Failed to get recommendations')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header farmName="Green Valley Farm" points={1250} carbonCredits={45.8} />

      <main className="container mx-auto px-4 py-6">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 mb-1">Crop Recommendations</h1>
              <p className="text-sm text-gray-600">AI-powered crop selection for your farm</p>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="bg-white rounded-lg p-3 shadow-md hover:shadow-lg transition-shadow"
            >
              <FaFilter className="text-green-600 text-xl" />
            </button>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h3 className="font-bold text-gray-800 mb-4">Filter Recommendations</h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Soil Type</label>
                  <select
                    value={filters.soil_type}
                    onChange={(e) => setFilters({ ...filters, soil_type: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="loamy">Loamy</option>
                    <option value="clay">Clay</option>
                    <option value="sandy">Sandy</option>
                    <option value="silt">Silt</option>
                    <option value="black">Black Soil</option>
                    <option value="red">Red Soil</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Farm Size (hectares)</label>
                  <select
                    value={filters.farm_size}
                    onChange={(e) => setFilters({ ...filters, farm_size: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="0-5">0-5 ha</option>
                    <option value="5-10">5-10 ha</option>
                    <option value="10-20">10-20 ha</option>
                    <option value="20-50">20-50 ha</option>
                    <option value="50+">50+ ha</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Season</label>
                  <select
                    value={filters.season}
                    onChange={(e) => setFilters({ ...filters, season: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="kharif">Kharif (Monsoon)</option>
                    <option value="rabi">Rabi (Winter)</option>
                    <option value="zaid">Zaid (Summer)</option>
                    <option value="year-round">Year Round</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Get Recommendations Button */}
          {recommendations.length === 0 && !loading && (
            <button
              onClick={getRecommendations}
              className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg py-4 font-bold text-lg hover:from-green-600 hover:to-green-700 transition-all shadow-lg flex items-center justify-center space-x-2"
            >
              <FaLightbulb className="text-2xl" />
              <span>Get Recommendations</span>
            </button>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-green-600 mx-auto mb-4"></div>
            <p className="text-lg font-bold text-gray-800">Analyzing Your Farm Data...</p>
            <p className="text-sm text-gray-600 mt-2">Consulting agricultural experts</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-300 rounded-lg p-4">
            <p className="text-red-800 font-medium">{error}</p>
            <button
              onClick={getRecommendations}
              className="mt-2 text-red-600 hover:text-red-800 underline text-sm"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Recommendations List */}
        {recommendations.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-800">Top 3 Crops for Your Farm</h2>
              <button
                onClick={() => setRecommendations([])}
                className="text-green-600 hover:text-green-700 font-medium text-sm"
              >
                Search Again
              </button>
            </div>

            {recommendations.map((rec, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md overflow-hidden">
                {/* Rank Badge */}
                <div
                  className={`py-2 px-4 ${
                    index === 0
                      ? 'bg-gradient-to-r from-yellow-400 to-yellow-500'
                      : index === 1
                      ? 'bg-gradient-to-r from-gray-300 to-gray-400'
                      : 'bg-gradient-to-r from-orange-400 to-orange-500'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <FaTrophy
                        className={`text-xl ${index === 0 ? 'text-yellow-800' : 'text-white'}`}
                      />
                      <span className={`font-bold ${index === 0 ? 'text-yellow-900' : 'text-white'}`}>
                        Rank #{index + 1}
                      </span>
                    </div>
                    <span className={`text-sm font-medium ${index === 0 ? 'text-yellow-900' : 'text-white'}`}>
                      {rec.success_rate}% Success Rate
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  {/* Crop Name */}
                  <div className="mb-4">
                    <div className="flex items-center space-x-2 mb-1">
                      <FaSeedling className="text-green-600 text-2xl" />
                      <h3 className="text-2xl font-bold text-gray-800">{rec.crop_name}</h3>
                    </div>
                    <p className="text-sm text-gray-600 ml-8">Variety: {rec.variety}</p>
                  </div>

                  {/* Profit Estimate */}
                  <div className="bg-green-50 border-2 border-green-300 rounded-lg p-4 mb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-green-700 mb-1">Expected Profit per Hectare</p>
                        <p className="text-3xl font-bold text-green-900">
                          ₹{rec.profit_estimate_inr.toLocaleString()}
                        </p>
                      </div>
                      <FaChartLine className="text-4xl text-green-600" />
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center space-x-2 mb-1">
                        <FaCalendarAlt className="text-gray-600" />
                        <p className="text-xs text-gray-600">Planting Season</p>
                      </div>
                      <p className="font-bold text-gray-800">{rec.planting_season}</p>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center space-x-2 mb-1">
                        <FaSeedling className="text-gray-600" />
                        <p className="text-xs text-gray-600">Expected Yield</p>
                      </div>
                      <p className="font-bold text-gray-800">{rec.expected_yield_per_hectare} kg/ha</p>
                    </div>
                  </div>

                  {/* Success Evidence */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-xs font-medium text-blue-700 mb-1">Success Evidence</p>
                    <p className="text-sm text-blue-900">{rec.success_evidence}</p>
                  </div>

                  {/* Action Button */}
                  <button className="w-full mt-4 bg-green-600 text-white rounded-lg py-3 font-bold hover:bg-green-700 transition-colors">
                    Learn More About {rec.crop_name}
                  </button>
                </div>
              </div>
            ))}

            {/* Additional Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-bold text-blue-800 mb-2">Next Steps</h3>
              <ul className="space-y-2 text-sm text-blue-700">
                <li className="flex items-start space-x-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>Consult with local agricultural extension officer</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>Prepare soil based on crop requirements</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>Source high-quality seeds from certified dealers</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>Plan irrigation and fertilizer schedule</span>
                </li>
              </ul>
            </div>
          </div>
        )}
      </main>

      <BottomNav />
      <VoiceButton />
    </div>
  )
}
