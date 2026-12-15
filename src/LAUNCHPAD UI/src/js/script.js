(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[c]));

  const KEY = 'launchpad.v2';
  const DEFAULT_OWM_KEY = 'e72f6305bc07764fbc3ea412f4dc598f';

  const dkey = (offset = 0) => {
    const d = new Date();
    d.setDate(d.getDate() - offset);
    return d.toLocaleDateString('en-CA');
  };
  const today = () => dkey(0);

  const WIDGETS = [
    ['tasks', 'Tasks'],
    ['weather', 'Weather'],
    ['pomodoro', 'Focus Timer'],
    ['calendar', 'Calendar'],
    ['habits', 'Habits'],
    ['goals', 'Daily Goals'],
    ['notes', 'Notes'],
    ['dev', 'Developer Stats'],
    ['quote', 'Daily Quote'],
    ['time', 'Header Clock'],
  ];

  const THEMES = [
    ['auto', 'Auto (Device)', 'Light → Glass · Dark → Neon', 'linear-gradient(135deg,#2a45ff,#c6ff3d)', 'linear-gradient(135deg,#e8ebef 50%,#040404 50%)'],
    ['horizon', 'Horizon', 'Follows the sun', '#ffd9a0', 'linear-gradient(160deg,#1d3f78,#e0703c)'],
    ['aurora', 'Aurora', 'Northern green', '#62f0b4', 'linear-gradient(135deg,#07110e,#0b4a36)'],
    ['cyber', 'Cyberpunk', 'Hot pink grid', '#ff3d8b', 'linear-gradient(135deg,#0b0610,#4a1366)'],
    ['glass', 'Minimal Glass', 'Frosted daylight', '#2a45ff', 'linear-gradient(135deg,#e8ebef,#b9c8ff)'],
    ['neon', 'Neon Dark', 'Black + lime', '#c6ff3d', 'linear-gradient(135deg,#040404,#182400)'],
  ];

  const ENG = {
    g: ['Google', 'https://www.google.com/search?q='],
    d: ['DuckDuckGo', 'https://duckduckgo.com/?q='],
    y: ['YouTube', 'https://www.youtube.com/results?search_query='],
    h: ['GitHub', 'https://github.com/search?q='],
  };

  const ENG_LOGO = {
    g: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09a7 7 0 0 1 0-4.18V7.07H2.18A11 11 0 0 0 2.18 16.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>',
    d: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#DE5833"/><path fill="#FFF" d="M15.4 10.6c-.2-2.5-1.6-4.2-3.6-4.2-2.1 0-3.5 1.8-3.5 4.2 0 1.4.4 2.7 1 3.6l-.5 2.4h5.6l-.3-2.1c.9-.9 1.4-2.3 1.3-3.9z"/><path fill="#FFB800" d="M15 11.4c1.3.1 2.7.5 2.9 1.2.2.7-1.1 1.2-2.6 1.2-.8 0-1.4-.2-1.7-.5.3-.7.8-1.4 1.4-1.9z"/><circle cx="11.2" cy="9.4" r=".85" fill="#1E293B"/><circle cx="13.7" cy="9.4" r=".75" fill="#1E293B"/><path fill="#47A83B" d="M9.7 15.8l2.2.9 2.2-.9v1.9l-2.2-.9-2.2.9z"/></svg>',
    y: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="4.5" width="21" height="15" rx="4.2" fill="#FF0000"/><path fill="#FFF" d="M10 9.1l5.6 2.9L10 14.9z"/></svg>',
    h: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.8A10.2 10.2 0 0 0 8.8 21.7c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.6 1 1.6 1 .9 1.6 2.4 1.1 3 .8.1-.7.4-1.1.7-1.4-2.3-.3-4.7-1.1-4.7-5 0-1.1.4-2 1-2.7-.1-.3-.5-1.3.1-2.7 0 0 .9-.3 2.8 1a9.6 9.6 0 0 1 5.1 0c1.9-1.3 2.8-1 2.8-1 .6 1.4.2 2.4.1 2.7.7.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.7 5 .4.3.7 1 .7 2v2.9c0 .3.2.6.7.5A10.2 10.2 0 0 0 12 1.8z"/></svg>',
    w: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.5"/><path fill="currentColor" d="M6.4 8.2h2.2v.5c-.5.1-.6.2-.4.7l2 5.2 1.3-3.1-.9-2.1c-.2-.5-.4-.6-.8-.7v-.5h2.5v.5c-.4.1-.5.2-.3.7l.7 1.7.7-1.7c.2-.5.1-.6-.3-.7v-.5h1.9v.5c-.4.1-.6.2-.8.7l-.9 2.2 1.2 3 2-5.2c.2-.5.1-.6-.4-.7v-.5h1.9v.5c-.5.1-.7.3-.9.9l-2.6 6.6h-.5l-1.4-3.4-1.5 3.4h-.5L7.3 9.1c-.2-.6-.4-.8-.9-.9z"/></svg>',
    m: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#1A73E8" d="M12 2a7 7 0 0 0-5.4 2.6l3.3 2.8A3 3 0 0 1 14.9 8l3.2-2.7A7 7 0 0 0 12 2z"/><path fill="#EA4335" d="M6.6 4.6A7 7 0 0 0 5 9c0 1.4.4 2.7 1.1 3.8l3.8-4.5z"/><path fill="#FBBC05" d="M12 12a3 3 0 0 1-2.1-5.1L6.1 12.8c.9 1.4 2.1 2.8 3.2 4.3l3.6-4.3a3 3 0 0 1-.9.2z"/><path fill="#34A853" d="M12 22c.8-1.5 4.4-5.7 5.9-9.2.6-1.2.9-2.5.9-3.8 0-1.4-.4-2.7-1.1-3.7L9.3 17.1c1 1.4 2 2.9 2.7 4.9z"/></svg>',
  };

  const QUOTES = [
    ['Simplicity is prerequisite for reliability.', 'Edsger W. Dijkstra'],
    ['Make it work, make it right, make it fast.', 'Kent Beck'],
    ['The best way to predict the future is to invent it.', 'Alan Kay'],
    ['Programs must be written for people to read, and only incidentally for machines to execute.', 'Harold Abelson'],
    ['We are what we repeatedly do. Excellence, then, is not an act but a habit.', 'Will Durant'],
    ['Premature optimization is the root of all evil.', 'Donald Knuth'],
    ['First, solve the problem. Then, write the code.', 'John Johnson'],
    ['Slow is smooth, smooth is fast.', 'Proverb'],
    ['Well begun is half done.', 'Proverb'],
    ['Any fool can write code that a computer can understand. Good programmers write code that humans can understand.', 'Martin Fowler'],
  ];

  const DEF = {
    setup: false,
    name: '',
    gh: '',
    lc: '',
    theme: 'auto',
    v: 6,
    intro: 'auto',
    gs: {},
    gsHide: false,
    wide: {},
    icons: {},
    mute: false,
    tune: 'chime',
    seeded: false,
    habits: [],
    h24: false,
    f: false,
    eng: 'g',
    owmKey: DEFAULT_OWM_KEY,
    city: { n: 'Kolkata', lat: 22.5726, lon: 88.3639, country: 'IN' },
    recentCities: [],
    widgets: WIDGETS.map(([id]) => ({ id, on: id !== 'quote' && id !== 'dev' })),
    tasks: [],
    filter: 'all',
    notes: '',
    goals: { d: today(), items: [] },
    qi: null,
    qd: '',
    apps: [
      ['YouTube', 'https://youtube.com'],
      ['GitHub', 'https://github.com'],
      ['LinkedIn', 'https://linkedin.com'],
      ['X', 'https://x.com'],
      ['Stack Overflow', 'https://stackoverflow.com'],
      ['CodePen', 'https://codepen.io'],
    ],
    pomo: { mode: 'focus', end: 0, left: 1500, done: 0, min: 0, d: today(), len: 25, intent: '' },
    hist: {},
    recent: [],
  };

  let S;
  try {
    S = { ...DEF, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch (e) {
    S = { ...DEF };
  }

  if (!S.city || typeof S.city.lat !== 'number' || typeof S.city.lon !== 'number') {
    S.city = { ...DEF.city };
  }
  if (!S.owmKey) S.owmKey = DEFAULT_OWM_KEY;
  if (!Array.isArray(S.recentCities)) S.recentCities = [];
  if (!Array.isArray(S.widgets)) S.widgets = [...DEF.widgets];
  if (!S.wide || typeof S.wide !== 'object') S.wide = {};
  if (!S.icons || typeof S.icons !== 'object') S.icons = {};
  if (!S.gs || typeof S.gs !== 'object') S.gs = {};
  if ((S.v || 0) < 3) {
    S.theme = 'horizon';
    S.v = 3;
  }
  if ((S.v || 0) < 4) {
    S.widgets = WIDGETS.map(([id]) => ({
      id,
      on: !(id === 'quote' || (id === 'dev' && !(S.gh || S.lc))),
    }));
    S.v = 4;
  }
  if ((S.v || 0) < 5) {
    if (S.intro === 'full') S.intro = 'auto';
    if (S.setup) S.gsHide = true;
    S.v = 5;
  }
  if ((S.v || 0) < 6) {
    S.theme = 'auto';
    S.v = 6;
  }
  WIDGETS.forEach(([id]) => {
    if (!S.widgets.find((w) => w.id === id)) S.widgets.push({ id, on: true });
  });

  const GS = [
    ['task', 'Add a task'],
    ['search', 'Run a search'],
    ['focus', 'Try Focus mode'],
    ['theme', 'Pick a theme'],
    ['app', 'Add a quick app'],
  ];

  function mark(k) {
    if (S.gs && S.gs[k]) return;
    S.gs = S.gs || {};
    S.gs[k] = 1;
    save();
    renderGS();
  }

  function renderGS() {
    const el = document.getElementById('gs');
    if (!el) return;
    const n = GS.filter((g) => S.gs[g[0]]).length;
    if (S.gsHide) {
      el.innerHTML = '';
      return;
    }
    if (n === GS.length) {
      el.innerHTML = `<div class="gs done"><span class="eyebrow">All set. You know your way around.</span></div>`;
      setTimeout(() => {
        S.gsHide = true;
        save();
        const cur = document.getElementById('gs');
        if (cur) cur.innerHTML = '';
      }, 3200);
      return;
    }
    el.innerHTML = `<div class="gs"><span class="eyebrow">Get started ${n}/${GS.length}</span><div class="gsb"><i style="width:${(n / GS.length) * 100}%"></i></div>${GS.map(
      (g) => `<button class="chip ${S.gs[g[0]] ? 'on' : ''}" data-gs="${g[0]}">${S.gs[g[0]] ? '✓ ' : ''}${g[1]}</button>`
    ).join('')}<button class="ibtn" data-gsx aria-label="Dismiss" style="width:28px;height:28px;margin-left:auto">✕</button></div>`;
    el.onclick = (e) => {
      if (e.target.closest('[data-gsx]')) {
        S.gsHide = true;
        save();
        el.innerHTML = '';
        return;
      }
      const b = e.target.closest('[data-gs]');
      if (!b) return;
      const k = b.dataset.gs;
      if (k === 'task') $('#tf input')?.focus();
      else if (k === 'search') $('#q')?.focus();
      else if (k === 'focus') openFocus();
      else if (k === 'theme') openSettings();
      else if (k === 'app') $('#aa')?.click();
    };
  }

  const getCache = (k, ttlMs) => {
    try {
      const raw = sessionStorage.getItem(k);
      if (!raw) return null;
      const { d, t } = JSON.parse(raw);
      if (Date.now() - t > ttlMs) {
        sessionStorage.removeItem(k);
        return null;
      }
      return d;
    } catch (e) {
      return null;
    }
  };

  const setCache = (k, d) => {
    try {
      sessionStorage.setItem(k, JSON.stringify({ d, t: Date.now() }));
    } catch (e) {}
  };

  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
    updateSub();
  };

  const toast = (m) => {
    const t = $('#toast');
    if (!t) return;
    t.textContent = m;
    t.classList.add('on');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => t.classList.remove('on'), 2400);
  };

  const I = {
    gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    left: '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
    right: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
    ref: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
    edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg>',
  };

  const LOGO =
    '<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="var(--acc)"/><path d="M9 23l3-9 9-3-3 9z" fill="var(--accink)"/><path d="M12 14l6 6" stroke="var(--acc)" stroke-width="1.6"/></svg>';

  const app = $('#app');
  const _fetch = window.fetch.bind(window);
  let pend = 0;
  window.fetch = (...a) => {
    pend++;
    document.body.classList.add('busy');
    return _fetch(...a).finally(() => {
      if (--pend <= 0) {
        pend = 0;
        document.body.classList.remove('busy');
      }
    });
  };

  /* ---------------- Horizon dynamic sky ---------------- */
  const SKY = [
    [0, '#04060e', '#0a1126', '#b8c6ff'],
    [4.5, '#0d1030', '#2a2052', '#c9b8ff'],
    [6, '#22224d', '#834052', '#ffc4a8'],
    [8, '#1a3a5a', '#684c35', '#ffe3b0'],
    [12, '#0a3659', '#23556e', '#fff0c2'],
    [16, '#112e58', '#35536b', '#ffeab0'],
    [18, '#2c2051', '#894425', '#ffc98a'],
    [19.5, '#161638', '#4b2756', '#ffb99a'],
    [21, '#080b1c', '#141a38', '#c4cffa'],
    [24, '#04060e', '#0a1126', '#b8c6ff'],
  ];

  const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) =>
    '#' +
    hx(a)
      .map((v, i) => Math.round(v + (hx(b)[i] - v) * t).toString(16).padStart(2, '0'))
      .join('');

  const darkMQ = matchMedia('(prefers-color-scheme: dark)');
  const resolveTheme = (t = S.theme) => (t === 'auto' ? (darkMQ.matches ? 'neon' : 'glass') : t);

  function sky() {
    const b = document.body.style;
    const props = ['--skyg', '--bg', '--acc', '--stars'];
    if (resolveTheme() !== 'horizon') {
      props.forEach((p) => b.removeProperty(p));
      return;
    }
    const d = new Date();
    const h = d.getHours() + d.getMinutes() / 60;
    let i = 0;
    while (i + 1 < SKY.length - 1 && SKY[i + 1][0] <= h) i++;
    const A = SKY[i];
    const B = SKY[i + 1];
    const t = (h - A[0]) / (B[0] - A[0]);
    const c1 = mix(A[1], B[1], t);
    const c2 = mix(A[2], B[2], t);
    b.setProperty('--skyg', `linear-gradient(180deg,${c1} 0%,${c2} 125%) fixed`);
    b.setProperty('--bg', c1);
    b.setProperty('--acc', mix(A[3], B[3], t));
    b.setProperty(
      '--stars',
      h < 5 ? 1 : h < 7 ? Math.max(0, (7 - h) / 2) : h > 20 ? 1 : h > 18 ? (h - 18) / 2 : 0
    );
  }
  setInterval(sky, 60000);

  const applyTheme = () => {
    document.body.dataset.theme = resolveTheme();
    sky();
  };
  darkMQ.addEventListener('change', () => {
    if (S.theme === 'auto') applyTheme();
  });

  let lastPt = { x: innerWidth / 2, y: innerHeight / 2 };
  addEventListener('pointerdown', (e) => {
    lastPt = { x: e.clientX, y: e.clientY };
  }, true);

  const setTheme = (t, after) => {
    if (t === S.theme) return;
    S.theme = t;
    save();
    mark('theme');
    const go = () => {
      applyTheme();
      after && after();
    };
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
      document.documentElement.style.setProperty('--tx', lastPt.x + 'px');
      document.documentElement.style.setProperty('--ty', lastPt.y + 'px');
      document.startViewTransition(go);
    } else {
      go();
    }
  };

  /* ---------------- Onboarding ---------------- */
  let step = 0;
  let quiet = false;

  const dragList = (root, onMove) => {
    let from = null;
    $$('[data-id]', root).forEach((li) => {
      li.draggable = true;
      li.ondragstart = (e) => {
        from = li.dataset.id;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', from);
      };
      li.ondragover = (e) => {
        e.preventDefault();
        li.classList.add('over');
      };
      li.ondragleave = () => li.classList.remove('over');
      li.ondrop = (e) => {
        e.preventDefault();
        li.classList.remove('over');
        if (from && from !== li.dataset.id) onMove(from, li.dataset.id);
      };
    });
  };

  const moveW = (a, b) => {
    const i = S.widgets.findIndex((w) => w.id === a);
    const [w] = S.widgets.splice(i, 1);
    S.widgets.splice(S.widgets.findIndex((x) => x.id === b), 0, w);
    save();
  };

  const themeHTML = () =>
    `<div class="themes">${THEMES.map(
      (t) =>
        `<button class="th ${S.theme === t[0] ? 'on' : ''}" data-th="${t[0]}"><i style="background:${t[4]};--c:${t[3]}"></i><span>${t[1]}</span><em>${t[2]}</em></button>`
    ).join('')}</div>`;

  const widgetsHTML = () =>
    `<ul class="wl">${S.widgets
      .filter((w) => w.id !== 'time')
      .map(
        (w) =>
          `<li data-id="${w.id}"><span class="grip" aria-hidden="true">⋮⋮</span><span>${WIDGETS.find((x) => x[0] === w.id)[1]}</span><input type="checkbox" class="sw" aria-label="Toggle ${w.id}" data-w="${w.id}" ${w.on ? 'checked' : ''}></li>`
      )
      .join('')}</ul>`;

  const wireTheme = (root, after) =>
    $$('[data-th]', root).forEach((b) => {
      b.onclick = () => setTheme(b.dataset.th, after);
    });

  const wireWidgets = (root, after) => {
    $$('[data-w]', root).forEach((c) => {
      c.onchange = () => {
        S.widgets.find((w) => w.id === c.dataset.w).on = c.checked;
        save();
        after && after(true);
      };
    });
    dragList(root, (a, b) => {
      moveW(a, b);
      after && after(false);
    });
  };

  const preview = () => {
    const on = (id) => S.widgets.find((w) => w.id === id)?.on;
    const d = new Date();
    return `<div class="prev"><div class="bar2"><i></i><i></i><i></i></div><h3>Hello, <span>${esc(
      S.name || 'Developer'
    )}</span></h3><div class="pg2">
      ${on('time') ? `<div><span class="eyebrow">Local</span><b>${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: !S.h24 })}</b></div>` : ''}
      ${on('weather') ? `<div><span class="eyebrow">Weather</span><b>${esc(S.city.n)}</b></div>` : ''}
      ${on('tasks') ? `<div class="w2"><span class="eyebrow">Tasks</span><p style="margin-top:6px">Ship the thing</p></div>` : ''}
      ${on('pomodoro') ? `<div><span class="eyebrow">Focus</span><b>${S.pomo.len || 25}:00</b></div>` : ''}
      ${on('calendar') ? `<div><span class="eyebrow">Date</span><b>${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}</b></div>` : ''}
      ${on('habits') ? `<div><span class="eyebrow">Habits</span><b>7d streak</b></div>` : ''}
      ${on('goals') ? `<div><span class="eyebrow">Goals</span><b>0/3</b></div>` : ''}
      ${on('dev') ? `<div><span class="eyebrow">Developer</span><b>${esc(S.gh ? '@' + S.gh : 'Stats')}</b></div>` : ''}
      ${on('quote') ? `<div class="w2"><span class="eyebrow">Quote</span></div>` : ''}
      ${on('notes') ? `<div class="w2"><span class="eyebrow">Notes</span></div>` : ''}
    </div></div>`;
  };

  function renderSetup() {
    applyTheme();
    const T = [
      [
        'Identity',
        'How should LaunchPad call you?',
        'Your name and public profiles personalise the greeting and the developer stats widget. Everything stays in this browser.',
      ],
      [
        'Appearance',
        'Choose a look for your desk.',
        'Each theme restyles every surface at once. You can switch any time with the command bar.',
      ],
      [
        'Widgets',
        'Decide what stays on your desk.',
        'Toggle what you need and drag to set the order. You can change this later in Settings.',
      ],
    ][step];

    let body = '';
    if (step === 0) {
      body = `<label class="f"><span class="eyebrow">Your name</span><input type="text" id="n" placeholder="Developer" value="${esc(S.name)}" autocomplete="off"></label>
        <label class="f"><span class="eyebrow">GitHub username</span><input type="text" id="g" placeholder="octocat" value="${esc(S.gh)}" autocomplete="off"></label>
        <label class="f"><span class="eyebrow">LeetCode username · optional</span><input type="text" id="l" placeholder="your-username" value="${esc(S.lc)}" autocomplete="off"></label>`;
    } else if (step === 1) {
      body = themeHTML();
    } else if (step === 2) {
      body = widgetsHTML();
    }

    app.innerHTML = `<div class="setup ${quiet ? 'quiet' : ''}"><section>
      <div class="steps">${[0, 1, 2].map((i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>
      <div class="brand" style="margin-bottom:36px">${LOGO}LaunchPad</div>
      <span class="eyebrow">Step ${step + 1} of 3 · ${T[0]}</span><h1>${T[1]}</h1><p class="lead">${T[2]}</p>${body}
      <div class="nav"><div class="row">${step ? `<button class="btn" id="back">Back</button>` : ''}<button class="btn" id="skip" style="border-color:transparent;color:var(--mute)">Skip setup</button></div>
      <button class="btn pri" id="next">${step === 2 ? 'Open my desk' : 'Continue'} ${I.arrow}</button></div></section>
      <aside aria-label="Live preview">${preview()}</aside></div>`;

    const rerender = () => {
      const y = scrollY;
      quiet = true;
      renderSetup();
      quiet = false;
      scrollTo(0, y);
    };

    if (step === 0) {
      const f = () => {
        S.name = $('#n').value.trim();
        S.gh = $('#g').value.trim().replace(/^@/, '');
        S.lc = $('#l').value.trim();
        save();
        $('aside').innerHTML = preview();
      };
      ['n', 'g', 'l'].forEach((i) => {
        $('#' + i).oninput = f;
      });
      $('#n').focus();
      $$('input', app).forEach((i) => {
        i.onkeydown = (e) => {
          if (e.key === 'Enter') $('#next').click();
        };
      });
    }
    if (step === 1) wireTheme(app, rerender);
    if (step === 2) {
      wireWidgets(app, (toggleOnly) => {
        if (toggleOnly) $('aside').innerHTML = preview();
        else rerender();
      });
    }

    $('#next').onclick = () => {
      if (step < 2) {
        step++;
        renderSetup();
      } else {
        finish();
      }
    };
    const bk = $('#back');
    if (bk) {
      bk.onclick = () => {
        step--;
        renderSetup();
      };
    }
    $('#skip').onclick = finish;
  }

  function finish() {
    if (!S.seeded && !S.tasks.length) {
      S.seeded = true;
      S.tasks = [
        { id: 1, t: 'Press / and type “+ call mum” to add a task fast', d: false, p: true },
        { id: 2, t: 'Pin a task with its star', d: false },
      ];
      S.habits = [{ id: 3, n: 'Drink water', days: {} }];
      S.goals = { d: today(), items: [{ id: 4, t: 'Finish one important thing', d: false }] };
      if (!S.notes) S.notes = 'Welcome to LaunchPad.\n\nThis note saves as you type.\n';
    }
    if (S.gh || S.lc) {
      const d = S.widgets.find((w) => w.id === 'dev');
      if (d) d.on = true;
    }
    S.setup = true;
    save();
    renderDash();
  }

  /* ---------------- Dashboard ---------------- */
  const greeting = () => {
    const h = new Date().getHours();
    return h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 21 ? 'Good evening' : 'Good night';
  };

  const W = {};
  const ICO = {
    tasks: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    weather: '<path d="M7 18h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.4 1.5A3.3 3.3 0 0 0 7 18z"/>',
    pomodoro: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 3h6"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    habits: '<path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M20 4v5h-5M4 20v-5h5"/>',
    goals: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>',
    notes: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    dev: '<path d="M9 8l-5 4 5 4M15 8l5 4-5 4"/>',
    quote: '<path d="M5 17c0-4 1-7 4-9M13 17c0-4 1-7 4-9"/>',
  };

  function burst(x, y, n = 14) {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.className = 'pt';
      p.style.cssText = `left:${x}px;top:${y}px;background:${i % 3 ? 'var(--acc)' : 'var(--ink)'}`;
      document.body.appendChild(p);
      const a = Math.random() * 6.28;
      const d = 24 + Math.random() * (n > 20 ? 120 : 50);
      p.animate(
        [
          { transform: 'translate(0,0) scale(1)', opacity: 1 },
          { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 20}px) scale(0)`, opacity: 0 },
        ],
        { duration: 600 + Math.random() * 400, easing: 'cubic-bezier(.2,.8,.2,1)' }
      ).onfinish = () => p.remove();
    }
  }

  const burstEl = (el, n) => {
    const r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, n);
  };

  const setChip = (el, t) => {
    if (!el) return;
    if (el.textContent !== t) {
      el.textContent = t;
      el.classList.remove('bump');
      void el.offsetWidth;
      el.classList.add('bump');
    }
  };

  const cardShell = (id, title, acts, inner, cls = '') =>
    `<section class="card ${cls} ${S.wide && S.wide[id] ? 'wide' : ''}" data-id="${id}" aria-label="${title}"><div class="ch" draggable="true"><span class="ct"><svg viewBox="0 0 24 24">${ICO[id] || ''}</svg><span class="eyebrow">${title}</span></span><div class="acts">${acts || ''}<button class="ibtn xw" data-xw aria-label="Make wider or narrower" title="Wider / narrower"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6"/></svg></button></div></div>${inner}</section>`;

  const sub = () => {
    const o = S.tasks.filter((t) => !t.d).length;
    const dn = S.tasks.filter((t) => t.d && t.dt === today()).length;
    return `${o ? o + (o === 1 ? ' task' : ' tasks') + ' waiting' : 'Nothing waiting'}${dn ? ' · ' + dn + ' done today' : ''} · ${S.pomo.done} focus ${S.pomo.done === 1 ? 'session' : 'sessions'}`;
  };

  function updateSub() {
    const e = document.getElementById('sub');
    if (e) e.textContent = sub();
  }

  const splitWords = (t, start = 0) =>
    t
      .split(' ')
      .map((w, i) => `<span class="w" style="--i:${start + i}">${w}</span>`)
      .join(' ');

  let first = true;

  const engBtnHTML = (id) =>
    `<span class="eng-ico">${ENG_LOGO[id] || ''}</span><span class="eng-name">${esc(ENG[id][0])}</span>`;

  function renderDash() {
    applyTheme();
    first = true;
    const nm = esc(S.name || 'Developer');
    app.innerHTML = `<div class="shell"><header class="top"><div class="brand">${LOGO}<span class="bn">LaunchPad</span></div><div id="ht"></div><span class="sp"></span><div class="pill"><button class="ibtn" id="hp" title="Shortcuts (?)" aria-label="Shortcuts"><b style="font:600 15px var(--f)">?</b></button><button class="ibtn" id="fm" title="Focus mode (F)"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/></svg><span class="lb">Focus</span></button><button class="ibtn" id="cmdk" title="Command bar (Ctrl/⌘ K)">${I.search}<span class="kbd">⌘K</span></button><button class="ibtn" id="set" aria-label="Settings" title="Settings">${I.gear}</button></div></header>
      <div class="scroll"><div class="hero"><div class="hl2"><h1>${splitWords(greeting() + ',', 0)} <span class="nm">${splitWords(nm + '.', 3)}</span></h1><p class="sub" id="sub">${sub()}</p></div>
        <div class="swrap"><div class="sbox"><button class="eng" id="eng" title="Tab switches search engine" aria-label="Search engine: ${esc(ENG[S.eng][0])}">${engBtnHTML(S.eng)}</button><input id="q" type="text" autocomplete="off" spellcheck="false" placeholder="Search or type > for commands" aria-label="Search"><span class="kbd">/</span><button class="ibtn" id="go" aria-label="Search" style="background:var(--acc);color:var(--accink)">${I.arrow}</button></div><div id="sug"></div></div></div>
      <div id="gs"></div><main class="grid" id="grid"></main></div>
      <nav class="dock" id="apps" aria-label="Quick apps"></nav></div>`;

    $('#set').onclick = openSettings;
    $('#fm').onclick = openFocus;
    $('#hp').onclick = shortcuts;
    $('#cmdk').onclick = () => {
      const q = $('#q');
      q.focus();
      q.value = '>';
      q.dispatchEvent(new Event('input'));
    };

    buildGrid();
    renderApps();
    wireSearch();
    renderGS();
    setTimeout(() => recap(false), 1800);

    const hints = [
      'Search or type > for commands',
      'Try: + buy milk (adds a task)',
      'Try: 25 * 4 or 100 f to c',
      'Try: > weather (search location)',
      'Tab switches search engine',
    ];
    let hi = 0;
    clearInterval(window._hint);
    window._hint = setInterval(() => {
      const q = $('#q');
      if (q && document.activeElement !== q) {
        hi = (hi + 1) % hints.length;
        q.placeholder = hints[hi];
      }
    }, 3800);

    requestAnimationFrame(() => {
      first = false;
    });
  }

  const PRESETS = {
    work: ['tasks', 'weather', 'pomodoro', 'calendar', 'habits', 'goals', 'notes'],
    calm: ['weather', 'notes', 'quote', 'calendar'],
    focus: ['tasks', 'pomodoro', 'goals', 'habits', 'notes'],
  };

  function applyPreset(k) {
    const ids = PRESETS[k];
    S.widgets = [
      ...ids.map((id) => ({ id, on: true })),
      ...S.widgets.filter((w) => !ids.includes(w.id)).map((w) => ({ id: w.id, on: w.id === 'time' })),
    ];
    save();
    buildGrid();
    toast('Layout: ' + k[0].toUpperCase() + k.slice(1));
  }

  function recap(force) {
    const d = today();
    const h = new Date().getHours();
    if (!force && (h < 18 || S.recapDay === d || $('#modal') || $('#intro') || $('.focus'))) return;
    const done = S.tasks.filter((t) => t.dt === d).length;
    const goals = S.goals.items.filter((g) => g.d).length;
    const hab = S.habits.filter((x) => x.days[dkey(0)]).length;
    const ses = S.pomo.done;
    const min = S.pomo.min || 0;
    if (!force && !(done + goals + hab + ses)) return;
    S.recapDay = d;
    save();
    const line =
      done + goals + hab + ses === 0
        ? 'A quiet day. Tomorrow is a fresh page.'
        : ses >= 4
          ? 'Deep work day. Properly earned rest.'
          : done >= 3
            ? 'Solid progress. Close the laptop guilt-free.'
            : 'Every bit counts. Nice work.';
    modal(
      `<span class="eyebrow">Day recap</span><h2 style="margin:8px 0 4px">${greeting()}, ${esc(
        S.name || 'Developer'
      )}.</h2><p class="mute" style="margin-bottom:18px">${line}</p><div class="fstats" style="margin:0 0 18px"><div><b>${done}</b><span>Tasks done</span></div><div><b>${ses}</b><span>Focus sessions</span></div><div><b>${min}m</b><span>Focused</span></div><div><b>${goals}</b><span>Goals hit</span></div><div><b>${hab}</b><span>Habits ticked</span></div></div><div class="row" style="justify-content:flex-end"><button class="btn pri" data-close>Nice</button></div>`
    );
  }

  function shortcuts() {
    modal(
      `<h2>Keyboard shortcuts</h2><div class="kbl">${[
        ['/', 'Focus search'],
        ['⌘ / Ctrl K', 'Command bar'],
        ['>', 'Commands in search'],
        ['+ text', 'Add a task from search'],
        ['Tab', 'Switch search engine'],
        ['F', 'Focus mode'],
        ['Esc', 'Close anything'],
        ['?', 'This list'],
      ]
        .map((k) => `<span class="kbd" style="justify-self:start">${k[0]}</span><span>${k[1]}</span>`)
        .join('')}</div><div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn pri" data-close>Got it</button></div>`
    );
  }

  function buildGrid() {
    Object.values(W).forEach((w) => w.stop && w.stop());
    const g = $('#grid');
    if (!g) return;
    const act = S.widgets.filter((w) => w.on && w.id !== 'time');
    const ht = $('#ht');
    if (ht) {
      const timeCfg = S.widgets.find((w) => w.id === 'time');
      if (!timeCfg || timeCfg.on) {
        ht.innerHTML = W.time.html();
        W.time.mount(ht);
      } else {
        ht.innerHTML = '';
      }
    }

    if (!act.length) {
      g.innerHTML = `<div class="empty" style="grid-column:1/-1">No widgets on. Turn some on in Settings.</div>`;
      return;
    }

    g.innerHTML = act.map((w) => W[w.id].html()).join('');
    if (first) {
      $$('.card', g).forEach((c, i) => {
        c.classList.add('enter');
        c.style.setProperty('--i', i);
      });
    }
    act.forEach((w) => W[w.id].mount && W[w.id].mount($(`[data-id="${w.id}"]`, g)));

    const io = new IntersectionObserver(
      (es) => {
        let k = 0;
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.style.setProperty('--d', k++ * 90 + 'ms');
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.06 }
    );
    $$('.card.enter', g).forEach((c) => io.observe(c));
    setTimeout(() => $$('.card.enter:not(.in)', g).forEach((c) => c.classList.add('in')), 1200);

    dragList(g, (a, b) => {
      moveW(a, b);
      buildGrid();
    });

    g.onclick = (e) => {
      const b = e.target.closest('[data-xw]');
      if (!b) return;
      const c = b.closest('.card');
      S.wide = S.wide || {};
      S.wide[c.dataset.id] = !S.wide[c.dataset.id];
      save();
      c.classList.toggle('wide');
    };

    g.onmousemove = (e) => {
      const c = e.target.closest('.card');
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', e.clientX - r.left + 'px');
      c.style.setProperty('--my', e.clientY - r.top + 'px');
    };

    $$('.card', g).forEach((c) => {
      c.draggable = false;
      const h = $('.ch', c);
      h.onmousedown = (e) => {
        if (!e.target.closest('button, input, a')) c.draggable = true;
      };
      h.onmouseup = () => {
        c.draggable = false;
      };
      c.ondragend = () => {
        c.draggable = false;
        c.classList.remove('drag');
      };
      c.addEventListener('dragstart', () => c.classList.add('drag'));
    });
  }

  /* ---------------- Time ---------------- */
  const roll = (el, str) => {
    if (!el || el._s === str) return;
    const old = el._s || '';
    el._s = str;
    if (!el.children.length || old.length !== str.length) {
      el.innerHTML = [...str]
        .map((c) => (c === ':' ? `<span class="col">:</span>` : `<span class="dg">${c}</span>`))
        .join('');
      return;
    }
    [...str].forEach((c, i) => {
      const sp = el.children[i];
      if (c !== ':' && sp.textContent !== c) {
        sp.textContent = c;
        sp.classList.remove('r');
        void sp.offsetWidth;
        sp.classList.add('r');
      }
    });
  };

  W.time = {
    html: () =>
      `<div class="hclock" id="hcl" title="Click to switch 12h / 24h" role="button" tabindex="0"><div class="clock hc"><span id="tm"></span><small id="ap"></small></div><div class="hmeta"><span id="dt"></span><span class="mono" id="ph"></span></div><svg class="msun" viewBox="0 0 100 34" aria-hidden="true"><path d="M2 32Q50 -14 98 32"/><circle id="sdot" r="3.6" cx="2" cy="32"/></svg></div>`,
    mount(c) {
      const tick = () => {
        const d = new Date();
        let h = d.getHours();
        const m = String(d.getMinutes()).padStart(2, '0');
        let ap = '';
        if (S.h24) {
          h = String(h).padStart(2, '0');
        } else {
          ap = h >= 12 ? 'PM' : 'AM';
          h = String(h % 12 || 12).padStart(2, '0');
        }
        roll($('#tm', c), h + ':' + m);
        $('#ap', c).textContent = ap || String(d.getSeconds()).padStart(2, '0');
        $('#dt', c).textContent = d.toLocaleDateString('en-GB', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        });
        const hr = d.getHours() + d.getMinutes() / 60;
        const night = hr < 6 || hr >= 18;
        const t = night ? (hr >= 18 ? hr - 18 : hr + 6) / 12 : (hr - 6) / 12;
        const u = 1 - t;
        const dot = $('#sdot', c);
        dot.setAttribute('cx', u * u * 2 + 2 * u * t * 50 + t * t * 98);
        dot.setAttribute('cy', u * u * 32 - 28 * u * t + t * t * 32);
        dot.style.opacity = night ? 0.55 : 1;
        $('#ph', c).textContent =
          hr < 5 ? 'Deep night' : hr < 12 ? 'Morning' : hr < 17 ? 'Afternoon' : hr < 21 ? 'Evening' : 'Night';
      };
      tick();
      const id = setInterval(tick, 1000);
      this.stop = () => clearInterval(id);
      const f = () => {
        S.h24 = !S.h24;
        save();
        tick();
      };
      $('#hcl', c).onclick = f;
      $('#hcl', c).onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          f();
        }
      };
    },
  };

  /* ---------------- Weather (OpenWeatherMap + Location Search) ---------------- */
  const OWM_SVG = (id) => {
    if (id === 800) {
      return '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>';
    }
    if (id === 801 || id === 802) {
      return '<circle cx="9" cy="8" r="3"/><path d="M9 2v1M3 8h1M4.5 3.5l.7.7M7 20h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.4 1.5A3.3 3.3 0 0 0 7 20z"/>';
    }
    if (id === 803 || id === 804) {
      return '<path d="M7 18h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.4 1.5A3.3 3.3 0 0 0 7 18z"/>';
    }
    if (id >= 700 && id < 800) {
      return '<path d="M4 9h16M3 13h18M6 17h12"/>';
    }
    if (id >= 600 && id < 700) {
      return '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>';
    }
    if (id >= 300 && id < 600) {
      return '<path d="M7 15h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.4 1.5A3.3 3.3 0 0 0 7 15zM8 18l-1 3M12 18l-1 3M16 18l-1 3"/>';
    }
    if (id >= 200 && id < 300) {
      return '<path d="M7 14h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.4 1.5A3.3 3.3 0 0 0 7 14zM12 15l-2 4h3l-2 3"/>';
    }
    return '<path d="M7 18h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.4 1.5A3.3 3.3 0 0 0 7 18z"/>';
  };

  const capitalizeWords = (str) =>
    String(str || '')
      .split(' ')
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
      .join(' ');

  const buildDailyForecast = (cur, forecast) => {
    const tz = forecast?.city?.timezone || cur?.timezone || 0;
    const toLocalDay = (dtSec) => new Date((dtSec + tz) * 1000).toISOString().slice(0, 10);
    const todayKey = toLocalDay(cur.dt || Math.floor(Date.now() / 1000));
    const byDay = new Map();

    (forecast?.list || []).forEach((item) => {
      const dayKey = toLocalDay(item.dt);
      const hr = new Date((item.dt + tz) * 1000).getUTCHours();
      const entry = byDay.get(dayKey) || {
        key: dayKey,
        hi: -Infinity,
        lo: Infinity,
        code: item.weather?.[0]?.id || 800,
        bestDist: 99,
      };
      entry.hi = Math.max(entry.hi, item.main.temp_max);
      entry.lo = Math.min(entry.lo, item.main.temp_min);
      const dist = Math.abs(hr - 12);
      if (dist < entry.bestDist && item.weather?.[0]?.id) {
        entry.bestDist = dist;
        entry.code = item.weather[0].id;
      }
      byDay.set(dayKey, entry);
    });

    if (!byDay.has(todayKey)) {
      byDay.set(todayKey, {
        key: todayKey,
        hi: cur.main.temp_max ?? cur.main.temp,
        lo: cur.main.temp_min ?? cur.main.temp,
        code: cur.weather?.[0]?.id || 800,
      });
    } else {
      const td = byDay.get(todayKey);
      td.hi = Math.max(td.hi, cur.main.temp_max ?? cur.main.temp);
      td.lo = Math.min(td.lo, cur.main.temp_min ?? cur.main.temp);
    }

    return [...byDay.values()]
      .sort((a, b) => a.key.localeCompare(b.key))
      .slice(0, 4)
      .map((d, idx) => ({
        d:
          idx === 0 && d.key === todayKey
            ? 'Today'
            : new Date(d.key + 'T12:00:00Z').toLocaleDateString('en-GB', {
                weekday: 'short',
                timeZone: 'UTC',
              }),
        c: d.code,
        hi: d.hi,
        lo: d.lo,
      }));
  };

  function rememberCity(city) {
    S.city = city;
    const key = `${city.n}|${city.country || ''}`;
    S.recentCities = [
      city,
      ...S.recentCities.filter((c) => `${c.n}|${c.country || ''}` !== key),
    ].slice(0, 5);
    save();
  }

  function openCitySearch(onPicked) {
    const key = (S.owmKey || DEFAULT_OWM_KEY).trim();
    const recents = S.recentCities || [];
    modal(
      `<h2>Search weather location</h2>
      <div class="loc-search-row">
        <input type="text" id="cy" placeholder="Search city, state, or country…" value="${esc(S.city.n)}" autocomplete="off">
        <button class="btn pri" id="cs">Search</button>
      </div>
      <div class="row" style="justify-content:space-between;margin-top:10px;flex-wrap:wrap">
        <button class="chip" id="cgeo">${I.pin.replace('<svg', '<svg width="13" height="13" style="stroke:currentColor;fill:none;stroke-width:2;vertical-align:-2px;margin-right:4px"')} Use my current location</button>
        <span class="eyebrow" id="cstatus"></span>
      </div>
      ${
        recents.length
          ? `<div class="eyebrow" style="margin-top:16px">Recent locations</div><div class="loc-chips" id="crecents">${recents
              .map(
                (c, i) =>
                  `<button class="chip ${c.n === S.city.n ? 'on' : ''}" data-rc="${i}">${esc(c.n)}${c.country ? ', ' + esc(c.country) : ''}</button>`
              )
              .join('')}</div>`
          : ''
      }
      <div class="loc-results" id="cr"></div>
      <div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn" data-close>Cancel</button></div>`,
      (m) => {
        const inp = $('#cy', m);
        const resBox = $('#cr', m);
        const statusEl = $('#cstatus', m);

        const pickCity = (cityObj) => {
          rememberCity(cityObj);
          closeModal();
          toast(`Weather set to ${cityObj.n}${cityObj.country ? ', ' + cityObj.country : ''}`);
          if (onPicked) onPicked();
          else buildGrid();
        };

        const searchLocations = async () => {
          const q = inp.value.trim();
          if (!q) return;
          statusEl.textContent = 'Searching…';
          resBox.innerHTML = '';
          try {
            const resp = await fetch(
              `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(q)}&limit=5&appid=${encodeURIComponent(key)}`
            );
            const data = await resp.json();
            if (!resp.ok) {
              statusEl.textContent = '';
              resBox.innerHTML = `<div class="mute" style="font-size:13px">${esc(data?.message || 'Unable to search locations.')}</div>`;
              return;
            }
            if (!Array.isArray(data) || !data.length) {
              statusEl.textContent = '0 matches';
              resBox.innerHTML = `<div class="mute" style="font-size:13px">No matching locations found. Try another city or add a country code (e.g. "Paris, FR").</div>`;
              return;
            }
            statusEl.textContent = `${data.length} found`;
            resBox.innerHTML = data
              .map((item, idx) => {
                const subLoc = [item.state, item.country].filter(Boolean).join(', ');
                return `<button class="loc-item" data-idx="${idx}"><div><b>${esc(item.name)}</b><small>${esc(subLoc || 'Location')}</small></div><small>${item.lat.toFixed(2)}, ${item.lon.toFixed(2)}</small></button>`;
              })
              .join('');
            $$('[data-idx]', resBox).forEach((btn) => {
              btn.onclick = () => {
                const chosen = data[+btn.dataset.idx];
                pickCity({
                  n: chosen.name,
                  lat: chosen.lat,
                  lon: chosen.lon,
                  country: chosen.country || '',
                });
              };
            });
          } catch (e) {
            statusEl.textContent = '';
            resBox.innerHTML = `<div class="mute" style="font-size:13px">Search unavailable. Check your internet connection.</div>`;
          }
        };

        $('#cs', m).onclick = searchLocations;
        inp.onkeydown = (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            searchLocations();
          }
        };

        $$('[data-rc]', m).forEach((btn) => {
          btn.onclick = () => {
            const c = recents[+btn.dataset.rc];
            if (c) pickCity(c);
          };
        });

        $('#cgeo', m).onclick = () => {
          if (!navigator.geolocation) {
            statusEl.textContent = 'Geolocation unsupported';
            return;
          }
          statusEl.textContent = 'Locating…';
          navigator.geolocation.getCurrentPosition(
            async (pos) => {
              try {
                const { latitude: lat, longitude: lon } = pos.coords;
                const resp = await fetch(
                  `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${encodeURIComponent(key)}`
                );
                const data = await resp.json();
                const loc = Array.isArray(data) && data[0];
                pickCity({
                  n: loc?.name || 'Current Location',
                  lat,
                  lon,
                  country: loc?.country || '',
                });
              } catch (e) {
                pickCity({
                  n: 'Current Location',
                  lat: pos.coords.latitude,
                  lon: pos.coords.longitude,
                  country: '',
                });
              }
            },
            () => {
              statusEl.textContent = 'Location permission denied';
            },
            { timeout: 10000 }
          );
        };

        inp.focus();
        inp.select();
      }
    );
  }

  W.weather = {
    html: () =>
      cardShell(
        'weather',
        'Weather',
        `<button class="chip" data-u title="Switch °C / °F">${S.f ? '°F' : '°C'}</button><button class="ibtn" data-city aria-label="Search location" title="Search location">${I.search}</button><button class="ibtn" data-ref aria-label="Refresh weather" title="Refresh">${I.ref}</button>`,
        `<div id="wb" class="mute" style="flex:1;display:flex;flex-direction:column;min-height:0">Loading forecast…</div>`
      ),
    mount(c) {
      let cache = null;
      const T = (v) => Math.round(S.f ? (v * 9) / 5 + 32 : v);

      const render = () => {
        const b = $('#wb', c);
        if (!b || !cache) return;
        const { cur, days, label } = cache;
        const condId = cur.weather?.[0]?.id || 800;
        const desc = capitalizeWords(cur.weather?.[0]?.description || 'Clear');
        const windKmh = Math.round((cur.wind?.speed || 0) * 3.6);

        b.className = '';
        b.style.cssText = 'flex:1;display:flex;flex-direction:column;min-height:0';
        b.innerHTML = `<div class="wtop">
            <svg class="wic" viewBox="0 0 24 24">${OWM_SVG(condId)}</svg>
            <div class="wt">${T(cur.main.temp)}°</div>
            <div class="wc">
              <b>${esc(desc)}</b>
              <button class="wcity-btn" type="button" data-city-inline title="Search another location">
                <span>${esc(label)}</span>${I.search}
              </button>
            </div>
          </div>
          <div class="mono mute wm">FEELS ${T(cur.main.feels_like)}° · ${cur.main.humidity}% HUMID · ${windKmh} KM/H</div>
          <div class="fc">${days
            .map(
              (d) =>
                `<div><span class="eyebrow">${esc(d.d)}</span><svg viewBox="0 0 24 24">${OWM_SVG(d.c)}</svg><b>${T(d.hi)}°</b><span class="mute">${T(d.lo)}°</span></div>`
            )
            .join('')}</div>`;

        $('[data-city-inline]', b).onclick = () => openCitySearch(() => load(true));
      };

      const load = async (force = false) => {
        const b = $('#wb', c);
        const refBtn = $('[data-ref]', c);
        if (!b) return;
        const { lat, lon, n, country } = S.city;
        const apiKey = (S.owmKey || DEFAULT_OWM_KEY).trim();
        const cacheKey = `lp_owm_${lat.toFixed(2)}_${lon.toFixed(2)}`;

        if (!force) {
          const cached = getCache(cacheKey, 15 * 60 * 1000);
          if (cached) {
            cache = cached;
            render();
            return;
          }
        }

        b.className = '';
        b.style.cssText = 'flex:1;display:flex;flex-direction:column;min-height:0';
        b.innerHTML = `<div class="sk" style="height:46px;width:62%"></div><div class="sk" style="height:12px;width:85%;margin:14px 0"></div><div class="row" style="gap:8px;margin-top:auto">${'<div class="sk" style="height:56px;flex:1"></div>'.repeat(4)}</div>`;
        refBtn?.classList.add('spin');

        const ac = new AbortController();
        const to = setTimeout(() => ac.abort(), 9000);
        try {
          const [curRes, fcRes] = await Promise.all([
            fetch(
              `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${encodeURIComponent(apiKey)}&units=metric`,
              { signal: ac.signal }
            ),
            fetch(
              `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${encodeURIComponent(apiKey)}&units=metric`,
              { signal: ac.signal }
            ),
          ]);
          clearTimeout(to);
          const cur = await curRes.json();
          const forecast = await fcRes.json();

          if (!curRes.ok) {
            throw new Error(cur?.message || `Weather error (${curRes.status})`);
          }

          const days = fcRes.ok
            ? buildDailyForecast(cur, forecast)
            : [
                {
                  d: 'Today',
                  c: cur.weather?.[0]?.id || 800,
                  hi: cur.main.temp_max ?? cur.main.temp,
                  lo: cur.main.temp_min ?? cur.main.temp,
                },
              ];

          const displayCity = n || cur.name || 'Unknown';
          const displayCountry = country || cur.sys?.country || '';
          const label = displayCountry ? `${displayCity}, ${displayCountry}` : displayCity;

          cache = { cur, days, label };
          setCache(cacheKey, cache);
          render();
        } catch (e) {
          clearTimeout(to);
          b.className = 'mute';
          const msg = ac.signal.aborted
            ? 'The forecast is taking too long. Slow connection?'
            : e.message;
          b.innerHTML = `Couldn't load weather (${esc(msg)}).<br><button class="chip" style="margin-top:10px" data-retry>Retry</button> <button class="chip" style="margin-top:10px" data-city-err>Search location</button>`;
          $('[data-retry]', b)?.addEventListener('click', () => load(true));
          $('[data-city-err]', b)?.addEventListener('click', () => openCitySearch(() => load(true)));
        } finally {
          refBtn?.classList.remove('spin');
        }
      };

      load(false);
      $('[data-ref]', c).onclick = () => load(true);
      $('[data-u]', c).onclick = () => {
        S.f = !S.f;
        save();
        $('[data-u]', c).textContent = S.f ? '°F' : '°C';
        if (cache) render();
      };
      $('[data-city]', c).onclick = () => openCitySearch(() => load(true));
    },
  };

  /* ---------------- Tasks ---------------- */
  let newId = 0;
  const taskItem = (t, pin) =>
    `<li class="item ${t.d ? 'done' : ''} ${t.id === newId ? 'new' : ''}" data-tid="${t.id}"><input type="checkbox" class="cb" ${t.d ? 'checked' : ''} aria-label="Complete"><span class="t">${esc(t.t)}</span>${pin ? `<button class="ibtn star ${t.p ? 'on' : ''}" aria-label="Pin task" aria-pressed="${!!t.p}">${I.star}</button>` : ''}<button class="ibtn x" aria-label="Delete">${I.x}</button></li>`;

  W.tasks = {
    html: () =>
      cardShell(
        'tasks',
        'Tasks',
        `<span class="chip" id="tc"></span>`,
        `<form class="add" id="tf"><input type="text" placeholder="Add a task, press Enter" aria-label="New task"><button class="btn pri" aria-label="Add">${I.plus}</button></form>
        <div class="row" style="margin-bottom:4px">${['all', 'open', 'done'].map((f) => `<button class="chip" data-f="${f}">${f}</button>`).join('')}<span style="flex:1"></span><button class="chip" id="cd">Clear</button></div><ul class="list" id="tl"></ul>`,
        'tall'
      ),
    mount(c) {
      const draw = () => {
        const l = S.tasks
          .filter((t) => S.filter === 'all' || (S.filter === 'done') === t.d)
          .sort((a, b) => (b.p ? 1 : 0) - (a.p ? 1 : 0));
        $('#tl', c).innerHTML = l.length
          ? l.map((t) => taskItem(t, 1)).join('')
          : `<li class="empty">${S.tasks.length ? 'Nothing here.' : 'All clear. Add your first task above.'}</li>`;
        setChip($('#tc', c), S.tasks.filter((t) => !t.d).length + ' open');
        $$('[data-f]', c).forEach((b) => b.classList.toggle('on', b.dataset.f === S.filter));
      };
      draw();

      $('#tf', c).onsubmit = (e) => {
        e.preventDefault();
        const i = $('input', c);
        if (!i.value.trim()) return;
        newId = Date.now();
        S.tasks.unshift({ id: newId, t: i.value.trim(), d: false });
        i.value = '';
        mark('task');
        save();
        draw();
      };

      $$('[data-f]', c).forEach((b) => {
        b.onclick = () => {
          S.filter = b.dataset.f;
          save();
          draw();
        };
      });

      $('#cd', c).onclick = () => {
        const n = S.tasks.filter((t) => t.d).length;
        if (!n) {
          toast('No completed tasks to clear');
          return;
        }
        S.tasks = S.tasks.filter((t) => !t.d);
        save();
        draw();
        toast(n + ' cleared');
      };

      $('#tl', c).onclick = (e) => {
        const li = e.target.closest('[data-tid]');
        if (!li) return;
        const t = S.tasks.find((x) => x.id == li.dataset.tid);
        if (!t) return;
        if (e.target.closest('.x')) {
          li.classList.add('out');
          setTimeout(() => {
            S.tasks = S.tasks.filter((x) => x !== t);
            save();
            draw();
          }, 230);
          return;
        } else if (e.target.closest('.star')) {
          t.p = !t.p;
        } else if (e.target.classList.contains('cb')) {
          t.d = !t.d;
          if (t.d) {
            t.dt = today();
            burstEl(e.target);
          } else {
            delete t.dt;
          }
        } else {
          return;
        }
        newId = 0;
        save();
        draw();
      };

      $('#tl', c).ondblclick = (e) => {
        const s = e.target.closest('.t');
        if (!s) return;
        const t = S.tasks.find((x) => x.id == s.parentNode.dataset.tid);
        if (!t) return;
        const i = document.createElement('input');
        i.type = 'text';
        i.value = t.t;
        s.replaceWith(i);
        i.focus();
        i.select();
        let finished = false;
        const done = () => {
          if (finished) return;
          finished = true;
          if (i.value.trim()) t.t = i.value.trim();
          save();
          draw();
        };
        i.onblur = done;
        i.onkeydown = (ev) => {
          if (ev.key === 'Enter') done();
          if (ev.key === 'Escape') {
            i.value = t.t;
            done();
          }
        };
      };
    },
  };

  /* ---------------- Pomodoro & Focus Studio ---------------- */
  const PM = { focus: ['Focus', 1500], short: ['Short break', 300], long: ['Long break', 900] };
  PM.focus[1] = (S.pomo.len || 25) * 60;
  let pint;

  const pLeft = () => (S.pomo.end ? Math.max(0, Math.round((S.pomo.end - Date.now()) / 1000)) : S.pomo.left);

  /* ---------------- Audio Engine (Unlocked on First Gesture) ---------------- */
  let AC = null;
  const actx = () => {
    if (!AC) {
      try {
        AC = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        return null;
      }
    }
    if (AC.state === 'suspended') AC.resume().catch(() => {});
    return AC;
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => {
    addEventListener(
      ev,
      () => {
        const c = actx();
        if (c && c.state === 'suspended') c.resume().catch(() => {});
      },
      { passive: true }
    );
  });

  const TUNES = {
    chime: 'Chime',
    bell: 'Bell',
    marimba: 'Marimba',
    digital: 'Digital',
    drop: 'Water drop',
    soft: 'Soft pad',
  };

  function note(c, t, f, d, type = 'sine', v = 0.2, at = 0.01) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.value = f;
    o.connect(g);
    g.connect(c.destination);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + at);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.start(t);
    o.stop(t + d + 0.05);
  }

  function playTune(k, force) {
    if (S.mute && !force) return 0;
    const c = actx();
    if (!c) return 0;
    const t = c.currentTime + 0.03;
    if (k === 'bell') {
      [1, 2.4, 3.9, 5.4].forEach((m, i) => note(c, t, 523 * m, 2.2 / (i + 1), 'sine', 0.16 / (i + 1)));
      [0, 0.9].forEach((d) => note(c, t + d, 523, 1.6, 'sine', 0.12));
      return 2.4;
    }
    if (k === 'marimba') {
      [523, 659, 784, 1047].forEach((f, i) => {
        note(c, t + i * 0.13, f, 0.5, 'triangle', 0.22, 0.004);
        note(c, t + i * 0.13, f * 4, 0.12, 'sine', 0.05, 0.002);
      });
      return 1;
    }
    if (k === 'digital') {
      for (let i = 0; i < 4; i++) note(c, t + i * 0.18, i % 2 ? 1320 : 990, 0.12, 'square', 0.07, 0.005);
      return 0.9;
    }
    if (k === 'drop') {
      const o = c.createOscillator();
      const g = c.createGain();
      o.connect(g);
      g.connect(c.destination);
      o.frequency.setValueAtTime(900, t);
      o.frequency.exponentialRampToValueAtTime(260, t + 0.25);
      g.gain.setValueAtTime(0.3, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      o.start(t);
      o.stop(t + 0.45);
      note(c, t + 0.32, 1200, 0.25, 'sine', 0.06);
      return 0.8;
    }
    if (k === 'soft') {
      [392, 494, 587].forEach((f, i) => note(c, t + i * 0.05, f, 2, 'sine', 0.12, 0.35));
      return 2.2;
    }
    [659, 784, 988].forEach((f, i) => {
      note(c, t + i * 0.16, f, 0.9, 'sine', 0.22);
      note(c, t + i * 0.16, f * 2, 0.5, 'sine', 0.05);
    });
    return 1.2;
  }

  const beep = () => playTune(S.tune || 'chime');

  function pomoCheck() {
    if (S.pomo.d !== today()) {
      S.pomo.d = today();
      S.pomo.done = 0;
      S.pomo.min = 0;
      save();
    }
    if (S.pomo.end && pLeft() <= 0) {
      S.pomo.end = 0;
      if (S.pomo.mode === 'focus') {
        S.pomo.done++;
        S.pomo.min = (S.pomo.min || 0) + Math.round(PM.focus[1] / 60);
        S.hist = S.hist || {};
        S.hist[today()] = (S.hist[today()] || 0) + 1;
      }
      playTune(S.tune || 'chime');
      burst(innerWidth / 2, innerHeight / 2, 60);
      toast(
        S.pomo.mode === 'focus'
          ? 'Focus session complete. Take a break.'
          : 'Break over. Ready when you are.'
      );
      S.pomo.mode = S.pomo.mode === 'focus' ? (S.pomo.done % 4 === 0 ? 'long' : 'short') : 'focus';
      S.pomo.left = PM[S.pomo.mode][1];
      save();
    }
  }
  setInterval(pomoCheck, 400);

  let snd = null;
  let sndKind = 'off';

  function stopSound() {
    if (snd) {
      try {
        snd.src.stop();
        snd.g.disconnect();
      } catch (e) {}
      snd = null;
    }
    sndKind = 'off';
  }

  function playSound(k) {
    stopSound();
    if (k === 'off') return;
    try {
      const ctx = actx();
      if (!ctx) throw new Error('no audio');
      const len = ctx.sampleRate * 3;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (k === 'brown') {
          last = (last + 0.02 * w) / 1.02;
          d[i] = last * 3.2;
        } else {
          d[i] = w * 0.6;
        }
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const g = ctx.createGain();
      g.gain.value = k === 'white' ? 0.05 : k === 'rain' ? 0.14 : 0.25;
      if (k === 'rain') {
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 900;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 7000;
        src.connect(hp);
        hp.connect(lp);
        lp.connect(g);
      } else {
        src.connect(g);
      }
      g.connect(ctx.destination);
      src.start();
      snd = { ctx, src, g };
      sndKind = k;
    } catch (e) {
      toast('Audio is not available here');
    }
  }

  function openFocus() {
    if ($('.focus')) return;
    mark('focus');
    const o = document.createElement('div');
    o.className = 'focus';
    let dirty = false;
    let statKey = '';

    const fmt = (L) => String(Math.floor(L / 60)).padStart(2, '0') + ':' + String(L % 60).padStart(2, '0');
    const cur = () => S.tasks.filter((t) => !t.d).sort((a, b) => (b.p ? 1 : 0) - (a.p ? 1 : 0));
    const hist = () => (S.hist = S.hist || {});
    const streakD = () => {
      let n = 0;
      let k = hist()[dkey(0)] ? 0 : 1;
      while (hist()[dkey(k)]) {
        n++;
        k++;
      }
      return n;
    };

    o.innerHTML = `<div class="bgf"></div>
      <header class="fh"><div class="brand">${LOGO}<span>Focus studio</span></div><div class="seg fmodes">${Object.entries(PM)
        .map(([k, v]) => `<button class="chip" data-fm="${k}">${v[0]}</button>`)
        .join('')}</div><span class="sp"></span><button class="chip" id="ffs">Full screen</button><button class="btn sm" id="fx">Exit · Esc</button></header>
      <div class="fbody"><section class="fmain"><span class="eyebrow" id="fl"></span>
        <div class="fring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="43" class="tick"/><circle cx="50" cy="50" r="48" stroke="var(--line)"/><circle id="fr" cx="50" cy="50" r="48" stroke="var(--acc)" stroke-linecap="round" stroke-dasharray="301.6"/></svg><div class="tm" id="ft"></div><div class="fsub" id="fs"></div></div>
        <div class="tk" id="fk"></div>
        <div class="row fctl"><button class="btn pri" id="fp"></button><button class="btn" id="frs">Reset</button><button class="btn" id="fsk">Skip</button></div><div class="cyc" id="fc"><i></i><i></i><i></i><i></i></div></section>
      <aside class="fside"><div class="fcard"><div class="eyebrow">Up next</div><div id="fq"></div></div>
        <div class="fcard"><div class="eyebrow">Today</div><div class="fstats" id="fst"></div><div class="wk" id="fwk"></div></div>
        <div class="fcard"><div class="eyebrow">Ambience</div><div class="seg" id="fsn">${['off', 'rain', 'brown', 'white']
          .map((k) => `<button class="chip" data-sn="${k}">${k === 'off' ? 'Silent' : k[0].toUpperCase() + k.slice(1)}</button>`)
          .join('')}</div><div class="eyebrow" style="margin-top:16px">Focus length</div><div class="seg" id="fln">${[15, 25, 45, 60]
          .map((m) => `<button class="chip" data-ln="${m}">${m} min</button>`)
          .join('')}</div></div></aside></div>
      <footer class="fhint">SPACE START / PAUSE · R RESET · S SKIP · ESC EXIT</footer>`;

    document.body.appendChild(o);

    const side = () => {
      const l = cur().slice(0, 5);
      $('#fq', o).innerHTML = l.length
        ? l
            .map(
              (t, i) =>
                `<label class="fq ${i ? '' : 'now'}" data-t="${t.id}"><input type="checkbox" class="cb" aria-label="Complete"><span>${esc(t.t)}</span>${i ? '' : '<em>NOW</em>'}</label>`
            )
            .join('')
        : `<input type="text" id="fin" placeholder="What are you focusing on?" value="${esc(S.pomo.intent || '')}" style="margin-top:4px">`;
      const fi = $('#fin', o);
      if (fi) {
        fi.oninput = () => {
          S.pomo.intent = fi.value;
          save();
        };
      }
    };

    const stats = () => {
      const k = S.pomo.done + '|' + (S.pomo.min || 0);
      if (k === statKey) return;
      statKey = k;
      const m = S.pomo.min || 0;
      if (!hist()[dkey(0)] && S.pomo.done) hist()[dkey(0)] = S.pomo.done;
      $('#fst', o).innerHTML = `<div><b>${S.pomo.done}</b><span>Sessions</span></div><div><b>${
        m >= 60 ? Math.floor(m / 60) + 'h ' + (m % 60) + 'm' : m + 'm'
      }</b><span>Focused</span></div><div><b>${streakD()}d</b><span>Streak</span></div>`;
      const ds = [6, 5, 4, 3, 2, 1, 0].map((n) => ({
        n: hist()[dkey(n)] || 0,
        l: new Date(Date.now() - n * 864e5).toLocaleDateString('en-GB', { weekday: 'narrow' }),
        t: n === 0,
      }));
      const mx = Math.max(1, ...ds.map((d) => d.n));
      $('#fwk', o).innerHTML = ds
        .map(
          (d, i) =>
            `<div class="${d.t ? 't' : ''}" title="${d.n} sessions"><i style="height:${Math.max(6, (d.n / mx) * 100)}%;animation-delay:${i * 50}ms"></i><span>${d.l}</span></div>`
        )
        .join('');
    };

    const d = () => {
      const L = pLeft();
      const T = PM[S.pomo.mode][1];
      const md = S.pomo.mode;
      $('#ft', o).textContent = fmt(L);
      $('#fr', o).style.strokeDashoffset = 301.6 * (1 - L / T);
      $('#fp', o).textContent = S.pomo.end ? 'Pause' : L < T ? 'Resume' : 'Start';
      $('#fl', o).textContent = PM[md][0] + (S.pomo.end ? ' · running' : ' · ready');
      $('#fs', o).textContent = md === 'focus' ? `Session ${(S.pomo.done % 4) + 1} of 4` : 'Recover';
      const t = cur()[0];
      const txt = t ? t.t : S.pomo.intent || 'One thing at a time.';
      if ($('#fk', o).textContent !== txt) $('#fk', o).textContent = txt;
      const n = S.pomo.done % 4 || (md === 'long' ? 4 : 0);
      $$('#fc i', o).forEach((e, i) => e.classList.toggle('on', i < n));
      $$('[data-fm]', o).forEach((b) => b.classList.toggle('on', b.dataset.fm === md));
      $$('[data-sn]', o).forEach((b) => b.classList.toggle('on', b.dataset.sn === sndKind));
      $$('[data-ln]', o).forEach((b) => b.classList.toggle('on', +b.dataset.ln * 60 === PM.focus[1]));
      document.title = S.pomo.end ? fmt(L) + ' · Focus' : 'LaunchPad';
      stats();
    };

    side();
    d();
    const iv = setInterval(d, 300);

    const toggle = () => {
      if (S.pomo.end) {
        S.pomo.left = pLeft();
        S.pomo.end = 0;
      } else {
        S.pomo.end = Date.now() + S.pomo.left * 1000;
      }
      save();
      d();
    };
    const reset = () => {
      S.pomo.end = 0;
      S.pomo.left = PM[S.pomo.mode][1];
      save();
      d();
    };
    const skip = () => {
      S.pomo.end = 0;
      S.pomo.mode = S.pomo.mode === 'focus' ? 'short' : 'focus';
      S.pomo.left = PM[S.pomo.mode][1];
      save();
      d();
    };

    const key = (e) => {
      if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
      if (e.key === ' ') {
        e.preventDefault();
        toggle();
      } else if (e.key === 'r' || e.key === 'R') reset();
      else if (e.key === 's' || e.key === 'S') skip();
    };
    const keyup = (e) => {
      if (e.key === ' ' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) e.preventDefault();
    };
    document.addEventListener('keydown', key);
    document.addEventListener('keyup', keyup);

    const close = () => {
      if (o.dataset.closing) return;
      o.dataset.closing = '1';
      clearInterval(iv);
      document.removeEventListener('keydown', key);
      document.removeEventListener('keyup', keyup);
      stopSound();
      document.title = 'LaunchPad';
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      o.style.transition = 'opacity .3s';
      o.style.opacity = 0;
      setTimeout(() => {
        o.remove();
        if (dirty && $('#grid')) buildGrid();
      }, 300);
    };

    $('#fp', o).onclick = toggle;
    $('#frs', o).onclick = reset;
    $('#fsk', o).onclick = skip;
    $('#fx', o).onclick = close;
    o._c = close;
    $('#ffs', o).onclick = () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen().catch(() => toast('Full screen is blocked here'));
    };

    $$('[data-fm]', o).forEach((b) => {
      b.onclick = () => {
        S.pomo.mode = b.dataset.fm;
        S.pomo.end = 0;
        S.pomo.left = PM[S.pomo.mode][1];
        save();
        d();
      };
    });

    $$('[data-sn]', o).forEach((b) => {
      b.onclick = () => {
        playSound(b.dataset.sn);
        d();
      };
    });

    $$('[data-ln]', o).forEach((b) => {
      b.onclick = () => {
        S.pomo.len = +b.dataset.ln;
        PM.focus[1] = S.pomo.len * 60;
        if (S.pomo.mode === 'focus' && !S.pomo.end) S.pomo.left = PM.focus[1];
        save();
        d();
      };
    });

    $('#fq', o).onchange = (e) => {
      const l = e.target.closest('[data-t]');
      if (!l) return;
      const t = S.tasks.find((x) => x.id == l.dataset.t);
      if (!t) return;
      t.d = true;
      t.dt = today();
      dirty = true;
      burstEl(e.target, 18);
      save();
      setTimeout(() => {
        side();
        d();
      }, 350);
    };
  }

  W.pomodoro = {
    html: () =>
      cardShell(
        'pomodoro',
        'Focus timer',
        `<span class="chip" id="pc"></span>`,
        `<div class="pm"><div class="ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" stroke="var(--line)"/><circle id="pr" cx="50" cy="50" r="46" stroke="var(--acc)" stroke-linecap="round" stroke-dasharray="289"/></svg><div class="tm" id="pt"></div></div>
        <div class="pctl"><div class="seg">${Object.entries(PM)
          .map(([k, v]) => `<button class="chip" data-m="${k}">${v[0]}</button>`)
          .join('')}</div><div class="row"><button class="btn pri sm" id="pp" style="min-width:76px;justify-content:center"></button><button class="btn sm" id="px">Reset</button></div><button class="chip" id="pfs" style="align-self:flex-start">Full screen</button></div></div>`
      ),
    mount(c) {
      const draw = () => {
        const L = pLeft();
        const T = PM[S.pomo.mode][1];
        const pt = $('#pt', c);
        if (!pt) return;
        pt.textContent = String(Math.floor(L / 60)).padStart(2, '0') + ':' + String(L % 60).padStart(2, '0');
        $('#pr', c).style.strokeDashoffset = 289 * (1 - L / T);
        $('#pp', c).textContent = S.pomo.end ? 'Pause' : 'Start';
        $$('[data-m]', c).forEach((b) => b.classList.toggle('on', b.dataset.m === S.pomo.mode));
        $('#pc', c).textContent = S.pomo.done + ' done today';
        document.title = S.pomo.end ? `${pt.textContent} · LaunchPad` : 'LaunchPad';
      };
      if (S.pomo.d !== today()) {
        S.pomo.d = today();
        S.pomo.done = 0;
        S.pomo.min = 0;
      }
      draw();
      pint = setInterval(draw, 500);
      this.stop = () => {
        clearInterval(pint);
        document.title = 'LaunchPad';
      };
      $('#pp', c).onclick = () => {
        if (S.pomo.end) {
          S.pomo.left = pLeft();
          S.pomo.end = 0;
        } else {
          S.pomo.end = Date.now() + S.pomo.left * 1000;
        }
        save();
        draw();
      };
      $('#pfs', c).onclick = openFocus;
      $('#px', c).onclick = () => {
        S.pomo.end = 0;
        S.pomo.left = PM[S.pomo.mode][1];
        save();
        draw();
      };
      $$('[data-m]', c).forEach((b) => {
        b.onclick = () => {
          S.pomo.mode = b.dataset.m;
          S.pomo.end = 0;
          S.pomo.left = PM[b.dataset.m][1];
          save();
          draw();
        };
      });
    },
  };

  /* ---------------- Notes ---------------- */
  W.notes = {
    html: () =>
      cardShell(
        'notes',
        'Notes',
        `<span class="chip" id="wc"></span>`,
        `<textarea aria-label="Notes" placeholder="Write your thoughts…">${esc(S.notes)}</textarea>`,
        'notes'
      ),
    mount(c) {
      const t = $('textarea', c);
      const n = () => {
        $('#wc', c).textContent = (t.value.trim() ? t.value.trim().split(/\s+/).length : 0) + ' words';
      };
      n();
      let tm;
      t.oninput = () => {
        S.notes = t.value;
        save();
        $('#wc', c).textContent = 'Saved ✓';
        clearTimeout(tm);
        tm = setTimeout(n, 1200);
      };
    },
  };

  /* ---------------- Calendar ---------------- */
  let cm = new Date();
  let cs = new Date();
  W.calendar = {
    html: () =>
      cardShell(
        'calendar',
        'Calendar',
        `<b class="cmn" id="cmn"></b><button class="ibtn" data-p aria-label="Previous month">${I.left}</button><button class="ibtn" data-n aria-label="Next month">${I.right}</button>`,
        `<div class="cal" id="cg"></div>`
      ),
    mount(c) {
      const draw = () => {
        const y = cm.getFullYear();
        const m = cm.getMonth();
        $('#cmn', c).textContent = cm.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
        const firstDay = new Date(y, m, 1);
        const off = (firstDay.getDay() + 6) % 7;
        const dim = new Date(y, m + 1, 0).getDate();
        const pd = new Date(y, m, 0).getDate();
        let h = 'MTWTFSS'.split('').map((d) => `<b>${d}</b>`).join('');
        for (let i = 0; i < 42; i++) {
          const d = i - off + 1;
          let dt;
          let o = '';
          if (d < 1) {
            dt = new Date(y, m - 1, pd + d);
            o = 'o';
          } else if (d > dim) {
            dt = new Date(y, m + 1, d - dim);
            o = 'o';
          } else {
            dt = new Date(y, m, d);
          }
          const now = new Date();
          const isT = dt.toDateString() === now.toDateString();
          const isS = dt.toDateString() === cs.toDateString();
          h += `<button class="${o} ${isT ? 'today' : ''} ${isS ? 'sel' : ''}" data-d="${dt.toISOString()}" aria-label="${dt.toDateString()}">${dt.getDate()}</button>`;
        }
        const cg = $('#cg', c);
        cg.innerHTML = h;
        cg.classList.remove('f1');
        void cg.offsetWidth;
        cg.classList.add('f1');
      };
      draw();
      $('[data-p]', c).onclick = () => {
        cm = new Date(cm.getFullYear(), cm.getMonth() - 1, 1);
        draw();
      };
      $('[data-n]', c).onclick = () => {
        cm = new Date(cm.getFullYear(), cm.getMonth() + 1, 1);
        draw();
      };
      $('#cmn', c).onclick = () => {
        cm = new Date();
        cs = new Date();
        draw();
      };
      $('#cmn', c).style.cursor = 'pointer';
      $('#cmn', c).title = 'Back to today';
      $('#cg', c).onclick = (e) => {
        const b = e.target.closest('[data-d]');
        if (!b) return;
        cs = new Date(b.dataset.d);
        if (b.classList.contains('o')) cm = new Date(cs.getFullYear(), cs.getMonth(), 1);
        draw();
      };
    },
  };

  /* ---------------- Quote ---------------- */
  W.quote = {
    html: () => {
      if (S.qi == null || S.qd !== today()) {
        const d = new Date();
        S.qi = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5) % QUOTES.length;
        S.qd = today();
        save();
      }
      const q = QUOTES[S.qi % QUOTES.length];
      return cardShell(
        'quote',
        'Daily quote',
        `<button class="ibtn" data-q aria-label="Next quote">${I.ref}</button>`,
        `<p class="quote" id="qt">“${esc(q[0])}”</p><div class="mute mono" id="qa" style="font-size:12px;margin-top:14px">— ${esc(q[1])}</div>`
      );
    },
    mount(c) {
      $('[data-q]', c).onclick = () => {
        S.qi = (S.qi + 1) % QUOTES.length;
        save();
        const q = QUOTES[S.qi];
        const qt = $('#qt', c);
        qt.textContent = `“${q[0]}”`;
        qt.classList.remove('sw');
        void qt.offsetWidth;
        qt.classList.add('sw');
        $('#qa', c).textContent = '— ' + q[1];
      };
    },
  };

  /* ---------------- Daily Goals ---------------- */
  W.goals = {
    html: () => {
      if (S.goals.d !== today()) {
        S.goals = { d: today(), items: S.goals.items.filter((g) => !g.d).map((g) => ({ ...g })) };
      }
      return cardShell(
        'goals',
        'Daily goals',
        `<span class="chip" id="gc"></span>`,
        `<div class="bar"><i id="gb"></i></div><form class="add" id="gf"><input type="text" placeholder="Add a goal for today" aria-label="New goal"><button class="btn pri" aria-label="Add">${I.plus}</button></form><ul class="list" id="gl"></ul>`
      );
    },
    mount(c) {
      const draw = () => {
        const L = S.goals.items;
        const n = L.filter((g) => g.d).length;
        $('#gl', c).innerHTML = L.length
          ? L.map((g) => taskItem(g, 0)).join('')
          : '<li class="empty">Pick one to three things that would make today a win.</li>';
        setChip($('#gc', c), `${n}/${L.length}`);
        $('#gb', c).style.width = (L.length ? (n / L.length) * 100 : 0) + '%';
      };
      draw();

      $('#gf', c).onsubmit = (e) => {
        e.preventDefault();
        const i = $('input', c);
        if (!i.value.trim()) return;
        newId = Date.now();
        S.goals.items.push({ id: newId, t: i.value.trim(), d: false });
        i.value = '';
        save();
        draw();
      };

      $('#gl', c).onclick = (e) => {
        const li = e.target.closest('[data-tid]');
        if (!li) return;
        const g = S.goals.items.find((x) => x.id == li.dataset.tid);
        if (!g) return;
        if (e.target.closest('.x')) {
          li.classList.add('out');
          setTimeout(() => {
            S.goals.items = S.goals.items.filter((x) => x !== g);
            save();
            draw();
          }, 230);
          return;
        } else if (e.target.classList.contains('cb')) {
          g.d = !g.d;
          if (g.d) {
            burstEl(e.target);
            if (S.goals.items.length && S.goals.items.every((x) => x.d)) {
              burstEl(c, 46);
              toast('All goals done. Nice work.');
            }
          }
        } else {
          return;
        }
        newId = 0;
        save();
        draw();
      };
    },
  };

  /* ---------------- Developer Stats ---------------- */
  W.dev = {
    html: () =>
      cardShell(
        'dev',
        'Developer stats',
        `${S.gh ? `<a class="chip" target="_blank" rel="noopener" href="https://github.com/${esc(S.gh)}">@${esc(S.gh)}</a>` : ''}${S.gh || S.lc ? `<button class="ibtn" data-ref aria-label="Refresh developer stats" title="Refresh">${I.ref}</button>` : ''}`,
        S.gh || S.lc
          ? `<div id="db"><div class="sk" style="height:44px;margin-bottom:12px"></div><div class="sk" style="height:48px"></div></div>`
          : `<div class="empty">Add your GitHub or LeetCode username in Settings to see live stats here.<br><br><button class="btn sm" data-open-set>Open settings</button></div>`
      ),
    mount(c) {
      const o = $('[data-open-set]', c);
      if (o) o.onclick = openSettings;
      const b = $('#db', c);
      if (!b) return;

      const load = async (force = false) => {
        const refBtn = $('[data-ref]', c);
        const cacheKey = `lp_dev_${S.gh}_${S.lc}`;
        if (!force) {
          const cached = getCache(cacheKey, 15 * 60 * 1000);
          if (cached) {
            b.className = '';
            b.innerHTML = cached;
            return;
          }
        }
        refBtn?.classList.add('spin');
        let h = '';
        if (S.gh) {
          try {
            const [u, ev] = await Promise.all([
              fetch('https://api.github.com/users/' + encodeURIComponent(S.gh)).then((r) => {
                if (!r.ok) throw new Error('GitHub error');
                return r.json();
              }),
              fetch(`https://api.github.com/users/${encodeURIComponent(S.gh)}/events/public?per_page=100`).then((r) =>
                r.ok ? r.json() : []
              ),
            ]);
            const days = [...Array(14)].map((_, i) => {
              const d = dkey(13 - i);
              return ev.filter((e) => e.created_at.slice(0, 10) === d).length;
            });
            const mx = Math.max(1, ...days);
            h += `<div class="stat" style="margin:0 0 6px"><div><span class="eyebrow">Repos</span><b>${u.public_repos}</b></div><div><span class="eyebrow">Followers</span><b>${u.followers}</b></div><div><span class="eyebrow">Events 14d</span><b>${days.reduce((a, x) => a + x, 0)}</b></div></div><div class="spark" title="GitHub public events, last 14 days">${days
              .map((d, k) => `<i style="--k:${k};height:${Math.max(4, (d / mx) * 100)}%"></i>`)
              .join('')}</div>`;
          } catch (e) {
            h += `<p class="mute" style="font-size:14px">GitHub stats unavailable for “${esc(S.gh)}”. Check the username or try later.</p>`;
          }
        }
        if (S.lc) {
          try {
            const r = await fetch('https://leetcode-stats-api.herokuapp.com/' + encodeURIComponent(S.lc)).then((res) =>
              res.json()
            );
            if (r.status !== 'success') throw new Error('LeetCode error');
            h += `<div class="stat" style="margin-top:10px"><div><span class="eyebrow">Solved</span><b>${r.totalSolved}</b></div><div><span class="eyebrow">Easy/Med/Hard</span><b style="font-size:14px;padding-top:3px">${r.easySolved}/${r.mediumSolved}/${r.hardSolved}</b></div><div><span class="eyebrow">Rank</span><b style="font-size:14px;padding-top:3px">${(r.ranking || 0).toLocaleString()}</b></div></div>`;
          } catch (e) {
            h += `<p class="mute" style="font-size:14px;margin-top:10px">LeetCode stats unavailable. <a style="color:var(--acc)" target="_blank" rel="noopener" href="https://leetcode.com/u/${esc(S.lc)}">Open profile</a></p>`;
          }
        }
        b.className = '';
        b.innerHTML = h;
        setCache(cacheKey, h);
        refBtn?.classList.remove('spin');
      };

      load(false);
      $('[data-ref]', c)?.addEventListener('click', () => load(true));
    },
  };

  /* ---------------- Habits + Reminders ---------------- */
  const streak = (h) => {
    let n = 0;
    let o = h.days[dkey(0)] ? 0 : 1;
    while (h.days[dkey(o)]) {
      n++;
      o++;
    }
    return n;
  };

  const REM_PRESETS = [
    ['Morning', '08:00'],
    ['Mid-morning', '10:30'],
    ['Noon', '12:00'],
    ['Afternoon', '15:00'],
    ['Evening', '18:00'],
    ['Night', '21:00'],
  ];

  const t12 = (t) => {
    const [h, m] = t.split(':').map(Number);
    return (h % 12 || 12) + ':' + String(m).padStart(2, '0') + ' ' + (h >= 12 ? 'PM' : 'AM');
  };

  const remTimes = (h) => (h.rem && h.rem.on ? h.rem.times.slice().sort() : []);

  function remindModal(h, done) {
    const R0 = h.rem || { on: true, times: [], tune: S.tune || 'chime' };
    let times = [...R0.times];
    let tune = R0.tune || 'chime';

    const html = () =>
      `<h2>Remind me</h2><p class="mute" style="margin:6px 0 16px;font-size:14px">${esc(h.n)}</p>
      <div class="eyebrow" style="margin-bottom:8px">Quick times</div>
      <div class="row" style="flex-wrap:wrap;gap:6px">${REM_PRESETS.map(
        (p) => `<button class="chip ${times.includes(p[1]) ? 'on' : ''}" data-pt="${p[1]}">${p[0]} · ${t12(p[1])}</button>`
      ).join('')}</div>
      <div class="row" style="margin:8px 0 0;flex-wrap:wrap;gap:6px"><span class="mute" style="font-size:13px">Repeat</span>${[1, 2, 3]
        .map((n) => `<button class="chip" data-ev="${n}">every ${n === 1 ? 'hour' : n + ' hours'}</button>`)
        .join('')}<button class="chip" data-clr>Clear</button></div>
      <div class="eyebrow" style="margin:18px 0 8px">Custom time</div>
      <div class="row"><input type="time" id="ct" value="09:00" style="flex:1"><button class="btn sm" id="cadd">Add</button></div>
      <div class="row" id="chosen" style="flex-wrap:wrap;gap:6px;margin-top:12px;min-height:30px">${
        times.length
          ? times
              .sort()
              .map(
                (t) =>
                  `<span class="chip on" style="display:inline-flex;gap:6px;align-items:center">${t12(t)}<button data-rm="${t}" aria-label="Remove ${t}" style="color:inherit;font-size:14px;line-height:1">✕</button></span>`
              )
              .join('')
          : '<span class="mute" style="font-size:13px">No times yet. Pick one above.</span>'
      }</div>
      <div class="eyebrow" style="margin:18px 0 8px">Tune</div>
      <div class="row" style="flex-wrap:wrap;gap:6px">${Object.entries(TUNES)
        .map(([k, v]) => `<button class="chip ${tune === k ? 'on' : ''}" data-tn="${k}">${tune === k ? '♪ ' : ''}${v}</button>`)
        .join('')}</div>
      <div class="mute" style="font-size:12px;margin-top:12px;line-height:1.5">Reminders ring while LaunchPad is open in a tab. Allow notifications to get a pop-up too.</div>
      <div class="row" style="justify-content:space-between;margin-top:20px"><button class="btn" id="roff">${
        h.rem ? 'Remove reminder' : 'Cancel'
      }</button><button class="btn pri" id="rsave">Save reminder</button></div>`;

    modal(html(), (box) => {
      const add = (t) => {
        if (t && !times.includes(t)) times.push(t);
      };
      const redraw = () => {
        box.innerHTML = html();
        wire();
      };
      function wire() {
        $$('[data-pt]', box).forEach((b) => {
          b.onclick = () => {
            const t = b.dataset.pt;
            times = times.includes(t) ? times.filter((x) => x !== t) : [...times, t];
            redraw();
          };
        });
        $$('[data-ev]', box).forEach((b) => {
          b.onclick = () => {
            const n = +b.dataset.ev;
            times = [];
            for (let h2 = 8; h2 <= 21; h2 += n) times.push(String(h2).padStart(2, '0') + ':00');
            redraw();
          };
        });
        $('[data-clr]', box).onclick = () => {
          times = [];
          redraw();
        };
        $('#cadd', box).onclick = () => {
          const v = $('#ct', box).value;
          if (!v) return toast('Pick a time first');
          add(v);
          redraw();
        };
        $$('[data-rm]', box).forEach((b) => {
          b.onclick = () => {
            times = times.filter((x) => x !== b.dataset.rm);
            redraw();
          };
        });
        $$('[data-tn]', box).forEach((b) => {
          b.onclick = () => {
            tune = b.dataset.tn;
            playTune(tune, true);
            redraw();
          };
        });
        $('#rsave', box).onclick = () => {
          if (!times.length) return toast('Add at least one time');
          h.rem = { on: true, times: [...times].sort(), tune, fired: {} };
          save();
          if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission().catch(() => {});
          }
          closeModal();
          toast('Reminder set · ' + times.length + (times.length === 1 ? ' time' : ' times'));
          done();
        };
        $('#roff', box).onclick = () => {
          if (h.rem) {
            delete h.rem;
            save();
            toast('Reminder removed');
            done();
          }
          closeModal();
        };
      }
      wire();
    });
  }

  let alarmLoop = null;
  function ring(h, t) {
    const el = document.createElement('div');
    el.className = 'alarm';
    el.setAttribute('role', 'alertdialog');
    el.innerHTML = `<div class="al-ic"><svg viewBox="0 0 24 24"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4"/></svg></div><div class="al-t"><b>${esc(
      h.n
    )}</b><span class="mono mute">${t12(
      t
    )} · reminder</span></div><div class="al-a"><button class="btn pri sm" data-d>Done</button><button class="btn sm" data-s>Snooze 10m</button><button class="ibtn" data-x aria-label="Dismiss">${I.x}</button></div>`;
    document.body.appendChild(el);
    let n = 0;
    const dur = playTune(h.rem.tune || S.tune || 'chime');
    clearInterval(alarmLoop);
    alarmLoop = setInterval(() => {
      if (++n > 3) {
        clearInterval(alarmLoop);
        return;
      }
      playTune(h.rem.tune || S.tune || 'chime');
    }, Math.max(4000, (dur || 1) * 1000 + 2500));

    const close = () => {
      clearInterval(alarmLoop);
      el.classList.add('out');
      setTimeout(() => el.remove(), 300);
    };
    el.onclick = (e) => {
      if (e.target.closest('[data-d]')) {
        h.days[dkey(0)] = 1;
        save();
        burstEl(el, 24);
        close();
        if ($('#grid')) buildGrid();
      } else if (e.target.closest('[data-s]')) {
        h.rem.snooze = Date.now() + 600000;
        save();
        close();
        toast('Snoozed for 10 minutes');
      } else if (e.target.closest('[data-x]')) {
        close();
      }
    };
    try {
      if ('Notification' in window && Notification.permission === 'granted' && document.hidden) {
        new Notification('LaunchPad · ' + h.n, { body: 'Time for your habit · ' + t12(t) });
      }
    } catch (e) {}
  }

  function checkReminders() {
    const now = new Date();
    const hm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    const d = today();
    (S.habits || []).forEach((h) => {
      if (!h.rem || !h.rem.on) return;
      h.rem.fired = h.rem.fired || {};
      if (h.rem.snooze && Date.now() >= h.rem.snooze) {
        delete h.rem.snooze;
        save();
        if (!h.days[dkey(0)]) ring(h, hm);
        return;
      }
      if (h.rem.times.includes(hm) && h.rem.fired[hm] !== d) {
        h.rem.fired[hm] = d;
        save();
        if (!h.days[dkey(0)]) ring(h, hm);
      }
    });
  }
  setInterval(checkReminders, 10000);

  const bellSvg = '<svg viewBox="0 0 24 24"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4"/></svg>';

  W.habits = {
    html: () =>
      cardShell(
        'habits',
        'Habits',
        `<span class="chip">last 7 days</span>`,
        `<form class="add" id="hf"><input type="text" placeholder="New habit, e.g. Drink water" aria-label="New habit"><button class="btn pri" aria-label="Add">${I.plus}</button></form><div id="hl"></div>`
      ),
    mount(c) {
      const draw = () => {
        $('#hl', c).innerHTML = S.habits.length
          ? S.habits
              .map((h) => {
                const rt = remTimes(h);
                return `<div class="hab" data-h="${h.id}"><div class="hab-top"><span class="hn">${esc(
                  h.n
                )}</span><button class="ibtn bell ${rt.length ? 'on' : ''}" data-rem aria-label="${
                  rt.length ? 'Edit reminder' : 'Set reminder'
                }" title="${
                  rt.length ? 'Reminders: ' + rt.map(t12).join(', ') : 'Set a reminder'
                }">${bellSvg}</button><button class="ibtn x" data-del aria-label="Delete habit">${I.x}</button></div><div class="hab-bot"><div class="dots">${[6, 5, 4, 3, 2, 1, 0]
                  .map(
                    (o) =>
                      `<button class="${h.days[dkey(o)] ? 'on' : ''} ${o === 0 ? 'td' : ''}" data-o="${o}" aria-label="${dkey(o)}" aria-pressed="${!!h.days[dkey(o)]}"></button>`
                  )
                  .join('')}</div>${
                  rt.length
                    ? `<span class="rtag" data-rem title="Edit reminder">${bellSvg}${
                        rt.length > 2 ? rt.length + ' times' : rt.map(t12).join(' · ')
                      }</span>`
                    : ''
                }<span class="st2">${streak(h)}d streak</span></div></div>`;
              })
              .join('')
          : '<div class="empty">Tiny daily habits compound. Add your first.</div>';
      };
      draw();
      $('#hf', c).onsubmit = (e) => {
        e.preventDefault();
        const i = $('input', c);
        if (!i.value.trim()) return;
        const h = { id: Date.now(), n: i.value.trim(), days: {} };
        S.habits.push(h);
        i.value = '';
        save();
        draw();
        if (/water|drink|hydrat|medic|pill|vitamin|stretch|walk/i.test(h.n)) {
          toast('Tip: tap the bell to set a reminder');
        }
      };
      $('#hl', c).onclick = (e) => {
        const r = e.target.closest('[data-h]');
        if (!r) return;
        const h = S.habits.find((x) => x.id == r.dataset.h);
        if (!h) return;
        if (e.target.closest('[data-rem]')) {
          actx();
          remindModal(h, draw);
          return;
        }
        if (e.target.closest('[data-del]')) {
          S.habits = S.habits.filter((x) => x !== h);
        } else if (e.target.dataset.o !== undefined) {
          const k = dkey(+e.target.dataset.o);
          if (h.days[k]) delete h.days[k];
          else {
            h.days[k] = 1;
            burstEl(e.target, 10);
          }
        } else {
          return;
        }
        save();
        draw();
      };
    },
  };

  /* ---------------- Quick Apps Dock ---------------- */
  let appEdit = false;

  function renderApps() {
    const el = $('#apps');
    if (!el) return;
    el.className = 'dock' + (appEdit ? ' edit' : '');
    const host = (u) => {
      try {
        return new URL(u).hostname;
      } catch (e) {
        return '';
      }
    };
    const fav = (u) => S.icons[host(u)] || 'https://www.google.com/s2/favicons?sz=64&domain=' + encodeURIComponent(host(u));

    el.innerHTML = `<div class="sc">${S.apps
      .map(
        (a, i) =>
          `<a class="dk" data-i="${i}" draggable="true" data-l="${esc(a[0])}" data-initial="${esc((a[0][0] || '?').toUpperCase())}" href="${esc(a[1])}" target="_blank" rel="noopener"><img src="${fav(a[1])}" alt=""><button class="x" data-rm="${i}" aria-label="Remove ${esc(a[0])}">${I.x}</button></a>`
      )
      .join('')}</div><span class="dsep"></span><button class="dk ctl" id="aa" data-l="Add app">${I.plus.replace(
      '<svg',
      '<svg width="20" height="20" style="stroke:currentColor;fill:none;stroke-width:1.7"'
    )}</button><button class="dk ctl" id="ae" data-l="${appEdit ? 'Done' : 'Edit apps'}" style="font-size:13px">${
      appEdit
        ? '✓'
        : I.edit.replace('<svg', '<svg width="18" height="18" style="stroke:currentColor;fill:none;stroke-width:1.7"')
    }</button>`;

    $$('.dk img', el).forEach((img) => {
      img.addEventListener('error', () => {
        const ch = img.closest('.dk')?.dataset.initial || '?';
        img.replaceWith(document.createTextNode(ch));
      });
    });

    $('#ae', el).onclick = () => {
      appEdit = !appEdit;
      renderApps();
    };

    $$('[data-rm]', el).forEach((b) => {
      b.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        S.apps.splice(+b.dataset.rm, 1);
        save();
        renderApps();
      };
    });

    S.apps.forEach((a) => {
      const h = host(a[1]);
      if (!h || S.icons[h]) return;
      try {
        const im = new Image();
        im.crossOrigin = 'anonymous';
        im.onload = () => {
          try {
            const cv = document.createElement('canvas');
            cv.width = cv.height = 64;
            cv.getContext('2d').drawImage(im, 0, 0, 64, 64);
            S.icons[h] = cv.toDataURL('image/png');
            save();
          } catch (e) {}
        };
        im.src = 'https://www.google.com/s2/favicons?sz=64&domain=' + encodeURIComponent(h);
      } catch (e) {}
    });

    let dfrom = null;
    $$('.sc .dk', el).forEach((a) => {
      a.ondragstart = (e) => {
        dfrom = +a.dataset.i;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(dfrom));
      };
      a.ondragover = (e) => e.preventDefault();
      a.ondrop = (e) => {
        e.preventDefault();
        const to = +a.dataset.i;
        if (dfrom == null || dfrom === to) return;
        const [m] = S.apps.splice(dfrom, 1);
        S.apps.splice(to, 0, m);
        dfrom = null;
        save();
        renderApps();
      };
    });

    el.setAttribute('role', 'toolbar');
    el.onkeydown = (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const f = [...el.querySelectorAll('a.dk,button.dk')];
      const i = f.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      f[(i + (e.key === 'ArrowRight' ? 1 : -1) + f.length) % f.length].focus();
    };

    const items = $$('.dk', el);
    el.onmousemove = (e) => {
      if (matchMedia('(hover:none)').matches) return;
      const mx = e.clientX - el.getBoundingClientRect().left;
      const sc = items.map((it) => {
        const d = mx - (it.offsetLeft + it.offsetWidth / 2);
        return 1 + 0.42 * Math.exp(-(d * d) / (2 * 58 * 58));
      });
      const ex = sc.map((v) => 48 * (v - 1));
      const E = ex.reduce((x, y) => x + y, 0);
      let acc = 0;
      items.forEach((it, i) => {
        it.style.setProperty('--s', sc[i].toFixed(3));
        it.style.setProperty('--tx', (acc + ex[i] / 2 - E / 2).toFixed(1) + 'px');
        acc += ex[i];
      });
    };
    el.onmouseleave = () => {
      items.forEach((it) => {
        it.style.setProperty('--s', 1);
        it.style.setProperty('--tx', '0px');
      });
    };

    $('#aa', el).onclick = () =>
      modal(
        `<h2>Add a quick app</h2><label class="f" style="margin-top:16px"><span class="eyebrow">Name</span><input type="text" id="an" placeholder="Figma"></label><label class="f"><span class="eyebrow">URL</span><input type="text" id="au" placeholder="figma.com"></label><div class="row" style="justify-content:flex-end"><button class="btn" data-close>Cancel</button><button class="btn pri" id="as">Add</button></div>`,
        (m) => {
          const go = () => {
            const n = $('#an', m).value.trim();
            let u = $('#au', m).value.trim();
            if (!n || !u) return toast('Add a name and a URL');
            if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
            try {
              const parsed = new URL(u);
              if (!['http:', 'https:'].includes(parsed.protocol)) throw 0;
            } catch (e) {
              return toast('That URL looks off');
            }
            S.apps.push([n, u]);
            save();
            mark('app');
            closeModal();
            renderApps();
          };
          $('#as', m).onclick = go;
          m.onkeydown = (e) => {
            if (e.key === 'Enter') go();
          };
          $('#an', m).focus();
        }
      );
  }

  /* ---------------- Modal + Settings ---------------- */
  const closeModal = () => $('#modal')?.remove();

  function modal(html, wire) {
    closeModal();
    const s = document.createElement('div');
    s.className = 'scrim c';
    s.id = 'modal';
    s.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
    document.body.appendChild(s);
    s.onclick = (e) => {
      if (e.target === s || e.target.closest('[data-close]')) closeModal();
    };
    wire && wire($('.modal', s));
  }

  function openSettings() {
    closeModal();
    const s = document.createElement('div');
    s.className = 'scrim';
    s.id = 'modal';

    const draw = () => {
      s.innerHTML = `<aside class="drawer" role="dialog" aria-label="Settings"><div class="row" style="justify-content:space-between"><h2>Settings</h2><button class="ibtn" data-close aria-label="Close">${I.x}</button></div>
        <div class="sec eyebrow">Profile</div>
        <label class="f"><span class="eyebrow">Name</span><input type="text" id="sn" value="${esc(S.name)}" placeholder="Developer"></label>
        <label class="f"><span class="eyebrow">GitHub username</span><input type="text" id="sg" value="${esc(S.gh)}" placeholder="octocat"></label>
        <label class="f"><span class="eyebrow">LeetCode username</span><input type="text" id="sl" value="${esc(S.lc)}" placeholder="optional"></label>
        <div class="sec eyebrow">Weather</div>
        <div class="row" style="justify-content:space-between;margin-bottom:14px">
          <span>Location: <strong>${esc(S.city.n)}${S.city.country ? ', ' + esc(S.city.country) : ''}</strong></span>
          <button class="btn sm" id="scity">Search city</button>
        </div>
        <label class="f"><span class="eyebrow">OpenWeatherMap API key</span><input type="text" id="sowm" value="${esc(S.owmKey || DEFAULT_OWM_KEY)}" placeholder="${DEFAULT_OWM_KEY}" autocomplete="off"></label>
        <div class="sec eyebrow">Appearance</div>${themeHTML()}
        <div class="sec eyebrow">Widgets · drag to reorder</div>${widgetsHTML()}
        <div class="sec eyebrow">Layout</div>
        <div class="row" style="flex-wrap:wrap;margin-bottom:6px">${['work', 'calm', 'focus']
          .map((k) => `<button class="chip" data-preset="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`)
          .join('')}</div>
        <div class="sec eyebrow">Intro animation</div>
        <div class="row" style="flex-wrap:wrap;margin-bottom:6px">${[['auto', 'Entry & 30m idle'], ['full', 'Always 3D'], ['quick', 'Quick'], ['off', 'Off']]
          .map((x) => `<button class="chip ${(S.intro || 'auto') === x[0] ? 'on' : ''}" data-intro="${x[0]}">${x[1]}</button>`)
          .join('')}</div>
        <div class="sec eyebrow">Sounds</div>
        <div class="row" style="margin-bottom:10px"><button class="chip ${S.mute ? '' : 'on'}" id="snd">${S.mute ? 'Muted' : 'On'}</button><span class="mute" style="font-size:13px">Timer, reminders and launch</span></div>
        <div class="row" style="flex-wrap:wrap;gap:6px">${Object.entries(TUNES)
          .map(
            ([k, v]) =>
              `<button class="chip ${(S.tune || 'chime') === k ? 'on' : ''}" data-tune="${k}">${(S.tune || 'chime') === k ? '♪ ' : ''}${v}</button>`
          )
          .join('')}</div>
        <div class="mute" style="font-size:12px;margin-top:6px">Tap a tune to hear it and use it for the focus timer.</div>
        <div class="sec eyebrow">Your data</div><div class="row" style="flex-wrap:wrap"><button class="btn sm" id="ri">Replay intro</button><button class="btn sm" id="ex">Export backup</button><button class="btn sm" id="im">Import backup</button><button class="btn sm" id="rs" style="color:#ff6b6b">Reset everything</button></div>
        <div class="row" style="justify-content:flex-end;margin-top:28px"><button class="btn pri" data-close>Done</button></div></aside>`;

      const sv = () => {
        S.name = $('#sn', s).value.trim();
        S.gh = $('#sg', s).value.trim().replace(/^@/, '');
        S.lc = $('#sl', s).value.trim();
        S.owmKey = $('#sowm', s).value.trim() || DEFAULT_OWM_KEY;
        save();
      };
      ['sn', 'sg', 'sl', 'sowm'].forEach((i) => {
        $('#' + i, s).oninput = sv;
      });
      $('#scity', s).onclick = () => {
        sv();
        openCitySearch(() => renderDash());
      };
      wireTheme(s, () => {
        sv();
        draw();
      });
      wireWidgets(s, (toggleOnly) => {
        if (!toggleOnly) draw();
      });

      $$('[data-preset]', s).forEach((b) => {
        b.onclick = () => {
          sv();
          applyPreset(b.dataset.preset);
          draw();
        };
      });

      $$('[data-tune]', s).forEach((b) => {
        b.onclick = () => {
          S.tune = b.dataset.tune;
          save();
          sv();
          playTune(S.tune, true);
          draw();
        };
      });

      $('#snd', s).onclick = () => {
        S.mute = !S.mute;
        save();
        sv();
        draw();
      };

      $$('[data-intro]', s).forEach((b) => {
        b.onclick = () => {
          S.intro = b.dataset.intro;
          save();
          sv();
          draw();
          toast('Intro: ' + b.textContent);
        };
      });

      $('#ri', s).onclick = () => {
        closeModal();
        runIntro({ first: true, replay: true });
      };

      $('#ex', s).onclick = () => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' }));
        a.download = 'launchpad-backup.json';
        a.click();
        toast('Backup exported');
      };

      $('#im', s).onclick = () =>
        modal(
          `<h2>Import backup</h2><p class="mute" style="margin:10px 0">Paste the contents of a backup file. This replaces your current data.</p><textarea id="ip" rows="6" style="font:12px var(--m)"></textarea><div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-close>Cancel</button><button class="btn pri" id="ig">Import</button></div>`,
          (m) => {
            $('#ig', m).onclick = () => {
              try {
                S = { ...DEF, ...JSON.parse($('#ip', m).value) };
                save();
                location.reload();
              } catch (e) {
                toast('That is not a valid backup');
              }
            };
          }
        );

      $('#rs', s).onclick = () =>
        modal(
          `<h2>Reset LaunchPad?</h2><p class="mute" style="margin:10px 0 20px">Tasks, notes, goals and settings will be erased from this browser.</p><div class="row" style="justify-content:flex-end"><button class="btn" data-close>Keep my data</button><button class="btn pri" id="rr">Erase and restart</button></div>`,
          (m) => {
            $('#rr', m).onclick = () => {
              localStorage.removeItem(KEY);
              localStorage.removeItem(IDLE_KEY);
              location.reload();
            };
          }
        );
    };

    draw();
    document.body.appendChild(s);
    s.onclick = (e) => {
      if (e.target === s || e.target.closest('[data-close]')) {
        closeModal();
        renderDash();
      }
    };
  }

  /* ---------------- Search + Command Bar ---------------- */
  function wireSearch() {
    const q = $('#q');
    const box = $('#sug');
    let items = [];
    let idx = 0;

    const cmds = () => [
      { l: 'Search weather location', k: 'weather', run: () => openCitySearch(() => buildGrid()) },
      ...THEMES.map((t) => ({ l: 'Switch theme: ' + t[1], k: 'theme', run: () => setTheme(t[0]) })),
      { l: 'Enter focus mode', k: 'action', run: openFocus },
      { l: 'Open settings', k: 'action', run: openSettings },
      ...['work', 'calm', 'focus'].map((k) => ({
        l: 'Layout: ' + k[0].toUpperCase() + k.slice(1),
        k: 'layout',
        run: () => applyPreset(k),
      })),
      { l: "Show today's recap", k: 'action', run: () => recap(true) },
      {
        l: S.mute ? 'Turn sounds on' : 'Mute sounds',
        k: 'action',
        run: () => {
          S.mute = !S.mute;
          save();
          toast(S.mute ? 'Sounds muted' : 'Sounds on');
        },
      },
      { l: 'Keyboard shortcuts', k: 'action', run: shortcuts },
      {
        l: 'Toggle °C / °F',
        k: 'action',
        run: () => {
          S.f = !S.f;
          save();
          buildGrid();
        },
      },
      {
        l: 'Toggle 12h / 24h clock',
        k: 'action',
        run: () => {
          S.h24 = !S.h24;
          save();
          buildGrid();
        },
      },
    ];

    const PFX = {
      y: ['YouTube', 'https://www.youtube.com/results?search_query=', ENG_LOGO.y],
      yt: ['YouTube', 'https://www.youtube.com/results?search_query=', ENG_LOGO.y],
      gh: ['GitHub', 'https://github.com/search?q=', ENG_LOGO.h],
      d: ['DuckDuckGo', 'https://duckduckgo.com/?q=', ENG_LOGO.d],
      g: ['Google', 'https://www.google.com/search?q=', ENG_LOGO.g],
      w: ['Wikipedia', 'https://en.wikipedia.org/w/index.php?search=', ENG_LOGO.w],
      m: ['Maps', 'https://www.google.com/maps/search/?api=1&query=', ENG_LOGO.m],
    };

    const UN = {
      length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, ft: 0.3048, in: 0.0254, yd: 0.9144 },
      mass: { kg: 1, g: 0.001, lb: 0.45359237, oz: 0.0283495, st: 6.35029 },
      volume: { l: 1, ml: 0.001, gal: 3.78541, cup: 0.236588 },
    };

    const fmtN = (n) => (Number.isInteger(n) ? String(n) : String(+n.toPrecision(8)));

    const tryCalc = (v) => {
      if (!/^[\d\s+\-*/().%^,]+$/.test(v) || !/[+\-*/^%]/.test(v) || !/\d/.test(v)) return null;
      const src = v.replace(/,/g, '');
      const tok = [];
      let i = 0;
      while (i < src.length) {
        if (/\s/.test(src[i])) {
          i++;
          continue;
        }
        if (/[\d.]/.test(src[i])) {
          let numStr = '';
          while (i < src.length && /[\d.]/.test(src[i])) numStr += src[i++];
          const val = Number(numStr);
          if (!Number.isFinite(val)) return null;
          if (src[i] === '%') {
            i++;
            tok.push({ t: 'n', v: val / 100 });
          } else {
            tok.push({ t: 'n', v: val });
          }
          continue;
        }
        if ('+-*/^()'.includes(src[i])) {
          tok.push({ t: src[i], v: src[i] });
          i++;
          continue;
        }
        return null;
      }
      let p = 0;
      const peek = () => tok[p];
      const next = () => tok[p++];
      const expr = () => {
        let left = term();
        while (peek() && (peek().t === '+' || peek().t === '-')) {
          const op = next().t;
          const right = term();
          left = op === '+' ? left + right : left - right;
        }
        return left;
      };
      const term = () => {
        let left = power();
        while (peek() && (peek().t === '*' || peek().t === '/')) {
          const op = next().t;
          const right = power();
          left = op === '*' ? left * right : left / right;
        }
        return left;
      };
      const power = () => {
        const base = unary();
        if (peek() && peek().t === '^') {
          next();
          return Math.pow(base, power());
        }
        return base;
      };
      const unary = () => {
        if (peek() && (peek().t === '+' || peek().t === '-')) {
          const op = next().t;
          return op === '-' ? -unary() : unary();
        }
        return primary();
      };
      const primary = () => {
        const cur = next();
        if (!cur) throw new Error('eof');
        if (cur.t === 'n') return cur.v;
        if (cur.t === '(') {
          const val = expr();
          if (!next() || tok[p - 1].t !== ')') throw new Error('paren');
          return val;
        }
        throw new Error('tok');
      };
      try {
        const res = expr();
        if (p !== tok.length) return null;
        return typeof res === 'number' && Number.isFinite(res) ? fmtN(res) : null;
      } catch (e) {
        return null;
      }
    };

    const tryConv = (v) => {
      const m = v.toLowerCase().match(/^(-?[\d.]+)\s*°?([a-z]+)\s+(?:to|in|->)\s+°?([a-z]+)$/);
      if (!m) return null;
      const n = +m[1];
      const a = m[2];
      const b = m[3];
      const T = { c: (x) => x, f: (x) => ((x - 32) * 5) / 9, k: (x) => x - 273.15 };
      const U = { c: (x) => x, f: (x) => (x * 9) / 5 + 32, k: (x) => x + 273.15 };
      if (T[a] && U[b] && a !== b) return fmtN(U[b](T[a](n))) + ' °' + b.toUpperCase();
      for (const f of Object.values(UN)) {
        if (f[a] && f[b]) return fmtN((n * f[a]) / f[b]) + ' ' + b;
      }
      return null;
    };

    const isUrl = (v) => /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(v) || /^localhost(:\d+)?/i.test(v);
    const openUrl = (u) => window.open(u, '_blank', 'noopener');

    const build = () => {
      const v = q.value.trim();
      items = [];
      if (v.startsWith('>')) {
        const f = v.slice(1).trim().toLowerCase();
        items = cmds().filter((c) => c.l.toLowerCase().includes(f));
      } else if (v.startsWith('+') && v.length > 1) {
        items = [
          {
            l: 'Add task: ' + v.slice(1).trim(),
            k: 'task',
            run: () => {
              S.tasks.unshift({ id: Date.now(), t: v.slice(1).trim(), d: false });
              mark('task');
              save();
              buildGrid();
              toast('Task added');
            },
          },
        ];
      } else if (v) {
        const lv = v.toLowerCase();
        const cc = tryCalc(v) ?? tryConv(v);
        if (cc) items.push({ l: '= ' + cc, k: 'answer', keep: cc.split(' ')[0], run: () => {} });
        const pm = v.match(/^([a-z]{1,2})\s+(.+)$/i);
        if (pm && PFX[pm[1].toLowerCase()]) {
          const p = PFX[pm[1].toLowerCase()];
          items.push({
            l: `${p[0]} for “${pm[2]}”`,
            k: 'search',
            ico: p[2],
            run: () => {
              mark('search');
              openUrl(p[1] + encodeURIComponent(pm[2]));
            },
          });
        }
        if (isUrl(v)) {
          items.push({
            l: 'Go to ' + v,
            k: 'open',
            run: () => {
              mark('search');
              openUrl(/^https?:\/\//i.test(v) ? v : 'https://' + v);
            },
          });
        }
        items.push({
          l: `Search ${ENG[S.eng][0]} for “${v}”`,
          k: 'search',
          ico: ENG_LOGO[S.eng],
          run: () => {
            S.recent = [v, ...(S.recent || []).filter((x) => x !== v)].slice(0, 6);
            save();
            mark('search');
            openUrl(ENG[S.eng][1] + encodeURIComponent(v));
          },
        });
        S.apps
          .filter((a) => a[0].toLowerCase().includes(lv))
          .slice(0, 3)
          .forEach((a) => items.push({ l: a[0], k: 'app', run: () => openUrl(a[1]) }));
        S.tasks
          .filter((t) => !t.d && t.t.toLowerCase().includes(lv))
          .slice(0, 2)
          .forEach((t) => items.push({ l: t.t, k: 'task', run: () => toast('Task: ' + t.t) }));
      } else {
        items = (S.recent || []).slice(0, 5).map((r) => ({
          l: r,
          k: 'recent',
          ico: ENG_LOGO[S.eng],
          run: () => openUrl(ENG[S.eng][1] + encodeURIComponent(r)),
        }));
      }
      idx = 0;
      draw();
    };

    const draw = () => {
      box.innerHTML =
        items.length && document.activeElement === q
          ? `<div class="sug" role="listbox">${items
              .map(
                (it, i) =>
                  `<button class="${i === idx ? 'on' : ''}" data-i="${i}"><span class="sug-lbl">${
                    it.ico ? `<span class="sug-ico">${it.ico}</span>` : ''
                  }<span>${esc(it.l)}</span></span><small class="${esc(it.k)}">${esc(it.k)}</small></button>`
              )
              .join('')}</div>`
          : '';
      $$('[data-i]', box).forEach((b) => {
        b.onmousedown = (e) => {
          e.preventDefault();
          run(+b.dataset.i);
        };
      });
    };

    const run = (i) => {
      const it = items[i];
      if (!it) return;
      it.run();
      q.value = it.keep || '';
      items = [];
      draw();
    };

    q.oninput = build;
    q.onfocus = build;
    q.onblur = () =>
      setTimeout(() => {
        items = [];
        draw();
      }, 150);

    const cycleEng = () => {
      const k = Object.keys(ENG);
      S.eng = k[(k.indexOf(S.eng) + 1) % k.length];
      save();
      const btn = $('#eng');
      btn.innerHTML = engBtnHTML(S.eng);
      btn.setAttribute('aria-label', 'Search engine: ' + ENG[S.eng][0]);
    };

    q.onkeydown = (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        idx = (idx + 1) % Math.max(items.length, 1);
        draw();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        idx = (idx - 1 + items.length) % Math.max(items.length, 1);
        draw();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        run(idx);
      } else if (e.key === 'Escape') {
        q.value = '';
        build();
        q.blur();
      } else if (e.key === 'Tab' && !items.some((i) => i.k === 'theme')) {
        e.preventDefault();
        cycleEng();
        build();
      }
    };

    $('#eng').onclick = cycleEng;
    $('#go').onclick = () => run(0);
  }

  /* ---------------- Global Keyboard Shortcuts ---------------- */
  document.addEventListener('keydown', (e) => {
    if ($('#intro')) return;
    const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && S.setup) {
      e.preventDefault();
      $('#cmdk')?.click();
    } else if (e.key === '?' && !typing && S.setup) {
      e.preventDefault();
      shortcuts();
    } else if (e.key.toLowerCase() === 'f' && !typing && S.setup && !$('#modal') && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      openFocus();
    } else if (e.key === '/' && !typing && S.setup) {
      e.preventDefault();
      $('#q')?.focus();
    } else if (e.key === 'Escape' && $('.focus')) {
      $('.focus')._c();
    } else if (e.key === 'Escape' && $('#modal')) {
      $('#modal [data-close]')?.click();
    }
  });

  /* ---------------- Intro: 3D Launch Sequence ---------------- */
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

  async function buildScene(canvas, acc) {
    const THREE = await import(THREE_URL);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
    const col = new THREE.Color(acc);
    const white = new THREE.Color(0xffffff);
    const root = new THREE.Group();
    scene.add(root);

    const ico = new THREE.IcosahedronGeometry(1.5, 2);
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(ico, 1),
      new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.2 })
    );
    const pts = new THREE.Points(
      ico,
      new THREE.PointsMaterial({
        color: col,
        size: 0.05,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const glowMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { c: { value: col }, t: { value: 0 }, k: { value: 0 } },
      vertexShader:
        'varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
      fragmentShader:
        'varying vec3 n;varying vec3 v;uniform vec3 c;uniform float t;uniform float k;void main(){float f=pow(1.-max(dot(n,v),0.),2.2);float a=f*(.85+.25*sin(t*1.6))*(.25+.75*k);gl_FragColor=vec4(c*a*1.4,a);}',
    });
    const glow = new THREE.Mesh(new THREE.SphereGeometry(1.46, 48, 48), glowMat);
    const core = new THREE.Group();
    core.add(edges, pts, glow);
    root.add(core);

    const rings = [];
    [
      [2.25, 0.55, 0.2],
      [2.85, -0.35, -0.5],
      [3.5, 0.15, 0.9],
    ].forEach(([r, tx, tz], i) => {
      const tilt = new THREE.Group();
      tilt.rotation.set(tx + 1.1, 0, tz);
      const spin = new THREE.Group();
      tilt.add(spin);
      spin.add(
        new THREE.Mesh(
          new THREE.TorusGeometry(r, 0.007, 8, 220),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.45 })
        )
      );
      const sat = new THREE.Mesh(
        new THREE.SphereGeometry(0.07 + i * 0.01, 16, 16),
        new THREE.MeshBasicMaterial({ color: i === 0 ? white : col })
      );
      sat.position.set(r, 0, 0);
      spin.add(sat);
      const trail = new THREE.Mesh(
        new THREE.RingGeometry(r - 0.012, r + 0.012, 64, 1, 0, 0.9),
        new THREE.MeshBasicMaterial({
          color: col,
          transparent: true,
          opacity: 0.7,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      trail.rotation.z = -0.9;
      spin.add(trail);
      root.add(tilt);
      rings.push({ spin, sp: (0.5 - i * 0.14) * (i % 2 ? -1 : 1) });
    });

    const N = 1800;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const r = 7 + Math.random() * 40;
      const th = Math.random() * 6.2832;
      const ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
      pos[i * 3 + 2] = r * Math.cos(ph);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const stars = new THREE.Points(
      sg,
      new THREE.PointsMaterial({ color: 0xffffff, size: 0.06, transparent: true, opacity: 0.85, depthWrite: false })
    );
    scene.add(stars);

    const pulses = [];
    const pulse = () => {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(1.6, 1.64, 128),
        new THREE.MeshBasicMaterial({
          color: col,
          transparent: true,
          opacity: 0.9,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      scene.add(m);
      pulses.push({ m, a: 0 });
    };

    let w = 1;
    let h = 1;
    let baseZ = 7;
    const size = () => {
      w = canvas.clientWidth || innerWidth;
      h = canvas.clientHeight || innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      baseZ = w / h < 0.8 ? 11 : w / h < 1.2 ? 9 : 7.4;
      camera.updateProjectionMatrix();
    };
    size();
    addEventListener('resize', size);

    let mx = 0;
    let my = 0;
    let vx = 0.0022;
    let vy = 0.0008;
    let drag = false;
    let lx = 0;
    let ly = 0;
    let moved = 0;
    let kick = 0;
    let prog = 0;
    let warp = 0;
    let raf = 0;
    let last = performance.now();
    let T = 0;
    const red = matchMedia('(prefers-reduced-motion:reduce)').matches;

    canvas.addEventListener('pointerdown', (e) => {
      drag = true;
      moved = 0;
      lx = e.clientX;
      ly = e.clientY;
      canvas.classList.add('dg');
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      mx = (e.clientX / w - 0.5) * 2;
      my = (e.clientY / h - 0.5) * 2;
      if (!drag) return;
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      lx = e.clientX;
      ly = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      vx = dx * 0.0045;
      vy = dy * 0.0045;
      root.rotation.y += dx * 0.006;
      root.rotation.x += dy * 0.006;
    });
    const up = () => {
      if (!drag) return;
      drag = false;
      canvas.classList.remove('dg');
      if (moved < 6) {
        pulse();
        kick = 1;
      }
    };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      T += dt;
      const sp = red ? 0.3 : 1;
      if (!drag) {
        root.rotation.y += vx;
        root.rotation.x += vy;
        vx += (0.0022 - vx) * 0.02;
        vy += (0.0008 - vy) * 0.02;
        root.rotation.x *= 0.998;
      }
      const build = 0.55 + 0.45 * prog;
      root.scale.setScalar(build * (1 + kick * 0.12) * (1 + warp * 1.5));
      kick *= 0.9;
      edges.material.opacity = 0.2 + 0.4 * prog;
      glowMat.uniforms.t.value = T;
      glowMat.uniforms.k.value = prog;
      rings.forEach((r) => {
        r.spin.rotation.z += r.sp * dt * sp * (1 + warp * 6);
      });
      stars.rotation.y += dt * 0.02 * sp * (1 + warp * 30);
      stars.rotation.x += dt * 0.006 * sp;
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.a += dt;
        const k = p.a / 1.8;
        p.m.scale.setScalar(1 + k * 4.5);
        p.m.material.opacity = 0.9 * (1 - k);
        p.m.quaternion.copy(camera.quaternion);
        if (k >= 1) {
          scene.remove(p.m);
          p.m.geometry.dispose();
          p.m.material.dispose();
          pulses.splice(i, 1);
        }
      }
      const z = baseZ - warp * (baseZ + 6);
      const fov = 50 + warp * 45;
      camera.position.set(mx * 0.5 * (1 - warp), -my * 0.35 * (1 - warp), z);
      camera.fov = fov;
      camera.updateProjectionMatrix();
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    return {
      setProgress: (p) => {
        prog = p;
      },
      pulse: () => {
        pulse();
        kick = 1;
      },
      launch: (ms) =>
        new Promise((res) => {
          const t0 = performance.now();
          const f = (n) => {
            const k = Math.min(1, (n - t0) / ms);
            warp = ease(k);
            if (k < 1) requestAnimationFrame(f);
            else res();
          };
          requestAnimationFrame(f);
        }),
      dispose: () => {
        cancelAnimationFrame(raf);
        removeEventListener('resize', size);
        renderer.dispose();
      },
    };
  }

  function whoosh() {
    if (S.mute) return;
    try {
      const ctx = actx();
      if (!ctx) return;
      const len = ctx.sampleRate * 1.2;
      const b = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = b;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.Q.value = 1.2;
      f.frequency.setValueAtTime(180, ctx.currentTime);
      f.frequency.exponentialRampToValueAtTime(3600, ctx.currentTime + 1);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.09, ctx.currentTime + 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
      src.connect(f);
      f.connect(g);
      g.connect(ctx.destination);
      src.start();
    } catch (e) {}
  }

  const hideBoot = () => {
    const b = document.getElementById('boot');
    if (b) {
      b.classList.add('out');
      setTimeout(() => b.remove(), 600);
    }
  };

  function runIntro({ first: isFirst, replay, start }) {
    if ($('#intro')) return;
    const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const ov = document.createElement('div');
    ov.id = 'intro';
    ov.innerHTML = `<canvas id="ic" aria-label="Interactive 3D orb. Drag to rotate, click to send a pulse."></canvas><div class="ifb" aria-hidden="true"><div></div><div></div><div></div><b></b></div>
      <div class="itop"><div class="brand">${LOGO}<span>LaunchPad</span></div><button class="chip" id="iskip">Skip</button></div>
      <div class="ibot"><div><div class="eyebrow">Initialising</div><div class="ih">Your desk, ready for launch.</div><div class="ipct"><span id="ip">0</span><small>%</small></div><div class="ist" id="is">Waking the engines</div></div>
        <div class="iright"><button class="btn pri ienter" id="ien" hidden>Enter LaunchPad ${I.arrow}</button><div class="ihint" id="ihn">Drag the orb · click to pulse</div></div></div>
      <div class="iline"><i id="il"></i></div>`;
    document.body.appendChild(ov);
    setTimeout(hideBoot, 60);

    const quick = !isFirst;
    let scene = null;
    let target = 0.18;
    let shown = 0;
    let ready = false;
    let launched = false;
    let started = false;
    let raf;
    const t0 = performance.now();
    const minMs = quick ? 1300 : 3200;
    const acc = getComputedStyle(document.body).getPropertyValue('--acc').trim() || '#ffd9a0';

    const done = () => {
      if (started) return;
      started = true;
      if (!replay && start) start();
    };

    const msgs = [
      [0.25, 'Waking the engines'],
      [0.5, 'Loading typography'],
      [0.8, 'Building the scene'],
      [1, 'Restoring your desk'],
    ];

    document.fonts.ready.then(() => {
      target = Math.max(target, 0.5);
    });

    buildScene($('#ic', ov), acc)
      .then((sc) => {
        scene = sc;
        target = Math.max(target, 0.85);
      })
      .catch(() => {
        ov.classList.add('nogl');
        $('#ihn', ov).textContent = '3D unavailable · using lite mode';
        target = Math.max(target, 0.85);
      });

    setTimeout(() => {
      if (!scene && !launched && $('#intro')) {
        $('#ihn', ov).textContent = 'Slow connection · still fetching 3D';
      }
    }, 3500);
    setTimeout(() => {
      if (scene || ov.classList.contains('nogl')) target = 1;
    }, quick ? 600 : 1800);
    setTimeout(() => {
      if (!scene && $('#intro')) {
        ov.classList.add('nogl');
        $('#ihn', ov).textContent = '3D skipped · slow connection';
      }
      target = 1;
    }, 9000);

    const key = (e) => {
      if (!$('#intro')) {
        document.removeEventListener('keydown', key);
        return;
      }
      if (ready && !launched && !quick && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        launch();
      }
    };
    document.addEventListener('keydown', key);

    const launch = async () => {
      if (launched) return;
      launched = true;
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', key);
      ov.classList.add('warp');
      if (!reduced) whoosh();
      if (scene && !reduced) {
        setTimeout(done, 700);
        await scene.launch(1300);
      } else {
        setTimeout(done, 150);
        await new Promise((r) => setTimeout(r, 350));
      }
      ov.classList.add('gone');
      setTimeout(() => {
        scene && scene.dispose();
        ov.remove();
      }, 750);
    };

    const loop = () => {
      raf = requestAnimationFrame(loop);
      const cap = Math.min(target, (performance.now() - t0) / minMs);
      shown += (cap - shown) * 0.07;
      if (cap >= 1 && shown > 0.985) shown = 1;
      $('#ip', ov).textContent = Math.round(shown * 100);
      $('#il', ov).style.width = shown * 100 + '%';
      const m = msgs.find((x) => shown < x[0]);
      $('#is', ov).textContent = shown >= 1 ? 'Ready for launch' : m ? m[1] : 'Ready';
      scene && scene.setProgress(shown);
      if (shown >= 1 && !ready) {
        ready = true;
        $('#ihn', ov).textContent = quick ? 'Launching…' : 'Press Enter or Space to launch';
        if (quick) {
          setTimeout(launch, 250);
        } else {
          $('#ien', ov).hidden = false;
          $('#ien', ov).focus();
        }
      }
    };
    raf = requestAnimationFrame(loop);

    $('#ien', ov).onclick = launch;
    $('#iskip', ov).onclick = () => {
      if (launched) return;
      launched = true;
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', key);
      done();
      ov.classList.add('gone');
      setTimeout(() => {
        scene && scene.dispose();
        ov.remove();
      }, 700);
    };
  }

  addEventListener('offline', () => toast('You are offline. Widgets refresh when you reconnect.'));
  addEventListener('online', () => {
    toast('Back online');
    if ($('#grid')) buildGrid();
  });

  const IDLE_KEY = 'launchpad.active';
  const IDLE_MS = 30 * 60 * 1000;

  const getLastActive = () => {
    try {
      const v = Number(localStorage.getItem(IDLE_KEY));
      return Number.isFinite(v) && v > 0 ? v : 0;
    } catch (e) {
      return 0;
    }
  };

  const setLastActive = (ts = Date.now()) => {
    try {
      localStorage.setItem(IDLE_KEY, String(ts));
    } catch (e) {}
  };

  let idleTimer = null;
  let lastTouch = 0;
  let watcherStarted = false;

  const triggerIdleReload = () => {
    if ($('#intro')) return;
    setLastActive(Date.now() - IDLE_MS - 1000);
    location.reload();
  };

  const resetIdleTimer = () => {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(triggerIdleReload, IDLE_MS);
  };

  const startIdleWatcher = () => {
    setLastActive();
    resetIdleTimer();
    if (watcherStarted) return;
    watcherStarted = true;

    const onActivity = () => {
      if ($('#intro')) return;
      const now = Date.now();
      if (now - lastTouch > 5000) {
        lastTouch = now;
        setLastActive(now);
      }
      resetIdleTimer();
    };

    ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach((ev) => {
      addEventListener(ev, onActivity, { passive: true, capture: true });
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && !$('#intro')) {
        const last = getLastActive();
        if (!last || Date.now() - last >= IDLE_MS) {
          triggerIdleReload();
        } else {
          resetIdleTimer();
        }
      }
    });
  };

  const boot = () => {
    S.setup ? renderDash() : renderSetup();
    startIdleWatcher();
  };

  applyTheme();
  const lastActive = getLastActive();
  const isEntryOrIdle = !lastActive || Date.now() - lastActive >= IDLE_MS;
  const shouldRunIntro = S.intro !== 'off' && (S.intro === 'full' || isEntryOrIdle);
  if (!shouldRunIntro) {
    document.getElementById('boot')?.remove();
    boot();
  } else {
    runIntro({ first: !S.setup || S.intro !== 'quick', start: boot });
  }
})();
