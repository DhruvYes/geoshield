import React, { useState, useEffect } from "react";
import { Sliders, RefreshCw, Landmark, Route, Droplet, HeartPulse, ShieldCheck } from "lucide-react";
import { fetchCarryingCapacity } from "../utils/api";

export default function Capacity({ safeSites, onWeightsChange }) {
  const [weights, setWeights] = useState({
    slope: 20,
    distance_road: 20,
    distance_water: 20,
    distance_hospital: 20,
    infrastructure: 20,
  });

  const [scoredSites, setScoredSites] = useState(safeSites);
  const [isLoading, setIsLoading] = useState(false);

  // Trigger recalculation on backend when weights state changes
  const calculateCapacity = async (currentWeights) => {
    setIsLoading(true);
    try {
      // Convert weights 0-100 to decimal 0.0-1.0
      const formattedWeights = {
        slope: currentWeights.slope / 100,
        distance_road: currentWeights.distance_road / 100,
        distance_water: currentWeights.distance_water / 100,
        distance_hospital: currentWeights.distance_hospital / 100,
        infrastructure: currentWeights.infrastructure / 100,
      };

      const result = await fetchCarryingCapacity(formattedWeights);
      setScoredSites(result);
      if (onWeightsChange) {
        onWeightsChange(result);
      }
    } catch (error) {
      console.error("Failed to calculate carrying capacity:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Sync local state when safeSites prop updates, without triggering loop
  useEffect(() => {
    if (safeSites && safeSites.length > 0) {
      setScoredSites(safeSites);
    }
  }, [safeSites]);


  const handleSliderChange = (key, val) => {
    const nextWeights = { ...weights, [key]: parseInt(val) };
    setWeights(nextWeights);
  };

  const handleResetWeights = () => {
    const defaultWeights = {
      slope: 20,
      distance_road: 20,
      distance_water: 20,
      distance_hospital: 20,
      infrastructure: 20,
    };
    setWeights(defaultWeights);
    calculateCapacity(defaultWeights);
  };

  const handleApplyWeights = () => {
    calculateCapacity(weights);
  };

  // Total weight representation
  const sumWeights = weights.slope + weights.distance_road + weights.distance_water + weights.distance_hospital + weights.infrastructure;

  return (
    <div style={{ padding: "1.5rem", display: "flex", gap: "1.5rem", height: "calc(100vh - 4rem)", overflowY: "auto", flexWrap: "wrap" }}>
      
      {/* Left Column: Weight Sliders */}
      <div className="info-card" style={{ flex: "1 1 340px", display: "flex", flexDirection: "column", gap: "1.25rem", maxHeight: "fit-content" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Sliders size={20} color="#3b82f6" />
            <span style={{ fontWeight: "700", fontSize: "1.1rem", color: "white" }}>AHP Weights Calibration</span>
          </div>
          <button 
            onClick={handleResetWeights}
            style={{ 
              backgroundColor: "rgba(255,255,255,0.05)", 
              border: "1px solid var(--border-color)", 
              padding: "0.25rem 0.5rem",
              fontSize: "0.75rem",
              display: "flex",
              alignItems: "center",
              gap: "0.25rem",
              color: "var(--text-muted)"
            }}
          >
            <RefreshCw size={12} /> Reset
          </button>
        </div>

        <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", margin: 0 }}>
          Adjust the relative importance of local attributes to evaluate carrying capacity for candidate resettlement areas.
        </p>

        {/* Sliders */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          
          {/* Slope weight */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "0.25rem" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}><Landmark size={14} color="#60a5fa" /> Flat Slope Stability</span>
              <span style={{ fontWeight: "600" }}>{weights.slope}%</span>
            </div>
            <input 
              type="range" min="0" max="100" value={weights.slope}
              onChange={(e) => handleSliderChange("slope", e.target.value)}
              style={{ width: "100%" }}
            />
          </div>

          {/* Road weight */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "0.25rem" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}><Route size={14} color="#fcd34d" /> Road Accessibility</span>
              <span style={{ fontWeight: "600" }}>{weights.distance_road}%</span>
            </div>
            <input 
              type="range" min="0" max="100" value={weights.distance_road}
              onChange={(e) => handleSliderChange("distance_road", e.target.value)}
              style={{ width: "100%" }}
            />
          </div>

          {/* Water weight */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "0.25rem" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}><Droplet size={14} color="#60a5fa" /> Freshwater Proximity</span>
              <span style={{ fontWeight: "600" }}>{weights.distance_water}%</span>
            </div>
            <input 
              type="range" min="0" max="100" value={weights.distance_water}
              onChange={(e) => handleSliderChange("distance_water", e.target.value)}
              style={{ width: "100%" }}
            />
          </div>

          {/* Hospital weight */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "0.25rem" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}><HeartPulse size={14} color="#f87171" /> Medical Center Proximity</span>
              <span style={{ fontWeight: "600" }}>{weights.distance_hospital}%</span>
            </div>
            <input 
              type="range" min="0" max="100" value={weights.distance_hospital}
              onChange={(e) => handleSliderChange("distance_hospital", e.target.value)}
              style={{ width: "100%" }}
            />
          </div>

          {/* Infrastructure weight */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "0.25rem" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}><ShieldCheck size={14} color="#34d399" /> Infrastructure Grade</span>
              <span style={{ fontWeight: "600" }}>{weights.infrastructure}%</span>
            </div>
            <input 
              type="range" min="0" max="100" value={weights.infrastructure}
              onChange={(e) => handleSliderChange("infrastructure", e.target.value)}
              style={{ width: "100%" }}
            />
          </div>

        </div>

        {/* Sum Indicator */}
        <div style={{
          padding: "0.6rem 0.8rem",
          borderRadius: "6px",
          backgroundColor: sumWeights === 100 ? "rgba(16, 185, 129, 0.1)" : "rgba(245, 158, 11, 0.1)",
          border: sumWeights === 100 ? "1px solid rgba(16, 185, 129, 0.3)" : "1px solid rgba(245, 158, 11, 0.3)",
          fontSize: "0.8rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}>
          <span>Sum of Weights: <strong>{sumWeights}%</strong></span>
          <span style={{ fontSize: "0.7rem", color: sumWeights === 100 ? "#10b981" : "#f59e0b" }}>
            {sumWeights === 100 ? "Valid Scale (100%)" : "Autoscale will normalize"}
          </span>
        </div>

        <button 
          onClick={handleApplyWeights} 
          disabled={isLoading}
          style={{ 
            width: "100%", 
            marginTop: "0.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.5rem",
            opacity: isLoading ? 0.75 : 1,
            cursor: isLoading ? "not-allowed" : "pointer"
          }}
        >
          {isLoading && <RefreshCw size={14} style={{ animation: "spin 1s linear infinite" }} />}
          {isLoading ? "Recalculating..." : "Apply Weights"}
        </button>

      </div>

      {/* Right Column: Scored Resettlement Sites List */}
      <div className="info-card" style={{ flex: "2 1 500px", display: "flex", flexDirection: "column", gap: "1rem" }}>
        <span style={{ fontWeight: "700", fontSize: "1.1rem", color: "white" }}>
          Ranked Resettlement Sites Evaluation
        </span>

        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Site Center</th>
                <th>District</th>
                <th>Area & Max Capacity</th>
                <th>Terrain Slope</th>
                <th>Road / Water / Hosp</th>
                <th>Infra</th>
                <th style={{ textAlign: "right" }}>Composite Score</th>
              </tr>
            </thead>
            <tbody>
              {scoredSites.map((site) => (
                <tr key={site.id}>
                  <td>
                    <div style={{ fontWeight: "600", color: "white" }}>{site.name}</div>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                      Lat: {site.latitude.toFixed(4)}, Lon: {site.longitude.toFixed(4)}
                    </span>
                  </td>
                  <td>{site.district}</td>
                  <td>
                    <div>{(site.total_area_sqm / 1000).toFixed(0)}k m²</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                      Cap: {site.max_capacity_persons.toLocaleString()} people
                    </div>
                  </td>
                  <td>
                    <span style={{ color: site.slope_degree <= 5 ? "#10b981" : site.slope_degree <= 10 ? "#f59e0b" : "#ef4444" }}>
                      {site.slope_degree}°
                    </span>
                  </td>
                  <td>
                    <div style={{ fontSize: "0.85rem" }}>
                      Road: <strong>{site.distance_to_road_km} km</strong>
                    </div>
                    <div style={{ fontSize: "0.85rem" }}>
                      Water: <strong>{site.distance_to_water_km} km</strong>
                    </div>
                    <div style={{ fontSize: "0.85rem" }}>
                      Hosp: <strong>{site.distance_to_hospital_km} km</strong>
                    </div>
                  </td>
                  <td>
                    <span style={{ fontWeight: "600", color: "#60a5fa" }}>
                      {site.infrastructure_rating} / 5
                    </span>
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <span style={{ 
                      fontSize: "1.1rem", 
                      fontWeight: "800", 
                      color: site.carrying_capacity_score >= 70 ? "#10b981" : site.carrying_capacity_score >= 50 ? "#f59e0b" : "#ef4444" 
                    }}>
                      {site.carrying_capacity_score}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
    </div>
  );
}
