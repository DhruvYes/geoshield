import {
  FALLBACK_HABITATIONS,
  FALLBACK_HAZARD_ZONES,
  FALLBACK_ALERT_LOGS,
  FALLBACK_EARTHQUAKES,
  calculateFallbackCapacity
} from "../data/fallbackData";

const API_BASE_URL = import.meta.env.VITE_API_URL || (typeof window !== "undefined" && window.location.port === "5173" ? "http://127.0.0.1:5000/api" : "/api");

// Resilient fetch with timeout
async function fetchWithTimeout(url, options = {}, timeoutMs = 2500) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timeoutId);
    return response;
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
}

export async function checkBackendHealth() {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/health`, {}, 1500);
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchHabitations(useLive = false) {
  try {
    const url = useLive ? `${API_BASE_URL}/habitations?live=true` : `${API_BASE_URL}/habitations`;
    const response = await fetchWithTimeout(url);
    if (!response.ok) throw new Error("Server responded with error");
    return await response.json();
  } catch (error) {
    console.warn("Backend not reached, activating GeoShield client simulation engine:", error.message);
    return FALLBACK_HABITATIONS;
  }
}

export async function fetchHazardZones() {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/hazard-zones`);
    if (!response.ok) throw new Error("Server responded with error");
    return await response.json();
  } catch (error) {
    console.warn("Using client GIS hazard zones:", error.message);
    return FALLBACK_HAZARD_ZONES;
  }
}

export async function fetchCarryingCapacity(weights) {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/carrying-capacity`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ weights })
    });
    if (!response.ok) throw new Error("Server responded with error");
    return await response.json();
  } catch (error) {
    console.warn("Using client carrying capacity optimizer:", error.message);
    return calculateFallbackCapacity(weights);
  }
}

export async function fetchAlertLogs() {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/alerts`);
    if (!response.ok) throw new Error("Server responded with error");
    return await response.json();
  } catch (error) {
    console.warn("Using local alert history:", error.message);
    return FALLBACK_ALERT_LOGS;
  }
}

export async function fetchEarthquakes() {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/earthquakes`);
    if (!response.ok) throw new Error("Server responded with error");
    return await response.json();
  } catch (error) {
    console.warn("Using cached seismic activity:", error.message);
    return FALLBACK_EARTHQUAKES;
  }
}

export async function sendDisasterAlert(alertData) {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/alerts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(alertData)
    });
    if (!response.ok) throw new Error("Server responded with error");
    return await response.json();
  } catch (error) {
    console.warn("Alert simulation broadcast recorded locally:", error.message);
    return {
      success: true,
      alert: {
        id: `alert_${Date.now()}`,
        timestamp: alertData.timestamp || new Date().toISOString().slice(0, 16).replace("T", " "),
        district: alertData.district || "General",
        message: alertData.message || "",
        recipients: alertData.recipients || "Emergency Dispatch Network",
        status: "Delivered (Simulation)"
      }
    };
  }
}
