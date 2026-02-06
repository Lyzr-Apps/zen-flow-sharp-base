// TypeScript interfaces for AgriScan Pro agent responses

export interface PlantDetectionResponse {
  species: string
  confidence: number
  invasive: boolean
  destruction_instructions?: string
  points_earned: number
}

export interface OutbreakData {
  outbreak_detected: boolean
  threat_level: 'low' | 'medium' | 'high' | 'critical'
  affected_area: string
  description: string
  recommended_action: string
}

export interface LandAreaData {
  corners: Array<{ lat: number; lng: number }>
  area_hectares: number
  perimeter_meters: number
  calculation_method: string
}

export interface GreenCoverData {
  green_cover_percentage: number
  land_area_hectares: number
  carbon_credits_per_year: number
  estimated_value_inr: number
  certificate_url?: string
}

export interface CropRecommendation {
  crop_name: string
  variety: string
  profit_estimate_inr: number
  success_evidence: string
  planting_season: string
  expected_yield_per_hectare: number
  success_rate: number
}

export interface MarketData {
  market_name: string
  market_type: 'wholesale' | 'retail' | 'mandi'
  current_price_per_unit: number
  unit: string
  distance_km: number
  price_trend: 'up' | 'down' | 'stable'
  contact_info: string
  address: string
}

export interface VoiceProcessingResponse {
  transcribed_text: string
  intent: string
  action: string
  parameters?: Record<string, any>
}

export interface FarmProfile {
  farm_name: string
  area_hectares: number
  soil_type: string
  current_crops: string[]
  location: { lat: number; lng: number }
}

export interface UserStats {
  total_points: number
  carbon_credits: number
  carbon_value_inr: number
  leaderboard_rank: number
  scans_completed: number
  invasive_plants_removed: number
}

export interface ActivityLog {
  id: string
  timestamp: string
  action: string
  description: string
  points_earned?: number
}
