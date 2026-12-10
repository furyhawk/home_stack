import { Badge, Box, Flex, HStack, Text } from "@chakra-ui/react"
import { useMemo } from "react"

import { DashboardPanel, EmptyState } from "./DashboardChrome"
import type { WeatherOverview } from "./weatherDashboardApi"
import { formatRelativeTime, temperatureAccent } from "./weatherVisuals"

export function TemperatureLeaderboardPanel({
  overview,
}: {
  overview: WeatherOverview
}) {
  const stations = useMemo(
    () =>
      [...(overview.temperature?.stations ?? [])].sort(
        (left, right) => right.value - left.value,
      ),
    [overview.temperature],
  )

  const values = stations.map((station) => station.value)
  const max = values.length > 0 ? Math.max(...values) : 0
  const min = values.length > 0 ? Math.min(...values) : 0
  const spread = Math.max(max - min, 0.6)

  return (
    <DashboardPanel
      action={
        overview.temperature?.timestamp ? (
          <Badge borderRadius="full" colorPalette="orange" variant="subtle">
            {formatRelativeTime(overview.temperature.timestamp)}
          </Badge>
        ) : undefined
      }
      description="Live readings ranked warmest to coolest across NEA stations."
      title="Island temperature"
    >
      {stations.length === 0 ? (
        <EmptyState message="Air temperature stations are not reporting right now." />
      ) : (
        <>
          <HStack justify="space-between" mb={3}>
            <Text color="fg.muted" fontSize="xs">
              Spread {min.toFixed(1)}° – {max.toFixed(1)}°
            </Text>
            <Text color="fg.muted" fontSize="xs">
              {stations.length} stations
            </Text>
          </HStack>
          <Flex direction="column" gap={2} maxH="380px" overflowY="auto" pr={1}>
            {stations.map((station, index) => {
              const width = 12 + ((station.value - min) / spread) * 88

              return (
                <Box key={station.id}>
                  <Flex align="center" gap={2} justify="space-between">
                    <HStack gap={2} minW={0}>
                      <Text
                        color="fg.muted"
                        fontSize="xs"
                        fontWeight="semibold"
                        w="18px"
                      >
                        {index + 1}
                      </Text>
                      <Text fontSize="sm" lineClamp={1}>
                        {station.name}
                      </Text>
                    </HStack>
                    <Text
                      color={temperatureAccent(station.value)}
                      fontSize="sm"
                      fontWeight="bold"
                      whiteSpace="nowrap"
                    >
                      {station.value.toFixed(1)}°C
                    </Text>
                  </Flex>
                  <Box
                    bg="bg.subtle"
                    borderRadius="full"
                    h="5px"
                    mt={1}
                    overflow="hidden"
                  >
                    <Box
                      bg={temperatureAccent(station.value)}
                      borderRadius="full"
                      h="full"
                      transition="width 300ms ease"
                      w={`${width}%`}
                    />
                  </Box>
                </Box>
              )
            })}
          </Flex>
        </>
      )}
    </DashboardPanel>
  )
}
