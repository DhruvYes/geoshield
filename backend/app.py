import os
import urllib.request
import json
import time
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS

from backend.data_manager import (
    load_hazard_zones, 
    load_habitations, 
    load_safe_sites, 
    map_points_to_hazard_zones
)
from backend.ml_engine import predictor
from backend.spatial_engine import prioritize_habitations, calculate_carrying_capacity, haversine_distance

app = Flask(__name__)
# Enable CORS for React dev server (default port 5173)
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Store alert logs in memory for simulation
ALERT_LOGS = [
    {
        "id": "alert_1",
        "timestamp": "2026-08-30 10:15",
        "district": "Mussoorie",
        "message": "URGENT: Red Zone threshold exceeded near Landour Cantonment. Landslide risk high. Evacuate to Mussoorie Sports Complex.",
        "recipients": "Dehradun District Collector, SDRF Uttarakhand, Local Emergency Services",
        "status": "Delivered"
    },
    {
        "id": "alert_2",
        "timestamp": "2026-08-29 14:30",
        "district": "Rishikesh",
        "message": "WARNING: Water levels in Ganga River approaching the danger mark at Rishikesh. Short-term relocation advised for lower embankments.",
        "recipients": "Rishikesh Tahsildar, Ganga Control Room, SDRF",
        "status": "Delivered"
    }
]

# In-memory cache for live weather: { (lat, lon): (timestamp, dict) }
WEATHER_CACHE = {}
WEATHER_CACHE_DURATION_SEC = 900 # 15 minutes cache TTL

# In-memory cache for USGS earthquakes: {"timestamp": float, "data": dict}
EARTHQUAKE_CACHE = {"timestamp": 0, "data": None}
EARTHQUAKE_CACHE_DURATION_SEC = 1200 # 20 minutes cache TTL

def get_live_weather(lat, lon):
    """
    Fetch current rainfall, multi-depth soil moisture, and 48h predictive forecast from Open-Meteo.
    """
    current_time = time.time()
    cache_key = (round(lat, 4), round(lon, 4))
    
    # Check cache validity
    if cache_key in WEATHER_CACHE:
        cached_time, cached_data = WEATHER_CACHE[cache_key]
        if current_time - cached_time < WEATHER_CACHE_DURATION_SEC:
            return cached_data
            
    # Default fallback metrics
    fallback = {
        "rain": 0.0,
        "soil_moisture_top": 0.28,
        "soil_moisture_deep": 0.30,
        "forecast_rain_48h": 12.0
    }

    # Query Open-Meteo REST API
    url = (
        f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}"
        f"&current=precipitation,rain"
        f"&hourly=soil_moisture_0_to_7cm,soil_moisture_7_to_28cm,precipitation"
        f"&forecast_days=2"
    )
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=4) as response:
            data = json.loads(response.read().decode('utf-8'))
            current_rain = float(data.get("current", {}).get("rain", 0.0))
            hourly = data.get("hourly", {})
            
            soil_top_list = hourly.get("soil_moisture_0_to_7cm", [])
            soil_deep_list = hourly.get("soil_moisture_7_to_28cm", [])
            precip_list = hourly.get("precipitation", [])
            
            soil_top = float(soil_top_list[0]) if soil_top_list and soil_top_list[0] is not None else 0.28
            soil_deep = float(soil_deep_list[0]) if soil_deep_list and soil_deep_list[0] is not None else 0.30
            forecast_48h = round(sum(float(p) for p in precip_list if p is not None), 1) if precip_list else 12.0
            
            result = {
                "rain": current_rain,
                "soil_moisture_top": round(soil_top, 3),
                "soil_moisture_deep": round(soil_deep, 3),
                "forecast_rain_48h": forecast_48h
            }
            WEATHER_CACHE[cache_key] = (current_time, result)
            return result
    except Exception as e:
        print(f"Open-Meteo Live weather warning: {e}. Falling back.")
        if cache_key in WEATHER_CACHE:
            return WEATHER_CACHE[cache_key][1]
        return fallback

def get_live_earthquakes():
    """
    Fetch real-time seismic events (M >= 2.5) within 500km radius of Uttarakhand from USGS.
    """
    current_time = time.time()
    if EARTHQUAKE_CACHE["data"] is not None:
        if current_time - EARTHQUAKE_CACHE["timestamp"] < EARTHQUAKE_CACHE_DURATION_SEC:
            return EARTHQUAKE_CACHE["data"]
            
    url = "https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&latitude=30.33&longitude=78.02&maxradiuskm=500&minmagnitude=2.5"
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=4) as response:
            data = json.loads(response.read().decode('utf-8'))
            EARTHQUAKE_CACHE["timestamp"] = current_time
            EARTHQUAKE_CACHE["data"] = data
            return data
    except Exception as e:
        print(f"USGS Earthquake API warning: {e}. Falling back.")
        if EARTHQUAKE_CACHE["data"] is not None:
            return EARTHQUAKE_CACHE["data"]
        return {
            "type": "FeatureCollection",
            "features": [
                {
                    "type": "Feature",
                    "id": "eq_mock_1",
                    "properties": {
                        "mag": 4.1,
                        "place": "38 km NE of Joshimath, India",
                        "time": int(time.time() * 1000) - 86400000,
                        "depth": 10.0
                    },
                    "geometry": {
                        "type": "Point",
                        "coordinates": [79.88, 30.72, 10.0]
                    }
                }
            ]
        }

@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "healthy",
        "message": "GeoShield GIS Decision Support API is running."
    })

@app.route("/api/earthquakes", methods=["GET"])
def get_earthquakes():
    data = get_live_earthquakes()
    return jsonify(data)

@app.route("/api/hazard-zones", methods=["GET"])
def get_hazard_zones():
    zones = load_hazard_zones()
    return jsonify(zones)

@app.route("/api/habitations", methods=["GET"])
def get_habitations():
    # 1. Load habitations data (real or mock)
    habs = load_habitations()
    # 2. Load hazard zones (real or mock)
    zones = load_hazard_zones()
    # 3. Load live seismic features
    earthquake_feed = get_live_earthquakes()
    eq_features = earthquake_feed.get("features", [])
    
    # Check if live weather feed query parameter is present (?live=true)
    use_live = request.args.get("live") == "true"
    
    # 4. Perform point-in-polygon spatial check
    habs_with_spatial = map_points_to_hazard_zones(habs, zones)
    
    # 5. Perform ML risk assessment for each habitation
    ml_results = {}
    for hab in habs_with_spatial:
        weather = get_live_weather(hab["latitude"], hab["longitude"])
        hab["soil_moisture_top"] = weather["soil_moisture_top"]
        hab["soil_moisture_deep"] = weather["soil_moisture_deep"]
        hab["forecast_rain_48h"] = weather["forecast_rain_48h"]
        
        rainfall_input = hab["rainfall_mm"]
        if use_live and weather["rain"] > 0:
            # Scaled storm accumulation profile
            scaled_rain = weather["rain"] * 12.0
            hab["rainfall_mm"] = round(scaled_rain, 2)
            rainfall_input = hab["rainfall_mm"]
            
        # Calculate proximity to nearest seismic epicenter
        min_eq_dist = float("inf")
        nearest_eq = None
        seismic_factor = 0.0
        
        for feat in eq_features:
            props = feat.get("properties", {})
            geom = feat.get("geometry", {})
            coords = geom.get("coordinates", [])
            if len(coords) >= 2:
                eq_lon, eq_lat = coords[0], coords[1]
                dist_km = haversine_distance(hab["latitude"], hab["longitude"], eq_lat, eq_lon)
                if dist_km < min_eq_dist:
                    min_eq_dist = dist_km
                    nearest_eq = {
                        "magnitude": props.get("mag", 0.0),
                        "place": props.get("place", "Regional Seismic Epicenter"),
                        "distance_km": round(dist_km, 1),
                        "depth_km": coords[2] if len(coords) > 2 else props.get("depth", 10.0),
                        "time": props.get("time")
                    }
                    
        if nearest_eq and min_eq_dist <= 150.0 and nearest_eq["magnitude"] >= 3.0:
            dist_weight = max(0.0, 1.0 - (min_eq_dist / 150.0))
            mag_weight = min(1.0, (nearest_eq["magnitude"] - 2.8) / 2.5)
            seismic_factor = round(0.20 * dist_weight * mag_weight, 2)
            
        hab["nearest_earthquake"] = nearest_eq
        hab["seismic_risk_factor"] = seismic_factor

        # Spatial red zone override factor
        spatial = hab["spatial_hazard_match"]
        
        # Predict using enhanced Random Forest multi-physics model
        prediction = predictor.predict_hazard_level(
            hazard_type_str=hab["hazard_type"],
            slope=hab["slope_degree"],
            elevation=hab["elevation_m"],
            rainfall=rainfall_input,
            incidents=hab["historical_incidents"],
            land_use_str=hab.get("land_use", "Agriculture"),
            soil_moisture=weather["soil_moisture_top"],
            seismic_risk_factor=seismic_factor
        )
        
        # Override with spatial check if it falls inside a Red Zone polygon
        if spatial["in_zone"] and spatial["risk_level"] == "Red":
            prediction["risk_level"] = "Red"
            prediction["severity_index"] = max(prediction["severity_index"], spatial["severity_index"], 0.85)
            
        ml_results[hab["id"]] = prediction
        
    # 6. Prioritize habitations using AHP weighting
    prioritized = prioritize_habitations(habs_with_spatial, ml_results)
    
    return jsonify(prioritized)

@app.route("/api/carrying-capacity", methods=["POST"])
def get_carrying_capacity():
    data = request.json or {}
    weights = data.get("weights", {
        "slope": 0.20,
        "distance_road": 0.20,
        "distance_water": 0.20,
        "distance_hospital": 0.20,
        "infrastructure": 0.20
    })
    
    # Load sites
    sites = load_safe_sites()
    # Recalculate capacity scores based on custom weights
    scored_sites = calculate_carrying_capacity(sites, weights)
    
    return jsonify(scored_sites)

@app.route("/api/alerts", methods=["GET", "POST"])
def manage_alerts():
    if request.method == "POST":
        data = request.json or {}
        new_alert = {
            "id": f"alert_{len(ALERT_LOGS) + 1}",
            "timestamp": data.get("timestamp", "2026-08-31 00:00"),
            "district": data.get("district", "General"),
            "message": data.get("message", ""),
            "recipients": data.get("recipients", "State Control Room"),
            "status": "Delivered"
        }
        ALERT_LOGS.insert(0, new_alert)
        return jsonify({"success": True, "alert": new_alert})
        
FRONTEND_DIST = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist"))

@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_frontend(path):
    if path != "" and os.path.exists(os.path.join(FRONTEND_DIST, path)):
        return send_from_directory(FRONTEND_DIST, path)
    elif os.path.exists(os.path.join(FRONTEND_DIST, "index.html")):
        return send_from_directory(FRONTEND_DIST, "index.html")
    else:
        return jsonify({
            "status": "online",
            "message": "GeoShield GIS Decision Support API is running. Build frontend with 'npm run build' to view dashboard."
        })

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
