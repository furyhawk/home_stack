import { Box, Flex, HStack, Text } from "@chakra-ui/react"

import { DashboardPanel, EmptyState } from "./DashboardChrome"
import type { WeatherOverview } from "./weatherDashboardApi"
import { weatherVisual } from "./weatherVisuals"

const SIZE = 132
const STROKE = 16
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function ConditionMixPanel({ overview }: { overview: WeatherOverview }) {
  const conditions = overview.twoHour?.conditions ?? []
  const total = conditions.reduce((sum, item) => sum + item.count, 0)

  const slices = conditions.reduce<
    Array<{
      condition: string
      count: number
      share: number
      offset: number
      color: string
    }>
  >((acc, item) => {
    const previous = acc[acc.length - 1]
    const offset = previous ? previous.offset + previous.share : 0

    acc.push({
      ...item,
      color: weatherVisual(item.condition).accent,
      offset,
    })

    return acc
  }, [])

  return (
    <DashboardPanel
      description="How many of the 47 forecast areas report each condition."
      title="Condition mix"
    >
      {conditions.length === 0 ? (
        <EmptyState message="No 2-hour forecast condition data available." />
      ) : (
        <Flex
          align="center"
          direction={{ base: "column", sm: "row", xl: "column" }}
          gap={{ base: 6, xl: 4 }}
        >
          <Box flexShrink={0} position="relative">
            <svg
              aria-label="Weather condition distribution"
              height={SIZE}
              role="img"
              viewBox={`0 0 ${SIZE} ${SIZE}`}
              width={SIZE}
            >
              <circle
                cx={SIZE / 2}
                cy={SIZE / 2}
                fill="none"
                r={RADIUS}
                stroke="rgba(148, 163, 184, 0.25)"
                strokeWidth={STROKE}
              />
              <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
                {slices.map((slice) => (
                  <circle
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    fill="none"
                    key={slice.condition}
                    r={RADIUS}
                    stroke={slice.color}
                    strokeDasharray={`${slice.share * CIRCUMFERENCE} ${
                      CIRCUMFERENCE - slice.share * CIRCUMFERENCE
                    }`}
                    strokeDashoffset={-slice.offset * CIRCUMFERENCE}
                    strokeWidth={STROKE}
                  />
                ))}
              </g>
            </svg>
            <Box inset={0} position="absolute" textAlign="center">
              <Flex align="center" direction="column" h="full" justify="center">
                <Text fontSize="3xl" fontWeight="bold" lineHeight="1">
                  {total}
                </Text>
                <Text color="fg.muted" fontSize="xs" textTransform="uppercase">
                  areas
                </Text>
              </Flex>
            </Box>
          </Box>

          <Flex align="stretch" direction="column" flex="1" gap={2} w="full">
            {conditions.slice(0, 6).map((item) => (
              <Box key={item.condition}>
                <HStack justify="space-between" mb={1}>
                  <HStack gap={2} minW={0}>
                    <Box
                      bg={weatherVisual(item.condition).accent}
                      borderRadius="full"
                      boxSize="8px"
                      flexShrink={0}
                    />
                    <Text fontSize="sm" lineClamp={1}>
                      {item.condition}
                    </Text>
                  </HStack>
                  <Text color="fg.muted" fontSize="xs" whiteSpace="nowrap">
                    {item.count} · {Math.round(item.share * 100)}%
                  </Text>
                </HStack>
                <Box
                  bg="bg.subtle"
                  borderRadius="full"
                  h="4px"
                  overflow="hidden"
                >
                  <Box
                    bg={weatherVisual(item.condition).accent}
                    borderRadius="full"
                    h="full"
                    w={`${Math.max(item.share * 100, 3)}%`}
                  />
                </Box>
              </Box>
            ))}
            {conditions.length > 6 ? (
              <Text color="fg.muted" fontSize="xs" mt={1}>
                +{conditions.length - 6} more condition
                {conditions.length - 6 === 1 ? "" : "s"}
              </Text>
            ) : null}
          </Flex>
        </Flex>
      )}
    </DashboardPanel>
  )
}
