import numpy as np
from sklearn.ensemble import RandomForestClassifier

class HazardPredictor:
    def __init__(self):
        # We will train the Random Forest classifier on imported/simulated data patterns
        self.model = RandomForestClassifier(n_estimators=50, random_state=42)
        self.lulc_mapping = {
            "Dense Forest": 0,
            "Forest Cover": 0,
            "Agriculture": 1,
            "Agricultural Land": 1,
            "Grassland": 2,
            "Built-up": 3,
            "Barren Land": 4
        }
        self._train_initial_model()

    def _train_initial_model(self):
        # Generate representative synthetic training data for India's disasters
        # Features: [hazard_type_encoded, slope_degree, elevation_m, rainfall_mm, historical_incidents, land_use_encoded]
        # Hazard Type Encoded: 0 = Landslide, 1 = Flood, 2 = Coastal Erosion
        np.random.seed(42)
        X = []
        y = []

        # Generate Landslide data (100 samples)
        for _ in range(100):
            slope = np.random.uniform(5, 45)
            elevation = np.random.uniform(200, 2500)
            rainfall = np.random.uniform(1500, 4500)
            incidents = np.random.randint(0, 8)
            # Land use: 0 = Forest, 1 = Agri, 2 = Grass, 3 = Built-up, 4 = Barren
            lulc = np.random.choice([0, 1, 2, 3, 4], p=[0.3, 0.2, 0.2, 0.1, 0.2])
            
            # Risk logic: steep slopes, high rainfall, past incidents, and lack of forest cover (e.g. barren or built-up)
            # Forest (0) stabilizes, Barren (4) destabilizes
            risk_score = (slope / 45.0) * 0.4 + (rainfall / 4500.0) * 0.3 + (incidents / 8.0) * 0.2 + (lulc / 4.0) * 0.1
            
            if risk_score > 0.65 or incidents > 4:
                label = 2  # Red (High)
            elif risk_score > 0.40 or incidents >= 1:
                label = 1  # Yellow (Moderate)
            else:
                label = 0  # Green (Low)
                
            X.append([0, slope, elevation, rainfall, incidents, lulc])
            y.append(label)

        # Generate Flood data (100 samples)
        for _ in range(100):
            slope = np.random.uniform(0, 10)
            elevation = np.random.uniform(-5, 1000)
            rainfall = np.random.uniform(1200, 4000)
            incidents = np.random.randint(0, 10)
            lulc = np.random.choice([0, 1, 2, 3, 4], p=[0.1, 0.3, 0.1, 0.4, 0.1])
            
            # Risk logic: low elevation, high rainfall, high built-up LULC (increased runoff)
            # Built-up (3) increases flood risk
            risk_score = (max(0, 1000 - elevation) / 1000.0) * 0.4 + (rainfall / 4000.0) * 0.3 + (incidents / 10.0) * 0.2 + (1.0 if lulc == 3 else 0.0) * 0.1
            
            if risk_score > 0.60 or incidents > 4:
                label = 2  # Red (High)
            elif risk_score > 0.35 or incidents >= 1:
                label = 1  # Yellow (Moderate)
            else:
                label = 0  # Green (Low)
                
            X.append([1, slope, elevation, rainfall, incidents, lulc])
            y.append(label)

        # Generate Coastal Erosion data (100 samples)
        for _ in range(100):
            slope = np.random.uniform(0, 8)
            elevation = np.random.uniform(0, 15)
            rainfall = np.random.uniform(1000, 3500)
            incidents = np.random.randint(0, 6)
            lulc = np.random.choice([0, 1, 2, 3, 4], p=[0.2, 0.3, 0.1, 0.3, 0.1])
            
            # Risk logic: coastal line (very low elevation, right on shore, some rainfall trigger)
            if elevation < 3 and incidents > 2:
                label = 2  # Red
            elif elevation < 8 or incidents >= 1:
                label = 1  # Yellow
            else:
                label = 0  # Green

            X.append([2, slope, elevation, rainfall, incidents, lulc])
            y.append(label)

        X = np.array(X)
        y = np.array(y)
        self.model.fit(X, y)

    def predict_hazard_level(self, hazard_type_str, slope, elevation, rainfall, incidents, land_use_str="Agriculture", soil_moisture=None, seismic_risk_factor=0.0):
        # If no active hazard type, return low risk (Green) immediately
        if not hazard_type_str or hazard_type_str == "None":
            return {
                "risk_level": "Green",
                "severity_index": 0.0
            }
            
        # Map string to numeric category
        mapping = {"Landslide": 0, "Flood": 1, "Coastal Erosion": 2}
        hz_type = mapping.get(hazard_type_str, 0)
        
        # Decode LULC
        lulc_val = self.lulc_mapping.get(land_use_str, 1) # Default to Agriculture (1)
        
        features = np.array([[hz_type, slope, elevation, rainfall, incidents, lulc_val]])
        prediction = self.model.predict(features)[0]
        probabilities = self.model.predict_proba(features)[0]
        
        # Risk output mappings
        risk_labels = {0: "Green", 1: "Yellow", 2: "Red"}
        risk_level = risk_labels[prediction]
        severity_index = float(probabilities[prediction])

        # 1. Physical soil moisture pore-pressure factor
        # In mountainous silt/clay loams, volumetric water content > 0.35 indicates high saturation (approaching field capacity).
        if soil_moisture is not None and soil_moisture > 0.35:
            saturation_boost = min(0.25, (soil_moisture - 0.35) * 2.0)
            severity_index = min(1.0, severity_index + saturation_boost)
            if severity_index >= 0.60 and risk_level == "Yellow":
                risk_level = "Red"
            elif severity_index >= 0.38 and risk_level == "Green":
                risk_level = "Yellow"

        # 2. Seismic shaking and fault line destabilization factor
        if seismic_risk_factor > 0.0:
            severity_index = min(1.0, severity_index + seismic_risk_factor)
            if severity_index >= 0.60 and risk_level == "Yellow":
                risk_level = "Red"
            elif severity_index >= 0.38 and risk_level == "Green":
                risk_level = "Yellow"
        
        return {
            "risk_level": risk_level,
            "severity_index": round(severity_index, 2)
        }

# Global predictor instance
predictor = HazardPredictor()
if __name__ == "__main__":
    res = predictor.predict_hazard_level("Landslide", 32.0, 800, 3200, 4, "Barren Land", soil_moisture=0.42, seismic_risk_factor=0.15)
    print("Prediction Test with Soil & Seismic Factors:", res)

