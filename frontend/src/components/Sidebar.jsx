import React from "react";
import { Shield, Map, BarChart3, Building2, BellRing, Info } from "lucide-react";

export default function Sidebar({ activeTab, setActiveTab }) {
  const menuItems = [
    { id: "map", label: "Interactive GIS Map", icon: Map },
    { id: "analytics", label: "Vulnerability Analysis", icon: BarChart3 },
    { id: "capacity", label: "Carrying Capacity", icon: Building2 },
    { id: "alerts", label: "Alert Dispatcher", icon: BellRing },
  ];

  return (
    <div style={{
      width: "var(--sidebar-width)",
      backgroundColor: "var(--bg-darker)",
      borderRight: "1px solid var(--border-color)",
      height: "100vh",
      display: "flex",
      flexDirection: "column",
      position: "fixed",
      left: 0,
      top: 0,
      zIndex: 100,
    }}>
      {/* Header / Brand */}
      <div style={{
        padding: "1.75rem 1.5rem",
        borderBottom: "1px solid var(--border-color)",
        display: "flex",
        alignItems: "center",
        gap: "0.75rem"
      }}>
        <Shield size={28} color="#3b82f6" style={{ filter: "drop-shadow(0 0 8px rgba(59,130,246,0.5))" }} />
        <div>
          <h1 style={{
            fontSize: "1.25rem",
            fontWeight: "800",
            margin: 0,
            fontFamily: "'Outfit', sans-serif",
            letterSpacing: "0.5px",
            color: "white"
          }}>
            GEOSHIELD
          </h1>
          <span style={{ fontSize: "0.65rem", color: "var(--text-muted)", letterSpacing: "1px", textTransform: "uppercase" }}>
            GIS Decision Support
          </span>
        </div>
      </div>

      {/* Menu items */}
      <nav style={{ padding: "1.5rem 1rem", flexGrow: 1, display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                width: "100%",
                padding: "0.8rem 1rem",
                borderRadius: "8px",
                border: "none",
                textAlign: "left",
                cursor: "pointer",
                fontFamily: "inherit",
                fontSize: "0.9rem",
                fontWeight: isActive ? "600" : "500",
                color: isActive ? "white" : "var(--text-muted)",
                backgroundColor: isActive ? "rgba(59, 130, 246, 0.15)" : "transparent",
                borderLeft: isActive ? "4px solid var(--primary)" : "4px solid transparent",
                transition: "all 0.2s ease",
              }}
            >
              <Icon size={18} color={isActive ? "#3b82f6" : "var(--text-muted)"} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div style={{
        padding: "1.25rem",
        borderTop: "1px solid var(--border-color)",
        fontSize: "0.75rem",
        color: "var(--text-muted)",
        display: "flex",
        flexDirection: "column",
        gap: "0.5rem"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
          <Info size={12} />
          <span>Team Gazellez | SIH 2026</span>
        </div>
        <div>
          Target: SIH26191 (Disaster Management)
        </div>
      </div>
    </div>
  );
}
