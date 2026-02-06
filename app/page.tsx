'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FaCamera, FaLeaf, FaLightbulb, FaShoppingCart, FaHistory, FaMapMarkedAlt, FaExclamationTriangle, FaTimes, FaTrophy } from 'react-icons/fa'
import Header from '@/components/Header'
import BottomNav from '@/components/BottomNav'
import VoiceButton from '@/components/VoiceButton'
import type { UserStats, ActivityLog } from '@/lib/types'

export default function Home() {
  const router = useRouter()

  // Mock user data - in production, would fetch from API
  const [userStats] = useState<UserStats>({
    total_points: 1250,
    carbon_credits: 45.8,
    carbon_value_inr: 137400,
    leaderboard_rank: 12,
    scans_completed: 34,
    invasive_plants_removed: 8
  })

  const [farmProfile] = useState({
    farm_name: 'Green Valley Farm',
    area_hectares: 12.5,
    soil_type: 'Loamy',
    current_crops: ['Wheat', 'Rice', 'Sugarcane'],
    location: { lat: 28.6139, lng: 77.2090 }
  })

  const [recentActivity] = useState<ActivityLog[]>([
    { id: '1', timestamp: '2 hours ago', action: 'Plant Scan', description: 'Identified invasive species', points_earned: 50 },
    { id: '2', timestamp: '1 day ago', action: 'Carbon Credits', description: 'Earned 5.2 credits', points_earned: 100 },
    { id: '3', timestamp: '2 days ago', action: 'Market Check', description: 'Found best wheat price', points_earned: 10 },
    { id: '4', timestamp: '3 days ago', action: 'Crop Advice', description: 'Got recommendation for rice', points_earned: 20 },
    { id: '5', timestamp: '5 days ago', action: 'Plant Scan', description: 'Scanned healthy crop', points_earned: 25 }
  ])

  const [showOutbreakAlert, setShowOutbreakAlert] = useState(true)

  const quickActions = [
    {
      name: 'Scan Plant',
      icon: FaCamera,
      path: '/scanner',
      color: 'bg-blue-500',
      description: 'Identify plants & invasive species'
    },
    {
      name: 'Carbon Credits',
      icon: FaLeaf,
      path: '/carbon-credits',
      color: 'bg-green-500',
      description: 'Calculate & earn credits'
    },
    {
      name: 'Get Advice',
      icon: FaLightbulb,
      path: '/recommendations',
      color: 'bg-yellow-500',
      description: 'Crop recommendations'
    },
    {
      name: 'Find Markets',
      icon: FaShoppingCart,
      path: '/markets',
      color: 'bg-purple-500',
      description: 'Best prices near you'
    },
    {
      name: 'My Scans',
      icon: FaHistory,
      path: '/scanner',
      color: 'bg-indigo-500',
      description: 'View scan history'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header
        farmName={farmProfile.farm_name}
        points={userStats.total_points}
        carbonCredits={userStats.carbon_credits}
      />

      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Outbreak Alert Banner */}
        {showOutbreakAlert && (
          <div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-4 shadow-md">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                <FaExclamationTriangle className="text-red-600 text-xl mt-1" />
                <div>
                  <h3 className="font-bold text-red-800">Outbreak Alert!</h3>
                  <p className="text-sm text-red-700 mt-1">
                    Invasive plant species detected in your area. 5 farmers reported sightings within 2km.
                  </p>
                  <button
                    onClick={() => router.push('/scanner')}
                    className="mt-2 text-sm font-medium text-red-600 hover:text-red-800 underline"
                  >
                    Scan & Report Now
                  </button>
                </div>
              </div>
              <button
                onClick={() => setShowOutbreakAlert(false)}
                className="text-red-400 hover:text-red-600"
              >
                <FaTimes />
              </button>
            </div>
          </div>
        )}

        {/* Farm Summary Card */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-gray-800 mb-1">Farm Overview</h2>
              <p className="text-sm text-gray-600">Your agricultural dashboard</p>
            </div>
            <FaMapMarkedAlt className="text-3xl text-green-600" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-1">Total Area</p>
              <p className="text-lg font-bold text-gray-800">{farmProfile.area_hectares} ha</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-1">Soil Type</p>
              <p className="text-lg font-bold text-gray-800">{farmProfile.soil_type}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 col-span-2">
              <p className="text-xs text-gray-600 mb-2">Current Crops</p>
              <div className="flex flex-wrap gap-2">
                {farmProfile.current_crops.map((crop, index) => (
                  <span
                    key={index}
                    className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium"
                  >
                    {crop}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Carbon Credits Badge */}
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg shadow-md p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <FaLeaf className="text-2xl" />
                <h3 className="text-lg font-bold">Carbon Credits</h3>
              </div>
              <p className="text-3xl font-bold mb-1">{userStats.carbon_credits.toFixed(1)} Credits</p>
              <p className="text-green-100 text-sm">
                Yearly Value: ₹{userStats.carbon_value_inr.toLocaleString()}
              </p>
            </div>
            <div className="text-right">
              <button
                onClick={() => router.push('/carbon-credits')}
                className="bg-white text-green-600 px-4 py-2 rounded-lg font-medium hover:bg-green-50 transition-colors"
              >
                Earn More
              </button>
            </div>
          </div>
        </div>

        {/* Points & Leaderboard */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <FaTrophy className="text-2xl text-yellow-500" />
              <h3 className="text-lg font-bold text-gray-800">Your Progress</h3>
            </div>
            <span className="text-sm text-gray-600">Rank #{userStats.leaderboard_rank}</span>
          </div>

          <div className="relative pt-1">
            <div className="flex mb-2 items-center justify-between">
              <div>
                <span className="text-xs font-semibold inline-block text-green-600">
                  {userStats.total_points} / 2000 Points
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs font-semibold inline-block text-gray-600">
                  {Math.round((userStats.total_points / 2000) * 100)}%
                </span>
              </div>
            </div>
            <div className="overflow-hidden h-3 mb-4 text-xs flex rounded-full bg-gray-200">
              <div
                style={{ width: `${(userStats.total_points / 2000) * 100}%` }}
                className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-green-500 transition-all"
              ></div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-blue-50 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-blue-600">{userStats.scans_completed}</p>
              <p className="text-xs text-gray-600">Scans Done</p>
            </div>
            <div className="bg-red-50 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-red-600">{userStats.invasive_plants_removed}</p>
              <p className="text-xs text-gray-600">Invasives Removed</p>
            </div>
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div>
          <h3 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-4">
            {quickActions.map((action, index) => {
              const Icon = action.icon
              return (
                <button
                  key={index}
                  onClick={() => router.push(action.path)}
                  className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow text-left"
                >
                  <div className={`${action.color} w-12 h-12 rounded-full flex items-center justify-center mb-3`}>
                    <Icon className="text-white text-xl" />
                  </div>
                  <h4 className="font-bold text-gray-800 mb-1">{action.name}</h4>
                  <p className="text-xs text-gray-600">{action.description}</p>
                </button>
              )
            })}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800">Recent Activity</h3>
            <FaHistory className="text-gray-400" />
          </div>

          <div className="space-y-3">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-start justify-between border-b border-gray-100 pb-3 last:border-0">
                <div className="flex-1">
                  <p className="font-medium text-gray-800">{activity.action}</p>
                  <p className="text-sm text-gray-600">{activity.description}</p>
                  <p className="text-xs text-gray-400 mt-1">{activity.timestamp}</p>
                </div>
                {activity.points_earned && (
                  <div className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-bold ml-2">
                    +{activity.points_earned} pts
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>

      <BottomNav />
      <VoiceButton />
    </div>
  )
}
