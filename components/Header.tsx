'use client'

import { FaLeaf, FaStar } from 'react-icons/fa'

interface HeaderProps {
  farmName?: string
  points?: number
  carbonCredits?: number
}

export default function Header({
  farmName = 'My Farm',
  points = 0,
  carbonCredits = 0
}: HeaderProps) {
  return (
    <header className="bg-green-600 text-white shadow-md">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FaLeaf className="text-2xl" />
            <div>
              <h1 className="text-lg font-bold">{farmName}</h1>
              <p className="text-xs text-green-100">AgriScan Pro</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className="flex items-center space-x-1">
                <FaStar className="text-yellow-300 text-sm" />
                <span className="text-sm font-bold">{points.toLocaleString()}</span>
              </div>
              <p className="text-xs text-green-100">Points</p>
            </div>

            <div className="text-right">
              <div className="flex items-center space-x-1">
                <FaLeaf className="text-green-200 text-sm" />
                <span className="text-sm font-bold">{carbonCredits.toFixed(1)}</span>
              </div>
              <p className="text-xs text-green-100">Credits</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
