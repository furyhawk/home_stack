import {
  Badge,
  Box,
  Flex,
  HStack,
  Icon,
  SimpleGrid,
  Text,
} from "@chakra-ui/react"
import { FiClock } from "react-icons/fi"

import { DashboardPanel, EmptyState } from "./DashboardChrome"
import {
  isRainyCondition,
  REGION_LABELS,
  type RegionalPeriod,
  type WeatherOverview,
} from "./weatherDashboardApi"
import { formatTime, weatherVisual } from "./weatherVisuals"

const RegionRow = ({
  condition,
  region,
}: {
  condition: string
  region: RegionalPeriod["regions"][number]["region"]
}) => {
  const visual = weatherVisual(condition)
  const rainy = isRainyCondition(condition)

  return (
    <Flex
      align="center"
      bg={rainy ? "orange.subtle" : "bg.subtle"}
      borderRadius="lg"
      gap={2}
      justify="space-between"
      px={3}
      py={2}
    >
      <Text
        fontSize="xs"
        fontWeight="semibold"
        letterSpacing="0.06em"
        textTransform="uppercase"
      >
        {REGION_LABELS[region]}
      </Text>
      <HStack gap={1.5} minW={0}>
        <Icon
          as={visual.icon}
          boxSize={5}
          color={visual.accent}
          flexShrink={0}
        />
        <Text fontSize="sm" lineClamp={1}>
          {condition}
        </Text>
      </HStack>
    </Flex>
  )
}

const PeriodCard = ({ period }: { period: RegionalPeriod }) => (
  <Box
    borderColor="border.subtle"
    borderRadius="2xl"
    borderWidth="1px"
    overflow="hidden"
  >
    <Box bg="bg.subtle" px={4} py={3}>
      <HStack gap={2}>
        <Icon as={FiClock} boxSize={4} />
        <Text fontSize="sm" fontWeight="semibold">
          {period.label ||
            `${formatTime(period.start)} – ${formatTime(period.end)}`}
        </Text>
      </HStack>
      <Text color="fg.muted" fontSize="xs" mt={0.5}>
        {formatTime(period.start)} – {formatTime(period.end)} SGT
      </Text>
    </Box>
    <Flex direction="column" gap={1.5} p={3}>
      {period.regions.map((region) => (
        <RegionRow
          condition={region.condition}
          key={`${period.label}-${region.region}`}
          region={region.region}
        />
      ))}
    </Flex>
  </Box>
)

export function RegionalForecastPanel({
  overview,
}: {
  overview: WeatherOverview
}) {
  const periods = overview.day?.periods ?? []

  return (
    <DashboardPanel
      action={
        overview.day ? (
          <Badge borderRadius="full" colorPalette="blue" variant="subtle">
            {overview.day.validPeriod}
          </Badge>
        ) : undefined
      }
      description="NEA's next 24 hours, broken down by planning region."
      title="Regional outlook"
    >
      {periods.length === 0 ? (
        <EmptyState message="The 24-hour regional forecast is not available right now." />
      ) : (
        <>
          <HStack color="fg.muted" fontSize="sm" gap={2} mb={4} wrap="wrap">
            <Icon
              as={weatherVisual(overview.day?.condition).icon}
              boxSize={6}
            />
            <Text fontWeight="medium">
              Island summary: {overview.day?.condition}
            </Text>
            <Text opacity={0.6}>•</Text>
            <Text>
              {overview.day?.temperature.low}–{overview.day?.temperature.high}°C
              · humidity {overview.day?.humidity.low}–
              {overview.day?.humidity.high}% · wind{" "}
              {overview.day?.wind.direction}
            </Text>
          </HStack>
          <SimpleGrid columns={{ base: 1, md: 3 }} gap={3}>
            {periods.map((period) => (
              <PeriodCard
                key={`${period.start}-${period.label}`}
                period={period}
              />
            ))}
          </SimpleGrid>
        </>
      )}
    </DashboardPanel>
  )
}
