import {
  Box,
  Button,
  Card,
  Container,
  Heading,
  SimpleGrid,
  Skeleton,
  Text,
  VStack,
} from "@chakra-ui/react"
import { useQuery } from "@tanstack/react-query"
import { useMemo, useState } from "react"

import useAuth from "@/hooks/useAuth"

import { AreaForecastExplorer } from "./AreaForecastExplorer"
import { ConditionMixPanel } from "./ConditionMixPanel"
import { IndoorEnvironmentPanel } from "./IndoorEnvironmentPanel"
import { OutlookPanel } from "./OutlookPanel"
import { RegionalForecastPanel } from "./RegionalForecastPanel"
import { TemperatureLeaderboardPanel } from "./TemperatureLeaderboardPanel"
import { WeatherHero, WeatherHeroFallback } from "./WeatherHero"
import { WeatherHighlights } from "./WeatherHighlights"
import { WeatherMapPanel } from "./WeatherMapPanel"
import { WindHeatPanel } from "./WindHeatPanel"
import {
  fetchWeatherOverview,
  resolveAreaConditions,
  WEATHER_REFRESH_MS,
} from "./weatherDashboardApi"

const AREA_STORAGE_KEY = "weather-dashboard-area"

function DashboardSkeleton() {
  return (
    <Container maxW="full" py={{ base: 14, md: 6 }}>
      <VStack align="stretch" gap={5}>
        <Skeleton borderRadius="3xl" height={{ base: "360px", md: "320px" }} />
        <SimpleGrid columns={{ base: 1, sm: 2, xl: 4 }} gap={4}>
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton
              borderRadius="2xl"
              height="110px"
              key={`metric-${index}`}
            />
          ))}
        </SimpleGrid>
        <Skeleton borderRadius="2xl" height="260px" />
        <SimpleGrid columns={{ base: 1, xl: 3 }} gap={4}>
          <Box gridColumn={{ xl: "span 2" }}>
            <Skeleton borderRadius="2xl" height="360px" />
          </Box>
          <Skeleton borderRadius="2xl" height="360px" />
        </SimpleGrid>
      </VStack>
    </Container>
  )
}

function WeatherDashboard() {
  const { user } = useAuth()
  const [areaName, setAreaName] = useState(
    () => localStorage.getItem(AREA_STORAGE_KEY) ?? "Bishan",
  )

  const { data, error, isFetching, isLoading, refetch } = useQuery({
    queryFn: fetchWeatherOverview,
    queryKey: ["weather-overview"],
    refetchInterval: WEATHER_REFRESH_MS,
    retry: 1,
    staleTime: 60_000,
  })

  const selected = useMemo(
    () => (data ? resolveAreaConditions(data, areaName) : null),
    [areaName, data],
  )

  const handleAreaChange = (area: string) => {
    setAreaName(area)
    localStorage.setItem(AREA_STORAGE_KEY, area)
  }

  if (isLoading) {
    return <DashboardSkeleton />
  }

  if (error && !data) {
    return (
      <Container maxW="full" py={{ base: 14, md: 8 }}>
        <Card.Root borderRadius="2xl">
          <Card.Body gap={4}>
            <Heading size="lg">Weather dashboard</Heading>
            <Text color="red.500">
              Weather data could not be loaded. Check the backend connection and
              try again.
            </Text>
            <Button alignSelf="flex-start" onClick={() => refetch()}>
              Retry
            </Button>
          </Card.Body>
        </Card.Root>
      </Container>
    )
  }

  if (!data) {
    return null
  }

  const userName = user?.full_name || user?.email || "there"
  const hasWeather = Boolean(
    data.twoHour || data.temperature || data.day || data.wind,
  )

  return (
    <Container maxW="full" py={{ base: 14, md: 6 }}>
      <VStack align="stretch" gap={5}>
        {hasWeather ? (
          <WeatherHero
            areaName={areaName}
            isFetching={isFetching}
            onAreaChange={handleAreaChange}
            onRefresh={() => refetch()}
            overview={data}
            selected={selected}
            userName={userName}
          />
        ) : (
          <WeatherHeroFallback
            isFetching={isFetching}
            onRefresh={() => refetch()}
            overview={data}
          />
        )}

        <WeatherHighlights overview={data} />

        <RegionalForecastPanel overview={data} />

        <SimpleGrid columns={{ base: 1, xl: 3 }} gap={4}>
          <Box gridColumn={{ xl: "span 2" }}>
            <AreaForecastExplorer
              areaName={selected?.area.area ?? areaName}
              onAreaChange={handleAreaChange}
              overview={data}
            />
          </Box>
          <ConditionMixPanel overview={data} />
        </SimpleGrid>

        <SimpleGrid columns={{ base: 1, xl: 2 }} gap={4}>
          <TemperatureLeaderboardPanel overview={data} />
          <WindHeatPanel overview={data} />
        </SimpleGrid>

        <OutlookPanel overview={data} />

        <WeatherMapPanel overview={data} />

        <IndoorEnvironmentPanel
          islandAverage={data.temperature?.average ?? null}
        />

        <Text color="fg.muted" fontSize="xs" textAlign="center">
          Weather feeds from NEA via data.gov.sg · indoor sensors via
          api.furyhawk.lol · weather refreshed every 5 minutes, sensors every
          minute
        </Text>
      </VStack>
    </Container>
  )
}

export default WeatherDashboard
