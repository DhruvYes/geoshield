import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, GeoJSON, CircleMarker, Popup, Polyline, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Locate, ShieldAlert, CheckCircle, Navigation, Activity } from "lucide-react";

// Helper component to change map focus dynamically
function MapController({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom, { animate: true, duration: 1 });
  }, [center, zoom, map]);
  return null;
}

export default function MapView({ habitations, hazardZones, safeSites, earthquakes }) {
  const [selectedDistrict, setSelectedDistrict] = useState("All");
  const [selectedHazard, setSelectedHazard] = useState("All");
  const [showEarthquakes, setShowEarthquakes] = useState(true);
  const [mapCenter, setMapCenter] = useState([30.33, 78.02]); // Center of Dehradun
  const [mapZoom, setMapZoom] = useState(10);

  // Filter habitations based on selection
  const filteredHabitations = habitations.filter((hab) => {
    const districtMatch = selectedDistrict === "All" || hab.district === selectedDistrict;
    const hazardMatch = selectedHazard === "All" || hab.hazard_type === selectedHazard;
    return districtMatch && hazardMatch;
  });

  // Filter safe sites
  const filteredSafeSites = safeSites.filter((site) => {
    return selectedDistrict === "All" || site.district === selectedDistrict;
  });

  // Jump to specific district locations
  const handleJumpToDistrict = (district) => {
    setSelectedDistrict(district);
    if (district === "Mussoorie") {
      setMapCenter([30.4597, 78.0792]);
      setMapZoom(12);
    } else if (district === "Rishikesh") {
      setMapCenter([30.1050, 78.2980]);
      setMapZoom(12);
    } else if (district === "Dehradun") {
      setMapCenter([30.3820, 78.1310]);
      setMapZoom(12);
    } else {
      setMapCenter([30.33, 78.02]);
      setMapZoom(10);
    }
  };

  // Color functions for habitations based on Priority
  const getHabitationColor = (priority) => {
    switch (priority) {
      case "Immediate": return "#ef4444"; // Red
      case "Short-term": return "#f59e0b"; // Orange
      case "Medium-term": return "#10b981"; // Green
      default: return "#3b82f6";
    }
  };

  // GeoJSON style function for hazard zones
  const getZoneStyle = (feature) => {
    const risk = feature.properties.risk_level;
    return {
      color: risk === "Red" ? "#ef4444" : "#f59e0b",
      weight: 2,
      fillColor: risk === "Red" ? "#ef4444" : "#f59e0b",
      fillOpacity: risk === "Red" ? 0.35 : 0.2,
      dashArray: risk === "Red" ? "4" : "0"
    };
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 4rem)", padding: "1.5rem", gap: "1.5rem" }}>
      {/* Top Filter and Controls Panel */}
      <div className="glass-panel" style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "1rem 1.5rem",
        borderRadius: "12px",
        border: "1px solid var(--border-color)",
        flexWrap: "wrap",
        gap: "1rem"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div>
            <label style={{ fontSize: "0.8rem", color: "var(--text-muted)", display: "block", marginBottom: "0.25rem" }}>
              District Focus
            </label>
            <select
              value={selectedDistrict}
              onChange={(e) => handleJumpToDistrict(e.target.value)}
              style={{ minWidth: "150px" }}
            >
              <option value="All">All Sectors (Dehradun)</option>
              <option value="Mussoorie">Mussoorie (Hills)</option>
              <option value="Dehradun">Dehradun Valley</option>
              <option value="Rishikesh">Rishikesh (Lowlands)</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: "0.8rem", color: "var(--text-muted)", display: "block", marginBottom: "0.25rem" }}>
              Hazard Filter
            </label>
            <select
              value={selectedHazard}
              onChange={(e) => setSelectedHazard(e.target.value)}
              style={{ minWidth: "150px" }}
            >
              <option value="All">All Hazard Types</option>
              <option value="Landslide">Landslide</option>
              <option value="Flood">Flood</option>
              <option value="Coastal Erosion">Coastal Erosion</option>
            </select>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "1rem" }}>
            <input
              type="checkbox"
              id="quake-layer-toggle"
              checked={showEarthquakes}
              onChange={(e) => setShowEarthquakes(e.target.checked)}
              style={{ cursor: "pointer", width: "1rem", height: "1rem" }}
            />
            <label
              htmlFor="quake-layer-toggle"
              style={{
                fontSize: "0.82rem",
                color: showEarthquakes ? "#f59e0b" : "var(--text-muted)",
                fontWeight: "600",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.3rem"
              }}
            >
              <Activity size={14} />
              <span>USGS Live Quakes ({earthquakes?.features?.length || 0})</span>
            </label>
          </div>
        </div>

        {/* Legend */}
        <div style={{ display: "flex", gap: "1rem", fontSize: "0.8rem", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <span style={{ width: "12px", height: "12px", borderRadius: "50%", backgroundColor: "#ef4444", display: "inline-block" }}></span>
            <span>Immediate Relocation</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <span style={{ width: "12px", height: "12px", borderRadius: "50%", backgroundColor: "#f59e0b", display: "inline-block" }}></span>
            <span>Short-term Priority</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <span style={{ width: "12px", height: "12px", borderRadius: "50%", backgroundColor: "#10b981", display: "inline-block" }}></span>
            <span>Medium-term Priority</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <span style={{ width: "14px", height: "14px", border: "2px solid #3b82f6", backgroundColor: "rgba(59, 130, 246, 0.2)", display: "inline-block" }}></span>
            <span>Safe Resettlement Site</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <span style={{ width: "12px", height: "12px", borderRadius: "50%", backgroundColor: "#ea580c", display: "inline-block", boxShadow: "0 0 6px #ea580c" }}></span>
            <span>USGS Epicenter (M ≥ 2.5)</span>
          </div>
        </div>
      </div>

      {/* Main Map Box */}
      <div style={{ flexGrow: 1, position: "relative", minHeight: "450px" }}>
        <MapContainer
          center={mapCenter}
          zoom={mapZoom}
          scrollWheelZoom={true}
          style={{ height: "100%", width: "100%" }}
        >
          {/* controller component to transition coordinates smoothly */}
          <MapController center={mapCenter} zoom={mapZoom} />

          {/* Standard OpenStreetMap tiles (darkened via CSS filter in index.css) */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Render Hazard Contours (GeoJSON polygons) */}
          {hazardZones && (
            <GeoJSON
              key={`${selectedDistrict}-${selectedHazard}`} // Re-render when filters change
              data={hazardZones}
              style={getZoneStyle}
              filter={(feature) => {
                const distMatch = selectedDistrict === "All" || feature.properties.district === selectedDistrict;
                const hazMatch = selectedHazard === "All" || feature.properties.hazard_type === selectedHazard;
                return distMatch && hazMatch;
              }}
            />
          )}

          {/* Render Habitations pins */}
          {filteredHabitations.map((hab) => (
            <CircleMarker
              key={hab.id}
              center={[hab.latitude, hab.longitude]}
              radius={8}
              fillColor={getHabitationColor(hab.relocation_priority)}
              color="#ffffff"
              weight={1.5}
              fillOpacity={0.85}
            >
              <Popup>
                <div style={{ width: "220px", color: "#f8fafc" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", marginBottom: "0.5rem" }}>
                    <ShieldAlert size={16} color={getHabitationColor(hab.relocation_priority)} />
                    <span style={{ fontWeight: "700", fontSize: "1rem" }}>{hab.name}</span>
                  </div>
                  
                  <div style={{ fontSize: "0.85rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.4rem" }}>
                    <span style={{ color: "#94a3b8" }}>District:</span>
                    <span>{hab.district}</span>
                    
                    <span style={{ color: "#94a3b8" }}>Hazard:</span>
                    <span style={{ color: "#f87171" }}>{hab.hazard_type}</span>
                    
                    <span style={{ color: "#94a3b8" }}>Population:</span>
                    <span>{hab.population}</span>
                    
                    <span style={{ color: "#94a3b8" }}>Slope / Elev:</span>
                    <span>{hab.slope_degree}° / {hab.elevation_m}m</span>
                    
                    <span style={{ color: "#94a3b8" }}>Vulnerability:</span>
                    <span style={{ fontWeight: "700" }}>{hab.vulnerability_score}/100</span>
                  </div>

                  {/* Multi-physics live triggers: Soil Moisture & 48h Storm Forecast */}
                  {hab.soil_moisture_top !== undefined && (
                    <div style={{
                      marginTop: "0.6rem",
                      padding: "0.45rem 0.55rem",
                      borderRadius: "6px",
                      backgroundColor: "rgba(15, 23, 42, 0.9)",
                      border: "1px solid rgba(59, 130, 246, 0.25)"
                    }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.74rem", marginBottom: "0.25rem" }}>
                        <span style={{ color: "#94a3b8" }}>Soil Moisture (0-7cm):</span>
                        <span style={{
                          fontWeight: "700",
                          color: hab.soil_moisture_top > 0.38 ? "#ef4444" : hab.soil_moisture_top > 0.32 ? "#f59e0b" : "#10b981"
                        }}>
                          {hab.soil_moisture_top} m³/m³ ({Math.round((hab.soil_moisture_top / 0.50) * 100)}% sat.)
                        </span>
                      </div>
                      <div style={{ width: "100%", height: "4px", backgroundColor: "#334155", borderRadius: "2px", overflow: "hidden" }}>
                        <div style={{
                          width: `${Math.min(100, Math.round((hab.soil_moisture_top / 0.50) * 100))}%`,
                          height: "100%",
                          backgroundColor: hab.soil_moisture_top > 0.38 ? "#ef4444" : hab.soil_moisture_top > 0.32 ? "#f59e0b" : "#10b981"
                        }}></div>
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.74rem", marginTop: "0.4rem" }}>
                        <span style={{ color: "#94a3b8" }}>48h Storm Forecast:</span>
                        <span style={{ fontWeight: "700", color: "#38bdf8" }}>{hab.forecast_rain_48h || 0} mm</span>
                      </div>

                      {hab.nearest_earthquake && (
                        <div style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: "0.72rem",
                          marginTop: "0.3rem",
                          color: hab.nearest_earthquake.distance_km < 100 ? "#f97316" : "#94a3b8"
                        }}>
                          <span>Seismic Proximity:</span>
                          <span style={{ fontWeight: "600" }}>
                            M{hab.nearest_earthquake.magnitude} ({hab.nearest_earthquake.distance_km} km)
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  <div style={{
                    marginTop: "0.75rem",
                    padding: "0.35rem 0.5rem",
                    borderRadius: "4px",
                    textAlign: "center",
                    fontWeight: "600",
                    fontSize: "0.8rem",
                    backgroundColor: hab.relocation_priority === "Immediate" ? "rgba(239, 68, 68, 0.15)" : hab.relocation_priority === "Short-term" ? "rgba(245, 158, 11, 0.15)" : "rgba(16, 185, 129, 0.15)",
                    color: getHabitationColor(hab.relocation_priority),
                    border: `1px solid ${getHabitationColor(hab.relocation_priority)}`
                  }}>
                    Priority: {hab.relocation_priority}
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          ))}

          {/* Render Resettlement Safe Sites */}
          {filteredSafeSites.map((site) => (
            <React.Fragment key={site.id}>
              {/* Buffer circle representing spatial capacity size */}
              <CircleMarker
                center={[site.latitude, site.longitude]}
                radius={24}
                fillColor="#3b82f6"
                color="#3b82f6"
                weight={1}
                fillOpacity={0.12}
                dashArray="5, 5"
              />
              {/* Center point mark */}
              <CircleMarker
                center={[site.latitude, site.longitude]}
                radius={6}
                fillColor="#1e293b"
                color="#3b82f6"
                weight={3}
                fillOpacity={1}
              >
                <Popup>
                  <div style={{ width: "240px", color: "#f8fafc" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", marginBottom: "0.5rem" }}>
                      <CheckCircle size={16} color="#10b981" />
                      <span style={{ fontWeight: "700", fontSize: "0.95rem" }}>{site.name}</span>
                    </div>

                    <div style={{ fontSize: "0.85rem", display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: "0.4rem" }}>
                      <span style={{ color: "#94a3b8" }}>District:</span>
                      <span>{site.district}</span>
                      
                      <span style={{ color: "#94a3b8" }}>Max Capacity:</span>
                      <span style={{ fontWeight: "600" }}>{site.max_capacity_persons}</span>
                      
                      <span style={{ color: "#94a3b8" }}>Land Slope:</span>
                      <span>{site.slope_degree}°</span>
                      
                      <span style={{ color: "#94a3b8" }}>Road Proximity:</span>
                      <span>{site.distance_to_road_km} km</span>

                      <span style={{ color: "#94a3b8" }}>Water Proximity:</span>
                      <span>{site.distance_to_water_km} km</span>

                      <span style={{ color: "#94a3b8" }}>Infra Rating:</span>
                      <span style={{ color: "#10b981", fontWeight: "700" }}>{site.infrastructure_rating}/5</span>
                    </div>

                    {site.carrying_capacity_score && (
                      <div style={{
                        marginTop: "0.75rem",
                        padding: "0.4rem",
                        borderRadius: "4px",
                        textAlign: "center",
                        fontWeight: "700",
                        fontSize: "0.8rem",
                        backgroundColor: "rgba(59, 130, 246, 0.15)",
                        color: "#60a5fa",
                        border: "1px solid rgba(59, 130, 246, 0.3)"
                      }}>
                        Capacity Score: {site.carrying_capacity_score}/100
                      </div>
                    )}
                  </div>
                </Popup>
              </CircleMarker>
            </React.Fragment>
          ))}

          {/* Render USGS Earthquakes Layer */}
          {showEarthquakes && earthquakes?.features?.map((feat, idx) => {
            const coords = feat.geometry?.coordinates || [];
            if (coords.length < 2) return null;
            const [lon, lat, depth] = coords;
            const props = feat.properties || {};
            const mag = props.mag || 3.0;
            const isMajor = mag >= 4.5;
            const pulseRadius = Math.max(9, mag * 4.5);
            const timeStr = props.time ? new Date(props.time).toLocaleDateString() : "Recent";
            
            return (
              <React.Fragment key={feat.id || `eq-${idx}`}>
                {/* Outer shockwave radius */}
                <CircleMarker
                  center={[lat, lon]}
                  radius={pulseRadius * 2.2}
                  fillColor={isMajor ? "#ef4444" : "#f97316"}
                  color={isMajor ? "#ef4444" : "#f97316"}
                  weight={1}
                  fillOpacity={0.10}
                  dashArray="4, 4"
                />
                {/* Center Epicenter Pin */}
                <CircleMarker
                  center={[lat, lon]}
                  radius={pulseRadius}
                  fillColor={isMajor ? "#dc2626" : "#ea580c"}
                  color="#ffffff"
                  weight={2}
                  fillOpacity={0.9}
                >
                  <Popup>
                    <div style={{ width: "230px", color: "#f8fafc" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", marginBottom: "0.4rem" }}>
                        <Activity size={16} color={isMajor ? "#ef4444" : "#f97316"} />
                        <span style={{ fontWeight: "700", fontSize: "0.95rem" }}>
                          M {mag} Earthquake
                        </span>
                      </div>
                      <div style={{ fontSize: "0.82rem", display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                        <div style={{ color: "#e2e8f0", fontWeight: "600" }}>{props.place || "Regional Epicenter"}</div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.25rem", marginTop: "0.25rem", color: "#94a3b8" }}>
                          <span>Focal Depth:</span>
                          <span style={{ color: "#f1f5f9" }}>{depth || 10} km</span>
                          <span>Recorded:</span>
                          <span style={{ color: "#f1f5f9" }}>{timeStr}</span>
                          <span>Telemetry:</span>
                          <span style={{ color: "#38bdf8" }}>USGS Real-time</span>
                        </div>
                      </div>
                      <div style={{
                        marginTop: "0.5rem",
                        padding: "0.3rem 0.45rem",
                        borderRadius: "4px",
                        fontSize: "0.74rem",
                        backgroundColor: "rgba(249, 115, 22, 0.15)",
                        border: "1px solid rgba(249, 115, 22, 0.3)",
                        color: "#fb923c",
                        lineHeight: 1.4
                      }}>
                        ⚡ Fault Line Stress: Nearby slopes subject to reduced shear stability.
                      </div>
                    </div>
                  </Popup>
                </CircleMarker>
              </React.Fragment>
            );
          })}

          {/* Render Safe Distance Connectors */}
          {filteredHabitations
            .filter((hab) => hab.relocation_priority === "Immediate" && hab.nearest_safe_site)
            .map((hab) => {
              const safeSite = safeSites.find((s) => s.id === hab.nearest_safe_site.id);
              if (!safeSite) return null;
              return (
                <Polyline
                  key={`route-${hab.id}-${safeSite.id}`}
                  positions={[
                    [hab.latitude, hab.longitude],
                    [safeSite.latitude, safeSite.longitude]
                  ]}
                  pathOptions={{
                    color: "#ef4444",
                    weight: 2,
                    dashArray: "6, 8",
                    opacity: 0.8
                  }}
                />
              );
            })}
        </MapContainer>

        {/* Floating Statistics card on map */}
        <div style={{
          position: "absolute",
          bottom: "20px",
          left: "20px",
          zIndex: 1000,
          pointerEvents: "none"
        }}>
          <div className="glass-panel" style={{
            padding: "1rem",
            borderRadius: "10px",
            border: "1px solid var(--border-color)",
            boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.6)",
            fontSize: "0.8rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.4rem",
            pointerEvents: "auto",
            color: "white"
          }}>
            <div style={{ fontWeight: "700", fontSize: "0.85rem", borderBottom: "1px solid var(--border-color)", paddingBottom: "0.25rem" }}>
              CURRENT FOCUS STATISTICS
            </div>
            <div>Habitations Visible: <span style={{ fontWeight: "700" }}>{filteredHabitations.length}</span></div>
            <div>Critical (Immediate): <span style={{ fontWeight: "700", color: "#f87171" }}>{filteredHabitations.filter(h => h.relocation_priority === "Immediate").length}</span></div>
            <div>Resettlement Hubs: <span style={{ fontWeight: "700", color: "#60a5fa" }}>{filteredSafeSites.length}</span></div>
            <div>Active USGS Quakes: <span style={{ fontWeight: "700", color: "#f97316" }}>{earthquakes?.features?.length || 0}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
