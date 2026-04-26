/* =============================================
   INSOMNIA KILLER — script.js
   ============================================= */

// =============================================
// CONFIG
// =============================================
const TEST_HOUR = null; // Set to e.g. 23 to simulate time, null = real time

// =============================================
// WEEKLY SCREEN TIME DATA
// Simulated hours per day (Mon–Sun).
// In a real app you'd persist this with localStorage.
// Today's actual session time is injected live.
// =============================================
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
// Sample past data (hours). Index 0=Mon … 6=Sun
const weeklyData = [3.2, 5.8, 4.1, 6.5, 2.9, 7.2, 4.4];

// =============================================
// SCREEN TIME COUNTER
// =============================================
const sessionStart = Date.now();
let sessionSeconds = 0;

function formatTime(secs) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

function updateScreenTime() {
  sessionSeconds = Math.floor((Date.now() - sessionStart) / 1000);
  const fmt = formatTime(sessionSeconds);

  // Strip
  const strip = document.getElementById('screen-time-strip');
  if (strip) strip.textContent = fmt;

  // Dashboard big value
  const big = document.getElementById('screen-time-big');
  if (big) big.textContent = fmt;

  // Warning text
  const warn = document.getElementById('screen-time-warning');
  const hours = sessionSeconds / 3600;
  if (warn) {
    if (hours < 1)        warn.textContent = '✅ Great — under 1 hour. Keep it up!';
    else if (hours < 2)   warn.textContent = '⚠️ Approaching 2 hours. Consider a break.';
    else if (hours < 4)   warn.textContent = '🔶 Over 2 hours — your eyes need rest.';
    else                  warn.textContent = '🔴 Over 4 hours! Please put the screen down.';
  }

  // Ring progress (max = 4 hours = 14400s → 100%)
  const pct = Math.min(100, (sessionSeconds / 14400) * 100);
  const circumference = 213.6;
  const offset = circumference - (pct / 100) * circumference;
  const ring = document.getElementById('st-ring-fill');
  if (ring) {
    ring.style.strokeDashoffset = offset;
    // Change ring color based on severity
    if (pct < 25)       ring.style.stroke = '#22c55e';
    else if (pct < 50)  ring.style.stroke = '#fbbf24';
    else if (pct < 75)  ring.style.stroke = '#f97316';
    else                ring.style.stroke = '#ef4444';
  }
  const pctEl = document.getElementById('st-ring-pct');
  if (pctEl) pctEl.textContent = Math.round(pct) + '%';

  // Inject today's session hours into weekly data (today = current day index 0=Mon)
  const todayIdx = getTodayIndex();
  weeklyData[todayIdx] = parseFloat((sessionSeconds / 3600).toFixed(2));
}

function getTodayIndex() {
  // JS getDay(): 0=Sun,1=Mon...6=Sat → convert to Mon=0 index
  const d = new Date().getDay();
  return d === 0 ? 6 : d - 1;
}

// =============================================
// PAGE NAVIGATION
// =============================================
function showPage(name, btn) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  if (btn) btn.classList.add('active');
  if (name === 'report') renderCharts();
}

// =============================================
// GENERATE STARS
// =============================================
function generateStars() {
  const layer = document.getElementById('stars-layer');
  for (let i = 0; i < 120; i++) {
    const s = document.createElement('div');
    s.className = 'star-dot';
    const size = Math.random() * 3 + 1;
    s.style.cssText = `width:${size}px;height:${size}px;left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:${Math.random()*4}s;animation-duration:${2+Math.random()*3}s;`;
    layer.appendChild(s);
  }
}

// =============================================
// CLOCK & COLOR LOGIC
// =============================================
let midnightTriggered = false;

function getTimeData() {
  const now = new Date();
  const h = TEST_HOUR !== null ? TEST_HOUR : now.getHours();
  return { h, m: now.getMinutes(), s: now.getSeconds(), now };
}

function pad(n) { return String(n).padStart(2, '0'); }

function computeMeterPercent(h, m) {
  let mins = 0;
  if (h >= 22)     mins = (h - 22) * 60 + m;
  else if (h === 0) mins = 120;
  return Math.min(100, Math.max(0, (mins / 120) * 100));
}

function getStatusText(h) {
  if (h >= 0 && h < 5)   return { icon: '🌙', text: "It's past midnight — seriously, please sleep." };
  if (h >= 5 && h < 9)   return { icon: '🌅', text: "Early morning — get some rest if you haven't." };
  if (h >= 9 && h < 18)  return { icon: '☀️',  text: "Daytime — you're fine to be online!" };
  if (h >= 18 && h < 21) return { icon: '🌆', text: 'Evening — start winding down soon.' };
  if (h >= 21 && h < 23) return { icon: '🌛', text: 'Getting late — prepare to rest.' };
  if (h === 23)           return { icon: '⚠️', text: 'Almost midnight — close those screens!' };
  return { icon: '🌸', text: 'Sweet dreams await.' };
}

function applyColorTransition(pct) {
  const root = document.documentElement;
  const lerp = (a, b, t) => Math.round(a + (b - a) * t);
  const t = pct / 100;
  root.style.setProperty('--bg1',    `rgb(${lerp(255,10,t)},${lerp(133,14,t)},${lerp(194,42,t)})`);
  root.style.setProperty('--bg2',    `rgb(${lerp(247,13,t)},${lerp(168,21,t)},${lerp(208,64,t)})`);
  root.style.setProperty('--bg3',    `rgb(${lerp(255,9,t)},${lerp(179,18,t)},${lerp(209,48,t)})`);
  root.style.setProperty('--accent', `rgb(${lerp(224,58,t)},${lerp(68,111,t)},${lerp(138,216,t)})`);
  root.style.setProperty('--text',   `rgb(${lerp(58,176,t)},${lerp(10,200,t)},${lerp(34,255,t)})`);
  root.style.setProperty('--glow',   `rgba(${lerp(224,58,t)},${lerp(68,111,t)},${lerp(138,216,t)},0.4)`);
}

function triggerMidnight() {
  if (midnightTriggered) return;
  midnightTriggered = true;
  document.body.classList.add('midnight');
  const overlay = document.getElementById('midnight-overlay');
  overlay.classList.add('flash');
  setTimeout(() => {
    overlay.style.opacity = '0';
    overlay.style.transition = 'opacity 1.5s ease';
    setTimeout(() => { overlay.classList.remove('flash'); overlay.style.opacity = ''; overlay.style.transition = ''; }, 1500);
  }, 4000);
}

function tick() {
  const { h, m, s, now } = getTimeData();
  const timeStr = `${pad(h)}:${pad(m)}:${pad(s)}`;
  const dateStr = now.toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' });

  const lc = document.getElementById('live-clock');
  const bc = document.getElementById('big-clock');
  const dd = document.getElementById('dash-date');
  if (lc) lc.textContent = timeStr;
  if (bc) bc.textContent = timeStr;
  if (dd) dd.textContent = dateStr;

  const pct = computeMeterPercent(h, m);
  const mf = document.getElementById('meter-fill');
  if (mf) mf.style.width = pct + '%';

  const ml = document.getElementById('meter-label');
  if (ml) ml.textContent = pct === 0
    ? 'Screen-free evening — your future self thanks you 🙏'
    : pct >= 100
      ? "🌙 Midnight reached — it's time to sleep now!"
      : `${Math.round(pct)}% shifted — ${Math.round(120 - pct * 1.2)} minutes to midnight`;

  const sb = document.getElementById('status-badge');
  const status = getStatusText(h);
  if (sb) sb.textContent = `${status.icon} ${status.text}`;

  const tips = [
    'Dim your screen brightness now.',
    'Blue light blocks melatonin. Rest your eyes.',
    'The best sleep starts before midnight.',
    'Put the phone down. Your bed misses you.',
    'Sweet dreams are waiting for you.',
  ];
  const st = document.getElementById('sleep-tip');
  if (st) st.textContent = tips[Math.floor(Date.now() / 8000) % tips.length];

  if (h >= 22 || (h === 0 && m === 0 && s < 30)) {
    applyColorTransition(pct);
  } else if (h === 0) {
    document.body.classList.add('midnight');
  } else {
    const root = document.documentElement;
    ['--bg1','--bg2','--bg3','--accent','--text','--glow'].forEach(v => root.style.removeProperty(v));
    document.body.classList.remove('midnight');
    midnightTriggered = false;
  }

  if (h === 0 && m === 0 && s < 5) triggerMidnight();
}

// =============================================
// HOME BANNER — update based on weekly data
// =============================================
function updateHomeBanner() {
  const avg = weeklyData.reduce((a,b)=>a+b,0) / weeklyData.length;

  let title, desc;
  if (avg <= 3) {
    title = '🟢 Excellent Sleep Habits This Week!';
    desc  = `Avg ${avg.toFixed(1)}h screen/day — your sleep cycle looks healthy.`;
  } else if (avg <= 5) {
    title = '🟡 Weekly Report: Room for Improvement';
    desc  = `Avg ${avg.toFixed(1)}h screen/day — a few adjustments could help.`;
  } else {
    title = '🔴 High Screen Time Detected This Week';
    desc  = `Avg ${avg.toFixed(1)}h screen/day — your sleep cycle needs attention.`;
  }

  // Nav pill
  const navLabel = document.getElementById('nav-report-label');
  if (navLabel) navLabel.textContent = `Avg ${avg.toFixed(1)}h · ${avg <= 3 ? '🟢 Good' : avg <= 5 ? '🟡 Average' : '🔴 High'}`;

  // Home banner title/desc (now inside dashboard only)
  const ht = document.getElementById('banner-title');
  const hd = document.getElementById('banner-desc');
  if (ht) ht.textContent = title;
  if (hd) hd.textContent = desc;

  // Dashboard banner
  const dt = document.getElementById('dash-banner-title');
  const dd = document.getElementById('dash-banner-desc');
  if (dt) dt.textContent = title;
  if (dd) dd.textContent = desc;
}

// =============================================
// CHARTS
// =============================================
let currentChart = 'bar';

function switchChart(type) {
  currentChart = type;
  document.getElementById('chart-bar').classList.toggle('hidden', type !== 'bar');
  document.getElementById('chart-line').classList.toggle('hidden', type !== 'line');
  document.getElementById('btn-bar').classList.toggle('active', type === 'bar');
  document.getElementById('btn-line').classList.toggle('active', type === 'line');
}

function renderCharts() {
  updateScreenTime(); // sync today's live data
  renderBarChart();
  renderLineChart();
  renderStats();
}

function renderBarChart() {
  const container = document.getElementById('bar-chart-render');
  const xLabels   = document.getElementById('bar-x-labels');
  const yAxis     = document.getElementById('bar-y-axis');
  if (!container) return;

  const maxVal = Math.max(...weeklyData, 2);
  const todayIdx = getTodayIndex();

  // Y-axis labels
  const steps = 5;
  yAxis.innerHTML = '';
  for (let i = steps; i >= 0; i--) {
    const lbl = document.createElement('span');
    lbl.textContent = ((maxVal / steps) * i).toFixed(1) + 'h';
    yAxis.appendChild(lbl);
  }

  // Bars
  container.innerHTML = '';
  weeklyData.forEach((val, i) => {
    const heightPct = (val / maxVal) * 100;
    const col = document.createElement('div');
    col.className = 'bar-col' + (i === todayIdx ? ' today' : '');

    const fill = document.createElement('div');
    fill.className = 'bar-fill';
    fill.style.height = '0%';
    fill.innerHTML = `<span class="bar-tooltip">${val.toFixed(1)}h</span>`;

    col.appendChild(fill);
    container.appendChild(col);

    // Animate after a short delay
    setTimeout(() => { fill.style.height = heightPct + '%'; }, 80 + i * 60);
  });

  // X-axis labels
  xLabels.innerHTML = '';
  DAYS.forEach((day, i) => {
    const lbl = document.createElement('div');
    lbl.className = 'x-label' + (i === getTodayIndex() ? ' today' : '');
    lbl.textContent = day;
    xLabels.appendChild(lbl);
  });
}

function renderLineChart() {
  const svg = document.getElementById('line-chart-svg');
  if (!svg) return;

  const W = 700, H = 260;
  const padL = 50, padR = 30, padT = 30, padB = 40;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const maxVal = Math.max(...weeklyData, 2);
  const todayIdx = getTodayIndex();

  const xStep = chartW / (DAYS.length - 1);
  const pts = weeklyData.map((v, i) => ({
    x: padL + i * xStep,
    y: padT + chartH - (v / maxVal) * chartH
  }));

  // Build path
  const pathD = pts.map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`)).join(' ');

  // Gradient fill area
  const areaD = `M${pts[0].x},${padT + chartH} ` +
    pts.map(p => `L${p.x},${p.y}`).join(' ') +
    ` L${pts[pts.length-1].x},${padT + chartH} Z`;

  // Y grid lines
  let gridHTML = '';
  const ySteps = 4;
  for (let i = 0; i <= ySteps; i++) {
    const y = padT + (i / ySteps) * chartH;
    const val = (maxVal - (maxVal / ySteps) * i).toFixed(1);
    gridHTML += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>`;
    gridHTML += `<text x="${padL - 8}" y="${y + 4}" font-size="10" fill="rgba(255,255,255,0.45)" text-anchor="end">${val}h</text>`;
  }

  // X labels
  let xHTML = '';
  DAYS.forEach((day, i) => {
    const x = padL + i * xStep;
    const isTd = i === todayIdx;
    xHTML += `<text x="${x}" y="${H - 6}" font-size="11" fill="${isTd ? '#ff85c2' : 'rgba(255,255,255,0.55)'}" text-anchor="middle" font-weight="${isTd ? '700' : '400'}">${day}</text>`;
  });

  // Dots
  let dotsHTML = '';
  pts.forEach((p, i) => {
    const isTd = i === todayIdx;
    dotsHTML += `
      <circle cx="${p.x}" cy="${p.y}" r="${isTd ? 7 : 5}"
        fill="${isTd ? '#ff3a80' : 'var(--accent)'}"
        stroke="white" stroke-width="${isTd ? 2.5 : 1.5}"/>
      <title>${DAYS[i]}: ${weeklyData[i].toFixed(1)}h</title>
    `;
  });

  svg.innerHTML = `
    <defs>
      <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.4"/>
        <stop offset="100%" stop-color="var(--accent)" stop-opacity="0"/>
      </linearGradient>
    </defs>
    ${gridHTML}
    <path d="${areaD}" fill="url(#lineGrad)"/>
    <path d="${pathD}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${dotsHTML}
    ${xHTML}
  `;
}

function renderStats() {
  const container = document.getElementById('stats-row');
  if (!container) return;

  const total   = weeklyData.reduce((a, b) => a + b, 0);
  const avg     = total / weeklyData.length;
  const maxDay  = DAYS[weeklyData.indexOf(Math.max(...weeklyData))];
  const minDay  = DAYS[weeklyData.indexOf(Math.min(...weeklyData))];
  const todayVal = weeklyData[getTodayIndex()];

  const stats = [
    { val: avg.toFixed(1) + 'h',   lbl: 'Daily Average' },
    { val: total.toFixed(1) + 'h', lbl: 'Weekly Total' },
    { val: maxDay,                  lbl: 'Most Screen Time' },
    { val: minDay,                  lbl: 'Least Screen Time' },
    { val: todayVal.toFixed(1) + 'h', lbl: "Today's Session" },
  ];

  container.innerHTML = stats.map(s => `
    <div class="stat-card">
      <span class="stat-val">${s.val}</span>
      <span class="stat-lbl">${s.lbl}</span>
    </div>
  `).join('');
}

// =============================================
// GENERATE REPORT
// =============================================
function generateReport() {
  const avg   = weeklyData.reduce((a,b)=>a+b,0) / weeklyData.length;
  const max   = Math.max(...weeklyData);
  const daysOver4 = weeklyData.filter(v => v > 4).length;
  const daysOver6 = weeklyData.filter(v => v > 6).length;

  let grade, emoji, verdict, summary, tips, cssClass;

  if (avg <= 3 && daysOver4 === 0) {
    grade = 'Excellent'; cssClass = 'good'; emoji = '🌟';
    verdict = 'Your sleep cycle is in great shape!';
    summary = `With an average of just ${avg.toFixed(1)} hours of screen time per day and no days exceeding 4 hours, your digital habits are well within healthy limits. Your body is likely getting consistent, quality sleep. Keep it up — you're doing better than most.`;
    tips = [
      '✅ Maintain your current screen-time schedule.',
      '✅ Keep using night mode or blue-light filters in the evenings.',
      '✅ Aim to keep screens off at least 45 minutes before bed.',
    ];
  } else if (avg <= 5 && daysOver6 <= 1) {
    grade = 'Average'; cssClass = 'average'; emoji = '🌙';
    verdict = 'Your sleep cycle is average — room for improvement.';
    summary = `Your weekly average is ${avg.toFixed(1)} hours/day with ${daysOver4} day(s) over 4 hours. While not alarming, this level of screen time may be slightly disrupting your melatonin rhythm, especially on high-usage days. Small adjustments now will have a big positive impact.`;
    tips = [
      '⚠️ Set a hard "screens off" time 1 hour before bed.',
      '⚠️ On high-usage days (' + max.toFixed(1) + 'h), take a 10-min screen break every 90 minutes.',
      '⚠️ Replace the last 30 mins of screen time with reading or stretching.',
      '⚠️ Enable night mode automatically after 8 PM.',
    ];
  } else {
    grade = 'Needs Attention'; cssClass = 'poor'; emoji = '🔴';
    verdict = 'Your sleep cycle needs serious attention.';
    summary = `Your weekly average is ${avg.toFixed(1)} hours/day with ${daysOver6} day(s) over 6 hours. This level of screen exposure is very likely disrupting your melatonin production, delaying sleep onset, and degrading sleep quality. If you've been feeling tired, unfocused, or moody — this is why.`;
    tips = [
      '🔴 Immediately set a daily screen-time limit of 4 hours.',
      '🔴 Remove all devices from your bedroom.',
      '🔴 Delete or temporarily uninstall your most time-consuming apps.',
      '🔴 Start a bedtime routine: dim lights at 9 PM, screens off by 10 PM.',
      '🔴 Consider a full "digital detox" day this weekend.',
    ];
  }

  const resultEl = document.getElementById('report-result');
  resultEl.className = `report-result ${cssClass}`;
  resultEl.innerHTML = `
    <span class="report-emoji">${emoji}</span>
    <div class="report-verdict">${verdict}</div>
    <p class="report-summary">${summary}</p>
    <div class="report-tips">
      ${tips.map(t => `<div class="report-tip">${t}</div>`).join('')}
    </div>
    <p style="margin-top:1.5rem;font-size:0.78rem;opacity:0.5;">
      Report generated ${new Date().toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'})} · Grade: <strong>${grade}</strong>
    </p>
  `;
  resultEl.classList.remove('hidden');
  resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });

  // Also update home banner
  updateHomeBanner();
}

// =============================================
// INIT
// =============================================
document.addEventListener('DOMContentLoaded', () => {
  generateStars();
  updateHomeBanner();
  tick();
  updateScreenTime();
  setInterval(() => { tick(); updateScreenTime(); }, 1000);
});
