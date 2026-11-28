// QSBI practicum: every scene, real case and drawing project of the lessons in one place.
// Routes: #  = catalogue (filters remembered), #a-7-22-1 = activity (grade 7, lesson 22, 1st activity), …-s2 = board mode slide 2.
(function () {
  var app = document.getElementById('app');
  var ALL = window.QSBI_PRACTICUM || [], PR = window.QSBI_PRACTICE, esc = PR.esc;
  var TYPES = { scene: ['Сценка', 'Сценки'], case: ['Кейс', 'Кейсы'], project: ['Проект', 'Проекты'] };
  var f = { g: 0, t: '', q: '' }, shown = 30, cur = null, slides = [], present = -1;
  function ic(n) { return window.ICON ? ICON(n) : ''; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  try { var saved = JSON.parse(store('qsbi-practicum-f') || '{}'); f.g = saved.g || 0; f.t = saved.t || ''; } catch (e) {}
  function id(it) { return 'a-' + it.g + '-' + it.l + '-' + (it.n + 1); }
  function lead(a) { return a.setting || a.hook || a.brief || ''; }
  function go(h) { if (location.hash === h) route(); else location.hash = h; }

  function route() {
    var h = (location.hash || '').replace('#', ''), m = h.match(/^a-(\d+)-(\d+)-(\d+)(?:-s(\d+))?$/);
    if (!m) { closePresent(true); cur = null; return list(); }
    var it = ALL.filter(function (x) { return x.g === +m[1] && x.l === +m[2] && x.n === +m[3] - 1; })[0];
    if (!it) return go('#');
    if (cur !== it) { cur = it; detail(it); }
    if (m[4]) openPresent(+m[4] - 1); else closePresent(true);
  }

  function filtered() {
    var q = f.q.trim().toLowerCase();
    return ALL.filter(function (x) {
      if (f.g && x.g !== f.g) return false;
      if (f.t && x.a.type !== f.t) return false;
      if (q) { var t = (x.a.title + ' ' + lead(x.a) + ' ' + x.topic + ' ' + (x.a.source || '')).toLowerCase(); if (t.indexOf(q) < 0) return false; }
      return true;
    });
  }
  function chip(label, on, attr) { return '<button class="chip" ' + attr + ' aria-pressed="' + (on ? 'true' : 'false') + '">' + label + '</button>'; }
  function list() {
    document.title = 'Практикум QSBI';
    var cnt = { scene: 0, case: 0, project: 0 }; ALL.forEach(function (x) { cnt[x.a.type]++; });
    var grades = []; ALL.forEach(function (x) { if (grades.indexOf(x.g) < 0) grades.push(x.g); }); grades.sort(function (a, b) { return a - b; });
    app.innerHTML =
      '<section class="card phero"><span class="kick">Сценки · реальные кейсы · проекты с рисованием</span><h1 style="font-size:clamp(26px,5vw,40px);margin-top:8px">Практикум QSBI</h1>' +
      '<p class="lede">Готовые задания для уроков бизнеса: каждое можно сразу показать на доске — с ролями, таймером, голосованием и разбором.</p>' +
      '<div class="stats"><div class="stat"><b>' + ALL.length + '</b><span>заданий</span></div><div class="stat"><b>' + cnt.scene + '</b><span>сценок</span></div><div class="stat"><b>' + cnt.case + '</b><span>реальных кейсов</span></div><div class="stat"><b>' + cnt.project + '</b><span>проектов</span></div></div></section>' +
      '<section class="card filters">' +
      '<div class="frow"><span class="label">Класс</span>' + chip('Все', !f.g, 'data-g="0"') + grades.map(function (g) { return chip(g + ' кл', f.g === g, 'data-g="' + g + '"'); }).join('') + '</div>' +
      '<div class="frow"><span class="label">Тип</span>' + chip('Все', !f.t, 'data-t=""') + Object.keys(TYPES).map(function (t) { return chip(TYPES[t][1], f.t === t, 'data-t="' + t + '"'); }).join('') + '</div>' +
      '<div class="frow"><input class="search" id="q" type="search" placeholder="Поиск: суд, лимонад, мошенники, Шеклтон…" value="' + esc(f.q) + '" aria-label="Поиск по заданиям"></div></section>' +
      '<div id="res" class="stack"></div>';
    app.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () { f.g = +b.getAttribute('data-g'); save(); shown = 30; list(); }; });
    app.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { f.t = b.getAttribute('data-t'); save(); shown = 30; list(); }; });
    var q = document.getElementById('q'); q.oninput = function () { f.q = q.value; shown = 30; results(); };
    results();
  }
  function save() { store('qsbi-practicum-f', JSON.stringify({ g: f.g, t: f.t })); }
  function results() {
    var r = filtered(), box = document.getElementById('res');
    if (!r.length) { box.innerHTML = '<p class="empty">Ничего не нашлось — попробуйте другой класс или слово.</p>'; return; }
    box.innerHTML = '<div class="label">' + r.length + ' ' + plural(r.length) + '</div><div class="agrid">' + r.slice(0, shown).map(tile).join('') + '</div>' +
      (r.length > shown ? '<button class="btn btn-ghost more" id="more">Показать ещё ' + Math.min(30, r.length - shown) + '</button>' : '');
    var m = document.getElementById('more'); if (m) m.onclick = function () { shown += 30; results(); };
  }
  function plural(n) { return (n % 10 === 1 && n % 100 !== 11) ? 'задание' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? 'задания' : 'заданий'; }
  function tile(it) {
    var A = PR.artOf(it.a);
    return '<a class="atile" href="#' + id(it) + '" style="' + A.style + '"><span class="mini" aria-hidden="true">' + ic(A.icon) + '</span>' +
      '<span class="meta"><span class="tt">' + TYPES[it.a.type][0] + '</span><span class="tg">' + it.g + ' класс · урок ' + it.l + '</span><span class="tg">' + it.a.minutes + ' мин</span></span>' +
      '<b>' + esc(it.a.title) + '</b><p>' + esc(lead(it.a)) + '</p><span class="topic">' + esc(it.topic) + '</span></a>';
  }

  function detail(it) {
    slides = PR.slides(it.a, it.n, it.of);
    var same = ALL.filter(function (x) { return x.g === it.g && x.l === it.l; }), i = ALL.indexOf(it), p = ALL[i - 1], n = ALL[i + 1];
    app.innerHTML =
      '<nav class="crumbs"><a href="#">' + ic('chevl') + ' Все задания</a></nav>' +
      '<div class="actions card"><button class="btn btn-pink" id="present">' + ic('play') + ' Показать на доске</button>' +
      '<a class="btn btn-ghost" href="../lessons.html#g' + it.g + '-l' + it.l + '">' + ic('book') + ' Урок ' + it.l + ' · ' + it.g + ' класс</a>' +
      (same.length > 1 ? same.filter(function (x) { return x !== it; }).map(function (x) { return '<a class="btn btn-ghost" href="#' + id(x) + '">' + ic('chevr') + ' ' + esc(x.a.title) + '</a>'; }).join('') : '') + '</div>' +
      '<div class="slides" id="slides">' + slides.map(function (s, k) {
        return '<section class="slide k-' + s.kind + ' ' + s.cls + '"' + (s.style ? ' style="' + s.style + '"' : '') + ' data-i="' + k + '"><div class="shead"><span class="kick">' + esc(s.kick) + '</span><h2>' + esc(s.title) + '</h2></div><div class="sbody">' + s.body + '</div></section>';
      }).join('') + '</div>' +
      '<nav class="pn">' + (p ? '<a class="tile" href="#' + id(p) + '"><span>' + ic('chevl') + ' ' + p.g + ' кл · урок ' + p.l + '</span><b>' + esc(p.a.title) + '</b></a>' : '<span></span>') +
      (n ? '<a class="tile next" href="#' + id(n) + '"><span>' + n.g + ' кл · урок ' + n.l + ' ' + ic('chevr') + '</span><b>' + esc(n.a.title) + '</b></a>' : '') + '</nav>';
    document.title = it.a.title + ' · Практикум QSBI';
    document.getElementById('present').onclick = function () { go('#' + id(it) + '-s1'); };
    window.scrollTo(0, 0);
  }

  // board mode (same controls as the lessons: arrows / PageUp-PageDown clicker, Esc, F5, B = black screen)
  function openPresent(i) {
    i = Math.max(0, Math.min(slides.length - 1, i)); present = i;
    document.body.classList.add('presenting');
    app.querySelectorAll('.slide').forEach(function (el, k) { el.classList.toggle('on', k === i); if (k === i) el.scrollTop = 0; });
    var bar = document.getElementById('pbar');
    if (!bar) {
      bar = document.createElement('div'); bar.id = 'pbar'; bar.className = 'pbar';
      bar.innerHTML = '<button class="pbtn" data-p="exit" aria-label="Выйти из показа">' + ic('cross') + '</button><span class="pcount"></span>' +
        '<button class="pbtn" data-p="full" aria-label="Во весь экран">' + ic('expand') + '</button><button class="pbtn" data-p="prev" aria-label="Назад">' + ic('chevl') + '</button><button class="pbtn" data-p="next" aria-label="Дальше">' + ic('chevr') + '</button>';
      document.body.appendChild(bar);
    }
    bar.querySelector('.pcount').textContent = (i + 1) + ' / ' + slides.length;
    var want = '#' + id(cur) + '-s' + (i + 1); if (location.hash !== want) history.replaceState(null, '', want);
  }
  function closePresent(fromRoute) {
    if (present < 0 && !document.body.classList.contains('presenting')) return;
    present = -1; document.body.classList.remove('presenting');
    app.querySelectorAll('.slide.on').forEach(function (el) { el.classList.remove('on'); });
    var bar = document.getElementById('pbar'); if (bar) bar.remove(); blackout(false);
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
    if (!fromRoute && cur) history.replaceState(null, '', '#' + id(cur));
  }
  function step(d) { if (present >= 0) openPresent(present + d); }
  function blackout(on) {
    var b = document.getElementById('blackout'); if (on === undefined) on = !b;
    if (on && !b) { b = document.createElement('div'); b.id = 'blackout'; b.className = 'blackout'; document.body.appendChild(b); }
    if (!on && b) b.remove();
  }
  var timers = new WeakMap();
  function fmt(s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function runTimer(box) {
    var t = timers.get(box), btn = box.querySelector('[data-timer] span');
    if (t && t.id) { clearInterval(t.id); t.id = null; btn.textContent = 'Продолжить ' + fmt(t.left); box.classList.remove('run'); return; }
    if (!t || t.left <= 0) t = { left: +box.dataset.min * 60 };
    box.classList.add('run'); box.classList.remove('end');
    t.id = setInterval(function () { t.left--; btn.textContent = fmt(t.left); if (t.left <= 0) { clearInterval(t.id); t.id = null; box.classList.remove('run'); box.classList.add('end'); btn.textContent = 'Время! Ещё раз?'; } }, 1000);
    btn.textContent = fmt(t.left); timers.set(box, t);
  }
  document.addEventListener('click', function (e) {
    var tb = e.target.closest('[data-timer]'); if (tb) { runTimer(tb.closest('.ptimer')); return; }
    var v = e.target.closest('[data-vote]'); if (v) { var c = v.querySelector('.vc'); c.textContent = +c.textContent + 1; v.classList.add('hit'); setTimeout(function () { v.classList.remove('hit'); }, 200); return; }
    if (e.target.id === 'blackout') { blackout(false); return; }
    var p = e.target.closest('[data-p]');
    if (p) {
      var a = p.getAttribute('data-p');
      if (a === 'exit') closePresent(); if (a === 'prev') step(-1); if (a === 'next') step(1);
      if (a === 'full') { var el = document.documentElement; if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); else if (el.requestFullscreen) el.requestFullscreen().catch(function () {}); }
    }
  });
  document.addEventListener('keydown', function (e) {
    var k = e.key;
    if (k === 'F5' && cur) { e.preventDefault(); return openPresent(e.shiftKey && present >= 0 ? present : 0); }
    if (present < 0) return;
    if (document.getElementById('blackout')) { e.preventDefault(); blackout(false); return; }
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || k === ' ') { e.preventDefault(); step(1); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); step(-1); }
    else if (/^[bB.иИюЮ]$/.test(k)) { e.preventDefault(); blackout(true); }
    else if (k === 'Escape') closePresent();
    else if (k === 'Enter') { var t = app.querySelector('.slide.on [data-timer]'); if (t) t.click(); }
  });
  window.addEventListener('hashchange', route);
  route();
})();
