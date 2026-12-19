import { useState } from 'react'

function SearchBar({ onSearch, loading }) {
  const [city, setCity] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const trimmedCity = city.trim()
    if (trimmedCity) {
      onSearch(trimmedCity)
    }
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <span className="search-icon" aria-hidden="true">⌕</span>
      <label className="visually-hidden" htmlFor="city-search">Search for a city</label>
      <input
        id="city-search"
        type="search"
        placeholder="Search for a city..."
        value={city}
        onChange={(event) => setCity(event.target.value)}
        autoComplete="off"
      />
      <button type="submit" disabled={loading || !city.trim()}>
        {loading ? 'Searching…' : 'Search'}
      </button>
    </form>
  )
}

export default SearchBar
