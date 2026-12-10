import {
  Badge,
  Box,
  Button,
  Card,
  Flex,
  Heading,
  HStack,
  Icon,
  IconButton,
  SimpleGrid,
  Spinner,
  Text,
} from "@chakra-ui/react"
import type { IconType } from "react-icons"
import { FiRefreshCw } from "react-icons/fi"
import {
  WiHumidity,
  WiRaindrop,
  WiStrongWind,
  WiThermometer,
} from "react-icons/wi"

import {
  type AreaConditions,
  cardinalFromDegrees,
  isRainyCondition,
  type WeatherOverview,
} from "./weatherDashboardApi"
import {
  describeHeatStress,
  formatRelativeTime,
  formatTime,
  weatherVisual,
} from "./weatherVisuals"

interface WeatherHeroProps {
  areaName: string
  isFetching: boolean
  onAreaChange: (area: string) => void
  onRefresh: () => void
  overview: WeatherOverview
  selected: AreaConditions | null
  userName: string
}

const StatBlock = ({
  icon,
  label,
  value,
  hint,
}: {
  icon: IconType
  label: string
  value: string
  hint?: string
}) => (
  <Box
    bg="whiteAlpha.200"
    borderColor="whiteAlpha.300"
    borderRadius="xl"
    borderWidth="1px"
    px={4}
    py={3}
  >
    <HStack color="whiteAlpha.800" fontSize="xs" gap={1}>
      <Icon as={icon} boxSize={4} />
      <Text letterSpacing="0.06em" textTransform="uppercase">
        {label}
      </Text>
    </HStack>
    <Text fontSize="lg" fontWeight="semibold" mt={1}>
      {value}
    </Text>
    {hint ? (
      <Text color="whiteAlpha.700" fontSize="xs" mt={0.5}>
        {hint}
      </Text>
    ) : null}
  </Box>
)

export function WeatherHero({
  areaName,
  isFetching,
  onAreaChange,
  onRefresh,
  overview,
  selected,
  userName,
}: WeatherHeroProps) {
  const areas = [...(overview.twoHour?.areas ?? [])].sort((left, right) =>
    left.area.localeCompare(right.area),
  )
  const condition = selected?.area.condition ?? overview.day?.condition
  const visual = weatherVisual(condition)
  const temperature = selected?.temperature?.value
  const wetAreas = (overview.twoHour?.areas ?? []).filter((area) =>
    isRainyCondition(area.condition),
  ).length
  const totalAreas = overview.twoHour?.areas.length ?? 0
  const wind = selected?.wind
  const wbgt = selected?.wbgt
  const metaSegments = [
    overview.twoHour?.validPeriod
      ? `Forecast ${overview.twoHour.validPeriod}`
      : null,
    `Updated ${formatRelativeTime(overview.twoHour?.updatedAt)}`,
  ].filter((segment): segment is string => Boolean(segment))

  return (
    <Card.Root
      border="none"
      borderRadius="3xl"
      overflow="hidden"
      position="relative"
    >
      <Box
        bgImage={visual.gradient}
        color="white"
        minH="320px"
        position="relative"
      >
        <Box
          bgImage="radial-gradient(circle at 82% 12%, rgba(255,255,255,0.24), transparent 42%)"
          inset={0}
          position="absolute"
        />
        <Box
          bgImage="radial-gradient(circle at 8% 120%, rgba(255,255,255,0.14), transparent 46%)"
          inset={0}
          position="absolute"
        />

        <Box p={{ base: 5, md: 8 }} position="relative">
          <Flex
            align={{ base: "flex-start", lg: "center" }}
            borderBottomWidth="1px"
            borderColor="whiteAlpha.300"
            gap={4}
            justify="space-between"
            pb={5}
            wrap={{ base: "wrap", lg: "nowrap" }}
          >
            <Box minW={0}>
              <Flex align="center" gap={2}>
                <Box
                  bg="lime.300"
                  borderRadius="full"
                  boxShadow="0 0 0 4px rgba(190, 242, 100, 0.22)"
                  boxSize="8px"
                  flexShrink={0}
                />
                <Text
                  color="whiteAlpha.800"
                  fontSize="sm"
                  fontWeight="medium"
                  letterSpacing="0.08em"
                  textTransform="uppercase"
                >
                  Hi, {userName}
                </Text>
              </Flex>
              <Heading
                letterSpacing="-0.03em"
                lineHeight="1.1"
                mt={2}
                size={{ base: "2xl", md: "3xl" }}
                textWrap="balance"
              >
                Singapore weather right now
              </Heading>
              <HStack
                color="whiteAlpha.800"
                fontSize="sm"
                gapX={2}
                gapY={1}
                mt={3}
                wrap="wrap"
              >
                <HStack as="span" gap={1.5} whiteSpace="nowrap">
                  <Icon as={visual.icon} boxSize={5} />
                  <Text>{visual.label}</Text>
                </HStack>
                {metaSegments.map((segment) => (
                  <HStack as="span" gap={1.5} key={segment} whiteSpace="nowrap">
                    <Text opacity={0.5}>•</Text>
                    <Text>{segment}</Text>
                  </HStack>
                ))}
              </HStack>
            </Box>

            <HStack
              alignSelf={{ base: "flex-start", lg: "center" }}
              gap={2}
              wrap="wrap"
            >
              {overview.unavailable.length > 0 ? (
                <Badge bg="whiteAlpha.300" color="white" borderRadius="full">
                  {overview.unavailable.length} feed
                  {overview.unavailable.length === 1 ? "" : "s"} unavailable
                </Badge>
              ) : (
                <Badge bg="whiteAlpha.300" color="white" borderRadius="full">
                  All feeds live
                </Badge>
              )}
              <IconButton
                aria-label="Refresh weather data"
                bg="whiteAlpha.300"
                borderColor="whiteAlpha.400"
                borderRadius="full"
                borderWidth="1px"
                color="white"
                onClick={onRefresh}
                size="sm"
                _hover={{ bg: "whiteAlpha.400" }}
              >
                <Icon
                  as={FiRefreshCw}
                  display={isFetching ? "none" : undefined}
                />
                {isFetching ? <Spinner size="xs" /> : null}
              </IconButton>
            </HStack>
          </Flex>

          <Flex
            align={{ base: "stretch", lg: "flex-end" }}
            direction={{ base: "column", lg: "row" }}
            gap={{ base: 6, lg: 10 }}
            justify="space-between"
            mt={6}
          >
            <Box>
              <HStack gap={2}>
                <Icon as={visual.icon} boxSize={{ base: 16, md: 20 }} />
                <Box>
                  <Text
                    fontSize={{ base: "5xl", md: "7xl" }}
                    fontWeight="bold"
                    letterSpacing="-0.04em"
                    lineHeight="1"
                  >
                    {temperature !== undefined && temperature !== null
                      ? `${temperature.toFixed(1)}°`
                      : "--°"}
                  </Text>
                  <Text
                    color="whiteAlpha.900"
                    fontSize="lg"
                    fontWeight="medium"
                  >
                    {selected?.area.condition ?? condition ?? "No forecast"}
                  </Text>
                </Box>
              </HStack>

              <Flex align="center" gap={3} mt={4} wrap="wrap">
                <Box maxW="260px">
                  <Text
                    color="whiteAlpha.700"
                    fontSize="xs"
                    letterSpacing="0.08em"
                    mb={1}
                    textTransform="uppercase"
                  >
                    Forecast area
                  </Text>
                  <select
                    aria-label="Forecast area"
                    onChange={(event) => onAreaChange(event.target.value)}
                    style={{
                      appearance: "none",
                      background: "rgba(255,255,255,0.18)",
                      border: "1px solid rgba(255,255,255,0.35)",
                      borderRadius: "10px",
                      color: "white",
                      cursor: "pointer",
                      fontSize: "0.875rem",
                      fontWeight: 600,
                      padding: "8px 32px 8px 12px",
                      width: "100%",
                    }}
                    value={selected?.area.area ?? areaName}
                  >
                    {areas.map((area) => (
                      <option
                        key={area.area}
                        style={{ color: "#0f172a" }}
                        value={area.area}
                      >
                        {area.area}
                      </option>
                    ))}
                  </select>
                </Box>
                {selected?.temperature ? (
                  <Box>
                    <Text
                      color="whiteAlpha.700"
                      fontSize="xs"
                      letterSpacing="0.08em"
                      textTransform="uppercase"
                    >
                      Nearest station
                    </Text>
                    <Text fontSize="sm" fontWeight="medium" mt={1}>
                      {selected.temperature.name}
                    </Text>
                  </Box>
                ) : null}
                {wbgt ? (
                  <Badge
                    bg="whiteAlpha.300"
                    color="white"
                    fontSize="xs"
                    px={3}
                    py={1}
                    title={describeHeatStress(wbgt.heatStress)}
                  >
                    Heat stress: {wbgt.heatStress} ({wbgt.wbgt.toFixed(1)}°C
                    WBGT)
                  </Badge>
                ) : null}
              </Flex>
            </Box>

            <SimpleGrid
              columns={{ base: 2, md: 2 }}
              gap={3}
              minW={{ lg: "420px" }}
            >
              <StatBlock
                hint={
                  overview.day
                    ? `Island outlook ${overview.day.temperature.low}–${overview.day.temperature.high}°C`
                    : undefined
                }
                icon={WiThermometer}
                label="Temp range"
                value={
                  overview.day
                    ? `${overview.day.temperature.high}° / ${overview.day.temperature.low}°`
                    : "—"
                }
              />
              <StatBlock
                hint="NEA relative humidity outlook"
                icon={WiHumidity}
                label="Humidity"
                value={
                  overview.day
                    ? `${overview.day.humidity.low}–${overview.day.humidity.high}%`
                    : "—"
                }
              />
              <StatBlock
                hint={
                  wind
                    ? `${wind.degrees.toFixed(0)}° from ${cardinalFromDegrees(wind.degrees)}`
                    : undefined
                }
                icon={WiStrongWind}
                label="Wind"
                value={
                  wind ? `${cardinalFromDegrees(wind.degrees) ?? "--"}` : "—"
                }
              />
              <StatBlock
                hint={
                  totalAreas > 0
                    ? `${wetAreas} of ${totalAreas} areas`
                    : undefined
                }
                icon={WiRaindrop}
                label="Wet areas"
                value={
                  totalAreas > 0
                    ? `${Math.round((wetAreas / totalAreas) * 100)}%`
                    : "—"
                }
              />
            </SimpleGrid>
          </Flex>

          {overview.twoHour?.updatedAt ? (
            <Text color="whiteAlpha.600" fontSize="xs" mt={5}>
              NEA observation at {formatTime(overview.twoHour.updatedAt)} SGT
            </Text>
          ) : null}
        </Box>
      </Box>
    </Card.Root>
  )
}

export function WeatherHeroFallback({
  isFetching,
  onRefresh,
  overview,
}: {
  isFetching: boolean
  onRefresh: () => void
  overview: WeatherOverview
}) {
  return (
    <Card.Root borderRadius="3xl" overflow="hidden">
      <Box
        bgImage="linear-gradient(135deg, #1e293b 0%, #334155 60%, #475569 100%)"
        color="white"
        p={{ base: 5, md: 8 }}
      >
        <Heading size="lg">Weather feeds are temporarily unavailable</Heading>
        <Text color="whiteAlpha.800" mt={2} maxW="2xl">
          We could not reach the NEA feed through the backend. Live environment
          sensors further down the page may still be updating.
        </Text>
        {overview.unavailable.length > 0 ? (
          <Text color="whiteAlpha.700" fontSize="sm" mt={2}>
            Missing: {overview.unavailable.join(", ")}
          </Text>
        ) : null}
        <Button
          alignSelf="flex-start"
          bg="whiteAlpha.300"
          color="white"
          loading={isFetching}
          mt={4}
          onClick={onRefresh}
          _hover={{ bg: "whiteAlpha.400" }}
        >
          Retry weather feeds
        </Button>
      </Box>
    </Card.Root>
  )
}
