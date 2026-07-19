/**
 * ArenaIntel & ArenaCompanion - Generative AI Simulation Engine
 * Handles natural language processing, multilingual translation, and incident response logic.
 */

// Simple multilingual translation dictionary for simulated AI responses
const TRANSLATIONS = {
  en: {
    welcome: "Hello! I am your AI Stadium Concierge. How can I help you navigate the venue today?",
    default: "I'm not quite sure about that. Try asking about accessibility ramps, transit schedules, gate queues, or dining options!",
    routing_accessibility: "♿ **Accessibility Route Calculated:**\nProceed from Gate C using the South Ramp, then take Elevator 3 to the 200-level concourse to reach Section 204. Avoid the stairs near Section 110.",
    routing_standard: "🏃‍♂️ **Standard Route Calculated:**\nProceed from Gate C, climb the central stairs directly to the 100-level concourse, then turn right to reach Section 112.",
    transit_info: "🚍 **Transit Update:**\nThe Meadowlands Line Train is currently running with heavy inflow. Peak wait times are 45 mins. Shuttles are running every 5 mins with normal flow. Rideshares have a designated zone outside Gate B.",
    gate_queues: "📊 **Gate Wait Times:**\n- Gate A: < 5 mins (Optimal)\n- Gate B: 12 mins (Moderate)\n- Gate C: 25 mins (Heavy - Congestion Alert)\n- Gate D: 8 mins (Normal)",
    dining: "🍔 **Eco Cafe & Dining:**\nVisit the Green Corner Cafe near Section 120. They offer plant-based options and serve in fully compostable packaging. Recyclables can be deposited right outside for 50 reward points!",
    translate_req: "Translate this phrase: \"Where is the ticket office?\" -> \"¿Dónde está la taquilla?\" (Spanish)",
    mic_active: "Listening... speak now.",
    mic_inactive: "Microphone deactivated.",
    incident_resolved: "Incident resolved successfully! Signage and dispatch orders executed."
  },
  es: {
    welcome: "¡Hola! Soy tu Conserje de IA del Estadio. ¿Cómo puedo ayudarte a navegar hoy?",
    default: "No estoy seguro de eso. ¡Intenta preguntar sobre rampas de accesibilidad, transporte, colas de las puertas o comida!",
    routing_accessibility: "♿ **Ruta de Accesibilidad Calculada:**\nAvance desde la Puerta C por la rampa sur, tome el ascensor 3 hasta el nivel 200 para llegar a la Sección 204. Evite las escaleras.",
    routing_standard: "🏃‍♂️ **Ruta Estándar Calculada:**\nAvance desde la Puerta C, suba las escaleras centrales directamente al nivel 100 y gire a la derecha para llegar a la Sección 112.",
    transit_info: "🚍 **Actualización de Transporte:**\nEl tren Meadowlands Line tiene alta afluencia. Espera de 45 min. Los traslados funcionan cada 5 min con normalidad.",
    gate_queues: "📊 **Tiempos de Espera de Puertas:**\n- Puerta A: < 5 min\n- Puerta B: 12 min\n- Puerta C: 25 min (Congestión)\n- Puerta D: 8 min",
    dining: "🍔 **Café Ecológico:**\nVisita el Green Corner Cafe cerca de la Sección 120. Envases 100% compostables. ¡Recicla por 50 puntos!",
    translate_req: "Traducción: \"Where is the ticket office?\" -> \"¿Dónde está la taquilla?\"",
    mic_active: "Escuchando... hable ahora.",
    mic_inactive: "Micrófono desactivado.",
    incident_resolved: "¡Incidente resuelto! Señalización y despachos ejecutados."
  },
  fr: {
    welcome: "Bonjour! Je suis votre concierge IA du stade. Comment puis-je vous aider aujourd'hui?",
    default: "Je ne suis pas sûr. Essayez de demander des informations sur les rampes d'accès, le transport, les files d'attente ou la restauration!",
    routing_accessibility: "♿ **Itinéraire Accessible:**\nDepuis la Porte C, utilisez la rampe sud, puis prenez l'ascenseur 3 vers le niveau 200 pour la Section 204. Évitez les escaliers.",
    routing_standard: "🏃‍♂️ **Itinéraire Standard:**\nDepuis la Porte C, montez les escaliers centraux jusqu'au niveau 100, puis tournez à droite pour la Section 112.",
    transit_info: "🚍 **Mise à Jour Transport:**\nLe train de la ligne Meadowlands est très fréquenté. Attente de 45 min. Navettes fluides toutes les 5 min.",
    gate_queues: "📊 **Temps d'attente aux portes:**\n- Porte A: < 5 min\n- Porte B: 12 min\n- Porte C: 25 min (Alerte Congestion)\n- Porte D: 8 min",
    dining: "🍔 **Eco Restauration:**\nVisitez le Green Corner Cafe près de la Section 120. Options végétariennes et emballages compostables. Gagnez 50 points de tri!",
    translate_req: "Traduction: \"Where is the ticket office?\" -> \"Où se trouve le guichet?\"",
    mic_active: "Écoute en cours... parlez maintenant.",
    mic_inactive: "Microphone désactivé.",
    incident_resolved: "Incident résolu! Panneaux d'affichage mis à jour."
  },
  pt: {
    welcome: "Olá! Sou o seu Concierge de IA do Estádio. Como posso ajudar você a navegar hoje?",
    default: "Não tenho certeza sobre isso. Tente perguntar sobre rampas de acessibilidade, transporte, filas nos portões ou alimentação!",
    routing_accessibility: "♿ **Rota de Acessibilidade:**\nSiga pelo Portão C usando a rampa sul, pegue o Elevador 3 até o nível 200 para chegar à Seção 204. Evite escadas.",
    routing_standard: "🏃‍♂️ **Rota Padrão:**\nSiga pelo Portão C, suba as escadas centrais até o nível 100, e vire à direita para a Seção 112.",
    transit_info: "🚍 **Status do Trânsito:**\nTrem Meadowlands com fluxo intenso (45 min de espera). Ônibus expressos normais a cada 5 min.",
    gate_queues: "📊 **Tempo de Espera nos Portões:**\n- Portão A: < 5 min\n- Portão B: 12 min\n- Portão C: 25 min (Congestionamento)\n- Portão D: 8 min",
    dining: "🍔 **Alimentação Sustentável:**\nGreen Corner Cafe perto da Seção 120. Embalagens ecológicas. Descarte e ganhe 50 pontos!",
    translate_req: "Tradução: \"Where is the ticket office?\" -> \"Onde fica a bilheteria?\"",
    mic_active: "Ouvindo... fale agora.",
    mic_inactive: "Microfone desativado.",
    incident_resolved: "Incidente resolvido com sucesso! Sinalização atualizada."
  },
  ar: {
    welcome: "مرحباً! أنا المساعد الذكي للاستاد. كيف يمكنني مساعدتك في التنقل اليوم؟",
    default: "أنا غير متأكد من ذلك. جرب السؤال عن مسارات ذوي الاحتياجات الخاصة، مواعيد المواصلات، أو أوقات الانتظار عند البوابات!",
    routing_accessibility: "♿ **مسار ذوي الاحتياجات الخاصة:**\nاتجه من البوابة C عبر المنحدر الجنوبي، ثم خذ المصعد 3 إلى الطابق 200 للوصول إلى القسم 204. تجنب السلالم.",
    routing_standard: "🏃‍♂️ **المسار العادي:**\nاتجه من البوابة C، واصعد السلالم المركزية مباشرة إلى الطابق 100، ثم انعطف يميناً للوصول إلى القسم 112.",
    transit_info: "🚍 **تحديث المواصلات:**\nقطار Meadowlands يشهد ازدحاماً شديداً (الانتظار 45 دقيقة). الحافلات تعمل بانتظام كل 5 دقائق.",
    gate_queues: "📊 **أوقات الانتظار عند البوابات:**\n- البوابة A: أقل من 5 دقائق\n- البوابة B: 12 دقيقة\n- البوابة C: 25 دقيقة (مزدحمة جداً)\n- البوابة D: 8 دقائق",
    dining: "🍔 **المقهى الصديق للبيئة:**\nزر مقهى Green Corner بالقرب من القسم 120. يقدم وجبات نباتية في عبوات قابلة للتحلل بالكامل. احصل على 50 نقطة عند إعادة التدوير!",
    translate_req: "ترجمة: \"Where is the ticket office?\" -> \"أين مكتب التذاكر؟\"",
    mic_active: "جاري الاستماع... تحدث الآن.",
    mic_inactive: "تم إيقاف الميكروفون.",
    incident_resolved: "تم حل المشكلة بنجاح! تم تحديث اللوحات الإلكترونية."
  },
  de: {
    welcome: "Hallo! Ich bin Ihr KI-Stadion-Concierge. Wie kann ich Ihnen heute helfen?",
    default: "Da bin ich mir nicht sicher. Fragen Sie mich nach barrierefreien Rampen, Fahrplänen, Gate-Wartezeiten oder Essen!",
    routing_accessibility: "♿ **Barrierefreie Route:**\nGehen Sie von Gate C über die Südrampe, nehmen Sie Aufzug 3 in die 2. Etage zu Block 204. Treppen vermeiden.",
    routing_standard: "🏃‍♂️ **Standardroute:**\nGehen Sie von Gate C über die Haupttreppe direkt in die 1. Etage, dann rechts abbiegen zu Block 112.",
    transit_info: "🚍 **Nahverkehrs-Update:**\nDie Meadowlands-Zuglinie ist stark überlastet. Wartezeit ca. 45 Min. Shuttles fahren alle 5 Min. ohne Verzögerung.",
    gate_queues: "📊 **Gate-Wartezeiten:**\n- Gate A: < 5 Min\n- Gate B: 12 Min\n- Gate C: 25 Min (Stau-Warnung)\n- Gate D: 8 Min",
    dining: "🍔 **Eco Cafe & Gastronomie:**\nBesuchen Sie das Green Corner Cafe bei Block 120. Vegane Optionen in kompostierbaren Bechern. Bringen Sie Becher zurück für 50 Punkte!",
    translate_req: "Übersetzung: \"Where is the ticket office?\" -> \"Wo ist der Fahrkartenschalter?\"",
    mic_active: "Ich höre zu... Bitte sprechen.",
    mic_inactive: "Mikrofon deaktiviert.",
    incident_resolved: "Vorfall gelöst! Beschilderung wurde angepasst."
  },
  ja: {
    welcome: "こんにちは！AIスタジアム・コンシェルジュです。本日のご案内をいたします。",
    default: "申し訳ありません。バリアフリールート、交通機関の運行状況、ゲートの待ち時間、お食事についてお尋ねください！",
    routing_accessibility: "♿ **バリアフリールート:**\nゲートCから南スロープを進み、エレベーター3で200レベルへ上がり、204セクションにお越しください。階段は避けてください。",
    routing_standard: "🏃‍♂️ **標準ルート:**\nゲートCから中央階段で100レベルへ上がり、右折して112セクションにお進みください。",
    transit_info: "🚍 **交通機関情報:**\nメドウランズ線電車は現在非常に混雑しており、待ち時間は約45分です。シャトルバスは5分間隔で平常運転しています。",
    gate_queues: "📊 **ゲート待ち時間:**\n- ゲートA: 5分未満（快適）\n- ゲートB: 12分（普通）\n- ゲートC: 25分（混雑・迂回推奨）\n- ゲートD: 8分",
    dining: "🍔 **エコ・カフェ:**\n120セクション近くのグリーン・コーナー・カフェをご利用ください。堆肥化可能な容器を使用しています。リサイクルで50ポイント獲得！",
    translate_req: "翻訳: \"Where is the ticket office?\" -> \"チケット売り場はどこですか？\"",
    mic_active: "聞き取り中... お話しください。",
    mic_inactive: "マイクをオフにしました。",
    incident_resolved: "事案の対応を完了しました。標識およびスタッフへの指示を送信しました。"
  }
};

// Simulated Operations Incidents database
export let ACTIVE_INCIDENTS = [
  {
    id: "incident-gate-c",
    title: "Ingress Backlog (Gate C)",
    category: "Crowd Control",
    severity: "High",
    timestamp: "21:05",
    description: "Gate C processing queue has backed up to 25 mins. Ingress telemetry spikes to 1,200 fans/min.",
    rawRecommendation: `**AI Decision Support Plan:**
1. **Dynamic Signage**: Trigger digital board update: *"GATE C CONGESTION. PROCEED TO GATE B OR D."*
2. **Crowd Re-routing**: Dispatch 6 volunteer guides to Gate C outer perimeter to direct incoming fans to Gate B (which has <12 min queue).
3. **App Broadcast**: Push proximity alert to fans within 500m of Gate C advising them of the gate diversion.
4. **Gate Optimization**: Instruct Gate C operations to open reserve lane 8 for quick scanning.`
  },
  {
    id: "incident-spill-102",
    title: "Liquid Spill (Sec 102 Concourse)",
    category: "Safety",
    severity: "Medium",
    timestamp: "21:12",
    description: "Slip hazard reported near food court ramp in Section 102. High foot traffic zone.",
    rawRecommendation: `**AI Decision Support Plan:**
1. **Clean Team Dispatch**: Automatically dispatch Cleanup Crew 4 with spill absorber kits.
2. **Safety Barrier**: Direct nearby Standby Volunteer 12 to cordon off the 2mx2m area.
3. **Digital Notification**: Push warning to the digital signage board at Section 102 food concourse.
4. **Resource Verification**: Check supply closet N4 for safety signage.`
  },
  {
    id: "incident-medical-nw",
    title: "Medical Assist (Ramp NW)",
    category: "Medical",
    severity: "Medium",
    timestamp: "21:14",
    description: "Fan reported feeling faint near Accessibility Ramp NW. Standby volunteer requesting support.",
    rawRecommendation: `**AI Decision Support Plan:**
1. **First Aid Dispatch**: Alert Medical Response Team B2 (stationed at North gate). Estimated arrival: 3 mins.
2. **Volunteer Guidance**: Instruct Volunteer Coordinator to guide Team B2 from North Gate access lane.
3. **App Integration**: Alert nearby venue staff of medical responder entry.`
  }
];

export function registerCustomIncident(title, category, severity, timestamp, description, location) {
  const newInc = {
    id: "incident-custom-" + Date.now(),
    title,
    category,
    severity,
    timestamp,
    description: `${description} (${location})`,
    location,
    rawRecommendation: null // generated dynamically by AI
  };
  ACTIVE_INCIDENTS.push(newInc);
  return newInc;
}

export class GenAIEngine {
  constructor() {
    this.currentLanguage = "en";
  }

  setLanguage(lang) {
    if (TRANSLATIONS[lang]) {
      this.currentLanguage = lang;
    }
  }

  // Processes fan's natural language inputs and provides simulated streaming response
  processFanQuery(rawText, callback) {
    const text = rawText.toLowerCase().trim();
    let responseKey = "default";

    // Basic semantic routing based on keywords
    if (text.includes("wheelchair") || text.includes("accessible") || text.includes("elevator") || text.includes("ramp") || text.includes("disabled")) {
      responseKey = "routing_accessibility";
    } else if (text.includes("seat") || text.includes("section") || text.includes("how do i get to") || text.includes("go to")) {
      if (text.includes("204") || text.includes("accessible seat")) {
        responseKey = "routing_accessibility";
      } else {
        responseKey = "routing_standard";
      }
    } else if (text.includes("transit") || text.includes("train") || text.includes("bus") || text.includes("subway") || text.includes("metro") || text.includes("rideshare") || text.includes("shuttle")) {
      responseKey = "transit_info";
    } else if (text.includes("gate") || text.includes("queue") || text.includes("line") || text.includes("wait") || text.includes("congestion")) {
      responseKey = "gate_queues";
    } else if (text.includes("food") || text.includes("dining") || text.includes("cafe") || text.includes("eat") || text.includes("recycle") || text.includes("green")) {
      responseKey = "dining";
    } else if (text.includes("translate") || text.includes("sign")) {
      responseKey = "translate_req";
    } else if (text.includes("hello") || text.includes("hi") || text.includes("welcome") || text.includes("hey")) {
      responseKey = "welcome";
    }

    const fullResponse = TRANSLATIONS[this.currentLanguage][responseKey] || TRANSLATIONS["en"][responseKey];

    // Simulate standard streaming / typewriter effect
    let currentText = "";
    let i = 0;
    const typingInterval = setInterval(() => {
      if (i < fullResponse.length) {
        currentText += fullResponse.charAt(i);
        callback(currentText, false); // Stream partial updates
        i++;
      } else {
        currentText = fullResponse;
        callback(currentText, true); // Finished
        clearInterval(typingInterval);
      }
    }, 15);
  }

  // Get incident copilot recommendation markdown (dynamically generated for custom events)
  getIncidentRecommendation(incidentId) {
    const incident = ACTIVE_INCIDENTS.find(inc => inc.id === incidentId);
    if (!incident) {
      return "Incident not found.";
    }
    
    if (incident.rawRecommendation) {
      return incident.rawRecommendation;
    }

    // Dynamic AI drafting based on category and fields
    const cat = incident.category || "Safety";
    const loc = incident.location || "Section concourse";
    const desc = incident.description || "";

    let draft = `**AI Decision Support Plan (Custom Fan-Reported incident):**\n`;
    
    if (cat.toLowerCase().includes("safety") || desc.toLowerCase().includes("spill") || desc.toLowerCase().includes("slip")) {
      draft += `1. **Dispatch Crew**: Dispatch CleanTeam Crew 2 to *${loc}* immediately with wet-floor warning signs.
2. **Dynamic Signage**: Direct signs in *${loc}* zone to display: *"CAUTION: SPEED DECREASE / WET FLOOR AHEAD."*
3. **Staff Alert**: Standby stewards in adjacent sections ordered to assist pedestrian traffic flow.`;
    } else if (cat.toLowerCase().includes("crowd") || desc.toLowerCase().includes("delay") || desc.toLowerCase().includes("queue")) {
      draft += `1. **Rerouting Directive**: Deploy 2 volunteer guides to *${loc}* to guide fans to less congested stairwells.
2. **Dynamic Display**: Update boards near *${loc}* to read: *"CONGESTION AHEAD. PLEASE SECURE SEATS VIA STAIRWELLS 4 & 5."*
3. **Mobile Notifications**: Broadcast alternate entrance alerts to fans with tickets near this sector.`;
    } else if (cat.toLowerCase().includes("medical")) {
      draft += `1. **Medical Response**: Dispatch First Aid Team C4 to *${loc}*. Est. travel time: 2.5 mins.
2. **Access Security**: Instruct nearest venue steward to clear path for responders.
3. **Staging Coordination**: Set up temporary monitoring status on Control Room boards.`;
    } else {
      draft += `1. **Task Assignment**: Alert Facility Maintenance Team to audit *${loc}* for repairs.
2. **Staff Update**: Dispatch standby supervisor to check reports.
3. **Control Log**: Log issue resolution status to security ledger.`;
    }

    return draft;
  }

  // Simulated Web Speech API - Text to Speech Narration
  narrateText(text) {
    if (!('speechSynthesis' in window)) return;
    
    // Cancel active narrations
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    // Try to match voice with selected language
    const voices = window.speechSynthesis.getVoices();
    const langCodes = { en: 'en-US', es: 'es-ES', fr: 'fr-FR', pt: 'pt-BR', ar: 'ar-SA', de: 'de-DE', ja: 'ja-JP' };
    const targetLang = langCodes[this.currentLanguage] || 'en-US';
    
    const matchVoice = voices.find(v => v.lang.startsWith(targetLang));
    if (matchVoice) {
      utterance.voice = matchVoice;
    }
    utterance.lang = targetLang;
    utterance.rate = 1.0;
    
    window.speechSynthesis.speak(utterance);
  }
}
