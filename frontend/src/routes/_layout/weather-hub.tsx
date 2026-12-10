import {
  Badge,
  Box,
  Card,
  Tabs as ChakraTabs,
  Container,
  Flex,
  Heading,
  HStack,
  Icon,
  Text,
} from "@chakra-ui/react"
import { createFileRoute } from "@tanstack/react-router"
import type { IconType } from "react-icons"
import {
  WiCloudy,
  WiDayCloudy,
  WiDaySunny,
  WiRaindrop,
  WiStrongWind,
  WiThermometer,
} from "react-icons/wi"

import AirTemperature from "@/components/weather/AirTemperature"
import FourDayOutlook from "@/components/weather/FourDayOutlook"
import TwoHourForecast from "@/components/weather/TwoHourForecast"
import WeatherMap from "@/components/weather/WeatherMap"
import WeatherStatistics from "@/components/weather/WeatherStatistics"
import WindDirection from "@/components/weather/WindDirection"

const tabValues = {
  airTemp: "airTemperature",
  fourDay: "fourDayOutlook",
  stats: "statistics",
  twoHour: "twoHourForecast",
  weatherMap: "weatherMap",
  windDir: "windDirection",
} as const

type TabValue = (typeof tabValues)[keyof typeof tabValues]

const tabs: Array<{ icon: IconType; label: string; value: TabValue }> = [
  { icon: WiRaindrop, label: "2-hour forecast", value: tabValues.twoHour },
  { icon: WiThermometer, label: "Air temperature", value: tabValues.airTemp },
  { icon: WiCloudy, label: "4-day outlook", value: tabValues.fourDay },
  { icon: WiDaySunny, label: "Statistics", value: tabValues.stats },
  { icon: WiStrongWind, label: "Wind direction", value: tabValues.windDir },
  { icon: WiDayCloudy, label: "Weather map", value: tabValues.weatherMap },
]

export const Route = createFileRoute("/_layout/weather-hub")({
  component: WeatherHub,
})

function WeatherHub() {
  return (
    <Container maxW="container.xl" py={6}>
      <Card.Root borderRadius="3xl" mb={5} overflow="hidden">
        <Box
          bgImage="linear-gradient(120deg, #0c4a6e 0%, #0369a1 52%, #0e7490 100%)"
          color="white"
          p={{ base: 5, md: 7 }}
        >
          <Flex
            align={{ base: "flex-start", md: "center" }}
            direction={{ base: "column", md: "row" }}
            gap={4}
            justify="space-between"
          >
            <Box>
              <Text
                color="whiteAlpha.800"
                fontSize="xs"
                fontWeight="semibold"
                letterSpacing="0.1em"
                textTransform="uppercase"
              >
                NEA · data.gov.sg
              </Text>
              <Heading mt={1} size={{ base: "2xl", md: "3xl" }}>
                Singapore Weather Hub
              </Heading>
              <Text color="whiteAlpha.850" maxW="2xl" mt={2}>
                Live observations and forecasts from the National Environment
                Agency, refreshed automatically through the home_stack backend.
              </Text>
            </Box>
            <HStack gap={2} wrap="wrap">
              <Badge bg="whiteAlpha.300" color="white" borderRadius="full">
                18 temperature stations
              </Badge>
              <Badge bg="whiteAlpha.300" color="white" borderRadius="full">
                47 forecast areas
              </Badge>
              <Badge bg="whiteAlpha.300" color="white" borderRadius="full">
                Half-hourly updates
              </Badge>
            </HStack>
          </Flex>
        </Box>
      </Card.Root>

      <Card.Root borderRadius="2xl" overflow="hidden">
        <ChakraTabs.Root
          colorPalette="blue"
          defaultValue={tabValues.twoHour}
          variant="line"
        >
          <ChakraTabs.List
            borderBottomColor="border.subtle"
            overflowX="auto"
            px={3}
            whiteSpace="nowrap"
          >
            {tabs.map(({ icon, label, value }) => (
              <ChakraTabs.Trigger
                flexShrink={0}
                gap={2}
                key={value}
                value={value}
              >
                <Icon as={icon} boxSize={5} />
                <Text fontSize="sm">{label}</Text>
              </ChakraTabs.Trigger>
            ))}
          </ChakraTabs.List>

          <ChakraTabs.ContentGroup>
            <ChakraTabs.Content p={4} value={tabValues.twoHour}>
              <TwoHourForecast />
            </ChakraTabs.Content>
            <ChakraTabs.Content p={4} value={tabValues.airTemp}>
              <AirTemperature />
            </ChakraTabs.Content>
            <ChakraTabs.Content p={4} value={tabValues.fourDay}>
              <FourDayOutlook />
            </ChakraTabs.Content>
            <ChakraTabs.Content p={4} value={tabValues.stats}>
              <WeatherStatistics />
            </ChakraTabs.Content>
            <ChakraTabs.Content p={4} value={tabValues.windDir}>
              <WindDirection />
            </ChakraTabs.Content>
            <ChakraTabs.Content p={4} value={tabValues.weatherMap}>
              <WeatherMap />
            </ChakraTabs.Content>
          </ChakraTabs.ContentGroup>
        </ChakraTabs.Root>
      </Card.Root>
    </Container>
  )
}

export default WeatherHub
