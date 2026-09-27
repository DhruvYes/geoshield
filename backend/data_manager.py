import os
import json
import pandas as pd
from shapely.geometry import Point, shape
from backend.data.mock_data import HABITATIONS, SAFE_SITES, HAZARD_ZONES_GEOJSON

# Define paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
REAL_DATA_DIR = os.path.join(BASE_DIR, "data", "real")

HABITATIONS_FILE = os.path.join(REAL_DATA_DIR, "habitations.csv")
SAFE_SITES_FILE = os.path.join(REAL_DATA_DIR, "safe_sites.csv")
HAZARD_ZONES_FILE = os.path.join(REAL_DATA_DIR, "hazard_zones.geojson")

def load_hazard_zones():
    """
    Load hazard zones GeoJSON. Fallback to mock data if not available.
    """
    if os.path.exists(HAZARD_ZONES_FILE):
        try:
            with open(HAZARD_ZONES_FILE, "r") as f:
                data = json.load(f)
                # Verify it is GeoJSON
                if "type" in data and "features" in data:
                    print("GeoShield Info: Loaded real-world hazard zones GeoJSON successfully.")
                    return data
        except Exception as e:
            print(f"GeoShield Warning: Failed to read real hazard zones: {e}. Falling back to mock.")
    
    print("GeoShield Info: Using mock hazard zones.")
    return HAZARD_ZONES_GEOJSON

def load_habitations():
    """
    Load habitations from CSV. Fallback to mock if not available.
    """
    if os.path.exists(HABITATIONS_FILE):
        try:
            df = pd.read_csv(HABITATIONS_FILE)
            # Ensure required columns are present
            required_cols = [
                "id", "name", "district", "population", "hazard_type", 
                "historical_incidents", "slope_degree", "elevation_m", 
                "rainfall_mm", "distance_to_road_km", "distance_to_water_km", 
                "distance_to_hospital_km", "latitude", "longitude",
                "land_use", "social_vulnerability_index"
            ]
            # Verify and fill missing columns if any
            for col in required_cols:
                if col not in df.columns:
                    raise ValueError(f"Missing required column: {col}")
            
            # Convert to list of dicts and sanitize NaNs
            data = df.to_dict(orient="records")
            for row in data:
                for k, v in row.items():
                    if pd.isna(v):
                        if k == "hazard_type":
                            row[k] = "None"
                        else:
                            row[k] = None
            print(f"GeoShield Info: Loaded {len(data)} real-world habitations successfully.")
            return data
        except Exception as e:
            print(f"GeoShield Warning: Failed to read real habitations: {e}. Falling back to mock.")
            
    print("GeoShield Info: Using mock habitations.")
    return HABITATIONS

def load_safe_sites():
    """
    Load safe sites from CSV. Fallback to mock if not available.
    """
    if os.path.exists(SAFE_SITES_FILE):
        try:
            df = pd.read_csv(SAFE_SITES_FILE)
            required_cols = [
                "id", "name", "district", "latitude", "longitude", 
                "total_area_sqm", "max_capacity_persons", "slope_degree", 
                "distance_to_road_km", "distance_to_water_km", 
                "distance_to_hospital_km", "infrastructure_rating"
            ]
            for col in required_cols:
                if col not in df.columns:
                    raise ValueError(f"Missing required column: {col}")
            
            # Set default current occupancy if missing
            if "current_occupancy" not in df.columns:
                df["current_occupancy"] = 0
                
            # Convert to list of dicts and sanitize NaNs
            data = df.to_dict(orient="records")
            for row in data:
                for k, v in row.items():
                    if pd.isna(v):
                        row[k] = None
            print(f"GeoShield Info: Loaded {len(data)} real-world resettlement sites successfully.")
            return data
        except Exception as e:
            print(f"GeoShield Warning: Failed to read real safe sites: {e}. Falling back to mock.")
            
    print("GeoShield Info: Using mock safe sites.")
    return SAFE_SITES

def map_points_to_hazard_zones(habitations, hazard_zones):
    """
    Using shapely Point in Polygon check, determine if a habitation lies inside
    a hazard zone polygon. Updates the habitation's environmental risk state.
    """
    try:
        features = hazard_zones.get("features", [])
        if not features:
            return habitations
            
        polygons = []
        for feature in features:
            geom = feature.get("geometry")
            props = feature.get("properties", {})
            if geom and geom.get("type") in ["Polygon", "MultiPolygon"]:
                try:
                    poly_shape = shape(geom)
                    polygons.append({
                        "shape": poly_shape,
                        "risk_level": props.get("risk_level", "Green"),
                        "severity_index": props.get("severity_index", 0.0),
                        "hazard_type": props.get("hazard_type", "General")
                    })
                except Exception as ex:
                    print(f"GeoShield Error: Failed to parse polygon geometry: {ex}")
                    
        # Update habitations with spatial check results
        updated_habitations = []
        for hab in habitations:
            hab_copy = hab.copy()
            pt = Point(hab["longitude"], hab["latitude"])
            
            # Find if it intersects any zone (prioritize Red over Yellow)
            matching_zones = []
            for poly in polygons:
                if poly["shape"].contains(pt):
                    matching_zones.append(poly)
            
            if matching_zones:
                # Sort matching zones: Red first, then Yellow
                matching_zones.sort(key=lambda z: 2 if z["risk_level"] == "Red" else 1, reverse=True)
                top_zone = matching_zones[0]
                hab_copy["spatial_hazard_match"] = {
                    "in_zone": True,
                    "risk_level": top_zone["risk_level"],
                    "severity_index": top_zone["severity_index"],
                    "hazard_type": top_zone["hazard_type"]
                }
            else:
                hab_copy["spatial_hazard_match"] = {
                    "in_zone": False,
                    "risk_level": "Green",
                    "severity_index": 0.0,
                    "hazard_type": "None"
                }
            updated_habitations.append(hab_copy)
            
        return updated_habitations
    except Exception as e:
        print(f"GeoShield Error: Point-in-polygon calculation failed: {e}")
        # Return fallback values
        for hab in habitations:
            if "spatial_hazard_match" not in hab:
                hab["spatial_hazard_match"] = {"in_zone": False, "risk_level": "Green", "severity_index": 0.0, "hazard_type": "None"}
        return habitations
