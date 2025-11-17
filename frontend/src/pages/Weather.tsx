import type { Location, WeatherData } from "@weather-alert/shared";
import { useEffect, useRef, useState } from "react";
import { weatherApi } from "../api";
import { WEATHER_PARAMS } from "../constants/weatherParams";

// Popular cities with coordinates
const POPULAR_CITIES = [
  { name: "New York", latitude: 40.7128, longitude: -74.006 },
  { name: "London", latitude: 51.5074, longitude: -0.1278 },
  { name: "Tokyo", latitude: 35.6762, longitude: 139.6503 },
  { name: "Paris", latitude: 48.8566, longitude: 2.3522 },
  { name: "Sydney", latitude: -33.8688, longitude: 151.2093 },
  { name: "Dubai", latitude: 25.2048, longitude: 55.2708 },
];

function Weather() {
  const [location, setLocation] = useState<Location | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [customLat, setCustomLat] = useState("");
  const [customLon, setCustomLon] = useState("");
  const [geolocating, setGeolocating] = useState(false);
  const [selectedCity, setSelectedCity] = useState<string | null>(null); // Track selected city
  // Selected weather parameters to display (default: all)
  const [selectedParams, setSelectedParams] = useState<string[]>([
    "temperature",
    "temperatureApparent",
    "precipitation",
    "humidity",
    "windSpeed",
  ]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    if (dropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownOpen]);

  // Automatically detect user's location on component mount
  useEffect(() => {
    if (navigator.geolocation) {
      setGeolocating(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const myLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            name: "My Location",
          };
          setLocation(myLocation);
          fetchWeather(myLocation);
          setGeolocating(false);
        },
        (error) => {
          console.warn("Geolocation failed:", error.message);

          let errorMessage = "Unable to detect your location. ";
          if (error.code === error.PERMISSION_DENIED) {
            errorMessage +=
              "Please allow location access in your browser settings, or select a city manually.";
          } else {
            errorMessage += "Please select a city or enter coordinates.";
          }

          setError(errorMessage);
          setGeolocating(false);
        }
      );
    } else {
      setError(
        "Geolocation is not supported by your browser. Please select a city or enter coordinates."
      );
    }
  }, []);

  const fetchWeather = async (loc: Location) => {
    setLoading(true);
    setError(null);
    try {
      const data = await weatherApi.getCurrentWeather(
        loc.latitude,
        loc.longitude,
        loc.name
      );
      setWeather(data.weather);
      setLocation(data.location);
    } catch (err: any) {
      setError(err.message || "Failed to fetch weather data");
    } finally {
      setLoading(false);
    }
  };

  const handleCitySelect = (city: (typeof POPULAR_CITIES)[0]) => {
    // Only set coordinates and selected city, don't fetch weather yet
    setCustomLat(city.latitude.toString());
    setCustomLon(city.longitude.toString());
    setSelectedCity(city.name);
  };

  const handleCustomLocation = () => {
    const lat = parseFloat(customLat);
    const lon = parseFloat(customLon);
    if (isNaN(lat) || isNaN(lon)) {
      setError("Please enter valid coordinates");
      return;
    }

    // Use selected city name if available, otherwise 'Custom Location'
    const locationName = selectedCity || "Custom Location";
    const customLocation = {
      latitude: lat,
      longitude: lon,
      name: locationName,
    };
    setLocation(customLocation);
    fetchWeather(customLocation);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      return;
    }

    setGeolocating(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const myLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          name: "My Location",
        };
        setLocation(myLocation);
        fetchWeather(myLocation);
        setGeolocating(false);
      },
      (error) => {
        let errorMessage = "Unable to get your location. ";

        if (error.code === error.PERMISSION_DENIED) {
          errorMessage +=
            "Please allow location access in your browser settings and try again.";
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          errorMessage += "Location information is unavailable.";
        } else if (error.code === error.TIMEOUT) {
          errorMessage += "Location request timed out. Please try again.";
        } else {
          errorMessage += error.message;
        }

        setError(errorMessage);
        setGeolocating(false);
      }
    );
  };

  const toggleParam = (paramId: string) => {
    setSelectedParams((prev) =>
      prev.includes(paramId)
        ? prev.filter((id) => id !== paramId)
        : [...prev, paramId]
    );
  };

  const getWeatherEmoji = (code: number) => {
    if (code >= 1000 && code <= 1100) return "☀️";
    if (code >= 1101 && code <= 1102) return "⛅";
    if (code >= 2000 && code <= 2100) return "🌫️";
    if (code >= 4000 && code <= 4200) return "🌧️";
    if (code >= 5000 && code <= 5100) return "❄️";
    if (code >= 6000 && code <= 6200) return "🌧️";
    if (code >= 7000 && code <= 7102) return "🧊";
    if (code >= 8000) return "⛈️";
    return "🌤️";
  };

  return (
    <div>
      <h1 className="page-title">Current Weather</h1>

      <div className="card">
        <h2 className="card-title">Select Location</h2>

        <div className="form-group">
          <button
            className="btn btn-primary"
            onClick={handleUseMyLocation}
            disabled={geolocating}
          >
            {geolocating ? "📍 Getting your location..." : "📍 My location"}
          </button>
        </div>

        <div className="form-group">
          <label className="form-label">Popular cities</label>
          <div className="grid grid-3">
            {POPULAR_CITIES.map((city) => (
              <button
                key={city.name}
                className={`btn ${
                  selectedCity === city.name ? "btn-primary" : "btn-secondary"
                }`}
                onClick={() => handleCitySelect(city)}
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                {city.name}
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "1rem",
          }}
        >
          <div className="form-group">
            <label className="form-label">Custom Coordinates</label>
            <div className="grid grid-2">
              <input
                type="number"
                className="form-input"
                placeholder="Latitude"
                value={customLat}
                onChange={(e) => {
                  setCustomLat(e.target.value);
                  setSelectedCity(null); // Clear selected city when coordinates change
                }}
                step="0.0001"
              />
              <input
                type="number"
                className="form-input"
                placeholder="Longitude"
                value={customLon}
                onChange={(e) => {
                  setCustomLon(e.target.value);
                  setSelectedCity(null); // Clear selected city when coordinates change
                }}
                step="0.0001"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Display Weather Info</label>
            <div style={{ position: "relative" }} ref={dropdownRef}>
              <button
                type="button"
                className="form-input"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  cursor: "pointer",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  backgroundColor: "white",
                }}
              >
                <span
                  style={{
                    color:
                      selectedParams.length === 0
                        ? "var(--gray-400)"
                        : "inherit",
                  }}
                >
                  Select which weather data to display...
                </span>
                <span>{dropdownOpen ? "▲" : "▼"}</span>
              </button>

              {dropdownOpen && (
                <div
                  style={{
                    position: "absolute",
                    top: "100%",
                    left: 0,
                    right: 0,
                    backgroundColor: "white",
                    border: "1px solid var(--gray-300)",
                    borderRadius: "0.5rem",
                    marginTop: "0.25rem",
                    boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                    zIndex: 1000,
                  }}
                >
                  {WEATHER_PARAMS.map((param) => (
                    <label
                      key={param.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        padding: "0.75rem 1rem",
                        cursor: "pointer",
                        transition: "background-color 0.2s",
                        borderBottom: "1px solid var(--gray-200)",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.backgroundColor =
                          "var(--gray-100)")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.backgroundColor = "white")
                      }
                    >
                      <input
                        type="checkbox"
                        checked={selectedParams.includes(param.id)}
                        onChange={() => toggleParam(param.id)}
                        style={{
                          marginRight: "0.75rem",
                          cursor: "pointer",
                          width: "16px",
                          height: "16px",
                        }}
                      />
                      <span style={{ flex: 1 }}>{param.label}</span>
                      <span
                        style={{
                          color: "var(--gray-500)",
                          fontSize: "0.875rem",
                        }}
                      >
                        {param.unit}
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>
            <p
              style={{
                fontSize: "0.75rem",
                color: "var(--gray-500)",
                marginTop: "0.5rem",
              }}
            >
              {selectedParams.length} parameter
              {selectedParams.length !== 1 ? "s" : ""} selected
            </p>
          </div>
        </div>

        <div style={{ marginTop: "1.5rem" }}>
          <button
            className="btn btn-primary"
            onClick={handleCustomLocation}
            style={{
              width: "100%",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            Get weather info
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {loading && <div className="loading">Loading weather data...</div>}

      {weather && !loading && (
        <div className="card">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              marginBottom: "1rem",
            }}
          >
            <span style={{ fontSize: "3rem" }}>
              {getWeatherEmoji(weather.weatherCode)}
            </span>
            <div>
              <h2 className="card-title" style={{ marginBottom: "0.25rem" }}>
                {location?.name || "Unknown"}
              </h2>
              <p style={{ color: "var(--gray-500)" }}>
                {location?.latitude.toFixed(4)},{" "}
                {location?.longitude.toFixed(4)}
              </p>
            </div>
          </div>

          <div className="weather-params">
            {selectedParams.includes("temperature") && (
              <div className="weather-param">
                <div className="weather-param-label">Temperature</div>
                <div className="weather-param-value">
                  {weather.temperature.toFixed(1)}°C
                </div>
              </div>
            )}
            {selectedParams.includes("temperatureApparent") && (
              <div className="weather-param">
                <div className="weather-param-label">Feels Like</div>
                <div className="weather-param-value">
                  {weather.temperatureApparent.toFixed(1)}°C
                </div>
              </div>
            )}
            {selectedParams.includes("precipitation") && (
              <div className="weather-param">
                <div className="weather-param-label">Precipitation</div>
                <div className="weather-param-value">
                  {weather.precipitation.toFixed(2)} mm/h
                </div>
              </div>
            )}
            {selectedParams.includes("humidity") && (
              <div className="weather-param">
                <div className="weather-param-label">Humidity</div>
                <div className="weather-param-value">
                  {weather.humidity.toFixed(0)}%
                </div>
              </div>
            )}
            {selectedParams.includes("windSpeed") && (
              <div className="weather-param">
                <div className="weather-param-label">Wind Speed</div>
                <div className="weather-param-value">
                  {weather.windSpeed.toFixed(1)} m/s
                </div>
              </div>
            )}
          </div>

          <p
            style={{
              marginTop: "1rem",
              color: "var(--gray-500)",
              fontSize: "0.875rem",
            }}
          >
            Last updated: {new Date(weather.time).toLocaleString()}
          </p>
        </div>
      )}
    </div>
  );
}

export default Weather;
