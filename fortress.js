/* ============================================================
   DIGITAL FORTRESS — JavaScript Engine
   Binary Rain · Fortress Canvas · AI Guardian Arena
   ☁️  Live-connected to Go Cloud Server (:9090)
   🦀  Rust core powers the threat detection engine
   ============================================================ */

'use strict';

// ── Go Server Integration ──────────────────────────────────
const GO_API = 'http://localhost:9090/api';
let goServerOnline = false;

async function pingGoServer() {
  try {
    const r = await fetch(`${GO_API}/status`, { signal: AbortSignal.timeout(1200) });
    if (r.ok) {
      goServerOnline = true;
      showServerBadge(true);
      await fetchGoStatus();
      await fetchGoGuardians();
      startGoEventStream();
    }
  } catch {
    goServerOnline = false;
    showServerBadge(false);
  }
}

function showServerBadge(online) {
  let badge = document.getElementById('go-server-badge');
  if (!badge) {
    badge = document.createElement('span');
    badge.id = 'go-server-badge';
    badge.style.cssText = `
      position:fixed; bottom:18px; right:18px; z-index:9999;
      font-family:'Share Tech Mono',monospace; font-size:0.7rem;
      padding:6px 14px; border-radius:20px; letter-spacing:0.08em;
      border:1px solid; transition:all 0.4s;
    `;
    document.body.appendChild(badge);
  }
  if (online) {
    badge.textContent = '☁️ Go Server ONLINE :9090';
    badge.style.color = '#00d2ff';
    badge.style.borderColor = '#00d2ff44';
    badge.style.background = 'rgba(0,210,255,0.08)';
    badge.style.boxShadow = '0 0 16px rgba(0,210,255,0.3)';
  } else {
    badge.textContent = '☁️ Go Server OFFLINE — demo mode';
    badge.style.color = '#e8650a';
    badge.style.borderColor = '#e8650a44';
    badge.style.background = 'rgba(232,101,10,0.08)';
    badge.style.boxShadow = '0 0 16px rgba(232,101,10,0.2)';
  }
}

async function fetchGoStatus() {
  try {
    const r = await fetch(`${GO_API}/status`);
    const s = await r.json();
    if (s.threats_blocked > 0) {
      animateCountTo(document.getElementById('threat-count'), s.threats_blocked, 800);
    }
    animateCountTo(document.getElementById('go-goroutines'), s.go_goroutines, 600);
    const rustEl = document.getElementById('bar-rust');
    const goEl   = document.getElementById('bar-go');
    if (rustEl) { rustEl.style.width = s.shield_integrity.toFixed(1) + '%'; rustEl.textContent = s.shield_integrity.toFixed(1) + '%'; }
    if (goEl)   { const gw = Math.min(s.shield_integrity + 2, 100).toFixed(1); goEl.style.width = gw + '%'; goEl.textContent = gw + '%'; }
  } catch { /* server may be offline */ }
}

async function fetchGoGuardians() {
  try {
    const r = await fetch(`${GO_API}/guardians`);
    const guards = await r.json();
    document.getElementById('gs-active').textContent = guards.filter(g => g.active).length;
    const totalBlocked = guards.reduce((acc, g) => acc + g.threats_blocked, 0);
    if (totalBlocked > 0) document.getElementById('gs-blocked').textContent = totalBlocked;
  } catch { /* server offline */ }
}

function startGoEventStream() {
  const es = new EventSource(`${GO_API}/events`);
  es.onmessage = (e) => {
    try {
      const threat = JSON.parse(e.data);
      injectGoThreatLog(threat);
      state.threatsBlocked++;
      updateCounters();
    } catch { /* ignore malformed events */ }
  };
  es.onerror = () => {
    goServerOnline = false;
    showServerBadge(false);
    es.close();
    setTimeout(pingGoServer, 10000);
  };
}

function injectGoThreatLog(threat) {
  const log  = document.getElementById('logEntries');
  const now  = new Date(threat.detected_at).toLocaleTimeString('en-US', { hour12: false });
  const entry = document.createElement('div');
  entry.className = `log-entry ${threat.blocked ? 'blocked' : 'detected'}`;
  entry.textContent = threat.blocked
    ? `[${now}] ✅ BLOCKED ${threat.kind} from ${threat.source_ip} — ${threat.blocked_by} [☁️ Go Live]`
    : `[${now}] 🔍 DETECTED ${threat.kind} from ${threat.source_ip} — BREACHED [☁️ Go Live]`;
  log.prepend(entry);
  while (log.children.length > 30) log.removeChild(log.lastChild);
}

setInterval(() => { if (goServerOnline) { fetchGoStatus(); fetchGoGuardians(); } }, 5000);
window.addEventListener('DOMContentLoaded', () => setTimeout(pingGoServer, 500));

// ── Global State ──────────────────────────────────────────────
const state = {
  threatsBlocked: 0,
  startTime: Date.now(),
  rustBlocks: 0,
  pythonThreats: 0,
  goGoroutines: 0,
  shieldIntegrity: 100,
};

const THREAT_TYPES = [
  'SQL Injection', 'XSS Payload', 'DDoS Flood', 'Buffer Overflow',
  'Zero-Day Exploit', 'MITM Attack', 'Ransomware Probe', 'Brute Force',
  'Port Scanner', 'Crypto Miner', 'Rootkit', 'Phishing Bot',
];

const LANGS = ['Rust', 'Python', 'Go', 'C++'];

// ── Utility ───────────────────────────────────────────────────
function rand(min, max) { return Math.random() * (max - min) + min; }
function randInt(min, max) { return Math.floor(rand(min, max)); }
function lerp(a, b, t) { return a + (b - a) * t; }

// ─────────────────────────────────────────────────────────────
// 1. BINARY RAIN
// ─────────────────────────────────────────────────────────────
(function initBinaryRain() {
  const canvas = document.getElementById('binaryRain');
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const fontSize = 13;
  let cols, drops;

  function reset() {
    cols  = Math.floor(canvas.width / fontSize);
    drops = Array.from({ length: cols }, () => rand(0, canvas.height / fontSize));
  }
  reset();
  window.addEventListener('resize', reset);

  const chars = '01アイウエオカキクケコ<>{}[]//\\;:';

  function drawRain() {
    ctx.fillStyle = 'rgba(4,6,13,0.08)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < cols; i++) {
      const char  = chars[randInt(0, chars.length)];
      const x     = i * fontSize;
      const y     = drops[i] * fontSize;

      // Colour varies: mostly green-ish, occasional rust, go-blue
      const hue = Math.random() < 0.07 ? 25 : (Math.random() < 0.1 ? 190 : 130);
      ctx.fillStyle = `hsla(${hue}, 80%, 60%, 0.85)`;
      ctx.font      = `${fontSize}px 'Share Tech Mono', monospace`;
      ctx.fillText(char, x, y);

      if (y > canvas.height && Math.random() > 0.975) drops[i] = 0;
      drops[i] += 0.5;
    }
  }

  setInterval(drawRain, 45);
})();


// ─────────────────────────────────────────────────────────────
// 2. FORTRESS CANVAS — Animated 3D-ish Fortress
// ─────────────────────────────────────────────────────────────
(function initFortress() {
  const canvas = document.getElementById('fortressCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const W = 480, H = 480;
  canvas.width  = W;
  canvas.height = H;

  const cx = W / 2, cy = H / 2;
  let t = 0;

  // Particles
  const particles = Array.from({ length: 80 }, () => ({
    angle:  rand(0, Math.PI * 2),
    radius: rand(80, 210),
    speed:  rand(0.004, 0.012) * (Math.random() < 0.5 ? 1 : -1),
    size:   rand(1, 3.5),
    type:   randInt(0, 5), // 0=rust,1=py,2=go,3=cpp,4=ai
    alpha:  rand(0.4, 1),
  }));

  const COLORS = ['#e8650a', '#3fb950', '#00d2ff', '#6e7ef0', '#e040fb'];
  const GLOWS  = [
    'rgba(232,101,10,',
    'rgba(63,185,80,',
    'rgba(0,210,255,',
    'rgba(110,126,240,',
    'rgba(224,64,251,',
  ];

  // Threat particles
  let threats = [];

  function spawnThreat() {
    const angle = rand(0, Math.PI * 2);
    threats.push({
      x: cx + Math.cos(angle) * 240,
      y: cy + Math.sin(angle) * 240,
      vx: -Math.cos(angle) * rand(1.5, 3.5),
      vy: -Math.sin(angle) * rand(1.5, 3.5),
      life: 1,
      blocked: false,
      blockAt: rand(90, 160),
    });
  }

  function drawFortress() {
    ctx.clearRect(0, 0, W, H);

    // ── Background glow ──
    const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 240);
    bg.addColorStop(0, 'rgba(232,101,10,0.06)');
    bg.addColorStop(0.5, 'rgba(0,10,25,0.2)');
    bg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // ── Rotating outer ring ──
    drawRing(cx, cy, 220, t * 0.3, 48, 'rgba(232,101,10,0.15)', 'rgba(232,101,10,0.5)', 1.5);
    drawRing(cx, cy, 190, -t * 0.2, 32, 'rgba(0,210,255,0.12)', 'rgba(0,210,255,0.4)', 1);

    // ── Hexagonal fortress core ──
    drawHex(cx, cy, 120, t, '#e8650a', 2.5);
    drawHex(cx, cy, 90,  -t * 0.7, '#6e7ef0', 1.5);
    drawHex(cx, cy, 60,  t * 1.4, '#00d2ff', 1);

    // ── Rust blocks (animated) ──
    const blockCount = 6;
    for (let i = 0; i < blockCount; i++) {
      const angle  = (i / blockCount) * Math.PI * 2 + t * 0.5;
      const bx     = cx + Math.cos(angle) * 130;
      const by     = cy + Math.sin(angle) * 130;
      drawRustBlock(bx, by, 18, t);
    }

    // ── Python coil ──
    drawPythonCoil(cx, cy, 165, t);

    // ── Particles ──
    for (const p of particles) {
      p.angle += p.speed;
      const px = cx + Math.cos(p.angle) * p.radius;
      const py = cy + Math.sin(p.angle) * p.radius;
      ctx.beginPath();
      ctx.arc(px, py, p.size, 0, Math.PI * 2);
      ctx.fillStyle = COLORS[p.type];
      ctx.shadowColor = GLOWS[p.type] + '0.8)';
      ctx.shadowBlur  = 8;
      ctx.globalAlpha = p.alpha * (0.7 + 0.3 * Math.sin(t * 3 + p.angle));
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.shadowBlur  = 0;
    }

    // ── Threats ──
    for (let i = threats.length - 1; i >= 0; i--) {
      const th = threats[i];
      const dist = Math.hypot(th.x - cx, th.y - cy);

      if (!th.blocked && dist <= th.blockAt) {
        th.blocked = true;
        th.vx = 0; th.vy = 0;
        setTimeout(() => { threats.splice(i, 1); }, 600);
        state.threatsBlocked++;
        updateCounters();
        addLogEntry();
      }

      if (!th.blocked) {
        th.x += th.vx;
        th.y += th.vy;
      }

      ctx.save();
      ctx.globalAlpha = th.blocked ? Math.max(0, th.life - 0.02) : 0.9;
      ctx.font = th.blocked ? '14px monospace' : '16px monospace';
      ctx.fillText(th.blocked ? '💥' : '☠️', th.x - 8, th.y + 6);
      if (th.blocked) {
        // explosion ring
        ctx.beginPath();
        ctx.arc(th.x, th.y, (1 - th.life) * 40, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,80,0,${th.life * 0.8})`;
        ctx.lineWidth = 2;
        ctx.stroke();
        th.life -= 0.025;
      }
      ctx.restore();
    }

    // ── Core glow pulse ──
    const pulse = 0.5 + 0.5 * Math.sin(t * 2);
    const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 55);
    coreGrad.addColorStop(0, `rgba(232,101,10,${0.4 + 0.2 * pulse})`);
    coreGrad.addColorStop(0.5, `rgba(232,101,10,${0.15 * pulse})`);
    coreGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = coreGrad;
    ctx.fillRect(0, 0, W, H);

    // ── Crab emoji center ──
    ctx.font = `${32 + 4 * pulse}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🦀', cx, cy);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    t += 0.02;
    requestAnimationFrame(drawFortress);
  }

  function drawRing(cx, cy, r, angle, segments, fill, stroke, lineW) {
    for (let i = 0; i < segments; i++) {
      const a1 = angle + (i / segments) * Math.PI * 2;
      const a2 = angle + ((i + 0.7) / segments) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, a1, a2);
      ctx.strokeStyle = i % 3 === 0 ? stroke : fill;
      ctx.lineWidth = lineW;
      ctx.shadowColor = stroke;
      ctx.shadowBlur  = 8;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  }

  function drawHex(cx, cy, r, rot, color, lineW) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = rot + (i / 6) * Math.PI * 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineW;
    ctx.shadowColor = color;
    ctx.shadowBlur  = 15;
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  function drawRustBlock(bx, by, size, t) {
    const s2 = size / 2;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(t * 0.8);
    ctx.fillStyle = 'rgba(232,101,10,0.25)';
    ctx.strokeStyle = '#e8650a';
    ctx.shadowColor = '#e8650a';
    ctx.shadowBlur  = 12;
    ctx.lineWidth   = 1.5;
    ctx.fillRect(-s2, -s2, size, size);
    ctx.strokeRect(-s2, -s2, size, size);
    // crab claw symbol
    ctx.font = '10px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffaa44';
    ctx.shadowBlur = 0;
    ctx.fillText('🦀', 0, 0);
    ctx.restore();
  }

  function drawPythonCoil(cx, cy, r, t) {
    ctx.beginPath();
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const angle  = (i / steps) * Math.PI * 4 + t;
      const wobble = Math.sin(i * 0.3 + t * 2) * 12;
      const rx     = (r + wobble) * Math.cos(angle);
      const ry     = (r + wobble) * Math.sin(angle) * 0.35; // flatten
      i === 0 ? ctx.moveTo(cx + rx, cy + ry) : ctx.lineTo(cx + rx, cy + ry);
    }
    ctx.strokeStyle = 'rgba(63,185,80,0.5)';
    ctx.lineWidth   = 2;
    ctx.shadowColor = '#3fb950';
    ctx.shadowBlur  = 10;
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  drawFortress();

  // Spawn threats periodically
  setInterval(spawnThreat, 2200);
})();


// ─────────────────────────────────────────────────────────────
// 3. AI GUARDIAN ARENA
// ─────────────────────────────────────────────────────────────
(function initGuardianArena() {
  const canvas = document.getElementById('guardianCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  let gt = 0;

  // Guardians
  const guardians = [
    { x: 0.25, y: 0.5, angle: 0, target: null, color: '#e040fb', emoji: '🤖' },
    { x: 0.5,  y: 0.3, angle: 0, target: null, color: '#00d2ff', emoji: '🛡️' },
    { x: 0.75, y: 0.5, angle: 0, target: null, color: '#e8650a', emoji: '⚡' },
  ];

  let threats = [];
  let lasers  = [];
  let blocked = 0;

  function spawnThreat() {
    const side = randInt(0, 4);
    let x, y;
    if (side === 0)      { x = rand(0.05, 0.95); y = 0; }
    else if (side === 1) { x = rand(0.05, 0.95); y = 1; }
    else if (side === 2) { x = 0; y = rand(0.1, 0.9); }
    else                 { x = 1; y = rand(0.1, 0.9); }

    threats.push({
      x, y,
      vx: (0.5 - x) * 0.003,
      vy: (0.4 - y) * 0.003,
      radius: rand(8, 14),
      life: 1,
      blocked: false,
      emoji: ['☠️','💀','🔴','⚠️'][randInt(0,4)],
    });
  }

  function drawArena() {
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // ── Arena BG ──
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#04060d');
    bg.addColorStop(1, '#080d1a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // ── Grid lines ──
    ctx.strokeStyle = 'rgba(0,210,255,0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 50) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += 50) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // ── Shield dome ──
    const domePulse = 0.6 + 0.4 * Math.abs(Math.sin(gt * 1.5));
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H * 0.45, W * 0.38, H * 0.38, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(224,64,251,${0.2 * domePulse})`;
    ctx.lineWidth = 2;
    ctx.shadowColor = '#e040fb';
    ctx.shadowBlur  = 20 * domePulse;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // ── Fortress center icon ──
    ctx.font = '28px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🏯', W * 0.5, H * 0.45);

    // ── Threats ──
    for (let i = threats.length - 1; i >= 0; i--) {
      const th = threats[i];
      if (!th.blocked) { th.x += th.vx; th.y += th.vy; }

      const tx = th.x * W, ty = th.y * H;

      ctx.font = `${th.radius * 2}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.globalAlpha = th.blocked ? th.life : 0.9;
      ctx.fillText(th.emoji, tx, ty);

      if (th.blocked) {
        th.life -= 0.03;
        if (th.life <= 0) threats.splice(i, 1);
      }
      ctx.globalAlpha = 1;
    }

    // ── AI Guardians ──
    for (const g of guardians) {
      // Find closest threat
      let best = null, bestDist = Infinity;
      for (const th of threats) {
        if (th.blocked) continue;
        const d = Math.hypot(th.x - g.x, th.y - g.y);
        if (d < bestDist) { bestDist = d; best = th; }
      }
      g.target = best;

      const gx = g.x * W, gy = g.y * H;

      // Hover animation
      const hover = Math.sin(gt * 2 + g.x * 10) * 6;

      // Glow platform
      ctx.beginPath();
      ctx.ellipse(gx, gy + 24 + hover, 28, 8, 0, 0, Math.PI * 2);
      ctx.fillStyle = `${g.color}33`;
      ctx.shadowColor = g.color;
      ctx.shadowBlur  = 15;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Guardian emoji
      ctx.font = '28px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(g.emoji, gx, gy + hover);

      // Fire laser at target
      if (best && bestDist < 0.55) {
        const angle = Math.atan2(best.y - g.y, best.x - g.x);
        const tx = best.x * W, ty = best.y * H;

        ctx.beginPath();
        ctx.moveTo(gx, gy + hover);
        ctx.lineTo(tx, ty);
        const grad = ctx.createLinearGradient(gx, gy, tx, ty);
        grad.addColorStop(0, g.color + 'ff');
        grad.addColorStop(1, g.color + '00');
        ctx.strokeStyle = grad;
        ctx.lineWidth   = 2;
        ctx.shadowColor = g.color;
        ctx.shadowBlur  = 12;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Block the threat if close enough
        if (bestDist < 0.12) {
          best.blocked = true;
          blocked++;
          document.getElementById('gs-blocked').textContent = blocked;
          document.getElementById('threat-count').textContent = state.threatsBlocked + blocked;
        }
      }
    }

    // ── Lasers ──
    for (let i = lasers.length - 1; i >= 0; i--) {
      const l = lasers[i];
      ctx.beginPath();
      ctx.moveTo(l.x1 * W, l.y1 * H);
      ctx.lineTo(l.x2 * W, l.y2 * H);
      ctx.strokeStyle = `rgba(224,64,251,${l.life})`;
      ctx.lineWidth   = 1.5;
      ctx.stroke();
      l.life -= 0.05;
      if (l.life <= 0) lasers.splice(i, 1);
    }

    gt += 0.016;
    requestAnimationFrame(drawArena);
  }

  drawArena();
  setInterval(spawnThreat, 1800);
})();


// ─────────────────────────────────────────────────────────────
// 4. UPTIME COUNTER
// ─────────────────────────────────────────────────────────────
setInterval(() => {
  const elapsed = Date.now() - state.startTime;
  const h  = String(Math.floor(elapsed / 3600000)).padStart(2, '0');
  const m  = String(Math.floor((elapsed % 3600000) / 60000)).padStart(2, '0');
  const s  = String(Math.floor((elapsed % 60000) / 1000)).padStart(2, '0');
  document.getElementById('uptime').textContent = `${h}:${m}:${s}`;
}, 1000);


// ─────────────────────────────────────────────────────────────
// 5. LIVE COUNTER ANIMATIONS
// ─────────────────────────────────────────────────────────────
function animateCountTo(el, target, duration = 1500) {
  if (!el) return;
  const start   = parseInt(el.textContent) || 0;
  const startTs = performance.now();
  function step(now) {
    const progress = Math.min((now - startTs) / duration, 1);
    const ease     = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(lerp(start, target, ease));
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// Animate card stats on load
window.addEventListener('load', () => {
  setTimeout(() => {
    animateCountTo(document.getElementById('rust-blocks'),    128,  2000);
    animateCountTo(document.getElementById('python-threats'), 4732, 2500);
    animateCountTo(document.getElementById('go-goroutines'),  10240, 2200);
  }, 600);
});


// ─────────────────────────────────────────────────────────────
// 6. THREAT LOG
// ─────────────────────────────────────────────────────────────
function updateCounters() {
  document.getElementById('threat-count').textContent = state.threatsBlocked;
}

function addLogEntry() {
  const log  = document.getElementById('logEntries');
  const type = THREAT_TYPES[randInt(0, THREAT_TYPES.length)];
  const lang = LANGS[randInt(0, LANGS.length)];
  const src  = `192.${randInt(0,255)}.${randInt(0,255)}.${randInt(0,255)}`;
  const now  = new Date().toLocaleTimeString('en-US', { hour12: false });

  const entry = document.createElement('div');
  const blocked = Math.random() > 0.15;
  entry.className = `log-entry ${blocked ? 'blocked' : 'detected'}`;
  entry.textContent = `[${now}] ${blocked ? '✅ BLOCKED' : '🔍 DETECTED'} ${type} from ${src} — neutralized by ${lang}`;
  log.prepend(entry);

  // Trim log to 30 entries
  while (log.children.length > 30) log.removeChild(log.lastChild);
}

// Seed with initial entries
window.addEventListener('DOMContentLoaded', () => {
  for (let i = 0; i < 6; i++) setTimeout(addLogEntry, i * 300);
  setInterval(addLogEntry, 3500);
});


// ─────────────────────────────────────────────────────────────
// 7. SIMULATE ATTACK BUTTON
// ─────────────────────────────────────────────────────────────
document.getElementById('launch-attack')?.addEventListener('click', function () {
  // Flash red
  document.body.style.boxShadow = 'inset 0 0 100px rgba(255,0,60,0.4)';
  setTimeout(() => { document.body.style.boxShadow = ''; }, 500);

  // Add 5 rapid log entries
  for (let i = 0; i < 5; i++) setTimeout(addLogEntry, i * 200);

  // Decrease integrity bars briefly then recover
  const bars = ['bar-rust','bar-python','bar-go','bar-cpp'];
  bars.forEach((id, idx) => {
    const el = document.getElementById(id);
    if (!el) return;
    const orig = el.style.width;
    setTimeout(() => {
      const newW = (parseInt(orig) - randInt(5, 15)) + '%';
      el.style.width = newW;
      el.textContent = newW;
    }, idx * 100);
    setTimeout(() => {
      el.style.width = orig;
      el.textContent = orig;
    }, 2000);
  });

  this.textContent = '⚡ ATTACK REPELLED!';
  setTimeout(() => { this.textContent = '⚠ Simulate Attack'; }, 2500);
});


// ─────────────────────────────────────────────────────────────
// 8. REINFORCE SHIELD BUTTON
// ─────────────────────────────────────────────────────────────
document.getElementById('reinforce-btn')?.addEventListener('click', function () {
  const bars = [
    { id: 'bar-rust',   max: 99 },
    { id: 'bar-python', max: 97 },
    { id: 'bar-go',     max: 95 },
    { id: 'bar-cpp',    max: 100 },
  ];
  bars.forEach(({ id, max }) => {
    const el = document.getElementById(id);
    if (!el) return;
    const curr = parseInt(el.style.width);
    const next = Math.min(curr + randInt(3, 8), max) + '%';
    el.style.width = next;
    el.textContent = next;
  });

  this.textContent = '✅ REINFORCED!';
  setTimeout(() => { this.textContent = '🔧 Reinforce Shield'; }, 2000);

  for (let i = 0; i < 3; i++) setTimeout(addLogEntry, i * 150);
});


// ─────────────────────────────────────────────────────────────
// 9. INTERSECTION OBSERVER — Animate bars on scroll
// ─────────────────────────────────────────────────────────────
const barTargets = { 'bar-rust': '97%', 'bar-python': '91%', 'bar-go': '88%', 'bar-cpp': '99%' };

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const id = el.id;
      if (barTargets[id]) {
        el.style.width = '0%';
        setTimeout(() => {
          el.style.width = barTargets[id];
          el.textContent = barTargets[id];
        }, 200);
        observer.unobserve(el);
      }
    }
  });
}, { threshold: 0.3 });

document.querySelectorAll('.bar-fill').forEach(bar => {
  bar.style.width = '0%';
  observer.observe(bar);
});
