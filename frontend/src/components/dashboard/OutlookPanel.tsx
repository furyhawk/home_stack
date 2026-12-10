import {
  Badge,
  Box,
  Card,
  Flex,
  HStack,
  Icon,
  SimpleGrid,
  Text,
} from "@chakra-ui/react"
import { WiHumidity, WiStrongWind } from "react-icons/wi"

import { DashboardPanel, EmptyState } from "./DashboardChrome"
import type { WeatherOverview } from "./weatherDashboardApi"
import { formatDay, formatWeekday, weatherVisual } from "./weatherVisuals"

export function OutlookPanel({ overview }: { overview: WeatherOverview }) {
  const days = overview.outlook
  const allLows = days.map((day) => day.low)
  const allHighs = days.map((day) => day.high)
  const overallLow = allLows.length > 0 ? Math.min(...allLows) : 24
  const overallHigh = allHighs.length > 0 ? Math.max(...allHighs) : 34
  const span = Math.max(overallHigh - overallLow, 1)

  return (
    <DashboardPanel
      description="NEA's four-day outlook, refreshed twice daily."
      title="4-day outlook"
    >
      {days.length === 0 ? (
        <EmptyState message="The four-day outlook is not available right now." />
      ) : (
        <SimpleGrid columns={{ base: 1, sm: 2, xl: 4 }} gap={3}>
          {days.map((day, index) => {
            const visual = weatherVisual(day.condition)
            const left = ((day.low - overallLow) / span) * 100
            const width = Math.max(((day.high - day.low) / span) * 100, 12)

            return (
              <Card.Root
                borderColor="border.subtle"
                borderRadius="2xl"
                key={`${day.date}-${index}`}
                transition="transform 150ms ease, box-shadow 150ms ease"
                _hover={{ boxShadow: "md", transform: "translateY(-2px)" }}
              >
                <Card.Body gap={3}>
                  <Flex align="flex-start" justify="space-between">
                    <Box>
                      <Text fontSize="sm" fontWeight="bold">
                        {day.day || formatWeekday(day.date)}
                      </Text>
                      <Text color="fg.muted" fontSize="xs">
                        {formatDay(day.date)}
                      </Text>
                    </Box>
                    {index === 0 ? (
                      <Badge
                        borderRadius="full"
                        colorPalette="blue"
                        variant="subtle"
                      >
                        Next
                      </Badge>
                    ) : null}
                  </Flex>

                  <HStack gap={2}>
                    <Icon as={visual.icon} boxSize={10} color={visual.accent} />
                    <Box minW={0}>
                      <Text fontSize="sm" fontWeight="semibold" lineClamp={1}>
                        {day.condition}
                      </Text>
                      <Text color="fg.muted" fontSize="xs" lineClamp={2}>
                        {day.summary}
                      </Text>
                    </Box>
                  </HStack>

                  <Box>
                    <Flex justify="space-between" mb={1}>
                      <Text color="fg.muted" fontSize="xs">
                        {day.low}°
                      </Text>
                      <Text fontSize="xs" fontWeight="semibold">
                        {day.high}°
                      </Text>
                    </Flex>
                    <Box
                      bg="bg.subtle"
                      borderRadius="full"
                      h="6px"
                      overflow="hidden"
                      position="relative"
                    >
                      <Box
                        bgImage="linear-gradient(to right, #38bdf8, #f59e0b)"
                        borderRadius="full"
                        h="full"
                        left={`${left}%`}
                        position="absolute"
                        w={`${width}%`}
                      />
                    </Box>
                  </Box>

                  <Flex direction="column" gap={1}>
                    <HStack color="fg.muted" fontSize="xs" gap={1}>
                      <Icon as={WiHumidity} boxSize={4} />
                      <Text>
                        Humidity{" "}
                        {day.humidityLow !== null && day.humidityHigh !== null
                          ? `${day.humidityLow}–${day.humidityHigh}%`
                          : "—"}
                      </Text>
                    </HStack>
                    <HStack color="fg.muted" fontSize="xs" gap={1}>
                      <Icon as={WiStrongWind} boxSize={4} />
                      <Text>
                        {day.windDirection ?? "—"}
                        {day.windLow !== null && day.windHigh !== null
                          ? ` · ${day.windLow}–${day.windHigh} km/h`
                          : ""}
                      </Text>
                    </HStack>
                  </Flex>
                </Card.Body>
              </Card.Root>
            )
          })}
        </SimpleGrid>
      )}
    </DashboardPanel>
  )
}
