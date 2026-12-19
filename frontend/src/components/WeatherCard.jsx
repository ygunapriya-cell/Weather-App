function WeatherCard({ icon, label, value }) {
  return (
    <article className="weather-card">
      <div className="card-heading">
        <span className="card-icon" aria-hidden="true">{icon}</span>
        <span>{label}</span>
      </div>
      <p className="card-value">{value}</p>
    </article>
  )
}

export default WeatherCard
