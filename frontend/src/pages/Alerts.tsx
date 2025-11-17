import type { AlertWithStatus } from "@weather-alert/shared";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { alertsApi } from "../api";
import CreateAlertModal from "../components/CreateAlertModal";
import DeleteAlertModal from "../components/DeleteAlertModal";
import EditAlertModal from "../components/EditAlertModal";

type SortOption = "newest" | "oldest" | "name" | "status";
type FilterStatus = "all" | "triggered" | "normal";

function Alerts() {
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState<AlertWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingAlert, setEditingAlert] = useState<AlertWithStatus | null>(
    null
  );
  const [deletingAlert, setDeletingAlert] = useState<AlertWithStatus | null>(
    null
  );
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");

  const loadAlerts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await alertsApi.getAlerts();
      setAlerts(data);
    } catch (err: any) {
      setError(err.message || "Failed to load alerts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const handleCreateAlert = () => {
    setShowCreateModal(false);
    loadAlerts();
  };

  const handleEditAlert = (alert: AlertWithStatus, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingAlert(alert);
  };

  const handleUpdateAlert = () => {
    setEditingAlert(null);
    loadAlerts();
  };

  const handleDeleteClick = (alert: AlertWithStatus, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeletingAlert(alert);
  };

  const handleDeleteAlert = () => {
    setDeletingAlert(null);
    loadAlerts();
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

  const getFilteredAndSortedAlerts = () => {
    let filtered = [...alerts];

    if (filterStatus !== "all") {
      filtered = filtered.filter((alert) =>
        filterStatus === "triggered"
          ? alert.currentStatus === "triggered"
          : alert.currentStatus !== "triggered"
      );
    }

    filtered.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        case "oldest":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        case "name":
          return a.name.localeCompare(b.name);
        case "status":
          // Triggered first
          if (
            a.currentStatus === "triggered" &&
            b.currentStatus !== "triggered"
          )
            return -1;
          if (
            a.currentStatus !== "triggered" &&
            b.currentStatus === "triggered"
          )
            return 1;
          return 0;
        default:
          return 0;
      }
    });

    return filtered;
  };

  const filteredAlerts = getFilteredAndSortedAlerts();

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "2rem",
        }}
      >
        <h1 className="page-title" style={{ marginBottom: 0 }}>
          My Alerts
        </h1>
        <button
          className="btn btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          + Create Alert
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <div className="loading">Loading alerts...</div>
      ) : alerts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔔</div>
          <div className="empty-state-title">No alerts yet</div>
          <p>Create your first weather alert to get started</p>
          <button
            className="btn btn-primary"
            onClick={() => setShowCreateModal(true)}
            style={{ marginTop: "1rem" }}
          >
            Create Alert
          </button>
        </div>
      ) : (
        <>
          {/* Filter and Sort Controls */}
          <div
            style={{
              display: "flex",
              gap: "1rem",
              marginBottom: "1.5rem",
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            <div
              style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
            >
              <label
                style={{
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  color: "var(--gray-600)",
                }}
              >
                Filter:
              </label>
              <select
                className="form-select"
                value={filterStatus}
                onChange={(e) =>
                  setFilterStatus(e.target.value as FilterStatus)
                }
                style={{ width: "auto", padding: "0.5rem 0.75rem" }}
              >
                <option value="all">All alerts</option>
                <option value="triggered">Triggered only</option>
                <option value="normal">Normal only</option>
              </select>
            </div>

            <div
              style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
            >
              <label
                style={{
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  color: "var(--gray-600)",
                }}
              >
                Sort by:
              </label>
              <select
                className="form-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                style={{ width: "auto", padding: "0.5rem 0.75rem" }}
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="name">Name (A-Z)</option>
                <option value="status">Status</option>
              </select>
            </div>

            <div
              style={{
                fontSize: "0.875rem",
                color: "var(--gray-500)",
                marginLeft: "auto",
              }}
            >
              Showing {filteredAlerts.length} of {alerts.length} alerts
            </div>
          </div>

          {filteredAlerts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🔍</div>
              <div className="empty-state-title">
                No alerts match your filters
              </div>
              <p>Try adjusting your filter settings</p>
            </div>
          ) : (
            <div className="alert-list">
              {filteredAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="alert-item"
                  onClick={() => navigate(`/alerts/${alert.id}`)}
                >
                  <div className="alert-item-header">
                    <div className="alert-item-title">{alert.name}</div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.75rem",
                      }}
                    >
                      <span
                        className={`alert-status ${
                          alert.currentStatus === "triggered"
                            ? "triggered"
                            : "not-triggered"
                        }`}
                      >
                        <span>
                          {alert.currentStatus === "triggered" ? "🔴" : "🟢"}
                        </span>
                        {alert.currentStatus === "triggered"
                          ? "Triggered"
                          : "Normal"}
                      </span>
                      <button
                        className="btn btn-primary btn-small"
                        onClick={(e) => handleEditAlert(alert, e)}
                      >
                        Update
                      </button>
                      <button
                        className="btn btn-danger btn-small"
                        onClick={(e) => handleDeleteClick(alert, e)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "2rem",
                    }}
                  >
                    <div className="alert-item-details">
                      <div>
                        📍{" "}
                        {alert.location.name ||
                          `${alert.location.latitude}, ${alert.location.longitude}`}
                      </div>
                      <div>
                        📊 {getConditionLabel(alert.condition)}{" "}
                        {getOperatorSymbol(alert.operator)} {alert.threshold}
                        {getConditionUnit(alert.condition)}
                      </div>
                      {alert.currentValue !== null &&
                        alert.currentValue !== undefined && (
                          <div>
                            🌡️ Current: {alert.currentValue.toFixed(2)}
                            {getConditionUnit(alert.condition)}
                          </div>
                        )}
                      {alert.lastChecked && (
                        <div
                          style={{
                            color: "var(--gray-500)",
                            fontSize: "0.75rem",
                            marginTop: "0.5rem",
                          }}
                        >
                          🔍 Last checked:{" "}
                          {new Date(alert.lastChecked).toLocaleString()}
                        </div>
                      )}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.25rem",
                        fontSize: "0.75rem",
                        color: "var(--gray-500)",
                        textAlign: "right",
                        minWidth: "fit-content",
                        marginTop: "1.5rem",
                      }}
                    >
                      <div>
                        📅 Created at:{" "}
                        {new Date(alert.createdAt).toLocaleDateString()}{" "}
                        {new Date(alert.createdAt).toLocaleTimeString()}
                      </div>
                      {alert.updatedAt &&
                        new Date(alert.updatedAt).getTime() !==
                          new Date(alert.createdAt).getTime() && (
                          <div>
                            ✏️ Updated at:{" "}
                            {new Date(alert.updatedAt).toLocaleDateString()}{" "}
                            {new Date(alert.updatedAt).toLocaleTimeString()}
                          </div>
                        )}
                      {alert.lastTriggeredAt && (
                        <div>
                          🔔 Last triggered at:{" "}
                          {new Date(alert.lastTriggeredAt).toLocaleDateString()}{" "}
                          {new Date(alert.lastTriggeredAt).toLocaleTimeString()}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {showCreateModal && (
        <CreateAlertModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleCreateAlert}
        />
      )}

      {editingAlert && (
        <EditAlertModal
          alert={editingAlert}
          onClose={() => setEditingAlert(null)}
          onSuccess={handleUpdateAlert}
        />
      )}

      {deletingAlert && (
        <DeleteAlertModal
          alert={deletingAlert}
          onClose={() => setDeletingAlert(null)}
          onSuccess={handleDeleteAlert}
        />
      )}
    </div>
  );
}

export default Alerts;
