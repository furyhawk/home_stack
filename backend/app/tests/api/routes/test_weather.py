import asyncio
from collections.abc import Callable, Generator
from datetime import datetime
from typing import Any

import httpx
import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field

from app.api.routes import weather
from app.core.cache import weather_cache
from app.core.config import settings

WeatherHandler = Callable[[httpx.Request], httpx.Response]
InstallWeatherApi = Callable[[WeatherHandler], httpx.AsyncClient]

WEATHER_URL = f"{settings.API_V1_STR}/weather"
DATE = "2024-07-16"
PAGINATION_TOKEN = "next-page"
WEATHER_API_PATH = httpx.URL(weather.WEATHER_API_BASE_URL).path

STATION = {
    "id": "S1",
    "name": "Station 1",
    "location": {"latitude": 1.35, "longitude": 103.82},
}


def reading_payload(reading_type: str, unit: str) -> dict[str, Any]:
    return {
        "code": 0,
        "data": {
            "stations": [STATION],
            "readings": [
                {
                    "timestamp": "2024-07-16T12:00:00",
                    "data": [{"stationId": "S1", "value": 30.5}],
                }
            ],
            "readingType": reading_type,
            "readingUnit": unit,
        },
    }


TWO_HOUR_PAYLOAD: dict[str, Any] = {
    "code": 0,
    "data": {"area_metadata": [], "items": []},
}
AIR_TEMPERATURE_PAYLOAD = reading_payload("air-temperature", "celsius")
WIND_DIRECTION_PAYLOAD = reading_payload("wind-direction", "degrees")
LIGHTNING_PAYLOAD: dict[str, Any] = {
    "code": 0,
    "data": {
        "records": [
            {"datetime": "2024-07-16T12:00:00", "item": {"count": 2}},
        ]
    },
}
WBGT_PAYLOAD: dict[str, Any] = {
    "code": 0,
    "data": {
        "records": [
            {"datetime": "2024-07-16T12:00:00", "item": {"value": 30.1}},
        ]
    },
}

TWENTY_FOUR_HOUR_RECORD: dict[str, Any] = {
    "date": DATE,
    "updatedTimestamp": "2024-07-16T00:00:00",
    "timestamp": "2024-07-16T00:00:00",
    "general": {
        "validPeriod": {
            "start": "2024-07-16T00:00:00",
            "end": "2024-07-16T12:00:00",
            "text": "Sunny",
        },
        "temperature": {"low": 25, "high": 33, "unit": "C"},
        "relativeHumidity": {"low": 60, "high": 90, "unit": "%"},
        "forecast": {"text": "Sunny"},
        "wind": {"speed": {"low": 1, "high": 5}, "direction": "N"},
    },
}
TWENTY_FOUR_HOUR_PAYLOAD: dict[str, Any] = {
    "code": 0,
    "data": {"records": [TWENTY_FOUR_HOUR_RECORD]},
}
FOUR_DAY_PAYLOAD: dict[str, Any] = {
    "code": 0,
    "data": {
        "records": [
            {
                "date": DATE,
                "updatedTimestamp": "2024-07-16T00:00:00",
                "timestamp": "2024-07-16T00:00:00",
                "forecasts": [{"area": "City", "forecast": "Sunny"}],
            }
        ]
    },
}


def handler_for(
    payload: Any,
    *,
    status_code: int = 200,
    requests: list[httpx.Request] | None = None,
) -> WeatherHandler:
    def handler(request: httpx.Request) -> httpx.Response:
        if requests is not None:
            requests.append(request)
        return httpx.Response(status_code, json=payload)

    return handler


@pytest.fixture(autouse=True)
def clear_weather_cache() -> Generator[None, None, None]:
    weather_cache.clear()
    yield
    weather_cache.clear()


@pytest.fixture
def install_weather_api(
    monkeypatch: pytest.MonkeyPatch,
) -> Generator[InstallWeatherApi, None, None]:
    clients: list[httpx.AsyncClient] = []

    def install(handler: WeatherHandler) -> httpx.AsyncClient:
        client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
        clients.append(client)
        monkeypatch.setattr(weather, "_http_client", client)
        return client

    yield install

    for client in clients:
        asyncio.run(client.aclose())


def test_get_http_client_creates_and_reuses_client(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(weather, "_http_client", None)

    async def fetch() -> tuple[httpx.AsyncClient, httpx.AsyncClient]:
        first = await weather.get_http_client()
        second = await weather.get_http_client()
        await first.aclose()
        return first, second

    first, second = asyncio.run(fetch())

    assert first is second


@pytest.mark.parametrize(
    ("path", "api_endpoint", "payload", "extra_params"),
    [
        ("two-hour-forecast", "two-hr-forecast", TWO_HOUR_PAYLOAD, {}),
        ("air-temperature", "air-temperature", AIR_TEMPERATURE_PAYLOAD, {}),
        ("wind-direction", "wind-direction", WIND_DIRECTION_PAYLOAD, {}),
        ("lightning", "weather", LIGHTNING_PAYLOAD, {"api": "lightning"}),
        ("wbgt", "weather", WBGT_PAYLOAD, {"api": "wbgt"}),
        (
            "twenty-four-hour-forecast",
            "twenty-four-hr-forecast",
            TWENTY_FOUR_HOUR_PAYLOAD,
            {},
        ),
        ("four-day-outlook", "four-day-outlook", FOUR_DAY_PAYLOAD, {}),
    ],
)
def test_weather_endpoints_return_api_payload(
    client: TestClient,
    install_weather_api: InstallWeatherApi,
    path: str,
    api_endpoint: str,
    payload: dict[str, Any],
    extra_params: dict[str, str],
) -> None:
    requests: list[httpx.Request] = []
    install_weather_api(handler_for(payload, requests=requests))

    response = client.get(
        f"{WEATHER_URL}/{path}",
        params={"date": DATE, "pagination_token": PAGINATION_TOKEN},
    )

    assert response.status_code == 200
    assert response.json()["code"] == 0

    request = requests[0]
    assert request.url.path == f"{WEATHER_API_PATH}/{api_endpoint}"
    assert request.url.params["date"] == DATE
    assert request.url.params["paginationToken"] == PAGINATION_TOKEN
    for key, value in extra_params.items():
        assert request.url.params[key] == value


def test_weather_api_error_is_converted_to_http_error(
    client: TestClient, install_weather_api: InstallWeatherApi
) -> None:
    install_weather_api(
        handler_for(
            {"code": 404, "name": "Not Found", "errorMsg": "no data"},
            status_code=404,
        )
    )

    response = client.get(f"{WEATHER_URL}/two-hour-forecast")

    assert response.status_code == 404
    assert response.json()["detail"] == "Not Found: no data"


def test_weather_api_unexpected_error_body_is_reported(
    client: TestClient, install_weather_api: InstallWeatherApi
) -> None:
    install_weather_api(handler_for({"unexpected": True}, status_code=500))

    response = client.get(f"{WEATHER_URL}/two-hour-forecast")

    assert response.status_code == 500
    assert "Error from weather API" in response.json()["detail"]


def test_weather_api_connection_error_returns_service_unavailable(
    client: TestClient, install_weather_api: InstallWeatherApi
) -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        raise httpx.ConnectError("connection refused", request=request)

    install_weather_api(handler)

    response = client.get(f"{WEATHER_URL}/two-hour-forecast")

    assert response.status_code == 503
    assert "Error communicating with weather API" in response.json()["detail"]


def test_air_temperature_legacy_readings_return_parse_error(
    client: TestClient, install_weather_api: InstallWeatherApi
) -> None:
    payload = reading_payload("air-temperature", "celsius")
    payload["data"]["readings"] = [
        {
            "timestamp": "2024-07-16T12:00:00",
            "data": [{"id": "S1", "value": 30.5}],
        }
    ]
    install_weather_api(handler_for(payload))

    response = client.get(f"{WEATHER_URL}/air-temperature")

    assert response.status_code == 500
    assert "Error parsing weather data" in response.json()["detail"]


def test_twenty_four_hour_forecast_invalid_record_returns_parse_error(
    client: TestClient, install_weather_api: InstallWeatherApi
) -> None:
    record = {
        key: value for key, value in TWENTY_FOUR_HOUR_RECORD.items() if key != "date"
    }
    install_weather_api(handler_for({"code": 0, "data": {"records": [record]}}))

    response = client.get(f"{WEATHER_URL}/twenty-four-hour-forecast")

    assert response.status_code == 500
    assert "Error parsing weather data" in response.json()["detail"]


class RepairItem(BaseModel):
    updated_timestamp: datetime


class RepairData(BaseModel):
    items: list[RepairItem]


class RepairResponse(BaseModel):
    data: RepairData


def test_make_api_request_repairs_update_timestamp_alias(
    install_weather_api: InstallWeatherApi,
) -> None:
    install_weather_api(
        handler_for({"data": {"items": [{"update_timestamp": "2024-07-16T12:00:00"}]}})
    )

    result = asyncio.run(weather.make_api_request("repair", None, RepairResponse))

    assert result.data.items[0].updated_timestamp == datetime(2024, 7, 16, 12)


class DeviceStation(BaseModel):
    device_id: str


class DeviceStationData(BaseModel):
    stations: list[DeviceStation]


class DeviceStationResponse(BaseModel):
    data: DeviceStationData


def test_make_api_request_repairs_device_id_alias(
    install_weather_api: InstallWeatherApi,
) -> None:
    install_weather_api(handler_for({"data": {"stations": [{"deviceId": "device-1"}]}}))

    result = asyncio.run(
        weather.make_api_request("repair", None, DeviceStationResponse)
    )

    assert result.data.stations[0].device_id == "device-1"


class RepairRecord(BaseModel):
    updated_timestamp: datetime = Field(alias="updatedTimestamp")
    timestamp: datetime

    model_config = {"populate_by_name": True}


class RepairRecordsData(BaseModel):
    records: list[RepairRecord]


class RepairRecordsResponse(BaseModel):
    data: RepairRecordsData


def test_make_api_request_repairs_misspelled_timestamp(
    install_weather_api: InstallWeatherApi,
) -> None:
    install_weather_api(
        handler_for(
            {
                "data": {
                    "records": [
                        {
                            "updatedTimestamp": "not-a-date",
                            "tiemstamp": "2024-07-16T12:00:00",
                        }
                    ]
                }
            }
        )
    )

    with pytest.raises(HTTPException) as exc_info:
        asyncio.run(weather.make_api_request("repair", None, RepairRecordsResponse))

    assert exc_info.value.status_code == 500
