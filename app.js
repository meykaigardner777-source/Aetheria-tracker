(() => {
  'use strict';

  const STORAGE_KEY = 'aetherea_v3_state';
  const ACTIVE_TIMER_KEY = 'aetherea_v3_timer';
  const FIRED_REMINDERS_KEY = 'aetherea_v3_fired';

  const THEMES = [
    { id: 'crimson', name: 'Crimson Noir', bg: '#050507', surface: '#0D0D12', accent: '#FF2E4C', meta: '#050507' },
    { id: 'oled', name: 'OLED Pure Black', bg: '#000000', surface: '#08080B', accent: '#FFFFFF', meta: '#000000' },
    { id: 'bloodstone', name: 'Bloodstone Red', bg: '#0D0608', surface: '#170B0F', accent: '#E11D48', meta: '#0D0608' },
    { id: 'obsidian', name: 'Obsidian Cobalt', bg: '#0B0C10', surface: '#13151C', accent: '#5C7CFA', meta: '#0B0C10' },
    { id: 'violet', name: 'Midnight Violet', bg: '#07060B', surface: '#100E19', accent: '#A855F7', meta: '#07060B' },
    { id: 'emerald', name: 'Emerald Carbon', bg: '#050907', surface: '#0C1410', accent: '#10B981', meta: '#050907' },
    { id: 'alabaster', name: 'Alabaster Light', bg: '#F4F4F1', surface: '#FFFFFF', accent: '#141416', meta: '#F4F4F1' },
    { id: 'linen', name: 'Warm Linen', bg: '#F4EDE3', surface: '#FCF9F4', accent: '#C05621', meta: '#F4EDE3' }
  ];

  const ANIM_PRESETS = [
    { id: 'silk', name: 'Silk Minimal', desc: 'Refined editorial easing, gentle slides and crisp fades.' },
    { id: 'kinetic', name: 'Kinetic Spring', desc: 'Spring overshoot, gliding tab pills, animated rings & particle bursts.' },
    { id: 'hyper', name: 'Hyperdrive 100+', desc: '3D-lift cascades, shimmer sweeps, multi-spark bursts & maximum energy.' }
  ];

  const BG_PRESETS = [
    { id: 'aurora', name: '1. Aurora Drift', desc: 'Slow theme-colored ribbons flowing smoothly across the canvas.' },
    { id: 'constellation', name: '2. Constellation Mesh', desc: 'Floating luminous nodes linking with crisp geometric threads.' },
    { id: 'starfield', name: '3. Starfield Drift', desc: 'Multi-depth parallax stars gliding gently through space.' },
    { id: 'embers', name: '4. Ember Particles', desc: 'Rising glowing embers drifting upward with soft fade.' },
    { id: 'waves', name: '5. Topographic Waves', desc: 'Minimalist undulating sine contour lines across the backdrop.' },
    { id: 'none', name: 'Static Solid (Off)', desc: 'Zero background motion for pure matte contrast.' }
  ];

  const WIDGET_LIBRARY = [
    { type: 'kpi_strip', name: 'KPI Pulse Strip', desc: 'Completion %, streak, 7-day average, and active goal count.', defaultSpan: 12, defaultConfig: {} },
    { type: 'focus_ring', name: 'Completion Ring', desc: 'Animated SVG progress ring & daily breakdown.', defaultSpan: 4, defaultConfig: {} },
    { type: 'momentum_graph', name: 'Momentum Area Graph', desc: 'Smooth SVG curve showing daily completion trends.', defaultSpan: 8, defaultConfig: { days: 14, style: 'area' } },
    { type: 'daily_log', name: 'Daily Goals Log', desc: 'Interactive check-offs, counters, timers, and ratings.', defaultSpan: 6, defaultConfig: { category: 'All', hideCompleted: false } },
    { type: 'general_dot_goal', name: 'General Goal Dot Tracker', desc: 'Type in an overarching goal with customizable dot grid.', defaultSpan: 6, defaultConfig: { useMainGeneralGoal: false, title: 'My Main Goal', mode: 'auto', threshold: 75, days: 60, shape: 'circle', color: '#FF2E4C', manualLogs: {} } },
    { type: 'category_bars', name: 'Category Breakdown Graph', desc: 'Animated horizontal bars across your goal categories.', defaultSpan: 6, defaultConfig: { days: 14 } },
    { type: 'monthly_rhythm', name: '14-Day Habit Dots', desc: 'Compact dot preview across all your active habits.', defaultSpan: 6, defaultConfig: { days: 14 } },
    { type: 'daily_note', name: 'Daily Focus Note', desc: 'Quick scratchpad for wins, blockers, or priorities.', defaultSpan: 6, defaultConfig: {} }
  ];

  const COLORS = ['#FF2E4C', '#E11D48', '#5C7CFA', '#10B981', '#A855F7', '#F59E0B', '#06B6D4', '#F4F4F6'];

  const ICONS = {
    target: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
    drop: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    sun: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>',
    heart: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>'
  };

  const DAYS_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function toDateKey(d = new Date()) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function parseDateKey(key) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  function shiftDateKey(key, delta) {
    const dt = parseDateKey(key);
    dt.setDate(dt.getDate() + delta);
    return toDateKey(dt);
  }
  function formatReadableDate(key) {
    const today = toDateKey();
    if (key === today) return 'Today';
    if (key === shiftDateKey(today, -1)) return 'Yesterday';
    if (key === shiftDateKey(today, 1)) return 'Tomorrow';
    return parseDateKey(key).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function defaultWidgets() {
    return [
      { id: 'w_kpi', type: 'kpi_strip', title: 'Daily Pulse', span: 12, config: {} },
      { id: 'w_ring', type: 'focus_ring', title: 'Completion Ring', span: 4, config: {} },
      { id: 'w_graph', type: 'momentum_graph', title: 'Momentum Curve', span: 8, config: { days: 14, style: 'area' } },
      { id: 'w_daily', type: 'daily_log', title: 'Daily Goals Log', span: 6, config: { category: 'All', hideCompleted: false } },
      { id: 'w_gg', type: 'general_dot_goal', title: 'General Goal Tracker', span: 6, config: { useMainGeneralGoal: true } },
      { id: 'w_note', type: 'daily_note', title: 'Daily Focus Note', span: 12, config: {} }
    ];
  }

  // Starts 100% clean — zero fake pre-populated data!
  function createCleanState() {
    return {
      version: 3,
      theme: 'crimson',
      animPreset: 'kinetic',
      bgPreset: 'aurora',
      goals: [],
      logs: {},
      notes: {},
      generalGoal: {
        title: 'My General Consistency Goal',
        mode: 'auto',
        threshold: 75,
        days: 60,
        shape: 'circle',
        color: '#FF2E4C',
        manualLogs: {}
      },
      widgets: defaultWidgets(),
      reminders: { enabled: false, times: ['20:30', '21:30'] }
    };
  }

  let state = loadState();
  let currentView = 'today';
  let currentTabIdx = 0;
  let selectedDate = toDateKey();
  let yearlyYear = new Date().getFullYear();
  let monthlyDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  let activeTimer = loadTimer();
  let deferredInstallPrompt = null;
  let swRegistration = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const def = createCleanState();
      if (!raw) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(def));
        return def;
      }
      const parsed = JSON.parse(raw);
      return {
        ...def,
        ...parsed,
        theme: parsed.theme || def.theme,
        animPreset: parsed.animPreset || 'kinetic',
        bgPreset: parsed.bgPreset || 'aurora',
        goals: Array.isArray(parsed.goals) ? parsed.goals : [],
        logs: parsed.logs || {},
        notes: parsed.notes || {},
        generalGoal: { ...def.generalGoal, ...(parsed.generalGoal || {}) },
        widgets: Array.isArray(parsed.widgets) && parsed.widgets.length ? parsed.widgets : defaultWidgets(),
        reminders: parsed.reminders || def.reminders
      };
    } catch {
      return createCleanState();
    }
  }

  function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  function loadTimer() { try { const r = localStorage.getItem(ACTIVE_TIMER_KEY); return r ? JSON.parse(r) : null; } catch { return null; } }
  function saveTimer(t) { activeTimer = t; if (t) localStorage.setItem(ACTIVE_TIMER_KEY, JSON.stringify(t)); else localStorage.removeItem(ACTIVE_TIMER_KEY); }

  function isScheduledOn(goal, dateKey) {
    const dow = parseDateKey(dateKey).getDay();
    return Array.isArray(goal.schedule) ? goal.schedule.includes(dow) : true;
  }

  function getLogValue(dateKey, goalId) {
    return Number((state.logs[dateKey] && state.logs[dateKey][goalId]) || 0);
  }

  function setLogValue(dateKey, goalId, val) {
    if (!state.logs[dateKey]) state.logs[dateKey] = {};
    if (val <= 0) delete state.logs[dateKey][goalId];
    else state.logs[dateKey][goalId] = Math.round(val * 10) / 10;
    saveState();
  }

  function getGoalProgress(goal, dateKey) {
    let val = getLogValue(dateKey, goal.id);
    if (activeTimer && activeTimer.goalId === goal.id && activeTimer.dateKey === dateKey) {
      val = activeTimer.baseVal + (Date.now() - activeTimer.startedAt) / 60000;
    }
    if (goal.type === 'check') return { val, target: 1, ratio: val >= 1 ? 1 : 0, done: val >= 1 };
    if (goal.type === 'rating') return { val, target: 5, ratio: val >= 1 ? 1 : 0, done: val >= 1 };
    const target = Math.max(1, Number(goal.target) || 1);
    return { val, target, ratio: Math.min(1, val / target), done: val >= target };
  }

  function getDaySummary(dateKey, filterGoalId = 'all') {
    const goals = filterGoalId === 'all'
      ? state.goals.filter((g) => isScheduledOn(g, dateKey))
      : state.goals.filter((g) => g.id === filterGoalId);
    if (goals.length === 0) return { done: 0, total: 0, ratio: 0 };
    let ratioSum = 0, done = 0;
    for (const g of goals) {
      const p = getGoalProgress(g, dateKey);
      ratioSum += p.ratio;
      if (p.done) done++;
    }
    return { done, total: goals.length, ratio: ratioSum / goals.length };
  }

  function calcStreak(goal) {
    const today = toDateKey();
    let cursor = today, streak = 0;
    if (isScheduledOn(goal, today) && !getGoalProgress(goal, today).done) cursor = shiftDateKey(today, -1);
    for (let i = 0; i < 365; i++) {
      if (isScheduledOn(goal, cursor)) {
        if (getGoalProgress(goal, cursor).done) streak++;
        else break;
      }
      cursor = shiftDateKey(cursor, -1);
    }
    return streak;
  }

  // Modal Open / Close Animations
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('hidden', 'is-closing');
    void el.offsetWidth;
    el.classList.add('is-open');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el || el.classList.contains('hidden')) return;
    el.classList.remove('is-open');
    el.classList.add('is-closing');
    setTimeout(() => {
      el.classList.add('hidden');
      el.classList.remove('is-closing');
    }, 230);
  }

  function showToast(msg) {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.classList.add('is-closing');
      setTimeout(() => el.remove(), 220);
    }, 2200);
  }

  function triggerBurst(anchorEl, color) {
    if (!anchorEl || state.animPreset === 'silk') return;
    const layer = document.createElement('div');
    layer.className = 'burst-layer';
    layer.style.setProperty('--burst-color', color || 'var(--accent)');
    let html = '<span class="burst-ring"></span>';
    const sparks = state.animPreset === 'hyper' ? 10 : 6;
    for (let i = 0; i < sparks; i++) {
      const angle = (Math.PI * 2 * i) / sparks;
      const dist = state.animPreset === 'hyper' ? 32 : 22;
      html += `<span class="burst-spark" style="--tx:${Math.round(Math.cos(angle) * dist)}px;--ty:${Math.round(Math.sin(angle) * dist)}px"></span>`;
    }
    layer.innerHTML = html;
    anchorEl.appendChild(layer);
    setTimeout(() => layer.remove(), 580);
  }

  // Sliding Nav Pill Indicators (Desktop Sidebar + Mobile Floating Dock)
  function updateNavIndicators() {
    const sideNav = document.getElementById('side-nav');
    const sidePill = document.getElementById('side-nav-pill');
    const activeSide = sideNav && sideNav.querySelector('.nav-btn.active');
    if (sidePill && activeSide) {
      sidePill.style.transform = `translateY(${activeSide.offsetTop}px)`;
    }

    const bottomNav = document.getElementById('bottom-nav');
    const dockPill = document.getElementById('dock-nav-pill');
    const activeDock = bottomNav && bottomNav.querySelector('.nav-btn.active');
    if (dockPill && activeDock && activeDock.offsetWidth > 0) {
      dockPill.style.width = `${activeDock.offsetWidth}px`;
      dockPill.style.transform = `translateX(${activeDock.offsetLeft}px)`;
    }
  }

  function applyTheme(themeId) {
    const t = THEMES.find((x) => x.id === themeId) || THEMES[0];
    state.theme = t.id;
    document.documentElement.setAttribute('data-theme', t.id);
    const meta = document.getElementById('meta-theme-color');
    if (meta) meta.setAttribute('content', t.meta);
    saveState();
    bgEngine.refreshColors();
  }

  function applyAnimPreset(presetId) {
    const p = ANIM_PRESETS.find((x) => x.id === presetId) || ANIM_PRESETS[1];
    state.animPreset = p.id;
    document.documentElement.setAttribute('data-anim', p.id);
    saveState();
  }

  function applyBgPreset(bgId) {
    const b = BG_PRESETS.find((x) => x.id === bgId) || BG_PRESETS[0];
    state.bgPreset = b.id;
    saveState();
    bgEngine.setMode(b.id);
  }

  // 5 Theme-Adaptive Animated Backgrounds Engine
  const bgEngine = (() => {
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas.getContext('2d');
    let mode = state.bgPreset || 'aurora';
    let w = 0, h = 0, raf = null, t = 0;
    let accentHex = '#FF2E4C', textHex = '#FFFFFF';
    let particles = [];

    function readCssColor(varName, fallback) {
      const val = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
      return val || fallback;
    }

    function hexToRgb(hex) {
      const clean = hex.replace('#', '');
      if (clean.length === 3) {
        return [parseInt(clean[0] + clean[0], 16), parseInt(clean[1] + clean[1], 16), parseInt(clean[2] + clean[2], 16)];
      }
      if (clean.length === 6) {
        return [parseInt(clean.slice(0, 2), 16), parseInt(clean.slice(2, 4), 16), parseInt(clean.slice(4, 6), 16)];
      }
      return [255, 46, 76];
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
    }

    function initParticles() {
      particles = [];
      const count = mode === 'starfield' ? 75 : mode === 'constellation' ? 38 : mode === 'embers' ? 45 : 0;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * (mode === 'constellation' ? 0.38 : 0.15),
          vy: mode === 'embers' ? -(0.35 + Math.random() * 0.7) : mode === 'starfield' ? -(0.12 + Math.random() * 0.45) : (Math.random() - 0.5) * 0.38,
          r: 1 + Math.random() * 2.2,
          a: 0.25 + Math.random() * 0.65,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function refreshColors() {
      accentHex = readCssColor('--accent', '#FF2E4C');
      textHex = readCssColor('--text', '#FFFFFF');
    }

    function setMode(newMode) {
      mode = newMode;
      initParticles();
      if (mode === 'none') {
        ctx.clearRect(0, 0, w, h);
        if (raf) { cancelAnimationFrame(raf); raf = null; }
      } else if (!raf) {
        loop();
      }
    }

    function loop() {
      t += 0.012;
      ctx.clearRect(0, 0, w, h);
      const [ar, ag, ab] = hexToRgb(accentHex);
      const [tr, tg, tb] = hexToRgb(textHex);

      if (mode === 'aurora') {
        for (let i = 0; i < 3; i++) {
          const cx = w * (0.25 + 0.28 * i) + Math.sin(t * 0.6 + i * 2) * (w * 0.14);
          const cy = h * (0.3 + 0.22 * i) + Math.cos(t * 0.5 + i) * (h * 0.12);
          const rad = Math.max(w, h) * 0.46;
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
          const alpha = i === 1 ? 0.12 : 0.17;
          g.addColorStop(0, `rgba(${ar},${ag},${ab},${alpha})`);
          g.addColorStop(1, `rgba(${ar},${ag},${ab},0)`);
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        }
      } else if (mode === 'constellation') {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
          if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
          ctx.fillStyle = `rgba(${ar},${ag},${ab},${p.a * 0.55})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dist = Math.hypot(p.x - q.x, p.y - q.y);
            if (dist < 130) {
              ctx.strokeStyle = `rgba(${ar},${ag},${ab},${(1 - dist / 130) * 0.22})`;
              ctx.lineWidth = 1;
              ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
            }
          }
        }
      } else if (mode === 'starfield') {
        for (const p of particles) {
          p.y += p.vy;
          if (p.y < -5) { p.y = h + 5; p.x = Math.random() * w; }
          const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + p.phase));
          ctx.fillStyle = `rgba(${tr},${tg},${tb},${p.a * tw * 0.45})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.85, 0, Math.PI * 2); ctx.fill();
        }
      } else if (mode === 'embers') {
        for (const p of particles) {
          p.y += p.vy;
          p.x += Math.sin(t * 2 + p.phase) * 0.35;
          if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
          const fade = Math.max(0, Math.min(1, p.y / h));
          ctx.fillStyle = `rgba(${ar},${ag},${ab},${p.a * fade * 0.65})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 1.1, 0, Math.PI * 2); ctx.fill();
        }
      } else if (mode === 'waves') {
        ctx.lineWidth = 1.25;
        for (let line = 0; line < 7; line++) {
          ctx.strokeStyle = `rgba(${ar},${ag},${ab},${0.06 + line * 0.025})`;
          ctx.beginPath();
          const baseY = h * (0.28 + line * 0.09);
          for (let x = 0; x <= w; x += 24) {
            const y = baseY + Math.sin(x * 0.004 + t + line * 0.7) * 28 + Math.cos(x * 0.002 - t * 0.7) * 16;
            if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }

      if (mode !== 'none') raf = requestAnimationFrame(loop);
    }

    window.addEventListener('resize', () => { resize(); updateNavIndicators(); });
    resize();
    refreshColors();
    if (mode !== 'none') loop();

    return { refreshColors, setMode };
  })();

  function switchView(viewId) {
    const tabMap = { today: 0, dots: 1, review: 2, settings: 3 };
    const nextIdx = tabMap[viewId] ?? 0;
    const dirClass = nextIdx >= currentTabIdx ? 'slide-right' : 'slide-left';
    currentTabIdx = nextIdx;
    currentView = viewId;

    document.querySelectorAll('.view').forEach((v) => {
      v.classList.remove('active', 'slide-right', 'slide-left');
      if (v.id === `view-${viewId}`) {
        v.classList.add('active', dirClass);
      }
    });
    document.querySelectorAll('.nav-btn[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === viewId));
    const titles = { today: 'Dashboard', dots: 'Dot Trackers', review: 'Analytics', settings: 'Themes & Motion' };
    document.getElementById('page-title').textContent = titles[viewId] || 'Aetherea';

    const showDates = viewId === 'today';
    document.getElementById('date-nav-desktop').classList.toggle('hidden', !showDates);
    document.getElementById('mobile-subbar').classList.toggle('hidden', !showDates);

    requestAnimationFrame(updateNavIndicators);
    mountCurrentView(true);
  }

  function mountCurrentView(animateEntrance = false) {
    updateTopbar();
    if (currentView === 'today') renderDashboardWidgets(animateEntrance);
    if (currentView === 'dots') renderDotsView(animateEntrance);
    if (currentView === 'review') renderReviewView(animateEntrance);
    if (currentView === 'settings') renderSettingsView(animateEntrance);
  }

  function updateTopbar() {
    document.querySelectorAll('.date-label-txt').forEach((el) => { el.textContent = formatReadableDate(selectedDate); });
    const todaySum = getDaySummary(toDateKey());
    document.getElementById('eod-badge').textContent = Math.max(0, todaySum.total - todaySum.done);
  }

  // Zero-Flash In-Place Sync (Updates KPIs, Focus Ring, Dots & Graphs without wiping DOM!)
  function syncDashboardInPlace() {
    updateTopbar();
    const s = getDaySummary(selectedDate);
    const pct = s.total ? Math.round(s.ratio * 100) : 0;
    const bestStreak = state.goals.reduce((m, g) => Math.max(m, calcStreak(g)), 0);
    let wSum = 0, wDays = 0;
    for (let i = 0; i < 7; i++) {
      const ds = getDaySummary(shiftDateKey(toDateKey(), -i));
      if (ds.total) { wSum += ds.ratio; wDays++; }
    }
    const wPct = wDays ? Math.round((wSum / wDays) * 100) : 0;

    // Update KPI strip tiles in place
    document.querySelectorAll('[data-kpi="today-pct"]').forEach((el) => el.textContent = `${pct}%`);
    document.querySelectorAll('[data-kpi="today-sub"]').forEach((el) => el.textContent = `${s.done}/${s.total} goals`);
    document.querySelectorAll('[data-kpi="streak"]').forEach((el) => el.textContent = `${bestStreak}d`);
    document.querySelectorAll('[data-kpi="week-pct"]').forEach((el) => el.textContent = `${wPct}%`);
    document.querySelectorAll('[data-kpi="goals-cnt"]').forEach((el) => el.textContent = state.goals.length);

    // Update Focus Ring smoothly in place
    document.querySelectorAll('[data-ring-widget]').forEach((wrap) => {
      const r = 50, circ = 2 * Math.PI * r;
      const fg = wrap.querySelector('.ring-fg');
      if (fg) fg.style.strokeDashoffset = circ * (1 - pct / 100);
      const pctEl = wrap.querySelector('.ring-pct');
      if (pctEl) pctEl.textContent = `${pct}%`;
      const doneEl = wrap.querySelector('[data-ring-done]');
      if (doneEl) doneEl.textContent = `${s.done} / ${s.total}`;
      const remEl = wrap.querySelector('[data-ring-rem]');
      if (remEl) remEl.textContent = Math.max(0, s.total - s.done);
    });

    // Update Momentum Graph & Category Bars & General Goal Dots & Rhythm in place
    document.querySelectorAll('.widget-slot').forEach((slot) => {
      const w = state.widgets.find((x) => x.id === slot.dataset.widgetId);
      if (!w) return;
      if (w.type === 'momentum_graph') {
        slot.querySelector('.widget-body-mount').innerHTML = renderSvgMomentumChart(Number((w.config && w.config.days) || 14), (w.config && w.config.style) || 'area', false);
      } else if (w.type === 'category_bars') {
        slot.querySelector('.widget-body-mount').innerHTML = renderCategoryBarsHtml(Number((w.config && w.config.days) || 14), false);
      } else if (w.type === 'general_dot_goal') {
        slot.querySelector('.widget-body-mount').innerHTML = renderGeneralGoalInner(w, false);
      } else if (w.type === 'monthly_rhythm') {
        slot.querySelector('.widget-body-mount').innerHTML = renderMiniRhythmHtml(Number((w.config && w.config.days) || 14));
      }
    });
  }

  function syncGoalCardInPlace(goalId) {
    const g = state.goals.find((x) => x.id === goalId);
    if (!g) return;
    const prog = getGoalProgress(g, selectedDate);
    const streak = calcStreak(g);
    const sched = isScheduledOn(g, selectedDate);
    const pct = Math.round(prog.ratio * 100);

    let subText = `${g.category} • ${streak}d streak`;
    if (!sched) subText += ' • Rest day';
    if (g.type === 'counter' || g.type === 'timer') subText = `${Math.round(prog.val * 10) / 10} / ${prog.target} ${g.unit} • ${streak}d streak`;
    else if (g.type === 'rating' && prog.val > 0) subText = `Rated ${prog.val}/5 • ${streak}d streak`;

    document.querySelectorAll(`.goal-card[data-goal-id="${goalId}"]`).forEach((card) => {
      card.classList.toggle('done', prog.done);
      const subEl = card.querySelector('.goal-sub');
      if (subEl) subEl.textContent = subText;
      const fillEl = card.querySelector('.progress-fill');
      if (fillEl) fillEl.style.width = `${pct}%`;

      if (g.type === 'check') {
        const btn = card.querySelector('.check-btn');
        if (btn) btn.classList.toggle('checked', prog.done);
      } else if (g.type === 'counter') {
        const valEl = card.querySelector('.step-val');
        if (valEl) valEl.textContent = prog.val;
      } else if (g.type === 'rating') {
        card.querySelectorAll('.rate-dot').forEach((d) => {
          d.classList.toggle('active', Number(d.dataset.val) === prog.val);
        });
      } else if (g.type === 'timer') {
        const tBtn = card.querySelector('.timer-btn');
        if (tBtn) {
          const isRun = activeTimer && activeTimer.goalId === g.id && activeTimer.dateKey === selectedDate;
          tBtn.classList.toggle('running', isRun);
          tBtn.textContent = `${isRun ? 'Pause ' : 'Start '}${isRun ? formatLiveTime(prog.val) : `${Math.round(prog.val)}m`}`;
        }
      }
    });
  }

  // Dashboard Mount
  function renderDashboardWidgets(animateEntrance = false) {
    const hr = new Date().getHours();
    const todaySum = getDaySummary(toDateKey());
    const showBanner = selectedDate === toDateKey() && hr >= 18 && todaySum.done < todaySum.total;
    const banner = document.getElementById('eod-banner');
    banner.classList.toggle('hidden', !showBanner);
    if (showBanner) {
      const left = todaySum.total - todaySum.done;
      document.getElementById('eod-banner-text').textContent = `${left} scheduled goal${left > 1 ? 's' : ''} left to log today.`;
    }

    const grid = document.getElementById('widgets-grid');
    const empty = document.getElementById('widgets-empty');
    if (!state.widgets.length) {
      grid.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }
    empty.classList.add('hidden');

    grid.innerHTML = state.widgets.map((w, idx) => {
      const spanClass = w.span === 6 ? 'span-6' : w.span === 4 ? 'span-4' : '';
      return `
        <div class="widget-slot ${spanClass}" data-widget-id="${w.id}">
          <div class="widget-card ${animateEntrance ? 'anim-enter' : ''}" style="--stagger:${idx}">
            <div class="card-head">
              <h3>${escapeHtml(w.title)}</h3>
              <div class="widget-tools">
                <button class="widget-drag-handle" data-drag-widget="${w.id}" title="Drag to reorder" aria-label="Drag ${escapeHtml(w.title)} to reorder">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></svg>
                </button>
                <button class="widget-gear" data-gear-widget="${w.id}" title="Adjust widget" aria-label="Adjust ${escapeHtml(w.title)}">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                </button>
              </div>
            </div>
            <div class="widget-body-mount">${renderWidgetBody(w, animateEntrance)}</div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderWidgetBody(w, animateEntrance = false) {
    if (w.type === 'kpi_strip') {
      const s = getDaySummary(selectedDate);
      const pct = s.total ? Math.round(s.ratio * 100) : 0;
      const bestStreak = state.goals.reduce((m, g) => Math.max(m, calcStreak(g)), 0);
      let wSum = 0, wDays = 0;
      for (let i = 0; i < 7; i++) {
        const ds = getDaySummary(shiftDateKey(toDateKey(), -i));
        if (ds.total) { wSum += ds.ratio; wDays++; }
      }
      const wPct = wDays ? Math.round((wSum / wDays) * 100) : 0;
      return `<div class="kpi-grid">
        <div class="kpi-tile"><div class="kpi-label">${formatReadableDate(selectedDate)}</div><div class="kpi-val" data-kpi="today-pct">${pct}%</div><div class="kpi-sub" data-kpi="today-sub">${s.done}/${s.total} goals</div></div>
        <div class="kpi-tile"><div class="kpi-label">Best Streak</div><div class="kpi-val" data-kpi="streak">${bestStreak}d</div><div class="kpi-sub">Active streak</div></div>
        <div class="kpi-tile"><div class="kpi-label">7-Day Score</div><div class="kpi-val" data-kpi="week-pct">${wPct}%</div><div class="kpi-sub">Weekly pace</div></div>
        <div class="kpi-tile"><div class="kpi-label">Active Goals</div><div class="kpi-val" data-kpi="goals-cnt">${state.goals.length}</div><div class="kpi-sub">Tracked habits</div></div>
      </div>`;
    }

    if (w.type === 'focus_ring') {
      const s = getDaySummary(selectedDate);
      const pct = s.total ? Math.round(s.ratio * 100) : 0;
      const r = 50, circ = 2 * Math.PI * r, offset = circ * (1 - pct / 100);
      return `<div class="ring-widget-body" data-ring-widget="1">
        <div class="ring-svg-wrap">
          <svg viewBox="0 0 120 120">
            <circle class="ring-bg" cx="60" cy="60" r="${r}" />
            <circle class="ring-fg" cx="60" cy="60" r="${r}" stroke-dasharray="${circ}" stroke-dashoffset="${offset}" />
          </svg>
          <div class="ring-center">
            <span class="ring-pct">${pct}%</span>
            <span class="ring-lbl">Done</span>
          </div>
        </div>
        <div class="ring-stats">
          <div class="ring-stat-row"><span>Completed</span><strong data-ring-done>${s.done} / ${s.total}</strong></div>
          <div class="ring-stat-row"><span>Remaining</span><strong data-ring-rem>${Math.max(0, s.total - s.done)}</strong></div>
          <div class="ring-stat-row"><span>Day</span><strong>${formatReadableDate(selectedDate)}</strong></div>
        </div>
      </div>`;
    }

    if (w.type === 'momentum_graph') return renderSvgMomentumChart(Number((w.config && w.config.days) || 14), (w.config && w.config.style) || 'area', animateEntrance);

    if (w.type === 'daily_log') {
      const cfg = w.config || {};
      const cat = cfg.category || 'All';
      const cats = ['All', ...new Set(state.goals.map((g) => g.category))];
      let visible = state.goals.filter((g) => cat === 'All' || g.category === cat);
      if (cfg.hideCompleted) visible = visible.filter((g) => !getGoalProgress(g, selectedDate).done);

      const pills = state.goals.length ? `<div class="filter-pills">${cats.map((c) => `<button class="pill-filter ${c === cat ? 'active' : ''}" data-widget-cat="${w.id}" data-cat="${c}">${c}</button>`).join('')}</div>` : '';
      if (!state.goals.length) {
        return `<div class="empty-state">
          <p class="muted-sm">No goals created yet. Start clean with your own custom goal or pick a quick template:</p>
          <div class="mt-12"><button class="btn btn-primary" data-open-goal="1">+ Create Custom Goal</button></div>
          <div class="quick-starters">
            <button class="pill-filter" data-starter="deepwork">+ Deep Work Timer</button>
            <button class="pill-filter" data-starter="water">+ Hydration Counter</button>
            <button class="pill-filter" data-starter="read">+ Daily Reading</button>
          </div>
        </div>`;
      }
      if (!visible.length) return `${pills}<div class="empty-state"><p class="muted-sm">All goals in this filter are complete.</p></div>`;
      return `${pills}<div class="goal-list">${visible.map((g) => renderGoalCardHtml(g, selectedDate)).join('')}</div>`;
    }

    if (w.type === 'general_dot_goal') return renderGeneralGoalInner(w, animateEntrance);
    if (w.type === 'category_bars') return renderCategoryBarsHtml(Number((w.config && w.config.days) || 14), animateEntrance);
    if (w.type === 'monthly_rhythm') return renderMiniRhythmHtml(Number((w.config && w.config.days) || 14));
    if (w.type === 'daily_note') {
      return `<textarea class="widget-note-input" rows="4" placeholder="Write today's wins, blockers, or priorities...">${escapeHtml(state.notes[selectedDate] || '')}</textarea>`;
    }
    return '';
  }

  function renderMiniRhythmHtml(span = 14) {
    if (!state.goals.length) return '<p class="muted-sm">Add goals to see your habit dot rhythm.</p>';
    const today = toDateKey(), dks = [];
    for (let i = span - 1; i >= 0; i--) dks.push(shiftDateKey(today, -i));
    return `<div class="mini-matrix">${state.goals.map((g) => {
      const dots = dks.map((dk) => {
        const p = getGoalProgress(g, dk);
        return `<span class="mini-dot ${p.done ? 'done' : p.ratio > 0 ? 'partial' : ''}" style="--dot-color:${g.color}" title="${dk}"></span>`;
      }).join('');
      return `<div class="mini-row"><span class="mini-name">${escapeHtml(g.title)}</span><div class="mini-dots">${dots}</div></div>`;
    }).join('')}</div>`;
  }

  function renderGoalCardHtml(g, dateKey) {
    const sched = isScheduledOn(g, dateKey);
    const prog = getGoalProgress(g, dateKey);
    const streak = calcStreak(g);
    const iconSvg = ICONS[g.icon] || ICONS.target;
    const pct = Math.round(prog.ratio * 100);

    let subText = `${g.category} • ${streak}d streak`;
    if (!sched) subText += ' • Rest day';
    if (g.type === 'counter' || g.type === 'timer') subText = `${Math.round(prog.val * 10) / 10} / ${prog.target} ${g.unit} • ${streak}d streak`;
    else if (g.type === 'rating' && prog.val > 0) subText = `Rated ${prog.val}/5 • ${streak}d streak`;

    let ctrl = '';
    if (g.type === 'check') {
      ctrl = `<button class="check-btn ${prog.done ? 'checked' : ''}" data-act="toggle" data-id="${g.id}" aria-label="Toggle ${escapeHtml(g.title)}">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg>
      </button>`;
    } else if (g.type === 'counter') {
      ctrl = `<div class="stepper">
        <button class="stepper-btn" data-act="dec" data-id="${g.id}" aria-label="Decrease">&minus;</button>
        <span class="step-val" data-act="prompt-val" data-id="${g.id}" title="Tap to type">${prog.val}</span>
        <button class="stepper-btn" data-act="inc" data-id="${g.id}" aria-label="Increase">+</button>
      </div>`;
    } else if (g.type === 'rating') {
      ctrl = `<div class="rating-group">${[1, 2, 3, 4, 5].map((n) => `<button class="rate-dot ${prog.val === n ? 'active' : ''}" data-act="rate" data-val="${n}" data-id="${g.id}">${n}</button>`).join('')}</div>`;
    } else if (g.type === 'timer') {
      const isRun = activeTimer && activeTimer.goalId === g.id && activeTimer.dateKey === dateKey;
      const minsDisp = isRun ? formatLiveTime(prog.val) : `${Math.round(prog.val)}m`;
      ctrl = `<div class="timer-wrap">
        <button class="timer-btn ${isRun ? 'running' : ''}" data-act="timer" data-id="${g.id}">${isRun ? 'Pause ' : 'Start '}${minsDisp}</button>
        <button class="timer-plus-btn" data-act="inc" data-id="${g.id}">+${g.step}m</button>
      </div>`;
    }

    return `<div class="goal-card ${prog.done ? 'done' : ''} ${sched ? '' : 'unscheduled'}" data-goal-id="${g.id}" style="--goal-color:${g.color}">
      <div class="goal-left">
        <div class="goal-icon">${iconSvg}</div>
        <div class="goal-meta">
          <div class="goal-title">${escapeHtml(g.title)}</div>
          <div class="goal-sub">${escapeHtml(subText)}</div>
          ${(g.type === 'counter' || g.type === 'timer') ? `<div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>` : ''}
        </div>
      </div>
      <div class="goal-actions">
        ${ctrl}
        <button class="edit-dot-btn" data-act="edit" data-id="${g.id}" aria-label="Edit goal">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="6" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="18" r="1.5" fill="currentColor"/></svg>
        </button>
      </div>
    </div>`;
  }

  function formatLiveTime(mins) {
    const s = Math.max(0, Math.floor(mins * 60));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  // General Goal Dot Tracker
  function getGeneralGoalObj(widget) {
    if (!widget || (widget.config && widget.config.useMainGeneralGoal)) return state.generalGoal;
    return widget.config;
  }

  function isGeneralDotHit(gg, dateKey) {
    if (gg.mode === 'manual') return !!(gg.manualLogs && gg.manualLogs[dateKey]);
    const s = getDaySummary(dateKey);
    return s.total > 0 && Math.round(s.ratio * 100) >= (Number(gg.threshold) || 75);
  }

  function renderGeneralGoalInner(widget = null, animateDots = false) {
    const gg = getGeneralGoalObj(widget);
    const widgetId = widget ? widget.id : 'main';
    const span = Math.min(365, Math.max(7, Number(gg.days) || 60));
    const today = toDateKey();
    const dates = [];
    for (let i = span - 1; i >= 0; i--) dates.push(shiftDateKey(today, -i));

    let hits = 0, streak = 0, countingStreak = true;
    for (let i = dates.length - 1; i >= 0; i--) {
      const hit = isGeneralDotHit(gg, dates[i]);
      if (hit) { hits++; if (countingStreak) streak++; }
      else if (dates[i] !== today) countingStreak = false;
    }
    const rate = Math.round((hits / span) * 100);
    const shapeCls = gg.shape === 'square' ? 'shape-square' : gg.shape === 'ring' ? 'shape-ring' : '';
    const modeLabel = gg.mode === 'manual' ? 'Manual tap-to-log' : `Auto: >= ${gg.threshold}% daily completion`;

    const dotsHtml = dates.map((dk, idx) => {
      const hit = isGeneralDotHit(gg, dk);
      return `<button class="gg-dot ${animateDots ? 'anim-dot' : ''} ${shapeCls} ${hit ? 'hit' : ''} ${dk === today ? 'today-dot' : ''}"
        style="--gg-color:${gg.color || 'var(--accent)'};--dot-i:${idx}"
        data-gg-dot="${dk}" data-gg-wid="${widgetId}"
        title="${dk}: ${hit ? 'Hit' : 'Missed/Pending'}"></button>`;
    }).join('');

    const todayBtn = gg.mode === 'manual'
      ? `<button class="btn btn-sm ${isGeneralDotHit(gg, today) ? 'btn-primary' : 'btn-secondary'}" data-gg-log-today="${widgetId}">${isGeneralDotHit(gg, today) ? 'Today Logged' : 'Log Today'}</button>`
      : '';

    return `
      <div class="general-goal-head">
        <div style="flex:1;min-width:190px">
          <input class="gg-inline-input" type="text" value="${escapeHtml(gg.title || 'My General Goal')}" data-gg-title="${widgetId}" aria-label="General Goal Title" />
          <div class="muted-xs">${modeLabel} &bull; ${span}-day span</div>
        </div>
        <div class="btn-row">
          ${todayBtn}
          <button class="btn btn-secondary btn-sm nowrap" data-open-gg-settings="${widgetId}">Settings</button>
        </div>
      </div>
      <div class="gg-stats-row">
        <span class="gg-stat-pill">${hits}/${span} days (${rate}%)</span>
        <span class="gg-stat-pill">${streak}d streak</span>
      </div>
      <div class="gg-dots-grid">${dotsHtml}</div>
    `;
  }

  function renderSvgMomentumChart(days = 14, style = 'area', animate = false) {
    const today = toDateKey();
    const pts = [];
    for (let i = days - 1; i >= 0; i--) {
      const dk = shiftDateKey(today, -i);
      const s = getDaySummary(dk);
      pts.push({ dk, pct: s.total ? Math.round(s.ratio * 100) : 0 });
    }
    const w = 520, h = 165, padL = 28, padR = 12, padT = 14, padB = 24;
    const innerW = w - padL - padR, innerH = h - padT - padB;
    const stepX = pts.length > 1 ? innerW / (pts.length - 1) : innerW;
    const coords = pts.map((p, i) => ({ x: padL + i * stepX, y: padT + innerH - (p.pct / 100) * innerH, ...p }));

    if (style === 'bar') {
      const barW = Math.max(6, Math.min(22, innerW / pts.length - 4));
      return `<div class="svg-chart-wrap"><svg class="momentum-svg" viewBox="0 0 ${w} ${h}">
        ${[0, 50, 100].map((v) => {
          const yy = padT + innerH - (v / 100) * innerH;
          return `<line class="chart-grid-line" x1="${padL}" y1="${yy}" x2="${w - padR}" y2="${yy}"/><text class="chart-axis-txt" x="2" y="${yy + 3}">${v}%</text>`;
        }).join('')}
        ${coords.map((c) => {
          const bh = Math.max(4, (c.pct / 100) * innerH);
          return `<rect x="${c.x - barW / 2}" y="${padT + innerH - bh}" width="${barW}" height="${bh}" rx="6" fill="var(--accent)" opacity="0.92"><title>${c.dk}: ${c.pct}%</title></rect>`;
        }).join('')}
      </svg></div>`;
    }

    let d = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const p0 = coords[i], p1 = coords[i + 1], cx = (p0.x + p1.x) / 2;
      d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    const areaD = `${d} L ${coords[coords.length - 1].x} ${padT + innerH} L ${coords[0].x} ${padT + innerH} Z`;
    const gradId = `grad_${Math.random().toString(36).slice(2, 8)}`;

    return `<div class="svg-chart-wrap"><svg class="momentum-svg" viewBox="0 0 ${w} ${h}">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.38"/>
          <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.01"/>
        </linearGradient>
      </defs>
      ${[0, 50, 100].map((v) => {
        const yy = padT + innerH - (v / 100) * innerH;
        return `<line class="chart-grid-line" x1="${padL}" y1="${yy}" x2="${w - padR}" y2="${yy}"/><text class="chart-axis-txt" x="2" y="${yy + 3}">${v}%</text>`;
      }).join('')}
      <path class="${animate ? 'chart-area-path' : ''}" d="${areaD}" fill="url(#${gradId})"/>
      <path class="${animate ? 'chart-line-path' : ''}" d="${d}" fill="none" stroke="var(--accent)" stroke-width="2.8" stroke-linecap="round" style="--dash-len:1400"/>
      ${coords.map((c) => `<circle class="chart-node" cx="${c.x}" cy="${c.y}" r="3.6"><title>${c.dk}: ${c.pct}%</title></circle>`).join('')}
      <text class="chart-axis-txt" x="${padL}" y="${h - 4}">${pts[0].dk.slice(5)}</text>
      <text class="chart-axis-txt" x="${w - padR - 32}" y="${h - 4}">Today</text>
    </svg></div>`;
  }

  function renderCategoryBarsHtml(days = 14) {
    const cats = [...new Set(state.goals.map((g) => g.category))];
    if (!cats.length) return '<p class="muted-sm">Create goals to see category breakdowns.</p>';
    const today = toDateKey();
    return `<div class="cat-bars-list">${cats.map((cat) => {
      const catGoals = state.goals.filter((g) => g.category === cat);
      let sum = 0, cnt = 0;
      for (let i = 0; i < days; i++) {
        const dk = shiftDateKey(today, -i);
        catGoals.forEach((g) => { if (isScheduledOn(g, dk)) { sum += getGoalProgress(g, dk).ratio; cnt++; } });
      }
      const pct = cnt ? Math.round((sum / cnt) * 100) : 0;
      return `<div class="cat-bar-item">
        <div class="cat-bar-meta"><span>${escapeHtml(cat)}</span><span>${pct}%</span></div>
        <div class="cat-bar-track"><div class="cat-bar-fill" style="width:${pct}%"></div></div>
      </div>`;
    }).join('')}</div>`;
  }

  // Dots View
  function renderDotsView(animate = false) {
    document.getElementById('general-dot-card').innerHTML = renderGeneralGoalInner(null, animate);
    document.getElementById('yearly-months-row').innerHTML = MONTHS_SHORT.map((m) => `<span>${m}</span>`).join('');

    const select = document.getElementById('yearly-goal-select');
    const prevVal = select.value || 'all';
    select.innerHTML = `<option value="all">All Scheduled Goals</option>` +
      state.goals.map((g) => `<option value="${g.id}">${escapeHtml(g.title)}</option>`).join('');
    select.value = [...select.options].some((o) => o.value === prevVal) ? prevVal : 'all';

    renderYearlyMatrix(select.value);
    renderMonthlyCards();
  }

  function renderYearlyMatrix(filterGoalId) {
    document.getElementById('yearly-year-label').textContent = yearlyYear;
    const start = new Date(yearlyYear, 0, 1), end = new Date(yearlyYear, 11, 31);
    const padStart = start.getDay(), today = toDateKey();
    const grid = document.getElementById('yearly-grid');

    let html = '';
    for (let i = 0; i < padStart; i++) html += `<span class="y-dot empty-pad"></span>`;
    let activeDays = 0;
    const cur = new Date(start);
    while (cur <= end) {
      const dk = toDateKey(cur), s = getDaySummary(dk, filterGoalId);
      let lvl = 'lvl-0';
      if (s.ratio > 0 && s.ratio < 0.45) lvl = 'lvl-1';
      else if (s.ratio >= 0.45 && s.ratio < 0.99) lvl = 'lvl-2';
      else if (s.ratio >= 0.99 && s.total > 0) lvl = 'lvl-3';
      if (s.ratio > 0) activeDays++;
      html += `<button class="y-dot ${lvl} ${dk === today ? 'is-today' : ''}" data-day="${dk}" aria-label="${dk}"></button>`;
      cur.setDate(cur.getDate() + 1);
    }
    grid.innerHTML = html;
    document.getElementById('yearly-summary').textContent = `${activeDays} active days logged in ${yearlyYear}`;
  }

  function renderMonthlyCards() {
    const y = monthlyDate.getFullYear(), m = monthlyDate.getMonth();
    const daysInMonth = new Date(y, m + 1, 0).getDate(), today = toDateKey();
    document.getElementById('monthly-label').textContent = `${MONTHS_FULL[m]} ${y}`;

    const container = document.getElementById('monthly-cards');
    if (!state.goals.length) {
      container.innerHTML = '<div class="empty-state"><p class="muted-sm">No goals created yet. Add goals to track monthly dots.</p></div>';
      return;
    }

    container.innerHTML = state.goals.map((g) => {
      let doneCnt = 0, dotsHtml = '';
      for (let d = 1; d <= daysInMonth; d++) {
        const dk = toDateKey(new Date(y, m, d)), sched = isScheduledOn(g, dk), p = getGoalProgress(g, dk);
        if (p.done) doneCnt++;
        const cls = ['m-day-btn', p.done ? 'done' : p.ratio > 0 ? 'partial' : '', sched ? '' : 'unscheduled', dk === today ? 'today-col' : ''].filter(Boolean).join(' ');
        dotsHtml += `<button class="${cls}" style="--dot-color:${g.color}" data-dot-goal="${g.id}" data-dot-day="${dk}">${d}</button>`;
      }
      return `<div class="monthly-habit-card">
        <div class="monthly-habit-head">
          <strong>${escapeHtml(g.title)}</strong>
          <span class="status-pill">${doneCnt}/${daysInMonth} days</span>
        </div>
        <div class="monthly-dots-wrap">${dotsHtml}</div>
      </div>`;
    }).join('');
  }

  // Analytics View
  function renderReviewView() {
    const days = Number(document.getElementById('analytics-range-select').value || 14);
    document.getElementById('analytics-area-chart').innerHTML = renderSvgMomentumChart(days, 'area', true);
    document.getElementById('analytics-cat-bars').innerHTML = renderCategoryBarsHtml(14);

    const today = toDateKey();
    let bars = '';
    for (let i = 6; i >= 0; i--) {
      const dk = shiftDateKey(today, -i), s = getDaySummary(dk), pct = s.total ? Math.round(s.ratio * 100) : 0;
      const dayLbl = parseDateKey(dk).toLocaleDateString(undefined, { weekday: 'short' });
      bars += `<div class="bar-col"><span class="bar-pct">${pct}%</span><div class="bar-track"><div class="bar-fill" style="height:${pct}%;--bar-i:${6 - i}"></div></div><span class="bar-lbl">${dayLbl}</span></div>`;
    }
    document.getElementById('weekly-chart').innerHTML = bars;

    const streaksEl = document.getElementById('streaks-list');
    streaksEl.innerHTML = state.goals.length ? state.goals.map((g) => {
      const streak = calcStreak(g);
      let hit = 0, schedTotal = 0;
      for (let i = 0; i < 30; i++) {
        const dk = shiftDateKey(today, -i);
        if (isScheduledOn(g, dk)) { schedTotal++; if (getGoalProgress(g, dk).done) hit++; }
      }
      const rate = schedTotal ? Math.round((hit / schedTotal) * 100) : 0;
      return `<div class="streak-row"><div><strong>${escapeHtml(g.title)}</strong><div class="muted-xs">${rate}% over last 30 days</div></div><span class="status-pill">${streak}d streak</span></div>`;
    }).join('') : '<p class="muted-sm">No goals added yet.</p>';

    const entries = Object.entries(state.notes).filter(([, txt]) => txt && txt.trim()).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 10);
    document.getElementById('notes-history').innerHTML = entries.length
      ? entries.map(([dk, txt]) => `<div class="note-item"><span class="muted-xs">${dk}</span><div>${escapeHtml(txt)}</div></div>`).join('')
      : '<p class="muted-sm">Your daily notes will appear here.</p>';
  }

  // Settings View
  function renderSettingsView() {
    document.getElementById('theme-grid').innerHTML = THEMES.map((t) => `
      <button class="theme-card ${state.theme === t.id ? 'active' : ''}" data-theme-pick="${t.id}">
        <div class="theme-swatches">
          <span class="theme-swatch" style="background:${t.bg}"></span>
          <span class="theme-swatch" style="background:${t.surface}"></span>
          <span class="theme-swatch" style="background:${t.accent}"></span>
        </div>
        <span class="theme-name">${t.name}</span>
      </button>
    `).join('');

    const curBg = BG_PRESETS.find((b) => b.id === state.bgPreset) || BG_PRESETS[0];
    document.getElementById('bg-active-pill').textContent = curBg.name.replace(/^\d+\.\s*/, '').split(' ')[0];
    document.getElementById('bg-preset-list').innerHTML = BG_PRESETS.map((b) => `
      <button class="preset-card ${state.bgPreset === b.id ? 'active' : ''}" data-bg-pick="${b.id}">
        <strong>${b.name}</strong>
        <span>${b.desc}</span>
      </button>
    `).join('');

    const curAnim = ANIM_PRESETS.find((p) => p.id === state.animPreset) || ANIM_PRESETS[1];
    document.getElementById('anim-active-pill').textContent = curAnim.name.split(' ')[0];
    document.getElementById('anim-preset-list').innerHTML = ANIM_PRESETS.map((p) => `
      <button class="preset-card ${state.animPreset === p.id ? 'active' : ''}" data-anim-pick="${p.id}">
        <strong>${p.name}</strong>
        <span>${p.desc}</span>
      </button>
    `).join('');

    const perm = ('Notification' in window) ? Notification.permission : 'unsupported';
    const statusPill = document.getElementById('notif-status-pill');
    if (perm === 'unsupported') statusPill.textContent = 'Unsupported';
    else if (!state.reminders.enabled) statusPill.textContent = 'Paused';
    else if (perm === 'granted') statusPill.textContent = 'Active';
    else statusPill.textContent = perm;

    document.getElementById('notif-enabled').checked = !!state.reminders.enabled;
    document.getElementById('reminder-slots').innerHTML = (state.reminders.times || []).map((tm, idx) => `
      <div class="slot-row">
        <input type="time" value="${tm}" data-slot-idx="${idx}" />
        ${state.reminders.times.length > 1 ? `<button class="btn btn-secondary btn-sm" data-del-slot="${idx}">Remove</button>` : ''}
      </div>
    `).join('');
    document.getElementById('btn-add-slot').classList.toggle('hidden', state.reminders.times.length >= 3);
  }

  // Modals
  let modalColor = COLORS[0], modalIcon = 'target', modalDays = [0, 1, 2, 3, 4, 5, 6], ggModalColor = COLORS[0];

  function openGoalModal(goalId = null) {
    const goal = goalId ? state.goals.find((g) => g.id === goalId) : null;
    document.getElementById('goal-modal-title').textContent = goal ? 'Edit Goal' : 'New Custom Goal';
    document.getElementById('goal-id').value = goal ? goal.id : '';
    document.getElementById('goal-title').value = goal ? goal.title : '';
    document.getElementById('goal-category').value = goal ? goal.category : 'Focus';
    document.getElementById('goal-type').value = goal ? goal.type : 'check';
    document.getElementById('goal-target').value = goal ? goal.target : 8;
    document.getElementById('goal-unit').value = goal ? goal.unit : 'mins';
    document.getElementById('goal-step').value = goal ? goal.step : 1;
    modalColor = goal ? goal.color : COLORS[0];
    modalIcon = goal ? goal.icon : 'target';
    modalDays = goal && Array.isArray(goal.schedule) ? [...goal.schedule] : [0, 1, 2, 3, 4, 5, 6];
    document.getElementById('btn-delete-goal').classList.toggle('hidden', !goal);
    toggleCounterFields();
    renderModalPickers();
    openModal('modal-goal');
  }

  function toggleCounterFields() {
    const tp = document.getElementById('goal-type').value;
    document.getElementById('goal-counter-fields').classList.toggle('hidden', tp !== 'counter' && tp !== 'timer');
  }

  function renderModalPickers() {
    document.getElementById('goal-days-picker').innerHTML = DAYS_SHORT.map((lbl, idx) =>
      `<button type="button" class="day-chip ${modalDays.includes(idx) ? 'active' : ''}" data-day-idx="${idx}">${lbl}</button>`
    ).join('');
    document.getElementById('goal-color-picker').innerHTML = COLORS.map((c) =>
      `<button type="button" class="color-opt ${modalColor === c ? 'active' : ''}" style="background:${c}" data-color-opt="${c}"></button>`
    ).join('');
    document.getElementById('goal-icon-picker').innerHTML = Object.entries(ICONS).map(([key, svg]) =>
      `<button type="button" class="icon-opt ${modalIcon === key ? 'active' : ''}" data-icon-opt="${key}">${svg}</button>`
    ).join('');
  }

  function openAddWidgetModal() {
    document.getElementById('widget-library-list').innerHTML = WIDGET_LIBRARY.map((item) => `
      <div class="widget-lib-item">
        <div><strong>${item.name}</strong><div class="muted-xs">${item.desc}</div></div>
        <button class="btn btn-primary btn-sm nowrap" data-add-widget-type="${item.type}">+ Add</button>
      </div>
    `).join('');
    openModal('modal-widget-add');
  }

  function openEditWidgetModal(widgetId) {
    const w = state.widgets.find((x) => x.id === widgetId);
    if (!w) return;
    document.getElementById('edit-widget-id').value = w.id;
    document.getElementById('edit-widget-title').value = w.title;
    document.getElementById('edit-widget-span').value = String(w.span || 12);

    const extra = document.getElementById('edit-widget-extra');
    if (w.type === 'momentum_graph') {
      extra.innerHTML = `<div class="field-row">
        <label class="field"><span>Timeframe</span><select id="ew-days"><option value="7">7 Days</option><option value="14">14 Days</option><option value="30">30 Days</option></select></label>
        <label class="field"><span>Graph Style</span><select id="ew-style"><option value="area">Smooth Area Curve</option><option value="bar">Capsule Bars</option></select></label>
      </div>`;
      document.getElementById('ew-days').value = String((w.config && w.config.days) || 14);
      document.getElementById('ew-style').value = (w.config && w.config.style) || 'area';
    } else if (w.type === 'daily_log') {
      const cats = ['All', ...new Set(state.goals.map((g) => g.category))];
      extra.innerHTML = `<label class="field"><span>Default Category</span><select id="ew-cat">${cats.map((c) => `<option value="${c}">${c}</option>`).join('')}</select></label>
        <label class="toggle-row"><span>Hide completed goals</span><input type="checkbox" id="ew-hide-done" ${w.config && w.config.hideCompleted ? 'checked' : ''} /></label>`;
      document.getElementById('ew-cat').value = (w.config && w.config.category) || 'All';
    } else if (w.type === 'general_dot_goal') {
      extra.innerHTML = `<button type="button" class="btn btn-secondary" data-open-gg-from-widget="${w.id}">Configure General Goal &amp; Dot Settings</button>`;
    } else if (w.type === 'monthly_rhythm' || w.type === 'category_bars') {
      extra.innerHTML = `<label class="field"><span>Lookback Days</span><select id="ew-days"><option value="7">7 Days</option><option value="14">14 Days</option><option value="30">30 Days</option></select></label>`;
      document.getElementById('ew-days').value = String((w.config && w.config.days) || 14);
    } else extra.innerHTML = '';

    openModal('modal-widget-edit');
  }

  function openGeneralGoalModal(widgetId = 'main') {
    const widget = widgetId === 'main' ? null : state.widgets.find((w) => w.id === widgetId);
    const gg = getGeneralGoalObj(widget);
    document.getElementById('gg-widget-id').value = widgetId;
    document.getElementById('gg-title').value = gg.title || 'My General Goal';
    document.getElementById('gg-mode').value = gg.mode || 'auto';
    document.getElementById('gg-threshold').value = gg.threshold || 75;
    document.getElementById('gg-days').value = String(gg.days || 60);
    document.getElementById('gg-shape').value = gg.shape || 'circle';
    ggModalColor = gg.color || COLORS[0];
    document.getElementById('gg-threshold-wrap').classList.toggle('hidden', gg.mode === 'manual');
    renderGgColorPicker();
    openModal('modal-general-goal');
  }

  function renderGgColorPicker() {
    document.getElementById('gg-color-picker').innerHTML = COLORS.map((c) =>
      `<button type="button" class="color-opt ${ggModalColor === c ? 'active' : ''}" style="background:${c}" data-gg-color="${c}"></button>`
    ).join('');
  }

  function openEodModal() {
    const today = toDateKey();
    selectedDate = today;
    const scheduled = state.goals.filter((g) => isScheduledOn(g, today));
    document.getElementById('eod-list').innerHTML = scheduled.length
      ? scheduled.map((g) => renderCompactLogRow(g, today)).join('')
      : '<p class="muted-sm">No goals scheduled for today yet.</p>';
    document.getElementById('eod-note').value = state.notes[today] || '';
    openModal('modal-eod');
  }

  function openDayInspector(dateKey) {
    document.getElementById('day-modal-title').textContent = `${dateKey} (${formatReadableDate(dateKey)})`;
    document.getElementById('day-modal-list').innerHTML = state.goals.length
      ? state.goals.map((g) => renderCompactLogRow(g, dateKey)).join('')
      : '<p class="muted-sm">No goals created yet.</p>';
    const noteEl = document.getElementById('day-modal-note');
    noteEl.value = state.notes[dateKey] || '';
    noteEl.dataset.dayKey = dateKey;
    openModal('modal-day');
  }

  function renderCompactLogRow(g, dateKey) {
    const p = getGoalProgress(g, dateKey);
    let ctrl = '';
    if (g.type === 'check') {
      ctrl = `<button class="check-btn ${p.done ? 'checked' : ''}" style="--goal-color:${g.color}" data-compact-act="toggle" data-id="${g.id}" data-day="${dateKey}">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg>
      </button>`;
    } else if (g.type === 'rating') {
      ctrl = `<div class="rating-group">${[1, 2, 3, 4, 5].map((n) => `<button class="rate-dot ${p.val === n ? 'active' : ''}" style="--goal-color:${g.color}" data-compact-act="rate" data-val="${n}" data-id="${g.id}" data-day="${dateKey}">${n}</button>`).join('')}</div>`;
    } else {
      ctrl = `<div class="stepper">
        <button class="stepper-btn" data-compact-act="dec" data-id="${g.id}" data-day="${dateKey}">&minus;</button>
        <span class="step-val">${Math.round(p.val * 10) / 10}/${p.target}</span>
        <button class="stepper-btn" data-compact-act="inc" data-id="${g.id}" data-day="${dateKey}">+</button>
      </div>`;
    }
    return `<div class="eod-item"><div><strong>${escapeHtml(g.title)}</strong><div class="muted-xs">${g.category}</div></div>${ctrl}</div>`;
  }

  // Pointer/Touch Drag-and-Drop Reordering for Widgets
  function initWidgetDragAndDrop() {
    const grid = document.getElementById('widgets-grid');
    let dragSlot = null;

    grid.addEventListener('pointerdown', (e) => {
      const handle = e.target.closest('[data-drag-widget]');
      if (!handle) return;
      e.preventDefault();
      dragSlot = handle.closest('.widget-slot');
      if (!dragSlot) return;
      dragSlot.classList.add('is-dragging');
      handle.setPointerCapture(e.pointerId);

      const onMove = (ev) => {
        if (!dragSlot) return;
        dragSlot.style.pointerEvents = 'none';
        const targetEl = document.elementFromPoint(ev.clientX, ev.clientY);
        dragSlot.style.pointerEvents = '';
        const overSlot = targetEl && targetEl.closest('.widget-slot');
        if (overSlot && overSlot !== dragSlot && overSlot.parentElement === grid) {
          const all = [...grid.children];
          const fromIdx = all.indexOf(dragSlot);
          const toIdx = all.indexOf(overSlot);
          if (fromIdx < toIdx) grid.insertBefore(dragSlot, overSlot.nextSibling);
          else grid.insertBefore(dragSlot, overSlot);
        }
      };

      const onUp = () => {
        if (!dragSlot) return;
        dragSlot.classList.remove('is-dragging');
        const newOrderIds = [...grid.children].map((el) => el.dataset.widgetId);
        state.widgets.sort((a, b) => newOrderIds.indexOf(a.id) - newOrderIds.indexOf(b.id));
        saveState();
        dragSlot = null;
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        showToast('Dashboard order saved');
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    });
  }

  // Notifications & Calendar Alarm
  async function requestNotificationPermission() {
    if (!('Notification' in window)) { showToast('Browser alerts unsupported here.'); return; }
    const res = await Notification.requestPermission();
    renderSettingsView();
    showToast(res === 'granted' ? 'Alerts enabled!' : `Permission: ${res}`);
  }

  async function fireAppNotification(title, body) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    try {
      if (swRegistration && swRegistration.showNotification) {
        await swRegistration.showNotification(title, { body, icon: './icons/icon-192.png', tag: 'aetherea-eod', renotify: true });
      } else new Notification(title, { body, icon: './icons/icon-192.png' });
    } catch {}
  }

  function checkScheduledReminders() {
    if (!state.reminders.enabled || !('Notification' in window) || Notification.permission !== 'granted') return;
    const today = toDateKey(), s = getDaySummary(today), rem = s.total - s.done;
    if (rem <= 0) return;
    const now = new Date(), curMins = now.getHours() * 60 + now.getMinutes();
    let fired = {};
    try { fired = JSON.parse(localStorage.getItem(FIRED_REMINDERS_KEY) || '{}'); } catch {}
    for (const slot of state.reminders.times || []) {
      const [h, m] = slot.split(':').map(Number);
      const slotMins = h * 60 + m, key = `${today}_${slot}`;
      if (!fired[key] && curMins >= slotMins && curMins <= slotMins + 120) {
        fired[key] = true;
        localStorage.setItem(FIRED_REMINDERS_KEY, JSON.stringify(fired));
        fireAppNotification('Aetherea Evening Check-In', `${rem} goal${rem > 1 ? 's' : ''} left to log today.`);
      }
    }
  }

  function downloadIcsReminder() {
    const [hh, mm] = ((state.reminders.times && state.reminders.times[0]) || '20:30').split(':');
    const now = new Date();
    const dt = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}T${hh}${mm}00`;
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Aetherea//EN', 'BEGIN:VEVENT',
      `UID:aetherea-${Date.now()}@aetherea`, `DTSTART:${dt}`, 'DURATION:PT10M', 'RRULE:FREQ=DAILY',
      'SUMMARY:Aetherea End-of-Day Check-In', 'DESCRIPTION:Log your daily goals and dot trackers.',
      'BEGIN:VALARM', 'TRIGGER:-PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Aetherea Check-In', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'aetherea-evening-reminder.ics';
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('Calendar alarm downloaded');
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // Event Wiring
  function bindEvents() {
    document.querySelectorAll('.nav-btn[data-view]').forEach((btn) => btn.addEventListener('click', () => switchView(btn.dataset.view)));

    document.addEventListener('click', (e) => {
      const dayNav = e.target.closest('[data-day-nav]');
      if (dayNav) {
        const delta = Number(dayNav.dataset.dayNav);
        selectedDate = delta === 0 ? toDateKey() : shiftDateKey(selectedDate, delta);
        mountCurrentView(false);
        return;
      }
      const closeBtn = e.target.closest('[data-close-modal]');
      if (closeBtn) { closeModal(closeBtn.dataset.closeModal); return; }
    });

    ['btn-new-goal', 'btn-new-goal-side'].forEach((id) => document.getElementById(id).addEventListener('click', () => openGoalModal()));
    ['btn-add-widget-top', 'btn-add-widget-side', 'btn-add-widget-mobile', 'btn-empty-add-widget'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', openAddWidgetModal);
    });
    ['btn-eod-open', 'btn-eod-side', 'btn-banner-eod', 'btn-review-eod'].forEach((id) => document.getElementById(id).addEventListener('click', openEodModal));

    // Mobile "+" Menu
    document.getElementById('mobile-add-btn').addEventListener('click', () => openModal('modal-mobile-menu'));
    document.getElementById('btn-mm-goal').addEventListener('click', () => { closeModal('modal-mobile-menu'); setTimeout(() => openGoalModal(), 160); });
    document.getElementById('btn-mm-widget').addEventListener('click', () => { closeModal('modal-mobile-menu'); setTimeout(() => openAddWidgetModal(), 160); });
    document.getElementById('btn-mm-eod').addEventListener('click', () => { closeModal('modal-mobile-menu'); setTimeout(() => openEodModal(), 160); });

    // Dashboard Delegated Zero-Flash Actions
    const widgetsGrid = document.getElementById('widgets-grid');
    widgetsGrid.addEventListener('click', (e) => {
      const gearBtn = e.target.closest('[data-gear-widget]');
      if (gearBtn) { openEditWidgetModal(gearBtn.dataset.gearWidget); return; }

      const starter = e.target.closest('[data-starter]');
      if (starter) {
        const templates = {
          deepwork: { title: 'Deep Work Block', category: 'Focus', type: 'timer', target: 45, unit: 'mins', step: 15, color: '#FF2E4C', icon: 'clock' },
          water: { title: 'Hydration', category: 'Health', type: 'counter', target: 8, unit: 'glasses', step: 1, color: '#06B6D4', icon: 'drop' },
          read: { title: 'Daily Reading', category: 'Learning', type: 'check', target: 1, unit: 'done', step: 1, color: '#10B981', icon: 'book' }
        };
        const t = templates[starter.dataset.starter];
        if (t) {
          state.goals.push({ id: `g_${Date.now()}`, ...t, schedule: [0, 1, 2, 3, 4, 5, 6] });
          saveState();
          renderDashboardWidgets(false);
          showToast(`${t.title} added`);
        }
        return;
      }

      const catBtn = e.target.closest('[data-widget-cat]');
      if (catBtn) {
        const w = state.widgets.find((x) => x.id === catBtn.dataset.widgetCat);
        if (w) {
          w.config = w.config || {};
          w.config.category = catBtn.dataset.cat;
          saveState();
          const slot = catBtn.closest('.widget-slot');
          if (slot) slot.querySelector('.widget-body-mount').innerHTML = renderWidgetBody(w, false);
        }
        return;
      }

      if (e.target.closest('[data-open-goal]')) { openGoalModal(); return; }
      const ggBtn = e.target.closest('[data-open-gg-settings]');
      if (ggBtn) { openGeneralGoalModal(ggBtn.dataset.openGgSettings); return; }

      const ggTodayBtn = e.target.closest('[data-gg-log-today]');
      if (ggTodayBtn) {
        const wid = ggTodayBtn.dataset.ggLogToday;
        const w = wid === 'main' ? null : state.widgets.find((x) => x.id === wid);
        const gg = getGeneralGoalObj(w);
        const today = toDateKey();
        gg.manualLogs = gg.manualLogs || {};
        if (gg.manualLogs[today]) delete gg.manualLogs[today];
        else { gg.manualLogs[today] = true; triggerBurst(ggTodayBtn, gg.color); }
        saveState();
        syncDashboardInPlace();
        return;
      }

      const ggDot = e.target.closest('[data-gg-dot]');
      if (ggDot) {
        const wid = ggDot.dataset.ggWid, dk = ggDot.dataset.ggDot;
        const w = wid === 'main' ? null : state.widgets.find((x) => x.id === wid);
        const gg = getGeneralGoalObj(w);
        if (gg.mode === 'manual') {
          gg.manualLogs = gg.manualLogs || {};
          if (gg.manualLogs[dk]) delete gg.manualLogs[dk];
          else { gg.manualLogs[dk] = true; triggerBurst(ggDot, gg.color); }
          saveState();
          syncDashboardInPlace();
        } else openDayInspector(dk);
        return;
      }

      const actBtn = e.target.closest('[data-act]');
      if (!actBtn) return;
      const act = actBtn.dataset.act, id = actBtn.dataset.id, g = state.goals.find((x) => x.id === id);
      if (!g) return;

      if (act === 'edit') { openGoalModal(id); return; }
      if (act === 'toggle') {
        const next = getLogValue(selectedDate, id) >= 1 ? 0 : 1;
        setLogValue(selectedDate, id, next);
        syncGoalCardInPlace(id);
        syncDashboardInPlace();
        if (next === 1) triggerBurst(actBtn, g.color);
        return;
      }
      if (act === 'inc') setLogValue(selectedDate, id, getLogValue(selectedDate, id) + (Number(g.step) || 1));
      if (act === 'dec') setLogValue(selectedDate, id, Math.max(0, getLogValue(selectedDate, id) - (Number(g.step) || 1)));
      if (act === 'rate') { const v = Number(actBtn.dataset.val); setLogValue(selectedDate, id, getLogValue(selectedDate, id) === v ? 0 : v); }
      if (act === 'prompt-val') {
        const inp = prompt(`Enter ${g.unit} for ${g.title}:`, getLogValue(selectedDate, id));
        if (inp !== null && !Number.isNaN(Number(inp))) setLogValue(selectedDate, id, Math.max(0, Number(inp)));
      }
      if (act === 'timer') {
        if (activeTimer && activeTimer.goalId === id && activeTimer.dateKey === selectedDate) {
          setLogValue(selectedDate, id, activeTimer.baseVal + (Date.now() - activeTimer.startedAt) / 60000);
          saveTimer(null);
          showToast('Focus session saved');
        } else {
          if (activeTimer) setLogValue(activeTimer.dateKey, activeTimer.goalId, activeTimer.baseVal + (Date.now() - activeTimer.startedAt) / 60000);
          saveTimer({ goalId: id, dateKey: selectedDate, startedAt: Date.now(), baseVal: getLogValue(selectedDate, id) });
        }
      }
      syncGoalCardInPlace(id);
      syncDashboardInPlace();
    });

    widgetsGrid.addEventListener('input', (e) => {
      if (e.target.classList.contains('widget-note-input')) { state.notes[selectedDate] = e.target.value; saveState(); }
      if (e.target.dataset.ggTitle !== undefined) {
        const wid = e.target.dataset.ggTitle;
        const w = wid === 'main' ? null : state.widgets.find((x) => x.id === wid);
        getGeneralGoalObj(w).title = e.target.value;
        saveState();
      }
    });

    // Dots View Events
    const dotsView = document.getElementById('view-dots');
    dotsView.addEventListener('click', (e) => {
      if (e.target.closest('[data-open-gg-settings]')) { openGeneralGoalModal('main'); return; }
      const todayBtn = e.target.closest('[data-gg-log-today]');
      if (todayBtn) {
        const today = toDateKey();
        state.generalGoal.manualLogs = state.generalGoal.manualLogs || {};
        if (state.generalGoal.manualLogs[today]) delete state.generalGoal.manualLogs[today];
        else { state.generalGoal.manualLogs[today] = true; triggerBurst(todayBtn, state.generalGoal.color); }
        saveState();
        document.getElementById('general-dot-card').innerHTML = renderGeneralGoalInner(null, false);
        return;
      }
      const ggDot = e.target.closest('[data-gg-dot]');
      if (ggDot) {
        const dk = ggDot.dataset.ggDot;
        if (state.generalGoal.mode === 'manual') {
          state.generalGoal.manualLogs = state.generalGoal.manualLogs || {};
          if (state.generalGoal.manualLogs[dk]) delete state.generalGoal.manualLogs[dk];
          else { state.generalGoal.manualLogs[dk] = true; triggerBurst(ggDot, state.generalGoal.color); }
          saveState();
          document.getElementById('general-dot-card').innerHTML = renderGeneralGoalInner(null, false);
        } else openDayInspector(dk);
      }
    });
    dotsView.addEventListener('input', (e) => {
      if (e.target.dataset.ggTitle !== undefined) { state.generalGoal.title = e.target.value; saveState(); }
    });

    document.getElementById('yearly-goal-select').addEventListener('change', (e) => renderYearlyMatrix(e.target.value));
    document.getElementById('btn-prev-year').addEventListener('click', () => { yearlyYear--; renderDotsView(false); });
    document.getElementById('btn-next-year').addEventListener('click', () => { yearlyYear++; renderDotsView(false); });
    document.getElementById('btn-prev-month').addEventListener('click', () => { monthlyDate = new Date(monthlyDate.getFullYear(), monthlyDate.getMonth() - 1, 1); renderMonthlyCards(); });
    document.getElementById('btn-next-month').addEventListener('click', () => { monthlyDate = new Date(monthlyDate.getFullYear(), monthlyDate.getMonth() + 1, 1); renderMonthlyCards(); });

    document.getElementById('yearly-grid').addEventListener('click', (e) => {
      const b = e.target.closest('[data-day]');
      if (!b) return;
      const dk = b.dataset.day;
      const filterId = document.getElementById('yearly-goal-select').value;
      const s = getDaySummary(dk, filterId);
      const pct = s.total ? Math.round(s.ratio * 100) : 0;
      document.getElementById('yearly-inspector').innerHTML = `
        <span><strong>${dk}</strong> (${formatReadableDate(dk)}) &mdash; ${s.done}/${s.total} completed (${pct}%)</span>
        <button class="btn btn-secondary btn-sm" data-inspect-day="${dk}">Edit Day</button>
      `;
    });
    document.getElementById('yearly-inspector').addEventListener('click', (e) => {
      const b = e.target.closest('[data-inspect-day]');
      if (b) openDayInspector(b.dataset.inspectDay);
    });

    document.getElementById('monthly-cards').addEventListener('click', (e) => {
      const b = e.target.closest('[data-dot-goal]');
      if (!b) return;
      const g = state.goals.find((x) => x.id === b.dataset.dotGoal);
      if (!g) return;
      const dk = b.dataset.dotDay;
      if (g.type === 'check') {
        const next = getLogValue(dk, g.id) >= 1 ? 0 : 1;
        setLogValue(dk, g.id, next);
        b.classList.toggle('done', next === 1);
        renderYearlyMatrix(document.getElementById('yearly-goal-select').value);
      } else openDayInspector(dk);
    });

    document.getElementById('analytics-range-select').addEventListener('change', renderReviewView);

    // Widget Library
    document.getElementById('widget-library-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-add-widget-type]');
      if (!btn) return;
      const tmpl = WIDGET_LIBRARY.find((x) => x.type === btn.dataset.addWidgetType);
      if (!tmpl) return;
      state.widgets.push({ id: `w_${Date.now()}`, type: tmpl.type, title: tmpl.name, span: tmpl.defaultSpan, config: JSON.parse(JSON.stringify(tmpl.defaultConfig || {})) });
      saveState();
      closeModal('modal-widget-add');
      if (currentView !== 'today') switchView('today'); else renderDashboardWidgets(false);
      showToast(`${tmpl.name} added`);
    });

    // Edit Widget
    document.getElementById('btn-remove-widget').addEventListener('click', () => {
      const id = document.getElementById('edit-widget-id').value;
      state.widgets = state.widgets.filter((w) => w.id !== id);
      saveState();
      closeModal('modal-widget-edit');
      renderDashboardWidgets(false);
      showToast('Widget removed');
    });
    document.getElementById('edit-widget-extra').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-open-gg-from-widget]');
      if (btn) { closeModal('modal-widget-edit'); setTimeout(() => openGeneralGoalModal(btn.dataset.openGgFromWidget), 180); }
    });
    document.getElementById('widget-edit-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('edit-widget-id').value;
      const w = state.widgets.find((x) => x.id === id);
      if (!w) return;
      w.title = document.getElementById('edit-widget-title').value.trim() || w.title;
      w.span = Number(document.getElementById('edit-widget-span').value) || 12;
      w.config = w.config || {};
      const ewDays = document.getElementById('ew-days'); if (ewDays) w.config.days = Number(ewDays.value);
      const ewStyle = document.getElementById('ew-style'); if (ewStyle) w.config.style = ewStyle.value;
      const ewCat = document.getElementById('ew-cat'); if (ewCat) w.config.category = ewCat.value;
      const ewHide = document.getElementById('ew-hide-done'); if (ewHide) w.config.hideCompleted = ewHide.checked;
      saveState();
      closeModal('modal-widget-edit');
      renderDashboardWidgets(false);
      showToast('Widget updated');
    });

    // General Goal Settings
    document.getElementById('gg-mode').addEventListener('change', (e) => {
      document.getElementById('gg-threshold-wrap').classList.toggle('hidden', e.target.value === 'manual');
    });
    document.getElementById('gg-color-picker').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-gg-color]');
      if (btn) { ggModalColor = btn.dataset.ggColor; renderGgColorPicker(); }
    });
    document.getElementById('general-goal-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const wid = document.getElementById('gg-widget-id').value;
      const widget = wid === 'main' ? null : state.widgets.find((w) => w.id === wid);
      const gg = getGeneralGoalObj(widget);
      gg.title = document.getElementById('gg-title').value.trim() || 'My General Goal';
      gg.mode = document.getElementById('gg-mode').value;
      gg.threshold = Math.min(100, Math.max(10, Number(document.getElementById('gg-threshold').value) || 75));
      gg.days = Number(document.getElementById('gg-days').value) || 60;
      gg.shape = document.getElementById('gg-shape').value;
      gg.color = ggModalColor;
      saveState();
      closeModal('modal-general-goal');
      mountCurrentView(false);
      showToast('General goal updated');
    });

    // Goal Form
    document.getElementById('goal-type').addEventListener('change', toggleCounterFields);
    document.getElementById('goal-days-picker').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-day-idx]');
      if (!btn) return;
      const idx = Number(btn.dataset.dayIdx);
      if (modalDays.includes(idx)) { if (modalDays.length > 1) modalDays = modalDays.filter((d) => d !== idx); }
      else modalDays.push(idx);
      renderModalPickers();
    });
    document.getElementById('goal-color-picker').addEventListener('click', (e) => { const b = e.target.closest('[data-color-opt]'); if (b) { modalColor = b.dataset.colorOpt; renderModalPickers(); } });
    document.getElementById('goal-icon-picker').addEventListener('click', (e) => { const b = e.target.closest('[data-icon-opt]'); if (b) { modalIcon = b.dataset.iconOpt; renderModalPickers(); } });

    document.getElementById('goal-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('goal-id').value;
      const title = document.getElementById('goal-title').value.trim();
      if (!title) return;
      const type = document.getElementById('goal-type').value;
      const payload = {
        id: id || `g_${Date.now()}`,
        title,
        category: document.getElementById('goal-category').value,
        type,
        target: type === 'check' ? 1 : type === 'rating' ? 5 : Math.max(1, Number(document.getElementById('goal-target').value) || 1),
        unit: document.getElementById('goal-unit').value.trim() || (type === 'timer' ? 'mins' : 'units'),
        step: Math.max(1, Number(document.getElementById('goal-step').value) || 1),
        color: modalColor,
        icon: modalIcon,
        schedule: [...modalDays].sort()
      };
      if (id) {
        const idx = state.goals.findIndex((g) => g.id === id);
        if (idx >= 0) state.goals[idx] = payload;
      } else state.goals.push(payload);
      saveState();
      closeModal('modal-goal');
      mountCurrentView(false);
      showToast(id ? 'Goal updated' : 'Goal created');
    });

    document.getElementById('btn-delete-goal').addEventListener('click', () => {
      const id = document.getElementById('goal-id').value;
      if (!id || !confirm('Delete this goal?')) return;
      state.goals = state.goals.filter((g) => g.id !== id);
      saveState();
      closeModal('modal-goal');
      mountCurrentView(false);
      showToast('Goal deleted');
    });

    // EOD & Day Inspector
    function handleCompactClick(e, refreshFn) {
      const btn = e.target.closest('[data-compact-act]');
      if (!btn) return;
      const act = btn.dataset.compactAct, id = btn.dataset.id, dk = btn.dataset.day;
      const g = state.goals.find((x) => x.id === id);
      if (!g) return;
      const cur = getLogValue(dk, id);
      if (act === 'toggle') setLogValue(dk, id, cur >= 1 ? 0 : 1);
      if (act === 'inc') setLogValue(dk, id, cur + (Number(g.step) || 1));
      if (act === 'dec') setLogValue(dk, id, Math.max(0, cur - (Number(g.step) || 1)));
      if (act === 'rate') { const v = Number(btn.dataset.val); setLogValue(dk, id, cur === v ? 0 : v); }
      refreshFn(dk);
      if (currentView === 'today') { syncGoalCardInPlace(id); syncDashboardInPlace(); }
      else mountCurrentView(false);
    }
    document.getElementById('eod-list').addEventListener('click', (e) => handleCompactClick(e, () => {
      const today = toDateKey();
      const scheduled = state.goals.filter((g) => isScheduledOn(g, today));
      document.getElementById('eod-list').innerHTML = scheduled.map((g) => renderCompactLogRow(g, today)).join('');
    }));
    document.getElementById('day-modal-list').addEventListener('click', (e) => handleCompactClick(e, (dk) => {
      document.getElementById('day-modal-list').innerHTML = state.goals.map((g) => renderCompactLogRow(g, dk)).join('');
    }));
    document.getElementById('day-modal-note').addEventListener('input', (e) => { if (e.target.dataset.dayKey) { state.notes[e.target.dataset.dayKey] = e.target.value; saveState(); } });

    document.getElementById('btn-eod-complete-all').addEventListener('click', () => {
      const today = toDateKey();
      state.goals.filter((g) => isScheduledOn(g, today)).forEach((g) => {
        if (getLogValue(today, g.id) < g.target) setLogValue(today, g.id, g.type === 'rating' ? 4 : g.target);
      });
      const scheduled = state.goals.filter((g) => isScheduledOn(g, today));
      document.getElementById('eod-list').innerHTML = scheduled.map((g) => renderCompactLogRow(g, today)).join('');
      mountCurrentView(false);
    });
    document.getElementById('btn-eod-finish').addEventListener('click', () => {
      state.notes[toDateKey()] = document.getElementById('eod-note').value;
      saveState();
      closeModal('modal-eod');
      mountCurrentView(false);
      showToast('Evening check-in saved');
    });

    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => { if (e.target === bd) closeModal(bd.id); });
    });

    // Settings
    document.getElementById('theme-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-theme-pick]');
      if (btn) { applyTheme(btn.dataset.themePick); renderSettingsView(); }
    });
    document.getElementById('bg-preset-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-bg-pick]');
      if (btn) {
        applyBgPreset(btn.dataset.bgPick);
        renderSettingsView();
        showToast(`Background: ${BG_PRESETS.find((x) => x.id === btn.dataset.bgPick).name}`);
      }
    });
    document.getElementById('anim-preset-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-anim-pick]');
      if (btn) {
        applyAnimPreset(btn.dataset.animPick);
        renderSettingsView();
        showToast(`Motion: ${ANIM_PRESETS.find((x) => x.id === btn.dataset.animPick).name}`);
      }
    });
    document.getElementById('btn-replay-anims').addEventListener('click', () => switchView('today'));

    document.getElementById('notif-enabled').addEventListener('change', async (e) => {
      state.reminders.enabled = e.target.checked;
      saveState();
      if (state.reminders.enabled && 'Notification' in window && Notification.permission === 'default') await requestNotificationPermission();
      renderSettingsView();
    });
    document.getElementById('reminder-slots').addEventListener('change', (e) => {
      if (e.target.dataset.slotIdx !== undefined) { state.reminders.times[Number(e.target.dataset.slotIdx)] = e.target.value; saveState(); showToast('Reminder updated'); }
    });
    document.getElementById('reminder-slots').addEventListener('click', (e) => {
      const b = e.target.closest('[data-del-slot]');
      if (b) { state.reminders.times.splice(Number(b.dataset.delSlot), 1); saveState(); renderSettingsView(); }
    });
    document.getElementById('btn-add-slot').addEventListener('click', () => {
      if (state.reminders.times.length < 3) { state.reminders.times.push('22:00'); saveState(); renderSettingsView(); }
    });
    document.getElementById('btn-request-notif').addEventListener('click', requestNotificationPermission);
    document.getElementById('btn-test-notif').addEventListener('click', async () => {
      if ('Notification' in window && Notification.permission !== 'granted') await requestNotificationPermission();
      if ('Notification' in window && Notification.permission === 'granted') fireAppNotification('Aetherea Test Alert', 'Evening check-in notifications are active.');
    });
    document.getElementById('btn-download-ics').addEventListener('click', downloadIcsReminder);

    document.getElementById('btn-reset-widgets').addEventListener('click', () => {
      state.widgets = defaultWidgets();
      saveState();
      switchView('today');
      showToast('Default dashboard restored');
    });
    document.getElementById('btn-reset-all').addEventListener('click', () => {
      if (!confirm('Reset all Aetherea goals, logs, and notes on this device?')) return;
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(ACTIVE_TIMER_KEY);
      state = createCleanState();
      saveState();
      mountCurrentView(false);
      showToast('App reset to clean slate');
    });
    document.getElementById('btn-install-pwa').addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      document.getElementById('btn-install-pwa').classList.add('hidden');
    });
  }

  async function initPwa() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      document.getElementById('btn-install-pwa').classList.remove('hidden');
    });
    if ('serviceWorker' in navigator) {
      try {
        swRegistration = await navigator.serviceWorker.register('./sw.js', { scope: './' });
        navigator.serviceWorker.addEventListener('message', (event) => {
          if (event.data && event.data.type === 'OPEN_EOD') openEodModal();
        });
      } catch {}
    }
  }

  applyTheme(state.theme);
  applyAnimPreset(state.animPreset);
  applyBgPreset(state.bgPreset);
  bindEvents();
  initWidgetDragAndDrop();
  mountCurrentView(true);
  requestAnimationFrame(updateNavIndicators);
  initPwa();

  if (new URLSearchParams(window.location.search).get('eod') === '1') openEodModal();

  // Live timer updates ONLY the running timer button in place — zero flashing!
  setInterval(() => {
    if (activeTimer && currentView === 'today' && activeTimer.dateKey === selectedDate) {
      syncGoalCardInPlace(activeTimer.goalId);
    }
  }, 1000);

  setInterval(checkScheduledReminders, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkScheduledReminders(); });
})();