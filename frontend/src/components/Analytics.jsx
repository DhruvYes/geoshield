import React, { useState } from "react";
import { 
  Chart as ChartJS, 
  ArcElement, 
  BarElement, 
  CategoryScale, 
  LinearScale, 
  Title, 
  Tooltip, 
  Legend 
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import { Search, AlertTriangle, AlertCircle, HelpCircle, Users, Activity, Droplets, CloudRain } from "lucide-react";

// Register Chart.js components
ChartJS.register(
  ArcElement, 
  BarElement, 
  CategoryScale, 
  LinearScale, 
  Title, 
  Tooltip, 
  Legend
);

export default function Analytics({ habitations, earthquakes, onDispatchAlert }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [districtFilter, setDistrictFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  // Filter habitations
  const filteredHabs = habitations.filter((hab) => {
    const nameMatch = hab.name.toLowerCase().includes(searchTerm.toLowerCase());
    const distMatch = districtFilter === "All" || hab.district === districtFilter;
    const priMatch = priorityFilter === "All" || hab.relocation_priority === priorityFilter;
    return nameMatch && distMatch && priMatch;
  });

  // Calculate Statistics
  const totalPop = habitations.reduce((sum, h) => sum + h.population, 0);
  const immediateCount = habitations.filter(h => h.relocation_priority === "Immediate").length;
  const avgVuln = habitations.length 
    ? (habitations.reduce((sum, h) => sum + h.vulnerability_score, 0) / habitations.length).toFixed(1)
    : 0;

  // Multi-physics live telemetry metrics
  const validSoil = habitations.filter(h => h.soil_moisture_top !== undefined);
  const avgSoil = validSoil.length 
    ? (validSoil.reduce((sum, h) => sum + h.soil_moisture_top, 0) / validSoil.length).toFixed(3)
    : "0.280";
  const soilPercent = Math.round((parseFloat(avgSoil) / 0.50) * 100);
  const peakRain48h = habitations.reduce((max, h) => Math.max(max, h.forecast_rain_48h || 0), 0);
  const quakesCount = earthquakes?.features?.length || 0;

  // Chart 1: Priority Distribution
  const priorityCounts = { Immediate: 0, "Short-term": 0, "Medium-term": 0 };
  habitations.forEach((h) => {
    if (priorityCounts[h.relocation_priority] !== undefined) {
      priorityCounts[h.relocation_priority]++;
    }
  });

  const priorityData = {
    labels: ["Immediate", "Short-Term", "Medium-Term"],
    datasets: [
      {
        label: "Habitations Count",
        data: [priorityCounts.Immediate, priorityCounts["Short-term"], priorityCounts["Medium-term"]],
        backgroundColor: ["#ef4444", "#f59e0b", "#10b981"],
        borderColor: ["#7f1d1d", "#78350f", "#064e3b"],
        borderWidth: 1,
      }
    ]
  };

  // Chart 2: Hazard Type Breakdown
  const hazardCounts = {};
  habitations.forEach((h) => {
    hazardCounts[h.hazard_type] = (hazardCounts[h.hazard_type] || 0) + 1;
  });

  const hazardData = {
    labels: Object.keys(hazardCounts),
    datasets: [
      {
        data: Object.values(hazardCounts),
        backgroundColor: ["#f87171", "#60a5fa", "#34d399", "#fbbf24"],
        borderWidth: 0,
      }
    ]
  };

  // Chart 3: Top 5 Vulnerable Habitations
  const sortedHabs = [...habitations]
    .sort((a, b) => b.vulnerability_score - a.vulnerability_score)
    .slice(0, 5);

  const topHabsData = {
    labels: sortedHabs.map(h => h.name),
    datasets: [
      {
        label: "Vulnerability Index (0-100)",
        data: sortedHabs.map(h => h.vulnerability_score),
        backgroundColor: "#3b82f6",
        borderRadius: 4,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: "#94a3b8", font: { family: "Inter" } }
      }
    },
    scales: {
      x: { grid: { color: "#1e293b" }, ticks: { color: "#94a3b8" } },
      y: { grid: { color: "#1e293b" }, ticks: { color: "#94a3b8" } }
    }
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: "#94a3b8", font: { family: "Inter" } }
      }
    }
  };

  return (
    <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1.5rem", height: "calc(100vh - 4rem)", overflowY: "auto" }}>
      
      {/* Top Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.25rem" }}>
        
        <div className="info-card" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{ padding: "0.75rem", borderRadius: "10px", backgroundColor: "rgba(239, 68, 68, 0.15)", color: "#ef4444" }}>
            <AlertTriangle size={24} />
          </div>
          <div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", letterSpacing: "0.05em" }}>CRITICAL (IMMEDIATE)</div>
            <div style={{ fontSize: "1.6rem", fontWeight: "700", color: "white" }}>{immediateCount}</div>
          </div>
        </div>

        <div className="info-card" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{ padding: "0.75rem", borderRadius: "10px", backgroundColor: "rgba(59, 130, 246, 0.15)", color: "#3b82f6" }}>
            <Users size={24} />
          </div>
          <div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", letterSpacing: "0.05em" }}>POPULATION AT RISK</div>
            <div style={{ fontSize: "1.6rem", fontWeight: "700", color: "white" }}>{totalPop.toLocaleString()}</div>
          </div>
        </div>

        <div className="info-card" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{ padding: "0.75rem", borderRadius: "10px", backgroundColor: "rgba(245, 158, 11, 0.15)", color: "#f59e0b" }}>
            <AlertCircle size={24} />
          </div>
          <div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", letterSpacing: "0.05em" }}>AVG VULNERABILITY</div>
            <div style={{ fontSize: "1.6rem", fontWeight: "700", color: "white" }}>{avgVuln} / 100</div>
          </div>
        </div>

        {/* Live Soil Moisture Saturation */}
        <div className="info-card" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{
            padding: "0.75rem",
            borderRadius: "10px",
            backgroundColor: parseFloat(avgSoil) > 0.38 ? "rgba(239, 68, 68, 0.15)" : "rgba(16, 185, 129, 0.15)",
            color: parseFloat(avgSoil) > 0.38 ? "#ef4444" : "#10b981"
          }}>
            <Droplets size={24} />
          </div>
          <div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", letterSpacing: "0.05em" }}>MEAN SOIL SATURATION</div>
            <div style={{ fontSize: "1.6rem", fontWeight: "700", color: "white" }}>
              {soilPercent}% <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: "400" }}>({avgSoil} m³/m³)</span>
            </div>
          </div>
        </div>

        {/* USGS Real-time Seismicity */}
        <div className="info-card" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{ padding: "0.75rem", borderRadius: "10px", backgroundColor: "rgba(249, 115, 22, 0.15)", color: "#f97316" }}>
            <Activity size={24} />
          </div>
          <div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", letterSpacing: "0.05em" }}>USGS QUAKES (500KM)</div>
            <div style={{ fontSize: "1.6rem", fontWeight: "700", color: "white" }}>
              {quakesCount} <span style={{ fontSize: "0.8rem", color: "#f97316", fontWeight: "500" }}>(M ≥ 2.5)</span>
            </div>
          </div>
        </div>

        {/* 48h Storm Inflow */}
        <div className="info-card" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{ padding: "0.75rem", borderRadius: "10px", backgroundColor: "rgba(56, 189, 248, 0.15)", color: "#38bdf8" }}>
            <CloudRain size={24} />
          </div>
          <div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", letterSpacing: "0.05em" }}>PEAK 48H STORM INFLOW</div>
            <div style={{ fontSize: "1.6rem", fontWeight: "700", color: "white" }}>
              {peakRain48h} <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: "400" }}>mm</span>
            </div>
          </div>
        </div>

      </div>

      {/* Charts Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1.5rem" }}>
        
        {/* Priority Counts */}
        <div className="info-card" style={{ height: "280px", display: "flex", flexDirection: "column" }}>
          <span style={{ fontWeight: "600", fontSize: "0.9rem", color: "var(--text-muted)", marginBottom: "0.5rem" }}>
            Vulnerability Priority Distribution
          </span>
          <div style={{ flexGrow: 1, position: "relative" }}>
            <Bar data={priorityData} options={chartOptions} />
          </div>
        </div>

        {/* Hazard distribution */}
        <div className="info-card" style={{ height: "280px", display: "flex", flexDirection: "column" }}>
          <span style={{ fontWeight: "600", fontSize: "0.9rem", color: "var(--text-muted)", marginBottom: "0.5rem" }}>
            Hazard Risk Distribution
          </span>
          <div style={{ flexGrow: 1, position: "relative" }}>
            <Doughnut data={hazardData} options={doughnutOptions} />
          </div>
        </div>

        {/* Top Vulnerability index */}
        <div className="info-card" style={{ height: "280px", display: "flex", flexDirection: "column" }}>
          <span style={{ fontWeight: "600", fontSize: "0.9rem", color: "var(--text-muted)", marginBottom: "0.5rem" }}>
            Top 5 Vulnerable Villages
          </span>
          <div style={{ flexGrow: 1, position: "relative" }}>
            <Bar data={topHabsData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Habitations Search Table */}
      <div className="info-card" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
          <span style={{ fontWeight: "700", fontSize: "1.1rem", color: "white" }}>Vulnerability Scoring Ledger</span>
          
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            {/* Search Input */}
            <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
              <Search size={16} color="var(--text-muted)" style={{ position: "absolute", left: "10px" }} />
              <input
                type="text"
                placeholder="Search village name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ paddingLeft: "30px", width: "200px" }}
              />
            </div>

            {/* District Filter */}
            <select value={districtFilter} onChange={(e) => setDistrictFilter(e.target.value)}>
              <option value="All">All Sectors</option>
              <option value="Dehradun">Dehradun</option>
              <option value="Mussoorie">Mussoorie</option>
              <option value="Rishikesh">Rishikesh</option>
            </select>

            {/* Priority Filter */}
            <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
              <option value="All">All Priorities</option>
              <option value="Immediate">Immediate</option>
              <option value="Short-term">Short-term</option>
              <option value="Medium-term">Medium-term</option>
            </select>
          </div>
        </div>

        {/* Table container */}
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Village Name</th>
                <th>District</th>
                <th>Hazard Type</th>
                <th>Population</th>
                <th>Slope/Elevation</th>
                <th>Vulnerability</th>
                <th>Priority Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredHabs.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: "center", color: "var(--text-muted)", padding: "2rem" }}>
                    No villages match the selected search filters.
                  </td>
                </tr>
              ) : (
                filteredHabs.map((hab) => (
                  <tr key={hab.id}>
                    <td style={{ fontWeight: "600", color: "white" }}>{hab.name}</td>
                    <td>{hab.district}</td>
                    <td style={{ color: "#f87171" }}>{hab.hazard_type}</td>
                    <td>{hab.population.toLocaleString()}</td>
                    <td style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                      {hab.slope_degree}° / {hab.elevation_m}m
                    </td>
                    <td style={{ fontWeight: "700" }}>{hab.vulnerability_score} / 100</td>
                    <td>
                      <span className={`badge ${
                        hab.relocation_priority === "Immediate" 
                          ? "badge-red" 
                          : hab.relocation_priority === "Short-term" 
                            ? "badge-yellow" 
                            : "badge-green"
                      }`}>
                        {hab.relocation_priority}
                      </span>
                    </td>
                    <td>
                      {hab.relocation_priority === "Immediate" ? (
                        <button
                          onClick={() => onDispatchAlert(hab)}
                          style={{
                            padding: "0.3rem 0.6rem",
                            fontSize: "0.75rem",
                            backgroundColor: "rgba(239, 68, 68, 0.2)",
                            color: "#ef4444",
                            border: "1px solid rgba(239, 68, 68, 0.4)",
                            borderRadius: "4px"
                          }}
                        >
                          Dispatch Alert
                        </button>
                      ) : (
                        <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Monitored</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
