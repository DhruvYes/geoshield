const API_BASE_URL = import.meta.env.VITE_API_URL || (typeof window !== "undefined" && window.location.port === "5173" ? "http://127.0.0.1:5000/api" : "/api");

export async function fetchHabitations(useLive = false) {
  try {
    const url = useLive ? `${API_BASE_URL}/habitations?live=true` : `${API_BASE_URL}/habitations`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch habitations");
    return await response.json();
  } catch (error) {
    console.error("API Error (fetchHabitations):", error);
    throw error;
  }
}

export async function fetchHazardZones() {
  try {
    const response = await fetch(`${API_BASE_URL}/hazard-zones`);
    if (!response.ok) throw new Error("Failed to fetch hazard zones");
    return await response.json();
  } catch (error) {
    console.error("API Error (fetchHazardZones):", error);
    throw error;
  }
}

export async function fetchCarryingCapacity(weights) {
  try {
    const response = await fetch(`${API_BASE_URL}/carrying-capacity`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ weights })
    });
    if (!response.ok) throw new Error("Failed to fetch carrying capacity");
    return await response.json();
  } catch (error) {
    console.error("API Error (fetchCarryingCapacity):", error);
    throw error;
  }
}

export async function fetchAlertLogs() {
  try {
    const response = await fetch(`${API_BASE_URL}/alerts`);
    if (!response.ok) throw new Error("Failed to fetch alerts");
    return await response.json();
  } catch (error) {
    console.error("API Error (fetchAlertLogs):", error);
    throw error;
  }
}

export async function fetchEarthquakes() {
  try {
    const response = await fetch(`${API_BASE_URL}/earthquakes`);
    if (!response.ok) throw new Error("Failed to fetch earthquakes");
    return await response.json();
  } catch (error) {
    console.error("API Error (fetchEarthquakes):", error);
    throw error;
  }
}

export async function sendDisasterAlert(alertData) {
  try {
    const response = await fetch(`${API_BASE_URL}/alerts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(alertData)
    });
    if (!response.ok) throw new Error("Failed to send alert");
    return await response.json();
  } catch (error) {
    console.error("API Error (sendDisasterAlert):", error);
    throw error;
  }
}


