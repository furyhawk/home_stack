import { createFileRoute } from "@tanstack/react-router"

import WeatherDashboard from "@/components/dashboard/WeatherDashboard"

export const Route = createFileRoute("/_layout/")({
  component: Dashboard,
})

function Dashboard() {
  return <WeatherDashboard />
}
