const map = L.map('map').setView([4.5709, -74.2973], 6);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 18,
}).addTo(map);

const latDisplay = document.getElementById('lat');
const lngDisplay = document.getElementById('lng');
const magValue = document.getElementById('mag-value');
const depthValue = document.getElementById('depth-value');
const magnitudeInput = document.getElementById('magnitude');
const depthInput = document.getElementById('depth');
const durationInput = document.getElementById('duration');
const simulateBtn = document.getElementById('simulate-btn');
const stopBtn = document.getElementById('stop-btn');

let epicentroMarker = null;
let epicentroCoords = null;
let simulationInterval = null;
let simulationTimeout = null;
let affectedAreaCircle = null;

function updateAffectedArea() {
    if (!epicentroCoords) return;

    if (affectedAreaCircle) {
        map.removeLayer(affectedAreaCircle);
    }
    
    const magnitude = parseFloat(magnitudeInput.value);
    const depth = parseFloat(depthInput.value);
    const lat = epicentroCoords.lat.toFixed(6);
    const lng = epicentroCoords.lng.toFixed(6);

    const baseRadius = Math.pow(10, magnitude) * 50;
    const depthFactor = Math.max(0.2, 1 - (depth / 1000));
    const affectedRadius = baseRadius * depthFactor;

    let fillColor, strokeColor, opacity;
    if (magnitude < 3) {
        fillColor = '#fbbf24';
        strokeColor = '#f59e0b';
        opacity = 0.3;
    } else if (magnitude < 5) {
        fillColor = '#fb923c';
        strokeColor = '#f97316';
        opacity = 0.4;
    } else if (magnitude < 7) {
        fillColor = '#f87171';
        strokeColor = '#ef4444';
        opacity = 0.5;
    } else {
        fillColor = '#dc2626';
        strokeColor = '#991b1b';
        opacity = 0.6;
    }

    affectedAreaCircle = L.circle(epicentroCoords, {
        radius: affectedRadius,
        color: strokeColor,
        fillColor: fillColor,
        fillOpacity: opacity,
        weight: 3
    }).addTo(map);

    const radiusKm = (affectedRadius / 1000).toFixed(2);
    if (epicentroMarker) {
        epicentroMarker.setPopupContent(`
            <b>📍 Epicentro del Sismo</b><br>
            Lat: ${lat}°<br>
            Lng: ${lng}°<br>
            <b>Magnitud:</b> ${magnitude} Richter<br>
            <b>Profundidad:</b> ${depth} km<br>
            <b>Radio afectado:</b> ${radiusKm} km
        `);
    }
}

magnitudeInput.addEventListener('input', (e) => {
    magValue.textContent = e.target.value;
    if (epicentroCoords) {
        updateAffectedArea();
    }
});

depthInput.addEventListener('input', (e) => {
    depthValue.textContent = e.target.value;
    if (epicentroCoords) {
        updateAffectedArea();
    }
});

map.on('mousemove', function(e) {
    const lat = e.latlng.lat.toFixed(6);
    const lng = e.latlng.lng.toFixed(6);
    
    latDisplay.textContent = lat + '°';
    lngDisplay.textContent = lng + '°';
});

map.on('mouseout', function() {
    latDisplay.textContent = '-';
    lngDisplay.textContent = '-';
});

map.on('click', function(e) {
    const lat = e.latlng.lat.toFixed(6);
    const lng = e.latlng.lng.toFixed(6);
    
    epicentroCoords = e.latlng;

    if (epicentroMarker) {
        map.removeLayer(epicentroMarker);
    }

    if (affectedAreaCircle) {
        map.removeLayer(affectedAreaCircle);
    }

    const magnitude = parseFloat(magnitudeInput.value);
    const depth = parseFloat(depthInput.value);

    const baseRadius = Math.pow(10, magnitude) * 50;
    const depthFactor = Math.max(0.2, 1 - (depth / 1000));
    const affectedRadius = baseRadius * depthFactor;

    let fillColor, strokeColor, opacity;
    if (magnitude < 3) {
        fillColor = '#fbbf24';
        strokeColor = '#f59e0b';
        opacity = 0.3;
    } else if (magnitude < 5) {
        fillColor = '#fb923c';
        strokeColor = '#f97316';
        opacity = 0.4;
    } else if (magnitude < 7) {
        fillColor = '#f87171';
        strokeColor = '#ef4444';
        opacity = 0.5;
    } else {
        fillColor = '#dc2626';
        strokeColor = '#991b1b';
        opacity = 0.6;
    }

    affectedAreaCircle = L.circle(e.latlng, {
        radius: affectedRadius,
        color: strokeColor,
        fillColor: fillColor,
        fillOpacity: opacity,
        weight: 3
    }).addTo(map);

    epicentroMarker = L.marker(e.latlng, {
        icon: L.divIcon({
            className: 'epicentro-icon',
            html: '<div style="background: #f43f5e; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 15px rgba(244, 63, 94, 0.8);"></div>',
            iconSize: [20, 20]
        })
    }).addTo(map);

    const radiusKm = (affectedRadius / 1000).toFixed(2);
    
    epicentroMarker.bindPopup(`
        <b>📍 Epicentro del Sismo</b><br>
        Lat: ${lat}°<br>
        Lng: ${lng}°<br>
        <b>Magnitud:</b> ${magnitude} Richter<br>
        <b>Profundidad:</b> ${depth} km<br>
        <b>Radio afectado:</b> ${radiusKm} km
    `).openPopup();
});

function createSeismicWave() {
    if (!epicentroCoords) return;

    const magnitude = parseFloat(magnitudeInput.value);
    const point = map.latLngToContainerPoint(epicentroCoords);
    
    const wave = document.createElement('div');
    wave.className = 'seismic-wave';
    
    wave.style.left = point.x + 'px';
    wave.style.top = point.y + 'px';
    wave.style.transform = 'translate(-50%, -50%)';
    
    const mapContainer = document.getElementById('map');
    mapContainer.appendChild(wave);

    setTimeout(() => {
        wave.remove();
    }, 2000);
}

function simulateEarthquake() {
    if (!epicentroCoords) {
        alert('⚠️ Primero debes marcar un epicentro haciendo clic en el mapa');
        return;
    }

    const duration = parseInt(durationInput.value) * 1000;
    const magnitude = parseFloat(magnitudeInput.value);

    stopSimulation();

    const waveInterval = magnitude > 6 ? 300 : 500;
    
    createSeismicWave();
    
    simulationInterval = setInterval(createSeismicWave, waveInterval);

    simulationTimeout = setTimeout(() => {
        stopSimulation();
    }, duration);

    const mapElement = document.getElementById('map');
    mapElement.style.animation = 'shake 0.5s infinite';
    
    simulateBtn.disabled = true;
    simulateBtn.textContent = '🌋 Simulando...';
}

function stopSimulation() {
    if (simulationInterval) {
        clearInterval(simulationInterval);
        simulationInterval = null;
    }
    
    if (simulationTimeout) {
        clearTimeout(simulationTimeout);
        simulationTimeout = null;
    }

    const mapElement = document.getElementById('map');
    mapElement.style.animation = '';
    
    simulateBtn.disabled = false;
    simulateBtn.textContent = '🌋 Simular Sismo';
}

simulateBtn.addEventListener('click', simulateEarthquake);
stopBtn.addEventListener('click', stopSimulation);

const bogotaMarker = L.marker([4.7110, -74.0721]).addTo(map);
bogotaMarker.bindPopup('<b>Bogotá</b><br>Capital de Colombia');