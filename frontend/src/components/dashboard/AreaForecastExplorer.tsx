import {
  Box,
  Flex,
  HStack,
  Icon,
  Input,
  SimpleGrid,
  Text,
} from "@chakra-ui/react"
import { useMemo, useState } from "react"
import { FiSearch } from "react-icons/fi"

import { DashboardPanel, EmptyState } from "./DashboardChrome"
import { buildAreaSnapshots, type WeatherOverview } from "./weatherDashboardApi"
import { temperatureAccent, weatherVisual } from "./weatherVisuals"

interface AreaForecastExplorerProps {
  areaName: string
  onAreaChange: (area: string) => void
  overview: WeatherOverview
}

export function AreaForecastExplorer({
  areaName,
  onAreaChange,
  overview,
}: AreaForecastExplorerProps) {
  const [query, setQuery] = useState("")
  const snapshots = useMemo(() => buildAreaSnapshots(overview), [overview])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()

    if (!normalized) {
      return snapshots
    }

    return snapshots.filter(
      (snapshot) =>
        snapshot.area.area.toLowerCase().includes(normalized) ||
        snapshot.area.condition.toLowerCase().includes(normalized),
    )
  }, [query, snapshots])

  return (
    <DashboardPanel
      action={
        <Box position="relative" w={{ base: "full", sm: "220px" }}>
          <Box
            color="fg.muted"
            left="10px"
            pointerEvents="none"
            position="absolute"
            top="50%"
            transform="translateY(-50%)"
          >
            <Icon as={FiSearch} boxSize={4} />
          </Box>
          <Input
            aria-label="Filter forecast areas"
            borderRadius="full"
            onChange={(event) => setQuery(event.target.value)}
            pl={9}
            placeholder="Filter areas or conditions"
            size="sm"
            value={query}
          />
        </Box>
      }
      description="Tap an area to pin it to the header. Temperatures come from the nearest NEA station."
      title="Area explorer"
    >
      {snapshots.length === 0 ? (
        <EmptyState message="No area-level forecasts are available right now." />
      ) : filtered.length === 0 ? (
        <EmptyState message={`No areas match “${query}”.`} />
      ) : (
        <SimpleGrid
          columns={{ base: 1, sm: 2 }}
          gap={2}
          maxH="440px"
          overflowY="auto"
          pr={1}
        >
          {filtered.map((snapshot) => {
            const visual = weatherVisual(snapshot.area.condition)
            const selected = snapshot.area.area === areaName

            return (
              <Box
                aria-pressed={selected}
                as="button"
                bg={selected ? "blue.subtle" : undefined}
                borderColor={selected ? "blue.solid" : "border.subtle"}
                borderRadius="xl"
                borderWidth="1px"
                cursor="pointer"
                key={snapshot.area.area}
                onClick={() => onAreaChange(snapshot.area.area)}
                px={3}
                py={2.5}
                textAlign="left"
                transition="background 120ms ease, border-color 120ms ease"
                _hover={{ bg: selected ? "blue.subtle" : "bg.subtle" }}
              >
                <Flex gap={2} justify="space-between">
                  <HStack gap={2} minW={0}>
                    <Icon as={visual.icon} boxSize={7} color={visual.accent} />
                    <Box minW={0}>
                      <Text
                        fontSize="sm"
                        fontWeight="semibold"
                        title={snapshot.area.area}
                      >
                        {snapshot.area.area}
                      </Text>
                      <Text color="fg.muted" fontSize="xs" lineClamp={1}>
                        {snapshot.area.condition}
                      </Text>
                    </Box>
                  </HStack>
                  <Box textAlign="right">
                    <Text
                      color={temperatureAccent(snapshot.temperature?.value)}
                      fontSize="sm"
                      fontWeight="bold"
                      whiteSpace="nowrap"
                    >
                      {snapshot.temperature
                        ? `${snapshot.temperature.value.toFixed(1)}°`
                        : "--"}
                    </Text>
                    <Text color="fg.muted" fontSize="xs" whiteSpace="nowrap">
                      {snapshot.wind?.degrees !== undefined
                        ? `Wind ${Math.round(snapshot.wind.degrees)}°`
                        : "Wind --"}
                    </Text>
                  </Box>
                </Flex>
              </Box>
            )
          })}
        </SimpleGrid>
      )}
    </DashboardPanel>
  )
}
