(() => {
  'use strict';

  const STORAGE_KEY = 'aetherea_v6_state';
  const ACTIVE_TIMER_KEY = 'aetherea_v6_timer';
  const FIRED_REMINDERS_KEY = 'aetherea_v6_fired';

  const THEMES = [
    { id: 'carbon', name: 'Carbon', bg: '#09090B', surface: '#111114', accent: '#FAFAFA', meta: '#09090B' },
    { id: 'oled', name: 'OLED Black', bg: '#000000', surface: '#0A0A0C', accent: '#FFFFFF', meta: '#000000' },
    { id: 'crimson', name: 'Crimson Pro', bg: '#090809', surface: '#110F11', accent: '#E11D48', meta: '#090809' },
    { id: 'graphite', name: 'Graphite Blue', bg: '#0A0C10', surface: '#11141B', accent: '#3B82F6', meta: '#0A0C10' },
    { id: 'oxide', name: 'Oxide Green', bg: '#070A09', surface: '#0E1311', accent: '#10B981', meta: '#070A09' },
    { id: 'paper', name: 'Studio Light', bg: '#FAFAFA', surface: '#FFFFFF', accent: '#18181B', meta: '#FAFAFA' }
  ];

  const ANIM_PRESETS = [
    { id: 'instant', name: 'Instant', desc: 'Taut 120ms transitions, zero stagger.' },
    { id: 'precision', name: 'Precision', desc: 'Damped 240ms deceleration and clean stroke draws.' },
    { id: 'editorial', name: 'Editorial', desc: 'Smooth 340ms studio pacing.' }
  ];

  const BG_PRESETS = [
    { id: 'grid', name: '1. Architectural Grid', desc: 'Subtle 28px blueprint dot grid.' },
    { id: 'vignette', name: '2. Ambient Studio', desc: 'Slow 5% opacity tonal light drift.' },
    { id: 'mesh', name: '3. Telemetry Mesh', desc: 'Minimal geometric vectors at low contrast.' },
    { id: 'contour', name: '4. Horizon Contour', desc: 'Fine 1px topographic lines.' },
    { id: 'grain', name: '5. Micro Depth', desc: 'Faint drifting atmospheric specks.' },
    { id: 'none', name: 'Solid Matte', desc: 'Flat pure background.' }
  ];

  const WIDGET_LIBRARY = [
    { type: 'streak_matrix', name: 'Streak Heat', desc: 'Dots turn greener/richer the longer your checkmark streak lasts.', defaultSpan: 6, defaultConfig: { scope: 'manual', goalIds: [], days: 60, ramp: 'emerald', color: '#10B981', manualLogs: {} } },
    { type: 'daily_log', name: 'Check-Ins', desc: 'Log daily goals.', defaultSpan: 6, defaultConfig: { category: 'All', hideCompleted: false } },
    { type: 'focus_ring', name: 'Completion', desc: 'Daily score ring and totals.', defaultSpan: 6, defaultConfig: {} },
    { type: 'general_dot_goal', name: 'Consistency Matrix', desc: 'Track all goals, selected goals, or manual.', defaultSpan: 6, defaultConfig: { scope: 'all', goalIds: [], days: 60, color: '#E11D48', manualLogs: {} } },
    { type: 'streaks_widget', name: 'Streaks', desc: 'Current consecutive days per goal.', defaultSpan: 6, defaultConfig: {} },
    { type: 'momentum_graph', name: 'Trend Curve', desc: 'Daily completion trend.', defaultSpan: 12, defaultConfig: { days: 14, style: 'area' } },
    { type: 'category_bars', name: 'Categories', desc: 'Completion rate by category.', defaultSpan: 6, defaultConfig: { days: 14 } },
    { type: 'kpi_strip', name: 'Summary Metrics', desc: 'Today, streak, 7-day average, total goals.', defaultSpan: 12, defaultConfig: {} },
    { type: 'monthly_rhythm', name: '14-Day Strip', desc: 'Compact multi-goal rows.', defaultSpan: 6, defaultConfig: { days: 14 } },
    { type: 'daily_note', name: 'Notes', desc: 'Daily focus log.', defaultSpan: 12, defaultConfig: {} }
  ];

  const CATEGORIES = ['Focus', 'Health', 'Learning', 'Systems', 'Personal'];
  const GOAL_TYPES = [
    { id: 'check', label: 'Check' },
    { id: 'counter', label: 'Counter' },
    { id: 'timer', label: 'Timer' },
    { id: 'rating', label: 'Scale 1–5' }
  ];

  const COLORS = ['#10B981', '#E11D48', '#3B82F6', '#F59E0B', '#A1A1AA', '#FAFAFA'];

  const ICONS = {
    target: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>',
    drop: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>',
    layers: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>'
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
    return parseDateKey(key).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function defaultWidgets() {
    return [
      { id: 'w_kpi', type: 'kpi_strip', title: 'Summary', span: 12, config: {} },
      { id: 'w_daily', type: 'daily_log', title: 'Check-Ins', span: 6, config: { category: 'All', hideCompleted: false } },
      { id: 'w_streak_heat', type: 'streak_matrix', title: 'Streak Heat', span: 6, config: { scope: 'manual', goalIds: [], days: 60, ramp: 'emerald', color: '#10B981', manualLogs: {} } },
      { id: 'w_ring', type: 'focus_ring', title: 'Completion', span: 6, config: {} },
      { id: 'w_gg', type: 'general_dot_goal', title: 'Consistency', span: 6, config: { scope: 'all', goalIds: [], days: 60, color: '#E11D48', manualLogs: {} } },
      { id: 'w_graph', type: 'momentum_graph', title: 'Trend', span: 12, config: { days: 14, style: 'area' } },
      { id: 'w_note', type: 'daily_note', title: 'Notes', span: 12, config: {} }
    ];
  }

  function createCleanState() {
    return {
      version: 6.1,
      theme: 'carbon',
      animPreset: 'precision',
      bgPreset: 'grid',
      goals: [],
      logs: {},
      notes: {},
      streakHeat: { title: 'Streak Consistency', scope: 'manual', goalIds: [], days: 60, ramp: 'emerald', color: '#10B981', manualLogs: {} },
      generalGoal: { title: 'Consistency', scope: 'all', goalIds: [], days: 60, color: '#E11D48', manualLogs: {} },
      widgets: defaultWidgets(),
      reminders: { enabled: false, times: ['20:30', '21:30'] }
    };
  }

  let state = loadState();
  let currentView = 'today';
  let editMode = false;
  let yearlyFilterGoal = 'all';
  let analyticsDays = 14;
  let yearlyYear = new Date().getFullYear();
  let monthlyDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  let activeTimer = loadTimer();
  let deferredInstallPrompt = null;
  let swRegistration = null;

  function sanitizeWidget(w) {
    const validTypes = new Set(WIDGET_LIBRARY.map((x) => x.type));
    if (!w || !validTypes.has(w.type)) return null;
    const tmpl = WIDGET_LIBRARY.find((x) => x.type === w.type);
    const cfg = { ...(tmpl.defaultConfig || {}), ...(w.config || {}) };
    return {
      id: w.id || `w_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: w.type,
      title: w.title || tmpl.name,
      span: [4, 6, 12].includes(Number(w.span)) ? Number(w.span) : tmpl.defaultSpan,
      config: cfg
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('aetherea_v5_state');
      const def = createCleanState();
      if (!raw) { localStorage.setItem(STORAGE_KEY, JSON.stringify(def)); return def; }
      const parsed = JSON.parse(raw);
      const rawWidgets = Array.isArray(parsed.widgets) && parsed.widgets.length ? parsed.widgets : defaultWidgets();
      const cleanWidgets = rawWidgets.map(sanitizeWidget).filter(Boolean);
      if ((!parsed.version || parsed.version < 6.1) && !cleanWidgets.some((w) => w.type === 'streak_matrix')) {
        cleanWidgets.splice(2, 0, {
          id: 'w_streak_heat', type: 'streak_matrix', title: 'Streak Heat', span: 6,
          config: { scope: 'manual', goalIds: [], days: 60, ramp: 'emerald', color: '#10B981', manualLogs: {} }
        });
      }
      const validTheme = THEMES.some((t) => t.id === parsed.theme) ? parsed.theme : def.theme;
      const validAnim = ANIM_PRESETS.some((a) => a.id === parsed.animPreset) ? parsed.animPreset : def.animPreset;
      const validBg = BG_PRESETS.some((b) => b.id === parsed.bgPreset) ? parsed.bgPreset : def.bgPreset;
      return {
        ...def, ...parsed, version: 6.1, theme: validTheme, animPreset: validAnim, bgPreset: validBg,
        goals: Array.isArray(parsed.goals) ? parsed.goals : [],
        logs: parsed.logs || {}, notes: parsed.notes || {},
        streakHeat: { ...def.streakHeat, ...(parsed.streakHeat || {}) },
        generalGoal: { ...def.generalGoal, ...(parsed.generalGoal || {}) },
        widgets: cleanWidgets.length ? cleanWidgets : defaultWidgets(),
        reminders: parsed.reminders || def.reminders
      };
    } catch { return createCleanState(); }
  }

  function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  function loadTimer() { try { const r = localStorage.getItem(ACTIVE_TIMER_KEY); return r ? JSON.parse(r) : null; } catch { return null; } }
  function saveTimer(t) { activeTimer = t; if (t) localStorage.setItem(ACTIVE_TIMER_KEY, JSON.stringify(t)); else localStorage.removeItem(ACTIVE_TIMER_KEY); }

  function isScheduledOn(goal, dateKey) {
    const dow = parseDateKey(dateKey).getDay();
    return Array.isArray(goal.schedule) ? goal.schedule.includes(dow) : true;
  }

  function getLogValue(dateKey, goalId) { return Number((state.logs[dateKey] && state.logs[dateKey][goalId]) || 0); }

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

  function getDaySummary(dateKey, goalFilter = 'all') {
    let goals;
    if (Array.isArray(goalFilter)) goals = state.goals.filter((g) => goalFilter.includes(g.id) && isScheduledOn(g, dateKey));
    else if (goalFilter === 'all') goals = state.goals.filter((g) => isScheduledOn(g, dateKey));
    else goals = state.goals.filter((g) => g.id === goalFilter);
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

  // Compounding Streak Heat Engine (Days 1 -> 2-3 -> 4-6 -> 7-13 -> 14+ get greener/richer!)
  function computeStreakHeatSeries(cfg, dates) {
    const scope = cfg.scope || 'manual';
    const filter = (scope === 'selected' && Array.isArray(cfg.goalIds) && cfg.goalIds.length) ? cfg.goalIds : 'all';
    const isHit = (dk) => {
      if (scope === 'manual') return !!(cfg.manualLogs && cfg.manualLogs[dk]);
      const s = getDaySummary(dk, filter);
      return s.total > 0 && s.done === s.total && s.ratio >= 0.99;
    };
    const isPartial = (dk) => {
      if (scope === 'manual') return false;
      const s = getDaySummary(dk, filter);
      return s.total > 0 && s.ratio > 0 && !(s.done === s.total && s.ratio >= 0.99);
    };

    let run = 0;
    for (let pre = 30; pre >= 1; pre--) {
      if (isHit(shiftDateKey(dates[0], -pre))) run++;
      else run = 0;
    }

    let maxStreak = run;
    const series = dates.map((dk) => {
      if (isHit(dk)) {
        run++;
        if (run > maxStreak) maxStreak = run;
        let tier = 1;
        if (run >= 14) tier = 5;
        else if (run >= 7) tier = 4;
        else if (run >= 4) tier = 3;
        else if (run >= 2) tier = 2;
        return { dk, status: 'hit', streak: run, tier };
      }
      run = 0;
      if (isPartial(dk)) return { dk, status: 'partial', streak: 0, tier: 0 };
      return { dk, status: 'empty', streak: 0, tier: 0 };
    });

    let currentStreak = series[series.length - 1].streak;
    if (currentStreak === 0 && series.length >= 2) currentStreak = series[series.length - 2].streak;
    return { series, currentStreak, maxStreak };
  }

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
    setTimeout(() => { el.classList.add('hidden'); el.classList.remove('is-closing'); }, 170);
  }

  let confirmCallback = null;
  function openConfirmModal(title, message, onConfirm) {
    document.getElementById('confirm-modal-title').textContent = title;
    document.getElementById('confirm-modal-msg').textContent = message;
    confirmCallback = onConfirm;
    openModal('modal-confirm');
  }

  let valueCallback = null;
  function openValueModal(title, unit, currentVal, onSave) {
    document.getElementById('val-modal-title').textContent = title;
    document.getElementById('val-modal-unit').textContent = unit;
    const inp = document.getElementById('val-modal-input');
    inp.value = currentVal;
    valueCallback = onSave;
    openModal('modal-value');
    setTimeout(() => inp.focus(), 100);
  }

  function showToast(msg) {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => { el.classList.add('is-closing'); setTimeout(() => el.remove(), 170); }, 1800);
  }

  function renderCustomSelect(containerId, options, selectedVal, onChange) {
    const wrap = document.getElementById(containerId);
    if (!wrap) return;
    const cur = options.find((o) => o.value === selectedVal) || options[0];
    wrap.innerHTML = `
      <button type="button" class="c-select-btn" aria-expanded="false">
        <span>${escapeHtml(cur ? cur.label : '')}</span>
        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
      </button>
      <div class="c-select-menu hidden">
        ${options.map((o) => `<button type="button" class="c-select-opt ${o.value === selectedVal ? 'active' : ''}" data-cval="${escapeHtml(o.value)}">${escapeHtml(o.label)}</button>`).join('')}
      </div>
    `;
    const btn = wrap.querySelector('.c-select-btn'), menu = wrap.querySelector('.c-select-menu');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = !menu.classList.contains('hidden');
      document.querySelectorAll('.c-select-menu').forEach((m) => m.classList.add('hidden'));
      menu.classList.toggle('hidden', open);
      btn.setAttribute('aria-expanded', String(!open));
    });
    menu.addEventListener('click', (e) => {
      const opt = e.target.closest('[data-cval]');
      if (!opt) return;
      menu.classList.add('hidden');
      onChange(opt.dataset.cval);
    });
  }

  const liquidScroll = (() => {
    const rail = document.getElementById('scroll-rail'), dotsWrap = document.getElementById('scroll-dots'), thumb = document.getElementById('scroll-thumb');
    const DOT_COUNT = 28;
    let dots = [], rafPending = false;
    for (let i = 0; i < DOT_COUNT; i++) { const d = document.createElement('span'); d.className = 'rail-dot'; dotsWrap.appendChild(d); dots.push(d); }

    function update() {
      rafPending = false;
      const railH = rail.clientHeight; if (railH <= 0) return;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const pad = 5, thumbH = 28, travel = Math.max(1, railH - pad * 2 - thumbH);
      const progress = maxScroll > 4 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      rail.style.opacity = maxScroll > 10 ? '1' : '0.35';
      const thumbTop = pad + progress * travel, thumbCenter = thumbTop + thumbH / 2;
      thumb.style.transform = `translateY(${thumbTop - pad}px)`;

      const dotsH = railH - 12, radius = 40;
      for (let i = 0; i < DOT_COUNT; i++) {
        const dotY = 6 + (i / (DOT_COUNT - 1)) * dotsH, dist = Math.abs(dotY - thumbCenter);
        if (dist < radius) {
          const factor = Math.pow(1 - dist / radius, 2);
          dots[i].style.transform = `translateX(${-factor * 2.5}px) scale(${1 + factor * 1.35})`;
          dots[i].style.opacity = String(0.35 + factor * 0.65);
          dots[i].style.background = factor > 0.35 ? 'var(--text)' : 'var(--text-muted)';
        } else {
          dots[i].style.transform = 'translateX(0) scale(1)'; dots[i].style.opacity = '0.35'; dots[i].style.background = 'var(--text-muted)';
        }
      }
    }

    function schedule() { if (!rafPending) { rafPending = true; requestAnimationFrame(update); } }
    let scrubbing = false;
    function scrubToClientY(clientY) {
      const rect = rail.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientY - rect.top - 12) / Math.max(1, rect.height - 24)));
      window.scrollTo({ top: ratio * Math.max(0, document.documentElement.scrollHeight - window.innerHeight), behavior: 'auto' });
    }
    rail.addEventListener('pointerdown', (e) => { e.preventDefault(); scrubbing = true; rail.setPointerCapture(e.pointerId); scrubToClientY(e.clientY); });
    rail.addEventListener('pointermove', (e) => { if (scrubbing) scrubToClientY(e.clientY); });
    rail.addEventListener('pointerup', () => { scrubbing = false; });
    rail.addEventListener('pointercancel', () => { scrubbing = false; });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return { refresh: schedule };
  })();

  function updateNavIndicators() {
    const sideNav = document.getElementById('side-nav'), sidePill = document.getElementById('side-nav-pill');
    const activeSide = sideNav && sideNav.querySelector('.nav-btn.active');
    if (sidePill && activeSide) sidePill.style.transform = `translateY(${activeSide.offsetTop}px)`;
    const bottomNav = document.getElementById('bottom-nav'), dockPill = document.getElementById('dock-nav-pill');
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
    saveState(); bgEngine.refreshColors();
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
    saveState(); bgEngine.setMode(b.id);
  }

  const bgEngine = (() => {
    const canvas = document.getElementById('bg-canvas'), ctx = canvas.getContext('2d');
    let mode = state.bgPreset || 'grid', w = 0, h = 0, raf = null, t = 0, textHex = '#FAFAFA', accentHex = '#E11D48', points = [];
    function readCssColor(v, fb) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim() || fb; }
    function hexToRgb(hex) {
      const c = hex.replace('#', '');
      if (c.length === 3) return [parseInt(c[0]+c[0],16), parseInt(c[1]+c[1],16), parseInt(c[2]+c[2],16)];
      if (c.length === 6) return [parseInt(c.slice(0,2),16), parseInt(c.slice(2,4),16), parseInt(c.slice(4,6),16)];
      return [250, 250, 250];
    }
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initPoints();
    }
    function initPoints() {
      points = [];
      const count = mode === 'mesh' ? 24 : mode === 'grain' ? 40 : 0;
      for (let i = 0; i < count; i++) points.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.14, vy: (Math.random() - 0.5) * 0.14, r: 0.8 + Math.random() * 1.1, a: 0.04 + Math.random() * 0.08 });
    }
    function refreshColors() { textHex = readCssColor('--text', '#FAFAFA'); accentHex = readCssColor('--accent', '#E11D48'); }
    function setMode(m) {
      mode = m; initPoints();
      if (mode === 'none') { ctx.clearRect(0, 0, w, h); if (raf) { cancelAnimationFrame(raf); raf = null; } }
      else if (!raf) loop();
    }
    function loop() {
      t += 0.005; ctx.clearRect(0, 0, w, h);
      const [tr, tg, tb] = hexToRgb(textHex), [ar, ag, ab] = hexToRgb(accentHex);
      if (mode === 'grid') {
        ctx.fillStyle = `rgba(${tr},${tg},${tb},0.06)`;
        const step = 28, ox = (t * 8) % step;
        for (let x = ox; x < w; x += step) for (let y = 14; y < h; y += step) ctx.fillRect(x, y, 1.2, 1.2);
      } else if (mode === 'vignette') {
        const cx = w * 0.5 + Math.sin(t) * (w * 0.15), cy = h * 0.25 + Math.cos(t * 0.8) * (h * 0.1);
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.55);
        g.addColorStop(0, `rgba(${ar},${ag},${ab},0.06)`); g.addColorStop(1, `rgba(${ar},${ag},${ab},0)`);
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      } else if (mode === 'mesh') {
        for (let i = 0; i < points.length; i++) {
          const p = points[i]; p.x += p.vx; p.y += p.vy;
          if (p.x < 0) p.x = w; if (p.x > w) p.x = 0; if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
          for (let j = i + 1; j < points.length; j++) {
            const q = points[j], dist = Math.hypot(p.x - q.x, p.y - q.y);
            if (dist < 150) { ctx.strokeStyle = `rgba(${tr},${tg},${tb},${(1 - dist / 150) * 0.055})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
          }
        }
      } else if (mode === 'contour') {
        ctx.lineWidth = 1;
        for (let line = 0; line < 5; line++) {
          ctx.strokeStyle = `rgba(${tr},${tg},${tb},0.045)`; ctx.beginPath();
          const baseY = h * (0.25 + line * 0.13);
          for (let x = 0; x <= w; x += 28) { const y = baseY + Math.sin(x * 0.0035 + t + line * 0.6) * 20; if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
          ctx.stroke();
        }
      } else if (mode === 'grain') {
        for (const p of points) { p.y -= 0.12; if (p.y < 0) p.y = h; ctx.fillStyle = `rgba(${tr},${tg},${tb},${p.a})`; ctx.fillRect(p.x, p.y, p.r, p.r); }
      }
      if (mode !== 'none') raf = requestAnimationFrame(loop);
    }
    window.addEventListener('resize', () => { resize(); updateNavIndicators(); });
    resize(); refreshColors(); if (mode !== 'none') loop();
    return { refreshColors, setMode };
  })();

  function setEditMode(enabled) {
    editMode = enabled;
    document.body.classList.toggle('edit-mode', editMode);
    document.getElementById('edit-mode-bar').classList.toggle('hidden', !editMode);
    if (editMode && navigator.vibrate) try { navigator.vibrate(12); } catch {}
    liquidScroll.refresh();
  }

  function switchView(viewId) {
    if (editMode && viewId !== 'today') setEditMode(false);
    currentView = viewId;
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${viewId}`));
    document.querySelectorAll('.nav-btn[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === viewId));
    requestAnimationFrame(updateNavIndicators);
    mountCurrentView(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => liquidScroll.refresh(), 100);
  }

  function mountCurrentView(animateEntrance = false) {
    if (currentView === 'today') renderDashboardWidgets(animateEntrance);
    if (currentView === 'dots') renderDotsView();
    if (currentView === 'review') renderReviewView();
    if (currentView === 'settings') renderSettingsView();
    liquidScroll.refresh();
  }

  function syncDashboardInPlace() {
    const today = toDateKey(), s = getDaySummary(today), pct = s.total ? Math.round(s.ratio * 100) : 0;
    const bestStreak = state.goals.reduce((m, g) => Math.max(m, calcStreak(g)), 0);
    let wSum = 0, wDays = 0;
    for (let i = 0; i < 7; i++) { const ds = getDaySummary(shiftDateKey(today, -i)); if (ds.total) { wSum += ds.ratio; wDays++; } }
    const wPct = wDays ? Math.round((wSum / wDays) * 100) : 0;

    document.querySelectorAll('[data-kpi="today-pct"]').forEach((el) => el.textContent = `${pct}%`);
    document.querySelectorAll('[data-kpi="streak"]').forEach((el) => el.textContent = `${bestStreak}d`);
    document.querySelectorAll('[data-kpi="week-pct"]').forEach((el) => el.textContent = `${wPct}%`);
    document.querySelectorAll('[data-kpi="goals-cnt"]').forEach((el) => el.textContent = state.goals.length);

    document.querySelectorAll('[data-ring-widget]').forEach((wrap) => {
      const r = 46, circ = 2 * Math.PI * r;
      const fg = wrap.querySelector('.ring-fg'); if (fg) fg.style.strokeDashoffset = circ * (1 - pct / 100);
      const pctEl = wrap.querySelector('.ring-pct'); if (pctEl) pctEl.textContent = `${pct}%`;
      const doneEl = wrap.querySelector('[data-ring-done]'); if (doneEl) doneEl.textContent = `${s.done} / ${s.total}`;
      const remEl = wrap.querySelector('[data-ring-rem]'); if (remEl) remEl.textContent = Math.max(0, s.total - s.done);
    });

    document.querySelectorAll('.widget-slot').forEach((slot) => {
      const w = state.widgets.find((x) => x.id === slot.dataset.widgetId);
      if (!w) return;
      if (w.type === 'momentum_graph') slot.querySelector('.widget-body-mount').innerHTML = renderSvgMomentumChart(Number((w.config && w.config.days) || 14), (w.config && w.config.style) || 'area', false);
      else if (w.type === 'category_bars') slot.querySelector('.widget-body-mount').innerHTML = renderCategoryBarsHtml(Number((w.config && w.config.days) || 14));
      else if (w.type === 'general_dot_goal') slot.querySelector('.widget-body-mount').innerHTML = renderGeneralGoalInner(w);
      else if (w.type === 'streak_matrix') slot.querySelector('.widget-body-mount').innerHTML = renderStreakHeatInner(w);
      else if (w.type === 'streaks_widget') slot.querySelector('.widget-body-mount').innerHTML = renderStreaksWidgetHtml();
      else if (w.type === 'monthly_rhythm') slot.querySelector('.widget-body-mount').innerHTML = renderMiniRhythmHtml(Number((w.config && w.config.days) || 14));
    });
  }

  function syncGoalCardInPlace(goalId) {
    const today = toDateKey(), g = state.goals.find((x) => x.id === goalId);
    if (!g) return;
    const prog = getGoalProgress(g, today), sched = isScheduledOn(g, today), pct = Math.round(prog.ratio * 100);
    let subText = g.category;
    if (!sched) subText += ' • Rest';
    if (g.type === 'counter' || g.type === 'timer') subText = `${Math.round(prog.val * 10) / 10} / ${prog.target} ${g.unit}`;
    else if (g.type === 'rating' && prog.val > 0) subText = `${prog.val} / 5`;

    document.querySelectorAll(`.goal-card[data-goal-id="${goalId}"]`).forEach((card) => {
      card.classList.toggle('done', prog.done);
      const subEl = card.querySelector('.goal-sub'); if (subEl) subEl.textContent = subText;
      const fillEl = card.querySelector('.progress-fill'); if (fillEl) fillEl.style.width = `${pct}%`;

      if (g.type === 'check') { const btn = card.querySelector('.check-btn'); if (btn) btn.classList.toggle('checked', prog.done); }
      else if (g.type === 'counter') { const valEl = card.querySelector('.step-val'); if (valEl) valEl.textContent = prog.val; }
      else if (g.type === 'rating') card.querySelectorAll('.rate-dot').forEach((d) => d.classList.toggle('active', Number(d.dataset.val) === prog.val));
      else if (g.type === 'timer') {
        const tBtn = card.querySelector('.timer-btn');
        if (tBtn) {
          const isRun = activeTimer && activeTimer.goalId === g.id && activeTimer.dateKey === today;
          tBtn.classList.toggle('running', isRun);
          tBtn.textContent = `${isRun ? 'Pause ' : 'Start '}${isRun ? formatLiveTime(prog.val) : `${Math.round(prog.val)}m`}`;
        }
      }
    });
  }

  function renderDashboardWidgets(animateEntrance = false) {
    const grid = document.getElementById('widgets-grid'), empty = document.getElementById('widgets-empty');
    if (!state.widgets.length) { grid.innerHTML = ''; empty.classList.remove('hidden'); return; }
    empty.classList.add('hidden');

    grid.innerHTML = state.widgets.map((w, idx) => {
      const spanClass = w.span === 6 ? 'span-6' : w.span === 4 ? 'span-4' : '';
      let bodyHtml = '';
      try { bodyHtml = renderWidgetBody(w, animateEntrance); } catch { bodyHtml = ''; }
      return `
        <div class="widget-slot ${spanClass}" data-widget-id="${w.id}">
          <button class="widget-minus-btn" data-quick-remove="${w.id}" aria-label="Remove ${escapeHtml(w.title)}">&minus;</button>
          <div class="widget-card ${animateEntrance ? 'anim-enter' : ''}" style="--stagger:${idx}">
            <div class="card-head">
              <h3>${escapeHtml(w.title)}</h3>
              <button class="widget-edit-pill" data-gear-widget="${w.id}">Configure</button>
            </div>
            <div class="widget-body-mount">${bodyHtml}</div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderWidgetBody(w, animateEntrance = false) {
    const today = toDateKey();
    if (w.type === 'kpi_strip') {
      const s = getDaySummary(today), pct = s.total ? Math.round(s.ratio * 100) : 0;
      const bestStreak = state.goals.reduce((m, g) => Math.max(m, calcStreak(g)), 0);
      let wSum = 0, wDays = 0;
      for (let i = 0; i < 7; i++) { const ds = getDaySummary(shiftDateKey(today, -i)); if (ds.total) { wSum += ds.ratio; wDays++; } }
      const wPct = wDays ? Math.round((wSum / wDays) * 100) : 0;
      return `<div class="kpi-grid">
        <div class="kpi-tile"><div class="kpi-label">Today</div><div class="kpi-val" data-kpi="today-pct">${pct}%</div></div>
        <div class="kpi-tile"><div class="kpi-label">Streak</div><div class="kpi-val" data-kpi="streak">${bestStreak}d</div></div>
        <div class="kpi-tile"><div class="kpi-label">7-Day</div><div class="kpi-val" data-kpi="week-pct">${wPct}%</div></div>
        <div class="kpi-tile"><div class="kpi-label">Tracked</div><div class="kpi-val" data-kpi="goals-cnt">${state.goals.length}</div></div>
      </div>`;
    }

    if (w.type === 'focus_ring') {
      const s = getDaySummary(today), pct = s.total ? Math.round(s.ratio * 100) : 0;
      const r = 46, circ = 2 * Math.PI * r, offset = circ * (1 - pct / 100);
      return `<div class="ring-widget-body" data-ring-widget="1">
        <div class="ring-svg-wrap">
          <svg viewBox="0 0 108 108"><circle class="ring-bg" cx="54" cy="54" r="${r}" /><circle class="ring-fg" cx="54" cy="54" r="${r}" stroke-dasharray="${circ}" stroke-dashoffset="${offset}" /></svg>
          <div class="ring-center"><span class="ring-pct">${pct}%</span></div>
        </div>
        <div class="ring-stats">
          <div class="ring-stat-row"><span>Completed</span><strong data-ring-done>${s.done} / ${s.total}</strong></div>
          <div class="ring-stat-row"><span>Remaining</span><strong data-ring-rem>${Math.max(0, s.total - s.done)}</strong></div>
        </div>
      </div>`;
    }

    if (w.type === 'streak_matrix') return renderStreakHeatInner(w);
    if (w.type === 'streaks_widget') return renderStreaksWidgetHtml();
    if (w.type === 'momentum_graph') return renderSvgMomentumChart(Number((w.config && w.config.days) || 14), (w.config && w.config.style) || 'area', animateEntrance);

    if (w.type === 'daily_log') {
      const cfg = w.config || {}, cat = cfg.category || 'All';
      const cats = ['All', ...new Set(state.goals.map((g) => g.category))];
      let visible = state.goals.filter((g) => cat === 'All' || g.category === cat);
      if (cfg.hideCompleted) visible = visible.filter((g) => !getGoalProgress(g, today).done);

      const pills = state.goals.length > 1 ? `<div class="filter-pills">${cats.map((c) => `<button class="pill-filter ${c === cat ? 'active' : ''}" data-widget-cat="${w.id}" data-cat="${c}">${c}</button>`).join('')}</div>` : '';
      if (!state.goals.length) {
        return `<div class="empty-state">
          <button class="btn btn-primary" data-open-goal="1">New Goal</button>
          <div class="quick-starters">
            <button class="pill-filter" data-starter="deepwork">Deep Work</button>
            <button class="pill-filter" data-starter="water">Hydration</button>
            <button class="pill-filter" data-starter="read">Reading</button>
          </div>
        </div>`;
      }
      if (!visible.length) return `${pills}<div class="empty-state"><p class="muted-sm">All complete</p></div>`;
      return `${pills}<div class="goal-list">${visible.map((g) => renderGoalCardHtml(g, today)).join('')}</div>`;
    }

    if (w.type === 'general_dot_goal') return renderGeneralGoalInner(w);
    if (w.type === 'category_bars') return renderCategoryBarsHtml(Number((w.config && w.config.days) || 14));
    if (w.type === 'monthly_rhythm') return renderMiniRhythmHtml(Number((w.config && w.config.days) || 14));
    if (w.type === 'daily_note') return `<textarea class="widget-note-input" rows="3" placeholder="Notes...">${escapeHtml(state.notes[today] || '')}</textarea>`;
    return '';
  }

  // Render Streak Heat Consistency Matrix (Greener / More Colorful as Streak Grows!)
  function renderStreakHeatInner(widget = null) {
    const cfg = widget ? (widget.config || {}) : state.streakHeat;
    const targetId = widget ? widget.id : 'streak_main';
    const span = Math.min(365, Math.max(7, Number(cfg.days) || 60));
    const ramp = cfg.ramp || 'emerald';
    const today = toDateKey(), dates = [];
    for (let i = span - 1; i >= 0; i--) dates.push(shiftDateKey(today, -i));

    const { series, currentStreak, maxStreak } = computeStreakHeatSeries(cfg, dates);
    const heatCls = `heat-${ramp}`;
    const todayEntry = series[series.length - 1];
    const todayChecked = todayEntry && todayEntry.status === 'hit';

    const dotsHtml = series.map((pt) => {
      const cls = pt.status === 'hit' ? `${heatCls} tier-${pt.tier}` : pt.status === 'partial' ? 'lvl-partial' : '';
      return `<button class="gg-dot ${cls} ${pt.dk === today ? 'today-dot' : ''}"
        style="--gg-color:${cfg.color || '#10B981'}"
        data-sh-dot="${pt.dk}" data-sh-wid="${targetId}"
        title="${pt.dk}${pt.streak ? `: ${pt.streak}d streak` : ''}"></button>`;
    }).join('');

    const checkBtn = (cfg.scope || 'manual') === 'manual'
      ? `<button class="btn btn-sm ${todayChecked ? 'btn-primary' : 'btn-secondary'}" data-sh-check-today="${targetId}">${todayChecked ? 'Checked ✓' : 'Check Today'}</button>`
      : '';

    const legend = `<div class="legend-row">
      <span class="muted-xs">1d</span>
      ${[1, 2, 3, 4, 5].map((t) => `<span class="gg-dot static-dot ${heatCls} tier-${t}" style="--gg-color:${cfg.color || '#10B981'}"></span>`).join('')}
      <span class="muted-xs">14d+</span>
    </div>`;

    const head = widget
      ? `<div class="general-goal-head">
          <div class="gg-stats-row" style="margin-bottom:0">
            <span class="gg-stat-pill">${currentStreak}d active</span>
            <span class="gg-stat-pill">${maxStreak}d best</span>
          </div>
          <div class="btn-row">${checkBtn}<button class="btn btn-secondary btn-sm" data-open-sh-settings="${targetId}">Config</button></div>
        </div>`
      : `<div class="general-goal-head">
          <input class="gg-inline-input" type="text" value="${escapeHtml(cfg.title || 'Streak Consistency')}" data-sh-title="streak_main" aria-label="Title" />
          <div class="btn-row">${checkBtn}<button class="btn btn-secondary btn-sm" data-open-sh-settings="streak_main">Config</button></div>
        </div>
        <div class="gg-stats-row">
          <span class="gg-stat-pill">${currentStreak}d active</span>
          <span class="gg-stat-pill">${maxStreak}d best</span>
        </div>`;

    return `${head}<div class="gg-dots-grid">${dotsHtml}</div>${legend}`;
  }

  function renderStreaksWidgetHtml() {
    if (!state.goals.length) return '<p class="muted-sm">No goals.</p>';
    return `<div class="streaks-list">${state.goals.map((g) => `<div class="streak-row"><span>${escapeHtml(g.title)}</span><span class="status-pill">${calcStreak(g)}d</span></div>`).join('')}</div>`;
  }

  function renderMiniRhythmHtml(span = 14) {
    if (!state.goals.length) return '<p class="muted-sm">No goals.</p>';
    const today = toDateKey(), dks = [];
    for (let i = span - 1; i >= 0; i--) dks.push(shiftDateKey(today, -i));
    return `<div class="mini-matrix">${state.goals.map((g) => {
      const dots = dks.map((dk) => {
        const p = getGoalProgress(g, dk);
        return `<span class="mini-dot ${p.done ? 'done' : p.ratio > 0 ? 'partial' : ''}" style="--dot-color:${g.color}"></span>`;
      }).join('');
      return `<div class="mini-row"><span class="mini-name">${escapeHtml(g.title)}</span><div class="mini-dots">${dots}</div></div>`;
    }).join('')}</div>`;
  }

  function renderGoalCardHtml(g, dateKey) {
    const sched = isScheduledOn(g, dateKey), prog = getGoalProgress(g, dateKey);
    const iconSvg = ICONS[g.icon] || ICONS.target, pct = Math.round(prog.ratio * 100);
    let subText = g.category;
    if (!sched) subText += ' • Rest';
    if (g.type === 'counter' || g.type === 'timer') subText = `${Math.round(prog.val * 10) / 10} / ${prog.target} ${g.unit}`;
    else if (g.type === 'rating' && prog.val > 0) subText = `${prog.val} / 5`;

    let ctrl = '';
    if (g.type === 'check') {
      ctrl = `<button class="check-btn ${prog.done ? 'checked' : ''}" data-act="toggle" data-id="${g.id}" aria-label="Toggle ${escapeHtml(g.title)}">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg>
      </button>`;
    } else if (g.type === 'counter') {
      ctrl = `<div class="stepper"><button class="stepper-btn" data-act="dec" data-id="${g.id}" aria-label="Decrease">&minus;</button><span class="step-val" data-act="prompt-val" data-id="${g.id}">${prog.val}</span><button class="stepper-btn" data-act="inc" data-id="${g.id}" aria-label="Increase">+</button></div>`;
    } else if (g.type === 'rating') {
      ctrl = `<div class="rating-group">${[1, 2, 3, 4, 5].map((n) => `<button class="rate-dot ${prog.val === n ? 'active' : ''}" data-act="rate" data-val="${n}" data-id="${g.id}">${n}</button>`).join('')}</div>`;
    } else if (g.type === 'timer') {
      const isRun = activeTimer && activeTimer.goalId === g.id && activeTimer.dateKey === dateKey;
      const minsDisp = isRun ? formatLiveTime(prog.val) : `${Math.round(prog.val)}m`;
      ctrl = `<div class="timer-wrap"><button class="timer-btn ${isRun ? 'running' : ''}" data-act="timer" data-id="${g.id}">${isRun ? 'Pause ' : 'Start '}${minsDisp}</button><button class="timer-plus-btn" data-act="inc" data-id="${g.id}">+${g.step}m</button></div>`;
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
          <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><circle cx="12" cy="6" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="18" r="1.4"/></svg>
        </button>
      </div>
    </div>`;
  }

  function formatLiveTime(mins) {
    const s = Math.max(0, Math.floor(mins * 60));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  function getDotTrackerConfig(widget) { return widget ? (widget.config || {}) : state.generalGoal; }

  function getDotStateForDay(cfg, dateKey) {
    const scope = cfg.scope || 'all';
    if (scope === 'manual') return (cfg.manualLogs && cfg.manualLogs[dateKey]) ? 'full' : 'empty';
    const filter = (scope === 'selected' && Array.isArray(cfg.goalIds) && cfg.goalIds.length) ? cfg.goalIds : 'all';
    const s = getDaySummary(dateKey, filter);
    if (s.total === 0 || s.ratio <= 0) return 'empty';
    if (s.done === s.total && s.ratio >= 0.99) return 'full';
    return 'partial';
  }

  function renderGeneralGoalInner(widget = null) {
    const cfg = getDotTrackerConfig(widget), widgetId = widget ? widget.id : 'main';
    const span = Math.min(365, Math.max(7, Number(cfg.days) || 60)), today = toDateKey(), dates = [];
    for (let i = span - 1; i >= 0; i--) dates.push(shiftDateKey(today, -i));

    let fullCount = 0, streak = 0, counting = true;
    for (let i = dates.length - 1; i >= 0; i--) {
      const st = getDotStateForDay(cfg, dates[i]);
      if (st === 'full') { fullCount++; if (counting) streak++; }
      else if (dates[i] !== today) counting = false;
    }
    const rate = Math.round((fullCount / span) * 100);

    const dotsHtml = dates.map((dk) => {
      const st = getDotStateForDay(cfg, dk);
      const lvlCls = st === 'full' ? 'lvl-full' : st === 'partial' ? 'lvl-partial' : '';
      return `<button class="gg-dot ${lvlCls} ${dk === today ? 'today-dot' : ''}" style="--gg-color:${cfg.color || 'var(--accent)'}" data-gg-dot="${dk}" data-gg-wid="${widgetId}" aria-label="${dk}"></button>`;
    }).join('');

    const todayBtn = cfg.scope === 'manual'
      ? `<button class="btn btn-sm ${getDotStateForDay(cfg, today) === 'full' ? 'btn-primary' : 'btn-secondary'}" data-gg-log-today="${widgetId}">${getDotStateForDay(cfg, today) === 'full' ? 'Logged' : 'Log Today'}</button>`
      : '';

    const headBlock = widget
      ? `<div class="general-goal-head">
          <div class="gg-stats-row" style="margin-bottom:0"><span class="gg-stat-pill">${fullCount}/${span} (${rate}%)</span><span class="gg-stat-pill">${streak}d</span></div>
          <div class="btn-row">${todayBtn}<button class="btn btn-secondary btn-sm" data-open-gg-settings="${widgetId}">Config</button></div>
        </div>`
      : `<div class="general-goal-head">
          <input class="gg-inline-input" type="text" value="${escapeHtml(cfg.title || 'Consistency')}" data-gg-title="main" aria-label="Title" />
          <div class="btn-row">${todayBtn}<button class="btn btn-secondary btn-sm" data-open-gg-settings="main">Config</button></div>
        </div>
        <div class="gg-stats-row"><span class="gg-stat-pill">${fullCount}/${span} (${rate}%)</span><span class="gg-stat-pill">${streak}d</span></div>`;

    return `${headBlock}<div class="gg-dots-grid">${dotsHtml}</div>`;
  }

  function renderSvgMomentumChart(days = 14, style = 'area', animate = false) {
    const today = toDateKey(), pts = [];
    for (let i = days - 1; i >= 0; i--) { const dk = shiftDateKey(today, -i), s = getDaySummary(dk); pts.push({ dk, pct: s.total ? Math.round(s.ratio * 100) : 0 }); }
    const w = 520, h = 155, padL = 28, padR = 12, padT = 12, padB = 22, innerW = w - padL - padR, innerH = h - padT - padB;
    const stepX = pts.length > 1 ? innerW / (pts.length - 1) : innerW;
    const coords = pts.map((p, i) => ({ x: padL + i * stepX, y: padT + innerH - (p.pct / 100) * innerH, ...p }));

    if (style === 'bar') {
      const barW = Math.max(5, Math.min(18, innerW / pts.length - 4));
      return `<div class="svg-chart-wrap"><svg class="momentum-svg" viewBox="0 0 ${w} ${h}">
        ${[0, 50, 100].map((v) => { const yy = padT + innerH - (v / 100) * innerH; return `<line class="chart-grid-line" x1="${padL}" y1="${yy}" x2="${w - padR}" y2="${yy}"/><text class="chart-axis-txt" x="2" y="${yy + 3}">${v}%</text>`; }).join('')}
        ${coords.map((c) => { const bh = Math.max(3, (c.pct / 100) * innerH); return `<rect x="${c.x - barW / 2}" y="${padT + innerH - bh}" width="${barW}" height="${bh}" rx="3" fill="var(--accent)" opacity="0.88"></rect>`; }).join('')}
      </svg></div>`;
    }

    let d = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) { const p0 = coords[i], p1 = coords[i + 1], cx = (p0.x + p1.x) / 2; d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`; }
    const areaD = `${d} L ${coords[coords.length - 1].x} ${padT + innerH} L ${coords[0].x} ${padT + innerH} Z`, gradId = `grad_${Math.random().toString(36).slice(2, 8)}`;

    return `<div class="svg-chart-wrap"><svg class="momentum-svg" viewBox="0 0 ${w} ${h}">
      <defs><linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--accent)" stop-opacity="0.22"/><stop offset="100%" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>
      ${[0, 50, 100].map((v) => { const yy = padT + innerH - (v / 100) * innerH; return `<line class="chart-grid-line" x1="${padL}" y1="${yy}" x2="${w - padR}" y2="${yy}"/><text class="chart-axis-txt" x="2" y="${yy + 3}">${v}%</text>`; }).join('')}
      <path class="${animate ? 'chart-area-path' : ''}" d="${areaD}" fill="url(#${gradId})"/>
      <path class="${animate ? 'chart-line-path' : ''}" d="${d}" fill="none" stroke="var(--accent)" stroke-width="1.8" stroke-linecap="round" style="--dash-len:1400"/>
      ${coords.map((c) => `<circle class="chart-node" cx="${c.x}" cy="${c.y}" r="2.8"></circle>`).join('')}
      <text class="chart-axis-txt" x="${padL}" y="${h - 4}">${pts[0].dk.slice(5)}</text>
      <text class="chart-axis-txt" x="${w - padR - 30}" y="${h - 4}">Today</text>
    </svg></div>`;
  }

  function renderCategoryBarsHtml(days = 14) {
    const cats = [...new Set(state.goals.map((g) => g.category))];
    if (!cats.length) return '<p class="muted-sm">No goals.</p>';
    const today = toDateKey();
    return `<div class="cat-bars-list">${cats.map((cat) => {
      const catGoals = state.goals.filter((g) => g.category === cat);
      let sum = 0, cnt = 0;
      for (let i = 0; i < days; i++) { const dk = shiftDateKey(today, -i); catGoals.forEach((g) => { if (isScheduledOn(g, dk)) { sum += getGoalProgress(g, dk).ratio; cnt++; } }); }
      const pct = cnt ? Math.round((sum / cnt) * 100) : 0;
      return `<div class="cat-bar-item"><div class="cat-bar-meta"><span>${escapeHtml(cat)}</span><span class="muted-xs">${pct}%</span></div><div class="cat-bar-track"><div class="cat-bar-fill" style="width:${pct}%"></div></div></div>`;
    }).join('')}</div>`;
  }

  function renderDotsView() {
    document.getElementById('streak-heat-card').innerHTML = renderStreakHeatInner(null);
    document.getElementById('general-dot-card').innerHTML = renderGeneralGoalInner(null);
    document.getElementById('yearly-months-row').innerHTML = MONTHS_SHORT.map((m) => `<span>${m}</span>`).join('');
    const opts = [{ value: 'all', label: 'All Goals' }, ...state.goals.map((g) => ({ value: g.id, label: g.title }))];
    if (!opts.some((o) => o.value === yearlyFilterGoal)) yearlyFilterGoal = 'all';
    renderCustomSelect('cselect-yearly-goal', opts, yearlyFilterGoal, (val) => { yearlyFilterGoal = val; renderDotsView(); });
    renderYearlyMatrix(yearlyFilterGoal);
    renderMonthlyCards();
  }

  function renderYearlyMatrix(filterGoalId) {
    document.getElementById('yearly-year-label').textContent = yearlyYear;
    const start = new Date(yearlyYear, 0, 1), end = new Date(yearlyYear, 11, 31), padStart = start.getDay(), today = toDateKey(), grid = document.getElementById('yearly-grid');
    let html = '';
    for (let i = 0; i < padStart; i++) html += `<span class="y-dot empty-pad"></span>`;
    const cur = new Date(start);
    while (cur <= end) {
      const dk = toDateKey(cur), s = getDaySummary(dk, filterGoalId);
      let lvl = 'lvl-0';
      if (s.total > 0 && s.ratio > 0) lvl = (s.done === s.total && s.ratio >= 0.99) ? 'lvl-full' : 'lvl-partial';
      html += `<button class="y-dot ${lvl} ${dk === today ? 'is-today' : ''}" data-day="${dk}" aria-label="${dk}"></button>`;
      cur.setDate(cur.getDate() + 1);
    }
    grid.innerHTML = html;
  }

  function renderMonthlyCards() {
    const y = monthlyDate.getFullYear(), m = monthlyDate.getMonth(), daysInMonth = new Date(y, m + 1, 0).getDate(), today = toDateKey();
    document.getElementById('monthly-label').textContent = `${MONTHS_FULL[m]} ${y}`;
    const container = document.getElementById('monthly-cards');
    if (!state.goals.length) { container.innerHTML = '<div class="empty-state"><p class="muted-sm">No goals.</p></div>'; return; }

    container.innerHTML = state.goals.map((g) => {
      let doneCnt = 0, dotsHtml = '';
      for (let d = 1; d <= daysInMonth; d++) {
        const dk = toDateKey(new Date(y, m, d)), sched = isScheduledOn(g, dk), p = getGoalProgress(g, dk);
        if (p.done) doneCnt++;
        const cls = ['m-day-btn', p.done ? 'done' : p.ratio > 0 ? 'partial' : '', sched ? '' : 'unscheduled', dk === today ? 'today-col' : ''].filter(Boolean).join(' ');
        dotsHtml += `<button class="${cls}" style="--dot-color:${g.color}" data-dot-goal="${g.id}" data-dot-day="${dk}">${d}</button>`;
      }
      return `<div class="monthly-habit-card"><div class="monthly-habit-head"><strong>${escapeHtml(g.title)}</strong><span class="status-pill">${doneCnt}/${daysInMonth}</span></div><div class="monthly-dots-wrap">${dotsHtml}</div></div>`;
    }).join('');
  }

  function renderReviewView() {
    document.querySelectorAll('#analytics-range-seg [data-range]').forEach((b) => b.classList.toggle('active', Number(b.dataset.range) === analyticsDays));
    document.getElementById('analytics-area-chart').innerHTML = renderSvgMomentumChart(analyticsDays, 'area', true);
    document.getElementById('analytics-cat-bars').innerHTML = renderCategoryBarsHtml(14);
    document.getElementById('streaks-list').innerHTML = renderStreaksWidgetHtml();

    const today = toDateKey();
    let bars = '';
    for (let i = 6; i >= 0; i--) {
      const dk = shiftDateKey(today, -i), s = getDaySummary(dk), pct = s.total ? Math.round(s.ratio * 100) : 0;
      const dayLbl = parseDateKey(dk).toLocaleDateString(undefined, { weekday: 'short' });
      bars += `<div class="bar-col"><span class="bar-pct">${pct}%</span><div class="bar-track"><div class="bar-fill" style="height:${pct}%"></div></div><span class="bar-lbl">${dayLbl}</span></div>`;
    }
    document.getElementById('weekly-chart').innerHTML = bars;

    const entries = Object.entries(state.notes).filter(([, txt]) => txt && txt.trim()).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 10);
    document.getElementById('notes-history').innerHTML = entries.length
      ? entries.map(([dk, txt]) => `<div class="note-item"><span class="muted-xs">${dk}</span><div>${escapeHtml(txt)}</div></div>`).join('')
      : '<p class="muted-sm">No notes.</p>';
  }

  function renderSettingsView() {
    const todaySum = getDaySummary(toDateKey());
    document.getElementById('eod-badge-pill').textContent = `${Math.max(0, todaySum.total - todaySum.done)} left`;

    document.getElementById('theme-grid').innerHTML = THEMES.map((t) => `
      <button class="theme-card ${state.theme === t.id ? 'active' : ''}" data-theme-pick="${t.id}">
        <div class="theme-swatches"><span class="theme-swatch" style="background:${t.bg}"></span><span class="theme-swatch" style="background:${t.accent}"></span></div>
        <span class="theme-name">${t.name}</span>
      </button>
    `).join('');

    const curBg = BG_PRESETS.find((b) => b.id === state.bgPreset) || BG_PRESETS[0];
    document.getElementById('bg-active-pill').textContent = curBg.name.replace(/^\d+\.\s*/, '').split(' ')[0];
    document.getElementById('bg-preset-list').innerHTML = BG_PRESETS.map((b) => `
      <button class="preset-card ${state.bgPreset === b.id ? 'active' : ''}" data-bg-pick="${b.id}"><strong>${b.name}</strong><span>${b.desc}</span></button>
    `).join('');

    const curAnim = ANIM_PRESETS.find((p) => p.id === state.animPreset) || ANIM_PRESETS[1];
    document.getElementById('anim-active-pill').textContent = curAnim.name;
    document.getElementById('anim-preset-list').innerHTML = ANIM_PRESETS.map((p) => `
      <button class="preset-card ${state.animPreset === p.id ? 'active' : ''}" data-anim-pick="${p.id}"><strong>${p.name}</strong><span>${p.desc}</span></button>
    `).join('');

    const perm = ('Notification' in window) ? Notification.permission : 'unsupported';
    const statusPill = document.getElementById('notif-status-pill');
    if (perm === 'unsupported') statusPill.textContent = 'Unsupported';
    else if (!state.reminders.enabled) statusPill.textContent = 'Off';
    else if (perm === 'granted') statusPill.textContent = 'Active';
    else statusPill.textContent = perm;

    document.getElementById('notif-enabled').setAttribute('aria-checked', String(!!state.reminders.enabled));
    document.getElementById('reminder-slots').innerHTML = (state.reminders.times || []).map((tm, idx) => `
      <div class="slot-row">
        <div class="time-step-wrap"><button type="button" class="time-step-btn" data-tstep="-15" data-slot="${idx}">&minus;</button><span>${tm}</span><button type="button" class="time-step-btn" data-tstep="15" data-slot="${idx}">+</button></div>
        ${state.reminders.times.length > 1 ? `<button class="btn btn-secondary btn-sm" data-del-slot="${idx}">Remove</button>` : ''}
      </div>
    `).join('');
    document.getElementById('btn-add-slot').classList.toggle('hidden', state.reminders.times.length >= 3);
  }

  let modalCategory = 'Focus', modalType = 'check', modalColor = COLORS[0], modalIcon = 'target', modalDays = [0, 1, 2, 3, 4, 5, 6];
  let editWidgetSpan = 12, editWidgetDays = 14, editWidgetStyle = 'area', editWidgetCat = 'All', editWidgetHide = false;
  let ggScope = 'all', ggGoalIds = [], ggDays = 60, ggRamp = 'emerald', ggIsStreakHeat = false, ggModalColor = COLORS[0];

  function openGoalModal(goalId = null) {
    const goal = goalId ? state.goals.find((g) => g.id === goalId) : null;
    document.getElementById('goal-modal-title').textContent = goal ? 'Edit Goal' : 'New Goal';
    document.getElementById('goal-id').value = goal ? goal.id : '';
    document.getElementById('goal-title').value = goal ? goal.title : '';
    modalCategory = goal ? goal.category : 'Focus'; modalType = goal ? goal.type : 'check';
    document.getElementById('goal-target').value = goal ? goal.target : 8;
    document.getElementById('goal-unit').value = goal ? goal.unit : 'mins';
    document.getElementById('goal-step').value = goal ? goal.step : 1;
    modalColor = goal ? goal.color : COLORS[0]; modalIcon = goal ? goal.icon : 'target';
    modalDays = goal && Array.isArray(goal.schedule) ? [...goal.schedule] : [0, 1, 2, 3, 4, 5, 6];
    document.getElementById('btn-delete-goal').classList.toggle('hidden', !goal);
    renderGoalModalControls(); openModal('modal-goal');
  }

  function renderGoalModalControls() {
    document.getElementById('goal-category-seg').innerHTML = CATEGORIES.map((c) => `<button type="button" class="seg-btn ${modalCategory === c ? 'active' : ''}" data-gcat="${c}">${c}</button>`).join('');
    document.getElementById('goal-type-seg').innerHTML = GOAL_TYPES.map((t) => `<button type="button" class="seg-btn ${modalType === t.id ? 'active' : ''}" data-gtype="${t.id}">${t.label}</button>`).join('');
    document.getElementById('goal-counter-fields').classList.toggle('hidden', modalType !== 'counter' && modalType !== 'timer');
    document.getElementById('goal-days-picker').innerHTML = DAYS_SHORT.map((lbl, idx) => `<button type="button" class="day-chip ${modalDays.includes(idx) ? 'active' : ''}" data-day-idx="${idx}">${lbl}</button>`).join('');
    document.getElementById('goal-color-picker').innerHTML = COLORS.map((c) => `<button type="button" class="color-opt ${modalColor === c ? 'active' : ''}" style="background:${c}" data-color-opt="${c}"></button>`).join('');
    document.getElementById('goal-icon-picker').innerHTML = Object.entries(ICONS).map(([key, svg]) => `<button type="button" class="icon-opt ${modalIcon === key ? 'active' : ''}" data-icon-opt="${key}">${svg}</button>`).join('');
  }

  function openAddWidgetModal() {
    document.getElementById('widget-library-list').innerHTML = WIDGET_LIBRARY.map((item) => `
      <div class="widget-lib-item"><div><strong>${item.name}</strong><div class="muted-xs">${item.desc}</div></div><button class="btn btn-primary btn-sm" data-add-widget-type="${item.type}">Add</button></div>
    `).join('');
    openModal('modal-widget-add');
  }

  function openEditWidgetModal(widgetId) {
    const w = state.widgets.find((x) => x.id === widgetId);
    if (!w) return;
    document.getElementById('edit-widget-id').value = w.id;
    document.getElementById('edit-widget-title').value = w.title;
    editWidgetSpan = w.span || 12; editWidgetDays = (w.config && w.config.days) || 14;
    editWidgetStyle = (w.config && w.config.style) || 'area'; editWidgetCat = (w.config && w.config.category) || 'All';
    editWidgetHide = !!(w.config && w.config.hideCompleted);
    renderEditWidgetControls(w); openModal('modal-widget-edit');
  }

  function renderEditWidgetControls(w) {
    document.querySelectorAll('#edit-widget-span-seg [data-span]').forEach((b) => b.classList.toggle('active', Number(b.dataset.span) === editWidgetSpan));
    const extra = document.getElementById('edit-widget-extra');
    if (w.type === 'momentum_graph') {
      extra.innerHTML = `<div class="field"><span>Days</span><div class="seg-group">${[7, 14, 30].map((d) => `<button type="button" class="seg-btn ${editWidgetDays === d ? 'active' : ''}" data-ew-days="${d}">${d}D</button>`).join('')}</div></div>
        <div class="field"><span>Style</span><div class="seg-group">${[{ id: 'area', l: 'Line' }, { id: 'bar', l: 'Bars' }].map((s) => `<button type="button" class="seg-btn ${editWidgetStyle === s.id ? 'active' : ''}" data-ew-style="${s.id}">${s.l}</button>`).join('')}</div></div>`;
    } else if (w.type === 'daily_log') {
      const cats = ['All', ...new Set(state.goals.map((g) => g.category))];
      extra.innerHTML = `<div class="field"><span>Category</span><div class="seg-wrap">${cats.map((c) => `<button type="button" class="seg-btn ${editWidgetCat === c ? 'active' : ''}" data-ew-cat="${c}">${c}</button>`).join('')}</div></div>
        <div class="toggle-row"><span>Hide Completed</span><button type="button" class="ui-switch" id="ew-hide-switch" role="switch" aria-checked="${editWidgetHide}"></button></div>`;
    } else if (w.type === 'general_dot_goal' || w.type === 'streak_matrix') {
      extra.innerHTML = `<button type="button" class="btn btn-secondary" data-open-gg-from-widget="${w.id}">Matrix Settings</button>`;
    } else if (w.type === 'monthly_rhythm' || w.type === 'category_bars') {
      extra.innerHTML = `<div class="field"><span>Days</span><div class="seg-group">${[7, 14, 30].map((d) => `<button type="button" class="seg-btn ${editWidgetDays === d ? 'active' : ''}" data-ew-days="${d}">${d}D</button>`).join('')}</div></div>`;
    } else extra.innerHTML = '';
  }

  function openMatrixSettingsModal(targetId = 'main', isStreakHeat = false) {
    let cfg, title;
    if (targetId === 'main') { cfg = state.generalGoal; title = cfg.title || 'Consistency'; }
    else if (targetId === 'streak_main') { cfg = state.streakHeat; title = cfg.title || 'Streak Consistency'; }
    else {
      const w = state.widgets.find((x) => x.id === targetId);
      cfg = (w && w.config) || {};
      title = (w && w.title) || 'Matrix';
      isStreakHeat = w && w.type === 'streak_matrix';
    }
    ggIsStreakHeat = isStreakHeat;
    document.getElementById('general-goal-modal-title').textContent = isStreakHeat ? 'Streak Heat Settings' : 'Matrix Settings';
    document.getElementById('gg-widget-id').value = targetId;
    document.getElementById('gg-title').value = title;
    ggScope = cfg.scope || (isStreakHeat ? 'manual' : 'all');
    ggGoalIds = Array.isArray(cfg.goalIds) ? [...cfg.goalIds] : [];
    ggDays = Number(cfg.days) || 60;
    ggRamp = cfg.ramp || 'emerald';
    ggModalColor = cfg.color || COLORS[0];
    renderGgModalControls();
    openModal('modal-general-goal');
  }

  function renderGgModalControls() {
    document.querySelectorAll('#gg-scope-seg [data-scope]').forEach((b) => b.classList.toggle('active', b.dataset.scope === ggScope));
    document.querySelectorAll('#gg-days-seg [data-days]').forEach((b) => b.classList.toggle('active', Number(b.dataset.days) === ggDays));
    document.getElementById('gg-ramp-wrap').classList.toggle('hidden', !ggIsStreakHeat);
    document.querySelectorAll('#gg-ramp-seg [data-ramp]').forEach((b) => b.classList.toggle('active', b.dataset.ramp === ggRamp));
    document.getElementById('gg-color-wrap').classList.toggle('hidden', ggIsStreakHeat && ggRamp !== 'accent');

    const pickerWrap = document.getElementById('gg-goals-picker-wrap');
    pickerWrap.classList.toggle('hidden', ggScope !== 'selected');
    if (ggScope === 'selected') {
      document.getElementById('gg-goals-picker').innerHTML = state.goals.length
        ? state.goals.map((g) => `<button type="button" class="seg-btn ${ggGoalIds.includes(g.id) ? 'active' : ''}" data-gg-pick-goal="${g.id}">${escapeHtml(g.title)}</button>`).join('')
        : '<span class="muted-xs">No goals created.</span>';
    }
    document.getElementById('gg-color-picker').innerHTML = COLORS.map((c) => `<button type="button" class="color-opt ${ggModalColor === c ? 'active' : ''}" style="background:${c}" data-gg-color="${c}"></button>`).join('');
  }

  function openEodModal() {
    const today = toDateKey(), scheduled = state.goals.filter((g) => isScheduledOn(g, today));
    document.getElementById('eod-list').innerHTML = scheduled.length ? scheduled.map((g) => renderCompactLogRow(g, today)).join('') : '<p class="muted-sm">No goals scheduled.</p>';
    document.getElementById('eod-note').value = state.notes[today] || '';
    openModal('modal-eod');
  }

  function openDayInspector(dateKey) {
    const s = getDaySummary(dateKey), pct = s.total ? Math.round(s.ratio * 100) : 0;
    document.getElementById('day-modal-title').textContent = `${dateKey} (${formatReadableDate(dateKey)})`;
    document.getElementById('day-modal-score').textContent = `${pct}% • ${s.done}/${s.total}`;
    document.getElementById('day-modal-list').innerHTML = state.goals.length ? state.goals.map((g) => renderCompactLogRow(g, dateKey)).join('') : '<p class="muted-sm">No goals.</p>';
    const noteEl = document.getElementById('day-modal-note');
    noteEl.value = state.notes[dateKey] || ''; noteEl.dataset.dayKey = dateKey;
    openModal('modal-day');
  }

  function renderCompactLogRow(g, dateKey) {
    const p = getGoalProgress(g, dateKey);
    let ctrl = '';
    if (g.type === 'check') {
      ctrl = `<button class="check-btn ${p.done ? 'checked' : ''}" style="--goal-color:${g.color}" data-compact-act="toggle" data-id="${g.id}" data-day="${dateKey}">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg>
      </button>`;
    } else if (g.type === 'rating') {
      ctrl = `<div class="rating-group">${[1, 2, 3, 4, 5].map((n) => `<button class="rate-dot ${p.val === n ? 'active' : ''}" style="--goal-color:${g.color}" data-compact-act="rate" data-val="${n}" data-id="${g.id}" data-day="${dateKey}">${n}</button>`).join('')}</div>`;
    } else {
      ctrl = `<div class="stepper"><button class="stepper-btn" data-compact-act="dec" data-id="${g.id}" data-day="${dateKey}">&minus;</button><span class="step-val">${Math.round(p.val * 10) / 10}/${p.target}</span><button class="stepper-btn" data-compact-act="inc" data-id="${g.id}" data-day="${dateKey}">+</button></div>`;
    }
    return `<div class="eod-item"><div><strong>${escapeHtml(g.title)}</strong><div class="muted-xs">${g.category}</div></div>${ctrl}</div>`;
  }

  function initAppleSamsungWidgets() {
    const grid = document.getElementById('widgets-grid');
    let holdTimer = null, dragSlot = null, activePointerId = null, startX = 0, startY = 0, curX = 0, curY = 0, scrollRaf = null;

    function reorderAtPoint(x, y) {
      if (!dragSlot) return;
      dragSlot.style.visibility = 'hidden';
      const el = document.elementFromPoint(x, y);
      dragSlot.style.visibility = '';
      const overSlot = el && el.closest('.widget-slot');
      if (overSlot && overSlot !== dragSlot && overSlot.parentElement === grid) {
        const all = [...grid.children];
        if (all.indexOf(dragSlot) < all.indexOf(overSlot)) grid.insertBefore(dragSlot, overSlot.nextSibling);
        else grid.insertBefore(dragSlot, overSlot);
      }
    }

    function autoScrollTick() {
      if (!dragSlot) { scrollRaf = null; return; }
      const vh = window.innerHeight, topZone = 95, bottomZone = vh - 140;
      let dy = 0;
      if (curY < topZone) dy = -Math.round(4 + ((topZone - curY) / topZone) * 14);
      else if (curY > bottomZone) dy = Math.round(4 + ((curY - bottomZone) / (vh - bottomZone)) * 14);
      if (dy !== 0) { const prevY = window.scrollY; window.scrollBy(0, dy); if (window.scrollY !== prevY) reorderAtPoint(curX, curY); }
      scrollRaf = requestAnimationFrame(autoScrollTick);
    }

    function beginDrag(slot, pointerId) {
      if (dragSlot) return;
      dragSlot = slot; activePointerId = pointerId; dragSlot.classList.add('is-dragging');
      document.body.classList.add('is-dragging-widget'); document.documentElement.classList.add('is-dragging-widget');
      if (navigator.vibrate) try { navigator.vibrate(12); } catch {}
      try { grid.setPointerCapture(pointerId); } catch {}
      if (!scrollRaf) scrollRaf = requestAnimationFrame(autoScrollTick);
    }

    function finishDrag() {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      if (scrollRaf) { cancelAnimationFrame(scrollRaf); scrollRaf = null; }
      if (!dragSlot) return;
      dragSlot.style.visibility = ''; dragSlot.classList.remove('is-dragging');
      document.body.classList.remove('is-dragging-widget'); document.documentElement.classList.remove('is-dragging-widget');
      if (activePointerId !== null) try { grid.releasePointerCapture(activePointerId); } catch {}
      const newOrderIds = [...grid.children].map((el) => el.dataset.widgetId);
      state.widgets.sort((a, b) => newOrderIds.indexOf(a.id) - newOrderIds.indexOf(b.id));
      saveState(); dragSlot = null; activePointerId = null; liquidScroll.refresh();
    }

    grid.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, input, textarea')) return;
      const slot = e.target.closest('.widget-slot');
      if (!slot) return;
      startX = curX = e.clientX; startY = curY = e.clientY;
      const pid = e.pointerId;
      if (editMode) {
        if (e.pointerType === 'mouse') { e.preventDefault(); beginDrag(slot, pid); }
        else holdTimer = setTimeout(() => { holdTimer = null; beginDrag(slot, pid); }, 160);
      } else {
        holdTimer = setTimeout(() => { holdTimer = null; setEditMode(true); beginDrag(slot, pid); }, 420);
      }
    });

    window.addEventListener('pointermove', (e) => {
      curX = e.clientX; curY = e.clientY;
      if (holdTimer && (Math.abs(curX - startX) > 9 || Math.abs(curY - startY) > 9)) { clearTimeout(holdTimer); holdTimer = null; }
      if (dragSlot) { e.preventDefault(); reorderAtPoint(curX, curY); }
    }, { passive: false });

    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
    window.addEventListener('blur', finishDrag);
  }

  async function requestNotificationPermission() {
    if (!('Notification' in window)) { showToast('Alerts unsupported'); return; }
    const res = await Notification.requestPermission();
    renderSettingsView(); showToast(res === 'granted' ? 'Alerts enabled' : `Permission: ${res}`);
  }

  async function fireAppNotification(title, body) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    try {
      if (swRegistration && swRegistration.showNotification) await swRegistration.showNotification(title, { body, icon: './icons/icon-192.png', tag: 'aetherea-eod', renotify: true });
      else new Notification(title, { body, icon: './icons/icon-192.png' });
    } catch {}
  }

  function checkScheduledReminders() {
    if (!state.reminders.enabled || !('Notification' in window) || Notification.permission !== 'granted') return;
    const today = toDateKey(), s = getDaySummary(today), rem = s.total - s.done;
    if (rem <= 0) return;
    const now = new Date(), curMins = now.getHours() * 60 + now.getMinutes();
    let fired = {}; try { fired = JSON.parse(localStorage.getItem(FIRED_REMINDERS_KEY) || '{}'); } catch {}
    for (const slot of state.reminders.times || []) {
      const [h, m] = slot.split(':').map(Number), slotMins = h * 60 + m, key = `${today}_${slot}`;
      if (!fired[key] && curMins >= slotMins && curMins <= slotMins + 120) {
        fired[key] = true; localStorage.setItem(FIRED_REMINDERS_KEY, JSON.stringify(fired));
        fireAppNotification('Aetherea', `${rem} goal${rem > 1 ? 's' : ''} remaining.`);
      }
    }
  }

  function downloadIcsReminder() {
    const [hh, mm] = ((state.reminders.times && state.reminders.times[0]) || '20:30').split(':');
    const now = new Date(), dt = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}T${hh}${mm}00`;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Aetherea//EN', 'BEGIN:VEVENT', `UID:aetherea-${Date.now()}@aetherea`, `DTSTART:${dt}`, 'DURATION:PT10M', 'RRULE:FREQ=DAILY', 'SUMMARY:Aetherea Check-In', 'DESCRIPTION:Log daily goals.', 'BEGIN:VALARM', 'TRIGGER:-PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Aetherea Check-In', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'aetherea-reminder.ics'; a.click(); URL.revokeObjectURL(a.href);
    showToast('Alarm exported');
  }

  function escapeHtml(str) { return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  function bindEvents() {
    document.querySelectorAll('.nav-btn[data-view]').forEach((btn) => btn.addEventListener('click', () => switchView(btn.dataset.view)));
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.c-select')) document.querySelectorAll('.c-select-menu').forEach((m) => m.classList.add('hidden'));
      const closeBtn = e.target.closest('[data-close-modal]');
      if (closeBtn) closeModal(closeBtn.dataset.closeModal);
    });

    document.getElementById('btn-new-goal-side').addEventListener('click', () => openGoalModal());
    document.getElementById('btn-empty-add-widget').addEventListener('click', openAddWidgetModal);
    document.getElementById('btn-edit-add-widget').addEventListener('click', openAddWidgetModal);
    document.getElementById('btn-edit-done').addEventListener('click', () => setEditMode(false));

    document.getElementById('btn-settings-eod').addEventListener('click', openEodModal);
    document.getElementById('btn-settings-add-widget').addEventListener('click', openAddWidgetModal);
    document.getElementById('btn-settings-edit-widgets').addEventListener('click', () => { switchView('today'); setTimeout(() => setEditMode(true), 120); });

    document.getElementById('mobile-add-btn').addEventListener('click', () => openModal('modal-mobile-menu'));
    document.getElementById('btn-mm-goal').addEventListener('click', () => { closeModal('modal-mobile-menu'); setTimeout(() => openGoalModal(), 140); });
    document.getElementById('btn-mm-widget').addEventListener('click', () => { closeModal('modal-mobile-menu'); setTimeout(() => openAddWidgetModal(), 140); });
    document.getElementById('btn-mm-edit-mode').addEventListener('click', () => { closeModal('modal-mobile-menu'); setTimeout(() => { switchView('today'); setEditMode(true); }, 140); });

    document.getElementById('val-form').addEventListener('submit', (e) => {
      e.preventDefault(); const v = Number(document.getElementById('val-modal-input').value);
      if (!Number.isNaN(v) && valueCallback) valueCallback(Math.max(0, v));
      closeModal('modal-value');
    });
    document.getElementById('btn-confirm-ok').addEventListener('click', () => { closeModal('modal-confirm'); if (confirmCallback) confirmCallback(); });

    const widgetsGrid = document.getElementById('widgets-grid');
    widgetsGrid.addEventListener('click', (e) => {
      const remBtn = e.target.closest('[data-quick-remove]');
      if (remBtn) {
        state.widgets = state.widgets.filter((w) => w.id !== remBtn.dataset.quickRemove);
        saveState(); renderDashboardWidgets(false); liquidScroll.refresh();
        return;
      }

      const gearBtn = e.target.closest('[data-gear-widget]');
      if (gearBtn) { openEditWidgetModal(gearBtn.dataset.gearWidget); return; }
      if (editMode) return;

      // Streak Heat Actions inside Widget
      const shCheckBtn = e.target.closest('[data-sh-check-today]');
      if (shCheckBtn) {
        const tid = shCheckBtn.dataset.shCheckToday, w = state.widgets.find((x) => x.id === tid);
        const cfg = w ? w.config : state.streakHeat, today = toDateKey();
        cfg.manualLogs = cfg.manualLogs || {};
        if (cfg.manualLogs[today]) delete cfg.manualLogs[today]; else cfg.manualLogs[today] = true;
        saveState(); syncDashboardInPlace(); return;
      }
      const shSetBtn = e.target.closest('[data-open-sh-settings]');
      if (shSetBtn) { openMatrixSettingsModal(shSetBtn.dataset.openShSettings, true); return; }
      const shDot = e.target.closest('[data-sh-dot]');
      if (shDot) {
        const tid = shDot.dataset.shWid, dk = shDot.dataset.shDot, w = state.widgets.find((x) => x.id === tid), cfg = w ? w.config : state.streakHeat;
        if ((cfg.scope || 'manual') === 'manual') {
          cfg.manualLogs = cfg.manualLogs || {};
          if (cfg.manualLogs[dk]) delete cfg.manualLogs[dk]; else cfg.manualLogs[dk] = true;
          saveState(); syncDashboardInPlace();
        } else openDayInspector(dk);
        return;
      }

      const starter = e.target.closest('[data-starter]');
      if (starter) {
        const templates = {
          deepwork: { title: 'Deep Work', category: 'Focus', type: 'timer', target: 45, unit: 'mins', step: 15, color: '#E11D48', icon: 'clock' },
          water: { title: 'Hydration', category: 'Health', type: 'counter', target: 8, unit: 'glasses', step: 1, color: '#3B82F6', icon: 'drop' },
          read: { title: 'Reading', category: 'Learning', type: 'check', target: 1, unit: 'done', step: 1, color: '#10B981', icon: 'book' }
        };
        const t = templates[starter.dataset.starter];
        if (t) { state.goals.push({ id: `g_${Date.now()}`, ...t, schedule: [0, 1, 2, 3, 4, 5, 6] }); saveState(); renderDashboardWidgets(false); syncDashboardInPlace(); liquidScroll.refresh(); }
        return;
      }

      const catBtn = e.target.closest('[data-widget-cat]');
      if (catBtn) {
        const w = state.widgets.find((x) => x.id === catBtn.dataset.widgetCat);
        if (w) { w.config = w.config || {}; w.config.category = catBtn.dataset.cat; saveState(); const slot = catBtn.closest('.widget-slot'); if (slot) slot.querySelector('.widget-body-mount').innerHTML = renderWidgetBody(w, false); }
        return;
      }

      if (e.target.closest('[data-open-goal]')) { openGoalModal(); return; }
      const ggBtn = e.target.closest('[data-open-gg-settings]');
      if (ggBtn) { openMatrixSettingsModal(ggBtn.dataset.openGgSettings, false); return; }

      const ggTodayBtn = e.target.closest('[data-gg-log-today]');
      if (ggTodayBtn) {
        const wid = ggTodayBtn.dataset.ggLogToday, w = wid === 'main' ? null : state.widgets.find((x) => x.id === wid);
        const cfg = getDotTrackerConfig(w), today = toDateKey(); cfg.manualLogs = cfg.manualLogs || {};
        if (cfg.manualLogs[today]) delete cfg.manualLogs[today]; else cfg.manualLogs[today] = true;
        saveState(); syncDashboardInPlace(); return;
      }

      const ggDot = e.target.closest('[data-gg-dot]');
      if (ggDot) {
        const wid = ggDot.dataset.ggWid, dk = ggDot.dataset.ggDot, w = wid === 'main' ? null : state.widgets.find((x) => x.id === wid), cfg = getDotTrackerConfig(w);
        if (cfg.scope === 'manual') {
          cfg.manualLogs = cfg.manualLogs || {};
          if (cfg.manualLogs[dk]) delete cfg.manualLogs[dk]; else cfg.manualLogs[dk] = true;
          saveState(); syncDashboardInPlace();
        } else openDayInspector(dk);
        return;
      }

      const actBtn = e.target.closest('[data-act]');
      if (!actBtn) return;
      const act = actBtn.dataset.act, id = actBtn.dataset.id, today = toDateKey(), g = state.goals.find((x) => x.id === id);
      if (!g) return;

      if (act === 'edit') { openGoalModal(id); return; }
      if (act === 'toggle') setLogValue(today, id, getLogValue(today, id) >= 1 ? 0 : 1);
      if (act === 'inc') setLogValue(today, id, getLogValue(today, id) + (Number(g.step) || 1));
      if (act === 'dec') setLogValue(today, id, Math.max(0, getLogValue(today, id) - (Number(g.step) || 1)));
      if (act === 'rate') { const v = Number(actBtn.dataset.val); setLogValue(today, id, getLogValue(today, id) === v ? 0 : v); }
      if (act === 'prompt-val') {
        openValueModal(g.title, g.unit, getLogValue(today, id), (newVal) => { setLogValue(today, id, newVal); syncGoalCardInPlace(id); syncDashboardInPlace(); });
        return;
      }
      if (act === 'timer') {
        if (activeTimer && activeTimer.goalId === id && activeTimer.dateKey === today) {
          setLogValue(today, id, activeTimer.baseVal + (Date.now() - activeTimer.startedAt) / 60000);
          saveTimer(null); showToast('Saved');
        } else {
          if (activeTimer) setLogValue(activeTimer.dateKey, activeTimer.goalId, activeTimer.baseVal + (Date.now() - activeTimer.startedAt) / 60000);
          saveTimer({ goalId: id, dateKey: today, startedAt: Date.now(), baseVal: getLogValue(today, id) });
        }
      }
      syncGoalCardInPlace(id); syncDashboardInPlace();
    });

    widgetsGrid.addEventListener('input', (e) => {
      if (e.target.classList.contains('widget-note-input')) { state.notes[toDateKey()] = e.target.value; saveState(); }
    });

    const dotsView = document.getElementById('view-dots');
    dotsView.addEventListener('click', (e) => {
      const shCheck = e.target.closest('[data-sh-check-today]');
      if (shCheck) {
        const today = toDateKey(); state.streakHeat.manualLogs = state.streakHeat.manualLogs || {};
        if (state.streakHeat.manualLogs[today]) delete state.streakHeat.manualLogs[today]; else state.streakHeat.manualLogs[today] = true;
        saveState(); document.getElementById('streak-heat-card').innerHTML = renderStreakHeatInner(null); return;
      }
      if (e.target.closest('[data-open-sh-settings]')) { openMatrixSettingsModal('streak_main', true); return; }
      const shDot = e.target.closest('[data-sh-dot]');
      if (shDot) {
        const dk = shDot.dataset.shDot;
        if ((state.streakHeat.scope || 'manual') === 'manual') {
          state.streakHeat.manualLogs = state.streakHeat.manualLogs || {};
          if (state.streakHeat.manualLogs[dk]) delete state.streakHeat.manualLogs[dk]; else state.streakHeat.manualLogs[dk] = true;
          saveState(); document.getElementById('streak-heat-card').innerHTML = renderStreakHeatInner(null);
        } else openDayInspector(dk);
        return;
      }

      if (e.target.closest('[data-open-gg-settings]')) { openMatrixSettingsModal('main', false); return; }
      const todayBtn = e.target.closest('[data-gg-log-today]');
      if (todayBtn) {
        const today = toDateKey(); state.generalGoal.manualLogs = state.generalGoal.manualLogs || {};
        if (state.generalGoal.manualLogs[today]) delete state.generalGoal.manualLogs[today]; else state.generalGoal.manualLogs[today] = true;
        saveState(); document.getElementById('general-dot-card').innerHTML = renderGeneralGoalInner(null); return;
      }
      const ggDot = e.target.closest('[data-gg-dot]');
      if (ggDot) {
        const dk = ggDot.dataset.ggDot;
        if (state.generalGoal.scope === 'manual') {
          state.generalGoal.manualLogs = state.generalGoal.manualLogs || {};
          if (state.generalGoal.manualLogs[dk]) delete state.generalGoal.manualLogs[dk]; else state.generalGoal.manualLogs[dk] = true;
          saveState(); document.getElementById('general-dot-card').innerHTML = renderGeneralGoalInner(null);
        } else openDayInspector(dk);
      }
    });
    dotsView.addEventListener('input', (e) => {
      if (e.target.dataset.ggTitle !== undefined) { state.generalGoal.title = e.target.value; saveState(); }
      if (e.target.dataset.shTitle !== undefined) { state.streakHeat.title = e.target.value; saveState(); }
    });

    document.getElementById('btn-prev-year').addEventListener('click', () => { yearlyYear--; renderDotsView(); });
    document.getElementById('btn-next-year').addEventListener('click', () => { yearlyYear++; renderDotsView(); });
    document.getElementById('btn-prev-month').addEventListener('click', () => { monthlyDate = new Date(monthlyDate.getFullYear(), monthlyDate.getMonth() - 1, 1); renderMonthlyCards(); });
    document.getElementById('btn-next-month').addEventListener('click', () => { monthlyDate = new Date(monthlyDate.getFullYear(), monthlyDate.getMonth() + 1, 1); renderMonthlyCards(); });

    document.getElementById('yearly-grid').addEventListener('click', (e) => {
      const b = e.target.closest('[data-day]');
      if (!b) return;
      const dk = b.dataset.day, s = getDaySummary(dk, yearlyFilterGoal), pct = s.total ? Math.round(s.ratio * 100) : 0;
      const insp = document.getElementById('yearly-inspector'); insp.classList.remove('hidden');
      insp.innerHTML = `<div><strong>${dk} (${formatReadableDate(dk)})</strong><div class="muted-xs">${s.done}/${s.total} • ${pct}%</div></div><button class="btn btn-primary btn-sm" data-inspect-day="${dk}">Review</button>`;
    });
    document.getElementById('yearly-inspector').addEventListener('click', (e) => { const b = e.target.closest('[data-inspect-day]'); if (b) openDayInspector(b.dataset.inspectDay); });

    document.getElementById('monthly-cards').addEventListener('click', (e) => {
      const b = e.target.closest('[data-dot-goal]');
      if (!b) return;
      const g = state.goals.find((x) => x.id === b.dataset.dotGoal);
      if (!g) return;
      const dk = b.dataset.dotDay;
      if (g.type === 'check') {
        const next = getLogValue(dk, g.id) >= 1 ? 0 : 1; setLogValue(dk, g.id, next);
        b.classList.toggle('done', next === 1); renderDotsView();
      } else openDayInspector(dk);
    });

    document.getElementById('analytics-range-seg').addEventListener('click', (e) => {
      const b = e.target.closest('[data-range]'); if (!b) return; analyticsDays = Number(b.dataset.range); renderReviewView();
    });

    document.getElementById('widget-library-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-add-widget-type]'); if (!btn) return;
      const tmpl = WIDGET_LIBRARY.find((x) => x.type === btn.dataset.addWidgetType); if (!tmpl) return;
      state.widgets.push({ id: `w_${Date.now()}`, type: tmpl.type, title: tmpl.name, span: tmpl.defaultSpan, config: JSON.parse(JSON.stringify(tmpl.defaultConfig || {})) });
      saveState(); closeModal('modal-widget-add');
      if (currentView !== 'today') switchView('today'); else renderDashboardWidgets(false);
      liquidScroll.refresh(); showToast(`${tmpl.name} added`);
    });

    document.getElementById('edit-widget-span-seg').addEventListener('click', (e) => {
      const b = e.target.closest('[data-span]'); if (!b) return; editWidgetSpan = Number(b.dataset.span);
      document.querySelectorAll('#edit-widget-span-seg [data-span]').forEach((x) => x.classList.toggle('active', Number(x.dataset.span) === editWidgetSpan));
    });

    document.getElementById('edit-widget-extra').addEventListener('click', (e) => {
      const d = e.target.closest('[data-ew-days]'); if (d) { editWidgetDays = Number(d.dataset.ewDays); renderEditWidgetControls(state.widgets.find((x) => x.id === document.getElementById('edit-widget-id').value)); return; }
      const s = e.target.closest('[data-ew-style]'); if (s) { editWidgetStyle = s.dataset.ewStyle; renderEditWidgetControls(state.widgets.find((x) => x.id === document.getElementById('edit-widget-id').value)); return; }
      const c = e.target.closest('[data-ew-cat]'); if (c) { editWidgetCat = c.dataset.ewCat; renderEditWidgetControls(state.widgets.find((x) => x.id === document.getElementById('edit-widget-id').value)); return; }
      if (e.target.id === 'ew-hide-switch') { editWidgetHide = !editWidgetHide; e.target.setAttribute('aria-checked', String(editWidgetHide)); return; }
      const gg = e.target.closest('[data-open-gg-from-widget]'); if (gg) { closeModal('modal-widget-edit'); setTimeout(() => openMatrixSettingsModal(gg.dataset.openGgFromWidget), 140); }
    });

    document.getElementById('btn-remove-widget').addEventListener('click', () => {
      const id = document.getElementById('edit-widget-id').value;
      state.widgets = state.widgets.filter((w) => w.id !== id);
      saveState(); closeModal('modal-widget-edit'); renderDashboardWidgets(false); liquidScroll.refresh();
    });

    document.getElementById('widget-edit-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('edit-widget-id').value, w = state.widgets.find((x) => x.id === id);
      if (!w) return;
      w.title = document.getElementById('edit-widget-title').value.trim() || w.title;
      w.span = editWidgetSpan; w.config = w.config || {};
      if (w.type === 'momentum_graph') { w.config.days = editWidgetDays; w.config.style = editWidgetStyle; }
      if (w.type === 'daily_log') { w.config.category = editWidgetCat; w.config.hideCompleted = editWidgetHide; }
      if (w.type === 'monthly_rhythm' || w.type === 'category_bars') { w.config.days = editWidgetDays; }
      saveState(); closeModal('modal-widget-edit'); renderDashboardWidgets(false); showToast('Saved');
    });

    document.getElementById('gg-scope-seg').addEventListener('click', (e) => { const b = e.target.closest('[data-scope]'); if (b) { ggScope = b.dataset.scope; renderGgModalControls(); } });
    document.getElementById('gg-days-seg').addEventListener('click', (e) => { const b = e.target.closest('[data-days]'); if (b) { ggDays = Number(b.dataset.days); renderGgModalControls(); } });
    document.getElementById('gg-ramp-seg').addEventListener('click', (e) => { const b = e.target.closest('[data-ramp]'); if (b) { ggRamp = b.dataset.ramp; renderGgModalControls(); } });
    document.getElementById('gg-goals-picker').addEventListener('click', (e) => {
      const b = e.target.closest('[data-gg-pick-goal]'); if (!b) return;
      const gid = b.dataset.ggPickGoal;
      if (ggGoalIds.includes(gid)) ggGoalIds = ggGoalIds.filter((x) => x !== gid); else ggGoalIds.push(gid);
      renderGgModalControls();
    });
    document.getElementById('gg-color-picker').addEventListener('click', (e) => { const b = e.target.closest('[data-gg-color]'); if (b) { ggModalColor = b.dataset.ggColor; renderGgModalControls(); } });

    document.getElementById('general-goal-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const wid = document.getElementById('gg-widget-id').value, newTitle = document.getElementById('gg-title').value.trim() || 'Matrix';
      if (wid === 'main') {
        state.generalGoal.title = newTitle; state.generalGoal.scope = ggScope;
        state.generalGoal.goalIds = [...ggGoalIds]; state.generalGoal.days = ggDays; state.generalGoal.color = ggModalColor;
      } else if (wid === 'streak_main') {
        state.streakHeat.title = newTitle; state.streakHeat.scope = ggScope;
        state.streakHeat.goalIds = [...ggGoalIds]; state.streakHeat.days = ggDays; state.streakHeat.ramp = ggRamp; state.streakHeat.color = ggModalColor;
      } else {
        const w = state.widgets.find((x) => x.id === wid);
        if (w) {
          w.title = newTitle;
          w.config = { ...(w.config || {}), scope: ggScope, goalIds: [...ggGoalIds], days: ggDays, ramp: ggRamp, color: ggModalColor };
        }
      }
      saveState(); closeModal('modal-general-goal'); mountCurrentView(false); showToast('Saved');
    });

    document.getElementById('goal-category-seg').addEventListener('click', (e) => { const b = e.target.closest('[data-gcat]'); if (b) { modalCategory = b.dataset.gcat; renderGoalModalControls(); } });
    document.getElementById('goal-type-seg').addEventListener('click', (e) => { const b = e.target.closest('[data-gtype]'); if (b) { modalType = b.dataset.gtype; renderGoalModalControls(); } });
    document.getElementById('goal-days-picker').addEventListener('click', (e) => {
      const b = e.target.closest('[data-day-idx]'); if (!b) return; const idx = Number(b.dataset.dayIdx);
      if (modalDays.includes(idx)) { if (modalDays.length > 1) modalDays = modalDays.filter((d) => d !== idx); } else modalDays.push(idx);
      renderGoalModalControls();
    });
    document.getElementById('goal-color-picker').addEventListener('click', (e) => { const b = e.target.closest('[data-color-opt]'); if (b) { modalColor = b.dataset.colorOpt; renderGoalModalControls(); } });
    document.getElementById('goal-icon-picker').addEventListener('click', (e) => { const b = e.target.closest('[data-icon-opt]'); if (b) { modalIcon = b.dataset.iconOpt; renderGoalModalControls(); } });

    document.getElementById('goal-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('goal-id').value, title = document.getElementById('goal-title').value.trim();
      if (!title) return;
      const payload = {
        id: id || `g_${Date.now()}`, title, category: modalCategory, type: modalType,
        target: modalType === 'check' ? 1 : modalType === 'rating' ? 5 : Math.max(1, Number(document.getElementById('goal-target').value) || 1),
        unit: document.getElementById('goal-unit').value.trim() || (modalType === 'timer' ? 'mins' : 'units'),
        step: Math.max(1, Number(document.getElementById('goal-step').value) || 1),
        color: modalColor, icon: modalIcon, schedule: [...modalDays].sort()
      };
      if (id) { const idx = state.goals.findIndex((g) => g.id === id); if (idx >= 0) state.goals[idx] = payload; }
      else state.goals.push(payload);
      saveState(); closeModal('modal-goal'); mountCurrentView(false); showToast(id ? 'Updated' : 'Created');
    });

    document.getElementById('btn-delete-goal').addEventListener('click', () => {
      const id = document.getElementById('goal-id').value; if (!id) return;
      openConfirmModal('Delete Goal', 'Remove this goal?', () => {
        state.goals = state.goals.filter((g) => g.id !== id); saveState(); closeModal('modal-goal'); mountCurrentView(false); showToast('Deleted');
      });
    });

    function handleCompactClick(e, refreshFn) {
      const btn = e.target.closest('[data-compact-act]'); if (!btn) return;
      const act = btn.dataset.compactAct, id = btn.dataset.id, dk = btn.dataset.day, g = state.goals.find((x) => x.id === id);
      if (!g) return;
      const cur = getLogValue(dk, id);
      if (act === 'toggle') setLogValue(dk, id, cur >= 1 ? 0 : 1);
      if (act === 'inc') setLogValue(dk, id, cur + (Number(g.step) || 1));
      if (act === 'dec') setLogValue(dk, id, Math.max(0, cur - (Number(g.step) || 1)));
      if (act === 'rate') { const v = Number(btn.dataset.val); setLogValue(dk, id, cur === v ? 0 : v); }
      refreshFn(dk);
      if (currentView === 'today') { syncGoalCardInPlace(id); syncDashboardInPlace(); } else mountCurrentView(false);
    }
    document.getElementById('eod-list').addEventListener('click', (e) => handleCompactClick(e, () => {
      const today = toDateKey();
      document.getElementById('eod-list').innerHTML = state.goals.filter((g) => isScheduledOn(g, today)).map((g) => renderCompactLogRow(g, today)).join('');
    }));
    document.getElementById('day-modal-list').addEventListener('click', (e) => handleCompactClick(e, (dk) => {
      const s = getDaySummary(dk), pct = s.total ? Math.round(s.ratio * 100) : 0;
      document.getElementById('day-modal-score').textContent = `${pct}% • ${s.done}/${s.total}`;
      document.getElementById('day-modal-list').innerHTML = state.goals.map((g) => renderCompactLogRow(g, dk)).join('');
    }));
    document.getElementById('day-modal-note').addEventListener('input', (e) => { if (e.target.dataset.dayKey) { state.notes[e.target.dataset.dayKey] = e.target.value; saveState(); } });

    document.getElementById('btn-eod-complete-all').addEventListener('click', () => {
      const today = toDateKey();
      state.goals.filter((g) => isScheduledOn(g, today)).forEach((g) => { if (getLogValue(today, g.id) < g.target) setLogValue(today, g.id, g.type === 'rating' ? 4 : g.target); });
      document.getElementById('eod-list').innerHTML = state.goals.filter((g) => isScheduledOn(g, today)).map((g) => renderCompactLogRow(g, today)).join('');
      mountCurrentView(false);
    });
    document.getElementById('btn-eod-finish').addEventListener('click', () => {
      state.notes[toDateKey()] = document.getElementById('eod-note').value; saveState(); closeModal('modal-eod'); mountCurrentView(false); showToast('Saved');
    });

    document.querySelectorAll('.modal-backdrop').forEach((bd) => bd.addEventListener('click', (e) => { if (e.target === bd) closeModal(bd.id); }));

    document.getElementById('theme-grid').addEventListener('click', (e) => { const b = e.target.closest('[data-theme-pick]'); if (b) { applyTheme(b.dataset.themePick); renderSettingsView(); } });
    document.getElementById('bg-preset-list').addEventListener('click', (e) => { const b = e.target.closest('[data-bg-pick]'); if (b) { applyBgPreset(b.dataset.bgPick); renderSettingsView(); } });
    document.getElementById('anim-preset-list').addEventListener('click', (e) => { const b = e.target.closest('[data-anim-pick]'); if (b) { applyAnimPreset(b.dataset.animPick); renderSettingsView(); } });

    document.getElementById('notif-enabled').addEventListener('click', async () => {
      state.reminders.enabled = !state.reminders.enabled; saveState();
      if (state.reminders.enabled && 'Notification' in window && Notification.permission === 'default') await requestNotificationPermission();
      renderSettingsView();
    });
    document.getElementById('reminder-slots').addEventListener('click', (e) => {
      const step = e.target.closest('[data-tstep]');
      if (step) {
        const idx = Number(step.dataset.slot), delta = Number(step.dataset.tstep);
        const [h, m] = state.reminders.times[idx].split(':').map(Number);
        let total = (h * 60 + m + delta + 1440) % 1440;
        state.reminders.times[idx] = `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
        saveState(); renderSettingsView(); return;
      }
      const del = e.target.closest('[data-del-slot]');
      if (del) { state.reminders.times.splice(Number(del.dataset.delSlot), 1); saveState(); renderSettingsView(); }
    });
    document.getElementById('btn-add-slot').addEventListener('click', () => { if (state.reminders.times.length < 3) { state.reminders.times.push('22:00'); saveState(); renderSettingsView(); } });
    document.getElementById('btn-request-notif').addEventListener('click', requestNotificationPermission);
    document.getElementById('btn-test-notif').addEventListener('click', async () => {
      if ('Notification' in window && Notification.permission !== 'granted') await requestNotificationPermission();
      if ('Notification' in window && Notification.permission === 'granted') fireAppNotification('Aetherea', 'Alerts active.');
    });
    document.getElementById('btn-download-ics').addEventListener('click', downloadIcsReminder);

    document.getElementById('btn-reset-widgets').addEventListener('click', () => { state.widgets = defaultWidgets(); saveState(); switchView('today'); showToast('Default layout restored'); });
    document.getElementById('btn-reset-all').addEventListener('click', () => {
      openConfirmModal('Reset All Data', 'Erase all goals, logs, and notes on this device?', () => {
        localStorage.removeItem(STORAGE_KEY); localStorage.removeItem(ACTIVE_TIMER_KEY);
        state = createCleanState(); saveState(); mountCurrentView(false); showToast('Reset complete');
      });
    });
    document.getElementById('btn-install-pwa').addEventListener('click', async () => {
      if (!deferredInstallPrompt) return; deferredInstallPrompt.prompt(); await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null; document.getElementById('btn-install-pwa').classList.add('hidden');
    });
  }

  async function initPwa() {
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstallPrompt = e; document.getElementById('btn-install-pwa').classList.remove('hidden'); });
    if ('serviceWorker' in navigator) {
      try {
        swRegistration = await navigator.serviceWorker.register('./sw.js', { scope: './' });
        navigator.serviceWorker.addEventListener('message', (event) => { if (event.data && event.data.type === 'OPEN_EOD') openEodModal(); });
      } catch {}
    }
  }

  applyTheme(state.theme);
  applyAnimPreset(state.animPreset);
  applyBgPreset(state.bgPreset);
  bindEvents();
  initAppleSamsungWidgets();
  mountCurrentView(true);
  requestAnimationFrame(() => { updateNavIndicators(); liquidScroll.refresh(); });
  initPwa();

  if (new URLSearchParams(window.location.search).get('eod') === '1') openEodModal();
  setInterval(() => { if (activeTimer && currentView === 'today') syncGoalCardInPlace(activeTimer.goalId); }, 1000);
  setInterval(checkScheduledReminders, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkScheduledReminders(); });
})();