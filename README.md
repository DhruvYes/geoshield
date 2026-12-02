# GeoShield — AI & GIS Disaster Decision Support System

An end-to-end **AI + GIS Disaster Decision Support Platform** built for Uttarakhand (Dehradun / Himalayan hazard corridor, SIH 2026). GeoShield fuses multi-source terrain, census, historical landslide, rainfall climatology, and infrastructure data to predict disaster risk, prioritize habitation evacuations, and score safe resettlement sites.

---

## Key Capabilities

* **Multi-Source Geospatial Data Fusion (`raw_data/fuse_data.py`):**
  * **NASA SRTM 30m DEM (`.hgt`)** elevation and slope computation
  * **Census 2011 PCA** population and socio-economic vulnerability metrics
  * **Uttarakhand Landslide Records** & **IMD Rainfall Climatology (NetCDF)**
  * **OpenStreetMap Infrastructure** (`dehradun_infrastructure.geojson`) for roads, water sources, and hospitals
* **ML Hazard Classifier & Live Telemetry (`backend/ml_engine.py`, `backend/app.py`):**
  * `RandomForestClassifier` classifying **Landslide**, **Flood**, and **Coastal Erosion** risk levels (`Green`, `Yellow`, `Red`)
  * Geotechnical risk escalation driven by live **Open-Meteo** rainfall & multi-depth soil moisture (15-min in-memory TTL cache) and **USGS** seismic telemetry (`M >= 2.5` within 500 km, 20-min TTL cache) with fail-safe offline fallback
* **AHP Evacuation & MCDA Resettlement Engine (`backend/spatial_engine.py`):**
  * **Analytic Hierarchy Process (AHP)** evacuation prioritizer combining hazard severity, population density, disaster recurrence, and SECC socio-economic vulnerability
  * **Weighted Multi-Criteria Decision Analysis (MCDA)** scoring safe relocation sites across slope, road proximity, water access, hospital proximity, and infrastructure capacity
* **Interactive GIS Dashboard (`frontend/`):**
  * **React + Leaflet** dark-mode geospatial map (`MapView.jsx`)
  * Interactive carrying-capacity weight sliders (`Capacity.jsx`)
  * **Chart.js** risk & vulnerability analytics (`Analytics.jsx`)
  * Emergency alert dispatch & log history (`Alerts.jsx`)

---

## Tech Stack

* **Backend:** Python, Flask, Flask-CORS, Scikit-learn, Pandas, NumPy, Shapely, Gunicorn
* **Frontend:** React 19, Vite, Leaflet / React-Leaflet, Chart.js, Lucide Icons
* **Deployment:** `Dockerfile`, `Procfile`, `setup.bat`, `start.bat`

---

## Quick Start

### Windows (One-Click)
```bat
setup.bat
start.bat
```

### Manual Setup

**1. Backend**
```bash
pip install -r backend/requirements.txt
python -m backend.app
```

**2. Frontend**
```bash
cd frontend
npm install
npm run dev
```
