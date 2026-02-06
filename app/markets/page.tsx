'use client'

import { useState } from 'react'
import { FaShoppingCart, FaMapMarkerAlt, FaRupeeSign, FaPhone, FaArrowUp, FaArrowDown, FaMinus, FaSort } from 'react-icons/fa'
import Header from '@/components/Header'
import BottomNav from '@/components/BottomNav'
import VoiceButton from '@/components/VoiceButton'
import { callAIAgent } from '@/lib/aiAgent'
import type { MarketData } from '@/lib/types'

const MARKET_INTELLIGENCE_AGENT_ID = '69860fd6839e74ec863ebd2a'

export default function MarketsPage() {
  const [selectedCrop, setSelectedCrop] = useState('wheat')
  const [markets, setMarkets] = useState<MarketData[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sortBy, setSortBy] = useState<'price' | 'distance' | 'trend'>('price')

  const popularCrops = [
    'Wheat',
    'Rice',
    'Sugarcane',
    'Cotton',
    'Maize',
    'Pulses',
    'Vegetables',
    'Fruits'
  ]

  const findBestMarkets = async () => {
    setLoading(true)
    setError('')
    setMarkets([])

    try {
      const message = `Find best markets for ${selectedCrop} with current prices, distance from farmer, and price trends. Include wholesale, retail, and mandi options.`

      const result = await callAIAgent(message, MARKET_INTELLIGENCE_AGENT_ID)

      if (result.success) {
        const data = result.response.result

        let marketList: MarketData[] = []

        if (Array.isArray(data.markets)) {
          marketList = data.markets.map((m: any) => ({
            market_name: m.market_name || m.name || 'Local Market',
            market_type: m.type || m.market_type || 'wholesale',
            current_price_per_unit: m.price || m.current_price || 2500,
            unit: m.unit || 'quintal',
            distance_km: m.distance || m.distance_km || 5,
            price_trend: m.trend || m.price_trend || 'stable',
            contact_info: m.contact || m.contact_info || '+91-9876543210',
            address: m.address || 'Market Area, City'
          }))
        } else if (data.market_name) {
          marketList = [
            {
              market_name: data.market_name,
              market_type: data.market_type || 'wholesale',
              current_price_per_unit: data.price || 2500,
              unit: data.unit || 'quintal',
              distance_km: data.distance || 5,
              price_trend: data.trend || 'stable',
              contact_info: data.contact || '+91-9876543210',
              address: data.address || 'Market Area'
            }
          ]
        } else {
          // Default market data
          marketList = [
            {
              market_name: 'Central Wholesale Mandi',
              market_type: 'wholesale',
              current_price_per_unit: 2650,
              unit: 'quintal',
              distance_km: 8,
              price_trend: 'up',
              contact_info: '+91-9876543210',
              address: 'APMC Yard, Market Road, District Center'
            },
            {
              market_name: 'Farmers Cooperative Market',
              market_type: 'mandi',
              current_price_per_unit: 2580,
              unit: 'quintal',
              distance_km: 3,
              price_trend: 'stable',
              contact_info: '+91-9876543211',
              address: 'Cooperative Society, Main Bazaar'
            },
            {
              market_name: 'Private Grain Traders',
              market_type: 'wholesale',
              current_price_per_unit: 2700,
              unit: 'quintal',
              distance_km: 12,
              price_trend: 'up',
              contact_info: '+91-9876543212',
              address: 'Industrial Area, Highway Junction'
            },
            {
              market_name: 'Local Retail Market',
              market_type: 'retail',
              current_price_per_unit: 2450,
              unit: 'quintal',
              distance_km: 2,
              price_trend: 'down',
              contact_info: '+91-9876543213',
              address: 'Village Market, Near Bus Stand'
            },
            {
              market_name: 'Export Oriented Procurement',
              market_type: 'wholesale',
              current_price_per_unit: 2800,
              unit: 'quintal',
              distance_km: 25,
              price_trend: 'up',
              contact_info: '+91-9876543214',
              address: 'Export Hub, Port Area'
            }
          ]
        }

        setMarkets(marketList)
      } else {
        setError(result.error || 'Failed to fetch market data')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  const getSortedMarkets = () => {
    const sorted = [...markets]

    switch (sortBy) {
      case 'price':
        return sorted.sort((a, b) => b.current_price_per_unit - a.current_price_per_unit)
      case 'distance':
        return sorted.sort((a, b) => a.distance_km - b.distance_km)
      case 'trend':
        const trendValue = { up: 3, stable: 2, down: 1 }
        return sorted.sort((a, b) => trendValue[b.price_trend] - trendValue[a.price_trend])
      default:
        return sorted
    }
  }

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return <FaArrowUp className="text-green-600" />
      case 'down':
        return <FaArrowDown className="text-red-600" />
      case 'stable':
        return <FaMinus className="text-gray-600" />
    }
  }

  const getTrendColor = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return 'bg-green-50 border-green-300 text-green-700'
      case 'down':
        return 'bg-red-50 border-red-300 text-red-700'
      case 'stable':
        return 'bg-gray-50 border-gray-300 text-gray-700'
    }
  }

  const getMarketTypeBadge = (type: string) => {
    const colors = {
      wholesale: 'bg-blue-100 text-blue-800',
      retail: 'bg-purple-100 text-purple-800',
      mandi: 'bg-green-100 text-green-800'
    }
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header farmName="Green Valley Farm" points={1250} carbonCredits={45.8} />

      <main className="container mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-1">Market Intelligence</h1>
          <p className="text-sm text-gray-600">Find best prices for your crops</p>
        </div>

        {/* Crop Selector */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">Select Crop</label>
          <select
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-3 text-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            {popularCrops.map((crop) => (
              <option key={crop} value={crop.toLowerCase()}>
                {crop}
              </option>
            ))}
          </select>

          <button
            onClick={findBestMarkets}
            disabled={loading}
            className="w-full mt-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg py-3 font-bold text-lg hover:from-green-600 hover:to-green-700 transition-all shadow-lg flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FaShoppingCart className="text-xl" />
            <span>{loading ? 'Searching...' : 'Find Best Markets'}</span>
          </button>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-green-600 mx-auto mb-4"></div>
            <p className="text-lg font-bold text-gray-800">Finding Best Prices...</p>
            <p className="text-sm text-gray-600 mt-2">Checking local and regional markets</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-300 rounded-lg p-4">
            <p className="text-red-800 font-medium">{error}</p>
            <button
              onClick={findBestMarkets}
              className="mt-2 text-red-600 hover:text-red-800 underline text-sm"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Markets List */}
        {markets.length > 0 && (
          <div className="space-y-6">
            {/* Sort Options */}
            <div className="bg-white rounded-lg shadow-md p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <FaSort className="text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">Sort by:</span>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setSortBy('price')}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                      sortBy === 'price'
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Price
                  </button>
                  <button
                    onClick={() => setSortBy('distance')}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                      sortBy === 'distance'
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Distance
                  </button>
                  <button
                    onClick={() => setSortBy('trend')}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                      sortBy === 'trend'
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Trend
                  </button>
                </div>
              </div>
            </div>

            {/* Market Cards */}
            {getSortedMarkets().map((market, index) => (
              <div
                key={index}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
              >
                {/* Header */}
                <div className="bg-gradient-to-r from-green-500 to-green-600 p-4 text-white">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold mb-1">{market.market_name}</h3>
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getMarketTypeBadge(
                          market.market_type
                        )}`}
                      >
                        {market.market_type.charAt(0).toUpperCase() + market.market_type.slice(1)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  {/* Price */}
                  <div className="bg-green-50 border-2 border-green-300 rounded-lg p-4 mb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-green-700 mb-1">Current Price</p>
                        <div className="flex items-center space-x-2">
                          <FaRupeeSign className="text-green-900 text-2xl" />
                          <span className="text-3xl font-bold text-green-900">
                            {market.current_price_per_unit.toLocaleString()}
                          </span>
                          <span className="text-sm text-green-700">/ {market.unit}</span>
                        </div>
                      </div>
                      <div className={`px-3 py-2 rounded-lg border ${getTrendColor(market.price_trend)}`}>
                        <div className="flex items-center space-x-1">
                          {getTrendIcon(market.price_trend)}
                          <span className="text-sm font-medium capitalize">{market.price_trend}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Distance */}
                  <div className="flex items-center space-x-2 mb-3">
                    <FaMapMarkerAlt className="text-gray-600" />
                    <span className="text-gray-800 font-medium">{market.distance_km} km away</span>
                  </div>

                  {/* Address */}
                  <div className="bg-gray-50 rounded-lg p-3 mb-4">
                    <p className="text-xs text-gray-600 mb-1">Address</p>
                    <p className="text-sm text-gray-800">{market.address}</p>
                  </div>

                  {/* Contact */}
                  <a
                    href={`tel:${market.contact_info}`}
                    className="w-full bg-green-600 text-white rounded-lg py-3 font-bold hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
                  >
                    <FaPhone />
                    <span>{market.contact_info}</span>
                  </a>
                </div>
              </div>
            ))}

            {/* Additional Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-bold text-blue-800 mb-2">Market Tips</h3>
              <ul className="space-y-2 text-sm text-blue-700">
                <li className="flex items-start space-x-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>Prices shown are indicative and may vary based on quality</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>Call ahead to confirm current rates before transport</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>Consider transport costs when comparing distant markets</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>Wholesale markets typically offer better rates for bulk quantities</span>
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
