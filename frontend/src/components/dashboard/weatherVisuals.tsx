import type { IconType } from "react-icons"
import {
  WiCloudy,
  WiDayCloudy,
  WiDayHaze,
  WiDaySunny,
  WiDust,
  WiFog,
  WiNightAltCloudy,
  WiNightClear,
  WiRain,
  WiShowers,
  WiSprinkle,
  WiStrongWind,
  WiThunderstorm,
} from "react-icons/wi"

const SINGAPORE_TIME_ZONE = "Asia/Singapore"

export interface WeatherVisual {
  accent: string
  gradient: string
  icon: IconType
  label: string
}

const visual = (
  icon: IconType,
  label: string,
  accent: string,
  gradient: string,
): WeatherVisual => ({ accent, gradient, icon, label })

const STORM = visual(
  WiThunderstorm,
  "Thundery",
  "#f97316",
  "linear-gradient(135deg, #1e293b 0%, #334155 38%, #7c2d12 100%)",
)
const RAIN = visual(
  WiRain,
  "Rain",
  "#0ea5e9",
  "linear-gradient(135deg, #0f172a 0%, #0c4a6e 55%, #0369a1 100%)",
)
const SHOWERS = visual(
  WiShowers,
  "Showers",
  "#38bdf8",
  "linear-gradient(135deg, #0f172a 0%, #164e63 50%, #0e7490 100%)",
)
const CLOUDY = visual(
  WiCloudy,
  "Cloudy",
  "#94a3b8",
  "linear-gradient(135deg, #1e293b 0%, #334155 55%, #475569 100%)",
)
const PARTLY_DAY = visual(
  WiDayCloudy,
  "Partly cloudy",
  "#22d3ee",
  "linear-gradient(135deg, #0c4a6e 0%, #0369a1 45%, #0891b2 100%)",
)
const PARTLY_NIGHT = visual(
  WiNightAltCloudy,
  "Partly cloudy",
  "#818cf8",
  "linear-gradient(135deg, #1e1b4b 0%, #312e81 55%, #4338ca 100%)",
)
const SUNNY = visual(
  WiDaySunny,
  "Sunny",
  "#f59e0b",
  "linear-gradient(135deg, #7c2d12 0%, #b45309 40%, #f59e0b 100%)",
)
const CLEAR_NIGHT = visual(
  WiNightClear,
  "Clear",
  "#6366f1",
  "linear-gradient(135deg, #020617 0%, #1e1b4b 60%, #3730a3 100%)",
)
const WINDY = visual(
  WiStrongWind,
  "Windy",
  "#14b8a6",
  "linear-gradient(135deg, #042f2e 0%, #115e59 60%, #0d9488 100%)",
)
const HAZY = visual(
  WiDust,
  "Hazy",
  "#a3a3a3",
  "linear-gradient(135deg, #292524 0%, #44403c 60%, #78716c 100%)",
)
const MIST = visual(
  WiFog,
  "Misty",
  "#cbd5e1",
  "linear-gradient(135deg, #1f2937 0%, #334155 60%, #64748b 100%)",
)
const UNKNOWN = visual(
  WiDayHaze,
  "Singapore",
  "#38bdf8",
  "linear-gradient(135deg, #0c4a6e 0%, #0369a1 55%, #0e7490 100%)",
)

export const weatherVisual = (condition?: string | null): WeatherVisual => {
  const text = (condition ?? "").toLowerCase()
  const isNight = /night/.test(text)

  if (/thunder/.test(text)) return STORM
  if (/heavy rain|rain/.test(text)) return RAIN
  // Showers are lighter than continuous rain
  if (/shower/.test(text)) return SHOWERS
  if (/drizzle|sprinkle|light rain/.test(text)) {
    return visual(
      WiSprinkle,
      "Drizzle",
      "#7dd3fc",
      "linear-gradient(135deg, #0f172a 0%, #075985 60%, #0284c7 100%)",
    )
  }
  if (/partly cloudy/.test(text)) return isNight ? PARTLY_NIGHT : PARTLY_DAY
  if (/cloudy/.test(text)) return CLOUDY
  if (/hazy|haze/.test(text)) return HAZY
  if (/mist|fog/.test(text)) return MIST
  if (/wind/.test(text)) return WINDY
  if (/fair/.test(text)) return isNight ? CLEAR_NIGHT : SUNNY
  if (/sunny|clear/.test(text)) return isNight ? CLEAR_NIGHT : SUNNY

  return UNKNOWN
}

export const temperatureAccent = (value: number | null | undefined) => {
  if (value === null || value === undefined) {
    return "#94a3b8"
  }

  if (value >= 33) return "#ef4444"
  if (value >= 31) return "#f97316"
  if (value >= 29) return "#f59e0b"
  if (value >= 27) return "#14b8a6"
  return "#3b82f6"
}

export const heatStressAccent = (level: string | null | undefined) => {
  const normalized = (level ?? "").toLowerCase()

  if (normalized.includes("very high")) return "#dc2626"
  if (normalized.includes("high")) return "#f97316"
  if (normalized.includes("moderate")) return "#f59e0b"
  if (normalized.includes("low")) return "#10b981"
  return "#64748b"
}

const safeDate = (isoDate: string | null | undefined) => {
  if (!isoDate) {
    return null
  }

  const date = new Date(isoDate)
  return Number.isNaN(date.getTime()) ? null : date
}

export const formatRelativeTime = (isoDate: string | null | undefined) => {
  const date = safeDate(isoDate)

  if (!date) {
    return "unknown"
  }

  const deltaInMinutes = Math.max(
    0,
    Math.round((Date.now() - date.getTime()) / 60_000),
  )

  if (deltaInMinutes < 1) return "just now"
  if (deltaInMinutes < 60) return `${deltaInMinutes} min ago`

  const hours = Math.floor(deltaInMinutes / 60)
  const minutes = deltaInMinutes % 60

  if (hours < 24) {
    return minutes === 0 ? `${hours} hr ago` : `${hours} hr ${minutes} min ago`
  }

  const days = Math.floor(hours / 24)
  return `${days} day${days === 1 ? "" : "s"} ago`
}

export const formatTime = (isoDate: string | null | undefined) => {
  const date = safeDate(isoDate)

  if (!date) {
    return "--:--"
  }

  return new Intl.DateTimeFormat("en-SG", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: SINGAPORE_TIME_ZONE,
  }).format(date)
}

export const formatDay = (isoDate: string | null | undefined) => {
  const date = safeDate(isoDate)

  if (!date) {
    return ""
  }

  return new Intl.DateTimeFormat("en-SG", {
    day: "2-digit",
    month: "short",
    timeZone: SINGAPORE_TIME_ZONE,
  }).format(date)
}

export const formatWeekday = (isoDate: string | null | undefined) => {
  const date = safeDate(isoDate)

  if (!date) {
    return ""
  }

  return new Intl.DateTimeFormat("en-SG", {
    timeZone: SINGAPORE_TIME_ZONE,
    weekday: "long",
  }).format(date)
}

export const describeRainShare = (share: number) => {
  if (share >= 0.66) return "Most of the island is wet"
  if (share >= 0.33) return "Scattered showers around the island"
  if (share > 0) return "A few wet spots right now"
  return "No rain reported across the island"
}

export const describeHeatStress = (level: string | null | undefined) => {
  const normalized = (level ?? "").toLowerCase()

  if (normalized.includes("very high")) return "Limit outdoor exertion"
  if (normalized.includes("high")) return "Take frequent breaks"
  if (normalized.includes("moderate")) return "Stay hydrated outdoors"
  if (normalized.includes("low")) return "Comfortable for outdoor activity"
  return "No heat stress reading"
}
