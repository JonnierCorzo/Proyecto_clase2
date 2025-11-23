import { useEffect, useRef, useState } from "react";
import { fetchWeatherByCity, fetchCitySuggestions } from "./api/weatherApi";
import "./App.css";

export default function App() {
  const [city, setCity] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingSug, setLoadingSug] = useState(false);
  const [error, setError] = useState("");

  const debounceRef = useRef(null);

  // ✅ Cuando escribes, pide sugerencias (con debounce)
  useEffect(() => {
    if (!city.trim()) {
      setSuggestions([]);
      return;
    }

    setLoadingSug(true);

    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const data = await fetchCitySuggestions(city);
        setSuggestions(data);
      } catch {
        setSuggestions([]);
      } finally {
        setLoadingSug(false);
      }
    }, 400);
  }, [city]);

  const handleSearch = async (valueOverride = null) => {
    const queryCity = valueOverride ?? city;
    if (!queryCity.trim()) return;

    setLoading(true);
    setError("");
    setWeather(null);

    try {
      const data = await fetchWeatherByCity(queryCity);
      setWeather(data);
      setSuggestions([]); // cerrar dropdown
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          "No se pudo obtener el clima. Intenta otra ciudad."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSearch();
  };

  // ✅ Cuando seleccionas una sugerencia
  const handleSelectSuggestion = (s) => {
    const label = `${s.name}${s.state ? `, ${s.state}` : ""}, ${s.country}`;
    setCity(label);
    setSuggestions([]);
    handleSearch(s.name);
  };

  return (
    <div className="container">
      <h1>🌤️ Buscador de Clima</h1>

      <form onSubmit={handleSubmit} className="search-form">
        <div className="input-wrapper">
          <input
            type="text"
            placeholder="Ej: Bogota"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            autoComplete="off"
          />

          {/* ✅ Dropdown de sugerencias */}
          {suggestions.length > 0 && (
            <ul className="dropdown">
              {suggestions.map((s, i) => (
                <li
                  key={`${s.name}-${s.lat}-${s.lon}-${i}`}
                  onClick={() => handleSelectSuggestion(s)}
                >
                  {s.name}
                  {s.state ? `, ${s.state}` : ""} - {s.country}
                </li>
              ))}
            </ul>
          )}

          {/* opcional: texto de cargando */}
          {loadingSug && (
            <div className="dropdown-loading">Buscando...</div>
          )}
        </div>

        <button type="submit">Buscar</button>
      </form>

      {loading && <p>Cargando...</p>}
      {error && <p className="error">{error}</p>}

      {weather && (
        <div className="card">
          <h2>
            {weather.city} - {weather.country}
          </h2>

          <div className="row">
            <img
              alt="icono clima"
              src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
            />
            <div>
              <p className="temp">{weather.temp}°C</p>
              <p>{weather.description}</p>
            </div>
          </div>

          <p>Sensación térmica: {weather.feels_like}°C</p>
          <p>Humedad: {weather.humidity}%</p>
          <p>Viento: {weather.wind_speed} m/s</p>
        </div>
      )}
    </div>
  );
}
