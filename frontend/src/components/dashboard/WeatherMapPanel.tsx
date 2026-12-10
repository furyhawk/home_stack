import { Box, Flex, HStack, Icon, Text } from "@chakra-ui/react"
import { useMemo } from "react"
import {
  type WiCloudy,
  WiDaySunny,
  WiStrongWind,
  WiThermometer,
} from "react-icons/wi"

import WeatherMap from "@/components/weather/WeatherMap"

import { DashboardPanel, EmptyState } from "./DashboardChrome"
import type { WeatherOverview } from "./weatherDashboardApi"

const LegendItem = ({
  color,
  icon,
  label,
}: {
  color: string
  icon: typeof WiCloudy
  label: string
}) => (
  <HStack color="fg.muted" fontSize="xs" gap={1.5}>
    <Icon as={icon} boxSize={4} color={color} />
    <Text>{label}</Text>
  </HStack>
)

export function WeatherMapPanel({ overview }: { overview: WeatherOverview }) {
  const mapProps = useMemo(() => {
    const temperature = overview.temperature
    const wind = overview.wind
    const twoHour = overview.twoHour

    return {
      tempData: temperature
        ? {
            data: {
              readingType: "air-temperature",
              readingUnit: "C",
              readings: [
                {
                  data: temperature.stations.map((station) => ({
                    stationId: station.id,
                    value: station.value,
                  })),
                  timestamp: temperature.timestamp ?? "",
                },
              ],
              stations: temperature.stations.map((station) => ({
                deviceId: station.id,
                id: station.id,
                location: {
                  latitude: station.latitude,
                  longitude: station.longitude,
                },
                name: station.name,
              })),
            },
          }
        : undefined,
      windData: wind
        ? {
            data: {
              readingType: "wind-direction",
              readingUnit: "degrees",
              readings: [
                {
                  data: wind.stations.map((station) => ({
                    stationId: station.id,
                    value: station.degrees,
                  })),
                  timestamp: wind.timestamp ?? "",
                },
              ],
              stations: wind.stations.map((station) => ({
                deviceId: station.id,
                id: station.id,
                location: {
                  latitude: station.latitude,
                  longitude: station.longitude,
                },
                name: station.name,
              })),
            },
          }
        : undefined,
      forecastData: twoHour
        ? {
            data: {
              area_metadata: twoHour.areas
                .filter(
                  (
                    area,
                  ): area is typeof area & {
                    latitude: number
                    longitude: number
                  } => area.latitude !== null && area.longitude !== null,
                )
                .map((area) => ({
                  label_location: {
                    latitude: area.latitude,
                    longitude: area.longitude,
                  },
                  name: area.area,
                })),
              items: [
                {
                  forecasts: twoHour.areas.map((area) => ({
                    area: area.area,
                    forecast: area.condition,
                  })),
                  valid_period: {
                    end: twoHour.validEnd ?? "",
                    start: twoHour.validStart ?? "",
                  },
                },
              ],
            },
          }
        : undefined,
    }
  }, [overview])

  const hasMapData =
    overview.temperature !== null ||
    overview.wind !== null ||
    overview.twoHour !== null

  return (
    <DashboardPanel
      action={
        <Flex gap={3} wrap="wrap">
          <LegendItem
            color="#f97316"
            icon={WiThermometer}
            label="Temperature"
          />
          <LegendItem color="#14b8a6" icon={WiStrongWind} label="Wind" />
          <LegendItem color="#38bdf8" icon={WiDaySunny} label="Forecast" />
        </Flex>
      }
      description="Station temperatures, wind direction and 2-hour forecasts across Singapore."
      title="Live island map"
    >
      {hasMapData ? (
        <Box borderRadius="xl" overflow="hidden">
          <WeatherMap {...mapProps} />
        </Box>
      ) : (
        <EmptyState message="Map data is unavailable until weather stations report." />
      )}
    </DashboardPanel>
  )
}
