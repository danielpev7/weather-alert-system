import type { AlertWithForecast } from "@weather-alert/shared";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { alertsApi } from "../api";
import DeleteAlertModal from "../components/DeleteAlertModal";
import EditAlertModal from "../components/EditAlertModal";

function AlertDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [alert, setAlert] = useState<AlertWithForecast | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    if (id) {
      loadAlert();
    }
  }, [id]);

  const loadAlert = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await alertsApi.getAlertForecast(id);
      setAlert(data);
    } catch (err: any) {
      if (err.message?.includes("429") || err.response?.status === 429) {
        setError(
          "⚠️ Tomorrow.io API rate limit reached. Please wait a few minutes and try again."
        );
      } else if (err.message?.includes("500")) {
        setError(
          "Server error occurred. This might be due to API rate limits or connectivity issues."
        );
      } else {
        setError(err.message || "Failed to load alert");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluate = async () => {
    if (!id) return;
    setEvaluating(true);
    try {
      await alertsApi.evaluateAlert(id);
      await loadAlert();
    } catch (err: any) {
      window.alert("Failed to evaluate alert: " + err.message);
    } finally {
      setEvaluating(false);
    }
  };

  const handleDeleteSuccess = () => {
    setShowDeleteModal(false);
    navigate("/alerts");
  };

  const handleUpdateAlert = () => {
    setShowEditModal(false);
    loadAlert();
  };

  const getOperatorSymbol = (operator: string) => {
    switch (operator) {
      case "greater_than":
        return ">";
      case "less_than":
        return "<";
      case "equals":
        return "=";
      default:
        return operator;
    }
  };

  const getConditionLabel = (condition: string) => {
    switch (condition) {
      case "temperature":
        return "Temperature";
      case "windSpeed":
        return "Wind Speed";
      case "humidity":
        return "Humidity";
      case "precipitation":
        return "Precipitation";
      default:
        return condition;
    }
  };

  const getConditionUnit = (condition: string) => {
    switch (condition) {
      case "temperature":
        return "°C";
      case "windSpeed":
        return "m/s";
      case "humidity":
        return "%";
      case "precipitation":
        return "mm";
      default:
        return "";
    }
  };

  if (loading) {
    return <div className="loading">Loading alert details...</div>;
  }

  if (error || !alert) {
    return (
      <div>
        <div className="error-message">{error || "Alert not found"}</div>
        <button
          className="btn btn-secondary"
          onClick={() => navigate("/alerts")}
        >
          Back to Alerts
        </button>
      </div>
    );
  }

  return (
    <div>
      <button
        className="btn btn-secondary btn-small"
        onClick={() => navigate("/alerts")}
        style={{ marginBottom: "1rem" }}
      >
        ← Back to Alerts
      </button>

      <div className="card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: "1.5rem",
          }}
        >
          <div>
            <h1
              className="card-title"
              style={{ marginBottom: "0.5rem", fontSize: "2rem" }}
            >
              {alert.name}
            </h1>
            <span
              className={`alert-status ${
                alert.currentStatus === "triggered"
                  ? "triggered"
                  : "not-triggered"
              }`}
            >
              <span>{alert.currentStatus === "triggered" ? "🔴" : "🟢"}</span>
              {alert.currentStatus === "triggered" ? "Triggered" : "Normal"}
            </span>
          </div>
          <div className="action-buttons" style={{ marginTop: "0" }}>
            <button
              className="btn btn-primary btn-small"
              onClick={handleEvaluate}
              disabled={evaluating}
            >
              {evaluating ? "Refreshing..." : "Refresh Status"}
            </button>
            <button
              className="btn btn-primary btn-small"
              onClick={() => setShowEditModal(true)}
            >
              Update
            </button>
            <button
              className="btn btn-danger btn-small"
              onClick={() => setShowDeleteModal(true)}
            >
              Delete
            </button>
          </div>
        </div>

        <div className="grid grid-2">
          <div>
            <h3
              style={{
                fontSize: "0.95rem",
                fontWeight: 700,
                color: "var(--gray-900)",
                marginBottom: "0.25rem",
              }}
            >
              Location
            </h3>
            <p
              style={{
                fontWeight: 500,
                fontSize: "0.9rem",
                color: "var(--gray-500)",
              }}
            >
              {alert.location.name ||
                `${alert.location.latitude}, ${alert.location.longitude}`}
            </p>
          </div>
          <div>
            <h3
              style={{
                fontSize: "0.95rem",
                fontWeight: 700,
                color: "var(--gray-900)",
                marginBottom: "0.25rem",
              }}
            >
              Condition
            </h3>
            <p
              style={{
                fontWeight: 500,
                fontSize: "0.9rem",
                color: "var(--gray-500)",
              }}
            >
              {getConditionLabel(alert.condition)}{" "}
              {getOperatorSymbol(alert.operator)} {alert.threshold}
              {getConditionUnit(alert.condition)}
            </p>
          </div>
          {alert.currentValue !== null && alert.currentValue !== undefined && (
            <div>
              <h3
                style={{
                  fontSize: "0.95rem",
                  fontWeight: 700,
                  color: "var(--gray-900)",
                  marginBottom: "0.25rem",
                }}
              >
                Current Value
              </h3>
              <p
                style={{
                  fontWeight: 500,
                  fontSize: "0.9rem",
                  color: "var(--gray-500)",
                }}
              >
                {alert.currentValue.toFixed(2)}
                {getConditionUnit(alert.condition)}
              </p>
            </div>
          )}
          {alert.lastChecked && (
            <div>
              <h3
                style={{
                  fontSize: "0.95rem",
                  fontWeight: 700,
                  color: "var(--gray-900)",
                  marginBottom: "0.25rem",
                }}
              >
                Last Checked
              </h3>
              <p
                style={{
                  fontWeight: 500,
                  fontSize: "0.9rem",
                  color: "var(--gray-500)",
                }}
              >
                {new Date(alert.lastChecked).toLocaleString()}
              </p>
            </div>
          )}
          {alert.lastTriggeredAt && (
            <div>
              <h3
                style={{
                  fontSize: "0.95rem",
                  fontWeight: 700,
                  color: "var(--gray-900)",
                  marginBottom: "0.25rem",
                }}
              >
                Last Triggered At
              </h3>
              <p
                style={{
                  fontWeight: 500,
                  fontSize: "0.9rem",
                  color: "var(--gray-500)",
                }}
              >
                {new Date(alert.lastTriggeredAt).toLocaleString()}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <h2 className="card-title">3-Day Forecast Analysis</h2>
        <p style={{ color: "var(--gray-600)", marginBottom: "0.5rem" }}>
          Shows when this alert condition is expected to be triggered in the
          next 3 days.
        </p>
        <p style={{ fontSize: "0.875rem", marginBottom: "1rem" }}>
          <span style={{ color: "var(--success)", fontWeight: 600 }}>
            ● Green
          </span>{" "}
          = Normal{" "}
          <span style={{ marginLeft: "1rem" }}>
            <span style={{ color: "var(--danger)", fontWeight: 600 }}>
              ● Red
            </span>{" "}
            = Triggered
          </span>
        </p>

        {alert.forecast && alert.forecast.length > 0 ? (
          <div className="forecast-chart">
            {alert.forecast.slice(0, 72).map((item, index) => (
              <div key={index} className="forecast-item">
                <div className="forecast-time">
                  {new Date(item.time).toLocaleString(undefined, {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
                <div className="forecast-value">
                  {item.value.toFixed(1)}
                  {getConditionUnit(alert.condition)}
                </div>
                <div
                  className={`forecast-indicator ${
                    item.willTrigger ? "will-trigger" : "no-trigger"
                  }`}
                  title={item.willTrigger ? "Will trigger" : "Normal"}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No forecast data available</p>
          </div>
        )}
      </div>

      {showEditModal && alert && (
        <EditAlertModal
          alert={alert}
          onClose={() => setShowEditModal(false)}
          onSuccess={handleUpdateAlert}
        />
      )}

      {showDeleteModal && alert && (
        <DeleteAlertModal
          alert={alert}
          onClose={() => setShowDeleteModal(false)}
          onSuccess={handleDeleteSuccess}
        />
      )}
    </div>
  );
}

export default AlertDetail;
