import { useCallback, useEffect, useState } from 'react'
import Forecast from './components/Forecast.jsx'
import SearchBar from './components/SearchBar.jsx'
import WeatherCard from './components/WeatherCard.jsx'
import { getForecast, getWeather } from './services/weatherService.js'
import './App.css'

function fetchCityWeather(city) {
  return Promise.all([getWeather(city), getForecast(city)])
}

function App() {
  const [weather, setWeather] = useState(null)
  const [forecast, setForecast] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadCityWeather = useCallback(async (city) => {
    setLoading(true)
    setError('')

    try {
      const [currentWeather, forecastData] = await fetchCityWeather(city)
      setWeather(currentWeather)
      setForecast(forecastData.forecast)
    } catch (requestError) {
      setWeather(null)
      setForecast([])
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCityWeather('Bengaluru')
      .then(([currentWeather, forecastData]) => {
        setWeather(currentWeather)
        setForecast(forecastData.forecast)
      })
      .catch((requestError) => {
        setError(requestError.message)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  return (
    <main className="dashboard">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Weather Dashboard home">
          <span className="brand-icon" aria-hidden="true">☀</span>
          <span>Weather Dashboard</span>
        </a>
        <span className="live-label"><span /> Live weather</span>
      </header>

      <section className="intro">
        <p className="eyebrow">YOUR LOCAL FORECAST</p>
        <h1>Weather, at a glance.</h1>
        <p className="intro-copy">A little sunshine in your day, wherever you are.</p>
      </section>

      <SearchBar onSearch={loadCityWeather} loading={loading} />

      {error && (
        <div className="error-banner" role="alert">
          <span aria-hidden="true">!</span>
          {error}
        </div>
      )}

      {loading && (
        <div className="loading-state" role="status">
          <span className="spinner" />
          <span>Gathering the latest forecast…</span>
        </div>
      )}

      {!loading && weather && (
        <>
          <section className="current-weather" aria-label="Current weather">
            <div className="current-main">
              <div>
                <p className="eyebrow">CURRENT WEATHER</p>
                <h2>{weather.location.name}</h2>
                <p className="location-detail">
                  {[weather.location.admin1, weather.location.country].filter(Boolean).join(', ')}
                </p>
              </div>
              <div className="temperature-block">
                <span className="current-icon" aria-hidden="true">{weather.current.icon}</span>
                <div>
                  <p className="temperature">{Math.round(weather.current.temperature_2m)}°</p>
                  <p className="condition">{weather.current.condition}</p>
                </div>
              </div>
              <p className="today-range">
                H: {Math.round(weather.today.temperature_max)}° <span>·</span> L: {Math.round(weather.today.temperature_min)}°
              </p>
            </div>
            <div className="weather-cards">
              <WeatherCard icon="◌" label="Humidity" value={`${weather.current.relative_humidity_2m}%`} />
              <WeatherCard icon="↗" label="Wind speed" value={`${weather.current.wind_speed_10m} km/h`} />
              <WeatherCard icon="◉" label="Feels like" value={`${Math.round(weather.current.apparent_temperature)}°`} />
              <WeatherCard icon="↓" label="Low today" value={`${Math.round(weather.today.temperature_min)}°`} />
              <WeatherCard icon="↑" label="High today" value={`${Math.round(weather.today.temperature_max)}°`} />
            </div>
          </section>
          <Forecast days={forecast} />
        </>
      )}

      <footer className="footer">Weather data provided by Open-Meteo</footer>
    </main>
  )
}

export default App
