// Practicum slides (scene / case / project) shared by the lessons (lessons.html) and the practicum section (practicum/).
// QSBI_PRACTICE.slides(activity, index, total) -> [{kind, kick, title, body, cls, style}]
(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ic(n) { return window.ICON ? ICON(n) : ''; }
    // ---- practice (redesigned 2026-11-29): scene = film set, case = breaking news + game show + reveal, project = sketchbook
  var LETTER = ['А', 'Б', 'В', 'Г'], ACT = ['I', 'II', 'III', 'IV', 'V'];
  var timer = function (min) { return '<div class="ptimer" data-min="' + min + '"><button class="tbtn" data-timer title="Таймер по желанию">' + ic('timer') + ' <span>' + min + ' мин</span></button></div>'; };
  var cap = function (t) { t = String(t); return t.charAt(0).toUpperCase() + t.slice(1); };
  var secret = function (t) { var m = String(t).match(/^(Секрет|Твой секрет):\s*(.*)$/); return m ? '<span class="secret">' + ic('eye') + ' секрет</span>' + esc(m[2]) : esc(t); };
  // per-activity art direction: motif icon by meaning, own colour, own pattern, own layout
  var ART_KEYS = [[/юрт/i,'home'],[/кафе|суп|меню|блюд|повар|ресторан|кухн/i,'cookie'],[/заказ|официант|гост[ья]/i,'handshake'],[/турист|экскурс|сокровищ|маршрут|путешеств/i,'map'],[/сувенир|наклейк|стикер/i,'sticker'],[/бауырсак|пирож|печень|еда|столов|овощ|мёд/i,'cookie'],
    [/лимонад/i,'lemon'],[/браслет|бусин/i,'beads'],[/шляп|ток-шоу|шоу/i,'party'],[/суд|присяжн|комитет|совет директор|совет/i,'users'],[/звон|мошен|антивирус|подвох/i,'shield'],
    [/страх|риск/i,'shield'],[/налог|чек|зарплат|расчётн/i,'pen'],[/нейросет|ИИ|промпт|ассистент|Duolingo|Bard/i,'brain'],[/башн|строит/i,'tools'],[/капитан|лидер|экспедиц|пещер|остров|лав[аы]/i,'flag'],
    [/герб|медал/i,'medal'],[/жюри|битв|батл|баттл|турнир/i,'trophy'],[/бренд|звезд|пресс-конф|обложк/i,'star'],[/вирус|челлендж|срочно/i,'flame'],[/запуск|маркетинг|стартап/i,'rocket'],
    [/ивент|праздник|фестивал|концерт|вудсток|live aid/i,'party'],[/дорожн|сценарн|план|расписан/i,'calendar'],[/мишен|цел[ьи]/i,'target'],[/инвест|акци|портфел|пузыр/i,'trend'],
    [/банк|кредит|депозит|долг|займ/i,'cash'],[/бюджет|кошел|копил|сейф|резерв|конверт|выручк|деньг|монет|миллион|прибыл/i,'coins'],[/реклам|блогер|ролик|зазыв|флаер|распаков|сторис|медвед/i,'megaphone'],
    [/плакат|рису|комикс|витрин|упаков|афиш|инфограф|брендбук|карта|вывеск/i,'palette'],[/тайн|детектив|секрет/i,'eye'],[/иде|изобрет|акул/i,'bulb'],[/писател|истори|цитат|эйнштейн/i,'book'],
    [/город|магазин|покуп|продав|прилав|ярмарк|товар/i,'cart'],[/школ/i,'school'],[/мир|страны/i,'globe']];
  var PAL = [['#1F5FBF','#DCE8FA'],['#D6336C','#FBE0EA'],['#0F8A6A','#D7F3EA'],['#E8590C','#FDE6D6'],['#7048E8','#E7E0FC'],['#0B7285','#D3EEF2'],['#C2255C','#F9DCE7'],['#5C940D','#E5F2D2'],['#B07A00','#FBEFCF'],['#364FC7','#DFE4FA']];
  var PATTERNS = ['dots', 'stripes', 'rings', 'confetti', 'waves', 'grid'];
  function hsh(t) { var h = 7; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; }
  function artOf(a) {
    var text = [a.title, a.setting, a.brief, a.hook, a.source].filter(Boolean).join(' '), icon = 'sparkles';
    for (var i = 0; i < ART_KEYS.length; i++) if (ART_KEYS[i][0].test(a.title)) { icon = ART_KEYS[i][1]; break; }
    if (icon === 'sparkles') for (var j = 0; j < ART_KEYS.length; j++) if (ART_KEYS[j][0].test(text)) { icon = ART_KEYS[j][1]; break; }
    var h = hsh(a.title), pal = PAL[h % PAL.length];
    return { icon: icon, a: pal[0], b: pal[1], pat: PATTERNS[(h >>> 4) % PATTERNS.length], lay: (h >>> 8) % 4, style: '--a:' + pal[0] + ';--b:' + pal[1] };
  }
  function artBlock(A) { return '<div class="art" aria-hidden="true"><span class="blob"></span><span class="dot d1"></span><span class="dot d2"></span><span class="dot d3"></span><span class="aic">' + ic(A.icon) + '</span></div>'; }
  function rolesHtml(roles, lay) {
    var init = function (n) { return esc(String(n).replace(/[«»"()]/g, '').trim().charAt(0).toUpperCase()); };
    if (lay === 1) return '<div class="cast bubbles">' + roles.map(function (r, i) { return '<div class="bub"><span class="av c' + (i % 5) + '">' + init(r.name) + '</span><div><b>' + esc(r.name) + '</b><p>' + secret(r.task) + '</p></div></div>'; }).join('') + '</div>';
    if (lay === 2) return '<div class="cast badges">' + roles.map(function (r, i) { return '<div class="idb"><span class="lan"></span><span class="hole"></span><b>' + esc(r.name) + '</b><span class="rl">Роль ' + (i + 1) + '</span><p>' + secret(r.task) + '</p></div>'; }).join('') + '</div>';
    if (lay === 3) return '<div class="cast script">' + roles.map(function (r) { return '<div class="sl"><b>' + esc(r.name.toUpperCase()) + '</b><p>' + secret(r.task) + '</p></div>'; }).join('') + '</div>';
    return '<div class="cast">' + roles.map(function (r, i) { return '<div class="castcard cc' + (i % 5) + '"><span class="ctag">Роль ' + (i + 1) + '</span><b>' + esc(r.name) + '</b><p>' + secret(r.task) + '</p></div>'; }).join('') + '</div>';
  }
  function stepsHtml(steps, lay, label) {
    if (lay % 2 === 1) return '<ol class="zz">' + steps.map(function (t, i) { return '<li><span class="zn">' + (i + 1) + '</span><p>' + esc(t) + '</p></li>'; }).join('') + '</ol>';
    return '<ol class="acts">' + steps.map(function (t, i) { return '<li><span class="actn">' + label + ' ' + (label === 'Акт' ? (ACT[i] || i + 1) : i + 1) + '</span><p>' + esc(t) + '</p></li>'; }).join('') + '</ol>';
  }

  function slides(a, n, total) {
    var S = [];
    function add(kind, kick, title, body, cls, style) { S.push({ kind: kind, kick: kick, title: title, body: body, cls: cls || '', style: style || '' }); }
      var no = (total > 1 ? 'Практикум ' + (n + 1) + '/' + total + ' · ' : 'Практикум · ');
      if (a.type === 'scene') {
        var A = artOf(a);
        add('scene', no + 'сцена · дубль 1 · ' + a.minutes + ' мин', a.title,
          artBlock(A) + '<p class="synopsis"><span class="tag">Синопсис</span>' + esc(a.setting) + '</p>' +
          rolesHtml(a.roles, A.lay) + stepsHtml(a.steps, A.lay, 'Акт') +
          '<div class="pfoot"><span class="action">' + ic('play') + ' Мотор!</span>' + timer(a.minutes) + '</div>', 'spractice pscene pat-' + A.pat, A.style);
        add('scene2', no + 'стоп-кадр', 'Стоп! Замрите!',
          '<div class="freeze">' + a.freeze.map(function (q) { return '<p>' + esc(cap(q.replace(/^Стоп-кадр!\s*/, ''))) + '</p>'; }).join('') + '</div>' +
          (a.twist ? '<div class="plot"><span class="lab">' + ic('bolt') + ' Поворот сюжета</span><p>' + esc(cap(a.twist.replace(/^Поворот:\s*/, ''))) + '</p></div>' : '') +
          '<div class="debrief"><span class="lab">' + ic('brain') + ' После сцены</span>' + a.debrief.map(function (d) { return '<span class="dq">' + esc(d) + '</span>'; }).join('') + '</div>', 'spractice pscene');
      } else if (a.type === 'project') {
        var A = artOf(a);
        add('project', no + 'проект · ' + a.minutes + ' мин', a.title,
          artBlock(A) + '<p class="brief">' + esc(a.brief) + '</p>' +
          (a.materials && a.materials.length ? '<div class="kit"><span class="lab">' + ic('tools') + ' Набор</span>' + a.materials.map(function (m) { return '<span class="kitem">' + ic('check') + ' ' + esc(m) + '</span>'; }).join('') + '</div>' : '') +
          (A.lay % 2 ? '<ol class="frames">' + a.steps.map(function (t, i) { return '<li><span class="fn">Шаг ' + (i + 1) + '</span><p>' + esc(t) + '</p></li>'; }).join('') + '</ol>'
            : '<ol class="stickies">' + a.steps.map(function (t, i) { return '<li class="st' + (i % 4) + '"><span class="sn">' + (i + 1) + '</span><p>' + esc(t) + '</p></li>'; }).join('') + '</ol>') +
          (a.rules && a.rules.length ? '<div class="redpen"><span class="lab">' + ic('pen') + ' Условия</span>' + a.rules.map(function (r) { return '<span>' + esc(r) + '</span>'; }).join('') + '</div>' : '') +
          '<div class="pfoot"><span class="action">' + ic('palette') + ' Рисуем!</span>' + timer(a.minutes) + '</div>', 'spractice pproj pat-' + A.pat, A.style);
        add('project2', no + 'вернисаж', 'Выставка работ',
          (a.twist ? '<div class="surprise"><span class="lab">' + ic('sparkles') + ' Карточка-сюрприз</span><p>' + esc(cap(a.twist.replace(/^Сюрприз:\s*/, ''))) + '</p></div>' : '') +
          '<div class="gallery"><div class="frame"><span class="lab">' + ic('photo') + ' Как показываем</span><p>' + esc(a.showcase) + '</p></div>' +
          '<div class="jury"><span class="lab">' + ic('trophy') + ' Жюри смотрит на</span>' + a.criteria.map(function (c) { return '<span class="jc">' + ic('star') + ' ' + esc(c) + '</span>'; }).join('') + '</div></div>' +
          '<div class="debrief"><span class="lab">' + ic('brain') + ' Обсуждаем</span>' + a.debrief.map(function (d) { return '<span class="dq">' + esc(d) + '</span>'; }).join('') + '</div>', 'spractice pproj');
      } else if (a.type === 'case') {
        var A = artOf(a);
        add('case', no + 'реальная история · ' + a.minutes + ' мин', a.title,
          artBlock(A) + '<div class="ticker"><span>' + ic('flame') + ' Срочно</span><b>' + esc(a.hook) + '</b></div>' +
          (A.lay % 2 ? '<ol class="tl">' + a.story.map(function (t) { return '<li><p>' + esc(t) + '</p></li>'; }).join('') + '</ol>'
            : '<div class="dossier">' + a.story.map(function (t, i) { return '<p><span class="dn">' + (i + 1) + '</span>' + esc(t) + '</p>'; }).join('') + '</div>') +
          '<span class="stamp">' + ic('book') + ' ' + esc(a.source) + '</span>', 'spractice pcase pat-' + A.pat, A.style);
        add('casev', no + 'ваш прогноз', a.question,
          '<div class="votes show">' + a.options.map(function (o, i) { return '<button class="vote v' + i + '" data-vote><span class="vl">' + LETTER[i] + '</span><span class="vt">' + esc(o) + '</span><span class="vc">0</span></button>'; }).join('') + '</div>' +
          '<p class="sub vhint">Руки вверх — и нажимайте на вариант, чтобы посчитать голоса.</p>' +
          '<div class="mission"><span class="lab">' + ic('users') + ' Миссия командам</span><p>' + esc(cap(a.teams.replace(/^Команды:\s*/, ''))) + '</p></div>' + timer(a.minutes), 'spractice pcase pat-' + A.pat, A.style);
        add('case2', no + 'разгадка', 'Что было на самом деле',
          '<div class="votes done">' + a.options.map(function (o, i) { return '<div class="vote v' + i + (i === a.answerIndex ? ' right' : '') + '"><span class="vl">' + LETTER[i] + '</span><span class="vt">' + esc(o) + '</span>' + (i === a.answerIndex ? ic('check') : '') + '</div>'; }).join('') + '</div>' +
          '<p class="big reveal-text">' + esc(a.reveal) + '</p>' +
          '<div class="moral"><span class="lab">' + ic('bulb') + ' Мораль</span><p>' + esc(a.takeaway) + '</p></div>', 'spractice pcase', A.style);
      }
    return S;
  }
  window.QSBI_PRACTICE = { slides: slides, artOf: artOf, esc: esc };
})();
