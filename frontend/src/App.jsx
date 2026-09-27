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
  fetchEarthquakes,
  checkBackendHealth
} from "./utils/api";
import { ServerCrash, Shield, RefreshCw, Activity, CheckCircle, Zap } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState("map");
  const [habitations, setHabitations] = useState([]);
  const [hazardZones, setHazardZones] = useState(null);
  const [safeSites, setSafeSites] = useState([]);
  const [alertLogs, setAlertLogs] = useState([]);
  const [earthquakes, setEarthquakes] = useState(null);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isBackendOnline, setIsBackendOnline] = useState(true);
  const [isLive, setIsLive] = useState(false);

  const loadData = async (useLive = false) => {
    setIsLoading(true);
    try {
      // Check backend health concurrently
      checkBackendHealth().then((online) => setIsBackendOnline(online));

      // Parallel loading of backend endpoints (with automatic fail-safe fallback)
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
      console.warn("GeoShield using fail-safe offline datasets:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData(isLive);
    // Periodically check backend health every 30s
    const timer = setInterval(() => {
      checkBackendHealth().then((online) => setIsBackendOnline(online));
    }, 30000);
    return () => clearInterval(timer);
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
  };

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

            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span style={{ 
                width: "8px", 
                height: "8px", 
                borderRadius: "50%", 
                backgroundColor: isBackendOnline ? "#10b981" : "#f59e0b", 
                display: "inline-block",
                boxShadow: isBackendOnline ? "0 0 8px #10b981" : "0 0 8px #f59e0b"
              }}></span>
              <span style={{ color: isBackendOnline ? "#10b981" : "#f59e0b", fontWeight: "600", fontSize: "0.8rem" }}>
                {isBackendOnline ? "Live Cloud API" : "Fail-Safe Engine Active"}
              </span>
              {!isBackendOnline && (
                <button
                  onClick={() => loadData(isLive)}
                  title="Retry connecting to live Flask backend"
                  style={{
                    padding: "0.2rem 0.5rem",
                    fontSize: "0.75rem",
                    backgroundColor: "rgba(59, 130, 246, 0.15)",
                    border: "1px solid rgba(59, 130, 246, 0.4)",
                    color: "#60a5fa",
                    borderRadius: "4px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.25rem"
                  }}
                >
                  <RefreshCw size={11} /> Re-sync
                </button>
              )}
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
