const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

async function request(path) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`)
  } catch {
    throw new Error('Unable to connect to the weather server. Please try again.')
  }

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.detail || 'Could not load weather data. Please try again.')
  }
  return data
}

export function getWeather(city) {
  return request(`/weather/${encodeURIComponent(city)}`).then((data) => ({
    ...data,
    current: {
      ...data.current,
      ...getWeatherDescription(data.current.weather_code, data.current.is_day === 1),
    },
  }))
}

export function getForecast(city) {
  return request(`/forecast/${encodeURIComponent(city)}`)
}

export function getWeatherDescription(code, isDay = true) {
  if (code === 0) return { condition: 'Clear sky', icon: isDay ? '☀️' : '🌙' }
  if (code === 1) return { condition: 'Mainly clear', icon: isDay ? '🌤️' : '🌙' }
  if (code === 2) return { condition: 'Partly cloudy', icon: '⛅' }
  if (code === 3) return { condition: 'Overcast', icon: '☁️' }
  if ([45, 48].includes(code)) return { condition: 'Foggy', icon: '🌫️' }
  if ([51, 53, 55, 56, 57].includes(code)) return { condition: 'Drizzle', icon: '🌦️' }
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { condition: 'Rainy', icon: '🌧️' }
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { condition: 'Snowy', icon: '🌨️' }
  if ([95, 96, 99].includes(code)) return { condition: 'Thunderstorm', icon: '⛈️' }
  return { condition: 'Variable conditions', icon: '🌡️' }
}
