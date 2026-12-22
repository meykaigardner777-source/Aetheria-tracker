(() => {
  'use strict';

  const STORAGE_KEY = 'aetherea_v1_state';
  const ACTIVE_TIMER_KEY = 'aetherea_v1_timer';
  const FIRED_REMINDERS_KEY = 'aetherea_v1_fired';

  const THEMES = [
    { id: 'alabaster', name: 'Alabaster Light', bg: '#F7F7F5', surface: '#FFFFFF', accent: '#3B5BDB', meta: '#F7F7F5' },
    { id: 'obsidian', name: 'Obsidian Dark', bg: '#111214', surface: '#181A1D', accent: '#5C7CFA', meta: '#111214' },
    { id: 'linen', name: 'Warm Linen', bg: '#F5EFE6', surface: '#FCF9F4', accent: '#C05621', meta: '#F5EFE6' },
    { id: 'nordic', name: 'Nordic Slate', bg: '#EEF2F5', surface: '#FFFFFF', accent: '#0F766E', meta: '#EEF2F5' },
    { id: 'sage', name: 'Botanical Sage', bg: '#EFF3EF', surface: '#FAFBF9', accent: '#2D6A4F', meta: '#EFF3EF' },
    { id: 'contrast', name: 'High Contrast', bg: '#FFFFFF', surface: '#FFFFFF', accent: '#000000', meta: '#FFFFFF' }
  ];

  const COLORS = ['#3B5BDB', '#0F766E', '#C05621', '#2D6A4F', '#7C3AED', '#B91C1C', '#0369A1', '#475569'];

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

  // Local Date Helpers
  function toDateKey(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function parseDateKey(key) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function shiftDateKey(key, deltaDays) {
    const dt = parseDateKey(key);
    dt.setDate(dt.getDate() + deltaDays);
    return toDateKey(dt);
  }

  function formatReadableDate(key) {
    const today = toDateKey();
    if (key === today) return 'Today';
    if (key === shiftDateKey(today, -1)) return 'Yesterday';
    if (key === shiftDateKey(today, 1)) return 'Tomorrow';
    const dt = parseDateKey(key);
    return dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  }

  // Default Starter State
  function createDefaultState() {
    const today = toDateKey();
    const d1 = shiftDateKey(today, -1);
    const d2 = shiftDateKey(today, -2);
    const d3 = shiftDateKey(today, -3);
    return {
      version: 1,
      theme: 'alabaster',
      goals: [
        { id: 'g_deepwork', title: 'Deep Work Block', category: 'Focus', type: 'timer', target: 45, unit: 'mins', step: 15, color: '#3B5BDB', icon: 'clock', schedule: [1, 2, 3, 4, 5], isDemo: true },
        { id: 'g_water', title: 'Hydration', category: 'Health', type: 'counter', target: 8, unit: 'glasses', step: 1, color: '#0369A1', icon: 'drop', schedule: [0, 1, 2, 3, 4, 5, 6], isDemo: true },
        { id: 'g_read', title: 'Evening Reading', category: 'Learning', type: 'check', target: 1, unit: 'done', step: 1, color: '#2D6A4F', icon: 'book', schedule: [0, 1, 2, 3, 4, 5, 6], isDemo: true },
        { id: 'g_energy', title: 'Daily Focus & Energy', category: 'Mindfulness', type: 'rating', target: 5, unit: 'pts', step: 1, color: '#C05621', icon: 'sun', schedule: [0, 1, 2, 3, 4, 5, 6], isDemo: true }
      ],
      logs: {
        [d3]: { g_deepwork: 45, g_water: 8, g_read: 1, g_energy: 4 },
        [d2]: { g_deepwork: 30, g_water: 7, g_read: 1, g_energy: 5 },
        [d1]: { g_deepwork: 45, g_water: 8, g_read: 1, g_energy: 4 }
      },
      notes: {
        [d1]: 'Kept distractions out during morning sprint.'
      },
      reminders: {
        enabled: false,
        times: ['20:30', '21:30']
      }
    };
  }

  let state = loadState();
  let currentView = 'today';
  let selectedDate = toDateKey();
  let activeCategory = 'All';
  let yearlyYear = new Date().getFullYear();
  let monthlyDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  let activeTimer = loadTimer();
  let deferredInstallPrompt = null;
  let swRegistration = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const init = createDefaultState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
        return init;
      }
      const parsed = JSON.parse(raw);
      return {
        ...createDefaultState(),
        ...parsed,
        goals: Array.isArray(parsed.goals) ? parsed.goals : [],
        logs: parsed.logs || {},
        notes: parsed.notes || {},
        reminders: parsed.reminders || { enabled: false, times: ['20:30', '21:30'] }
      };
    } catch {
      return createDefaultState();
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function loadTimer() {
    try {
      const raw = localStorage.getItem(ACTIVE_TIMER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveTimer(t) {
    activeTimer = t;
    if (t) localStorage.setItem(ACTIVE_TIMER_KEY, JSON.stringify(t));
    else localStorage.removeItem(ACTIVE_TIMER_KEY);
  }

  // Goal Logic
  function isScheduledOn(goal, dateKey) {
    const dow = parseDateKey(dateKey).getDay();
    return Array.isArray(goal.schedule) ? goal.schedule.includes(dow) : true;
  }

  function getLogValue(dateKey, goalId) {
    return Number((state.logs[dateKey] && state.logs[dateKey][goalId]) || 0);
  }

  function setLogValue(dateKey, goalId, val) {
    if (!state.logs[dateKey]) state.logs[dateKey] = {};
    if (val <= 0) {
      delete state.logs[dateKey][goalId];
    } else {
      state.logs[dateKey][goalId] = Math.round(val * 10) / 10;
    }
    saveState();
  }

  function getGoalProgress(goal, dateKey) {
    let val = getLogValue(dateKey, goal.id);
    if (activeTimer && activeTimer.goalId === goal.id && activeTimer.dateKey === dateKey) {
      const elapsedMins = (Date.now() - activeTimer.startedAt) / 60000;
      val = activeTimer.baseVal + elapsedMins;
    }
    if (goal.type === 'check') {
      const done = val >= 1;
      return { val, target: 1, ratio: done ? 1 : 0, done };
    }
    if (goal.type === 'rating') {
      const done = val >= 1;
      return { val, target: 5, ratio: done ? 1 : 0, done };
    }
    const target = Math.max(1, Number(goal.target) || 1);
    const ratio = Math.min(1, val / target);
    return { val, target, ratio, done: val >= target };
  }

  function getDaySummary(dateKey, filterGoalId = 'all') {
    const goals = filterGoalId === 'all'
      ? state.goals.filter((g) => isScheduledOn(g, dateKey))
      : state.goals.filter((g) => g.id === filterGoalId);

    if (goals.length === 0) return { done: 0, total: 0, ratio: 0 };
    let ratioSum = 0;
    let doneCount = 0;
    for (const g of goals) {
      const p = getGoalProgress(g, dateKey);
      ratioSum += p.ratio;
      if (p.done) doneCount++;
    }
    return { done: doneCount, total: goals.length, ratio: ratioSum / goals.length };
  }

  function calcStreak(goal) {
    const today = toDateKey();
    let cursor = today;
    let streak = 0;
    const todayProg = getGoalProgress(goal, today);
    if (isScheduledOn(goal, today) && !todayProg.done) {
      cursor = shiftDateKey(today, -1);
    }
    for (let i = 0; i < 365; i++) {
      if (isScheduledOn(goal, cursor)) {
        if (getGoalProgress(goal, cursor).done) streak++;
        else break;
      }
      cursor = shiftDateKey(cursor, -1);
    }
    return streak;
  }

  // Theme Engine
  function applyTheme(themeId) {
    const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
    state.theme = theme.id;
    document.documentElement.setAttribute('data-theme', theme.id);
    const meta = document.getElementById('meta-theme-color');
    if (meta) meta.setAttribute('content', theme.meta);
    saveState();
  }

  function showToast(msg) {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  // Navigation
  function switchView(viewId) {
    currentView = viewId;
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${viewId}`));
    document.querySelectorAll('.nav-btn[data-view]').forEach((b) => {
      b.classList.toggle('active', b.dataset.view === viewId);
    });
    const titles = { today: 'Today', dots: 'Dot Trackers', review: 'Insights', settings: 'Themes & Setup' };
    document.getElementById('page-title').textContent = titles[viewId] || 'Aetherea';
    document.getElementById('date-nav-controls').classList.toggle('hidden', viewId !== 'today');
    renderAll();
  }

  // Renderers
  function renderAll() {
    renderTopbar();
    if (currentView === 'today') renderTodayView();
    if (currentView === 'dots') renderDotsView();
    if (currentView === 'review') renderReviewView();
    if (currentView === 'settings') renderSettingsView();
  }

  function renderTopbar() {
    document.getElementById('date-label').textContent = formatReadableDate(selectedDate);
    const todaySummary = getDaySummary(toDateKey());
    const remaining = Math.max(0, todaySummary.total - todaySummary.done);
    document.getElementById('eod-badge').textContent = remaining;
  }

  function renderTodayView() {
    const summary = getDaySummary(selectedDate);
    const pct = summary.total ? Math.round(summary.ratio * 100) : 0;
    const bestStreak = state.goals.reduce((max, g) => Math.max(max, calcStreak(g)), 0);

    // 7-day avg
    let weekSum = 0;
    let weekDays = 0;
    for (let i = 0; i < 7; i++) {
      const s = getDaySummary(shiftDateKey(toDateKey(), -i));
      if (s.total > 0) { weekSum += s.ratio; weekDays++; }
    }
    const weekPct = weekDays ? Math.round((weekSum / weekDays) * 100) : 0;

    document.getElementById('kpi-grid').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">${formatReadableDate(selectedDate)} Completion</div>
        <div class="kpi-val">${pct}%</div>
        <div class="kpi-sub">${summary.done} of ${summary.total} completed</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Best Active Streak</div>
        <div class="kpi-val">${bestStreak}d</div>
        <div class="kpi-sub">Consecutive scheduled days</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">7-Day Momentum</div>
        <div class="kpi-val">${weekPct}%</div>
        <div class="kpi-sub">Rolling weekly consistency</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Tracked Goals</div>
        <div class="kpi-val">${state.goals.length}</div>
        <div class="kpi-sub">Custom active trackers</div>
      </div>
    `;

    // EOD Banner after 6 PM if today has remaining goals
    const hr = new Date().getHours();
    const todaySum = getDaySummary(toDateKey());
    const showBanner = selectedDate === toDateKey() && hr >= 18 && todaySum.done < todaySum.total;
    const banner = document.getElementById('eod-banner');
    banner.classList.toggle('hidden', !showBanner);
    if (showBanner) {
      const left = todaySum.total - todaySum.done;
      document.getElementById('eod-banner-text').textContent = `${left} scheduled goal${left > 1 ? 's' : ''} left to log today.`;
    }

    // Category filter pills
    const cats = ['All', ...new Set(state.goals.map((g) => g.category))];
    if (!cats.includes(activeCategory)) activeCategory = 'All';
    const pillsEl = document.getElementById('category-pills');
    pillsEl.innerHTML = cats.map((c) => `<button class="pill-filter ${c === activeCategory ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('');

    // Goal Cards
    const visibleGoals = state.goals.filter((g) => activeCategory === 'All' || g.category === activeCategory);
    const listEl = document.getElementById('today-list');
    const emptyEl = document.getElementById('today-empty');

    if (visibleGoals.length === 0) {
      listEl.innerHTML = '';
      emptyEl.classList.remove('hidden');
    } else {
      emptyEl.classList.add('hidden');
      listEl.innerHTML = visibleGoals.map((g) => renderGoalCardHtml(g, selectedDate)).join('');
    }

    // Side 14-day dot preview
    renderMiniPreview();

    // Daily Note
    const noteInput = document.getElementById('daily-note-input');
    noteInput.value = state.notes[selectedDate] || '';
  }

  function renderGoalCardHtml(g, dateKey) {
    const sched = isScheduledOn(g, dateKey);
    const prog = getGoalProgress(g, dateKey);
    const streak = calcStreak(g);
    const iconSvg = ICONS[g.icon] || ICONS.target;
    const pct = Math.round(prog.ratio * 100);

    let subText = `${g.category} &bull; ${streak}d streak`;
    if (!sched) subText += ' &bull; Rest day';
    if (g.type === 'counter' || g.type === 'timer') {
      const disp = Math.round(prog.val * 10) / 10;
      subText = `${disp} / ${prog.target} ${g.unit} &bull; ${streak}d streak`;
    } else if (g.type === 'rating' && prog.val > 0) {
      subText = `Rated ${prog.val}/5 &bull; ${streak}d streak`;
    }

    let controlHtml = '';
    if (g.type === 'check') {
      controlHtml = `<button class="check-btn ${prog.done ? 'checked' : ''}" data-act="toggle" data-id="${g.id}" aria-label="Toggle ${escapeHtml(g.title)}">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg>
      </button>`;
    } else if (g.type === 'counter') {
      controlHtml = `<div class="stepper">
        <button data-act="dec" data-id="${g.id}" aria-label="Decrease">&minus;</button>
        <span class="step-val" data-act="prompt-val" data-id="${g.id}" title="Tap to type value">${prog.val}</span>
        <button data-act="inc" data-id="${g.id}" aria-label="Increase">+</button>
      </div>`;
    } else if (g.type === 'rating') {
      controlHtml = `<div class="rating-group">
        ${[1, 2, 3, 4, 5].map((n) => `<button class="rate-dot ${prog.val === n ? 'active' : ''}" data-act="rate" data-val="${n}" data-id="${g.id}">${n}</button>`).join('')}
      </div>`;
    } else if (g.type === 'timer') {
      const isRunning = activeTimer && activeTimer.goalId === g.id && activeTimer.dateKey === dateKey;
      const minsDisp = isRunning ? formatLiveTime(prog.val) : `${Math.round(prog.val)}m`;
      controlHtml = `<div class="timer-wrap">
        <button class="timer-btn ${isRunning ? 'running' : ''}" data-act="timer" data-id="${g.id}">
          ${isRunning ? 'Pause ' : 'Start '}${minsDisp}
        </button>
        <button class="icon-btn" data-act="inc" data-id="${g.id}" title="Add ${g.step}m">+${g.step}</button>
      </div>`;
    }

    return `
      <div class="goal-card ${prog.done ? 'done' : ''} ${sched ? '' : 'unscheduled'}" style="--goal-color: ${g.color}">
        <div class="goal-left">
          <div class="goal-icon">${iconSvg}</div>
          <div class="goal-meta">
            <div class="goal-title-row">
              <span class="goal-title">${escapeHtml(g.title)}</span>
            </div>
            <div class="goal-sub">${subText}</div>
            ${(g.type === 'counter' || g.type === 'timer') ? `<div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>` : ''}
          </div>
        </div>
        <div class="goal-actions">
          ${controlHtml}
          <button class="edit-dot-btn" data-act="edit" data-id="${g.id}" title="Edit goal" aria-label="Edit goal">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="6" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="18" r="1.5" fill="currentColor"/></svg>
          </button>
        </div>
      </div>
    `;
  }

  function formatLiveTime(minutesFloat) {
    const totalSec = Math.max(0, Math.floor(minutesFloat * 60));
    const m = Math.floor(totalSec / 60);
    const s = String(totalSec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function renderMiniPreview() {
    const el = document.getElementById('side-month-preview');
    if (state.goals.length === 0) {
      el.innerHTML = '<p class="muted-sm">Add goals to see your 14-day dot rhythm.</p>';
      return;
    }
    const today = toDateKey();
    const days = [];
    for (let i = 13; i >= 0; i--) days.push(shiftDateKey(today, -i));

    el.innerHTML = `<div class="mini-matrix">${state.goals.map((g) => {
      const dots = days.map((dk) => {
        const p = getGoalProgress(g, dk);
        const cls = p.done ? 'done' : p.ratio > 0 ? 'partial' : '';
        return `<span class="mini-dot ${cls}" style="--dot-color:${g.color}" title="${dk}"></span>`;
      }).join('');
      return `<div class="mini-row"><span class="mini-name">${escapeHtml(g.title)}</span><div class="mini-dots">${dots}</div></div>`;
    }).join('')}</div>`;
  }

  // Dot Trackers View (Yearly + Monthly)
  function renderDotsView() {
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
    for (let i = 0; i < padStart; i++) {
      html += `<span class="y-dot empty-pad"></span>`;
    }

    let activeDays = 0;
    let totalDays = 0;
    const cur = new Date(start);
    while (cur <= end) {
      const dk = toDateKey(cur);
      const s = getDaySummary(dk, filterGoalId);
      let lvl = 'lvl-0';
      if (s.ratio > 0 && s.ratio < 0.45) lvl = 'lvl-1';
      else if (s.ratio >= 0.45 && s.ratio < 0.99) lvl = 'lvl-2';
      else if (s.ratio >= 0.99 && s.total > 0) lvl = 'lvl-3';
      if (s.ratio > 0) activeDays++;
      totalDays++;
      const isToday = dk === today ? 'is-today' : '';
      const pct = s.total ? Math.round(s.ratio * 100) : 0;
      html += `<button class="y-dot ${lvl} ${isToday}" data-day="${dk}" title="${dk}: ${pct}% (${s.done}/${s.total})"></button>`;
      cur.setDate(cur.getDate() + 1);
    }

    grid.innerHTML = html;
    document.getElementById('yearly-summary').textContent = `${activeDays} active days logged in ${yearlyYear}`;
  }

  function renderMonthlyMatrix() {
    const y = monthlyDate.getFullYear();
    const m = monthlyDate.getMonth();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const today = toDateKey();
    document.getElementById('monthly-label').textContent = `${MONTHS_FULL[m]} ${y}`;

    const container = document.getElementById('monthly-matrix');
    if (state.goals.length === 0) {
      container.innerHTML = '<p class="muted-sm">No goals yet.</p>';
      return;
    }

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
        const cls = [
          'm-dot',
          p.done ? 'done' : p.ratio > 0 ? 'partial' : '',
          sched ? '' : 'unscheduled',
          dk === today ? 'today-col' : ''
        ].filter(Boolean).join(' ');
        tbody += `<td><button class="${cls}" style="--dot-color:${g.color}" data-dot-goal="${g.id}" data-dot-day="${dk}" title="${g.title} (${dk})"></button></td>`;
      }
      tbody += '</tr>';
    }

    container.innerHTML = `<table class="matrix-table"><thead>${thead}</thead><tbody>${tbody}</tbody></table>`;
  }

  // Review / Insights View
  function renderReviewView() {
    const today = toDateKey();
    const chartEl = document.getElementById('weekly-chart');
    let bars = '';
    for (let i = 6; i >= 0; i--) {
      const dk = shiftDateKey(today, -i);
      const s = getDaySummary(dk);
      const pct = s.total ? Math.round(s.ratio * 100) : 0;
      const dayLbl = parseDateKey(dk).toLocaleDateString(undefined, { weekday: 'short' });
      bars += `<div class="bar-col">
        <span class="bar-pct">${pct}%</span>
        <div class="bar-track"><div class="bar-fill" style="height:${pct}%"></div></div>
        <span class="bar-lbl">${dayLbl}</span>
      </div>`;
    }
    chartEl.innerHTML = bars;

    const streaksEl = document.getElementById('streaks-list');
    if (state.goals.length === 0) {
      streaksEl.innerHTML = '<p class="muted-sm">No goals added yet.</p>';
    } else {
      streaksEl.innerHTML = state.goals.map((g) => {
        const streak = calcStreak(g);
        let hit = 0;
        let schedTotal = 0;
        for (let i = 0; i < 30; i++) {
          const dk = shiftDateKey(today, -i);
          if (isScheduledOn(g, dk)) {
            schedTotal++;
            if (getGoalProgress(g, dk).done) hit++;
          }
        }
        const rate = schedTotal ? Math.round((hit / schedTotal) * 100) : 0;
        return `<div class="streak-row">
          <div>
            <strong>${escapeHtml(g.title)}</strong>
            <div class="muted-xs">${rate}% over last 30 days</div>
          </div>
          <span class="status-pill">${streak}d streak</span>
        </div>`;
      }).join('');
    }

    const notesEl = document.getElementById('notes-history');
    const entries = Object.entries(state.notes)
      .filter(([, text]) => text && text.trim())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .slice(0, 10);
    notesEl.innerHTML = entries.length
      ? entries.map(([dk, text]) => `<div class="note-item"><span class="muted-xs">${dk}</span><div>${escapeHtml(text)}</div></div>`).join('')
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

    const perm = ('Notification' in window) ? Notification.permission : 'unsupported';
    const statusPill = document.getElementById('notif-status-pill');
    if (perm === 'unsupported') statusPill.textContent = 'Unsupported';
    else if (!state.reminders.enabled) statusPill.textContent = 'Paused';
    else if (perm === 'granted') statusPill.textContent = 'Active';
    else statusPill.textContent = `Permission: ${perm}`;

    document.getElementById('notif-enabled').checked = !!state.reminders.enabled;

    const slotsEl = document.getElementById('reminder-slots');
    slotsEl.innerHTML = (state.reminders.times || []).map((tm, idx) => `
      <div class="slot-row">
        <input type="time" value="${tm}" data-slot-idx="${idx}" />
        ${state.reminders.times.length > 1 ? `<button class="btn btn-secondary btn-sm" data-del-slot="${idx}">Remove</button>` : ''}
      </div>
    `).join('');

    document.getElementById('btn-add-slot').classList.toggle('hidden', state.reminders.times.length >= 3);
  }

  // Goal Modal Logic
  let modalColor = COLORS[0];
  let modalIcon = 'target';
  let modalDays = [0, 1, 2, 3, 4, 5, 6];

  function openGoalModal(goalId = null) {
    const modal = document.getElementById('modal-goal');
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
    modal.classList.remove('hidden');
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
      `<button type="button" class="color-opt ${modalColor === c ? 'active' : ''}" style="background:${c}" data-color-opt="${c}" aria-label="Color ${c}"></button>`
    ).join('');

    document.getElementById('goal-icon-picker').innerHTML = Object.entries(ICONS).map(([key, svg]) =>
      `<button type="button" class="icon-opt ${modalIcon === key ? 'active' : ''}" data-icon-opt="${key}" aria-label="Icon ${key}">${svg}</button>`
    ).join('');
  }

  // End-of-Day Modal
  function openEodModal() {
    const today = toDateKey();
    selectedDate = today;
    const listEl = document.getElementById('eod-list');
    const scheduled = state.goals.filter((g) => isScheduledOn(g, today));

    listEl.innerHTML = scheduled.length
      ? scheduled.map((g) => renderCompactLogRow(g, today)).join('')
      : '<p class="muted-sm">No goals scheduled for today.</p>';

    document.getElementById('eod-note').value = state.notes[today] || '';
    document.getElementById('modal-eod').classList.remove('hidden');
  }

  function openDayInspector(dateKey) {
    document.getElementById('day-modal-title').textContent = `${dateKey} (${formatReadableDate(dateKey)})`;
    const listEl = document.getElementById('day-modal-list');
    listEl.innerHTML = state.goals.length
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

  // Notifications & ICS Reminder
  async function requestNotificationPermission() {
    if (!('Notification' in window)) {
      showToast('Browser notifications are not supported on this device.');
      return;
    }
    const res = await Notification.requestPermission();
    renderSettingsView();
    showToast(res === 'granted' ? 'Notifications allowed!' : `Permission: ${res}`);
  }

  async function fireAppNotification(title, body) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    try {
      if (swRegistration && swRegistration.showNotification) {
        await swRegistration.showNotification(title, {
          body,
          icon: './icons/icon-192.png',
          badge: './icons/icon-192.png',
          tag: 'aetherea-eod',
          renotify: true
        });
      } else {
        new Notification(title, { body, icon: './icons/icon-192.png' });
      }
    } catch {
      // Fallback ignored if OS blocks silent notifications
    }
  }

  function checkScheduledReminders() {
    if (!state.reminders.enabled) return;
    if (!('Notification' in window) || Notification.permission !== 'granted') return;

    const today = toDateKey();
    const summary = getDaySummary(today);
    const remaining = summary.total - summary.done;
    if (remaining <= 0) return;

    const now = new Date();
    const curMins = now.getHours() * 60 + now.getMinutes();
    let fired = {};
    try { fired = JSON.parse(localStorage.getItem(FIRED_REMINDERS_KEY) || '{}'); } catch {}

    for (const slot of state.reminders.times || []) {
      const [h, m] = slot.split(':').map(Number);
      if (Number.isNaN(h) || Number.isNaN(m)) continue;
      const slotMins = h * 60 + m;
      const key = `${today}_${slot}`;
      if (!fired[key] && curMins >= slotMins && curMins <= slotMins + 120) {
        fired[key] = true;
        localStorage.setItem(FIRED_REMINDERS_KEY, JSON.stringify(fired));
        fireAppNotification(
          'Aetherea Evening Check-In',
          `You have ${remaining} goal${remaining > 1 ? 's' : ''} left to log today. Tap to finish in seconds.`
        );
      }
    }
  }

  function downloadIcsReminder() {
    const firstSlot = (state.reminders.times && state.reminders.times[0]) || '20:30';
    const [hh, mm] = firstSlot.split(':');
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Aetherea Tracker//EN',
      'BEGIN:VEVENT',
      `UID:aetherea-eod-${Date.now()}@aetherea`,
      `DTSTART:${y}${m}${d}T${hh}${mm}00`,
      'DURATION:PT10M',
      'RRULE:FREQ=DAILY',
      'SUMMARY:Aetherea End-of-Day Check-In',
      'DESCRIPTION:Log your daily goals and dot trackers in Aetherea.',
      'BEGIN:VALARM',
      'TRIGGER:-PT0M',
      'ACTION:DISPLAY',
      'DESCRIPTION:Time for your Aetherea daily check-in',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'aetherea-evening-reminder.ics';
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('Calendar reminder downloaded');
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // Event Wiring
  function bindEvents() {
    // Nav switching
    document.querySelectorAll('.nav-btn[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });
    document.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.jump));
    });

    // Date navigation
    document.getElementById('btn-prev-day').addEventListener('click', () => {
      selectedDate = shiftDateKey(selectedDate, -1);
      renderAll();
    });
    document.getElementById('btn-next-day').addEventListener('click', () => {
      selectedDate = shiftDateKey(selectedDate, 1);
      renderAll();
    });
    document.getElementById('btn-today').addEventListener('click', () => {
      selectedDate = toDateKey();
      renderAll();
    });

    // Open New Goal modal
    ['btn-new-goal', 'btn-new-goal-side', 'mobile-add-btn', 'btn-empty-add'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', () => openGoalModal());
    });

    // Open EOD modal
    ['btn-eod-open', 'btn-eod-side', 'btn-banner-eod', 'btn-review-eod'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', openEodModal);
    });

    // Category Filter
    document.getElementById('category-pills').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      activeCategory = btn.dataset.cat;
      renderTodayView();
    });

    // Goal Card Interactions
    document.getElementById('today-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      const id = btn.dataset.id;
      const g = state.goals.find((x) => x.id === id);
      if (!g) return;

      if (act === 'edit') {
        openGoalModal(id);
        return;
      }
      if (act === 'toggle') {
        const cur = getLogValue(selectedDate, id);
        setLogValue(selectedDate, id, cur >= 1 ? 0 : 1);
      } else if (act === 'inc') {
        const cur = getLogValue(selectedDate, id);
        setLogValue(selectedDate, id, cur + (Number(g.step) || 1));
      } else if (act === 'dec') {
        const cur = getLogValue(selectedDate, id);
        setLogValue(selectedDate, id, Math.max(0, cur - (Number(g.step) || 1)));
      } else if (act === 'rate') {
        const val = Number(btn.dataset.val);
        const cur = getLogValue(selectedDate, id);
        setLogValue(selectedDate, id, cur === val ? 0 : val);
      } else if (act === 'prompt-val') {
        const cur = getLogValue(selectedDate, id);
        const input = prompt(`Enter ${g.unit} for ${g.title}:`, cur);
        if (input !== null && !Number.isNaN(Number(input))) {
          setLogValue(selectedDate, id, Math.max(0, Number(input)));
        }
      } else if (act === 'timer') {
        if (activeTimer && activeTimer.goalId === id && activeTimer.dateKey === selectedDate) {
          const elapsedMins = (Date.now() - activeTimer.startedAt) / 60000;
          setLogValue(selectedDate, id, activeTimer.baseVal + elapsedMins);
          saveTimer(null);
          showToast('Timer saved');
        } else {
          if (activeTimer) {
            const prevElapsed = (Date.now() - activeTimer.startedAt) / 60000;
            setLogValue(activeTimer.dateKey, activeTimer.goalId, activeTimer.baseVal + prevElapsed);
          }
          saveTimer({ goalId: id, dateKey: selectedDate, startedAt: Date.now(), baseVal: getLogValue(selectedDate, id) });
        }
      }
      renderAll();
    });

    // Daily Note Auto-Save
    document.getElementById('daily-note-input').addEventListener('input', (e) => {
      state.notes[selectedDate] = e.target.value;
      saveState();
      document.getElementById('daily-note-status').textContent = 'Saved';
    });

    // Dots View Controls
    document.getElementById('yearly-goal-select').addEventListener('change', (e) => {
      renderYearlyMatrix(e.target.value);
    });
    document.getElementById('btn-prev-year').addEventListener('click', () => { yearlyYear--; renderDotsView(); });
    document.getElementById('btn-next-year').addEventListener('click', () => { yearlyYear++; renderDotsView(); });
    document.getElementById('btn-prev-month').addEventListener('click', () => {
      monthlyDate = new Date(monthlyDate.getFullYear(), monthlyDate.getMonth() - 1, 1);
      renderMonthlyMatrix();
    });
    document.getElementById('btn-next-month').addEventListener('click', () => {
      monthlyDate = new Date(monthlyDate.getFullYear(), monthlyDate.getMonth() + 1, 1);
      renderMonthlyMatrix();
    });

    document.getElementById('yearly-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-day]');
      if (btn) openDayInspector(btn.dataset.day);
    });

    document.getElementById('monthly-matrix').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-dot-goal]');
      if (!btn) return;
      const goalId = btn.dataset.dotGoal;
      const dayKey = btn.dataset.dotDay;
      const g = state.goals.find((x) => x.id === goalId);
      if (!g) return;
      if (g.type === 'check') {
        const cur = getLogValue(dayKey, goalId);
        setLogValue(dayKey, goalId, cur >= 1 ? 0 : 1);
        renderMonthlyMatrix();
        renderYearlyMatrix(document.getElementById('yearly-goal-select').value);
      } else {
        openDayInspector(dayKey);
      }
    });

    // Compact Modal Logging (EOD & Day Inspector)
    function handleCompactClick(e, refreshFn) {
      const btn = e.target.closest('[data-compact-act]');
      if (!btn) return;
      const act = btn.dataset.compactAct;
      const id = btn.dataset.id;
      const dk = btn.dataset.day;
      const g = state.goals.find((x) => x.id === id);
      if (!g) return;
      const cur = getLogValue(dk, id);
      if (act === 'toggle') setLogValue(dk, id, cur >= 1 ? 0 : 1);
      if (act === 'inc') setLogValue(dk, id, cur + (Number(g.step) || 1));
      if (act === 'dec') setLogValue(dk, id, Math.max(0, cur - (Number(g.step) || 1)));
      if (act === 'rate') {
        const v = Number(btn.dataset.val);
        setLogValue(dk, id, cur === v ? 0 : v);
      }
      refreshFn(dk);
      renderAll();
    }

    document.getElementById('eod-list').addEventListener('click', (e) => handleCompactClick(e, openEodModal));
    document.getElementById('day-modal-list').addEventListener('click', (e) => handleCompactClick(e, openDayInspector));

    document.getElementById('day-modal-note').addEventListener('input', (e) => {
      const dk = e.target.dataset.dayKey;
      if (dk) { state.notes[dk] = e.target.value; saveState(); }
    });

    document.getElementById('btn-eod-complete-all').addEventListener('click', () => {
      const today = toDateKey();
      state.goals.filter((g) => isScheduledOn(g, today)).forEach((g) => {
        if (getLogValue(today, g.id) < g.target) {
          setLogValue(today, g.id, g.type === 'rating' ? 4 : g.target);
        }
      });
      openEodModal();
      renderAll();
    });

    document.getElementById('btn-eod-finish').addEventListener('click', () => {
      const today = toDateKey();
      state.notes[today] = document.getElementById('eod-note').value;
      saveState();
      document.getElementById('modal-eod').classList.add('hidden');
      renderAll();
      showToast('Evening check-in saved');
    });

    // Goal Modal Form
    document.getElementById('goal-type').addEventListener('change', toggleCounterFields);
    document.getElementById('goal-days-picker').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-day-idx]');
      if (!btn) return;
      const idx = Number(btn.dataset.dayIdx);
      if (modalDays.includes(idx)) {
        if (modalDays.length > 1) modalDays = modalDays.filter((d) => d !== idx);
      } else {
        modalDays.push(idx);
      }
      renderModalPickers();
    });
    document.getElementById('goal-color-picker').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-color-opt]');
      if (btn) { modalColor = btn.dataset.colorOpt; renderModalPickers(); }
    });
    document.getElementById('goal-icon-picker').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-icon-opt]');
      if (btn) { modalIcon = btn.dataset.iconOpt; renderModalPickers(); }
    });

    document.getElementById('goal-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('goal-id').value;
      const title = document.getElementById('goal-title').value.trim();
      if (!title) return;
      const type = document.getElementById('goal-type').value;
      const target = type === 'check' ? 1 : type === 'rating' ? 5 : Math.max(1, Number(document.getElementById('goal-target').value) || 1);
      const unit = document.getElementById('goal-unit').value.trim() || (type === 'timer' ? 'mins' : 'units');
      const step = Math.max(1, Number(document.getElementById('goal-step').value) || 1);

      const payload = {
        id: id || `g_${Date.now()}`,
        title,
        category: document.getElementById('goal-category').value,
        type,
        target,
        unit,
        step,
        color: modalColor,
        icon: modalIcon,
        schedule: [...modalDays].sort(),
        isDemo: false
      };

      if (id) {
        const idx = state.goals.findIndex((g) => g.id === id);
        if (idx >= 0) state.goals[idx] = payload;
      } else {
        state.goals.push(payload);
      }
      saveState();
      document.getElementById('modal-goal').classList.add('hidden');
      renderAll();
      showToast(id ? 'Goal updated' : 'Goal created');
    });

    document.getElementById('btn-delete-goal').addEventListener('click', () => {
      const id = document.getElementById('goal-id').value;
      if (!id || !confirm('Delete this goal and keep past notes?')) return;
      state.goals = state.goals.filter((g) => g.id !== id);
      saveState();
      document.getElementById('modal-goal').classList.add('hidden');
      renderAll();
      showToast('Goal deleted');
    });

    // Modal Closes
    document.getElementById('btn-close-goal-modal').addEventListener('click', () => document.getElementById('modal-goal').classList.add('hidden'));
    document.getElementById('btn-close-eod-modal').addEventListener('click', () => document.getElementById('modal-eod').classList.add('hidden'));
    document.getElementById('btn-close-day-modal').addEventListener('click', () => document.getElementById('modal-day').classList.add('hidden'));

    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) bd.classList.add('hidden');
      });
    });

    // Settings Events
    document.getElementById('theme-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-theme-pick]');
      if (!btn) return;
      applyTheme(btn.dataset.themePick);
      renderSettingsView();
    });

    document.getElementById('notif-enabled').addEventListener('change', async (e) => {
      state.reminders.enabled = e.target.checked;
      saveState();
      if (state.reminders.enabled && 'Notification' in window && Notification.permission === 'default') {
        await requestNotificationPermission();
      }
      renderSettingsView();
    });

    document.getElementById('reminder-slots').addEventListener('change', (e) => {
      if (e.target.dataset.slotIdx !== undefined) {
        state.reminders.times[Number(e.target.dataset.slotIdx)] = e.target.value;
        saveState();
        showToast('Reminder time updated');
      }
    });

    document.getElementById('reminder-slots').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-del-slot]');
      if (!btn) return;
      state.reminders.times.splice(Number(btn.dataset.delSlot), 1);
      saveState();
      renderSettingsView();
    });

    document.getElementById('btn-add-slot').addEventListener('click', () => {
      if (state.reminders.times.length < 3) {
        state.reminders.times.push('22:00');
        saveState();
        renderSettingsView();
      }
    });

    document.getElementById('btn-request-notif').addEventListener('click', requestNotificationPermission);
    document.getElementById('btn-test-notif').addEventListener('click', async () => {
      if ('Notification' in window && Notification.permission !== 'granted') {
        await requestNotificationPermission();
      }
      if ('Notification' in window && Notification.permission === 'granted') {
        fireAppNotification('Aetherea Test Reminder', 'Evening check-in alerts are working cleanly.');
      }
    });
    document.getElementById('btn-download-ics').addEventListener('click', downloadIcsReminder);

    // Backup & Reset
    document.getElementById('btn-export-json').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `aetherea-backup-${toDateKey()}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
    });

    document.getElementById('input-import-json').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(reader.result);
          if (!Array.isArray(imported.goals)) throw new Error('Invalid');
          state = imported;
          saveState();
          applyTheme(state.theme || 'alabaster');
          renderAll();
          showToast('Backup restored!');
        } catch {
          showToast('Invalid backup file');
        }
      };
      reader.readAsText(file);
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
      state = { version: 1, theme: state.theme, goals: [], logs: {}, notes: {}, reminders: { enabled: false, times: ['20:30'] } };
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

  // PWA & Live Tickers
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
      } catch (err) {
        console.warn('SW registration skipped:', err);
      }
    }
  }

  // Boot
  applyTheme(state.theme);
  bindEvents();
  renderAll();
  initPwa();

  if (new URLSearchParams(window.location.search).get('eod') === '1') {
    openEodModal();
  }

  setInterval(() => {
    if (activeTimer && currentView === 'today') renderTodayView();
  }, 1000);

  setInterval(checkScheduledReminders, 20000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkScheduledReminders();
  });
})();