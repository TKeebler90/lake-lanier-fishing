"use strict";
/* Lake Lanier Fishing Tracker — static mirror.
   Weather logic mirrors the Space's server actions: Open-Meteo main forecast
   (34.17, -83.98) + US GFS rain probability, scored 0–100 the same way.
   Report content (species, lake conditions, sources) comes from SNAPSHOT in
   data.js, labeled with its as-of date. */

const FORECAST_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=34.17&longitude=-83.98" +
  "&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl" +
  "&daily=temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_gusts_10m_max,weather_code,sunrise,sunset" +
  "&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FNew_York&forecast_days=7";
const RAIN_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=34.17&longitude=-83.98" +
  "&hourly=precipitation_probability&models=gfs_global&timezone=America%2FNew_York&forecast_days=7";
const GAUGE_URL =
  "https://waterservices.usgs.gov/nwis/iv/?format=json&sites=02334430&period=P1D&parameterCd=00010";

const $ = (id) => document.getElementById(id);
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- Weather helpers (ported from the Space's server actions) ---------- */

const WMO = {
  0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
  45: "Fog", 48: "Fog", 51: "Light drizzle", 53: "Drizzle", 55: "Drizzle",
  56: "Freezing drizzle", 57: "Freezing drizzle", 61: "Light rain", 63: "Rain", 65: "Heavy rain",
  66: "Freezing rain", 67: "Freezing rain", 71: "Light snow", 73: "Snow", 75: "Heavy snow", 77: "Snow grains",
  80: "Light showers", 81: "Showers", 82: "Heavy showers", 85: "Snow showers", 86: "Snow showers",
  95: "Thunderstorms", 96: "Thunderstorms with hail", 99: "Thunderstorms with hail",
};
const conditionFor = (code) => WMO[code] ?? "Unknown";
const COMPASS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
const compassFor = (deg) => COMPASS[Math.round((((deg % 360) + 360) % 360) / 22.5) % 16];

function daylightRainChance(hourly, dateStr, sunriseIso, sunsetIso) {
  if (!hourly || !sunriseIso || !sunsetIso) return null;
  const sunriseMin = Number(sunriseIso.slice(11, 13)) * 60 + Number(sunriseIso.slice(14, 16));
  const sunsetMin = Number(sunsetIso.slice(11, 13)) * 60 + Number(sunsetIso.slice(14, 16));
  let max = null;
  hourly.time.forEach((t, i) => {
    if (t.slice(0, 10) !== dateStr) return;
    const p = hourly.precipitation_probability[i];
    if (p === null || p === undefined) return;
    const start = Number(t.slice(11, 13)) * 60;
    if (start < sunsetMin && start + 60 > sunriseMin) max = Math.max(max ?? 0, p);
  });
  return max;
}

function daylightRainHours(hourly, dateStr, sunriseIso, sunsetIso) {
  if (!hourly || !sunriseIso || !sunsetIso) return [];
  const sunriseMin = Number(sunriseIso.slice(11, 13)) * 60 + Number(sunriseIso.slice(14, 16));
  const sunsetMin = Number(sunsetIso.slice(11, 13)) * 60 + Number(sunsetIso.slice(14, 16));
  const out = [];
  hourly.time.forEach((t, i) => {
    if (t.slice(0, 10) !== dateStr) return;
    const p = hourly.precipitation_probability[i];
    if (p === null || p === undefined) return;
    const start = Number(t.slice(11, 13)) * 60;
    if (start < sunsetMin && start + 60 > sunriseMin) out.push({ time: t.slice(11, 16), chance: p });
  });
  return out;
}

/* Exact port of the Space's server scoreDay: raw forecast values in,
   score + factor breakdown out. Display rounding happens at render. */
function scoreDay(input) {
  const factors = [];
  let score = 100;

  const wind = input.windMax;
  if (wind == null) {
    factors.push({ label: "Wind", detail: "Wind forecast unavailable", delta: 0 });
  } else if (wind <= 5) {
    factors.push({ label: "Wind", detail: `Light wind, up to ${Math.round(wind)} mph — easy paddling and easy boat control from the bank`, delta: 0 });
  } else if (wind <= 8) {
    factors.push({ label: "Wind", detail: `Breezy at up to ${Math.round(wind)} mph — still comfortable for a kayak`, delta: -8 });
    score -= 8;
  } else if (wind <= 11) {
    factors.push({ label: "Wind", detail: `Wind up to ${Math.round(wind)} mph — a workout paddling back into it; exposed points get choppy`, delta: -18 });
    score -= 18;
  } else if (wind <= 14) {
    factors.push({ label: "Wind", detail: `Wind up to ${Math.round(wind)} mph — tough for a kayak; shore fishing the lee side is the better call`, delta: -30 });
    score -= 30;
  } else if (wind <= 17) {
    factors.push({ label: "Wind", detail: `Strong wind up to ${Math.round(wind)} mph — main-lake kayak water is rough`, delta: -45 });
    score -= 45;
  } else {
    factors.push({ label: "Wind", detail: `Wind up to ${Math.round(wind)} mph — too rough for a kayak on open water`, delta: -60 });
    score -= 60;
  }

  const gust = input.gustMax;
  if (gust == null) {
    factors.push({ label: "Gusts", detail: "Gust forecast unavailable", delta: 0 });
  } else if (gust <= 12) {
    factors.push({ label: "Gusts", detail: `Gusts only to ${Math.round(gust)} mph — no surprise pushes off a spot`, delta: 0 });
  } else if (gust <= 18) {
    factors.push({ label: "Gusts", detail: `Gusts to ${Math.round(gust)} mph — occasional pushes, manageable`, delta: -6 });
    score -= 6;
  } else if (gust <= 24) {
    factors.push({ label: "Gusts", detail: `Gusts to ${Math.round(gust)} mph — casts get pushed around and anchoring a kayak takes work`, delta: -14 });
    score -= 14;
  } else if (gust <= 30) {
    factors.push({ label: "Gusts", detail: `Gusts to ${Math.round(gust)} mph — hard to hold position or cast light baits`, delta: -24 });
    score -= 24;
  } else {
    factors.push({ label: "Gusts", detail: `Gusts to ${Math.round(gust)} mph — dangerous for a small kayak in gusts this strong`, delta: -36 });
    score -= 36;
  }

  const rain = input.rainChance;
  if (rain == null) {
    factors.push({ label: "Rain", detail: "Daylight rain chance unavailable", delta: 0 });
  } else if (rain <= 10) {
    factors.push({ label: "Rain", detail: `Only a ${Math.round(rain)}% chance of rain between sunrise and sunset — dry day on the water`, delta: 0 });
  } else if (rain <= 30) {
    factors.push({ label: "Rain", detail: `${Math.round(rain)}% chance of rain between sunrise and sunset — a passing shower is possible`, delta: -6 });
    score -= 6;
  } else if (rain <= 50) {
    factors.push({ label: "Rain", detail: `${Math.round(rain)}% chance of rain between sunrise and sunset — expect to get rained on at some point`, delta: -14 });
    score -= 14;
  } else if (rain <= 70) {
    factors.push({ label: "Rain", detail: `${Math.round(rain)}% chance of rain between sunrise and sunset — wet day; launches and banks get slick`, delta: -24 });
    score -= 24;
  } else {
    factors.push({ label: "Rain", detail: `${Math.round(rain)}% chance of rain between sunrise and sunset — a washout is likely`, delta: -34 });
    score -= 34;
  }

  const high = input.high;
  const low = input.low;
  if (high == null) {
    factors.push({ label: "Temperature", detail: "Temperature forecast unavailable", delta: 0 });
  } else if (high >= 55 && high <= 75) {
    factors.push({ label: "Temperature", detail: `High of ${Math.round(high)}°F — right in the comfortable range for a long session`, delta: 0 });
  } else if ((high >= 48 && high < 55) || (high > 75 && high <= 82)) {
    factors.push({ label: "Temperature", detail: `High of ${Math.round(high)}°F — a layer more or less than usual and you're fine`, delta: -5 });
    score -= 5;
  } else if ((high >= 40 && high < 48) || (high > 82 && high <= 88)) {
    factors.push({ label: "Temperature", detail: `High of only ${Math.round(high)}°F — cold hands slow down rigging and knot-tying`, delta: -12 });
    score -= 12;
  } else {
    factors.push({ label: "Temperature", detail: `High of ${Math.round(high)}°F — temperature alone makes a long session a grind`, delta: -20 });
    score -= 20;
  }
  if (low != null && low < 32 && high != null) {
    factors.push({ label: "Temperature", detail: `Low of ${Math.round(low)}°F — below freezing overnight, so ramps and docks can be icy at first light`, delta: -6 });
    score -= 6;
  }

  score = Math.max(0, Math.min(100, score));
  const rating = score >= 80 ? "Excellent" : score >= 65 ? "Good" : score >= 50 ? "Fair" : score >= 35 ? "Poor" : "Rough";
  return { ...input, score, rating, factors };
}

function scoreColor(score) {
  if (score >= 65) return "var(--good)";
  if (score >= 50) return "var(--fair)";
  if (score >= 35) return "var(--poor)";
  return "var(--danger)";
}

function parseWeather(data, rainData) {
  const d = data.daily;
  const hourly = rainData && rainData.hourly && Array.isArray(rainData.hourly.time) ? rainData.hourly : null;
  const days = d.time.map((date, i) => scoreDay({
    date,
    high: d.temperature_2m_max?.[i] ?? null,
    low: d.temperature_2m_min?.[i] ?? null,
    windMax: d.wind_speed_10m_max?.[i] ?? null,
    gustMax: d.wind_gusts_10m_max?.[i] ?? null,
    rainChance: daylightRainChance(hourly, date, d.sunrise[i], d.sunset[i]),
    rainHours: daylightRainHours(hourly, date, d.sunrise[i], d.sunset[i]),
    weatherCode: d.weather_code?.[i] ?? null,
    sunrise: d.sunrise[i] ? d.sunrise[i].slice(11, 16) : null,
    sunset: d.sunset[i] ? d.sunset[i].slice(11, 16) : null,
  }));
  const c = data.current ?? {};
  return {
    current: {
      tempF: c.temperature_2m ?? null,
      condition: c.weather_code != null ? conditionFor(c.weather_code) : null,
      windMph: c.wind_speed_10m ?? null,
      windDir: c.wind_direction_10m != null ? compassFor(c.wind_direction_10m) : null,
      gustMph: c.wind_gusts_10m ?? null,
      pressureInHg: c.pressure_msl != null ? Math.round(c.pressure_msl * 0.02953 * 100) / 100 : null,
    },
    days,
  };
}

async function fetchGauge() {
  try {
    const res = await fetch(GAUGE_URL);
    if (!res.ok) return null;
    const json = await res.json();
    const values = json?.value?.timeSeries?.[0]?.values?.[0]?.value;
    if (!Array.isArray(values) || values.length === 0) return null;
    const last = values[values.length - 1];
    const c = Number(last.value);
    if (!Number.isFinite(c) || c <= -999990) return null;
    return { tempF: Math.round(((c * 9) / 5 + 32) * 10) / 10, time: last.dateTime };
  } catch {
    return null;
  }
}

/* ---------- Formatting helpers ---------- */

function fmtDay(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return {
    weekday: dt.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }),
    monthDay: dt.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
  };
}
function fmtUpdated(iso) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(new Date(iso));
}
function fmtClock(hhmm) {
  if (!hhmm) return "—";
  const [h, m] = hhmm.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}
function hourLabel(time) {
  const [h = 0] = time.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12} ${suffix}`;
}
function sunriseMinutes(hhmm) {
  if (!hhmm) return null;
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}
function fmtMinutes(total) {
  const h = Math.floor(total / 60);
  const m = total % 60;
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

function launchWindow(day) {
  const sr = sunriseMinutes(day.sunrise);
  const early = (minutesAfter) => (sr == null ? null : `${fmtMinutes(sr - 15)}–${fmtMinutes(sr + minutesAfter)}`);
  const code = day.weatherCode ?? null;
  if (code === 95 || code === 96 || code === 99) {
    return { label: "First light", windowText: early(120), reason: "Get out at dawn and be off the water well before storms build." };
  }
  if (day.high != null && day.high < 45) {
    return { label: "Late morning", windowText: "10:00 AM–1:00 PM", reason: "Wait for the day to warm up — the bite picks up as the water warms." };
  }
  if (day.windMax != null && day.windMax >= 14) {
    return { label: "Early morning", windowText: early(150), reason: "Winds are usually lightest early, before the day's gusts build." };
  }
  if (day.rainChance != null && day.rainChance >= 50) {
    return { label: "Early morning", windowText: early(150), reason: "Beat the rain — the bite often turns on just ahead of it." };
  }
  if (day.high != null && day.high >= 85) {
    return { label: "Early morning", windowText: early(150), reason: "Beat the heat — fish feed early, then go deep." };
  }
  return { label: "First light", windowText: early(150), reason: "Low light at dawn is prime feeding time — launch just before sunrise." };
}

/* Port of the Space's RainChart: percent scale on the right, hour labels
   along the bottom, filled area under the hourly line. */
function rainChartSvg(hours) {
  const W = 340, H = 190, top = 8, bottom = 26, left = 2, right = 42;
  const plotW = W - left - right;
  const plotH = H - top - bottom;
  const n = hours.length;
  const x = (i) => left + (n <= 1 ? plotW / 2 : (i / (n - 1)) * plotW);
  const y = (chance) => top + (1 - Math.max(0, Math.min(100, chance)) / 100) * plotH;
  const line = hours.map((h, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(h.chance).toFixed(1)}`).join(" ");
  const area = `${line} L${x(n - 1).toFixed(1)},${(top + plotH).toFixed(1)} L${x(0).toFixed(1)},${(top + plotH).toFixed(1)} Z`;
  const labelIdx = new Set([0, n - 1]);
  for (let i = 0; i < n; i += 3) labelIdx.add(i);
  if (n > 3) labelIdx.delete(n - 2); // keep the final hour's label from colliding with its neighbor
  const summary = hours.map((h) => `${hourLabel(h.time)} ${Math.round(h.chance)}%`).join(", ");
  const grid = [0, 20, 40, 60, 80, 100].map((g) => `
    <line x1="${left}" x2="${left + plotW}" y1="${y(g)}" y2="${y(g)}" stroke="var(--border)" stroke-width="${g === 0 ? 1.4 : 1}" ${g === 0 ? "" : 'stroke-dasharray="3 4"'} />
    <text x="${left + plotW + 7}" y="${y(g) + 4}" font-size="11" font-weight="600" fill="var(--dim)">${g}%</text>`).join("");
  const xlabels = hours.map((h, i) => labelIdx.has(i)
    ? `<text x="${x(i)}" y="${H - 6}" text-anchor="${i === 0 ? "start" : i === n - 1 ? "end" : "middle"}" font-size="11" fill="var(--dim)">${esc(hourLabel(h.time))}</text>`
    : "").join("");
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Hourly rain chance from sunrise to sunset: ${esc(summary)}" style="width:100%;height:auto;display:block">${grid}<path d="${area}" fill="var(--accent)" opacity="0.22" /><path d="${line}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />${xlabels}</svg>`;
}

/* ---------- Popups ---------- */

function openPopup(html, label) {
  closePopup();
  const root = $("popup-root");
  const backdrop = document.createElement("div");
  backdrop.className = "popup-backdrop";
  backdrop.setAttribute("role", "dialog");
  backdrop.setAttribute("aria-modal", "true");
  backdrop.setAttribute("aria-label", label);
  backdrop.innerHTML = `<div class="popup">${html}</div>`;
  backdrop.addEventListener("click", (e) => { if (e.target === backdrop) closePopup(); });
  backdrop.querySelectorAll("[data-close]").forEach((btn) => btn.addEventListener("click", closePopup));
  root.appendChild(backdrop);
  const closeBtn = backdrop.querySelector("[data-close]");
  if (closeBtn) closeBtn.focus();
}
function closePopup() {
  $("popup-root").innerHTML = "";
}
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePopup(); });

function openBaitPopup(name, speciesName) {
  const info = baitInfo(name, speciesName);
  openPopup(`
    <button type="button" class="popup-close" data-close aria-label="Close bait photo">Close ✕</button>
    <img class="bait-photo" src="${esc(info.image)}" alt="${esc(info.alt)}">
    <div class="popup-body">
      <h3>${esc(info.name)}</h3>
      <p class="meta">${esc(info.type)} · listed for ${esc(speciesName)} in the current reports</p>
      <p class="blurb">${esc(info.blurb)}</p>
      <p class="credit">${info.creditUrl ? `<a href="${esc(info.creditUrl)}" target="_blank" rel="noopener">${esc(info.credit)}</a>` : esc(info.credit)}</p>
    </div>`, `Photo of ${info.name}`);
}

function openRainPopup(day) {
  const { weekday, monthDay } = fmtDay(day.date);
  const hours = day.rainHours ?? [];
  const peak = hours.reduce((best, h) => (best == null || h.chance > best.chance ? h : best), null);
  const body = hours.length > 0
    ? `${rainChartSvg(hours)}
       <p class="rain-meta">Sunrise ${esc(fmtClock(day.sunrise))} · Sunset ${esc(fmtClock(day.sunset))}${peak ? ` · Highest chance ${Math.round(peak.chance)}% around ${esc(hourLabel(peak.time))}.` : ""}</p>
       <ul class="rain-hours">${hours.map((h) => `<li><span class="t">${esc(hourLabel(h.time))}</span><span class="v">${Math.round(h.chance)}%</span></li>`).join("")}</ul>`
    : `<p class="rain-meta">Hourly rain data isn't available for this day in the latest refresh — the headline figure still covers sunrise to sunset. Try Refresh for a fresh pull.</p>`;
  openPopup(`
    <div class="popup-head">
      <div>
        <h3 style="font-family:var(--font-display);font-size:20px;font-weight:700;margin:0">Chance of rain</h3>
        <p class="meta" style="margin:4px 0 0;font-size:13px;color:var(--dim)">${esc(weekday)} ${esc(monthDay)} · ${day.rainChance != null ? `${Math.round(day.rainChance)}%` : "—"} between sunrise and sunset</p>
      </div>
      <button type="button" class="popup-close-light" data-close aria-label="Close rain graph">Close ✕</button>
    </div>
    <div class="popup-body">${body}</div>`, `Rain chance graph for ${weekday} ${monthDay}`);
}

/* ---------- Rendering: conditions + outlook ---------- */

let weatherState = null; // { current, days, gauge, loadedAt }

function renderConditions() {
  const box = $("conditions");
  if (!weatherState) { box.innerHTML = ""; return; }
  const c = weatherState.current;
  const lake = SNAPSHOT.lake;
  const gaugeTempF = weatherState.gauge ? weatherState.gauge.tempF : lake.gaugeTempF;
  const lakeStats = [
    lake.levelText ? `<div><dt>Lake level</dt><dd>${esc(lake.levelText)}</dd></div>` : "",
    lake.waterTempText ? `<div><dt>Water temp</dt><dd>${esc(lake.waterTempText)}</dd></div>` : "",
    lake.clarity ? `<div><dt>Clarity</dt><dd>${esc(lake.clarity)}</dd></div>` : "",
    gaugeTempF != null ? `<div><dt>River below dam</dt><dd>${gaugeTempF.toFixed(1)}°F <span style="font-size:11px;font-weight:400;color:rgba(255,255,255,.55)">USGS</span></dd></div>` : "",
  ].join("");
  box.innerHTML = `
    <section class="hero" aria-label="On the lake now">
      <div class="hero-main">
        <div class="hero-top">
          <p class="eyebrow">On the lake now</p>
          ${c.condition ? `<span class="hero-cond">${esc(c.condition)}</span>` : ""}
        </div>
        <div class="hero-now">
          <p class="hero-temp">${c.tempF != null ? `${Math.round(c.tempF)}°` : "—"}<span class="unit">F</span></p>
          <dl class="hero-stats">
            <div><dt>Wind</dt><dd>${c.windMph != null ? `${Math.round(c.windMph)} mph${c.windDir ? ` ${esc(c.windDir)}` : ""}` : "—"}${c.gustMph != null ? `<span class="sub">gusts ${Math.round(c.gustMph)} mph</span>` : ""}</dd></div>
            <div><dt>Pressure</dt><dd>${c.pressureInHg != null ? c.pressureInHg.toFixed(2) : "—"}<span class="sub" style="display:inline;margin-left:4px">inHg</span></dd></div>
          </dl>
        </div>
      </div>
      <div class="hero-lake">
        <h3>Lake conditions${lake.reportDate ? ` · Reported ${esc(lake.reportDate)}` : ""}</h3>
        <dl>${lakeStats}</dl>
        ${SNAPSHOT.sources.length > 0 ? `<p class="src">From ${SNAPSHOT.sources.slice(0, 3).map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>`).join(" · ")}</p>` : ""}
      </div>
    </section>`;
}

function renderOutlook() {
  const section = $("outlook");
  if (!weatherState) { section.hidden = true; return; }
  section.hidden = false;
  const days = weatherState.days;
  let bestIdx = -1, bestScore = -1;
  days.forEach((day, i) => { if (day.score > bestScore) { bestScore = day.score; bestIdx = i; } });
  const best = bestIdx >= 0 ? days[bestIdx] : null;
  if (best) {
    const bf = fmtDay(best.date);
    const bestLaunch = launchWindow(best);
    $("best-banner").innerHTML = `
      <div class="best-banner">
        <span aria-hidden="true" style="font-size:16px;line-height:1.3">★</span>
        <p style="margin:0"><strong>Best time to launch:</strong> ${esc(bestLaunch.label.toLowerCase())}${bestLaunch.windowText ? `, ${esc(bestLaunch.windowText)}` : ""} — on ${esc(bf.weekday)} ${esc(bf.monthDay)}, the week's best day.</p>
      </div>`;
  } else {
    $("best-banner").innerHTML = "";
  }
  $("day-cards").innerHTML = days.map((day, i) => {
    const { weekday, monthDay } = fmtDay(day.date);
    const launch = launchWindow(day);
    const isBest = i === bestIdx;
    const rainBtn = day.rainChance != null
      ? `<button type="button" class="rain-btn pill-btn" data-rain="${i}" aria-haspopup="dialog" aria-label="Rain ${Math.round(day.rainChance)} percent between sunrise and sunset — see the hourly graph for ${esc(weekday)} ${esc(monthDay)}">Rain ${Math.round(day.rainChance)}% <span class="win">(sunrise–sunset)</span> <svg aria-hidden="true" width="13" height="11" viewBox="0 0 13 11" style="flex-shrink:0;color:var(--accent)"><path d="M1 10 L4 5 L7 7 L10 2 L12 4 L12 10 Z" fill="currentColor" opacity="0.35" /><path d="M1 10 L4 5 L7 7 L10 2 L12 4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round" /></svg></button>`
      : `<span>Rain — <span style="color:var(--dim-2)">(sunrise–sunset)</span></span>`;
    return `
    <article class="card day-card${isBest ? " best" : ""}">
      <div class="day-flex">
        <div class="day-when">
          <div class="wd">${esc(weekday)}</div>
          <div class="md">${esc(monthDay)}</div>
          <div class="score-ring" style="border-color:${scoreColor(day.score)}" aria-label="Score ${day.score} out of 100"><span style="color:${scoreColor(day.score)}">${day.score}</span></div>
          <div class="score-of">/ 100</div>
        </div>
        <div class="day-main">
          <div class="day-rating-row">
            <span class="day-rating">${esc(day.rating)}</span>
            ${isBest ? `<span class="best-chip">★ BEST BET</span>` : ""}
          </div>
          <div class="day-facts">
            <span><strong>Low ${day.low != null ? `${Math.round(day.low)}°` : "—"}</strong> · <strong>High ${day.high != null ? `${Math.round(day.high)}°` : "—"}</strong></span>
            <span class="sep" aria-hidden="true">|</span>
            <span>Wind ${day.windMax != null ? Math.round(day.windMax) : "—"} mph · gusts ${day.gustMax != null ? Math.round(day.gustMax) : "—"}</span>
            <span class="sep" aria-hidden="true">|</span>
            ${rainBtn}
          </div>
          <p class="day-sun">Sunrise ${esc(fmtClock(day.sunrise))} · Sunset ${esc(fmtClock(day.sunset))}</p>
          <p class="launch-box"><span class="lbl">Best launch — ${esc(launch.label)}${launch.windowText ? `, ${esc(launch.windowText)}` : ""}</span> <span class="why">· ${esc(launch.reason)}</span></p>
          <button type="button" class="why-btn pill-btn" data-why="${i}" aria-expanded="false" aria-label="Why this rating for ${esc(weekday)} ${esc(monthDay)}">Why this rating <span class="arrow" aria-hidden="true">▼</span></button>
        </div>
      </div>
      <div data-factors="${i}" hidden>
        <ul class="factors">
          ${day.factors.map((f) => `<li><span class="delta ${f.delta < 0 ? "neg" : "zero"}">${f.delta === 0 ? "±0" : f.delta}</span><span><strong>${esc(f.label)}:</strong> <span class="detail">${esc(f.detail)}</span></span></li>`).join("")}
          <li class="foot">Scores start at 100 and lose points for wind, gusts, rain chance, and temperature — judged for kayak and shore fishing, not a powerboat.</li>
        </ul>
      </div>
    </article>`;
  }).join("");

  $("day-cards").querySelectorAll("[data-why]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const panel = $("day-cards").querySelector(`[data-factors="${btn.dataset.why}"]`);
      const open = panel.hidden;
      panel.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      btn.querySelector(".arrow").textContent = open ? "▲" : "▼";
    });
  });
  $("day-cards").querySelectorAll("[data-rain]").forEach((btn) => {
    btn.addEventListener("click", () => openRainPopup(days[Number(btn.dataset.rain)]));
  });
}

/* ---------- Rendering: what's biting ---------- */

let selectedSpecies = new Set();

const titleCase = (name) => name.replace(/\b\w/g, (ch) => ch.toUpperCase());

function renderBiting() {
  $("snapshot-note").textContent = `Fishing reports as of ${fmtUpdated(SNAPSHOT.fetchedAt)}${SNAPSHOT.lake.reportDate ? ` (reported ${SNAPSHOT.lake.reportDate})` : ""}. Weather and the river gauge above stay live; this section updates when the tracker is refreshed.`;
  const filters = $("biting-filters");
  const allBtn = `<button type="button" class="filter-btn pill-btn${selectedSpecies.size === 0 ? " on-yellow" : ""}" data-species-all aria-pressed="${selectedSpecies.size === 0}">All fish</button>`;
  const speciesBtns = SNAPSHOT.species.map((s) => {
    const on = selectedSpecies.has(s.name);
    return `<button type="button" class="filter-btn pill-btn${on ? " on-yellow" : ""}" data-species="${esc(s.name)}" aria-pressed="${on}">${esc(titleCase(s.name))}</button>`;
  }).join("");
  filters.innerHTML = allBtn + speciesBtns;
  filters.querySelector("[data-species-all]").addEventListener("click", () => { selectedSpecies.clear(); renderBiting(); });
  filters.querySelectorAll("[data-species]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.dataset.species;
      if (selectedSpecies.has(name)) selectedSpecies.delete(name); else selectedSpecies.add(name);
      renderBiting();
    });
  });

  const shown = selectedSpecies.size === 0 ? SNAPSHOT.species : SNAPSHOT.species.filter((s) => selectedSpecies.has(s.name));
  const box = $("species-cards");
  if (shown.length === 0) {
    box.innerHTML = `<div class="card empty-note">The latest reports don't have species detail this time — try Refresh, or check the source reports below.</div>`;
  } else {
    box.innerHTML = shown.map((s) => {
      const displayName = titleCase(s.name);
      const rows = [
        ["How it's biting", s.bite],
        ["Where", s.where],
        ["Depths", s.depths],
      ].filter((r) => Boolean(r[1])).map(([label, value]) => `<div class="row"><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`);
      const baits = s.baits ? splitBaits(s.baits) : [];
      if (baits.length > 0) {
        const chips = baits.map((b) => `<button type="button" class="bait-chip pill-btn" data-bait="${esc(b)}" data-species-name="${esc(displayName)}" aria-label="See a photo of ${esc(b)}">${esc(b)} <span class="chev" aria-hidden="true">›</span></button>`).join("");
        rows.push(`<div class="row"><dt>Baits &amp; techniques</dt><dd><span class="bait-chips">${chips}</span></dd></div>`);
      }
      return `
      <article class="card species-card">
        <div class="species-head">
          <span class="species-initial" aria-hidden="true">${esc(displayName.charAt(0))}</span>
          <h3>${esc(displayName)}</h3>
          <span class="rule" aria-hidden="true"></span>
        </div>
        <dl class="species-rows">${rows.join("")}</dl>
      </article>`;
    }).join("");
    box.querySelectorAll("[data-bait]").forEach((btn) => {
      btn.addEventListener("click", () => openBaitPopup(btn.dataset.bait, btn.dataset.speciesName));
    });
  }

  $("sources").innerHTML = SNAPSHOT.sources.length > 0 ? `
    <div class="card sources-card">
      <h3 class="eyebrow">Source reports</h3>
      <ul>${SNAPSHOT.sources.map((s) => `<li><span class="chev" aria-hidden="true">›</span><span><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>${s.date ? ` <span class="date">· ${esc(s.date)}</span>` : ""}</span></li>`).join("")}</ul>
    </div>` : "";
}

/* ---------- Maps + paginated lists (spots & shops) ---------- */

const PAGE_SIZE = 10;

function pinIcon(num, on) {
  return L.divIcon({
    className: "",
    html: `<span class="pin${on ? " pin--on" : ""}" aria-hidden="true">${num}</span>`,
    iconSize: [23, 23],
    iconAnchor: [11, 11],
  });
}

function makeListSection(cfg) {
  const state = { filter: cfg.filters[0].id, page: 0, open: false, selected: null, map: null, markers: new Map(), mapOk: false };
  const globalNum = new Map(cfg.items.map((it, i) => [cfg.key(it), i + 1]));
  const filtered = () => cfg.items.filter(cfg.filters.find((f) => f.id === state.filter).test);
  const pageCount = () => Math.max(1, Math.ceil(filtered().length / PAGE_SIZE));
  const pageItems = () => filtered().slice(state.page * PAGE_SIZE, state.page * PAGE_SIZE + PAGE_SIZE);

  function renderFilters() {
    const el = $(cfg.filtersId);
    el.innerHTML = cfg.filters.map((f) => {
      const on = state.filter === f.id;
      return `<button type="button" class="filter-btn pill-btn${on ? " on-accent" : ""}" data-filter="${f.id}" aria-pressed="${on}">${esc(f.label)}</button>`;
    }).join("");
    el.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filter = btn.dataset.filter;
        state.page = 0;
        state.selected = null;
        renderFilters();
        renderCount();
        renderList();
        syncMap();
      });
    });
  }

  function renderCount() {
    if (cfg.countId && cfg.countText) {
      $(cfg.countId).textContent = cfg.countText(filtered(), cfg.items);
    }
  }

  function renderList() {
    const top = $(cfg.listTopId);
    const wrap = $(cfg.listWrapId);
    const items = filtered();
    top.innerHTML = `
      <button type="button" class="list-toggle pill-btn" aria-expanded="${state.open}" aria-controls="${esc(cfg.listWrapId)}" data-list-toggle>
        <span><span class="lbl">${esc(cfg.listLabel)}</span><span class="cnt">${items.length} ${cfg.noun}${items.length === 1 ? "" : "s"} · 10 per page</span></span>
        <span class="chev" aria-hidden="true">▾</span>
      </button>`;
    top.querySelector("[data-list-toggle]").addEventListener("click", () => {
      state.open = !state.open;
      renderList();
    });
    if (!state.open) { wrap.innerHTML = ""; return; }
    const pc = pageCount();
    const page = pageItems();
    const pagination = pc > 1 ? `
      <div class="pagination" aria-label="${esc(cfg.listLabel)} pages">
        <p class="showing">Showing ${state.page * PAGE_SIZE + 1}–${Math.min(items.length, state.page * PAGE_SIZE + PAGE_SIZE)} of ${items.length} · Page ${state.page + 1} of ${pc}</p>
        <div class="row">
          <button type="button" class="page-btn pill-btn" data-page="prev" ${state.page === 0 ? "disabled" : ""} aria-label="Previous page">‹ Prev</button>
          ${Array.from({ length: pc }, (_, i) => `<button type="button" class="page-btn pill-btn${i === state.page ? " current" : ""}" data-page="${i}" ${i === state.page ? 'aria-current="page"' : ""}>${i + 1}</button>`).join("")}
          <button type="button" class="page-btn pill-btn" data-page="next" ${state.page === pc - 1 ? "disabled" : ""} aria-label="Next page">Next ›</button>
        </div>
      </div>` : "";
    wrap.innerHTML = `
      <div class="spot-list">${page.map((it) => cfg.cardHtml(it, globalNum.get(cfg.key(it)), state.selected === cfg.key(it))).join("")}</div>
      ${pagination}`;
    wrap.querySelectorAll("[data-card]").forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest("a")) return;
        select(cfg.key2item(card.dataset.card), false);
      });
    });
    wrap.querySelectorAll("[data-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const v = btn.dataset.page;
        if (v === "prev") state.page = Math.max(0, state.page - 1);
        else if (v === "next") state.page = Math.min(pc - 1, state.page + 1);
        else state.page = Number(v);
        renderList();
        $(cfg.listTopId).scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  function select(item, fromMap) {
    if (!item) return;
    state.selected = cfg.key(item);
    const items = filtered();
    const idx = items.findIndex((it) => cfg.key(it) === state.selected);
    if (idx >= 0) state.page = Math.floor(idx / PAGE_SIZE);
    state.open = true;
    renderList();
    syncMap();
    if (fromMap) {
      const card = $(cfg.listWrapId).querySelector(`[data-card="${CSS.escape(state.selected)}"]`);
      if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
    } else if (state.mapOk && state.map) {
      state.map.flyTo([item.lat, item.lng], Math.max(state.map.getZoom(), 13), { duration: 0.6 });
      const marker = state.markers.get(state.selected);
      if (marker) marker.openPopup();
      $(cfg.mapBoxId).scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  function syncMap() {
    if (!state.mapOk || !state.map) return;
    const items = filtered();
    state.markers.forEach((marker, k) => {
      const it = cfg.key2item(k);
      const visible = items.some((x) => cfg.key(x) === k);
      if (visible && !state.map.hasLayer(marker)) marker.addTo(state.map);
      if (!visible && state.map.hasLayer(marker)) state.map.removeLayer(marker);
      if (visible) marker.setIcon(pinIcon(globalNum.get(k), state.selected === k));
      if (it) marker.setPopupContent(cfg.popupHtml(it, globalNum.get(k)));
    });
    if (items.length > 0 && !state.selected) {
      state.map.fitBounds(items.map((it) => [it.lat, it.lng]), { padding: [24, 24] });
    }
  }

  function initMap() {
    const box = $(cfg.mapBoxId);
    const fallback = `
      <figure class="map-fallback" style="margin:0">
        <img src="${esc(cfg.fallbackImg)}" alt="${esc(cfg.fallbackAlt)}">
        ${cfg.fallbackImg2 ? `<img src="${esc(cfg.fallbackImg2)}" alt="${esc(cfg.fallbackAlt2)}">` : ""}
        <figcaption>${esc(cfg.fallbackCaption)}</figcaption>
      </figure>`;
    if (typeof L === "undefined") { box.innerHTML = fallback; return; }
    try {
      const mapEl = document.createElement("div");
      mapEl.className = "map-el";
      mapEl.setAttribute("role", "application");
      mapEl.setAttribute("aria-label", cfg.mapLabel);
      box.appendChild(mapEl);
      const map = L.map(mapEl, { scrollWheelZoom: false });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      cfg.items.forEach((it) => {
        const k = cfg.key(it);
        const marker = L.marker([it.lat, it.lng], { icon: pinIcon(globalNum.get(k), false), keyboard: false, title: it.name });
        marker.bindPopup(cfg.popupHtml(it, globalNum.get(k)));
        marker.on("click", () => select(it, true));
        state.markers.set(k, marker);
      });
      state.map = map;
      state.mapOk = true;
      syncMap();
    } catch {
      state.mapOk = false;
      box.innerHTML = fallback;
    }
  }

  renderFilters();
  renderCount();
  renderList();
  initMap();
  return state;
}

function spotKindLine(s) {
  const kind = s.marina
    ? "Marina ramp (private)"
    : s.kayak && s.shore
      ? "Kayak launch + shore fishing"
      : s.kayak
        ? "Kayak launch"
        : "Shore fishing";
  return `${kind} <span class="feat">· ${esc(s.features)}</span>`;
}

function spotCard(s, num, selected) {
  return `
  <article class="card spot-card${selected ? " selected" : ""}" data-card="${esc(s.name)}">
    <div class="spot-flex">
      <span class="spot-num" aria-hidden="true">${num}</span>
      <div class="spot-body">
        <h3>${esc(s.name)} <span class="town">· ${esc(s.town)}</span></h3>
        <p class="spot-kind">${spotKindLine(s)}</p>
        ${s.closed ? `<p class="closed-banner" role="note">⚠ ${esc(s.closed)}</p>` : ""}
        <p class="spot-note">${esc(s.note)}</p>
        ${s.marina ? `<p class="spot-note">Private marina — a launch fee applies, and kayak launching and parking policies vary by marina, so call ahead.</p>` : ""}
        <div class="spot-meta">
          <span class="fee-chip">Fee: ${esc(s.fee)}</span>
          <a class="dir-link" href="${esc(appleMapsUrl(s))}" target="_blank" rel="noopener">Directions in Apple Maps →</a>
        </div>
      </div>
    </div>
  </article>`;
}

function spotPopup(s, num) {
  return `<strong>${num}. ${esc(s.name)}</strong><br>${esc(s.town)}<br><a href="${esc(appleMapsUrl(s))}" target="_blank" rel="noopener">Directions in Apple Maps →</a>`;
}

function shopCard(s, num, selected) {
  const badges = `${s.liveBait ? `<span class="badge-live">LIVE BAIT</span>` : ""}${s.tackle ? `<span class="badge-tackle">TACKLE</span>` : ""}`;
  return `
  <article class="card spot-card${selected ? " selected" : ""}" data-card="${esc(s.name)}">
    <div class="spot-flex">
      <span class="spot-num" aria-hidden="true">${num}</span>
      <div class="spot-body">
        <h3>${esc(s.name)} <span class="town">· ${esc(s.town)}, GA</span></h3>
        <div class="shop-badges">${badges}</div>
        <p class="spot-note">${esc(s.note)}</p>
        <dl class="shop-dl">
          <div><span style="font-weight:500">Hours:</span> ${esc(s.hours)}</div>
          <div class="addr">${esc(s.address)}</div>
          <div><a class="tel" href="${esc(shopTelUrl(s))}">${esc(s.phone)}</a></div>
        </dl>
        <div class="spot-meta">
          <a class="dir-link" href="${esc(shopAppleMapsUrl(s))}" target="_blank" rel="noopener">Directions in Apple Maps →</a>
        </div>
      </div>
    </div>
  </article>`;
}

function shopPopup(s, num) {
  return `<strong>${num}. ${esc(s.name)}</strong><br>${esc(s.town)}, GA<br><a href="${esc(shopAppleMapsUrl(s))}" target="_blank" rel="noopener">Directions in Apple Maps →</a>`;
}

function initLists() {
  const spotByName = new Map(SPOTS.map((s) => [s.name, s]));
  makeListSection({
    items: SPOTS,
    key: (s) => s.name,
    key2item: (k) => spotByName.get(k),
    filters: [
      { id: "all", label: "All spots", test: () => true },
      { id: "kayak", label: "Kayak launches", test: (s) => s.kayak },
      { id: "shore", label: "Shore fishing", test: (s) => s.shore },
      { id: "marina", label: "Marina ramps", test: (s) => s.marina },
    ],
    filtersId: "spots-filters",
    countId: "spots-count",
    countText: (visible, all) => `Showing ${visible.length} of ${all.length} spots · ${visible.filter((s) => s.kayak).length} kayak launches · ${visible.filter((s) => s.marina).length} marina ramps`,
    noun: "spot",
    listTopId: "spots-list-top",
    listWrapId: "spots-list-wrap",
    listLabel: "Launch list",
    mapBoxId: "spots-map-box",
    mapLabel: "Map of Lake Lanier launch and shore spots",
    fallbackImg: "assets/lanier-spots-map.png",
    fallbackAlt: "Map of Lake Lanier with pins at the launch and shore spots listed below",
    fallbackImg2: "assets/lanier-dam-inset.png",
    fallbackAlt2: "Closer map of the Buford Dam and south lake area with pins at the spots listed below",
    fallbackCaption: "South-lake inset below the main map so the Buford Dam–area pins stay countable. © OpenStreetMap contributors",
    cardHtml: spotCard,
    popupHtml: spotPopup,
  });

  const shopByName = new Map(SHOPS.map((s) => [s.name, s]));
  makeListSection({
    items: SHOPS,
    key: (s) => s.name,
    key2item: (k) => shopByName.get(k),
    filters: [
      { id: "all", label: "All shops", test: () => true },
      { id: "live", label: "Live bait", test: (s) => s.liveBait },
      { id: "tackle", label: "Tackle", test: (s) => s.tackle },
    ],
    filtersId: "shops-filters",
    noun: "shop",
    listTopId: "shops-list-top",
    listWrapId: "shops-list-wrap",
    listLabel: "Shop list",
    mapBoxId: "shops-map-box",
    mapLabel: "Map of Lake Lanier bait and tackle shops",
    fallbackImg: "assets/lanier-shops-map.png",
    fallbackAlt: "Map of Lake Lanier with pins at the bait and tackle shops listed below",
    fallbackCaption: "© OpenStreetMap contributors",
    cardHtml: shopCard,
    popupHtml: shopPopup,
  });
}

/* ---------- License (localStorage only) ---------- */

const LIC_EXP_KEY = "lake-lanier-license-expiry";
const LIC_NOTE_KEY = "lake-lanier-license-note";

function licenseStatus(expiry) {
  if (!expiry) return { status: "not_on_file", daysLeft: null };
  const today = new Date(new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" }) + "T00:00:00Z");
  const exp = new Date(expiry + "T00:00:00Z");
  const daysLeft = Math.round((exp.getTime() - today.getTime()) / 86400000);
  const status = daysLeft < 0 ? "expired" : daysLeft <= 30 ? "expiring" : "on_file";
  return { status, daysLeft };
}

function renderLicense() {
  const expiry = localStorage.getItem(LIC_EXP_KEY) || "";
  const note = localStorage.getItem(LIC_NOTE_KEY) || "";
  $("license-expiry").value = expiry;
  $("license-note").value = note;
  const { status, daysLeft } = licenseStatus(expiry);
  const chips = {
    not_on_file: `<span class="status-chip status-none">NOT ON FILE</span>`,
    expired: `<span class="status-chip status-expired">EXPIRED</span>`,
    expiring: `<span class="status-chip status-expiring">EXPIRING SOON</span>`,
    on_file: `<span class="status-chip status-onfile">ON FILE</span>`,
  };
  const detail = status === "not_on_file"
    ? `<span class="dim">No license on file here yet — your status lives in your own DNR account, so enter it below and this section will track it.</span>`
    : `<span>Expires <strong>${esc(expiry)}</strong>${daysLeft < 0 ? ` — ${Math.abs(daysLeft)} days ago` : daysLeft === 0 ? " — today" : ` — ${daysLeft} days left`}${note ? ` · ${esc(note)}` : ""}</span>`;
  $("license-status").innerHTML = chips[status] + detail;
}

function initLicense() {
  renderLicense();
  $("license-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const expiry = $("license-expiry").value;
    const note = $("license-note").value.trim().slice(0, 200);
    if (expiry) localStorage.setItem(LIC_EXP_KEY, expiry); else localStorage.removeItem(LIC_EXP_KEY);
    if (note) localStorage.setItem(LIC_NOTE_KEY, note); else localStorage.removeItem(LIC_NOTE_KEY);
    renderLicense();
    const saved = $("license-saved");
    saved.hidden = false;
    setTimeout(() => { saved.hidden = true; }, 2500);
  });
}

/* ---------- Weather load / refresh ---------- */

function setUpdated(text, busy) {
  $("updated-text").textContent = text;
  $("updated-dot").className = busy ? "dot busy" : "dot";
}

async function loadWeather(firstLoad) {
  const refreshBtn = $("refresh-btn");
  refreshBtn.disabled = true;
  refreshBtn.textContent = "↻ Refreshing…";
  if (firstLoad) setUpdated("Loading the latest reports…", true);
  try {
    const [forecastRes, rainRes, gauge] = await Promise.all([
      fetch(FORECAST_URL),
      fetch(RAIN_URL).catch(() => null),
      fetchGauge(),
    ]);
    if (!forecastRes.ok) throw new Error("forecast failed");
    const forecast = await forecastRes.json();
    let rain = null;
    if (rainRes && rainRes.ok) {
      try { rain = await rainRes.json(); } catch { rain = null; }
    }
    const parsed = parseWeather(forecast, rain);
    weatherState = { ...parsed, gauge, loadedAt: new Date() };
    $("weather-loading").hidden = true;
    $("weather-failed").hidden = true;
    $("refresh-error").hidden = true;
    renderConditions();
    renderOutlook();
    setUpdated(`Updated ${fmtUpdated(new Date().toISOString())} · fishing reports as of Dec 4, 2026`, false);
  } catch {
    $("weather-loading").hidden = true;
    if (firstLoad || !weatherState) {
      $("weather-failed").hidden = false;
      setUpdated("Couldn't load the live weather", false);
    } else {
      $("refresh-error").hidden = false;
    }
  } finally {
    refreshBtn.disabled = false;
    refreshBtn.textContent = "↻ Refresh";
  }
}

/* ---------- Theme (dark/light toggle) ---------- */

const THEME_KEY = "lanier-theme";

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const meta = $("theme-color-meta");
  if (meta) meta.setAttribute("content", theme === "dark" ? "#0b1210" : "#f3f1eb");
  const btn = $("theme-toggle");
  if (btn) {
    const dark = theme === "dark";
    btn.textContent = dark ? "☀️" : "🌙";
    btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    btn.title = dark ? "Light mode" : "Dark mode";
  }
}

function initTheme() {
  const btn = $("theme-toggle");
  if (!btn) return;
  applyTheme(document.documentElement.getAttribute("data-theme") || "light");
  btn.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* private mode: theme still applies for this visit */ }
  });
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystemChange = (e) => {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (err) { /* ignore */ }
    if (saved !== "dark" && saved !== "light") applyTheme(e.matches ? "dark" : "light");
  };
  if (mq.addEventListener) mq.addEventListener("change", onSystemChange);
}

/* ---------- Page wiring ---------- */

function initNav() {
  document.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const el = $(btn.dataset.jump);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
  $("refresh-btn").addEventListener("click", () => loadWeather(false));
  $("retry-btn").addEventListener("click", () => loadWeather(true));
}

function initBackTop() {
  const btn = $("back-top");
  const onScroll = () => { btn.hidden = window.scrollY < 600; };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  btn.addEventListener("click", () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });
}

initTheme();
renderBiting();
initLists();
initLicense();
initNav();
initBackTop();
loadWeather(true);
