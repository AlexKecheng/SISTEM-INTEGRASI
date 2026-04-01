from flask import Flask, jsonify, send_from_directory, request
import json
import math
import os

app = Flask(__name__, static_folder='.', static_url_path='')

# Mendapatkan path absolut ke direktori tempat file ini berada
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

def load_config():
    with open(os.path.join(BASE_DIR, 'data_config.json'), 'r') as f:
        return json.load(f)

def calculate_distance(lat1, lon1, lat2, lon2):
    # Rumus Haversine untuk menghitung jarak koordinat dalam meter
    R = 6371000 
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi/2)**2 + math.cos(phi1)*math.cos(phi2)*math.sin(dlambda/2)**2
    return 2 * R * math.atan2(math.sqrt(a), math.sqrt(1-a))

def process_threat(target_lat, target_lng):
    config = load_config()
    center = config['environment']['center_point']
    dist = calculate_distance(target_lat, target_lng, center[0], center[1])
    
    print(f"--- Garuda Eye Analysis ---")
    print(f"Target Distance: {dist/1000:.2f} km")
    
    if dist <= config['ranges']['WEAPON_MISSILE']:
        print("Status: WITHIN MISSILE RANGE - READY TO ENGAGE")
    elif dist <= config['ranges']['RADAR_EW']:
        print("Status: DETECTED BY EW RADAR")
    
    status = "OUTSIDE DEFENSE PERIMETER"
    if dist <= config['ranges']['WEAPON_MISSILE']:
        status = "WITHIN MISSILE RANGE - READY TO ENGAGE"
    elif dist <= config['ranges']['RADAR_EW']:
        status = "DETECTED BY EW RADAR"
        
    return {"distance_km": round(dist/1000, 2), "status": status}

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/api/analyze', methods=['POST'])
def analyze_threat():
    data = request.json
    result = process_threat(data['lat'], data['lng'])
    return jsonify(result)

@app.route('/api/config')
def get_config():
    return jsonify(load_config())

if __name__ == "__main__":
    # Gunakan port dari environment variable jika tersedia (untuk deployment)
    # host='0.0.0.0' mengizinkan akses dari perangkat lain dalam jaringan/internet
    port = int(os.environ.get("PORT", 5000))
    app.run(debug=True, host='0.0.0.0', port=port)