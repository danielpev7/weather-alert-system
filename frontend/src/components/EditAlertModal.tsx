import type {
  AlertOperator,
  AlertWithStatus,
  UpdateAlertRequest,
  WeatherCondition,
} from "@weather-alert/shared";
import { useEffect, useState } from "react";
import { alertsApi } from "../api";
import { POPULAR_CITIES } from "../constants/cities";

interface EditAlertModalProps {
  alert: AlertWithStatus;
  onClose: () => void;
  onSuccess: () => void;
}

function EditAlertModal({ alert, onClose, onSuccess }: EditAlertModalProps) {
  const [formData, setFormData] = useState({
    name: alert.name,
    latitude: alert.location.latitude.toString(),
    longitude: alert.location.longitude.toString(),
    locationName: alert.location.name || "",
    condition: alert.condition as WeatherCondition,
    operator: alert.operator as AlertOperator,
    threshold: alert.threshold.toString(),
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string>("");

  // Initialize selectedCity based on alert's location
  useEffect(() => {
    if (alert.location.name) {
      const matchingCity = POPULAR_CITIES.find(
        (city) => city.name === alert.location.name
      );
      if (matchingCity) {
        setSelectedCity(matchingCity.name);
      } else {
        setSelectedCity("Other");
      }
    } else {
      setSelectedCity("Other");
    }
  }, [alert]);

  const handleCitySelect = (cityName: string) => {
    setSelectedCity(cityName);

    if (cityName === "" || cityName === "Other") {
      // Clear coordinates for Other or empty selection
      return;
    }

    const city = POPULAR_CITIES.find((c) => c.name === cityName);
    if (city) {
      setFormData({
        ...formData,
        latitude: city.latitude.toString(),
        longitude: city.longitude.toString(),
        locationName: city.name,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const lat = parseFloat(formData.latitude);
    const lon = parseFloat(formData.longitude);
    const threshold = parseFloat(formData.threshold);

    if (isNaN(lat) || isNaN(lon) || isNaN(threshold)) {
      setError("Please enter valid numbers for coordinates and threshold");
      return;
    }

    // Validate latitude range (-90 to 90)
    if (lat < -90 || lat > 90) {
      setError(
        `Invalid latitude: ${lat}. Please enter a value between -90 and 90.`
      );
      return;
    }

    // Validate longitude range (-180 to 180)
    if (lon < -180 || lon > 180) {
      setError(
        `Invalid longitude: ${lon}. Please enter a value between -180 and 180.`
      );
      return;
    }

    setLoading(true);
    try {
      const updateData: UpdateAlertRequest = {
        name: formData.name,
        location: {
          latitude: lat,
          longitude: lon,
          name: formData.locationName || undefined,
        },
        condition: formData.condition,
        operator: formData.operator,
        threshold,
      };

      await alertsApi.updateAlert(alert.id, updateData);
      onSuccess();
    } catch (err: any) {
      // Better error messages
      if (err.response?.status === 400) {
        setError(
          "Invalid input. Please check your coordinates and threshold values."
        );
      } else {
        setError(err.message || "Failed to update alert");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Update an alert</h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="error-message">{error}</div>}

            <div className="form-group">
              <label className="form-label">Alert name</label>
              <input
                type="text"
                className="form-input"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="e.g., NYC High Temperature"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Select a popular city</label>
              <select
                className="form-select"
                value={selectedCity}
                onChange={(e) => handleCitySelect(e.target.value)}
              >
                <option value="">-- Select a city --</option>
                {POPULAR_CITIES.map((city) => (
                  <option key={city.name} value={city.name}>
                    {city.name}
                  </option>
                ))}
                <option value="Other">Other (enter coordinates below)</option>
              </select>
            </div>

            {selectedCity === "Other" && (
              <div className="form-group">
                <label className="form-label">Location name</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.locationName}
                  onChange={(e) => {
                    setFormData({ ...formData, locationName: e.target.value });
                  }}
                  placeholder="e.g., New York City"
                />
              </div>
            )}

            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Latitude</label>
                <input
                  type="number"
                  className="form-input"
                  value={formData.latitude}
                  onChange={(e) => {
                    setFormData({ ...formData, latitude: e.target.value });
                    setSelectedCity(""); // Clear city selection if user manually edits
                    e.target.setCustomValidity("");
                  }}
                  onInvalid={(e) => {
                    const target = e.target as HTMLInputElement;
                    const value = parseFloat(target.value);
                    if (value < -90 || value > 90) {
                      target.setCustomValidity(
                        "Value must be within this range: -90 to 90"
                      );
                    }
                  }}
                  placeholder="40.7128"
                  step="0.0001"
                  min="-90"
                  max="90"
                  required
                />
                <small
                  style={{ color: "var(--gray-500)", fontSize: "0.75rem" }}
                >
                  Valid range: -90 to 90
                </small>
              </div>
              <div className="form-group">
                <label className="form-label">Longitude</label>
                <input
                  type="number"
                  className="form-input"
                  value={formData.longitude}
                  onChange={(e) => {
                    setFormData({ ...formData, longitude: e.target.value });
                    setSelectedCity(""); // Clear city selection if user manually edits
                    e.target.setCustomValidity("");
                  }}
                  onInvalid={(e) => {
                    const target = e.target as HTMLInputElement;
                    const value = parseFloat(target.value);
                    if (value < -180 || value > 180) {
                      target.setCustomValidity(
                        "Value must be within this range: -180 to 180"
                      );
                    }
                  }}
                  placeholder="-74.0060"
                  step="0.0001"
                  min="-180"
                  max="180"
                  required
                />
                <small
                  style={{ color: "var(--gray-500)", fontSize: "0.75rem" }}
                >
                  Valid range: -180 to 180
                </small>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Weather condition</label>
              <select
                className="form-select"
                value={formData.condition}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    condition: e.target.value as WeatherCondition,
                  })
                }
                required
              >
                <option value="temperature">Temperature (°C)</option>
                <option value="windSpeed">Wind Speed (m/s)</option>
                <option value="humidity">Humidity (%)</option>
                <option value="precipitation">Precipitation (mm)</option>
              </select>
            </div>

            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Operator</label>
                <select
                  className="form-select"
                  value={formData.operator}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      operator: e.target.value as AlertOperator,
                    })
                  }
                  required
                >
                  <option value="greater_than">Greater than (&gt;)</option>
                  <option value="less_than">Less than (&lt;)</option>
                  <option value="equals">Equals (=)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Threshold</label>
                <input
                  type="number"
                  className="form-input"
                  value={formData.threshold}
                  onChange={(e) =>
                    setFormData({ ...formData, threshold: e.target.value })
                  }
                  placeholder="30"
                  step="0.1"
                  required
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Updating..." : "Update Alert"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditAlertModal;
