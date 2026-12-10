import {
  type AirTemperatureResponse,
  type FourDayForecastResponse,
  type TwentyFourHourForecastResponse,
  type WbgtResponse,
  WeatherService,
  type WindDirectionResponse,
} from "@/client"

export const WEATHER_REFRESH_MS = 5 * 60 * 1000

export type RegionKey = "north" | "south" | "east" | "west" | "central"

export const REGION_LABELS: Record<RegionKey, string> = {
  central: "Central",
  east: "East",
  north: "North",
  south: "South",
  west: "West",
}

export interface AreaForecast {
  area: string
  condition: string
  latitude: number | null
  longitude: number | null
}

export interface ConditionCount {
  condition: string
  count: number
  share: number
}

export interface TwoHourSnapshot {
  updatedAt: string | null
  validPeriod: string
  validStart: string | null
  validEnd: string | null
  areas: AreaForecast[]
  conditions: ConditionCount[]
}

export interface StationTemperature {
  id: string
  name: string
  latitude: number
  longitude: number
  value: number
}

export interface TemperatureSnapshot {
  timestamp: string | null
  stations: StationTemperature[]
  average: number | null
  min: StationTemperature | null
  max: StationTemperature | null
}

export interface StationWind {
  id: string
  name: string
  latitude: number
  longitude: number
  degrees: number
}

export interface WindSnapshot {
  timestamp: string | null
  stations: StationWind[]
  averageDegrees: number | null
  cardinal: string | null
}

export interface RegionalPeriod {
  label: string
  start: string
  end: string
  regions: Array<{
    region: RegionKey
    condition: string
    code: string | null
  }>
}

export interface DayForecastSnapshot {
  updatedAt: string | null
  validPeriod: string
  condition: string
  temperature: { low: number; high: number }
  humidity: { low: number; high: number }
  wind: { direction: string; speedLow: number; speedHigh: number }
  periods: RegionalPeriod[]
}

export interface OutlookDay {
  day: string
  date: string
  condition: string
  summary: string
  low: number
  high: number
  humidityLow: number | null
  humidityHigh: number | null
  windDirection: string | null
  windLow: number | null
  windHigh: number | null
}

export interface WbgtStation {
  id: string
  name: string
  latitude: number
  longitude: number
  wbgt: number
  heatStress: string
}

export interface WbgtSnapshot {
  timestamp: string | null
  stations: WbgtStation[]
  average: number | null
  max: WbgtStation | null
}

export interface WeatherOverview {
  generatedAt: string
  twoHour: TwoHourSnapshot | null
  temperature: TemperatureSnapshot | null
  wind: WindSnapshot | null
  day: DayForecastSnapshot | null
  outlook: OutlookDay[]
  wbgt: WbgtSnapshot | null
  unavailable: string[]
}

export interface AreaConditions {
  area: AreaForecast
  temperature: StationTemperature | null
  wind: StationWind | null
  wbgt: WbgtStation | null
}

const CARDINAL_DIRECTIONS = [
  "N",
  "NNE",
  "NE",
  "ENE",
  "E",
  "ESE",
  "SE",
  "SSE",
  "S",
  "SSW",
  "SW",
  "WSW",
  "W",
  "WNW",
  "NW",
  "NNW",
] as const

interface RawAreaMetadata {
  name: string
  label_location?: { latitude?: number; longitude?: number }
}

interface RawTwoHourItem {
  update_timestamp?: string
  valid_period?: { start?: string; end?: string; text?: string }
  forecasts?: Array<{ area?: string; forecast?: string }>
}

interface RawTwoHourPayload {
  items?: RawTwoHourItem[]
  area_metadata?: RawAreaMetadata[]
}

interface RawRegionalPeriod {
  regions?: Partial<
    Record<RegionKey, { code?: string | null; text?: string } | undefined>
  >
  timePeriod?: { text?: string; start?: string; end?: string }
}

interface RawOutlookForecast {
  day?: string
  timestamp?: string
  forecast?: { code?: string; summary?: string; text?: string }
  temperature?: { low?: number; high?: number }
  relativeHumidity?: { low?: number; high?: number }
  wind?: { direction?: string; speed?: { low?: number; high?: number } }
}

interface RawWbgtReading {
  station?: { id?: string; name?: string }
  location?: { latitude?: string | number; longitude?: string | number }
  wbgt?: string | number
  heatStress?: string
}

const toNumber = (value: unknown): number | null => {
  if (value === null || value === undefined) {
    return null
  }

  const parsed =
    typeof value === "number" ? value : Number.parseFloat(String(value))
  return Number.isFinite(parsed) ? parsed : null
}

const average = (values: number[]): number | null => {
  if (values.length === 0) {
    return null
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length
}

const haversineKm = (
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
) => {
  const earthRadiusKm = 6371
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180
  const deltaLat = toRadians(b.latitude - a.latitude)
  const deltaLon = toRadians(b.longitude - a.longitude)
  const latA = toRadians(a.latitude)
  const latB = toRadians(b.latitude)

  const h =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(latA) * Math.cos(latB) * Math.sin(deltaLon / 2) ** 2

  return 2 * earthRadiusKm * Math.asin(Math.min(1, Math.sqrt(h)))
}

const nearestStation = <T extends { latitude: number; longitude: number }>(
  stations: T[],
  location: { latitude: number; longitude: number } | null,
): T | null => {
  if (!location || stations.length === 0) {
    return null
  }

  let nearest = stations[0]
  let shortest = haversineKm(location, nearest)

  for (const station of stations.slice(1)) {
    const distance = haversineKm(location, station)

    if (distance < shortest) {
      shortest = distance
      nearest = station
    }
  }

  return nearest
}

export const cardinalFromDegrees = (degrees: number | null): string | null => {
  if (degrees === null) {
    return null
  }

  const index = Math.round((((degrees % 360) + 360) % 360) / 22.5) % 16
  return CARDINAL_DIRECTIONS[index]
}

export const isRainyCondition = (condition: string) =>
  /rain|shower|thunder|drizzle/i.test(condition)

export const isThunderyCondition = (condition: string) =>
  /thunder/i.test(condition)

const buildConditionCounts = (areas: AreaForecast[]): ConditionCount[] => {
  const counts = new Map<string, number>()

  for (const area of areas) {
    counts.set(area.condition, (counts.get(area.condition) ?? 0) + 1)
  }

  const total = areas.length || 1

  return [...counts.entries()]
    .map(([condition, count]) => ({
      condition,
      count,
      share: count / total,
    }))
    .sort((left, right) => right.count - left.count)
}

const parseTwoHour = (
  payload: RawTwoHourPayload | null | undefined,
): TwoHourSnapshot | null => {
  const item = payload?.items?.[0]

  if (!item?.forecasts?.length) {
    return null
  }

  const metadata = new Map(
    (payload?.area_metadata ?? []).map((area) => [
      area.name,
      area.label_location,
    ]),
  )

  const areas = item.forecasts
    .filter((forecast): forecast is { area: string; forecast: string } =>
      Boolean(forecast.area && forecast.forecast),
    )
    .map((forecast) => {
      const location = metadata.get(forecast.area)

      return {
        area: forecast.area,
        condition: forecast.forecast,
        latitude: toNumber(location?.latitude),
        longitude: toNumber(location?.longitude),
      }
    })

  if (areas.length === 0) {
    return null
  }

  return {
    updatedAt: item.update_timestamp ?? null,
    validPeriod: item.valid_period?.text ?? "",
    validStart: item.valid_period?.start ?? null,
    validEnd: item.valid_period?.end ?? null,
    areas,
    conditions: buildConditionCounts(areas),
  }
}

const parseTemperature = (
  response: AirTemperatureResponse | null | undefined,
): TemperatureSnapshot | null => {
  const reading = response?.data?.readings?.[0]

  if (!reading) {
    return null
  }

  const stations = new Map(
    (response?.data?.stations ?? []).map((station) => [station.id, station]),
  )

  const snapshots = reading.data
    .map((point) => {
      const station = stations.get(point.stationId)
      const latitude = toNumber(station?.location?.latitude)
      const longitude = toNumber(station?.location?.longitude)

      if (!station || latitude === null || longitude === null) {
        return null
      }

      return {
        id: station.id,
        name: station.name,
        latitude,
        longitude,
        value: point.value,
      }
    })
    .filter((station): station is StationTemperature => station !== null)

  if (snapshots.length === 0) {
    return null
  }

  const sorted = [...snapshots].sort((left, right) => left.value - right.value)

  return {
    timestamp: reading.timestamp,
    stations: snapshots,
    average: average(snapshots.map((station) => station.value)),
    min: sorted[0],
    max: sorted[sorted.length - 1],
  }
}

const parseWind = (
  response: WindDirectionResponse | null | undefined,
): WindSnapshot | null => {
  const reading = response?.data?.readings?.[0]

  if (!reading) {
    return null
  }

  const stations = new Map(
    (response?.data?.stations ?? []).map((station) => [station.id, station]),
  )

  const snapshots = reading.data
    .map((point) => {
      const station = stations.get(point.stationId)
      const latitude = toNumber(station?.location?.latitude)
      const longitude = toNumber(station?.location?.longitude)

      if (
        !station ||
        latitude === null ||
        longitude === null ||
        point.value === null ||
        !Number.isFinite(point.value)
      ) {
        return null
      }

      return {
        id: station.id,
        name: station.name,
        latitude,
        longitude,
        degrees: point.value,
      }
    })
    .filter((station): station is StationWind => station !== null)

  if (snapshots.length === 0) {
    return null
  }

  const radians = snapshots.map((station) => (station.degrees * Math.PI) / 180)
  const sinSum = radians.reduce((sum, value) => sum + Math.sin(value), 0)
  const cosSum = radians.reduce((sum, value) => sum + Math.cos(value), 0)
  const averageDegrees =
    ((Math.atan2(sinSum, cosSum) * 180) / Math.PI + 360) % 360

  return {
    timestamp: reading.timestamp,
    stations: snapshots,
    averageDegrees,
    cardinal: cardinalFromDegrees(averageDegrees),
  }
}

const parseDayForecast = (
  response: TwentyFourHourForecastResponse | null | undefined,
): DayForecastSnapshot | null => {
  const record = response?.data?.records?.[0]

  if (!record?.general) {
    return null
  }

  const general = record.general as {
    validPeriod?: { text?: string }
    forecast?: { text?: string }
    temperature?: { low?: number; high?: number }
    relativeHumidity?: { low?: number; high?: number }
    wind?: {
      direction?: string
      speed?: { low?: number; high?: number }
    }
  }
  const rawPeriods = (record.periods ?? []) as unknown as RawRegionalPeriod[]

  const periods = rawPeriods
    .map((period) => {
      const regions = (Object.keys(REGION_LABELS) as RegionKey[])
        .map((region) => {
          const value = period.regions?.[region]

          if (!value?.text) {
            return null
          }

          return {
            region,
            condition: value.text,
            code: value.code ?? null,
          }
        })
        .filter(
          (region): region is RegionalPeriod["regions"][number] =>
            region !== null,
        )

      if (regions.length === 0) {
        return null
      }

      return {
        label: period.timePeriod?.text ?? "",
        start: period.timePeriod?.start ?? "",
        end: period.timePeriod?.end ?? "",
        regions,
      }
    })
    .filter((period): period is RegionalPeriod => period !== null)

  return {
    updatedAt: record.updatedTimestamp ?? null,
    validPeriod: general.validPeriod?.text ?? "",
    condition: general.forecast?.text ?? "",
    temperature: {
      low: general.temperature?.low ?? 0,
      high: general.temperature?.high ?? 0,
    },
    humidity: {
      low: general.relativeHumidity?.low ?? 0,
      high: general.relativeHumidity?.high ?? 0,
    },
    wind: {
      direction: general.wind?.direction ?? "",
      speedLow: general.wind?.speed?.low ?? 0,
      speedHigh: general.wind?.speed?.high ?? 0,
    },
    periods,
  }
}

const parseOutlook = (
  response: FourDayForecastResponse | null | undefined,
): OutlookDay[] => {
  const record = response?.data?.records?.[0]

  if (!record) {
    return []
  }

  return ((record.forecasts ?? []) as unknown as RawOutlookForecast[])
    .map((forecast) => {
      const condition = forecast.forecast?.text

      if (!condition || !forecast.timestamp) {
        return null
      }

      return {
        day: forecast.day ?? "",
        date: forecast.timestamp,
        condition,
        summary: forecast.forecast?.summary ?? "",
        low: forecast.temperature?.low ?? 0,
        high: forecast.temperature?.high ?? 0,
        humidityLow: forecast.relativeHumidity?.low ?? null,
        humidityHigh: forecast.relativeHumidity?.high ?? null,
        windDirection: forecast.wind?.direction ?? null,
        windLow: forecast.wind?.speed?.low ?? null,
        windHigh: forecast.wind?.speed?.high ?? null,
      }
    })
    .filter((day): day is OutlookDay => day !== null)
}

const parseWbgt = (
  response: WbgtResponse | null | undefined,
): WbgtSnapshot | null => {
  const record = response?.data?.records?.[0]
  const item = record?.item as { readings?: RawWbgtReading[] } | undefined

  if (!item?.readings?.length) {
    return null
  }

  const stations = item.readings
    .map((reading) => {
      const latitude = toNumber(reading.location?.latitude)
      const longitude = toNumber(reading.location?.longitude)
      const wbgt = toNumber(reading.wbgt)
      const id = reading.station?.id
      const name = reading.station?.name

      if (
        latitude === null ||
        longitude === null ||
        wbgt === null ||
        !id ||
        !name
      ) {
        return null
      }

      return {
        id,
        name,
        latitude,
        longitude,
        wbgt,
        heatStress: reading.heatStress ?? "Unknown",
      }
    })
    .filter((station): station is WbgtStation => station !== null)

  if (stations.length === 0) {
    return null
  }

  const sorted = [...stations].sort((left, right) => left.wbgt - right.wbgt)

  return {
    timestamp: record?.datetime ?? null,
    stations,
    average: average(stations.map((station) => station.wbgt)),
    max: sorted[sorted.length - 1],
  }
}

const settle = async <T>(request: Promise<T>): Promise<T | null> => {
  try {
    return await request
  } catch {
    return null
  }
}

export const fetchWeatherOverview = async (): Promise<WeatherOverview> => {
  const [
    twoHourResponse,
    temperatureResponse,
    windResponse,
    dayResponse,
    outlookResponse,
    wbgtResponse,
  ] = await Promise.all([
    settle(WeatherService.getTwoHourForecast()),
    settle(WeatherService.getAirTemperature()),
    settle(WeatherService.getWindDirection()),
    settle(WeatherService.getTwentyFourHourForecast()),
    settle(WeatherService.getFourDayOutlook()),
    settle(WeatherService.getWbgt()),
  ])

  const twoHour = parseTwoHour(
    twoHourResponse?.data as RawTwoHourPayload | null | undefined,
  )
  const temperature = parseTemperature(temperatureResponse)
  const wind = parseWind(windResponse)
  const day = parseDayForecast(dayResponse)
  const outlook = parseOutlook(outlookResponse)
  const wbgt = parseWbgt(wbgtResponse)

  const unavailable: string[] = []

  if (!twoHour) unavailable.push("2-hour forecast")
  if (!temperature) unavailable.push("air temperature")
  if (!wind) unavailable.push("wind direction")
  if (!day) unavailable.push("24-hour forecast")
  if (outlook.length === 0) unavailable.push("4-day outlook")
  if (!wbgt) unavailable.push("heat stress")

  return {
    generatedAt: new Date().toISOString(),
    twoHour,
    temperature,
    wind,
    day,
    outlook,
    wbgt,
    unavailable,
  }
}

export const resolveAreaConditions = (
  overview: WeatherOverview,
  areaName: string | null,
): AreaConditions | null => {
  const areas = overview.twoHour?.areas ?? []

  if (areas.length === 0) {
    return null
  }

  const area = areas.find((item) => item.area === areaName) ?? areas[0]
  const location =
    area.latitude !== null && area.longitude !== null
      ? { latitude: area.latitude, longitude: area.longitude }
      : null

  return {
    area,
    temperature: nearestStation(overview.temperature?.stations ?? [], location),
    wind: nearestStation(overview.wind?.stations ?? [], location),
    wbgt: nearestStation(overview.wbgt?.stations ?? [], location),
  }
}

export const buildAreaSnapshots = (
  overview: WeatherOverview,
): AreaConditions[] => {
  const areas = overview.twoHour?.areas ?? []
  const temperatures = overview.temperature?.stations ?? []
  const winds = overview.wind?.stations ?? []
  const wbgtStations = overview.wbgt?.stations ?? []

  return areas.map((area) => {
    const location =
      area.latitude !== null && area.longitude !== null
        ? { latitude: area.latitude, longitude: area.longitude }
        : null

    return {
      area,
      temperature: nearestStation(temperatures, location),
      wind: nearestStation(winds, location),
      wbgt: nearestStation(wbgtStations, location),
    }
  })
}
