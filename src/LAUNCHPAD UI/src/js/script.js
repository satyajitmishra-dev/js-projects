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
    theme: 'horizon',
    v: 4,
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
  WIDGETS.forEach(([id]) => {
    if (!S.widgets.find((w) => w.id === id)) S.widgets.push({ id, on: true });
  });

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

  /* ---------------- Horizon dynamic sky ---------------- */
  const SKY = [
    [0, '#04060e', '#0a1126', '#b8c6ff'],
    [4.5, '#0d1030', '#2a2052', '#c9b8ff'],
    [6, '#2a2a5e', '#c4607a', '#ffc4a8'],
    [8, '#2b5f94', '#e3a574', '#ffe3b0'],
    [12, '#0e4a7a', '#3d93bd', '#fff0c2'],
    [16, '#173f78', '#5b8fb8', '#ffeab0'],
    [18, '#3a2a6a', '#e0703c', '#ffc98a'],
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

  function sky() {
    const b = document.body.style;
    const props = ['--skyg', '--bg', '--acc', '--stars'];
    if (S.theme !== 'horizon') {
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
    document.body.dataset.theme = S.theme;
    sky();
  };

  let lastPt = { x: innerWidth / 2, y: innerHeight / 2 };
  addEventListener('pointerdown', (e) => {
    lastPt = { x: e.clientX, y: e.clientY };
  }, true);

  const setTheme = (t, after) => {
    if (t === S.theme) return;
    S.theme = t;
    save();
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
    `<section class="card ${cls}" data-id="${id}" aria-label="${title}"><div class="ch" draggable="true"><span class="ct"><svg viewBox="0 0 24 24">${ICO[id] || ''}</svg><span class="eyebrow">${title}</span></span><div class="acts">${acts || ''}</div></div>${inner}</section>`;

  const sub = () => {
    const o = S.tasks.filter((t) => !t.d).length;
    return `${o ? o + (o === 1 ? ' task' : ' tasks') + ' waiting' : 'Nothing waiting'} · ${S.pomo.done} focus ${S.pomo.done === 1 ? 'session' : 'sessions'} today`;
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

  function renderDash() {
    applyTheme();
    first = true;
    const nm = esc(S.name || 'Developer');
    app.innerHTML = `<div class="shell"><header class="top"><div class="brand">${LOGO}<span class="bn">LaunchPad</span></div><div id="ht"></div><span class="sp"></span><div class="pill"><button class="ibtn" id="hp" title="Shortcuts (?)" aria-label="Shortcuts"><b style="font:600 15px var(--f)">?</b></button><button class="ibtn" id="fm" title="Focus mode (F)"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/></svg><span class="lb">Focus</span></button><button class="ibtn" id="cmdk" title="Command bar (Ctrl/⌘ K)">${I.search}<span class="kbd">⌘K</span></button><button class="ibtn" id="set" aria-label="Settings" title="Settings">${I.gear}</button></div></header>
      <div class="scroll"><div class="hero"><div class="hl2"><h1>${splitWords(greeting() + ',', 0)} <span class="nm">${splitWords(nm + '.', 3)}</span></h1><p class="sub" id="sub">${sub()}</p></div>
        <div class="swrap"><div class="sbox"><button class="eng" id="eng" title="Tab switches search engine">${ENG[S.eng][0]}</button><input id="q" type="text" autocomplete="off" spellcheck="false" placeholder="Search or type > for commands" aria-label="Search"><span class="kbd">/</span><button class="ibtn" id="go" aria-label="Search" style="background:var(--acc);color:var(--accink)">${I.arrow}</button></div><div id="sug"></div></div></div>
      <main class="grid" id="grid"></main></div>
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

    const hints = [
      'Search or type > for commands',
      'Try: + buy milk (adds a task)',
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

        b.className = 'mute';
        b.innerHTML = 'Loading forecast…';
        refBtn?.classList.add('spin');

        try {
          const [curRes, fcRes] = await Promise.all([
            fetch(
              `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${encodeURIComponent(apiKey)}&units=metric`
            ),
            fetch(
              `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${encodeURIComponent(apiKey)}&units=metric`
            ),
          ]);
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
          b.className = 'mute';
          b.innerHTML = `Couldn't load weather (${esc(e.message)}).<br><button class="chip" style="margin-top:10px" data-retry>Retry</button> <button class="chip" style="margin-top:10px" data-city-err>Search location</button>`;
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
          if (t.d) burstEl(e.target);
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

  const beep = () => {
    try {
      const a = new AudioContext();
      const o = a.createOscillator();
      const g = a.createGain();
      o.connect(g);
      g.connect(a.destination);
      o.frequency.value = 660;
      g.gain.setValueAtTime(0.15, a.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 1);
      o.start();
      o.stop(a.currentTime + 1);
      setTimeout(() => a.close().catch(() => {}), 1100);
    } catch (e) {}
  };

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
      beep();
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
        snd.ctx.close();
      } catch (e) {}
      snd = null;
    }
    sndKind = 'off';
  }

  function playSound(k) {
    stopSound();
    if (k === 'off') return;
    try {
      const ctx = new AudioContext();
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
      snd = { ctx, src };
      sndKind = k;
    } catch (e) {
      toast('Audio is not available here');
    }
  }

  function openFocus() {
    if ($('.focus')) return;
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
          ? `<div id="db" class="mute">Fetching public stats…</div>`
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

  /* ---------------- Habits ---------------- */
  const streak = (h) => {
    let n = 0;
    let o = h.days[dkey(0)] ? 0 : 1;
    while (h.days[dkey(o)]) {
      n++;
      o++;
    }
    return n;
  };

  W.habits = {
    html: () =>
      cardShell(
        'habits',
        'Habits',
        `<span class="chip">last 7 days</span>`,
        `<form class="add" id="hf"><input type="text" placeholder="New habit, e.g. Read 20 pages" aria-label="New habit"><button class="btn pri" aria-label="Add">${I.plus}</button></form><div id="hl"></div>`
      ),
    mount(c) {
      const draw = () => {
        $('#hl', c).innerHTML = S.habits.length
          ? S.habits
              .map(
                (h) =>
                  `<div class="hab" data-h="${h.id}"><span class="hn">${esc(h.n)}</span><div class="dots">${[6, 5, 4, 3, 2, 1, 0]
                    .map(
                      (o) =>
                        `<button class="${h.days[dkey(o)] ? 'on' : ''} ${o === 0 ? 'td' : ''}" data-o="${o}" aria-label="${dkey(o)}" aria-pressed="${!!h.days[dkey(o)]}"></button>`
                    )
                    .join('')}</div><span class="st2">${streak(h)}d</span><button class="ibtn x" data-del aria-label="Delete habit" style="width:28px;height:28px">${I.x}</button></div>`
              )
              .join('')
          : '<div class="empty">Tiny daily habits compound. Add your first.</div>';
      };
      draw();
      $('#hf', c).onsubmit = (e) => {
        e.preventDefault();
        const i = $('input', c);
        if (!i.value.trim()) return;
        S.habits.push({ id: Date.now(), n: i.value.trim(), days: {} });
        i.value = '';
        save();
        draw();
      };
      $('#hl', c).onclick = (e) => {
        const r = e.target.closest('[data-h]');
        if (!r) return;
        const h = S.habits.find((x) => x.id == r.dataset.h);
        if (!h) return;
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
    const fav = (u) => {
      try {
        return 'https://www.google.com/s2/favicons?sz=64&domain=' + encodeURIComponent(new URL(u).hostname);
      } catch (e) {
        return '';
      }
    };

    el.innerHTML = `<div class="sc">${S.apps
      .map(
        (a, i) =>
          `<a class="dk" data-l="${esc(a[0])}" data-initial="${esc((a[0][0] || '?').toUpperCase())}" href="${esc(a[1])}" target="_blank" rel="noopener"><img src="${fav(a[1])}" alt=""><button class="x" data-rm="${i}" aria-label="Remove ${esc(a[0])}">${I.x}</button></a>`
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
        <div class="sec eyebrow">Your data</div><div class="row" style="flex-wrap:wrap"><button class="btn sm" id="ex">Export backup</button><button class="btn sm" id="im">Import backup</button><button class="btn sm" id="rs" style="color:#ff6b6b">Reset everything</button></div>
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
              save();
              buildGrid();
              toast('Task added');
            },
          },
        ];
      } else if (v) {
        const lv = v.toLowerCase();
        if (isUrl(v)) {
          items.push({
            l: 'Go to ' + v,
            k: 'open',
            run: () => openUrl(/^https?:\/\//i.test(v) ? v : 'https://' + v),
          });
        }
        items.push({
          l: `Search ${ENG[S.eng][0]} for “${v}”`,
          k: 'search',
          run: () => {
            S.recent = [v, ...(S.recent || []).filter((x) => x !== v)].slice(0, 6);
            save();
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
                  `<button class="${i === idx ? 'on' : ''}" data-i="${i}"><span>${esc(it.l)}</span><small>${esc(it.k)}</small></button>`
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
      q.value = '';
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
        const k = Object.keys(ENG);
        S.eng = k[(k.indexOf(S.eng) + 1) % k.length];
        save();
        $('#eng').textContent = ENG[S.eng][0];
        build();
      }
    };

    $('#eng').onclick = () => {
      const k = Object.keys(ENG);
      S.eng = k[(k.indexOf(S.eng) + 1) % k.length];
      save();
      $('#eng').textContent = ENG[S.eng][0];
    };
    $('#go').onclick = () => run(0);
  }

  /* ---------------- Global Keyboard Shortcuts ---------------- */
  document.addEventListener('keydown', (e) => {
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

  applyTheme();
  S.setup ? renderDash() : renderSetup();
})();
