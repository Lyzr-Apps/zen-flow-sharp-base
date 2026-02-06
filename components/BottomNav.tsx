'use client'

import { usePathname, useRouter } from 'next/navigation'
import { FaHome, FaCamera, FaLeaf, FaLightbulb, FaShoppingCart } from 'react-icons/fa'

export default function BottomNav() {
  const pathname = usePathname()
  const router = useRouter()

  const tabs = [
    { name: 'Dashboard', icon: FaHome, path: '/' },
    { name: 'Scanner', icon: FaCamera, path: '/scanner' },
    { name: 'Carbon', icon: FaLeaf, path: '/carbon-credits' },
    { name: 'Advice', icon: FaLightbulb, path: '/recommendations' },
    { name: 'Markets', icon: FaShoppingCart, path: '/markets' },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
      <div className="flex justify-around items-center h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = pathname === tab.path
          return (
            <button
              key={tab.path}
              onClick={() => router.push(tab.path)}
              className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                isActive ? 'text-green-600' : 'text-gray-500'
              }`}
            >
              <Icon className={`text-2xl mb-1 ${isActive ? 'text-green-600' : 'text-gray-400'}`} />
              <span className={`text-xs font-medium ${isActive ? 'text-green-600' : 'text-gray-600'}`}>
                {tab.name}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
