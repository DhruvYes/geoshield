# Mock database containing coordinates, parameters, and GeoJSON shapes for Dehradun pilot district (Uttarakhand)

HABITATIONS = [
    # Mussoorie Sector (Landslide Susceptibility - High Peak)
    {
        "id": "hab_1",
        "name": "Mussoorie Slope Village",
        "district": "Mussoorie",
        "population": 1150,
        "hazard_type": "Landslide",
        "historical_incidents": 5,
        "slope_degree": 34.0,
        "elevation_m": 2005,
        "rainfall_mm": 2200,
        "distance_to_road_km": 2.1,
        "distance_to_water_km": 0.5,
        "distance_to_hospital_km": 15.0,
        "latitude": 30.4597,
        "longitude": 78.0792
    },
    {
        "id": "hab_2",
        "name": "Rajpur Hills Hamlet",
        "district": "Mussoorie",
        "population": 950,
        "hazard_type": "Landslide",
        "historical_incidents": 3,
        "slope_degree": 27.5,
        "elevation_m": 1050,
        "rainfall_mm": 1950,
        "distance_to_road_km": 0.8,
        "distance_to_water_km": 0.2,
        "distance_to_hospital_km": 9.5,
        "latitude": 30.3950,
        "longitude": 78.0920
    },
    # Dehradun Valley Sector (Moderate Slopes & Flash Floods)
    {
        "id": "hab_3",
        "name": "Sahastradhara Valley Village",
        "district": "Dehradun",
        "population": 720,
        "hazard_type": "Flash Flood",
        "historical_incidents": 4,
        "slope_degree": 12.5,
        "elevation_m": 850,
        "rainfall_mm": 2100,
        "distance_to_road_km": 0.4,
        "distance_to_water_km": 0.05,
        "distance_to_hospital_km": 8.0,
        "latitude": 30.3820,
        "longitude": 78.1310
    },
    {
        "id": "hab_4",
        "name": "Kalsi Sloped Hamlet",
        "district": "Dehradun",
        "population": 850,
        "hazard_type": "Landslide",
        "historical_incidents": 2,
        "slope_degree": 23.0,
        "elevation_m": 650,
        "rainfall_mm": 1800,
        "distance_to_road_km": 3.5,
        "distance_to_water_km": 1.5,
        "distance_to_hospital_km": 18.0,
        "latitude": 30.5300,
        "longitude": 77.8500
    },
    {
        "id": "hab_6",
        "name": "Vikasnagar Lowland Village",
        "district": "Dehradun",
        "population": 1200,
        "hazard_type": "Flood",
        "historical_incidents": 1,
        "slope_degree": 2.0,
        "elevation_m": 450,
        "rainfall_mm": 1650,
        "distance_to_road_km": 0.5,
        "distance_to_water_km": 0.3,
        "distance_to_hospital_km": 6.0,
        "latitude": 30.4950,
        "longitude": 77.8020
    },
    # Rishikesh Sector (Riverbed Flooding)
    {
        "id": "hab_5",
        "name": "Rishikesh Ganga Floodbed",
        "district": "Rishikesh",
        "population": 1650,
        "hazard_type": "Flood",
        "historical_incidents": 6,
        "slope_degree": 1.5,
        "elevation_m": 340,
        "rainfall_mm": 2000,
        "distance_to_road_km": 0.2,
        "distance_to_water_km": 0.08,
        "distance_to_hospital_km": 4.5,
        "latitude": 30.1050,
        "longitude": 78.2980
    }
]

SAFE_SITES = [
    {
        "id": "site_1",
        "name": "Raipur Highland Safe Center",
        "district": "Dehradun",
        "latitude": 30.3050,
        "longitude": 78.0900,
        "total_area_sqm": 35000,
        "max_capacity_persons": 3000,
        "current_occupancy": 0,
        "slope_degree": 2.5,
        "distance_to_road_km": 0.15,
        "distance_to_water_km": 0.3,
        "distance_to_hospital_km": 2.5,
        "infrastructure_rating": 4.7
    },
    {
        "id": "site_2",
        "name": "Dehradun Cantt Safe Zone",
        "district": "Dehradun",
        "latitude": 30.3420,
        "longitude": 77.9950,
        "total_area_sqm": 50000,
        "max_capacity_persons": 4500,
        "current_occupancy": 0,
        "slope_degree": 1.8,
        "distance_to_road_km": 0.1,
        "distance_to_water_km": 0.4,
        "distance_to_hospital_km": 1.8,
        "infrastructure_rating": 4.9
    },
    {
        "id": "site_3",
        "name": "Doiwala Resettlement Hub",
        "district": "Rishikesh",
        "latitude": 30.1820,
        "longitude": 78.1120,
        "total_area_sqm": 28000,
        "max_capacity_persons": 2500,
        "current_occupancy": 0,
        "slope_degree": 2.0,
        "distance_to_road_km": 0.25,
        "distance_to_water_km": 0.2,
        "distance_to_hospital_km": 3.8,
        "infrastructure_rating": 4.1
    }
]

HAZARD_ZONES_GEOJSON = {
    "type": "FeatureCollection",
    "features": [
        # Mussoorie Landslide Susceptibility Corridor (Red)
        {
            "type": "Feature",
            "properties": {
                "id": "zone_red_mussoorie",
                "hazard_type": "Landslide",
                "risk_level": "Red",
                "district": "Mussoorie",
                "severity_index": 0.91,
                "description": "Critical landslide vulnerability zone on steep slopes near Mussoorie & Rajpur."
            },
            "geometry": {
                "type": "Polygon",
                "coordinates": [[
                    [78.050, 30.480],
                    [78.120, 30.480],
                    [78.120, 30.380],
                    [78.050, 30.380],
                    [78.050, 30.480]
                ]]
            }
        },
        # Sahastradhara Flash Flood Zone (Yellow)
        {
            "type": "Feature",
            "properties": {
                "id": "zone_yellow_sahastradhara",
                "hazard_type": "Flash Flood",
                "risk_level": "Yellow",
                "district": "Dehradun",
                "severity_index": 0.62,
                "description": "Moderate flooding zone along Sahastradhara stream channel during cloudbursts."
            },
            "geometry": {
                "type": "Polygon",
                "coordinates": [[
                    [78.100, 30.410],
                    [78.160, 30.410],
                    [78.160, 30.350],
                    [78.100, 30.350],
                    [78.100, 30.410]
                ]]
            }
        },
        # Rishikesh River Ganga Flood Corridor (Red)
        {
            "type": "Feature",
            "properties": {
                "id": "zone_red_ganga",
                "hazard_type": "Flood",
                "risk_level": "Red",
                "district": "Rishikesh",
                "severity_index": 0.88,
                "description": "Active inundation plane near Ganga river banks in Rishikesh during monsoon discharge."
            },
            "geometry": {
                "type": "Polygon",
                "coordinates": [[
                    [78.260, 30.130],
                    [78.330, 30.130],
                    [78.330, 30.070],
                    [78.260, 30.070],
                    [78.260, 30.130]
                ]]
            }
        }
    ]
}
