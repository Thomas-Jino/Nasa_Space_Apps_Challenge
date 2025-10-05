from flask import Flask, request, jsonify
import random
from datetime import datetime
from functools import wraps

app = Flask(__name__)

# Manual CORS implementation
def add_cors_headers(response):
    """Add CORS headers to every response."""
    response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type'
    return response

@app.after_request
def after_request(response):
    return add_cors_headers(response)

@app.route('/api/risk-analysis', methods=['GET', 'OPTIONS'])
def analyze_risk_api():
    """API endpoint to handle the risk analysis request."""
    if request.method == 'OPTIONS':
        return add_cors_headers(jsonify({}))
    
    try:
        # Get latitude and longitude from URL parameters
        lat = float(request.args.get('lat'))
        lon = float(request.args.get('lon'))
        
        # Validate coordinate ranges
        if not (-90 <= lat <= 90) or not (-180 <= lon <= 180):
            return jsonify({
                "error": "Invalid coordinates: Latitude must be between -90 and 90, Longitude must be between -180 and 180"
            }), 400
            
    except (TypeError, ValueError):
        return jsonify({
            "error": "Invalid latitude or longitude provided. Please provide numeric values."
        }), 400

    # Get risk assessment data
    risk_data = get_risk_data(lat, lon)
    
    # Add timestamp and location info
    response_data = {
        "risk_assessments": risk_data,
        "location": {
            "latitude": lat,
            "longitude": lon
        },
        "timestamp": datetime.now().isoformat(),
        "version": "1.0.0"
    }
    
    return jsonify(response_data)

# --- Your existing risk zone data and functions ---
RISK_ZONES = {
    "SoCal_Wildfire": {
        "lat_range": (33.5, 35.0),
        "lon_range": (-119.0, -117.0),
        "risks": {
            "Wildfire": {"base_score": 75, "trend": "Increasing"},
            "Drought": {"base_score": 65, "trend": "Increasing"},
            "Flood": {"base_score": 40, "trend": "Stable"}
        }
    },
    "Miami_Flood": {
        "lat_range": (25.0, 26.5),
        "lon_range": (-81.0, -80.0),
        "risks": {
            "Wildfire": {"base_score": 30, "trend": "Stable"},
            "Drought": {"base_score": 45, "trend": "Decreasing"},
            "Flood": {"base_score": 80, "trend": "Increasing"}
        }
    },
    "Seattle_Moderate": {
        "lat_range": (47.0, 48.0),
        "lon_range": (-123.0, -122.0),
        "risks": {
            "Wildfire": {"base_score": 50, "trend": "Increasing"},
            "Drought": {"base_score": 40, "trend": "Stable"},
            "Flood": {"base_score": 55, "trend": "Stable"}
        }
    }
}

def determine_risk_level(score):
    """Determines the risk label based on the score."""
    if score >= 70:
        return "High"
    elif score >= 50:
        return "Moderate"
    else:
        return "Low"

def get_risk_data(lat, lon):
    """Simulates querying environmental data and calculating risk."""
    
    current_zone = None
    for zone_name, zone in RISK_ZONES.items():
        if (zone["lat_range"][0] <= lat <= zone["lat_range"][1] and
            zone["lon_range"][0] <= lon <= zone["lon_range"][1]):
            current_zone = zone
            break
            
    # Default data for locations outside the defined zones
    if not current_zone:
        base_risks = {
            "Wildfire": {"base_score": 45, "trend": "Stable"},
            "Drought": {"base_score": 45, "trend": "Stable"},
            "Flood": {"base_score": 45, "trend": "Stable"}
        }
    else:
        base_risks = current_zone["risks"]
        
    # Risk Calculation
    final_data = {}
    for risk_name, risk in base_risks.items():
        # Add small random variation
        dynamic_score = risk["base_score"] + random.randint(-5, 10) 
        
        # Ensure score is between 0-100
        final_score = max(0, min(100, dynamic_score))
        
        final_data[risk_name] = {
            "score": final_score,
            "level": determine_risk_level(final_score),
            "trend": risk["trend"],
            "confidence": random.randint(60, 90)
        }
        
    return final_data

@app.route('/health', methods=['GET', 'OPTIONS'])
def health_check():
    """Health check endpoint."""
    if request.method == 'OPTIONS':
        return add_cors_headers(jsonify({}))
    return jsonify({
        "status": "healthy",
        "service": "natural-disaster-risk-api",
        "timestamp": datetime.now().isoformat()
    })

@app.route('/', methods=['GET'])
def root():
    """Root endpoint with API information."""
    return jsonify({
        "message": "Natural Disaster Risk Assessment API",
        "endpoints": {
            "/api/risk-analysis": "GET - Get risk assessment for coordinates",
            "/health": "GET - Health check"
        },
        "usage": "Send GET requests to /api/risk-analysis?lat=34.05&lon=-118.25"
    })

if __name__ == '__main__':
    print("🌍 Natural Disaster Risk Assessment API Starting...")
    print("🚀 Server running on http://127.0.0.1:5000")
    print("💡 Test with: http://127.0.0.1:5000/api/risk-analysis?lat=34.05&lon=-118.25")
    
    app.run(debug=True, port=5000, host='127.0.0.1')