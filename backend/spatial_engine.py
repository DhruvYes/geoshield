import math

def haversine_distance(lat1, lon1, lat2, lon2):
    """
    Calculate the great circle distance between two points 
    on the earth (specified in decimal degrees) in kilometers.
    """
    # Convert decimal degrees to radians
    lat1, lon1, lat2, lon2 = map(math.radians, [lat1, lon1, lat2, lon2])

    # Haversine formula
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon/2)**2
    c = 2 * math.asin(math.sqrt(a))
    r = 6371 # Radius of earth in kilometers. Use 3956 for miles
    return c * r

def calculate_carrying_capacity(sites, weights=None):
    """
    Normalize metrics and score safe relocation sites based on adjustable weights.
    Weights keys: slope, distance_road, distance_water, distance_hospital, infrastructure
    """
    if weights is None:
        weights = {
            "slope": 0.20,
            "distance_road": 0.20,
            "distance_water": 0.20,
            "distance_hospital": 0.20,
            "infrastructure": 0.20
        }

    # Normalize weights to sum to 1.0 just in case
    total_w = sum(weights.values())
    if total_w > 0:
        norm_weights = {k: v / total_w for k, v in weights.items()}
    else:
        norm_weights = {k: 0.20 for k in weights}

    scored_sites = []
    for site in sites:
        # 1. Slope (Flatter is better, slope <= 15 is standard. Range 0 to 15 deg)
        # Normalization: 1.0 at 0 slope, 0.0 at 15+ slope
        s_score = max(0.0, 1.0 - (site["slope_degree"] / 15.0))

        # 2. Distance to Main Road (Closer is better. Range 0 to 5 km)
        # Normalization: 1.0 at 0 km, 0.0 at 5+ km
        r_score = max(0.0, 1.0 - (site["distance_to_road_km"] / 5.0))

        # 3. Distance to Water (Closer is better. Range 0 to 2 km)
        # Normalization: 1.0 at 0 km, 0.0 at 2+ km
        w_score = max(0.0, 1.0 - (site["distance_to_water_km"] / 2.0))

        # 4. Distance to Hospital (Closer is better. Range 0 to 10 km)
        # Normalization: 1.0 at 0 km, 0.0 at 10+ km
        h_score = max(0.0, 1.0 - (site["distance_to_hospital_km"] / 10.0))

        # 5. Existing Infrastructure (Higher is better. Range 1 to 5)
        # Normalization: (Rating - 1) / 4
        i_score = (site["infrastructure_rating"] - 1.0) / 4.0

        # Composite score calculation
        total_score = (
            s_score * norm_weights["slope"] +
            r_score * norm_weights["distance_road"] +
            w_score * norm_weights["distance_water"] +
            h_score * norm_weights["distance_hospital"] +
            i_score * norm_weights["infrastructure"]
        )

        site_info = site.copy()
        site_info["carrying_capacity_score"] = round(total_score * 100, 2)
        site_info["metrics"] = {
            "slope_normalized": round(s_score, 2),
            "road_normalized": round(r_score, 2),
            "water_normalized": round(w_score, 2),
            "hospital_normalized": round(h_score, 2),
            "infrastructure_normalized": round(i_score, 2)
        }
        scored_sites.append(site_info)

    # Sort by carrying capacity score descending
    scored_sites.sort(key=lambda x: x["carrying_capacity_score"], reverse=True)
    return scored_sites

def prioritize_habitations(habitations, ml_results):
    """
    Apply AHP (Analytic Hierarchy Process) to combine hazard risk (from ML),
    population density, history of disasters, and socio-economic vulnerability (SECC)
    to evaluate relocation priority.
    """
    prioritized_list = []
    
    # Weight factors:
    # 0.40: Hazard Risk Severity
    # 0.20: Population Risk Factor
    # 0.20: Disaster Recurrence Frequency
    # 0.20: Socio-Economic Vulnerability (SECC Index)
    
    for hab in habitations:
        ml_res = ml_results.get(hab["id"], {"risk_level": "Green", "severity_index": 0.1})
        
        # Hazard severity index from RF model (0.0 to 1.0)
        h_factor = ml_res["severity_index"]
        
        # Population risk index (normalized to max population in list e.g., 2500)
        p_factor = min(1.0, hab["population"] / 2500.0)
        
        # Historical frequency risk index (normalized to max 8 incidents)
        f_factor = min(1.0, hab["historical_incidents"] / 8.0)
        
        # Socio-economic vulnerability factor (0.0 to 1.0, from Census/SECC data)
        svi_factor = hab.get("social_vulnerability_index", 0.30)
        
        # AHP Score
        ahp_score = (h_factor * 0.40 + p_factor * 0.20 + f_factor * 0.20 + svi_factor * 0.20) * 100
        ahp_score = round(ahp_score, 2)
        
        # Priority mapping
        if ahp_score >= 68:
            priority = "Immediate"
        elif ahp_score >= 42:
            priority = "Short-term"
        else:
            priority = "Medium-term"
            
        hab_info = hab.copy()
        hab_info["vulnerability_score"] = ahp_score
        hab_info["relocation_priority"] = priority
        hab_info["predicted_risk_level"] = ml_res["risk_level"]
        prioritized_list.append(hab_info)
        
    # Sort by vulnerability score descending
    prioritized_list.sort(key=lambda x: x["vulnerability_score"], reverse=True)
    return prioritized_list
