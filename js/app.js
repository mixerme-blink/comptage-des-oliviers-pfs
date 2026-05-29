const CONFIG = {
  apiUrl: "http://localhost:8000",
  useMockApi: true
};

const elements = {
  apiStatus: document.getElementById("api-status"),
  resetView: document.getElementById("reset-view"),
  regionsLoaded: document.getElementById("regions-loaded"),
  totalCount: document.getElementById("total-count"),
  averageConfidence: document.getElementById("average-confidence"),
  regionName: document.getElementById("region-name"),
  treeCount: document.getElementById("tree-count"),
  confidence: document.getElementById("confidence"),
  confidenceBar: document.getElementById("confidence-bar"),
  historyList: document.getElementById("history-list"),
  apiStep: document.getElementById("api-step")
};

const state = {
  regionsLayer: null,
  analyses: []
};

const map = L.map("map", {
  zoomControl: true,
  scrollWheelZoom: true
}).setView([31.7917, -7.0926], 6);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 18,
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

function getDensityColor(count) {
  if (count >= 1000) return "#1f7a3a";
  if (count >= 300) return "#73b761";
  return "#cfe8af";
}

function baseRegionStyle() {
  return {
    color: "#2e4537",
    weight: 1,
    fillColor: "#dfeede",
    fillOpacity: 0.68
  };
}

function setRegionFocus(layer) {
  layer.setStyle({
    weight: 2,
    color: "#173a2b",
    fillOpacity: 0.84
  });
}

function resetRegionFocus(layer) {
  layer.setStyle({
    weight: 1,
    color: "#2e4537",
    fillOpacity: 0.68
  });
}

function setLoading(regionName) {
  elements.regionName.textContent = regionName;
  elements.treeCount.textContent = "Analyse...";
  elements.confidence.textContent = "--";
  elements.confidenceBar.style.width = "0%";
  elements.apiStep.classList.add("active");
}

function updateGlobalMetrics() {
  if (state.analyses.length === 0) {
    elements.totalCount.textContent = "--";
    elements.averageConfidence.textContent = "--";
    return;
  }

  const total = state.analyses.reduce((sum, item) => sum + item.count, 0);
  const confidence =
    state.analyses.reduce((sum, item) => sum + item.confidence, 0) / state.analyses.length;

  elements.totalCount.textContent = total.toLocaleString("fr-FR");
  elements.averageConfidence.textContent = `${Math.round(confidence * 100)}%`;
}

function renderHistory() {
  if (state.analyses.length === 0) {
    elements.historyList.innerHTML =
      '<p class="empty-state">Les résultats apparaîtront après sélection d’une région.</p>';
    return;
  }

  elements.historyList.innerHTML = state.analyses
    .slice(0, 4)
    .map((item) => `
      <article class="history-item">
        <div>
          <strong>${item.region}</strong>
          <span>${Math.round(item.confidence * 100)}% de confiance</span>
        </div>
        <b>${item.count.toLocaleString("fr-FR")}</b>
      </article>
    `)
    .join("");
}

function storeAnalysis(result) {
  state.analyses = [
    result,
    ...state.analyses.filter((item) => item.region !== result.region)
  ];
  updateGlobalMetrics();
  renderHistory();
}

function updateResult(result, layer) {
  const confidencePercent = Math.round(result.confidence * 100);

  elements.regionName.textContent = result.region;
  elements.treeCount.textContent = result.count.toLocaleString("fr-FR");
  elements.confidence.textContent = `${confidencePercent}%`;
  elements.confidenceBar.style.width = `${confidencePercent}%`;
  elements.apiStep.classList.remove("active");
  elements.apiStep.classList.add("done");

  layer.setStyle({
    fillColor: getDensityColor(result.count),
    fillOpacity: 0.88
  });

  layer.bindPopup(`
    <strong>${result.region}</strong><br>
    ${result.count.toLocaleString("fr-FR")} oliviers détectés<br>
    Confiance moyenne : ${confidencePercent}%
  `).openPopup();

  storeAnalysis(result);
}

function mockDetectRegion(regionName) {
  const seed = [...regionName].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const count = 180 + (seed * 37) % 1450;
  const confidence = 0.78 + ((seed % 18) / 100);

  return new Promise((resolve) => {
    window.setTimeout(() => {
      resolve({
        region: regionName,
        count,
        confidence: Number(confidence.toFixed(2))
      });
    }, 520);
  });
}

async function requestDetection(regionName) {
  if (CONFIG.useMockApi) {
    return mockDetectRegion(regionName);
  }

  const response = await fetch(`${CONFIG.apiUrl}/detect-region`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ region: regionName })
  });

  if (!response.ok) {
    throw new Error("Erreur lors de l'appel API");
  }

  return response.json();
}

async function detectRegion(feature, layer) {
  const regionName = feature.properties.name;
  setLoading(regionName);

  try {
    const result = await requestDetection(regionName);
    updateResult(result, layer);
  } catch (error) {
    elements.treeCount.textContent = "Indisponible";
    elements.confidence.textContent = "--";
    elements.apiStep.classList.remove("active");
    layer.bindPopup(`<strong>${regionName}</strong><br>Service de détection indisponible`).openPopup();
  }
}

function attachRegionEvents(feature, layer) {
  layer.on({
    mouseover: () => setRegionFocus(layer),
    mouseout: () => resetRegionFocus(layer),
    click: () => detectRegion(feature, layer)
  });
}

async function loadRegions() {
  const response = await fetch("data/morocco-regions.geojson");
  const geojson = await response.json();

  state.regionsLayer = L.geoJSON(geojson, {
    style: baseRegionStyle,
    onEachFeature: attachRegionEvents
  }).addTo(map);

  elements.regionsLoaded.textContent = geojson.features.length.toString();
  map.fitBounds(state.regionsLayer.getBounds(), { padding: [24, 24] });
}

function resetMapView() {
  if (state.regionsLayer) {
    map.fitBounds(state.regionsLayer.getBounds(), { padding: [24, 24] });
  }
}

elements.apiStatus.textContent = CONFIG.useMockApi ? "Simulation active" : "API YOLOv8 connectée";
elements.resetView.addEventListener("click", resetMapView);
loadRegions();
