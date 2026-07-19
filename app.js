import { GenAIEngine, ACTIVE_INCIDENTS } from './aiEngine.js';
import { MapHelper, NODES } from './mapHelper.js';

// Application State
const state = {
  viewMode: 'ops', // 'ops' (Control Room), 'fan' (Companion), 'dual' (Side-by-side)
  mapMode: 'heatmap', // 'heatmap' or 'routing'
  attendance: 72450,
  ingressRate: 842,
  avgConcessionWait: 4.2,
  securityAlertsCount: ACTIVE_INCIDENTS.length,
  ecoPoints: 120,
  gateDensities: {
    'gate-a': 0.15,
    'gate-b': 0.35,
    'gate-c': 0.85,
    'gate-d': 0.20
  },
  activeIncidents: [...ACTIVE_INCIDENTS],
  selectedIncident: null,
  charts: {},
  voiceActive: false,
  recognition: null,
  mapScale: 1,
  mapTx: 0,
  mapTy: 0,
  readAloud: false
};

// Instantiations
const ai = new GenAIEngine();
let mapHelper;

// Document Ready Initialization
document.addEventListener("DOMContentLoaded", () => {
  // Initialize map coordinator
  mapHelper = new MapHelper("stadium-svg");
  mapHelper.updateGateHeatmap(state.gateDensities);

  // Initialize charts
  initCharts();

  // Populate incidents sidebar
  renderIncidents();

  // Connect global window bridges for inline HTML events
  window.switchView = switchView;
  window.setMapMode = setMapMode;
  window.submitQuickPrompt = submitQuickPrompt;
  window.sendChatMessage = sendChatMessage;
  window.handleChatKeydown = handleChatKeydown;
  window.toggleVoiceDictation = toggleVoiceDictation;
  window.calculateRoute = calculateRoute;
  window.earnEcoPoints = earnEcoPoints;
  
  // New bridges
  window.zoomMap = zoomMap;
  window.resetZoom = resetZoom;
  window.triggerSimulationScenario = triggerSimulationScenario;
  window.toggleFanReportForm = toggleFanReportForm;
  window.submitFanReport = submitFanReport;
  window.toggleSpeechReadoutIcon = toggleSpeechReadoutIcon;

  // Initialize SVG interactive click events (Map Nodes)
  initInteractiveMapNodes();

  // Initialize SVG drag pan and hover tooltips
  initSvgControls();

  // Start periodic telemetry simulators (animates the dashboard)
  startSimulationIntervals();

  // Execute button event listener
  document.getElementById("ai-execute-btn").addEventListener("click", executeAIPlan);

  // Trigger Lucide icons rendering
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Welcome message from bot
  showToast("ArenaIntel CoPilot", "Stadium Live Monitoring Active.", "info");
});

// INITIALIZE VISUAL ANALYTICS (CHART.JS)
function initCharts() {
  const ctxIngress = document.getElementById("chart-ingress-gates").getContext("2d");
  const ctxSustainability = document.getElementById("chart-sustainability").getContext("2d");

  // Ingress line chart
  state.charts.ingress = new Chart(ctxIngress, {
    type: 'line',
    data: {
      labels: ['20:30', '20:40', '20:50', '21:00', '21:10', '21:15'],
      datasets: [
        { label: 'Gate A', data: [120, 150, 180, 140, 110, 95], borderColor: '#10b981', borderWidth: 2, fill: false, tension: 0.3 },
        { label: 'Gate B', data: [220, 240, 290, 310, 330, 345], borderColor: '#3b82f6', borderWidth: 2, fill: false, tension: 0.3 },
        { label: 'Gate C', data: [310, 480, 620, 810, 950, 1080], borderColor: '#f43f5e', borderWidth: 2, fill: false, tension: 0.3 },
        { label: 'Gate D', data: [190, 210, 230, 215, 205, 190], borderColor: '#f59e0b', borderWidth: 2, fill: false, tension: 0.3 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: '#94a3b8', boxWidth: 12, font: { family: 'Plus Jakarta Sans' } } } },
      scales: {
        x: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
        y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } }
      }
    }
  });

  // Resource efficiency bar chart
  state.charts.sustainability = new Chart(ctxSustainability, {
    type: 'bar',
    data: {
      labels: ['Water Recycled (L)', 'HVAC Optim %', 'Waste Diverted (kg)', 'Solar Power Offload (kW)'],
      datasets: [{
        label: 'Current Match Savings',
        data: [1420, 82, 320, 48],
        backgroundColor: [
          'rgba(14, 165, 233, 0.6)', // Blue
          'rgba(16, 185, 129, 0.6)', // Emerald
          'rgba(245, 158, 11, 0.6)',  // Yellow
          'rgba(16, 185, 129, 0.8)'  // Neon Green
        ],
        borderColor: [
          '#0ea5e9', '#10b981', '#f59e0b', '#10b981'
        ],
        borderWidth: 1.5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { family: 'Plus Jakarta Sans' } } },
        y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } }
      }
    }
  });
}

// SIMULATED REAL-TIME EVENTS LOOP
function startSimulationIntervals() {
  // Attendance and Ingress rate oscillations
  setInterval(() => {
    // Check if Evacuation simulation is running (attendance is dropping and ingress is zero)
    const isEvac = state.ingressRate === 0 && state.attendance < 72450 && state.attendance > 0;
    
    if (isEvac) {
      state.attendance = Math.max(0, state.attendance - 1200);
      document.getElementById("stat-attendance").innerText = state.attendance.toLocaleString();
      document.getElementById("stat-ingress").innerText = "0 (Egress)";
    } else {
      // Slight fluctuations
      const deltaAttendance = Math.floor(Math.random() * 9) - 4;
      state.attendance = Math.min(82500, Math.max(70000, state.attendance + deltaAttendance));
      document.getElementById("stat-attendance").innerText = state.attendance.toLocaleString();

      // Check if Gate C incident is still active. If yes, ingress rate spikes. If resolved, it stabilizes.
      const isGateCActive = state.activeIncidents.some(inc => inc.id === 'incident-gate-c');
      if (isGateCActive) {
        state.ingressRate = Math.min(1300, Math.max(900, state.ingressRate + (Math.floor(Math.random() * 20) - 8)));
      } else {
        state.ingressRate = Math.min(600, Math.max(350, state.ingressRate + (Math.floor(Math.random() * 16) - 10)));
      }
      document.getElementById("stat-ingress").innerText = `${state.ingressRate} / m`;
    }

    // Concession queue wait times fluctuate (fixed type casting bug)
    const waitDelta = (Math.random() * 0.4 - 0.2);
    state.avgConcessionWait = Math.max(1.5, Math.min(10.0, parseFloat(state.avgConcessionWait) + waitDelta));
    document.getElementById("stat-queues").innerText = `${state.avgConcessionWait.toFixed(1)} m`;

    // Push new simulated flow coordinates to Chart.js
    updateLiveCharts();
  }, 3000);
}

// Push points onto live graphs
function updateLiveCharts() {
  if (state.charts.ingress) {
    const dataSets = state.charts.ingress.data.datasets;
    // Simulate current tick values
    const gateCActive = state.activeIncidents.some(inc => inc.id === 'incident-gate-c');
    
    // Gate A
    dataSets[0].data.push(Math.floor(Math.random() * 20) + 80);
    // Gate B (receives overflow if Gate C is resolved)
    dataSets[1].data.push(gateCActive ? (Math.floor(Math.random() * 30) + 330) : (Math.floor(Math.random() * 80) + 400));
    // Gate C
    dataSets[2].data.push(gateCActive ? (Math.floor(Math.random() * 50) + 1050) : (Math.floor(Math.random() * 40) + 200));
    // Gate D
    dataSets[3].data.push(Math.floor(Math.random() * 25) + 180);

    // Keep only last 7 ticks
    if (state.charts.ingress.data.labels.length >= 7) {
      state.charts.ingress.data.labels.shift();
      dataSets.forEach(ds => ds.data.shift());
    }
    
    const now = new Date();
    const timeLabel = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    state.charts.ingress.data.labels.push(timeLabel);
    state.charts.ingress.update('none'); // Update without full animation for performance
  }

  // Sustainability minor oscillations
  if (state.charts.sustainability) {
    const ds = state.charts.sustainability.data.datasets[0];
    ds.data[0] += Math.floor(Math.random() * 5); // Add water liters
    ds.data[2] += Math.floor(Math.random() * 3); // Waste recycled
    state.charts.sustainability.update('none');
  }
}

// SCREEN VIEW SWITCHING
function switchView(view) {
  state.viewMode = view;

  const opsBtn = document.getElementById("btn-ops");
  const fanBtn = document.getElementById("btn-fan");
  const dualBtn = document.getElementById("btn-dual");
  
  const opsView = document.getElementById("ops-view");
  const fanView = document.getElementById("fan-view");
  const container = document.getElementById("app-view-container");

  // Deactivate all buttons
  opsBtn.classList.remove("active");
  fanBtn.classList.remove("active");
  dualBtn.classList.remove("active");

  if (view === 'ops') {
    opsBtn.classList.add("active");
    opsView.classList.remove("hidden");
    fanView.classList.add("hidden");
    container.classList.remove("dual-mode-layout");
    // Force Map to Ops View (restore map parent if needed)
    opsView.querySelector(".map-section").classList.remove("hidden");
  } else if (view === 'fan') {
    fanBtn.classList.add("active");
    opsView.classList.add("hidden");
    fanView.classList.remove("hidden");
    container.classList.remove("dual-mode-layout");
    
    // In mobile fan view, show the transit and green rewards
    fanView.querySelector(".fan-right-column").style.display = "flex";
  } else if (view === 'dual') {
    dualBtn.classList.add("active");
    opsView.classList.remove("hidden");
    fanView.classList.remove("hidden");
    container.classList.add("dual-mode-layout");
    
    // In dual view, the operations map is present. Hide the fan right-column to save screen estate
    fanView.querySelector(".fan-right-column").style.display = "none";
  }

  // Trigger Lucide updates
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// MAP MODE TOGGLE (Density Heatmap vs Routing Paths)
function setMapMode(mode) {
  state.mapMode = mode;
  const btnHeat = document.getElementById("map-mode-heatmap");
  const btnRoute = document.getElementById("map-mode-routing");

  btnHeat.classList.remove("active");
  btnRoute.classList.remove("active");

  if (mode === 'heatmap') {
    btnHeat.classList.add("active");
    mapHelper.updateGateHeatmap(state.gateDensities);
    mapHelper.clearPath();
  } else {
    btnRoute.classList.add("active");
    // Clear heatmaps colors to prioritize routing lines
    Object.keys(state.gateDensities).forEach(gateId => {
      const el = document.getElementById(`zone-${gateId}`);
      if (el) {
        el.style.stroke = "rgba(255, 255, 255, 0.1)";
        el.removeAttribute("filter");
      }
    });
    // Draw route if starting values are populated
    calculateRoute();
  }
}

// MOCK MAP INTERACTIVITY (Click on nodes calculates path)
function initInteractiveMapNodes() {
  document.querySelectorAll(".map-icon").forEach(nodeEl => {
    nodeEl.addEventListener("click", () => {
      const nodeId = nodeEl.id;
      const startSelect = document.getElementById("route-start");
      const endSelect = document.getElementById("route-end");

      // Simple logic: if gate, set as start. If other, set as destination
      if (nodeId.includes("gate")) {
        startSelect.value = nodeId.replace("zone-", "zone-"); // preserve
        showToast("Map Input", `Set Starting Gate: ${NODES[nodeId].name}`, "info");
      } else {
        endSelect.value = nodeId;
        showToast("Map Input", `Set Destination Landmark: ${NODES[nodeId].name}`, "info");
      }
      
      // Calculate
      if (state.mapMode === 'routing') {
        calculateRoute();
      } else {
        // Switch to routing mode
        setMapMode('routing');
      }
    });
  });
}

// PATH ROUTING LOGIC
function calculateRoute() {
  const start = document.getElementById("route-start").value;
  const end = document.getElementById("route-end").value;
  const wheelchairOnly = document.getElementById("accessibility-priority").checked;

  const path = mapHelper.findShortestPath(start, end, wheelchairOnly);

  if (path) {
    mapHelper.drawPathRoute(path);
    // Build descriptive route names
    const steps = path.map(nodeKey => NODES[nodeKey].name);
    
    // Add details to Fan Chat
    const routeDesc = wheelchairOnly 
      ? `♿ **Wheelchair-Accessible Route Found:**\nOptimal path: ${steps.join(" ➔ ")}.\nNo steps detected. South Elevator 3 available on route.`
      : `🏃‍♂️ **Standard Route Found:**\nOptimal path: ${steps.join(" ➔ ")}. Note: Contains stairs.`;
      
    addBotChatBubble(routeDesc);
  } else {
    mapHelper.clearPath();
    addBotChatBubble("❌ **Route Error:**\nNo continuous wheelchair-accessible route found. Please contact nearest venue staff at Gate C for assistive transport assistance.");
    showToast("Routing Error", "No accessible path found. Safety constraint trigger.", "danger");
  }
}

// RENDER ACTIVE INCIDENTS LIST
function renderIncidents() {
  const container = document.getElementById("incident-list-container");
  container.innerHTML = "";

  state.activeIncidents.forEach(inc => {
    const card = document.createElement("div");
    card.className = `incident-card ${state.selectedIncident?.id === inc.id ? 'active' : ''}`;
    card.onclick = () => selectIncident(inc);

    // Color code categories
    let sevBadge = `<span style="color: var(--danger); font-weight:bold;">[${inc.severity}]</span>`;
    if (inc.severity === 'Medium') {
      sevBadge = `<span style="color: var(--accent); font-weight:bold;">[${inc.severity}]</span>`;
    }

    card.innerHTML = `
      <div class="incident-meta">
        <span>${inc.category} • ${inc.timestamp}</span>
        ${sevBadge}
      </div>
      <div class="incident-title">${inc.title}</div>
      <div class="incident-desc">${inc.description}</div>
    `;
    container.appendChild(card);
  });

  document.getElementById("incident-counter").innerText = `${state.activeIncidents.length} Alerts`;
}

// SELECT AN INCIDENT TO VIEW AI COPILOT SUGGESTIONS
function selectIncident(incident) {
  state.selectedIncident = incident;
  
  // Update UI list cards
  renderIncidents();

  // Populate suggestion box with typewriter animation simulation
  const textContainer = document.getElementById("ai-copilot-text");
  const execBtn = document.getElementById("ai-execute-btn");
  execBtn.disabled = false;

  const rawRec = ai.getIncidentRecommendation(incident.id);
  textContainer.innerHTML = "";
  
  let i = 0;
  // Speed up typewriter for operations dashboard to avoid waiting too long
  const timer = setInterval(() => {
    if (i < rawRec.length) {
      // Replace markdown bold items with html tags
      let parsedHTML = rawRec.substring(0, i)
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`(.*?)`/g, '<code>$1</code>');

      textContainer.innerHTML = parsedHTML;
      i += 3; // Type 3 characters at a time for speed
    } else {
      clearInterval(timer);
      textContainer.innerHTML = rawRec
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`(.*?)`/g, '<code>$1</code>');
    }
  }, 10);
}

// EXECUTE AI RECOMMENDATION PLAN
function executeAIPlan() {
  if (!state.selectedIncident) return;

  const incident = state.selectedIncident;
  
  // 1. Modifies simulated states depending on incident resolved
  if (incident.id === 'incident-gate-c') {
    state.gateDensities['gate-c'] = 0.30; // Congestion falls
    state.gateDensities['gate-b'] = 0.50; // Inflow shifts to Gate B
    state.ingressRate = 420;
    
    // Update live heatmap
    mapHelper.updateGateHeatmap(state.gateDensities);
    
    // Update digital signage preview
    document.getElementById("signage-text").innerText = "Welcome Fans! Welcome to FIFA 2026!";
    document.getElementById("signage-text").className = "signage-text";
    
    // Broadcast notification to fan companion
    addBotChatBubble("📢 **Arena Operations Notice:**\nGate C congestion has resolved. Ingress gates are running smoothly at normal speed.");
  } else if (incident.id === 'incident-spill-102') {
    // Update signage
    document.getElementById("signage-text").innerText = "Welcome Fans! Welcome to FIFA 2026!";
    document.getElementById("signage-text").className = "signage-text";
    addBotChatBubble("🧹 **Staff Report:**\nSection 102 concourse liquid spill has been cleared by CleanTeam 4. Ramps are safe.");
  } else if (incident.id === 'incident-medical-nw') {
    addBotChatBubble("♿ **Incident Sync:**\nFirst aid responders dispatched to NW Ramp corridor. Safety buffer active.");
  } else if (incident.id.startsWith("incident-custom-")) {
    addBotChatBubble(`✅ **Alert Update:**\nStadium operations has resolved your report regarding: *"${incident.title}"* at *${incident.location || "the reported area"}*. Thank you for helping us keep the arena safe!`);
  }

  // 2. Alert operations team
  showToast("Plan Dispatched", `AI dispatch order executed for "${incident.title}".`, "success");

  // 3. Remove incident from active list
  state.activeIncidents = state.activeIncidents.filter(inc => inc.id !== incident.id);
  state.selectedIncident = null;

  // 4. Update elements
  renderIncidents();
  document.getElementById("ai-copilot-text").innerText = "Select an active venue report from the list to invoke the GenAI recommendation engine.";
  document.getElementById("ai-execute-btn").disabled = true;
}

// FAN CONGIERGE CHAT LOGIC
function handleChatKeydown(e) {
  if (e.key === 'Enter') {
    sendChatMessage();
  }
}

function sendChatMessage() {
  const inputEl = document.getElementById("chat-input");
  const query = inputEl.value.trim();
  if (!query) return;

  // Add User bubble
  addUserChatBubble(query);
  inputEl.value = "";

  // Set language selector to the engine
  const lang = document.getElementById("chat-language").value;
  ai.setLanguage(lang);

  // Add Bot Typing bubble
  const typingId = addBotTypingBubble();

  // Run AI processing with typing stream
  ai.processFanQuery(query, (streamedText, isFinished) => {
    updateBotTypingBubble(typingId, streamedText);
    
    if (isFinished) {
      // Voice narration if voice recognition was active or read-aloud option is checked
      if (state.voiceActive || state.readAloud) {
        ai.narrateText(streamedText);
      }
    }
  });
}

function submitQuickPrompt(promptText) {
  document.getElementById("chat-input").value = promptText;
  sendChatMessage();
}

// Add chat bubbles UI
function addUserChatBubble(text) {
  const container = document.getElementById("chat-history-container");
  const bubble = document.createElement("div");
  bubble.className = "chat-bubble user";
  bubble.innerText = text;
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
}

function addBotTypingBubble() {
  const container = document.getElementById("chat-history-container");
  const bubble = document.createElement("div");
  const typingId = "bot-bubble-" + Date.now();
  bubble.id = typingId;
  bubble.className = "chat-bubble bot";
  bubble.innerHTML = `
    <div class="typing-indicator">
      <span></span>
      <span></span>
      <span></span>
    </div>
  `;
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
  return typingId;
}

function updateBotTypingBubble(id, text) {
  const bubble = document.getElementById(id);
  if (!bubble) return;
  // Replace markdown items on the fly
  bubble.innerHTML = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br>');
  
  const container = document.getElementById("chat-history-container");
  container.scrollTop = container.scrollHeight;
}

function addBotChatBubble(text) {
  const container = document.getElementById("chat-history-container");
  const bubble = document.createElement("div");
  bubble.className = "chat-bubble bot";
  bubble.innerHTML = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br>');
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
}

// WEB SPEECH VOICE RECOGNITION (SPEECH TO TEXT)
function toggleVoiceDictation() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    showToast("Voice Error", "Web Speech recognition is not supported in this browser.", "danger");
    return;
  }

  const micBtn = document.getElementById("chat-mic-btn");

  if (!state.recognition) {
    state.recognition = new SpeechRecognition();
    state.recognition.continuous = false;
    
    // Match selector language
    const langCodes = { en: 'en-US', es: 'es-ES', fr: 'fr-FR', pt: 'pt-BR', ar: 'ar-SA', de: 'de-DE', ja: 'ja-JP' };
    const lang = document.getElementById("chat-language").value;
    state.recognition.lang = langCodes[lang] || 'en-US';

    state.recognition.onstart = () => {
      state.voiceActive = true;
      micBtn.classList.add("mic-active");
      showToast("Voice Mode", "Listening... Speak into microphone.", "info");
    };

    state.recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      document.getElementById("chat-input").value = transcript;
      showToast("Voice Captured", `Transcribed: "${transcript}"`, "success");
      sendChatMessage();
    };

    state.recognition.onerror = (event) => {
      console.error(event.error);
      micBtn.classList.remove("mic-active");
      state.voiceActive = false;
      showToast("Voice Error", "Error transcribing audio. Try again.", "danger");
    };

    state.recognition.onend = () => {
      micBtn.classList.remove("mic-active");
      state.voiceActive = false;
    };
  }

  if (state.voiceActive) {
    state.recognition.stop();
  } else {
    state.recognition.start();
  }
}

// GREEN SUSTAINABILITY REWARDS LOGGER
function earnEcoPoints(type, pts) {
  state.ecoPoints += pts;
  document.getElementById("eco-points-balance").innerText = state.ecoPoints;

  // Update progress achievements bar
  let nextMilestone = 250;
  let level = "🌱 Eco Starter";
  if (state.ecoPoints >= 250) {
    nextMilestone = 500;
    level = "♻️ Zero Waste Hero";
  } else if (state.ecoPoints >= 100) {
    level = "🚍 Transit Champion";
  }

  const pct = Math.min(100, Math.floor((state.ecoPoints / nextMilestone) * 100));
  document.getElementById("eco-level-label").innerText = level;
  document.getElementById("eco-progress-label").innerText = `${state.ecoPoints} / ${nextMilestone} pts`;
  document.getElementById("eco-progress-fill").style.width = `${pct}%`;

  // Toggle badge unlock status depending on milestone thresholds
  const badge1 = document.getElementById("badge-eco-1");
  const badge2 = document.getElementById("badge-eco-2");
  const badge3 = document.getElementById("badge-eco-3");

  if (state.ecoPoints >= 50) {
    badge1.classList.add("active");
  }
  if (state.ecoPoints >= 100) {
    badge2.classList.add("active");
  }
  if (state.ecoPoints >= 250) {
    badge3.classList.add("active");
  }

  showToast("Eco Points Earned", `Earned +${pts} points! Total saved balance: ${state.ecoPoints}`, "success");
  
  // Adjust recommendation text for transit
  if (type === 'carpool') {
    document.getElementById("transit-ai-prediction-text").innerText = "Green fan transit choice registered. Peak congestion predicted in 30 mins. Public shuttle wait time is now < 10 mins.";
  }
}

// TOAST NOTIFICATIONS HELPER
function showToast(title, message, type = 'info') {
  const container = document.getElementById("toast-wrapper");
  const toast = document.createElement("div");
  toast.className = `toast ${type === 'danger' ? 'danger' : type === 'success' ? 'success' : 'info'}`;
  
  // Define lucide icons based on type
  let iconName = "info";
  if (type === 'danger') iconName = "alert-triangle";
  if (type === 'success') iconName = "check-circle";

  toast.innerHTML = `
    <i data-lucide="${iconName}" style="margin-top:2px;"></i>
    <div class="toast-content">
      <div class="toast-title">${title}</div>
      <div class="toast-message">${message}</div>
    </div>
  `;

  container.appendChild(toast);
  
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Self removing
  setTimeout(() => {
    toast.style.animation = "slideInRight 0.3s reverse forwards";
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 4000);
}

// ============================================================================
// NEW ENHANCEMENTS: SVG ZOOM & PAN, FACILITY HOVER TOOLTIPS, LIVE SIMULATION
// ============================================================================

// Initialize Map Zoom, Drag Pan and Mouse hover tooltips
function initSvgControls() {
  const svg = document.getElementById("stadium-svg");
  let isDragging = false;
  let startX, startY;

  // Panning drag handlers
  svg.addEventListener("mousedown", (e) => {
    // Only drag routing mode or heatmap when not clicking node icons directly
    if (e.target.closest(".map-icon") || e.target.closest("button")) return;
    isDragging = true;
    svg.style.cursor = "grabbing";
    startX = e.clientX - state.mapTx;
    startY = e.clientY - state.mapTy;
  });

  svg.addEventListener("mousemove", (e) => {
    const tooltip = document.getElementById("map-tooltip");
    const rect = svg.getBoundingClientRect();
    
    // Position tooltip near cursor
    const tooltipX = e.clientX - rect.left + 15;
    const tooltipY = e.clientY - rect.top + 15;
    tooltip.style.left = `${tooltipX}px`;
    tooltip.style.top = `${tooltipY}px`;

    if (!isDragging) return;
    state.mapTx = e.clientX - startX;
    state.mapTy = e.clientY - startY;
    updateViewportTransform();
  });

  window.addEventListener("mouseup", () => {
    if (isDragging) {
      isDragging = false;
      svg.style.cursor = "default";
    }
  });

  // Hover tooltips mappings for map nodes
  const TOOLTIP_DETAILS = {
    'zone-gate-a': '<strong>Gate A (North Ingress)</strong><br>Queue Status: Low Inbound Flow<br>Wait Time: &lt; 3 mins',
    'zone-gate-b': '<strong>Gate B (East Ingress)</strong><br>Queue Status: Moderate Inbound Flow<br>Wait Time: ~12 mins',
    'zone-gate-c': '<strong>Gate C (South Ingress)</strong><br>Queue Status: Heavy Congestion Alert<br>Wait Time: ~25 mins',
    'zone-gate-d': '<strong>Gate D (West Ingress)</strong><br>Queue Status: Normal Flow<br>Wait Time: ~8 mins',
    'node-restroom-north': '<strong>North Restrooms</strong><br>Occupancy: 30%<br>Wait Time: &lt; 2 mins<br>Status: Cleaned 10m ago',
    'node-restroom-south': '<strong>South Restrooms</strong><br>Occupancy: 85% (High)<br>Wait Time: ~4 mins<br>Features: Wheelchair accessible toilet',
    'node-dining-east': '<strong>Concourse Dining East</strong><br>Stands: WorldCup Hotdogs, FIFA Beer Concession<br>Avg Queue: 5 mins',
    'node-dining-west': '<strong>Eco Cafe (West)</strong><br>Stands: Plant-Based Burgers, Fruit Bowls<br>Discounts: -20% using CO2 points!',
    'node-ramp-nw': '<strong>Accessibility Ramp NW</strong><br>Type: Double-width slope<br>Suitability: Heavy wheelchairs & strollers',
    'node-ramp-se': '<strong>Accessibility Ramp SE</strong><br>Type: Interconnected ramp<br>Feature: Direct connection to South Concourse',
    'node-stairs-c': '<strong>South Gate Staircase</strong><br>Access: Steep steps to upper rings<br>Constraint: Not suitable for wheelchairs',
    'node-seat-112': '<strong>Section 112</strong><br>Type: Lower Ring standard seating<br>Entrance: Gate B concourse corridor',
    'node-seat-204': '<strong>Section 204 (Level 2)</strong><br>Type: Premium Accessibility Seating concourse<br>Elevator Access: Elevator 3 adjacent',
    'node-transit-hub': '<strong>Meadowlands Transit Terminal</strong><br>Metro Shuttles: 5 min boarding interval<br>Rail Station: Backlogged due to peak match inflow'
  };

  // Add mouseover list for nodes
  document.querySelectorAll(".map-icon, .gate-indicator").forEach(el => {
    el.addEventListener("mouseenter", (e) => {
      const nodeKey = el.id.replace("zone-", "zone-"); // preserve original
      const tooltipText = TOOLTIP_DETAILS[nodeKey] || TOOLTIP_DETAILS[el.id];
      if (tooltipText) {
        const tooltip = document.getElementById("map-tooltip");
        tooltip.innerHTML = tooltipText;
        tooltip.classList.remove("hidden");
        tooltip.classList.add("visible");
      }
    });

    el.addEventListener("mouseleave", () => {
      const tooltip = document.getElementById("map-tooltip");
      tooltip.classList.remove("visible");
      tooltip.classList.add("hidden");
    });
  });
}

// Update SVG transformation matrix
function updateViewportTransform() {
  const viewport = document.getElementById("map-viewport");
  if (viewport) {
    viewport.setAttribute("transform", `translate(${state.mapTx}, ${state.mapTy}) scale(${state.mapScale})`);
  }
}

// Zoom in / zoom out map
function zoomMap(factor) {
  const newScale = Math.min(4.0, Math.max(0.5, state.mapScale * factor));
  state.mapTx = 400 - (400 - state.mapTx) * (newScale / state.mapScale);
  state.mapTy = 300 - (300 - state.mapTy) * (newScale / state.mapScale);
  state.mapScale = newScale;
  updateViewportTransform();
  showToast("Map Zoom", `Zoom scale: ${state.mapScale.toFixed(1)}x`, "info");
}

// Reset zoom
function resetZoom() {
  state.mapScale = 1.0;
  state.mapTx = 0;
  state.mapTy = 0;
  updateViewportTransform();
  showToast("Map Zoom", "Zoom reset to standard view.", "info");
}

// LIVE OPERATIONS SIMULATOR SCENARIOS
function triggerSimulationScenario(scenario) {
  if (scenario === 'surge') {
    state.gateDensities['gate-c'] = 0.98;
    state.gateDensities['gate-b'] = 0.60;
    state.ingressRate = 1450;
    state.avgConcessionWait = 7.5;
    
    // Register custom backlog incident if not already active
    const backlogExists = state.activeIncidents.some(inc => inc.id === 'incident-gate-c');
    if (!backlogExists) {
      const newInc = {
        id: "incident-gate-c",
        title: "Ingress Backlog (Gate C)",
        category: "Crowd Control",
        severity: "High",
        timestamp: "21:30",
        description: "Gate C processing queue has backed up to 30 mins. Ingress flow spike.",
        rawRecommendation: `**AI Decision Support Plan:**
1. **Dynamic Signage**: Direct signs in Gate C to display: *"GATE C HEAVY CONGESTION. PROCEED TO GATE B."*
2. **Re-route guides**: Deploy 8 volunteers to outer concourse Gate C.
3. **App broadcast**: Send push notification redirecting fans.`
      };
      state.activeIncidents.unshift(newInc);
    }
    
    mapHelper.updateGateHeatmap(state.gateDensities);
    renderIncidents();
    
    document.getElementById("signage-text").innerText = "⚠️ CONGESTION DETECTED. REDIRECTING FROM GATE C.";
    document.getElementById("signage-text").className = "signage-text warning";
    
    showToast("Simulation Run", "Ingress Surge Simulation Active.", "danger");
    addBotChatBubble("🚨 **Arena Alerts Broadcast:**\nHigh congestion at Gate C access terminals. Standby scans indicate wait times have exceeded 30 mins. Staff are active.");
    
  } else if (scenario === 'evac') {
    state.ingressRate = 0;
    state.attendance = Math.max(0, state.attendance - 1); // Trigger evac loop
    state.gateDensities = {
      'gate-a': 0.80,
      'gate-b': 0.85,
      'gate-c': 0.90,
      'gate-d': 0.75
    };
    mapHelper.updateGateHeatmap(state.gateDensities);
    
    document.getElementById("transit-train-status").innerText = "Severe Queue";
    document.getElementById("transit-train-status").className = "transit-status warning";
    
    document.getElementById("signage-text").innerText = "⚠️ MATCH COMPLETED. PROCEED TO METRO AND TRAIN DEPARTURES.";
    document.getElementById("signage-text").className = "signage-text warning";
    
    showToast("Simulation Run", "Emergency Stadium Evacuation Mode Active.", "danger");
    addBotChatBubble("📢 **Match End notice:**\nThe match has finished! Please proceed calmly to your closest egress gates. All gates are configured for rapid exit. Train lines are busy.");
    
  } else if (scenario === 'reset') {
    state.ingressRate = 350;
    state.gateDensities = {
      'gate-a': 0.15,
      'gate-b': 0.30,
      'gate-c': 0.40,
      'gate-d': 0.20
    };
    mapHelper.updateGateHeatmap(state.gateDensities);
    
    document.getElementById("transit-train-status").innerText = "Heavy Inflow";
    document.getElementById("transit-train-status").className = "transit-status warning";
    
    document.getElementById("signage-text").innerText = "Welcome Fans! Welcome to FIFA 2026!";
    document.getElementById("signage-text").className = "signage-text";
    
    showToast("Simulation Run", "Stadium metrics reset to normal baseline.", "success");
    addBotChatBubble("Stadium systems normalized. Welcome to MetLife Arena!");
  }
}

// FAN PORTAL REPORT AN INCIDENT FORM
function toggleFanReportForm() {
  const form = document.getElementById("fan-report-form");
  if (form.classList.contains("hidden")) {
    form.classList.remove("hidden");
  } else {
    form.classList.add("hidden");
  }
}

import { registerCustomIncident } from './aiEngine.js';

function submitFanReport() {
  const type = document.getElementById("report-type").value;
  const location = document.getElementById("report-location").value.trim();
  const desc = document.getElementById("report-desc").value.trim();

  if (!location || !desc) {
    showToast("Submission Error", "Please fill in both location and description.", "danger");
    return;
  }

  const now = new Date();
  const timestamp = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;

  const title = `Fan Report: ${type} at ${location}`;
  const severity = type === 'Medical' || type === 'Safety' ? 'High' : 'Medium';
  
  const newInc = registerCustomIncident(title, type, severity, timestamp, desc, location);
  
  state.activeIncidents.unshift(newInc);
  renderIncidents();

  document.getElementById("report-location").value = "";
  document.getElementById("report-desc").value = "";
  toggleFanReportForm();

  addBotChatBubble(`Live Report Transmitted:\nYour report regarding *"${type}"* at *"${location}"* has been sent directly to the Venue Operations Control Room. Stadium stewards are dispatching resources.`);
  showToast("Report Lodged", "Incident alerted to control staff.", "success");
}

// Speech narrator toggle helper
function toggleSpeechReadoutIcon() {
  const cb = document.getElementById("chat-read-aloud");
  const iconWrapper = document.getElementById("chat-audio-icon");
  
  if (cb.checked) {
    state.readAloud = true;
    iconWrapper.classList.add("audio-on");
    iconWrapper.innerHTML = `<i data-lucide="volume-2" style="width:18px; height:18px;"></i>`;
    showToast("Voice Mode", "AI Chat text-to-speech audio readout enabled.", "success");
  } else {
    state.readAloud = false;
    iconWrapper.classList.remove("audio-on");
    iconWrapper.innerHTML = `<i data-lucide="volume-x" style="width:18px; height:18px;"></i>`;
    showToast("Voice Mode", "Audio readout disabled.", "info");
  }
  
  if (window.lucide) {
    window.lucide.createIcons();
  }
}
