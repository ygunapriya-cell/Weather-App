from typing import Any
#this is made by guna 

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Weather API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_credentials=True,
    allow_methods=["GET"],
    allow_headers=["*"],
)

GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search"
FORECAST_URL = "https://api.open-meteo.com/v1/forecast"
CURRENT_FIELDS = (
    "temperature_2m,relative_humidity_2m,apparent_temperature,"
    "is_day,weather_code,wind_speed_10m"
)
DAILY_FIELDS = "weather_code,temperature_2m_max,temperature_2m_min"


async def fetch_json(url: str, params: dict[str, Any]) -> dict[str, Any]:
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(url, params=params)
            response.raise_for_status()
            return response.json()
    except (httpx.RequestError, httpx.HTTPStatusError, ValueError) as exc:
        raise HTTPException(
            status_code=502,
            detail="Weather service is unavailable. Please try again later.",
        ) from exc


async def get_location(city: str) -> dict[str, Any]:
    city = city.strip()
    if not city:
        raise HTTPException(status_code=400, detail="Please enter a city name.")

    data = await fetch_json(
        GEOCODING_URL,
        {"name": city, "count": 1, "language": "en", "format": "json"},
    )
    results = data.get("results")
    if not results:
        raise HTTPException(status_code=404, detail=f"City '{city}' was not found.")

    location = results[0]
    if "latitude" not in location or "longitude" not in location:
        raise HTTPException(status_code=502, detail="Location data is incomplete.")
    return location


async def get_weather_data(city: str, forecast_days: int) -> dict[str, Any]:
    location = await get_location(city)
    weather = await fetch_json(
        FORECAST_URL,
        {
            "latitude": location["latitude"],
            "longitude": location["longitude"],
            "current": CURRENT_FIELDS,
            "daily": DAILY_FIELDS,
            "forecast_days": forecast_days,
            "timezone": "auto",
        },
    )
    current = weather.get("current")
    daily = weather.get("daily")
    daily_fields = ("time", "weather_code", "temperature_2m_max", "temperature_2m_min")
    if (
        not isinstance(current, dict)
        or any(field not in current for field in CURRENT_FIELDS.split(","))
        or not isinstance(daily, dict)
        or any(
            not isinstance(daily.get(field), list)
            or len(daily[field]) < forecast_days
            for field in daily_fields
        )
    ):
        raise HTTPException(status_code=502, detail="Weather data is unavailable.")
    return {"location": location, "weather": weather}


def format_location(location: dict[str, Any]) -> dict[str, Any]:
    return {
        "name": location.get("name"),
        "country": location.get("country"),
        "admin1": location.get("admin1"),
        "latitude": location["latitude"],
        "longitude": location["longitude"],
    }


@app.get("/")
async def welcome() -> dict[str, str]:
    return {"message": "Welcome to the Weather API"}


@app.get("/api/weather/{city}")
async def current_weather(city: str) -> dict[str, Any]:
    result = await get_weather_data(city, 1)
    location = result["location"]
    weather = result["weather"]
    current = weather["current"]
    daily = weather["daily"]

    return {
        "location": format_location(location),
        "current": current,
        "today": {
            "temperature_min": daily["temperature_2m_min"][0],
            "temperature_max": daily["temperature_2m_max"][0],
        },
    }


@app.get("/api/forecast/{city}")
async def weather_forecast(city: str) -> dict[str, Any]:
    result = await get_weather_data(city, 5)
    daily = result["weather"]["daily"]
    return {
        "location": format_location(result["location"]),
        "forecast": [
            {
                "date": date,
                "weather_code": daily["weather_code"][index],
                "temperature_2m_max": daily["temperature_2m_max"][index],
                "temperature_2m_min": daily["temperature_2m_min"][index],
            }
            for index, date in enumerate(daily["time"])
        ],
    }
