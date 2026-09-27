import unittest
import numpy as np
from backend.spatial_engine import haversine_distance, calculate_carrying_capacity, prioritize_habitations
from backend.ml_engine import predictor

class TestGeoShieldBackend(unittest.TestCase):
    def test_haversine_distance(self):
        # Coordinates for Kalpetta (Wayanad) and Sulthan Bathery
        # Approximately 20.3 km apart
        dist = haversine_distance(11.6050, 76.0830, 11.6620, 76.2570)
        self.assertAlmostEqual(dist, 20.3, delta=0.5)

    def test_ml_prediction(self):
        # A habitation with high slope (32 deg), low elevation (800m), and heavy rain (3200mm)
        # should result in high hazard risk (Red) or moderate risk (Yellow)
        res = predictor.predict_hazard_level("Landslide", 32.0, 800, 3200, 4)
        self.assertIn(res["risk_level"], ["Red", "Yellow"])
        self.assertTrue(0.0 <= res["severity_index"] <= 1.0)

    def test_carrying_capacity_scoring(self):
        test_sites = [
            {
                "id": "test_site_1",
                "name": "Flat Accessible Hub",
                "slope_degree": 1.0,
                "distance_to_road_km": 0.1,
                "distance_to_water_km": 0.1,
                "distance_to_hospital_km": 0.5,
                "infrastructure_rating": 5.0
            },
            {
                "id": "test_site_2",
                "name": "Steep Isolated Hub",
                "slope_degree": 25.0, # Steep
                "distance_to_road_km": 8.0,  # Far
                "distance_to_water_km": 4.0,  # Far
                "distance_to_hospital_km": 15.0, # Far
                "infrastructure_rating": 1.0  # Poor
            }
        ]
        
        # Recalculate with uniform weights
        weights = {
            "slope": 0.2,
            "distance_road": 0.2,
            "distance_water": 0.2,
            "distance_hospital": 0.2,
            "infrastructure": 0.2
        }
        
        scored = calculate_carrying_capacity(test_sites, weights)
        
        # Flat Accessible Hub should score significantly higher than Steep Isolated Hub
        site1 = next(s for s in scored if s["id"] == "test_site_1")
        site2 = next(s for s in scored if s["id"] == "test_site_2")
        
        self.assertTrue(site1["carrying_capacity_score"] > site2["carrying_capacity_score"])
        self.assertEqual(site2["carrying_capacity_score"], 0.0) # Normalization values are capped at 0.0 for bad values

    def test_ahp_prioritization(self):
        test_habs = [
            {
                "id": "hab_critical",
                "name": "Valley Landslide Edge",
                "population": 1500,
                "historical_incidents": 5,
                "hazard_type": "Landslide",
                "slope_degree": 30.0,
                "elevation_m": 800,
                "rainfall_mm": 3500,
                "land_use": "Barren Land",
                "social_vulnerability_index": 0.85
            }
        ]
        
        # Mock ML result: High severity
        ml_results = {
            "hab_critical": {"risk_level": "Red", "severity_index": 0.9}
        }
        
        prioritized = prioritize_habitations(test_habs, ml_results)
        self.assertEqual(prioritized[0]["relocation_priority"], "Immediate")

    def test_soil_and_seismic_risk_boost(self):
        # Base moderate hazard prediction
        base_res = predictor.predict_hazard_level("Landslide", 25.0, 1200, 2000, 2, "Grassland")
        
        # High soil saturation (0.42 m3/m3) and nearby seismic event (0.15 factor)
        boosted_res = predictor.predict_hazard_level(
            "Landslide", 25.0, 1200, 2000, 2, "Grassland",
            soil_moisture=0.42, seismic_risk_factor=0.15
        )
        
        # Boosted severity index should be strictly greater than base
        self.assertGreater(boosted_res["severity_index"], base_res["severity_index"])

    def test_earthquake_endpoint(self):
        from backend.app import get_live_earthquakes
        eq_data = get_live_earthquakes()
        self.assertIn("type", eq_data)
        self.assertIn("features", eq_data)
        self.assertTrue(len(eq_data["features"]) >= 1)

if __name__ == "__main__":
    unittest.main()

