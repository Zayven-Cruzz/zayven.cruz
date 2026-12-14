const ACCESS_CODE = "0997";

const BINARY_MARKETS = {
  "𝐏𝐚𝐢𝐫𝐞𝐬 𝐁𝐢𝐧𝐚𝐢𝐫𝐞𝐬 𝐎𝐓𝐂 (𝐏𝐨𝐜𝐤𝐞𝐭 𝐎𝐩𝐭𝐢𝐨𝐧)": [
    "AUD/CAD OTC", "EUR/USD OTC", "GBP/USD OTC", "USD/JPY OTC", "USD/CHF OTC",
    "AUD/USD OTC", "USD/CAD OTC", "NZD/USD OTC", "EUR/GBP OTC", "EUR/JPY OTC",
    "GBP/JPY OTC", "AUD/JPY OTC", "CAD/JPY OTC", "CHF/JPY OTC", "NZD/JPY OTC",
    "EUR/AUD OTC", "GBP/AUD OTC", "EUR/CAD OTC", "GBP/CAD OTC", "AUD/CHF OTC",
    "CAD/CHF OTC", "NZD/CHF OTC", "EUR/CHF OTC", "GBP/CHF OTC", "EUR/NZD OTC",
    "GBP/NZD OTC", "AUD/NZD OTC", "NZD/CAD OTC", "USD/NOK OTC", "USD/SEK OTC",
    "USD/SGD OTC", "USD/MXN OTC", "USD/BRL OTC", "USD/TRY OTC", "USD/ZAR OTC",
    "USD/CNH OTC", "USD/HKD OTC", "EUR/TRY OTC", "EUR/RUB OTC", "USD/RUB OTC",
    "AED/CNY OTC", "BHD/CNY OTC", "KES/USD OTC", "NGN/USD OTC", "QAR/CNY OTC",
    "SAR/CNY OTC", "TND/USD OTC", "UAH/USD OTC", "YER/USD OTC", "JOD/CNY OTC"
  ],
  "𝐂𝐫𝐲𝐩𝐭𝐨 𝐁𝐢𝐧𝐚𝐢𝐫𝐞 & 𝐎𝐓𝐂": [
    "BTC/USD OTC", "ETH/USD OTC", "SOL/USD OTC", "TON/USD OTC", "XRP/USD OTC",
    "ADA/USD OTC", "DOGE/USD OTC", "LTC/USD OTC", "AVAX/USD OTC", "LINK/USD OTC",
    "DOT/USD OTC", "MATIC/USD OTC", "TRX/USD OTC", "BCH/USD OTC", "ETC/USD OTC",
    "UNI/USD OTC", "ATOM/USD OTC", "NEAR/USD OTC", "APT/USD OTC", "SHIB/USD OTC",
    "PEPE/USD OTC", "BONK/USD OTC", "SUI/USD OTC", "ARB/USD OTC", "OP/USD OTC"
  ],
  "𝐌𝐚𝐭𝐢𝐞̀𝐫𝐞𝐬 𝐏𝐫𝐞𝐦𝐢𝐞̀𝐫𝐞𝐬 𝐁𝐢𝐧𝐚𝐢𝐫𝐞 & 𝐎𝐓𝐂": [
    "GOLD OTC", "SILVER OTC", "PLATINUM OTC", "PALLADIUM OTC",
    "UKBrent OTC", "USCrude OTC", "Natural Gas OTC", "Copper OTC"
  ],
  "𝐈𝐧𝐝𝐢𝐜𝐞𝐬 & 𝐀𝐜𝐭𝐢𝐨𝐧𝐬 𝐁𝐢𝐧𝐚𝐢𝐫𝐞 𝐎𝐓𝐂": [
    "US 100 OTC", "SP 500 OTC", "DJI 30 OTC", "FTSE 100 OTC", "DAX 30 OTC",
    "CAC 40 OTC", "NIKKEI 225 OTC", "HSI 50 OTC", "ASX 200 OTC",
    "APPLE OTC", "TESLA OTC", "AMAZON OTC", "MICROSOFT OTC", "META OTC",
    "GOOGLE OTC", "NVIDIA OTC", "NETFLIX OTC", "COINBASE OTC", "INTEL OTC"
  ]
};

const state = {
  gains: 0,
  pertes: 0,
  skippedSignals: 0,
  cooldownRemaining: 0,
  soundEnabled: true,
  autoTimer: null,
  tradeTimer: null,
  candleTimer: null,
  tradeRemainingSec: 0,
  currentSignal: "NO_SIGNAL",
  signalLockedForTrade: false,
  pendingResultRow: null,
  locked: false,
  isScanning: false
};

function timeframeToSeconds(tf) {
  const map = { "5s": 5, "15s": 15, "30s": 30, "1m": 60, "2m": 120, "5m": 300 };
  return map[tf] || 60;
}

function formatSec(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function getSecondsUntilCandleClose(tf) {
  const period = timeframeToSeconds(tf);
  const nowSec = Math.floor(Date.now() / 1000);
  const rem = period - (nowSec % period);
  return rem === 0 ? period : rem;
}

function syncCandleTfLabel() {
  const tfEl = document.getElementById("candleTfSelect");
  const labelEl = document.getElementById("activeCandleTfLabel");
  const countEl = document.getElementById("candleCountdown");
  if (!tfEl || !labelEl || !countEl) return;
  const tf = tfEl.value;
  labelEl.textContent = tf;
  countEl.textContent = formatSec(getSecondsUntilCandleClose(tf));
}

function startCandleClock() {
  clearInterval(state.candleTimer);
  syncCandleTfLabel();
  state.candleTimer = setInterval(() => {
    const tfEl = document.getElementById("candleTfSelect");
    const countEl = document.getElementById("candleCountdown");
    if (!tfEl || !countEl) return;
    countEl.textContent = formatSec(getSecondsUntilCandleClose(tfEl.value));
  }, 1000);
}

function startTradeTimer(durationSec) {
  clearInterval(state.tradeTimer);
  state.tradeRemainingSec = durationSec;
  state.signalLockedForTrade = true;
  document.getElementById("tradeCountdown").textContent = formatSec(state.tradeRemainingSec);
  updateSessionStatusBadge();

  state.tradeTimer = setInterval(() => {
    state.tradeRemainingSec--;
    if (state.tradeRemainingSec <= 0) {
      clearInterval(state.tradeTimer);
      state.tradeRemainingSec = 0;
      state.signalLockedForTrade = false;
      document.getElementById("tradeCountdown").textContent = "00:00";
      updateSessionStatusBadge();
      document.getElementById("signalReason").textContent =
        `Temps du trade écoulé sur ${state.currentSignal}. Marquez GAIN (+1) ou PERTE (-1), ou lancez une nouvelle analyse.`;
    } else {
      document.getElementById("tradeCountdown").textContent = formatSec(state.tradeRemainingSec);
    }
  }, 1000);
}

function stopTradeTimer() {
  clearInterval(state.tradeTimer);
  state.tradeRemainingSec = 0;
  state.signalLockedForTrade = false;
  const el = document.getElementById("tradeCountdown");
  if (el) el.textContent = "--:--";
}

function populateMarkets(filterText = "") {
  const select = document.getElementById("assetSelect");
  if (!select) return;

  const previousValue = select.value;
  const query = filterText.trim().toLowerCase();

  select.innerHTML = "";
  let totalVisible = 0;
  let firstMatchValue = null;

  Object.entries(BINARY_MARKETS).forEach(([groupName, pairs]) => {
    const filtered = query
      ? pairs.filter(p => p.toLowerCase().includes(query))
      : pairs;

    if (filtered.length > 0) {
      const optgroup = document.createElement("optgroup");
      optgroup.label = groupName;

      filtered.forEach(pair => {
        const option = document.createElement("option");
        option.value = pair;
        option.textContent = pair;
        optgroup.appendChild(option);
        totalVisible++;
        if (!firstMatchValue) firstMatchValue = pair;
      });

      select.appendChild(optgroup);
    }
  });

  document.getElementById("assetCountBadge").textContent = `${totalVisible} Marchés Binary`;

  if (totalVisible === 0) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "Aucun marché trouvé";
    select.appendChild(opt);
    document.getElementById("searchResultInfo").textContent = `Aucun résultat pour "${filterText.trim()}"`;
  } else if (query) {
    select.value = firstMatchValue;
    document.getElementById("searchResultInfo").textContent = `${totalVisible} marché(s) trouvé(s) — Sélection : ${firstMatchValue}`;
  } else {
    if (previousValue && Array.from(select.options).some(o => o.value === previousValue)) {
      select.value = previousValue;
    } else {
      select.value = "AUD/CAD OTC";
    }
    document.getElementById("searchResultInfo").textContent = "Tous les marchés Binary Pocket Option (sans Forex)";
  }
}

function filterMarketList() {
  populateMarkets(document.getElementById("marketSearchInput").value);
}

function clearMarketSearch() {
  document.getElementById("marketSearchInput").value = "";
  populateMarkets("");
}

function playSignalTone(type) {
  if (!state.soundEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = type === "BUY" ? 880 : 520;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch (_) {}
}

function toggleSound() {
  state.soundEnabled = !state.soundEnabled;
  document.getElementById("soundBtn").textContent = state.soundEnabled ? "🔊 𝐒𝐎𝐍 : 𝐎𝐍" : "🔇 𝐒𝐎𝐍 : 𝐎𝐅𝐅";
}

function unlockBot() {
  const input = document.getElementById("passInput").value.trim();
  const err = document.getElementById("lockError");
  if (input === ACCESS_CODE) {
    document.getElementById("lockScreen").style.display = "none";
    err.textContent = "";
    document.getElementById("passInput").value = "";
    startCandleClock();
  } else {
    err.textContent = "Code incorrect. Veuillez réessayer.";
  }
}

function lockBotScreen() {
  stopAutoScan();
  document.getElementById("lockScreen").style.display = "flex";
  document.getElementById("passInput").focus();
}

function mapTfToBinanceInterval(tf) {
  const map = { "1m": "1m", "5m": "5m" };
  return map[tf] || "1m";
}

function toCryptoSymbol(asset) {
  const clean = asset.replace(/\s*OTC\s*/i, "").trim().toUpperCase();
  if (clean.endsWith("/USD")) {
    return clean.replace("/USD", "USDT");
  }
  return null;
}

async function fetchMarketCandles(asset) {
  const candleTf = document.getElementById("candleTfSelect").value;
  const symbol = toCryptoSymbol(asset);

  if (symbol) {
    try {
      const interval = mapTfToBinanceInterval(candleTf);
      const url = `https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${interval}&limit=16`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Réponse API invalide");

      const raw = await res.json();
      const candles = raw.map(k => ({
        open: parseFloat(k[1]),
        high: parseFloat(k[2]),
        low: parseFloat(k[3]),
        close: parseFloat(k[4])
      }));

      return candles.length >= 12 ? candles : null;
    } catch (err) {
      console.warn("Erreur chargement bougies réelles:", err);
      return null;
    }
  }

  return null;
}

function evaluateSolidBinary(candles) {
  const slice6 = candles.slice(-6);
  const slice2 = candles.slice(-2);
  const slice12 = candles.slice(-12);
  const last = slice6[slice6.length - 1];

  const netMove6 = last.close - slice6[0].open;
  let totalRange6 = 0;
  slice6.forEach(c => { totalRange6 += Math.abs(c.close - c.open); });
  const efficiency = totalRange6 === 0 ? 0 : Math.abs(netMove6) / totalRange6;
  const trendPass = efficiency >= 0.55;

  const body = Math.abs(last.close - last.open);
  const fullSize = Math.max(last.high - last.low, 0.000001);
  const bodyRatio = body / fullSize;
  const momentumPass = bodyRatio >= 0.54;

  const direction = netMove6 > 0 ? "BUY" : "SELL";

  const upperWick = last.high - Math.max(last.open, last.close);
  const lowerWick = Math.min(last.open, last.close) - last.low;
  const opposingWick = direction === "BUY" ? upperWick : lowerWick;
  const wickPass = opposingWick <= body * 0.6;

  const avgRange = slice6.reduce((sum, c) => sum + (c.high - c.low), 0) / slice6.length;
  const minVol = avgRange > 5000 ? 35
    : avgRange > 500 ? 9
    : avgRange > 5 ? 0.09
    : avgRange > 0.05 ? 0.03
    : 0.00016;
  const volPass = avgRange >= minVol;

  const alignPass = slice2.every(c => {
    const d = c.close - c.open;
    return direction === "BUY" ? d > 0 : d < 0;
  });

  const swingHigh = Math.max(...slice12.map(c => c.high));
  const swingLow = Math.min(...slice12.map(c => c.low));
  const swingSpan = Math.max(swingHigh - swingLow, 0.000001);
  const posInRange = (last.close - swingLow) / swingSpan;
  const zonePass = direction === "BUY" ? posInRange <= 0.92 : posInRange >= 0.08;

  let rawScore = 0;
  if (trendPass) rawScore += 28;
  if (momentumPass) rawScore += 20;
  if (wickPass) rawScore += 18;
  if (volPass) rawScore += 14;
  if (alignPass) rawScore += 12;
  if (zonePass) rawScore += 8;

  const bonus = Math.min(7, Math.round(efficiency * 7));
  const score = Math.min(98, rawScore + bonus);

  const corePass = trendPass && momentumPass && wickPass && volPass;

  let reason = "Signal solide validé : direction, impulsion et structure alignées.";
  if (!trendPass) reason = "Marché latéral / sans direction claire.";
  else if (!momentumPass) reason = "Impulsion de bougie trop faible.";
  else if (!wickPass) reason = "Mèche de rejet trop importante contre le signal.";
  else if (!volPass) reason = "Volatilité insuffisante.";
  else if (!alignPass) reason = "Continuité des dernières bougies incomplète.";
  else if (!zonePass) reason = "Prix proche d'un extrême local.";

  return {
    direction,
    score,
    corePass,
    reason,
    filters: { trendPass, momentumPass, wickPass, volPass, alignPass, zonePass }
  };
}

async function runAnalysis() {
  if (state.isScanning || state.locked) return;

  const maxLoss = parseInt(document.getElementById("maxLossInput").value, 10) || 3;
  const minConf = parseInt(document.getElementById("minConfidence").value, 10) || 78;
  const asset = document.getElementById("assetSelect").value;
  const candleTf = document.getElementById("candleTfSelect").value;
  const tradeDuration = document.getElementById("tradeDurationSelect").value;

  document.getElementById("thresholdText").textContent = minConf + "%";
  syncCandleTfLabel();

  if (!asset) {
    updateUI("NO_SIGNAL", 0, "Sélectionnez un marché Binary valide.");
    return;
  }

  if (state.pertes >= maxLoss) {
    lockSession(`Limite de pertes atteinte (${state.pertes}/${maxLoss}). Session verrouillée.`);
    return;
  }

  if (state.signalLockedForTrade && state.currentSignal !== "NO_SIGNAL") {
    updateUI(
      state.currentSignal,
      parseInt(document.getElementById("confidenceVal").textContent, 10) || 82,
      `Signal ${state.currentSignal} verrouillé (${formatSec(state.tradeRemainingSec)} restant). Pas d'inversion tant que le trade est en cours ou non noté.`
    );
    return;
  }

  if (state.cooldownRemaining > 0) {
    state.cooldownRemaining--;
    state.skippedSignals++;
    setFilterBadge("fRisk", false);
    updateSessionStatusBadge();
    updateUI("NO_SIGNAL", 0, `Cooldown actif après perte (${state.cooldownRemaining} scan restant).`);
    addLog(asset, `${candleTf}/${tradeDuration}`, "NO_SIGNAL", 0, "COOLDOWN", "Pause de sécurité après perte.");
    return;
  } else {
    setFilterBadge("fRisk", true);
    updateSessionStatusBadge();
  }

  state.isScanning = true;
  document.getElementById("scanBtn").disabled = true;
  updateUI("NO_SIGNAL", 0, "Chargement des bougies réelles en cours...");

  const candles = await fetchMarketCandles(asset);

  state.isScanning = false;
  if (!state.locked) {
    document.getElementById("scanBtn").disabled = false;
  }

  if (!candles || candles.length < 12) {
    setFilterBadge("fTrend", false);
    setFilterBadge("fMomentum", false);
    setFilterBadge("fWick", false);
    setFilterBadge("fVol", false);
    setFilterBadge("fAlign", false);
    setFilterBadge("fZone", false);

    state.currentSignal = "NO_SIGNAL";
    state.skippedSignals++;
    document.getElementById("btnRecordGain").disabled = true;
    document.getElementById("btnRecordPerte").disabled = true;
    stopTradeTimer();

    const msg = "Aucune donnée de bougie réelle disponible pour ce marché (OTC requiert votre propre flux / relay).";
    updateUI("NO_SIGNAL", 0, msg);
    addLog(asset, `${candleTf}/${tradeDuration}`, "NO_SIGNAL", 0, "BLOQUÉ", msg);
    return;
  }

  const result = evaluateSolidBinary(candles);

  setFilterBadge("fTrend", result.filters.trendPass);
  setFilterBadge("fMomentum", result.filters.momentumPass);
  setFilterBadge("fWick", result.filters.wickPass);
  setFilterBadge("fVol", result.filters.volPass);
  setFilterBadge("fAlign", result.filters.alignPass);
  setFilterBadge("fZone", result.filters.zonePass);

  let finalDecision = "NO_SIGNAL";
  let displayReason = result.reason;

  if (result.corePass && result.score >= minConf) {
    finalDecision = result.direction;
    state.currentSignal = finalDecision;

    document.getElementById("btnRecordGain").disabled = false;
    document.getElementById("btnRecordPerte").disabled = false;
    startTradeTimer(timeframeToSeconds(tradeDuration));
    playSignalTone(finalDecision);
    stopAutoScan();
  } else {
    state.currentSignal = "NO_SIGNAL";
    state.skippedSignals++;
    document.getElementById("btnRecordGain").disabled = true;
    document.getElementById("btnRecordPerte").disabled = true;
    stopTradeTimer();

    if (result.corePass && result.score < minConf) {
      displayReason = `Score (${result.score}%) sous le seuil (${minConf}%).`;
    }
  }

  updateUI(finalDecision, result.score, displayReason);
  const row = addLog(
    asset,
    `${candleTf}/${tradeDuration}`,
    finalDecision,
    result.score,
    finalDecision === "NO_SIGNAL" ? "BLOQUÉ" : "EN COURS",
    displayReason
  );
  if (finalDecision !== "NO_SIGNAL") {
    state.pendingResultRow = row;
  }
}

function recordResult(type) {
  if (state.currentSignal === "NO_SIGNAL") return;
  const maxLoss = parseInt(document.getElementById("maxLossInput").value, 10) || 3;

  if (type === "GAIN") {
    state.gains++;
  } else {
    state.pertes++;
    state.cooldownRemaining = 1;
  }

  if (state.pendingResultRow) {
    const resCell = state.pendingResultRow.querySelector(".res-cell");
    if (resCell) {
      resCell.textContent = type === "GAIN" ? "✅ GAIN (+1)" : "❌ PERTE (-1)";
      resCell.style.color = type === "GAIN" ? "var(--buy)" : "var(--sell)";
      resCell.style.fontWeight = "800";
    }
    state.pendingResultRow = null;
  }

  state.currentSignal = "NO_SIGNAL";
  document.getElementById("btnRecordGain").disabled = true;
  document.getElementById("btnRecordPerte").disabled = true;
  stopTradeTimer();
  updateStatsOnly();

  if (state.pertes >= maxLoss) {
    lockSession(`Limite de pertes atteinte (${state.pertes}/${maxLoss}). Bot v4 verrouillé.`);
  } else if (state.cooldownRemaining > 0) {
    setFilterBadge("fRisk", false);
    updateSessionStatusBadge();
    updateUI("NO_SIGNAL", 0, "PERTE enregistrée. 1 scan de cooldown activé.");
  } else {
    updateSessionStatusBadge();
    updateUI("NO_SIGNAL", 0, "GAIN enregistré. Prêt pour la prochaine analyse.");
  }
}

function updateSessionStatusBadge() {
  const badge = document.getElementById("sessionStatus");
  if (!badge) return;
  badge.classList.remove("locked", "cooldown", "active-signal");
  if (state.locked) {
    badge.classList.add("locked");
    badge.textContent = "𝐒𝐄𝐒𝐒𝐈𝐎𝐍 𝐁𝐋𝐎𝐐𝐔𝐄́𝐄";
  } else if (state.signalLockedForTrade && state.currentSignal !== "NO_SIGNAL") {
    badge.classList.add("active-signal");
    badge.textContent = `𝐒𝐈𝐆𝐍𝐀𝐋 ${state.currentSignal} 𝐕𝐄𝐑𝐑𝐎𝐔𝐈𝐋𝐋𝐄́`;
  } else if (state.cooldownRemaining > 0) {
    badge.classList.add("cooldown");
    badge.textContent = `𝐂𝐎𝐎𝐋𝐃𝐎𝐖𝐍 (${state.cooldownRemaining})`;
  } else {
    badge.textContent = "𝐒𝐄𝐒𝐒𝐈𝐎𝐍 𝐀𝐂𝐓𝐈𝐕𝐄";
  }
}

function updateStatsOnly() {
  document.getElementById("statGains").textContent = state.gains;
  document.getElementById("statPertes").textContent = state.pertes;

  const net = state.gains - state.pertes;
  const netEl = document.getElementById("statNet");
  netEl.textContent = (net > 0 ? "+" : "") + net;
  netEl.style.color = net >= 0 ? "var(--buy)" : "var(--sell)";

  document.getElementById("statSkipped").textContent = state.skippedSignals;

  const total = state.gains + state.pertes;
  const rate = total === 0 ? 0 : Math.round((state.gains / total) * 100);
  document.getElementById("statWinRate").textContent = rate + "%";
}

function updateUI(decision, score, reason) {
  const box = document.getElementById("signalBox");
  const label = document.getElementById("signalLabel");
  const reasonEl = document.getElementById("signalReason");
  const confVal = document.getElementById("confidenceVal");
  const confBar = document.getElementById("confidenceBar");
  if (!box || !label) return;

  box.className = "signal-box " + decision;
  label.textContent = decision === "NO_SIGNAL" ? "𝐍𝐎 𝐒𝐈𝐆𝐍𝐀𝐋" : decision;
  reasonEl.textContent = reason;
  confVal.textContent = score + "%";
  confBar.style.width = score + "%";

  updateStatsOnly();
}

function setFilterBadge(id, passed) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = passed ? "VALIDÉ" : "BLOQUÉ";
  el.className = passed ? "badge-pass" : "badge-fail";
}

function addLog(asset, tfCombo, decision, score, statusText, reason) {
  const tbody = document.getElementById("logBody");
  if (!tbody) return null;
  const tr = document.createElement("tr");
  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const color = decision === "BUY" ? "var(--buy)" : decision === "SELL" ? "var(--sell)" : "var(--grey-accent)";
  const resColor = statusText === "BLOQUÉ" || statusText === "COOLDOWN" ? "var(--grey-mid)" : "#ffffff";

  tr.innerHTML = `
    <td>${time}</td>
    <td>${asset}</td>
    <td>${tfCombo}</td>
    <td style="font-weight:800; color:${color};">${decision === "NO_SIGNAL" ? "NO SIGNAL" : decision}</td>
    <td>${score}%</td>
    <td class="res-cell" style="color:${resColor}; font-weight:700;">${statusText}</td>
    <td style="color:var(--grey-mid);">${reason}</td>
  `;

  tbody.insertBefore(tr, tbody.firstChild);
  if (tbody.children.length > 30) tbody.removeChild(tbody.lastChild);
  return tr;
}

function copySessionSummary() {
  const net = state.gains - state.pertes;
  const total = state.gains + state.pertes;
  const rate = total === 0 ? 0 : Math.round((state.gains / total) * 100);
  const text = `ZAYVEN AI SNIPER BOT v4 (Binary) — Gains: ${state.gains} | Pertes: ${state.pertes} | Net: ${net >= 0 ? "+" + net : net} | Win Rate: ${rate}% | No Signal: ${state.skippedSignals}`;
  navigator.clipboard?.writeText(text).catch(() => {});
}

function lockSession(msg) {
  state.locked = true;
  state.currentSignal = "NO_SIGNAL";
  stopAutoScan();
  stopTradeTimer();
  document.getElementById("scanBtn").disabled = true;
  document.getElementById("autoBtn").disabled = true;
  document.getElementById("btnRecordGain").disabled = true;
  document.getElementById("btnRecordPerte").disabled = true;

  setFilterBadge("fRisk", false);
  updateSessionStatusBadge();
  updateUI("NO_SIGNAL", 0, msg);
}

function stopAutoScan() {
  if (state.autoTimer) {
    clearInterval(state.autoTimer);
    state.autoTimer = null;
  }
  const autoBtn = document.getElementById("autoBtn");
  if (autoBtn) autoBtn.textContent = "𝐀𝐮𝐭𝐨-𝐒𝐜𝐚𝐧 : 𝐎𝐅𝐅";
}

function toggleAuto() {
  if (state.locked) return;
  if (state.autoTimer) {
    stopAutoScan();
  } else {
    runAnalysis();
    if (state.currentSignal === "NO_SIGNAL" && !state.locked) {
      state.autoTimer = setInterval(runAnalysis, 5000);
      document.getElementById("autoBtn").textContent = "𝐀𝐮𝐭𝐨-𝐒𝐜𝐚𝐧 : 𝐎𝐍 (5𝐬)";
    }
  }
}

function resetSession() {
  stopAutoScan();
  stopTradeTimer();

  state.gains = 0;
  state.pertes = 0;
  state.skippedSignals = 0;
  state.cooldownRemaining = 0;
  state.currentSignal = "NO_SIGNAL";
  state.pendingResultRow = null;
  state.locked = false;
  state.isScanning = false;

  document.getElementById("scanBtn").disabled = false;
  document.getElementById("autoBtn").disabled = false;
  document.getElementById("btnRecordGain").disabled = true;
  document.getElementById("btnRecordPerte").disabled = true;

  setFilterBadge("fRisk", true);
  updateSessionStatusBadge();

  document.getElementById("logBody").innerHTML = "";
  updateUI("NO_SIGNAL", 0, "Session Binary v4 réinitialisée. Prêt pour l'analyse.");
}

function startBotEngine() {
  populateMarkets("");
  startCandleClock();
  updateStatsOnly();
  updateSessionStatusBadge();
}
    
