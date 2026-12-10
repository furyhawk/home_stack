import {
  Badge,
  Box,
  Flex,
  HStack,
  Icon,
  SimpleGrid,
  Text,
} from "@chakra-ui/react"
import { WiHumidity, WiStrongWind } from "react-icons/wi"

import { DashboardPanel, EmptyState } from "./DashboardChrome"
import type { WeatherOverview } from "./weatherDashboardApi"
import {
  describeHeatStress,
  heatStressAccent,
  weatherVisual,
} from "./weatherVisuals"

const COMPASS_SIZE = 150
const CENTER = COMPASS_SIZE / 2

const Compass = ({
  degrees,
  cardinal,
}: {
  degrees: number | null
  cardinal: string | null
}) => {
  const rotation = degrees ?? 0
  const ticks = Array.from({ length: 12 }, (_, index) => index * 30)

  return (
    <Box position="relative" w={`${COMPASS_SIZE}px`}>
      <svg
        aria-label={`Average wind direction ${cardinal ?? "unknown"}`}
        height={COMPASS_SIZE}
        role="img"
        viewBox={`0 0 ${COMPASS_SIZE} ${COMPASS_SIZE}`}
        width={COMPASS_SIZE}
      >
        <circle
          cx={CENTER}
          cy={CENTER}
          fill="none"
          r={CENTER - 8}
          stroke="rgba(148, 163, 184, 0.35)"
          strokeWidth="1.5"
        />
        <circle
          cx={CENTER}
          cy={CENTER}
          fill="none"
          r={CENTER - 26}
          stroke="rgba(148, 163, 184, 0.22)"
          strokeDasharray="3 5"
          strokeWidth="1"
        />
        {ticks.map((angle) => (
          <line
            key={angle}
            stroke="rgba(148, 163, 184, 0.5)"
            strokeWidth={angle % 90 === 0 ? 2 : 1}
            transform={`rotate(${angle} ${CENTER} ${CENTER})`}
            x1={CENTER}
            x2={CENTER}
            y1={10}
            y2={angle % 90 === 0 ? 18 : 14}
          />
        ))}
        <text
          fill="currentColor"
          fontSize="10"
          fontWeight="700"
          opacity="0.65"
          textAnchor="middle"
          x={CENTER}
          y={26}
        >
          N
        </text>
        <text
          fill="currentColor"
          fontSize="10"
          fontWeight="700"
          opacity="0.65"
          textAnchor="middle"
          x={COMPASS_SIZE - 14}
          y={CENTER + 3}
        >
          E
        </text>
        <text
          fill="currentColor"
          fontSize="10"
          fontWeight="700"
          opacity="0.65"
          textAnchor="middle"
          x={CENTER}
          y={COMPASS_SIZE - 12}
        >
          S
        </text>
        <text
          fill="currentColor"
          fontSize="10"
          fontWeight="700"
          opacity="0.65"
          textAnchor="middle"
          x={14}
          y={CENTER + 3}
        >
          W
        </text>
        <g transform={`rotate(${rotation} ${CENTER} ${CENTER})`}>
          <line
            stroke="#14b8a6"
            strokeLinecap="round"
            strokeWidth="3"
            x1={CENTER}
            x2={CENTER}
            y1={CENTER + 22}
            y2={CENTER - 34}
          />
          <polygon
            fill="#14b8a6"
            points={`${CENTER},${CENTER - 46} ${CENTER - 7},${CENTER - 32} ${CENTER + 7},${CENTER - 32}`}
          />
        </g>
        <circle cx={CENTER} cy={CENTER} fill="#14b8a6" r="4" />
      </svg>
      <Flex align="baseline" gap={2} justify="center" mt={1}>
        <Text fontSize="2xl" fontWeight="bold" lineHeight="1">
          {cardinal ?? "--"}
        </Text>
        <Text color="fg.muted" fontSize="sm">
          {degrees !== null ? `${degrees.toFixed(0)}°` : "--"}
        </Text>
      </Flex>
    </Box>
  )
}

export function WindHeatPanel({ overview }: { overview: WeatherOverview }) {
  const wind = overview.wind
  const wbgt = overview.wbgt
  const day = overview.day

  if (!wind && !wbgt && !day) {
    return (
      <DashboardPanel title="Wind & heat">
        <EmptyState message="Wind and heat stress readings are unavailable." />
      </DashboardPanel>
    )
  }

  return (
    <DashboardPanel
      action={
        wbgt?.max ? (
          <Badge
            borderRadius="full"
            color="white"
            bg={heatStressAccent(wbgt.max.heatStress)}
          >
            {wbgt.max.heatStress} heat stress
          </Badge>
        ) : undefined
      }
      description="Average surface wind and the island's peak wet-bulb globe temperature."
      title="Wind & heat"
    >
      <Flex
        align="center"
        direction={{ base: "column", sm: "row", xl: "column" }}
        gap={6}
        justify="center"
      >
        <Compass
          cardinal={wind?.cardinal ?? null}
          degrees={wind?.averageDegrees ?? null}
        />

        <SimpleGrid columns={{ base: 2, sm: 2 }} gap={3} w="full">
          <Box bg="bg.subtle" borderRadius="xl" p={3}>
            <HStack color="fg.muted" fontSize="xs" gap={1}>
              <Icon as={WiStrongWind} boxSize={4} />
              <Text textTransform="uppercase">Wind range</Text>
            </HStack>
            <Text fontSize="lg" fontWeight="semibold" mt={1}>
              {day ? `${day.wind.speedLow}–${day.wind.speedHigh} km/h` : "—"}
            </Text>
            <Text color="fg.muted" fontSize="xs" mt={0.5}>
              {wind
                ? `${wind.stations.length} stations reporting`
                : "No wind feed"}
            </Text>
          </Box>

          <Box bg="bg.subtle" borderRadius="xl" p={3}>
            <HStack color="fg.muted" fontSize="xs" gap={1}>
              <Icon as={WiHumidity} boxSize={4} />
              <Text textTransform="uppercase">Humidity</Text>
            </HStack>
            <Text fontSize="lg" fontWeight="semibold" mt={1}>
              {day ? `${day.humidity.low}–${day.humidity.high}%` : "—"}
            </Text>
            <Text color="fg.muted" fontSize="xs" mt={0.5}>
              Island outlook
            </Text>
          </Box>

          <Box
            bg="bg.subtle"
            borderRadius="xl"
            gridColumn="span 2"
            px={3}
            py={3}
          >
            <HStack justify="space-between">
              <HStack color="fg.muted" fontSize="xs" gap={1}>
                <Icon
                  as={weatherVisual("Sunny").icon}
                  boxSize={5}
                  color="#f97316"
                />
                <Text textTransform="uppercase">Peak WBGT</Text>
              </HStack>
              <Badge
                bg={heatStressAccent(wbgt?.max?.heatStress)}
                borderRadius="full"
                color="white"
              >
                {wbgt?.max?.heatStress ?? "Unknown"}
              </Badge>
            </HStack>
            <HStack align="baseline" justify="space-between" mt={1}>
              <Text fontSize="2xl" fontWeight="bold">
                {wbgt?.max ? `${wbgt.max.wbgt.toFixed(1)}°C` : "—"}
              </Text>
              <Text color="fg.muted" fontSize="xs" textAlign="right">
                {wbgt?.max ? `at ${wbgt.max.name}` : "No station data"}
                <br />
                {describeHeatStress(wbgt?.max?.heatStress)}
              </Text>
            </HStack>
            {wbgt?.average !== null && wbgt?.average !== undefined ? (
              <Text color="fg.muted" fontSize="xs" mt={1}>
                Island average {wbgt.average.toFixed(1)}°C WBGT
              </Text>
            ) : null}
          </Box>
        </SimpleGrid>
      </Flex>
    </DashboardPanel>
  )
}
