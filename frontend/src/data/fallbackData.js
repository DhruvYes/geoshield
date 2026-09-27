// Resilient client-side fallback data and engines for GeoShield

export const FALLBACK_HAZARD_ZONES = {
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "id": "zone_real_1",
        "hazard_type": "Landslide",
        "risk_level": "Red",
        "district": "Mussoorie",
        "severity_index": 0.96,
        "description": "High Landslide Vulnerability Corridor (Mussoorie-Landour Ridgeline)"
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [78.11105, 30.462], [78.11055, 30.46638], [78.10907, 30.47059],
            [78.10666, 30.47448], [78.10342, 30.47788], [78.09947, 30.48067],
            [78.09497, 30.48275], [78.09008, 30.48403], [78.085, 30.48446],
            [78.07992, 30.48403], [78.07503, 30.48275], [78.07053, 30.48067],
            [78.06658, 30.47788], [78.06334, 30.47448], [78.06093, 30.47059],
            [78.05945, 30.46638], [78.05895, 30.462], [78.05945, 30.45762],
            [78.06093, 30.45341], [78.06334, 30.44952], [78.06658, 30.44612],
            [78.07053, 30.44333], [78.07503, 30.44125], [78.07992, 30.43997],
            [78.085, 30.43954], [78.09008, 30.43997], [78.09497, 30.44125],
            [78.09947, 30.44333], [78.10342, 30.44612], [78.10666, 30.44952],
            [78.10907, 30.45341], [78.11055, 30.45762], [78.11105, 30.462]
          ]
        ]
      }
    },
    {
      "type": "Feature",
      "properties": {
        "id": "zone_real_2",
        "hazard_type": "Landslide",
        "risk_level": "Red",
        "district": "Dehradun",
        "severity_index": 0.92,
        "description": "Critical Hazard Zone (Maldevta Cloudburst & Landslide Slide area)"
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [78.14374, 30.355], [78.14338, 30.35815], [78.14231, 30.36119],
            [78.14058, 30.36398], [78.13825, 30.36643], [78.13541, 30.36844],
            [78.13217, 30.36994], [78.12866, 30.37086], [78.125, 30.37117],
            [78.12134, 30.37086], [78.11783, 30.36994], [78.11459, 30.36844],
            [78.11175, 30.36643], [78.10942, 30.36398], [78.10769, 30.36119],
            [78.10662, 30.35815], [78.10626, 30.355], [78.10662, 30.35185],
            [78.10769, 30.34881], [78.10942, 30.34602], [78.11175, 30.34357],
            [78.11459, 30.34156], [78.11783, 30.34006], [78.12134, 30.33914],
            [78.125, 30.33883], [78.12866, 30.33914], [78.13217, 30.34006],
            [78.13541, 30.34156], [78.13825, 30.34357], [78.14058, 30.34602],
            [78.14231, 30.34881], [78.14338, 30.35185], [78.14374, 30.355]
          ]
        ]
      }
    },
    {
      "type": "Feature",
      "properties": {
        "id": "zone_real_3",
        "hazard_type": "Flood",
        "risk_level": "Yellow",
        "district": "Rishikesh",
        "severity_index": 0.7,
        "description": "Active Flood Risk Basin (Rishikesh Ganga River Channel)"
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [78.31477, 30.1], [78.31437, 30.10351], [78.31319, 30.10688],
            [78.31127, 30.10998], [78.30868, 30.1127], [78.30554, 30.11494],
            [78.30195, 30.1166], [78.29805, 30.11762], [78.294, 30.11797],
            [78.28995, 30.11762], [78.28605, 30.1166], [78.28246, 30.11494],
            [78.27932, 30.1127], [78.27673, 30.10998], [78.27481, 30.10688],
            [78.27363, 30.10351], [78.27323, 30.1], [78.27363, 30.09649],
            [78.27481, 30.09312], [78.27673, 30.09002], [78.27932, 30.0873],
            [78.28246, 30.08506], [78.28605, 30.0834], [78.28995, 30.08238],
            [78.294, 30.08203], [78.29805, 30.08238], [78.30195, 30.0834],
            [78.30554, 30.08506], [78.30868, 30.0873], [78.31127, 30.09002],
            [78.31319, 30.09312], [78.31437, 30.09649], [78.31477, 30.1]
          ]
        ]
      }
    }
  ]
};

export const FALLBACK_HABITATIONS = [
  {
    id: "hab_real_1",
    name: "Dehradun Center (Clock Tower)",
    district: "Dehradun",
    population: 1800,
    hazard_type: "None",
    historical_incidents: 0,
    slope_degree: 0.47,
    elevation_m: 672.0,
    rainfall_mm: 522.22,
    distance_to_road_km: 0.08,
    distance_to_water_km: 0.7,
    distance_to_hospital_km: 0.42,
    latitude: 30.3244,
    longitude: 78.0411,
    land_use: "Built-up",
    social_vulnerability_index: 0.35,
    risk_level: "Green",
    severity_index: 0.12,
    evacuation_priority_score: 1.4,
    priority_rank: 10,
    assigned_safe_site: {
      site_id: "site_real_1",
      site_name: "Doon University Ground",
      distance_km: 5.4,
      transport_mode: "Vehicular Route",
      estimated_evacuation_min: 15
    }
  },
  {
    id: "hab_real_2",
    name: "Mussoorie Town (Mall Road)",
    district: "Mussoorie",
    population: 1800,
    hazard_type: "Landslide",
    historical_incidents: 40,
    slope_degree: 26.78,
    elevation_m: 1954.0,
    rainfall_mm: 430.75,
    distance_to_road_km: 0.46,
    distance_to_water_km: 2.19,
    distance_to_hospital_km: 0.52,
    latitude: 30.4598,
    longitude: 78.0772,
    land_use: "Barren Land",
    social_vulnerability_index: 0.35,
    risk_level: "Red",
    severity_index: 0.96,
    evacuation_priority_score: 9.4,
    priority_rank: 1,
    assigned_safe_site: {
      site_id: "site_real_2",
      site_name: "Mussoorie Sports Complex",
      distance_km: 0.8,
      transport_mode: "Pedestrian / 4x4",
      estimated_evacuation_min: 10
    }
  },
  {
    id: "hab_real_3",
    name: "Landour Cantonment",
    district: "Mussoorie",
    population: 1800,
    hazard_type: "Landslide",
    historical_incidents: 16,
    slope_degree: 26.42,
    elevation_m: 2168.0,
    rainfall_mm: 430.75,
    distance_to_road_km: 1.17,
    distance_to_water_km: 1.44,
    distance_to_hospital_km: 1.0,
    latitude: 30.468,
    longitude: 78.095,
    land_use: "Barren Land",
    social_vulnerability_index: 0.35,
    risk_level: "Red",
    severity_index: 0.94,
    evacuation_priority_score: 8.9,
    priority_rank: 2,
    assigned_safe_site: {
      site_id: "site_real_2",
      site_name: "Mussoorie Sports Complex",
      distance_km: 2.4,
      transport_mode: "Pedestrian / 4x4",
      estimated_evacuation_min: 25
    }
  },
  {
    id: "hab_real_4",
    name: "Dhanaulti Hamlet",
    district: "Mussoorie",
    population: 1800,
    hazard_type: "Landslide",
    historical_incidents: 12,
    slope_degree: 29.01,
    elevation_m: 1973.0,
    rainfall_mm: 316.45,
    distance_to_road_km: 4.15,
    distance_to_water_km: 3.44,
    distance_to_hospital_km: 7.12,
    latitude: 30.418,
    longitude: 78.229,
    land_use: "Barren Land",
    social_vulnerability_index: 0.35,
    risk_level: "Orange",
    severity_index: 0.78,
    evacuation_priority_score: 7.8,
    priority_rank: 4,
    assigned_safe_site: {
      site_id: "site_real_2",
      site_name: "Mussoorie Sports Complex",
      distance_km: 15.1,
      transport_mode: "Vehicular Route",
      estimated_evacuation_min: 45
    }
  },
  {
    id: "hab_real_5",
    name: "Sahastradhara Hamlet",
    district: "Dehradun",
    population: 1800,
    hazard_type: "Landslide",
    historical_incidents: 32,
    slope_degree: 7.13,
    elevation_m: 864.0,
    rainfall_mm: 316.45,
    distance_to_road_km: 0.02,
    distance_to_water_km: 1.27,
    distance_to_hospital_km: 4.15,
    latitude: 30.3872,
    longitude: 78.1315,
    land_use: "Built-up",
    social_vulnerability_index: 0.35,
    risk_level: "Orange",
    severity_index: 0.72,
    evacuation_priority_score: 7.1,
    priority_rank: 5,
    assigned_safe_site: {
      site_id: "site_real_4",
      site_name: "Raipur Govt Inter College",
      distance_km: 9.6,
      transport_mode: "Vehicular Route",
      estimated_evacuation_min: 25
    }
  },
  {
    id: "hab_real_6",
    name: "Rishikesh (Triveni Ghat)",
    district: "Rishikesh",
    population: 1800,
    hazard_type: "Flood",
    historical_incidents: 0,
    slope_degree: 1.89,
    elevation_m: 356.0,
    rainfall_mm: 371.44,
    distance_to_road_km: 0.77,
    distance_to_water_km: 2.1,
    distance_to_hospital_km: 0.59,
    latitude: 30.103,
    longitude: 78.294,
    land_use: "Agriculture",
    social_vulnerability_index: 0.35,
    risk_level: "Yellow",
    severity_index: 0.58,
    evacuation_priority_score: 5.6,
    priority_rank: 7,
    assigned_safe_site: {
      site_id: "site_real_3",
      site_name: "IDPL Community Hall Rishikesh",
      distance_km: 2.1,
      transport_mode: "Vehicular Route",
      estimated_evacuation_min: 10
    }
  },
  {
    id: "hab_real_7",
    name: "Raipur Suburb (Doon Valley)",
    district: "Dehradun",
    population: 1800,
    hazard_type: "Flood",
    historical_incidents: 2,
    slope_degree: 0.71,
    elevation_m: 672.0,
    rainfall_mm: 522.22,
    distance_to_road_km: 0.73,
    distance_to_water_km: 1.81,
    distance_to_hospital_km: 2.99,
    latitude: 30.309,
    longitude: 78.092,
    land_use: "Agriculture",
    social_vulnerability_index: 0.35,
    risk_level: "Yellow",
    severity_index: 0.54,
    evacuation_priority_score: 5.2,
    priority_rank: 8,
    assigned_safe_site: {
      site_id: "site_real_4",
      site_name: "Raipur Govt Inter College",
      distance_km: 0.3,
      transport_mode: "Pedestrian",
      estimated_evacuation_min: 5
    }
  },
  {
    id: "hab_real_8",
    name: "Maldevta Hamlet",
    district: "Dehradun",
    population: 1800,
    hazard_type: "Landslide",
    historical_incidents: 12,
    slope_degree: 16.38,
    elevation_m: 1149.0,
    rainfall_mm: 522.22,
    distance_to_road_km: 0.9,
    distance_to_water_km: 1.12,
    distance_to_hospital_km: 4.45,
    latitude: 30.355,
    longitude: 78.125,
    land_use: "Agriculture",
    social_vulnerability_index: 0.35,
    risk_level: "Red",
    severity_index: 0.92,
    evacuation_priority_score: 8.8,
    priority_rank: 3,
    assigned_safe_site: {
      site_id: "site_real_4",
      site_name: "Raipur Govt Inter College",
      distance_km: 6.2,
      transport_mode: "Vehicular Route",
      estimated_evacuation_min: 18
    }
  },
  {
    id: "hab_real_9",
    name: "Rani Pokhari Village",
    district: "Rishikesh",
    population: 1800,
    hazard_type: "Flood",
    historical_incidents: 3,
    slope_degree: 0.99,
    elevation_m: 543.0,
    rainfall_mm: 334.63,
    distance_to_road_km: 1.5,
    distance_to_water_km: 0.32,
    distance_to_hospital_km: 3.74,
    latitude: 30.174,
    longitude: 78.198,
    land_use: "Agriculture",
    social_vulnerability_index: 0.35,
    risk_level: "Orange",
    severity_index: 0.65,
    evacuation_priority_score: 6.4,
    priority_rank: 6,
    assigned_safe_site: {
      site_id: "site_real_3",
      site_name: "IDPL Community Hall Rishikesh",
      distance_km: 12.8,
      transport_mode: "Vehicular Route",
      estimated_evacuation_min: 30
    }
  },
  {
    id: "hab_real_10",
    name: "Chamba Town (Foothills)",
    district: "Dehradun",
    population: 1800,
    hazard_type: "Landslide",
    historical_incidents: 2,
    slope_degree: 19.83,
    elevation_m: 1496.0,
    rainfall_mm: 275.31,
    distance_to_road_km: 1.56,
    distance_to_water_km: 1.9,
    distance_to_hospital_km: 0.43,
    latitude: 30.3508,
    longitude: 78.3975,
    land_use: "Dense Forest",
    social_vulnerability_index: 0.35,
    risk_level: "Yellow",
    severity_index: 0.48,
    evacuation_priority_score: 4.8,
    priority_rank: 9,
    assigned_safe_site: {
      site_id: "site_real_4",
      site_name: "Raipur Govt Inter College",
      distance_km: 30.2,
      transport_mode: "Vehicular Route",
      estimated_evacuation_min: 60
    }
  }
];

export const FALLBACK_SAFE_SITES = [
  {
    id: "site_real_1",
    name: "Doon University Ground",
    district: "Dehradun",
    latitude: 30.278,
    longitude: 78.058,
    total_area_sqm: 50000,
    max_capacity_persons: 5000,
    slope_degree: 3.35,
    distance_to_road_km: 0.11,
    distance_to_water_km: 0.85,
    distance_to_hospital_km: 1.15,
    infrastructure_rating: 4.8,
    capacity_score: 0.92,
    current_occupancy: 450,
    capacity_status: "Adequate"
  },
  {
    id: "site_real_2",
    name: "Mussoorie Sports Complex",
    district: "Mussoorie",
    latitude: 30.455,
    longitude: 78.072,
    total_area_sqm: 12000,
    max_capacity_persons: 1200,
    slope_degree: 24.69,
    distance_to_road_km: 0.3,
    distance_to_water_km: 2.63,
    distance_to_hospital_km: 0.87,
    infrastructure_rating: 4.1,
    capacity_score: 0.74,
    current_occupancy: 780,
    capacity_status: "Moderate"
  },
  {
    id: "site_real_3",
    name: "IDPL Community Hall Rishikesh",
    district: "Rishikesh",
    latitude: 30.088,
    longitude: 78.282,
    total_area_sqm: 30000,
    max_capacity_persons: 3000,
    slope_degree: 1.24,
    distance_to_road_km: 0.57,
    distance_to_water_km: 0.37,
    distance_to_hospital_km: 0.85,
    infrastructure_rating: 4.3,
    capacity_score: 0.88,
    current_occupancy: 1200,
    capacity_status: "Adequate"
  },
  {
    id: "site_real_4",
    name: "Raipur Govt Inter College",
    district: "Dehradun",
    latitude: 30.308,
    longitude: 78.093,
    total_area_sqm: 15000,
    max_capacity_persons: 1500,
    slope_degree: 2.19,
    distance_to_road_km: 0.62,
    distance_to_water_km: 1.73,
    distance_to_hospital_km: 3.12,
    infrastructure_rating: 4.2,
    capacity_score: 0.82,
    current_occupancy: 950,
    capacity_status: "Moderate"
  }
];

export const FALLBACK_ALERT_LOGS = [
  {
    id: "alert_1",
    timestamp: "2026-08-30 10:15",
    district: "Mussoorie",
    message: "URGENT: Red Zone threshold exceeded near Landour Cantonment. Landslide risk high. Evacuate to Mussoorie Sports Complex.",
    recipients: "Dehradun District Collector, SDRF Uttarakhand, Local Emergency Services",
    status: "Delivered"
  },
  {
    id: "alert_2",
    timestamp: "2026-08-29 14:30",
    district: "Rishikesh",
    message: "WARNING: Water levels in Ganga River approaching the danger mark at Rishikesh. Short-term relocation advised for lower embankments.",
    recipients: "Rishikesh Tahsildar, Ganga Control Room, SDRF",
    status: "Delivered"
  },
  {
    id: "alert_3",
    timestamp: "2026-08-28 09:00",
    district: "Dehradun",
    message: "ADVISORY: Moderate rainfall forecast in Doon Valley for next 48 hours. Vulnerable habitations placed on yellow watch.",
    recipients: "State Disaster Management Authority, District Control Room",
    status: "Delivered"
  }
];

export const FALLBACK_EARTHQUAKES = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      id: "eq_mock_1",
      properties: {
        mag: 3.4,
        place: "12 km NE of Uttarkashi, Uttarakhand",
        time: Date.now() - 3600000 * 4,
        title: "M 3.4 - 12 km NE of Uttarkashi"
      },
      geometry: {
        type: "Point",
        coordinates: [78.52, 30.81, 10.0]
      }
    },
    {
      type: "Feature",
      id: "eq_mock_2",
      properties: {
        mag: 2.8,
        place: "8 km S of Chamoli, Uttarakhand",
        time: Date.now() - 3600000 * 18,
        title: "M 2.8 - 8 km S of Chamoli"
      },
      geometry: {
        type: "Point",
        coordinates: [79.35, 30.40, 15.0]
      }
    }
  ]
};

export function calculateFallbackCapacity(weights = {}) {
  const normWeights = {
    slope: weights.slope ?? 0.2,
    distance_road: weights.distance_road ?? 0.2,
    distance_water: weights.distance_water ?? 0.2,
    distance_hospital: weights.distance_hospital ?? 0.2,
    infrastructure: weights.infrastructure ?? 0.2
  };
  
  return FALLBACK_SAFE_SITES.map(site => {
    const s_score = Math.max(0.0, 1.0 - (site.slope_degree / 15.0));
    const r_score = Math.max(0.0, 1.0 - (site.distance_to_road_km / 5.0));
    const w_score = Math.max(0.0, 1.0 - (site.distance_to_water_km / 2.0));
    const h_score = Math.max(0.0, 1.0 - (site.distance_to_hospital_km / 10.0));
    const i_score = (site.infrastructure_rating - 1.0) / 4.0;

    const total_score = Number((
      s_score * normWeights.slope +
      r_score * normWeights.distance_road +
      w_score * normWeights.distance_water +
      h_score * normWeights.distance_hospital +
      i_score * normWeights.infrastructure
    ).toFixed(3));

    return {
      ...site,
      capacity_score: total_score
    };
  });
}
