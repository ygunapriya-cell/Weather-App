import { getWeatherDescription } from '../services/weatherService.js'

function Forecast({ days }) {
  return (
    <section className="forecast-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">PLAN AHEAD</p>
          <h2>5-day forecast</h2>
        </div>
        <span className="section-note">The days ahead</span>
      </div>
      <div className="forecast-grid">
        {days.map((day) => {
          const weather = getWeatherDescription(day.weather_code, true)
          const date = new Date(`${day.date}T12:00:00`)

          return (
            <article className="forecast-card" key={day.date}>
              <p className="forecast-day">
                {date.toLocaleDateString(undefined, { weekday: 'short' })}
              </p>
              <span className="forecast-icon" aria-label={weather.condition}>{weather.icon}</span>
              <p className="forecast-condition">{weather.condition}</p>
              <p className="forecast-temps">
                <strong>{Math.round(day.temperature_2m_max)}°</strong>
                <span>{Math.round(day.temperature_2m_min)}°</span>
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default Forecast
