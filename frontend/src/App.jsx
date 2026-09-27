import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import MapView from "./components/MapView";
import Analytics from "./components/Analytics";
import Capacity from "./components/Capacity";
import Alerts from "./components/Alerts";

import { 
  fetchHabitations, 
  fetchHazardZones, 
  fetchCarryingCapacity, 
  fetchAlertLogs,
  fetchEarthquakes
} from "./utils/api";
import { ServerCrash, Shield, RefreshCw, Activity } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState("map");
  const [habitations, setHabitations] = useState([]);
  const [hazardZones, setHazardZones] = useState(null);
  const [safeSites, setSafeSites] = useState([]);
  const [alertLogs, setAlertLogs] = useState([]);
  const [earthquakes, setEarthquakes] = useState(null);
  
  const [isLoading, setIsLoading] = useState(true);
  const [backendError, setBackendError] = useState(false);
  const [isLive, setIsLive] = useState(false);

  const loadData = async (useLive = false) => {
    setIsLoading(true);
    setBackendError(false);
    try {
      // Parallel loading of backend endpoints
      const [habsData, zonesData, alertsData, eqData] = await Promise.all([
        fetchHabitations(useLive),
        fetchHazardZones(),
        fetchAlertLogs(),
        fetchEarthquakes()
      ]);

      setHabitations(habsData);
      setHazardZones(zonesData);
      setAlertLogs(alertsData);
      setEarthquakes(eqData);

      // Load initial carrying capacity sites (using uniform weights)
      const sitesData = await fetchCarryingCapacity({
        slope: 0.20,
        distance_road: 0.20,
        distance_water: 0.20,
        distance_hospital: 0.20,
        infrastructure: 0.20
      });
      setSafeSites(sitesData);
    } catch (err) {
      console.error("Failed to connect to Flask API server:", err);
      setBackendError(true);
    } finally {
      setIsLoading(false);
    }
  };


  useEffect(() => {
    loadData(isLive);
  }, []);

  const handleLiveToggle = (checked) => {
    setIsLive(checked);
    loadData(checked);
  };

  const handleWeightsChange = (newScoredSites) => {
    setSafeSites(newScoredSites);
  };

  const handleNewAlert = (newAlert) => {
    setAlertLogs((prev) => [newAlert, ...prev]);
  };

  const handleDispatchDirect = (hab) => {
    setActiveTab("alerts");
    // We can auto-set the templates or just jump over.
  };

  // If backend error, show a beautiful user friendly setup guide
  if (backendError) {
    return (
      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        backgroundColor: "#070a13",
        color: "white",
        padding: "2rem",
        textAlign: "center",
        fontFamily: "'Inter', sans-serif"
      }}>
        <div style={{
          backgroundColor: "#131a2b",
          border: "1px solid #1e293b",
          borderRadius: "16px",
          padding: "3rem 2rem",
          maxWidth: "500px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1.5rem",
          boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.5)"
        }}>
          <ServerCrash size={64} color="#ef4444" style={{ filter: "drop-shadow(0 0 12px rgba(239, 68, 68, 0.4))" }} />
          <div>
            <h2 style={{ margin: "0 0 0.5rem 0", fontSize: "1.5rem", fontWeight: "700" }}>Backend Server Offline</h2>
            <p style={{ color: "#94a3b8", fontSize: "0.9rem", margin: 0, lineHeight: 1.5 }}>
              The GeoShield frontend could not establish a connection to the Python Flask API server running at <code>http://localhost:5000</code>.
            </p>
          </div>

          <div style={{
            width: "100%",
            textAlign: "left",
            backgroundColor: "#070a13",
            border: "1px solid #1e293b",
            borderRadius: "8px",
            padding: "1rem",
            fontSize: "0.85rem",
            color: "#e2e8f0"
          }}>
            <strong style={{ display: "block", marginBottom: "0.5rem", color: "#3b82f6" }}>To resolve this:</strong>
            <ol style={{ margin: 0, paddingLeft: "1.2rem", lineHeight: 1.6 }}>
              <li>Ensure the Flask backend is started.</li>
              <li>You can launch both frontend and backend using the <code>start.bat</code> helper script in the workspace root.</li>
              <li>Or run <code>python -m backend.app</code> from the project root.</li>
            </ol>
          </div>

          <button 
            onClick={loadData}
            style={{ 
              display: "flex", 
              alignItems: "center", 
              gap: "0.5rem",
              padding: "0.6rem 1.5rem"
            }}
          >
            <RefreshCw size={16} /> Reconnect to Server
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar Navigation */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <main style={{
        marginLeft: "var(--sidebar-width)",
        flexGrow: 1,
        backgroundColor: "var(--bg-dark)",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column"
      }}>
        {/* Top Header Panel */}
        <header style={{
          height: "4rem",
          borderBottom: "1px solid var(--border-color)",
          backgroundColor: "var(--bg-darker)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 2rem",
          position: "sticky",
          top: 0,
          zIndex: 99
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ fontSize: "1.05rem", fontWeight: "700", color: "white" }}>
              {activeTab === "map" && "Geospatial Hazard Red Zones Map"}
              {activeTab === "analytics" && "Vulnerability Index Analytics Panel"}
              {activeTab === "capacity" && "Resettlement Carrying Capacity Evaluator"}
              {activeTab === "alerts" && "Crisis Evacuation & Notifications Hub"}
            </span>
          </div>

          {/* Quick status checks */}
          <div style={{ display: "flex", alignItems: "center", gap: "1.5rem", fontSize: "0.85rem" }}>
            {/* Live Weather EWS Toggle */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <input 
                type="checkbox" 
                id="live-weather-toggle" 
                checked={isLive}
                onChange={(e) => handleLiveToggle(e.target.checked)}
                style={{ cursor: "pointer", width: "1rem", height: "1rem" }}
              />
              <label 
                htmlFor="live-weather-toggle" 
                style={{ 
                  color: isLive ? "#3b82f6" : "var(--text-muted)", 
                  fontWeight: "600", 
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.25rem"
                }}
              >
                {isLive && <RefreshCw size={12} className="spin" style={{ animation: "spin 2s linear infinite" }} />}
                Live Weather Feed (EWS)
              </label>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
              <span style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#10b981", display: "inline-block" }}></span>
              <span style={{ color: "var(--text-muted)" }}>GIS Backend Online</span>
            </div>
            
            {earthquakes?.features?.length > 0 && (
              <div style={{
                padding: "0.25rem 0.55rem",
                borderRadius: "4px",
                backgroundColor: "rgba(245, 158, 11, 0.12)",
                border: "1px solid rgba(245, 158, 11, 0.3)",
                color: "#f59e0b",
                fontWeight: "600",
                fontSize: "0.75rem",
                display: "flex",
                alignItems: "center",
                gap: "0.35rem"
              }}>
                <Activity size={12} />
                <span>{earthquakes.features.length} USGS Quakes Tracked</span>
              </div>
            )}

            {habitations.length > 0 && (
              <div style={{
                padding: "0.25rem 0.5rem",
                borderRadius: "4px",
                backgroundColor: "rgba(239, 68, 68, 0.1)",
                border: "1px solid rgba(239, 68, 68, 0.2)",
                color: "#ef4444",
                fontWeight: "600",
                fontSize: "0.75rem"
              }}>
                {habitations.filter(h => h.relocation_priority === "Immediate").length} Active Evacuation Needs
              </div>
            )}
          </div>
        </header>

        {/* Content Tabs */}
        <div style={{ flexGrow: 1, position: "relative" }}>
          {isLoading ? (
            <div style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              height: "calc(100vh - 4rem)"
            }}>
              <RefreshCw size={36} color="#3b82f6" className="spin" style={{ animation: "spin 1.5s linear infinite" }} />
              <style>{`
                @keyframes spin {
                  0% { transform: rotate(0deg); }
                  100% { transform: rotate(360deg); }
                }
              `}</style>
              <span style={{ marginTop: "1rem", color: "var(--text-muted)", fontSize: "0.9rem" }}>
                Initializing GIS Maps and Model Datasets...
              </span>
            </div>
          ) : (
            <>
              {activeTab === "map" && (
                <MapView 
                  habitations={habitations} 
                  hazardZones={hazardZones} 
                  safeSites={safeSites}
                  earthquakes={earthquakes} 
                />
              )}
              {activeTab === "analytics" && (
                <Analytics 
                  habitations={habitations} 
                  earthquakes={earthquakes}
                  onDispatchAlert={handleDispatchDirect} 
                />
              )}
              {activeTab === "capacity" && (
                <Capacity 
                  safeSites={safeSites} 
                  onWeightsChange={handleWeightsChange} 
                />
              )}
              {activeTab === "alerts" && (
                <Alerts 
                  alertLogs={alertLogs} 
                  onNewAlertDispatched={handleNewAlert} 
                />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
