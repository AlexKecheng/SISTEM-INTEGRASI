async function initMap() {
    // Ambil konfigurasi dari server Python
    const response = await fetch('/api/config');
    const CONFIG_DATA = await response.json();

    const CONFIG = {
        ...CONFIG_DATA.ranges,
        CENTER: CONFIG_DATA.environment.center_point,
        ZONA_BAHAYA: CONFIG_DATA.environment.danger_zone_m
    };

    // 1. Inisialisasi Peta
    const map = L.map('map').setView(CONFIG.CENTER, 8);

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS'
    }).addTo(map);

    // 2. Lingkar Pertahanan
    L.circle(CONFIG.CENTER, {
        color: '#03dac6', weight: 1, fillOpacity: 0.05, radius: CONFIG.RADAR_EW
    }).addTo(map).bindTooltip("Jangkauan EW Radar");

    L.circle(CONFIG.CENTER, {
        color: 'orange', weight: 2, fillOpacity: 0.1, radius: CONFIG.WEAPON_MISSILE
    }).addTo(map).bindTooltip("Outer Layer: SAM Coverage");

    L.circle(CONFIG.CENTER, {
        color: 'red', weight: 3, fillOpacity: 0.3, radius: CONFIG.ZONA_BAHAYA
    }).addTo(map).bindTooltip("CRITICAL: DANGER ZONE");

    // 3. Marker Pusat
    L.marker(CONFIG.CENTER).addTo(map).bindPopup('<b>COMMAND CENTER IKN</b>').openPopup();

    // 4. KRI
    const shipIcon = L.divIcon({
        html: '<div style="font-size: 20px; filter: drop-shadow(0 0 3px #03dac6);">🚢</div>',
        className: 'ship-marker',
        iconSize: [25, 25]
    });

    const kri = L.marker([-1.55, 117.45], { icon: shipIcon }).addTo(map)
        .bindPopup('<b>KRI DIPONEGORO (365)</b>');

    const kriRadar = L.circle(kri.getLatLng(), {
        color: '#03dac6', weight: 1, fillOpacity: 0.1, radius: CONFIG.RADAR_KRI
    }).addTo(map);

    // Animasi Patroli
    const pointA = [-1.55, 117.45];
    const pointB = [-1.85, 117.85];
    let progress = 0;
    let direction = 1;
    const speed = 0.0003;

    function animatePatrol() {
        progress += speed * direction;
        if (progress >= 1 || progress <= 0) direction *= -1;

        const currentLat = pointA[0] + (pointB[0] - pointA[0]) * progress;
        const currentLng = pointA[1] + (pointB[1] - pointA[1]) * progress;
        const newPos = [currentLat, currentLng];

        kri.setLatLng(newPos);
        kriRadar.setLatLng(newPos);

        requestAnimationFrame(animatePatrol);
    }

    animatePatrol();
}

initMap();