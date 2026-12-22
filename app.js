(() => {
  'use strict';

  const STORAGE_KEY = 'aetherea_v1_state';
  const ACTIVE_TIMER_KEY = 'aetherea_v1_timer';
  const FIRED_REMINDERS_KEY = 'aetherea_v1_fired';

  const THEMES = [
    { id: 'crimson', name: 'Crimson Noir', bg: '#050507', surface: '#0D0D10', accent: '#FF2E4C', meta: '#050507' },
    { id: 'oled', name: 'OLED Pure Black', bg: '#000000', surface: '#08080A', accent: '#FFFFFF', meta: '#000000' },
    { id: 'bloodstone', name: 'Bloodstone Red', bg: '#0E0709', surface: '#170C0F', accent: '#E11D48', meta: '#0E0709' },
    { id: 'obsidian', name: 'Obsidian Cobalt', bg: '#0C0D10', surface: '#14161B', accent: '#5C7CFA', meta: '#0C0D10' },
    { id: 'violet', name: 'Midnight Violet', bg: '#07060B', surface: '#100E18', accent: '#A855F7', meta: '#07060B' },
    { id: 'emerald', name: 'Emerald Carbon', bg: '#050907', surface: '#0C1410', accent: '#10B981', meta: '#050907' },
    { id: 'alabaster', name: 'Alabaster Light', bg: '#F6F6F4', surface: '#FFFFFF', accent: '#141416', meta: '#F6F6F4' },
    { id: 'linen', name: 'Warm Linen', bg: '#F5EFE6', surface: '#FCF9F4', accent: '#C05621', meta: '#F5EFE6' }
  ];

  const ANIM_PRESETS = [
    { id: 'silk', name: 'Silk Minimal', desc: 'Crisp editorial easing, clean subtle slides and soft fades.' },
    { id: 'kinetic', name: 'Kinetic Spring', desc: 'Bouncy spring physics, SVG draw-ins, animated counters & dot bursts.' },
    { id: 'hyper', name: 'Hyperdrive 100+', desc: '3D-lift cascades, wave-rippled dots, shimmer sweeps & maximum motion.' }
  ];

  const WIDGET_LIBRARY = [
    { type: 'kpi_strip', name: 'KPI Pulse Strip', desc: 'Completion %, streak, 7-day average, and active goal count.', defaultSpan: 12, defaultConfig: {} },
    { type: 'focus_ring', name: 'Completion Ring', desc: 'Instagram-style animated SVG progress ring & daily breakdown.', defaultSpan: 4, defaultConfig: { accent: '' } },
    { type: 'momentum_graph', name: 'Momentum Area Graph', desc: 'Smooth SVG curve showing daily completion trends.', defaultSpan: 8, defaultConfig: { days: 14, style: 'area' } },
    { type: 'daily_log', name: 'Daily Goals Log', desc: 'Interactive check-offs, counters, live timers, and ratings.', defaultSpan: 6, defaultConfig: { category: 'All', hideCompleted: false } },
    { type: 'general_dot_goal', name: 'General Goal Dot Tracker', desc: 'Editable overarching goal with customizable dot grid.', defaultSpan: 6, defaultConfig: { title: '90-Day Discipline Streak', mode: 'auto', threshold: 75, days: 60, shape: 'circle', color: '#FF2E4C', manualLogs: {} } },
    { type: 'category_bars', name: 'Category Breakdown Graph', desc: 'Animated horizontal bars across Focus, Health, Learning, etc.', defaultSpan: 6, defaultConfig: { days: 14 } },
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
      { id: 'w_cats', type: 'category_bars', title: 'Category Breakdown', span: 6, config: { days: 14 } },
      { id: 'w_note', type: 'daily_note', title: 'Daily Note', span: 6, config: {} }
    ];
  }

  function createDefaultState() {
    const today = toDateKey();
    const logs = {};
    for (let i = 1; i <= 12; i++) {
      const dk = shiftDateKey(today, -i);
      logs[dk] = {
        g_deepwork: i % 3 === 0 ? 30 : 45,
        g_water: i % 2 === 0 ? 8 : 6,
        g_read: i % 4 === 0 ? 0 : 1,
        g_energy: (i % 3) + 3
      };
    }
    return {
      version: 2,
      theme: 'crimson',
      animPreset: 'kinetic',
      goals: [
        { id: 'g_deepwork', title: 'Deep Work Block', category: 'Focus', type: 'timer', target: 45, unit: 'mins', step: 15, color: '#FF2E4C', icon: 'clock', schedule: [0, 1, 2, 3, 4, 5, 6], isDemo: true },
        { id: 'g_water', title: 'Hydration', category: 'Health', type: 'counter', target: 8, unit: 'glasses', step: 1, color: '#06B6D4', icon: 'drop', schedule: [0, 1, 2, 3, 4, 5, 6], isDemo: true },
        { id: 'g_read', title: 'Evening Reading', category: 'Learning', type: 'check', target: 1, unit: 'done', step: 1, color: '#10B981', icon: 'book', schedule: [0, 1, 2, 3, 4, 5, 6], isDemo: true },
        { id: 'g_energy', title: 'Daily Focus & Energy', category: 'Mindfulness', type: 'rating', target: 5, unit: 'pts', step: 1, color: '#A855F7', icon: 'sun', schedule: [0, 1, 2, 3, 4, 5, 6], isDemo: true }
      ],
      logs,
      notes: { [shiftDateKey(today, -1)]: 'Strong momentum. Kept distractions out during deep work.' },
      generalGoal: {
        title: '100-Day Consistency Protocol',
        mode: 'auto',
        threshold: 75,
        days: 90,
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
  let selectedDate = toDateKey();
  let yearlyYear = new Date().getFullYear();
  let monthlyDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  let activeTimer = loadTimer();
  let deferredInstallPrompt = null;
  let swRegistration = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const def = createDefaultState();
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
        goals: Array.isArray(parsed.goals) ? parsed.goals : def.goals,
        logs: parsed.logs || {},
        notes: parsed.notes || {},
        generalGoal: { ...def.generalGoal, ...(parsed.generalGoal || {}) },
        widgets: Array.isArray(parsed.widgets) && parsed.widgets.length ? parsed.widgets : defaultWidgets(),
        reminders: parsed.reminders || def.reminders
      };
    } catch {
      return createDefaultState();
    }
  }

  function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

  function loadTimer() {
    try { const raw = localStorage.getItem(ACTIVE_TIMER_KEY); return raw ? JSON.parse(raw) : null; } catch { return null; }
  }
  function saveTimer(t) {
    activeTimer = t;
    if (t) localStorage.setItem(ACTIVE_TIMER_KEY, JSON.stringify(t));
    else localStorage.removeItem(ACTIVE_TIMER_KEY);
  }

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
    let ratioSum = 0;
    let done = 0;
    for (const g of goals) {
      const p = getGoalProgress(g, dateKey);
      ratioSum += p.ratio;
      if (p.done) done++;
    }
    return { done, total: goals.length, ratio: ratioSum / goals.length };
  }

  function calcStreak(goal) {
    const today = toDateKey();
    let cursor = today;
    let streak = 0;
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

  function applyTheme(themeId) {
    const t = THEMES.find((x) => x.id === themeId) || THEMES[0];
    state.theme = t.id;
    document.documentElement.setAttribute('data-theme', t.id);
    const meta = document.getElementById('meta-theme-color');
    if (meta) meta.setAttribute('content', t.meta);
    saveState();
  }

  function applyAnimPreset(presetId) {
    const p = ANIM_PRESETS.find((x) => x.id === presetId) || ANIM_PRESETS[1];
    state.animPreset = p.id;
    document.documentElement.setAttribute('data-anim', p.id);
    saveState();
  }

  function showToast(msg) {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 2500);
  }

  function triggerBurst(anchorEl, color) {
    if (!anchorEl || state.animPreset === 'silk') return;
    const layer = document.createElement('div');
    layer.className = 'burst-layer';
    layer.style.setProperty('--burst-color', color || 'var(--accent)');
    let html = '<span class="burst-ring"></span>';
    const sparks = state.animPreset === 'hyper' ? 8 : 5;
    for (let i = 0; i < sparks; i++) {
      const angle = (Math.PI * 2 * i) / sparks;
      const dist = state.animPreset === 'hyper' ? 28 : 20;
      const tx = Math.round(Math.cos(angle) * dist);
      const ty = Math.round(Math.sin(angle) * dist);
      html += `<span class="burst-spark" style="--tx:${tx}px;--ty:${ty}px"></span>`;
    }
    layer.innerHTML = html;
    anchorEl.appendChild(layer);
    setTimeout(() => layer.remove(), 580);
  }

  function animateNumbers() {
    document.querySelectorAll('[data-countup]').forEach((el) => {
      const target = Number(el.dataset.countup);
      const suffix = el.dataset.suffix || '';
      const dur = state.animPreset === 'silk' ? 260 : state.animPreset === 'hyper' ? 680 : 480;
      const start = performance.now();
      function step(now) {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  function switchView(viewId) {
    currentView = viewId;
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${viewId}`));
    document.querySelectorAll('.nav-btn[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === viewId));
    const titles = { today: 'Dashboard', dots: 'Dot Trackers', review: 'Analytics', settings: 'Themes & Motion' };
    document.getElementById('page-title').textContent = titles[viewId] || 'Aetherea';
    document.getElementById('date-nav-controls').classList.toggle('hidden', viewId !== 'today');
    renderAll();
  }

  function renderAll(skipCountUp = false) {
    renderTopbar();
    if (currentView === 'today') renderDashboardWidgets();
    if (currentView === 'dots') renderDotsView();
    if (currentView === 'review') renderReviewView();
    if (currentView === 'settings') renderSettingsView();
    if (!skipCountUp) animateNumbers();
  }

  function renderTopbar() {
    document.getElementById('date-label').textContent = formatReadableDate(selectedDate);
    const todaySummary = getDaySummary(toDateKey());
    document.getElementById('eod-badge').textContent = Math.max(0, todaySummary.total - todaySummary.done);
  }

  // Modular Dashboard Renderer
  function renderDashboardWidgets() {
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
          <div class="widget-card anim-card" style="--stagger:${idx}">
            <div class="card-head">
              <h3>${escapeHtml(w.title)}</h3>
              <div class="widget-tools">
                <button class="widget-gear" data-gear-widget="${w.id}" title="Adjust widget" aria-label="Adjust ${escapeHtml(w.title)}">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                </button>
              </div>
            </div>
            ${renderWidgetBody(w)}
          </div>
        </div>
      `;
    }).join('');
  }

  function renderWidgetBody(w) {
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
        <div class="kpi-tile"><div class="kpi-label">${formatReadableDate(selectedDate)}</div><div class="kpi-val" data-countup="${pct}" data-suffix="%">${pct}%</div><div class="kpi-sub">${s.done}/${s.total} goals</div></div>
        <div class="kpi-tile"><div class="kpi-label">Best Streak</div><div class="kpi-val" data-countup="${bestStreak}" data-suffix="d">${bestStreak}d</div><div class="kpi-sub">Active streak</div></div>
        <div class="kpi-tile"><div class="kpi-label">7-Day Score</div><div class="kpi-val" data-countup="${wPct}" data-suffix="%">${wPct}%</div><div class="kpi-sub">Weekly pace</div></div>
        <div class="kpi-tile"><div class="kpi-label">Active Goals</div><div class="kpi-val" data-countup="${state.goals.length}" data-suffix="">${state.goals.length}</div><div class="kpi-sub">Tracked habits</div></div>
      </div>`;
    }

    if (w.type === 'focus_ring') {
      const s = getDaySummary(selectedDate);
      const pct = s.total ? Math.round(s.ratio * 100) : 0;
      const r = 50;
      const circ = 2 * Math.PI * r;
      const offset = circ * (1 - (pct / 100));
      const ringColor = (w.config && w.config.accent) ? w.config.accent : 'var(--accent)';
      return `<div class="ring-widget-body">
        <div class="ring-svg-wrap">
          <svg viewBox="0 0 120 120">
            <circle class="ring-bg" cx="60" cy="60" r="${r}" />
            <circle class="ring-fg" cx="60" cy="60" r="${r}" stroke-dasharray="${circ}" stroke-dashoffset="${offset}" style="stroke:${ringColor}" />
          </svg>
          <div class="ring-center">
            <span class="ring-pct" data-countup="${pct}" data-suffix="%">${pct}%</span>
            <span class="ring-lbl">Done</span>
          </div>
        </div>
        <div class="ring-stats">
          <div class="ring-stat-row"><span>Completed</span><strong>${s.done} / ${s.total}</strong></div>
          <div class="ring-stat-row"><span>Remaining</span><strong>${Math.max(0, s.total - s.done)}</strong></div>
          <div class="ring-stat-row"><span>Day</span><strong>${formatReadableDate(selectedDate)}</strong></div>
        </div>
      </div>`;
    }

    if (w.type === 'momentum_graph') {
      const days = Number((w.config && w.config.days) || 14);
      const style = (w.config && w.config.style) || 'area';
      return renderSvgMomentumChart(days, style);
    }

    if (w.type === 'daily_log') {
      const cfg = w.config || {};
      const cat = cfg.category || 'All';
      const cats = ['All', ...new Set(state.goals.map((g) => g.category))];
      let visible = state.goals.filter((g) => cat === 'All' || g.category === cat);
      if (cfg.hideCompleted) visible = visible.filter((g) => !getGoalProgress(g, selectedDate).done);

      const pills = `<div class="filter-pills">${cats.map((c) => `<button class="pill-filter ${c === cat ? 'active' : ''}" data-widget-cat="${w.id}" data-cat="${c}">${c}</button>`).join('')}</div>`;
      if (!visible.length) {
        return `${pills}<div class="empty-state"><p>No goals in this filter.</p><button class="btn btn-primary btn-sm" data-open-goal="1">+ New Goal</button></div>`;
      }
      return `${pills}<div class="goal-list">${visible.map((g, i) => renderGoalCardHtml(g, selectedDate, i)).join('')}</div>`;
    }

    if (w.type === 'general_dot_goal') {
      return renderGeneralGoalInner(w);
    }

    if (w.type === 'category_bars') {
      const days = Number((w.config && w.config.days) || 14);
      return renderCategoryBarsHtml(days);
    }

    if (w.type === 'monthly_rhythm') {
      const span = Number((w.config && w.config.days) || 14);
      if (!state.goals.length) return '<p class="muted-sm">Add goals to see dot rhythm.</p>';
      const today = toDateKey();
      const dks = [];
      for (let i = span - 1; i >= 0; i--) dks.push(shiftDateKey(today, -i));
      return `<div class="mini-matrix">${state.goals.map((g) => {
        const dots = dks.map((dk) => {
          const p = getGoalProgress(g, dk);
          const cls = p.done ? 'done' : p.ratio > 0 ? 'partial' : '';
          return `<span class="mini-dot ${cls}" style="--dot-color:${g.color}" title="${dk}"></span>`;
        }).join('');
        return `<div class="mini-row"><span class="mini-name">${escapeHtml(g.title)}</span><div class="mini-dots">${dots}</div></div>`;
      }).join('')}</div>`;
    }

    if (w.type === 'daily_note') {
      const val = state.notes[selectedDate] || '';
      return `<textarea class="widget-note-input" rows="4" placeholder="Quick wins, blockers, or tomorrow's priority...">${escapeHtml(val)}</textarea>`;
    }

    return '<p class="muted-sm">Unknown widget</p>';
  }

  function renderGoalCardHtml(g, dateKey, rowIdx = 0) {
    const sched = isScheduledOn(g, dateKey);
    const prog = getGoalProgress(g, dateKey);
    const streak = calcStreak(g);
    const iconSvg = ICONS[g.icon] || ICONS.target;
    const pct = Math.round(prog.ratio * 100);

    let subText = `${g.category} &bull; ${streak}d streak`;
    if (!sched) subText += ' &bull; Rest day';
    if (g.type === 'counter' || g.type === 'timer') {
      subText = `${Math.round(prog.val * 10) / 10} / ${prog.target} ${g.unit} &bull; ${streak}d streak`;
    } else if (g.type === 'rating' && prog.val > 0) {
      subText = `Rated ${prog.val}/5 &bull; ${streak}d streak`;
    }

    let ctrl = '';
    if (g.type === 'check') {
      ctrl = `<button class="check-btn ${prog.done ? 'checked' : ''}" data-act="toggle" data-id="${g.id}" aria-label="Toggle ${escapeHtml(g.title)}">
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg>
      </button>`;
    } else if (g.type === 'counter') {
      ctrl = `<div class="stepper">
        <button data-act="dec" data-id="${g.id}">&minus;</button>
        <span class="step-val" data-act="prompt-val" data-id="${g.id}">${prog.val}</span>
        <button data-act="inc" data-id="${g.id}">+</button>
      </div>`;
    } else if (g.type === 'rating') {
      ctrl = `<div class="rating-group">${[1, 2, 3, 4, 5].map((n) => `<button class="rate-dot ${prog.val === n ? 'active' : ''}" data-act="rate" data-val="${n}" data-id="${g.id}">${n}</button>`).join('')}</div>`;
    } else if (g.type === 'timer') {
      const isRun = activeTimer && activeTimer.goalId === g.id && activeTimer.dateKey === dateKey;
      const minsDisp = isRun ? formatLiveTime(prog.val) : `${Math.round(prog.val)}m`;
      ctrl = `<div class="timer-wrap">
        <button class="timer-btn ${isRun ? 'running' : ''}" data-act="timer" data-id="${g.id}">${isRun ? 'Pause ' : 'Start '}${minsDisp}</button>
        <button class="icon-btn" data-act="inc" data-id="${g.id}" title="+${g.step}m">+${g.step}</button>
      </div>`;
    }

    return `<div class="goal-card ${prog.done ? 'done' : ''} ${sched ? '' : 'unscheduled'}" style="--goal-color:${g.color};--row-i:${rowIdx}">
      <div class="goal-left">
        <div class="goal-icon">${iconSvg}</div>
        <div class="goal-meta">
          <div class="goal-title">${escapeHtml(g.title)}</div>
          <div class="goal-sub">${subText}</div>
          ${(g.type === 'counter' || g.type === 'timer') ? `<div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>` : ''}
        </div>
      </div>
      <div class="goal-actions">
        ${ctrl}
        <button class="edit-dot-btn" data-act="edit" data-id="${g.id}" aria-label="Edit goal">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="6" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="18" r="1.5" fill="currentColor"/></svg>
        </button>
      </div>
    </div>`;
  }

  function formatLiveTime(mins) {
    const s = Math.max(0, Math.floor(mins * 60));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  // General Goal Dot Tracker (used in Dots View AND Widget)
  function getGeneralGoalObj(widget) {
    if (!widget || (widget.config && widget.config.useMainGeneralGoal)) return state.generalGoal;
    return widget.config;
  }

  function isGeneralDotHit(gg, dateKey) {
    if (gg.mode === 'manual') return !!(gg.manualLogs && gg.manualLogs[dateKey]);
    const s = getDaySummary(dateKey);
    return s.total > 0 && Math.round(s.ratio * 100) >= (Number(gg.threshold) || 75);
  }

  function renderGeneralGoalInner(widget = null) {
    const gg = getGeneralGoalObj(widget);
    const widgetId = widget ? widget.id : 'main';
    const span = Math.min(365, Math.max(7, Number(gg.days) || 60));
    const today = toDateKey();
    const dates = [];
    for (let i = span - 1; i >= 0; i--) dates.push(shiftDateKey(today, -i));

    let hits = 0;
    let streak = 0;
    let countingStreak = true;
    for (let i = dates.length - 1; i >= 0; i--) {
      const hit = isGeneralDotHit(gg, dates[i]);
      if (hit) {
        hits++;
        if (countingStreak) streak++;
      } else if (dates[i] !== today) {
        countingStreak = false;
      }
    }
    const rate = Math.round((hits / span) * 100);
    const shapeCls = gg.shape === 'square' ? 'shape-square' : gg.shape === 'ring' ? 'shape-ring' : '';
    const modeLabel = gg.mode === 'manual' ? 'Manual tap-to-log' : `Auto: >= ${gg.threshold}% daily`;

    const dotsHtml = dates.map((dk, idx) => {
      const hit = isGeneralDotHit(gg, dk);
      return `<button class="gg-dot ${shapeCls} ${hit ? 'hit' : ''} ${dk === today ? 'today-dot' : ''}"
        style="--gg-color:${gg.color || 'var(--accent)'};--dot-i:${idx}"
        data-gg-dot="${dk}" data-gg-wid="${widgetId}"
        title="${dk}: ${hit ? 'Completed' : 'Pending'}"></button>`;
    }).join('');

    return `
      <div class="general-goal-head">
        <div style="flex:1;min-width:190px">
          <input class="gg-inline-input" type="text" value="${escapeHtml(gg.title || 'My General Goal')}" data-gg-title="${widgetId}" aria-label="General Goal Title" />
          <div class="muted-xs">${modeLabel} &bull; ${span}-day span</div>
        </div>
        <button class="btn btn-secondary btn-sm" data-open-gg-settings="${widgetId}">Adjust Goal</button>
      </div>
      <div class="gg-stats-row">
        <span class="gg-stat-pill">${hits}/${span} days (${rate}%)</span>
        <span class="gg-stat-pill">${streak}d streak</span>
      </div>
      <div class="gg-dots-grid">${dotsHtml}</div>
    `;
  }

  // SVG Momentum Curve Graph
  function renderSvgMomentumChart(days = 14, style = 'area') {
    const today = toDateKey();
    const pts = [];
    for (let i = days - 1; i >= 0; i--) {
      const dk = shiftDateKey(today, -i);
      const s = getDaySummary(dk);
      pts.push({ dk, pct: s.total ? Math.round(s.ratio * 100) : 0 });
    }

    const w = 520, h = 165, padL = 28, padR = 12, padT = 14, padB = 24;
    const innerW = w - padL - padR;
    const innerH = h - padT - padB;
    const stepX = pts.length > 1 ? innerW / (pts.length - 1) : innerW;

    const coords = pts.map((p, i) => ({
      x: padL + i * stepX,
      y: padT + innerH - (p.pct / 100) * innerH,
      ...p
    }));

    if (style === 'bar') {
      const barW = Math.max(6, Math.min(22, innerW / pts.length - 4));
      return `<div class="svg-chart-wrap"><svg class="momentum-svg" viewBox="0 0 ${w} ${h}">
        ${[0, 50, 100].map((v) => {
          const yy = padT + innerH - (v / 100) * innerH;
          return `<line class="chart-grid-line" x1="${padL}" y1="${yy}" x2="${w - padR}" y2="${yy}"/><text class="chart-axis-txt" x="2" y="${yy + 3}">${v}%</text>`;
        }).join('')}
        ${coords.map((c, idx) => {
          const bh = Math.max(3, (c.pct / 100) * innerH);
          return `<rect x="${c.x - barW / 2}" y="${padT + innerH - bh}" width="${barW}" height="${bh}" rx="4" fill="var(--accent)" opacity="0.9"><title>${c.dk}: ${c.pct}%</title></rect>`;
        }).join('')}
      </svg></div>`;
    }

    // Smooth cubic path
    let d = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const p0 = coords[i], p1 = coords[i + 1];
      const cx = (p0.x + p1.x) / 2;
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
      <path class="chart-area-path" d="${areaD}" fill="url(#${gradId})"/>
      <path class="chart-line-path" d="${d}" style="--dash-len:1400"/>
      ${coords.map((c, idx) => `<circle class="chart-node" cx="${c.x}" cy="${c.y}" r="3.6" style="--node-i:${idx}"><title>${c.dk}: ${c.pct}%</title></circle>`).join('')}
      <text class="chart-axis-txt" x="${padL}" y="${h - 4}">${pts[0].dk.slice(5)}</text>
      <text class="chart-axis-txt" x="${w - padR - 32}" y="${h - 4}">Today</text>
    </svg></div>`;
  }

  function renderCategoryBarsHtml(days = 14) {
    const cats = [...new Set(state.goals.map((g) => g.category))];
    if (!cats.length) return '<p class="muted-sm">No goals added yet.</p>';
    const today = toDateKey();
    return `<div class="cat-bars-list">${cats.map((cat) => {
      const catGoals = state.goals.filter((g) => g.category === cat);
      let sum = 0, cnt = 0;
      for (let i = 0; i < days; i++) {
        const dk = shiftDateKey(today, -i);
        catGoals.forEach((g) => {
          if (isScheduledOn(g, dk)) { sum += getGoalProgress(g, dk).ratio; cnt++; }
        });
      }
      const pct = cnt ? Math.round((sum / cnt) * 100) : 0;
      return `<div class="cat-bar-item">
        <div class="cat-bar-meta"><span>${escapeHtml(cat)}</span><span>${pct}%</span></div>
        <div class="cat-bar-track"><div class="cat-bar-fill" style="width:${pct}%"></div></div>
      </div>`;
    }).join('')}</div>`;
  }

  // Dots View
  function renderDotsView() {
    document.getElementById('general-dot-card').innerHTML = renderGeneralGoalInner(null);

    const select = document.getElementById('yearly-goal-select');
    const prevVal = select.value || 'all';
    select.innerHTML = `<option value="all">All Scheduled Goals</option>` +
      state.goals.map((g) => `<option value="${g.id}">${escapeHtml(g.title)}</option>`).join('');
    select.value = [...select.options].some((o) => o.value === prevVal) ? prevVal : 'all';

    renderYearlyMatrix(select.value);
    renderMonthlyMatrix();
  }

  function renderYearlyMatrix(filterGoalId) {
    document.getElementById('yearly-year-label').textContent = yearlyYear;
    const start = new Date(yearlyYear, 0, 1);
    const end = new Date(yearlyYear, 11, 31);
    const padStart = start.getDay();
    const today = toDateKey();
    const grid = document.getElementById('yearly-grid');

    let html = '';
    for (let i = 0; i < padStart; i++) html += `<span class="y-dot empty-pad"></span>`;

    let activeDays = 0;
    let colIdx = 0;
    const cur = new Date(start);
    while (cur <= end) {
      const dk = toDateKey(cur);
      const s = getDaySummary(dk, filterGoalId);
      let lvl = 'lvl-0';
      if (s.ratio > 0 && s.ratio < 0.45) lvl = 'lvl-1';
      else if (s.ratio >= 0.45 && s.ratio < 0.99) lvl = 'lvl-2';
      else if (s.ratio >= 0.99 && s.total > 0) lvl = 'lvl-3';
      if (s.ratio > 0) activeDays++;
      const pct = s.total ? Math.round(s.ratio * 100) : 0;
      html += `<button class="y-dot ${lvl} ${dk === today ? 'is-today' : ''}" style="--dot-col:${Math.floor(colIdx / 7)}" data-day="${dk}" title="${dk}: ${pct}% (${s.done}/${s.total})"></button>`;
      cur.setDate(cur.getDate() + 1);
      colIdx++;
    }
    grid.innerHTML = html;
    document.getElementById('yearly-summary').textContent = `${activeDays} active days logged in ${yearlyYear}`;
  }

  function renderMonthlyMatrix() {
    const y = monthlyDate.getFullYear(), m = monthlyDate.getMonth();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const today = toDateKey();
    document.getElementById('monthly-label').textContent = `${MONTHS_FULL[m]} ${y}`;

    const container = document.getElementById('monthly-matrix');
    if (!state.goals.length) { container.innerHTML = '<p class="muted-sm">No goals yet.</p>'; return; }

    let thead = '<tr><th class="sticky-col">Goal</th>';
    for (let d = 1; d <= daysInMonth; d++) thead += `<th>${d}</th>`;
    thead += '</tr>';

    let tbody = '';
    for (const g of state.goals) {
      tbody += `<tr><td class="sticky-col">${escapeHtml(g.title)}</td>`;
      for (let d = 1; d <= daysInMonth; d++) {
        const dk = toDateKey(new Date(y, m, d));
        const sched = isScheduledOn(g, dk);
        const p = getGoalProgress(g, dk);
        const cls = ['m-dot', p.done ? 'done' : p.ratio > 0 ? 'partial' : '', sched ? '' : 'unscheduled', dk === today ? 'today-col' : ''].filter(Boolean).join(' ');
        tbody += `<td><button class="${cls}" style="--dot-color:${g.color}" data-dot-goal="${g.id}" data-dot-day="${dk}" title="${g.title} (${dk})"></button></td>`;
      }
      tbody += '</tr>';
    }
    container.innerHTML = `<table class="matrix-table"><thead>${thead}</thead><tbody>${tbody}</tbody></table>`;
  }

  // Analytics View
  function renderReviewView() {
    const days = Number(document.getElementById('analytics-range-select').value || 14);
    document.getElementById('analytics-area-chart').innerHTML = renderSvgMomentumChart(days, 'area');
    document.getElementById('analytics-cat-bars').innerHTML = renderCategoryBarsHtml(14);

    const today = toDateKey();
    let bars = '';
    for (let i = 6; i >= 0; i--) {
      const dk = shiftDateKey(today, -i);
      const s = getDaySummary(dk);
      const pct = s.total ? Math.round(s.ratio * 100) : 0;
      const dayLbl = parseDateKey(dk).toLocaleDateString(undefined, { weekday: 'short' });
      bars += `<div class="bar-col">
        <span class="bar-pct">${pct}%</span>
        <div class="bar-track"><div class="bar-fill" style="height:${pct}%;--bar-i:${6 - i}"></div></div>
        <span class="bar-lbl">${dayLbl}</span>
      </div>`;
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
      : '<p class="muted-sm">Your daily reflection notes will appear here.</p>';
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

    const curPreset = ANIM_PRESETS.find((p) => p.id === state.animPreset) || ANIM_PRESETS[1];
    document.getElementById('anim-active-pill').textContent = curPreset.name.split(' ')[0];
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

  // Modals: Goal, Add Widget, Edit Widget, General Goal Settings, EOD, Day Inspector
  let modalColor = COLORS[0], modalIcon = 'target', modalDays = [0, 1, 2, 3, 4, 5, 6];
  let ggModalColor = COLORS[0];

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
    document.getElementById('modal-goal').classList.remove('hidden');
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
        <div>
          <strong>${item.name}</strong>
          <div class="muted-xs">${item.desc}</div>
        </div>
        <button class="btn btn-primary btn-sm" data-add-widget-type="${item.type}">+ Add</button>
      </div>
    `).join('');
    document.getElementById('modal-widget-add').classList.remove('hidden');
  }

  function openEditWidgetModal(widgetId) {
    const w = state.widgets.find((x) => x.id === widgetId);
    if (!w) return;
    document.getElementById('edit-widget-id').value = w.id;
    document.getElementById('edit-widget-title').value = w.title;
    document.getElementById('edit-widget-span').value = String(w.span || 12);

    const extra = document.getElementById('edit-widget-extra');
    let html = '';
    if (w.type === 'momentum_graph') {
      html = `
        <div class="field-row">
          <label class="field"><span>Timeframe</span>
            <select id="ew-days"><option value="7">7 Days</option><option value="14">14 Days</option><option value="30">30 Days</option></select>
          </label>
          <label class="field"><span>Graph Style</span>
            <select id="ew-style"><option value="area">Smooth Area Curve</option><option value="bar">Capsule Bars</option></select>
          </label>
        </div>`;
      extra.innerHTML = html;
      document.getElementById('ew-days').value = String((w.config && w.config.days) || 14);
      document.getElementById('ew-style').value = (w.config && w.config.style) || 'area';
    } else if (w.type === 'daily_log') {
      const cats = ['All', ...new Set(state.goals.map((g) => g.category))];
      extra.innerHTML = `
        <label class="field"><span>Default Category</span>
          <select id="ew-cat">${cats.map((c) => `<option value="${c}">${c}</option>`).join('')}</select>
        </label>
        <label class="toggle-row"><span>Hide completed goals</span><input type="checkbox" id="ew-hide-done" ${w.config && w.config.hideCompleted ? 'checked' : ''} /></label>`;
      document.getElementById('ew-cat').value = (w.config && w.config.category) || 'All';
    } else if (w.type === 'general_dot_goal') {
      extra.innerHTML = `<button type="button" class="btn btn-secondary" data-open-gg-from-widget="${w.id}">Configure General Goal &amp; Dot Settings</button>`;
    } else if (w.type === 'monthly_rhythm' || w.type === 'category_bars') {
      extra.innerHTML = `<label class="field"><span>Lookback Days</span>
        <select id="ew-days"><option value="7">7 Days</option><option value="14">14 Days</option><option value="30">30 Days</option></select>
      </label>`;
      document.getElementById('ew-days').value = String((w.config && w.config.days) || 14);
    } else {
      extra.innerHTML = '';
    }

    document.getElementById('modal-widget-edit').classList.remove('hidden');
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
    document.getElementById('modal-general-goal').classList.remove('hidden');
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
      : '<p class="muted-sm">No goals scheduled for today.</p>';
    document.getElementById('eod-note').value = state.notes[today] || '';
    document.getElementById('modal-eod').classList.remove('hidden');
  }

  function openDayInspector(dateKey) {
    document.getElementById('day-modal-title').textContent = `${dateKey} (${formatReadableDate(dateKey)})`;
    document.getElementById('day-modal-list').innerHTML = state.goals.length
      ? state.goals.map((g) => renderCompactLogRow(g, dateKey)).join('')
      : '<p class="muted-sm">No goals yet.</p>';
    const noteEl = document.getElementById('day-modal-note');
    noteEl.value = state.notes[dateKey] || '';
    noteEl.dataset.dayKey = dateKey;
    document.getElementById('modal-day').classList.remove('hidden');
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
        <button data-compact-act="dec" data-id="${g.id}" data-day="${dateKey}">&minus;</button>
        <span class="step-val">${Math.round(p.val * 10) / 10}/${p.target}</span>
        <button data-compact-act="inc" data-id="${g.id}" data-day="${dateKey}">+</button>
      </div>`;
    }
    return `<div class="eod-item"><div><strong>${escapeHtml(g.title)}</strong><div class="muted-xs">${g.category}</div></div>${ctrl}</div>`;
  }

  // Notifications & Calendar Fallback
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
      } else {
        new Notification(title, { body, icon: './icons/icon-192.png' });
      }
    } catch {}
  }

  function checkScheduledReminders() {
    if (!state.reminders.enabled || !('Notification' in window) || Notification.permission !== 'granted') return;
    const today = toDateKey();
    const s = getDaySummary(today);
    const rem = s.total - s.done;
    if (rem <= 0) return;
    const now = new Date();
    const curMins = now.getHours() * 60 + now.getMinutes();
    let fired = {};
    try { fired = JSON.parse(localStorage.getItem(FIRED_REMINDERS_KEY) || '{}'); } catch {}
    for (const slot of state.reminders.times || []) {
      const [h, m] = slot.split(':').map(Number);
      const slotMins = h * 60 + m;
      const key = `${today}_${slot}`;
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

    document.getElementById('btn-prev-day').addEventListener('click', () => { selectedDate = shiftDateKey(selectedDate, -1); renderAll(); });
    document.getElementById('btn-next-day').addEventListener('click', () => { selectedDate = shiftDateKey(selectedDate, 1); renderAll(); });
    document.getElementById('btn-today').addEventListener('click', () => { selectedDate = toDateKey(); renderAll(); });

    ['btn-new-goal', 'btn-new-goal-side'].forEach((id) => document.getElementById(id).addEventListener('click', () => openGoalModal()));
    ['btn-add-widget-top', 'btn-add-widget-side', 'btn-empty-add-widget'].forEach((id) => document.getElementById(id).addEventListener('click', openAddWidgetModal));
    ['btn-eod-open', 'btn-eod-side', 'btn-banner-eod', 'btn-review-eod'].forEach((id) => document.getElementById(id).addEventListener('click', openEodModal));

    // Mobile "+" Menu
    document.getElementById('mobile-add-btn').addEventListener('click', () => document.getElementById('modal-mobile-menu').classList.remove('hidden'));
    document.getElementById('btn-close-mobile-menu').addEventListener('click', () => document.getElementById('modal-mobile-menu').classList.add('hidden'));
    document.getElementById('btn-mm-goal').addEventListener('click', () => { document.getElementById('modal-mobile-menu').classList.add('hidden'); openGoalModal(); });
    document.getElementById('btn-mm-widget').addEventListener('click', () => { document.getElementById('modal-mobile-menu').classList.add('hidden'); openAddWidgetModal(); });
    document.getElementById('btn-mm-eod').addEventListener('click', () => { document.getElementById('modal-mobile-menu').classList.add('hidden'); openEodModal(); });

    // Dashboard Delegated Actions
    const widgetsGrid = document.getElementById('widgets-grid');
    widgetsGrid.addEventListener('click', (e) => {
      const gearBtn = e.target.closest('[data-gear-widget]');
      if (gearBtn) { openEditWidgetModal(gearBtn.dataset.gearWidget); return; }

      const catBtn = e.target.closest('[data-widget-cat]');
      if (catBtn) {
        const w = state.widgets.find((x) => x.id === catBtn.dataset.widgetCat);
        if (w) { w.config = w.config || {}; w.config.category = catBtn.dataset.cat; saveState(); renderAll(true); }
        return;
      }

      if (e.target.closest('[data-open-goal]')) { openGoalModal(); return; }

      const ggBtn = e.target.closest('[data-open-gg-settings]');
      if (ggBtn) { openGeneralGoalModal(ggBtn.dataset.openGgSettings); return; }

      const ggDot = e.target.closest('[data-gg-dot]');
      if (ggDot) {
        const wid = ggDot.dataset.ggWid;
        const dk = ggDot.dataset.ggDot;
        const w = wid === 'main' ? null : state.widgets.find((x) => x.id === wid);
        const gg = getGeneralGoalObj(w);
        if (gg.mode === 'manual') {
          gg.manualLogs = gg.manualLogs || {};
          if (gg.manualLogs[dk]) delete gg.manualLogs[dk];
          else { gg.manualLogs[dk] = true; triggerBurst(ggDot, gg.color); }
          saveState();
          renderAll(true);
        } else {
          openDayInspector(dk);
        }
        return;
      }

      const actBtn = e.target.closest('[data-act]');
      if (!actBtn) return;
      const act = actBtn.dataset.act;
      const id = actBtn.dataset.id;
      const g = state.goals.find((x) => x.id === id);
      if (!g) return;

      if (act === 'edit') { openGoalModal(id); return; }
      if (act === 'toggle') {
        const cur = getLogValue(selectedDate, id);
        const next = cur >= 1 ? 0 : 1;
        setLogValue(selectedDate, id, next);
        renderAll(true);
        if (next === 1) {
          const freshBtn = widgetsGrid.querySelector(`[data-act="toggle"][data-id="${id}"]`);
          triggerBurst(freshBtn, g.color);
        }
        return;
      }
      if (act === 'inc') setLogValue(selectedDate, id, getLogValue(selectedDate, id) + (Number(g.step) || 1));
      if (act === 'dec') setLogValue(selectedDate, id, Math.max(0, getLogValue(selectedDate, id) - (Number(g.step) || 1)));
      if (act === 'rate') {
        const v = Number(actBtn.dataset.val);
        setLogValue(selectedDate, id, getLogValue(selectedDate, id) === v ? 0 : v);
      }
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
      renderAll(true);
    });

    // Inline Notes & General Goal Inline Title Edit
    widgetsGrid.addEventListener('input', (e) => {
      if (e.target.classList.contains('widget-note-input')) {
        state.notes[selectedDate] = e.target.value;
        saveState();
      }
      if (e.target.dataset.ggTitle !== undefined) {
        const wid = e.target.dataset.ggTitle;
        const w = wid === 'main' ? null : state.widgets.find((x) => x.id === wid);
        const gg = getGeneralGoalObj(w);
        gg.title = e.target.value;
        saveState();
      }
    });

    // Dots View Events
    const dotsView = document.getElementById('view-dots');
    dotsView.addEventListener('click', (e) => {
      const ggBtn = e.target.closest('[data-open-gg-settings]');
      if (ggBtn) { openGeneralGoalModal('main'); return; }
      const ggDot = e.target.closest('[data-gg-dot]');
      if (ggDot) {
        const dk = ggDot.dataset.ggDot;
        if (state.generalGoal.mode === 'manual') {
          state.generalGoal.manualLogs = state.generalGoal.manualLogs || {};
          if (state.generalGoal.manualLogs[dk]) delete state.generalGoal.manualLogs[dk];
          else { state.generalGoal.manualLogs[dk] = true; triggerBurst(ggDot, state.generalGoal.color); }
          saveState();
          renderDotsView();
        } else openDayInspector(dk);
      }
    });
    dotsView.addEventListener('input', (e) => {
      if (e.target.dataset.ggTitle !== undefined) {
        state.generalGoal.title = e.target.value;
        saveState();
      }
    });

    document.getElementById('yearly-goal-select').addEventListener('change', (e) => renderYearlyMatrix(e.target.value));
    document.getElementById('btn-prev-year').addEventListener('click', () => { yearlyYear--; renderDotsView(); });
    document.getElementById('btn-next-year').addEventListener('click', () => { yearlyYear++; renderDotsView(); });
    document.getElementById('btn-prev-month').addEventListener('click', () => { monthlyDate = new Date(monthlyDate.getFullYear(), monthlyDate.getMonth() - 1, 1); renderMonthlyMatrix(); });
    document.getElementById('btn-next-month').addEventListener('click', () => { monthlyDate = new Date(monthlyDate.getFullYear(), monthlyDate.getMonth() + 1, 1); renderMonthlyMatrix(); });
    document.getElementById('yearly-grid').addEventListener('click', (e) => { const b = e.target.closest('[data-day]'); if (b) openDayInspector(b.dataset.day); });
    document.getElementById('monthly-matrix').addEventListener('click', (e) => {
      const b = e.target.closest('[data-dot-goal]');
      if (!b) return;
      const g = state.goals.find((x) => x.id === b.dataset.dotGoal);
      if (!g) return;
      if (g.type === 'check') {
        const cur = getLogValue(b.dataset.dotDay, g.id);
        setLogValue(b.dataset.dotDay, g.id, cur >= 1 ? 0 : 1);
        renderMonthlyMatrix();
        renderYearlyMatrix(document.getElementById('yearly-goal-select').value);
      } else openDayInspector(b.dataset.dotDay);
    });

    // Analytics Range
    document.getElementById('analytics-range-select').addEventListener('change', renderReviewView);

    // Add Widget Library
    document.getElementById('widget-library-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-add-widget-type]');
      if (!btn) return;
      const tmpl = WIDGET_LIBRARY.find((x) => x.type === btn.dataset.addWidgetType);
      if (!tmpl) return;
      const cfg = JSON.parse(JSON.stringify(tmpl.defaultConfig || {}));
      state.widgets.push({
        id: `w_${Date.now()}`,
        type: tmpl.type,
        title: tmpl.name,
        span: tmpl.defaultSpan,
        config: cfg
      });
      saveState();
      document.getElementById('modal-widget-add').classList.add('hidden');
      switchView('today');
      showToast(`${tmpl.name} added`);
    });
    document.getElementById('btn-close-widget-add').addEventListener('click', () => document.getElementById('modal-widget-add').classList.add('hidden'));

    // Edit Widget Modal
    document.getElementById('btn-close-widget-edit').addEventListener('click', () => document.getElementById('modal-widget-edit').classList.add('hidden'));
    document.getElementById('btn-widget-up').addEventListener('click', () => {
      const id = document.getElementById('edit-widget-id').value;
      const idx = state.widgets.findIndex((w) => w.id === id);
      if (idx > 0) { [state.widgets[idx - 1], state.widgets[idx]] = [state.widgets[idx], state.widgets[idx - 1]]; saveState(); renderAll(); }
    });
    document.getElementById('btn-widget-down').addEventListener('click', () => {
      const id = document.getElementById('edit-widget-id').value;
      const idx = state.widgets.findIndex((w) => w.id === id);
      if (idx >= 0 && idx < state.widgets.length - 1) { [state.widgets[idx + 1], state.widgets[idx]] = [state.widgets[idx], state.widgets[idx + 1]]; saveState(); renderAll(); }
    });
    document.getElementById('btn-remove-widget').addEventListener('click', () => {
      const id = document.getElementById('edit-widget-id').value;
      state.widgets = state.widgets.filter((w) => w.id !== id);
      saveState();
      document.getElementById('modal-widget-edit').classList.add('hidden');
      renderAll();
      showToast('Widget removed');
    });
    document.getElementById('edit-widget-extra').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-open-gg-from-widget]');
      if (btn) {
        document.getElementById('modal-widget-edit').classList.add('hidden');
        openGeneralGoalModal(btn.dataset.openGgFromWidget);
      }
    });
    document.getElementById('widget-edit-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('edit-widget-id').value;
      const w = state.widgets.find((x) => x.id === id);
      if (!w) return;
      w.title = document.getElementById('edit-widget-title').value.trim() || w.title;
      w.span = Number(document.getElementById('edit-widget-span').value) || 12;
      w.config = w.config || {};
      const ewDays = document.getElementById('ew-days');
      if (ewDays) w.config.days = Number(ewDays.value);
      const ewStyle = document.getElementById('ew-style');
      if (ewStyle) w.config.style = ewStyle.value;
      const ewCat = document.getElementById('ew-cat');
      if (ewCat) w.config.category = ewCat.value;
      const ewHide = document.getElementById('ew-hide-done');
      if (ewHide) w.config.hideCompleted = ewHide.checked;

      saveState();
      document.getElementById('modal-widget-edit').classList.add('hidden');
      renderAll();
      showToast('Widget updated');
    });

    // General Goal Settings Modal
    document.getElementById('btn-close-general-modal').addEventListener('click', () => document.getElementById('modal-general-goal').classList.add('hidden'));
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
      document.getElementById('modal-general-goal').classList.add('hidden');
      renderAll();
      showToast('General goal updated');
    });

    // Goal Modal Form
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
        schedule: [...modalDays].sort(),
        isDemo: false
      };
      if (id) {
        const idx = state.goals.findIndex((g) => g.id === id);
        if (idx >= 0) state.goals[idx] = payload;
      } else state.goals.push(payload);
      saveState();
      document.getElementById('modal-goal').classList.add('hidden');
      renderAll();
      showToast(id ? 'Goal updated' : 'Goal created');
    });

    document.getElementById('btn-delete-goal').addEventListener('click', () => {
      const id = document.getElementById('goal-id').value;
      if (!id || !confirm('Delete this goal?')) return;
      state.goals = state.goals.filter((g) => g.id !== id);
      saveState();
      document.getElementById('modal-goal').classList.add('hidden');
      renderAll();
      showToast('Goal deleted');
    });

    // EOD & Day Modals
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
      renderAll(true);
    }
    document.getElementById('eod-list').addEventListener('click', (e) => handleCompactClick(e, openEodModal));
    document.getElementById('day-modal-list').addEventListener('click', (e) => handleCompactClick(e, openDayInspector));
    document.getElementById('day-modal-note').addEventListener('input', (e) => { if (e.target.dataset.dayKey) { state.notes[e.target.dataset.dayKey] = e.target.value; saveState(); } });

    document.getElementById('btn-eod-complete-all').addEventListener('click', () => {
      const today = toDateKey();
      state.goals.filter((g) => isScheduledOn(g, today)).forEach((g) => {
        if (getLogValue(today, g.id) < g.target) setLogValue(today, g.id, g.type === 'rating' ? 4 : g.target);
      });
      openEodModal();
      renderAll(true);
    });
    document.getElementById('btn-eod-finish').addEventListener('click', () => {
      state.notes[toDateKey()] = document.getElementById('eod-note').value;
      saveState();
      document.getElementById('modal-eod').classList.add('hidden');
      renderAll();
      showToast('Evening check-in saved');
    });

    document.getElementById('btn-close-goal-modal').addEventListener('click', () => document.getElementById('modal-goal').classList.add('hidden'));
    document.getElementById('btn-close-eod-modal').addEventListener('click', () => document.getElementById('modal-eod').classList.add('hidden'));
    document.getElementById('btn-close-day-modal').addEventListener('click', () => document.getElementById('modal-day').classList.add('hidden'));
    document.querySelectorAll('.modal-backdrop').forEach((bd) => bd.addEventListener('click', (e) => { if (e.target === bd) bd.classList.add('hidden'); }));

    // Settings
    document.getElementById('theme-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-theme-pick]');
      if (btn) { applyTheme(btn.dataset.themePick); renderSettingsView(); }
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
    document.getElementById('btn-export-json').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `aetherea-backup-${toDateKey()}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
    });
    document.getElementById('input-import-json').addEventListener('change', (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const imp = JSON.parse(r.result);
          if (!Array.isArray(imp.goals)) throw new Error('Invalid');
          state = { ...createDefaultState(), ...imp };
          saveState();
          applyTheme(state.theme);
          applyAnimPreset(state.animPreset);
          renderAll();
          showToast('Backup restored!');
        } catch { showToast('Invalid backup file'); }
      };
      r.readAsText(f);
      e.target.value = '';
    });
    document.getElementById('btn-clear-demo').addEventListener('click', () => {
      state.goals = state.goals.filter((g) => !g.isDemo);
      saveState();
      renderAll();
      showToast('Sample goals removed');
    });
    document.getElementById('btn-reset-all').addEventListener('click', () => {
      if (!confirm('Erase all Aetherea data on this device?')) return;
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(ACTIVE_TIMER_KEY);
      state = createDefaultState();
      state.goals = []; state.logs = {}; state.notes = {};
      saveState();
      renderAll();
      showToast('All data cleared');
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
  bindEvents();
  renderAll();
  initPwa();

  if (new URLSearchParams(window.location.search).get('eod') === '1') openEodModal();

  setInterval(() => {
    if (activeTimer && currentView === 'today') renderDashboardWidgets();
  }, 1000);

  setInterval(checkScheduledReminders, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkScheduledReminders(); });
})();