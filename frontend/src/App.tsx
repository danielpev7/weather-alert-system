import { Link, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";
import AlertDetail from "./pages/AlertDetail";
import Alerts from "./pages/Alerts";
import Login from "./pages/Login";
import Weather from "./pages/Weather";

function App() {
  const location = useLocation();
  const { user, logout, isAuthenticated, login } = useAuth();

  // If not authenticated, show login page
  if (!isAuthenticated) {
    return <Login onLogin={login} />;
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="container">
          <h1 className="logo">🌤️ Weather Alerts</h1>
          <div className="nav-links">
            <Link to="/" className={location.pathname === "/" ? "active" : ""}>
              Weather
            </Link>
            <Link
              to="/alerts"
              className={
                location.pathname.startsWith("/alerts") ? "active" : ""
              }
            >
              My Alerts
            </Link>
            <button
              className="btn btn-secondary btn-small"
              onClick={logout}
              style={{ marginLeft: "1rem" }}
            >
              Logout ({user?.email})
            </button>
          </div>
        </div>
      </nav>

      <main className="main-content">
        <div className="container">
          <Routes>
            <Route path="/" element={<Weather />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/alerts/:id" element={<AlertDetail />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default App;
