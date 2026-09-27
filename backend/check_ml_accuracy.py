import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.ensemble import RandomForestClassifier

def evaluate_model_accuracy():
    print("==============================================================")
    # 1. Re-generate representative synthetic training data for India's disasters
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
        lulc = np.random.choice([0, 1, 2, 3, 4], p=[0.3, 0.2, 0.2, 0.1, 0.2])
        
        # Risk logic: steep slopes, high rainfall, past incidents, and lack of forest cover (e.g. barren or built-up)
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

    # 2. Split dataset into Train (80%) and Test (20%)
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.20, random_state=42)

    # 3. Train the model
    clf = RandomForestClassifier(n_estimators=50, random_state=42)
    clf.fit(X_train, y_train)

    # 4. Predict on Test data
    y_pred = clf.predict(X_test)

    # 5. Output metrics
    print(f"Total training samples: {X_train.shape[0]}")
    print(f"Total test/validation samples: {X_test.shape[0]}")
    print("--------------------------------------------------------------")
    print(f"Overall Model Accuracy: {clf.score(X_test, y_test) * 100:.2f}%")
    print("--------------------------------------------------------------")
    print("Classification Report:")
    target_names = ['Green (Low Risk)', 'Yellow (Moderate Risk)', 'Red (High Risk)']
    print(classification_report(y_test, y_pred, target_names=target_names))
    print("--------------------------------------------------------------")
    print("Confusion Matrix:")
    print(confusion_matrix(y_test, y_pred))
    print("==============================================================")

if __name__ == "__main__":
    evaluate_model_accuracy()
