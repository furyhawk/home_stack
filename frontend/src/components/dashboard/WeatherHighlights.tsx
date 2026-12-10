import { SimpleGrid } from "@chakra-ui/react"
import {
  WiDaySunny,
  WiRaindrop,
  WiStrongWind,
  WiThermometer,
} from "react-icons/wi"

import { MetricTile } from "./DashboardChrome"
import {
  isRainyCondition,
  isThunderyCondition,
  type WeatherOverview,
} from "./weatherDashboardApi"
import {
  describeHeatStress,
  describeRainShare,
  temperatureAccent,
} from "./weatherVisuals"

export function WeatherHighlights({ overview }: { overview: WeatherOverview }) {
  const temperature = overview.temperature
  const wetAreas = (overview.twoHour?.areas ?? []).filter((area) =>
    isRainyCondition(area.condition),
  )
  const thunderyAreas = wetAreas.filter((area) =>
    isThunderyCondition(area.condition),
  )
  const totalAreas = overview.twoHour?.areas.length ?? 0
  const rainShare = totalAreas > 0 ? wetAreas.length / totalAreas : 0
  const wind = overview.wind
  const dayWind = overview.day?.wind
  const wbgt = overview.wbgt

  return (
    <SimpleGrid columns={{ base: 1, sm: 2, xl: 4 }} gap={4}>
      <MetricTile
        accent={temperatureAccent(temperature?.average ?? null)}
        hint={
          temperature?.min && temperature.max ? (
            <>
              Coolest {temperature.min.name} {temperature.min.value.toFixed(1)}°
              <br />
              Warmest {temperature.max.name} {temperature.max.value.toFixed(1)}°
            </>
          ) : (
            "Waiting for station readings"
          )
        }
        icon={WiThermometer}
        label="Island temperature"
        value={
          temperature?.average !== null && temperature?.average !== undefined
            ? `${temperature.average.toFixed(1)}°C`
            : "—"
        }
      />

      <MetricTile
        accent="#0ea5e9"
        hint={
          totalAreas > 0
            ? `${describeRainShare(rainShare)} · ${thunderyAreas.length} thundery`
            : "Waiting for 2-hour forecast"
        }
        icon={WiRaindrop}
        label="Rain coverage"
        value={
          totalAreas > 0 ? `${wetAreas.length} / ${totalAreas} areas` : "—"
        }
      />

      <MetricTile
        accent="#14b8a6"
        hint={
          wind
            ? `${wind.stations.length} stations reporting${
                dayWind
                  ? ` · island wind ${dayWind.speedLow}–${dayWind.speedHigh} km/h`
                  : ""
              }`
            : "Waiting for wind readings"
        }
        icon={WiStrongWind}
        label="Wind direction"
        value={
          wind?.cardinal
            ? `${wind.cardinal} · ${wind.averageDegrees?.toFixed(0)}°`
            : "—"
        }
      />

      <MetricTile
        accent="#f97316"
        hint={
          wbgt?.max ? (
            <>
              WBGT max at {wbgt.max.name} ·{" "}
              {describeHeatStress(wbgt.max.heatStress)}
              <br />
              Island average{" "}
              {wbgt.average !== null ? `${wbgt.average.toFixed(1)}°C` : "—"}
            </>
          ) : (
            "Waiting for heat stress readings"
          )
        }
        icon={WiDaySunny}
        label="Heat stress"
        value={wbgt?.max ? `${wbgt.max.wbgt.toFixed(1)}°C` : "—"}
      />
    </SimpleGrid>
  )
}
