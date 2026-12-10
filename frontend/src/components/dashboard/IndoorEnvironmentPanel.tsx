import {
  Badge,
  Box,
  Button,
  Card,
  Flex,
  HStack,
  SimpleGrid,
  Skeleton,
  Text,
} from "@chakra-ui/react"
import { useQuery } from "@tanstack/react-query"
import { useState } from "react"
import { DashboardPanel, EmptyState } from "./DashboardChrome"
import {
  DAY_IN_MS,
  type FuryMetricKey,
  type FuryRange,
  fetchFuryDashboard,
  rangeToMultiplier,
} from "./furyDashboardApi"
import SensorTrendChart from "./SensorTrendChart"
import { formatRelativeTime } from "./weatherVisuals"

const RANGES: Array<{ key: FuryRange; label: string }> = [
  { key: "24h", label: "24h" },
  { key: "1w", label: "1w" },
  { key: "1m", label: "1m" },
]

const metricAccent: Record<FuryMetricKey, string> = {
  humidity: "#14b8a6",
  pressure: "#f97316",
  temperature: "#ef4444",
}

const formatValue = (value: number | null, unit: string) => {
  if (value === null || Number.isNaN(value)) {
    return "--"
  }

  return `${value.toFixed(1)}${unit}`
}

const formatDelta = (
  current: number | undefined,
  previous: number | undefined,
  unit: string,
) => {
  if (current === undefined || previous === undefined) {
    return "No previous sample"
  }

  const delta = current - previous

  if (Math.abs(delta) < 0.05) {
    return "Steady vs last sample"
  }

  return `${delta > 0 ? "+" : ""}${delta.toFixed(1)}${unit} vs last sample`
}

export function IndoorEnvironmentPanel({
  islandAverage,
}: {
  islandAverage: number | null
}) {
  const [range, setRange] = useState<FuryRange>("24h")
  const { data, error, isFetching, isLoading, refetch } = useQuery({
    queryFn: () => fetchFuryDashboard(range),
    queryKey: ["fury-dashboard", range],
    refetchInterval: 60_000,
    retry: 1,
  })

  return (
    <DashboardPanel
      action={
        <HStack gap={1}>
          {RANGES.map((item) => (
            <Button
              key={item.key}
              onClick={() => setRange(item.key)}
              size="xs"
              variant={range === item.key ? "solid" : "ghost"}
            >
              {item.label}
            </Button>
          ))}
        </HStack>
      }
      description="Indoor temperature, humidity and pressure from the Furyhawk sensor proxy."
      title="Indoor environment"
    >
      {isLoading ? (
        <SimpleGrid columns={{ base: 1, md: 3 }} gap={4}>
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton height="260px" key={`indoor-skeleton-${index}`} />
          ))}
        </SimpleGrid>
      ) : error || !data ? (
        <Flex direction="column" gap={3}>
          <EmptyState message="The indoor sensor feed could not be loaded." />
          <Button alignSelf="flex-start" onClick={() => refetch()} size="sm">
            Retry indoor sensors
          </Button>
        </Flex>
      ) : (
        <>
          <HStack color="fg.muted" fontSize="sm" gap={2} mb={4} wrap="wrap">
            <Badge borderRadius="full" colorPalette="green" variant="subtle">
              {isFetching ? "Refreshing" : "Live"}
            </Badge>
            <Text>
              Last reading{" "}
              {formatRelativeTime(
                Object.values(data.metrics)
                  .map((metric) => metric.latest?.updateTime)
                  .filter((value): value is string => Boolean(value))
                  .sort(
                    (left, right) =>
                      new Date(right).getTime() - new Date(left).getTime(),
                  )[0],
              )}
            </Text>
            {islandAverage !== null ? (
              <Text>
                · Island average {islandAverage.toFixed(1)}°C outdoors
              </Text>
            ) : null}
          </HStack>

          <SimpleGrid columns={{ base: 1, md: 3 }} gap={4}>
            {[
              data.metrics.temperature,
              data.metrics.humidity,
              data.metrics.pressure,
            ].map((metric) => (
              <Card.Root
                borderColor="border.subtle"
                borderRadius="2xl"
                key={metric.key}
              >
                <Card.Body gap={3}>
                  <Flex justify="space-between">
                    <Box>
                      <Text
                        color="fg.muted"
                        fontSize="xs"
                        fontWeight="semibold"
                        letterSpacing="0.06em"
                        textTransform="uppercase"
                      >
                        {metric.label}
                      </Text>
                      <Text
                        color={metricAccent[metric.key]}
                        fontSize="3xl"
                        fontWeight="bold"
                        lineHeight="1.1"
                        mt={1}
                      >
                        {metric.latest?.rawValue ?? "--"}
                      </Text>
                    </Box>
                    <Badge
                      alignSelf="flex-start"
                      borderRadius="full"
                      variant="subtle"
                    >
                      {metric.summary.count} pts
                    </Badge>
                  </Flex>

                  <Text color="fg.muted" fontSize="sm">
                    {formatDelta(
                      metric.latest?.value,
                      metric.previous?.value,
                      metric.unit,
                    )}
                  </Text>

                  <SimpleGrid columns={3} gap={2}>
                    {(
                      [
                        ["Avg", metric.summary.average],
                        ["Low", metric.summary.min],
                        ["High", metric.summary.max],
                      ] as const
                    ).map(([label, value]) => (
                      <Box bg="bg.subtle" borderRadius="lg" key={label} p={2}>
                        <Text color="fg.muted" fontSize="xs">
                          {label}
                        </Text>
                        <Text fontSize="sm" fontWeight="semibold">
                          {formatValue(value, metric.unit)}
                        </Text>
                      </Box>
                    ))}
                  </SimpleGrid>

                  <SensorTrendChart
                    color={metricAccent[metric.key]}
                    durationMs={rangeToMultiplier[range] * DAY_IN_MS}
                    readings={metric.readings}
                    title={`${metric.label} trend`}
                    unit={metric.unit}
                  />
                </Card.Body>
              </Card.Root>
            ))}
          </SimpleGrid>
        </>
      )}
    </DashboardPanel>
  )
}
