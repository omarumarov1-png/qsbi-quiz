// QSBI «Бизнес-мафия»: rules, role gallery and a host console (role deal by passing one device, night script, timer, market events, win check).
// Routes: #rules · #roles · #host
(function () {
  var app = document.getElementById('app'), tabs = document.getElementById('tabs');
  function ic(n) { return window.ICON ? ICON(n) : ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  document.getElementById('logo').innerHTML = ic('shield');

  // ───────── roles ─────────
  var R = {
    honest: { name: 'Честный предприниматель', was: 'мирный житель', team: 'good', c: '#1F5FBF', icon: 'users',
      does: 'Ночью «спит» — биржа закрыта. Днём на совете акционеров ищет рейдеров по словам и поступкам и голосует.',
      fact: 'В реальном бизнесе главная защита от рейдеров — прозрачная отчётность и внимательные партнёры.' },
    raider: { name: 'Рейдер', was: 'мафия', team: 'bad', c: '#E03131', icon: 'cash',
      does: 'Состоит в Теневом картеле. Ночью вместе с картелем выбирает компанию для «поглощения» — игрок выбывает.',
      fact: '«Рейдерский захват» — незаконное поглощение чужой компании через подделку документов, давление или обман.' },
    don: { name: 'Глава картеля', was: 'дон мафии', team: 'bad', c: '#F08C00', icon: 'flame',
      does: 'Руководит картелем, у него решающий голос при выборе цели. Ночью отдельно ищет Финансового детектива: ведущий показывает «да» или «нет».',
      fact: 'Мошеннические схемы часто строятся вокруг одного организатора — поэтому расследования ищут «бенефициара».' },
    detective: { name: 'Финансовый детектив', was: 'комиссар', team: 'good', c: '#0F8A6A', icon: 'eye',
      does: 'Ночью проверяет одного игрока: ведущий показывает «картель» или «честный». Днём может намекать, но раскрываться опасно.',
      fact: 'Финансовые расследователи «идут по деньгам»: сверяют доходы, траты и переводы, чтобы найти скрытые схемы.' },
    lawyer: { name: 'Корпоративный юрист', was: 'доктор', team: 'good', c: '#7048E8', icon: 'shield',
      does: 'Ночью защищает одну компанию: если картель выбрал её — поглощение сорвано. Себя — только один раз за игру, одного и того же — не две ночи подряд.',
      fact: 'Корпоративные юристы проверяют договоры и документы компании, чтобы её нельзя было захватить через «дыры» в бумагах.' },
    journalist: { name: 'Деловой журналист', was: 'журналист', team: 'good', c: '#1098AD', icon: 'megaphone',
      does: 'Ночью указывает на двух игроков: ведущий показывает, из одной ли они команды. Сами роли не раскрываются.',
      fact: 'Журналисты-расследователи раскрыли многие корпоративные скандалы, сопоставляя документы и связи компаний.' },
    lobbyist: { name: 'Лоббист', was: 'роль, которая «отвлекает» игрока ночью', team: 'good', c: '#D6336C', icon: 'handshake',
      does: 'Ночью приглашает одного игрока на «деловой ужин»: его ночная способность в эту ночь не работает. Если это рейдер — картель этой ночью никого не поглощает, если он выбирал один.',
      fact: 'Лоббисты продвигают интересы компаний перед властями; во многих странах их работа регулируется законом.' },
    auditor: { name: 'Аудитор', was: 'дополнительная роль', team: 'good', c: '#5C940D', icon: 'pen',
      does: 'Один раз за игру днём объявляет «Аудит!»: ведущий раскрывает роль последнего выбывшего игрока.',
      fact: 'Аудиторы независимо проверяют отчётность компании и подтверждают, что цифры честные.' },
    solo: { name: 'Корпоративный шпион', was: 'маньяк', team: 'solo', c: '#AE3EC9', icon: 'crazy',
      does: 'Играет сам за себя. Ночью может «выкрасть секреты» одного игрока — тот выбывает. Побеждает, если останется вдвоём с любым игроком.',
      fact: 'Промышленный шпионаж — кража коммерческих секретов; компании защищаются режимом коммерческой тайны.' }
  };
  var ORDER = ['honest', 'raider', 'don', 'detective', 'lawyer', 'journalist', 'lobbyist', 'auditor', 'solo'];
  // how many of each role by number of players
  function setup(n) {
    var bad = n >= 15 ? 4 : n >= 11 ? 3 : 2, s = { don: 1, raider: bad - 1, detective: 1, lawyer: 1, journalist: n >= 9 ? 1 : 0, lobbyist: n >= 10 ? 1 : 0, auditor: n >= 12 ? 1 : 0, solo: n >= 13 ? 1 : 0 };
    var used = 0; Object.keys(s).forEach(function (k) { used += s[k]; }); s.honest = n - used; return s;
  }

  var EVENTS = [
    ['Кризис ликвидности', 'Денег на рынке мало — и времени тоже: сегодня каждый говорит не больше 20 секунд.'],
    ['IPO', 'Игрок, которого ведущий выберет случайно, сегодня голосует двумя голосами — у его компании вышли акции.'],
    ['Налоговая амнистия', 'Сегодня никто не выбывает. Но каждый обязан назвать одного подозреваемого и объяснить почему.'],
    ['Утечка документов', 'Ведущий называет одну роль, которой НЕТ среди живых игроков (или которой не было в игре).'],
    ['Слияние компаний', 'Двое соседей слева от ведущего сегодня голосуют только вместе — договоритесь!'],
    ['Открытый аудит', 'Последний выбывший игрок раскрывает свою роль прямо сейчас.'],
    ['Пресс-конференция', 'Каждый живой игрок отвечает на один вопрос ведущего: «Чем занимается ваша компания?» — придумайте за 5 секунд.'],
    ['Биржевая паника', 'Голосование проходит молча: все показывают рукой на подозреваемого на счёт «три».'],
    ['Благотворительный фонд', 'Выбывший вчера игрок (если был) может сказать одну фразу-подсказку живым — без названия ролей.'],
    ['Тихий рынок', 'Ничего не происходит. Подозрительно спокойный день…']
  ];


  // ───────── morning news: funny, school-friendly stories for the host to read aloud ({n} = player) ─────────
  var NEWS_OUT = [
    'Этой ночью Теневой картель купил компанию {n} за три пачки печенья и старый калькулятор. {n} подписал договор, думая, что это открытка на день рождения.',
    'Ночью {n} получил письмо: «Поздравляем, вы выиграли бесплатный отпуск!». Утром оказалось, что отпуск бессрочный, а компания теперь принадлежит картелю.',
    'Компания {n} была поглощена прямо во время онлайн-совещания: {n} забыл выключить микрофон и случайно сказал «Да, согласен» на покупку собственной фирмы.',
    'Картель предложил {n} обменять компанию на «уникальную коллекцию NFT с котиками». Котики оказались нарисованы в Paint.',
    '{n} лёг спать богатым предпринимателем, а проснулся владельцем одной скрепки. Остальное картель «оптимизировал».',
    'Ночью рейдеры переклеили вывеску офиса {n}. Утром сотрудники пришли на работу в магазин «Носки у картеля» и не стали спорить.',
    '{n} доверил бухгалтерию «очень надёжному знакомому» из картеля. Знакомый посчитал всё очень надёжно — в свою пользу.',
    'Картель отправил {n} подарочную корзину с фруктами. Внутри был договор купли-продажи, а {n} подписал его банановой кожурой.',
    'Компания {n} закрылась из-за загадочного происшествия: все принтеры офиса одновременно напечатали «ВЫ ПРОДАНЫ» и ушли в отпуск.',
    '{n} пытался провести переговоры с картелем, но перепутал слова «продать» и «прославить». Теперь {n} знаменит — как бывший владелец компании.',
    'Ночью в офис {n} заползла налоговая черепаха, но, пока она дошла до двери, картель уже всё оформил.',
    'Картель пригласил {n} на ужин и заказал «счёт на компанию». Официант понял буквально.',
    '{n} нажал «Принять все условия», не прочитав. В условиях, на странице 847, было написано: «и компанию тоже».',
    'Рейдеры заменили пароль от сейфа {n} на «1234». Самое обидное — до этого пароль тоже был «1234».',
    '{n} стал жертвой акции «Купи одну компанию — вторую получи бесплатно». Компания {n} была второй.',
    'Картель сделал {n} предложение, от которого невозможно отказаться: бесплатную подписку на сериалы. {n} смотрит уже третий сезон и не заметил, что компании больше нет.',
    'Ночью курьер картеля доставил {n} коробку с надписью «Не открывать до утра». Утром коробка открылась сама и забрала все документы.',
    'Компания {n} объединилась с картелем. Точнее, картель объединился, а {n} просто вышел за кофе и не вернулся в бизнес.',
    '{n} попытался защититься, наняв охрану. Охранником оказался рейдер в костюме фикуса.',
    'Совет директоров {n} проголосовал за продажу компании. Совет директоров состоял из кота {n} и попугая. Оба оказались агентами картеля.',
    'Ночью картель запустил слух, что {n} продаёт компанию за одно мороженое. Пришло 300 покупателей, первым был картель — с пломбиром.',
    '{n} отправился на конференцию «Как защититься от рейдеров». Пока {n} конспектировал, рейдеры защитили его компанию от него самого.',
    'Утренняя биржевая сводка: акции компании {n} упали так низко, что их нашли археологи. Владелец — картель.',
    '{n} подписал важный документ ручкой картеля. Ручка писала исчезающими чернилами, а подпись — нет.',
    'Картель провёл «дружеское поглощение»: пришёл к {n} с тортом, сказал «давай дружить» и ушёл с компанией. Торт оставил.',
    'Ночью в компании {n} сломался Wi-Fi. Пока {n} перезагружал роутер, картель перезагрузил собственника.',
    '{n} получил SMS: «Ваша компания переходит в новые руки. Если это не вы — проигнорируйте». {n} проигнорировал.',
    'Картель обменял компанию {n} на «очень перспективный стартап по продаже снега зимой». Снег растаял.',
    '{n} решил сэкономить на юристе и заключил договор сам. В пункте «Подпись» стояло «Теневой картель, с любовью».',
    'Компанию {n} поглотили так тихо, что даже уборщица заметила это только по новым табличкам «Собственность картеля» на швабрах.'
  ];
  var NEWS_SAVED = [
    'Этой ночью картель пытался захватить компанию, но корпоративный юрист нашёл в договоре запятую не на своём месте. Сделка сорвалась! Все на месте.',
    'Рейдеры пришли ночью с документами, но юрист уже ждал их с чаем и Гражданским кодексом. Картель ушёл ни с чем.',
    'Ночью картель отправил «выгодное предложение», но юрист прочитал мелкий шрифт с лупой. Поглощение отменяется — никто не выбыл!',
    'Картель уже почти оформил сделку, но юрист вовремя крикнул «Возражаю!». Это сработало, хотя дело было не в суде, а в столовой.',
    'Этой ночью рейдеры перепутали адрес и захватили пустой склад с картонными коробками. Все компании целы, у картеля — много коробок.',
    'Картель пытался поглотить компанию, но юрист предъявил документы с печатью, подписью и наклейкой с единорогом. Рейдеры отступили в замешательстве.',
    'Ночью было тихо. Слишком тихо. Видимо, картель застрял в пробке. Все живы и при своих компаниях.',
    'Рейдеры начали захват, но у компании оказалась страховка от «внезапных поглощений по ночам». Юрист — гений!'
  ];
  var NEWS_VOTE = [
    'Совет акционеров постановил: {n} отправляется на налоговую проверку. Инспекторы уже несут 12 папок и термос.',
    'Решение совета: компания {n} закрывается на «переучёт». На очень-очень долгий переучёт.',
    '{n} покидает совет. На прощание {n} оставил визитку с надписью «Я был честным… наверное».',
    'Акционеры проголосовали. {n} уходит из бизнеса и открывает курсы «Как я выбыл из совета за 5 минут».',
    'По решению совета {n} отправлен на проверку. Если {n} честный — нам будет очень стыдно на следующем совещании.',
    '{n} выбывает. Пресс-секретарь компании {n} сообщает: «Без комментариев», — и уходит за кофе.',
    'Совет отправил {n} в отставку. {n} заявил, что всё равно хотел заняться выращиванием огурцов.',
    'Решение принято: {n} покидает рынок. Биржа отреагировала ростом акций на 0,0001%. Или это просто ветер.'
  ];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  // ───────── tabs / routing ─────────
  var TABS = [['rules', 'Правила', 'book'], ['roles', 'Роли', 'users'], ['host', 'Пульт ведущего', 'play']];
  function route() {
    var t = (location.hash || '#rules').slice(1); if (!TABS.some(function (x) { return x[0] === t; })) t = 'rules';
    tabs.innerHTML = TABS.map(function (x) { return '<button data-tab="' + x[0] + '" aria-pressed="' + (x[0] === t) + '">' + ic(x[2]) + ' ' + x[1] + '</button>'; }).join('');
    tabs.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { location.hash = b.getAttribute('data-tab'); }; });
    ({ rules: rules, roles: roles, host: host })[t]();
    window.scrollTo(0, 0);
  }

  function rules() {
    document.title = 'Бизнес-мафия · правила';
    app.innerHTML =
      '<section class="card hero"><span class="kick">Игра для класса · 6–16 игроков · 20–40 минут</span><h1>Бизнес-мафия: <em>Теневой картель</em></h1>' +
      '<p class="lede">В бизнес-городе работают честные компании. Но среди предпринимателей прячутся рейдеры — Теневой картель. Каждую ночь, пока биржа закрыта, они «поглощают» одну компанию. Каждый день совет акционеров решает, кого отправить на налоговую проверку.</p>' +
      '<div class="vs"><div class="side good"><b>Честный бизнес</b><p>Предприниматели, финансовый детектив, юрист, журналист, лоббист, аудитор. Побеждают, когда весь картель выведен из игры.</p></div><div class="vsm">VS</div>' +
      '<div class="side bad"><b>Теневой картель</b><p>Рейдеры и их глава. Побеждают, когда их столько же, сколько честных игроков.</p></div></div></section>' +
      '<section class="card sect"><h2>Ход игры</h2><div class="phases">' +
      '<div class="phase night"><span class="ph">' + ic('eye') + ' Ночь · биржа закрыта</span><h3>Все закрывают глаза</h3><ol>' +
      '<li>Картель просыпается и жестами выбирает компанию для поглощения.</li><li>Глава картеля ищет финансового детектива.</li><li>Детектив проверяет одного игрока.</li><li>Юрист выбирает, кого защитить.</li><li>Журналист сравнивает двоих, лоббист зовёт на «ужин» (если есть в игре).</li></ol></div>' +
      '<div class="phase day"><span class="ph">' + ic('users') + ' День · совет акционеров</span><h3>Все открывают глаза</h3><ol>' +
      '<li>Ведущий объявляет новости: кого поглотили (или «юристы отбили атаку»).</li><li>Ведущий тянет карточку рыночного события.</li><li>Обсуждение: каждый говорит по 40 секунд.</li><li>Выдвижение кандидатов на налоговую проверку.</li><li>Голосование. Выбывший произносит «пресс-релиз банкрота» — 30 секунд.</li></ol></div></div></section>' +
      '<section class="card sect"><h2>Главные правила</h2><div class="rules">' +
      rule(1, 'Ночью — тишина', 'Глаза закрыты, говорит только ведущий. Подглядывание — «нарушение биржевых правил», игрок выбывает.') +
      rule(2, 'Выбывший молчит', 'Поглощённая компания больше не участвует в обсуждении — только «пресс-релиз» сразу после выбывания.') +
      rule(3, 'Роли не показывают', 'Карточку роли нельзя показывать, а клясться «я честный» — можно сколько угодно.') +
      rule(4, 'Без обид', 'Обвиняем роль, а не человека. Игра — про логику и наблюдательность, а не про дружбу.') +
      rule(5, 'Ничья в голосовании', 'Если голоса разделились поровну — переголосование между лидерами; снова поровну — никто не выбывает.') +
      rule(6, 'Роль раскрывается?', 'Договоритесь до игры: «открытый отчёт» (роль выбывшего показывают) или «закрытый» (не показывают, сложнее).') +
      '</div></section>' +
      '<section class="card sect"><h2>Сколько каких ролей</h2><div class="scroll"><table class="table"><tr><th>Игроков</th><th>Картель</th><th>Детектив</th><th>Юрист</th><th>Журналист</th><th>Лоббист</th><th>Аудитор</th><th>Шпион</th><th>Честные</th></tr>' +
      [6, 8, 9, 10, 11, 12, 13, 15, 16].map(function (n) { var s = setup(n); return '<tr><td><b>' + n + '</b></td><td>' + (s.don + s.raider) + '</td><td>1</td><td>1</td><td>' + (s.journalist || '—') + '</td><td>' + (s.lobbyist || '—') + '</td><td>' + (s.auditor || '—') + '</td><td>' + (s.solo || '—') + '</td><td>' + s.honest + '</td></tr>'; }).join('') +
      '</table></div><p class="lede">Пульт ведущего раздаёт роли сам: выберите число игроков во вкладке «Пульт ведущего».</p></section>' +
      '<section class="card sect"><h2>Карточки рыночных событий</h2><p class="lede" style="margin:0">Каждый день ведущий тянет одну карточку — она меняет правила этого дня.</p><div class="events">' +
      EVENTS.map(function (e) { return '<div class="ev"><span class="ek">Событие дня</span><b>' + esc(e[0]) + '</b><p>' + esc(e[1]) + '</p></div>'; }).join('') + '</div></section>' +
      '<section class="card sect"><h2>Утренние новости: примеры</h2><p class="lede" style="margin:0">Утром ведущий не просто называет выбывшего, а зачитывает смешную новость. В пульте ведущего их ' + (NEWS_OUT.length + NEWS_SAVED.length + NEWS_VOTE.length) + ' — каждый раз случайная.</p><div class="events">' +
      [NEWS_OUT[0], NEWS_OUT[12], NEWS_SAVED[0], NEWS_VOTE[6]].map(function (t) { return '<div class="ev"><span class="ek">Новости</span><p>' + esc(t.replace(/\{n\}/g, 'Айдос')) + '</p></div>'; }).join('') + '</div></section>' +
      '<section class="card sect"><h2>Бизнес-бонус для урока</h2><div class="rules">' +
      rule('₸', 'Капитал компании', 'Перед игрой каждый придумывает название своей компании и чем она занимается — и называет его в первой речи.') +
      rule('?', 'Разбор после игры', 'Обсудите: по каким признакам вычисляли рейдеров? Как в реальном бизнесе защищаются от мошенников и захватов?') +
      '</div></section>';
  }
  function rule(n, t, d) { return '<div class="rule"><span class="n">' + n + '</span><div><b>' + esc(t) + '</b>' + esc(d) + '</div></div>'; }

  function roleCard(k, extraCls) {
    var r = R[k];
    var team = r.team === 'good' ? 'Честный бизнес' : r.team === 'bad' ? 'Теневой картель' : 'Сам за себя';
    return '<article class="role ' + (r.team === 'good' ? '' : r.team) + ' ' + (extraCls || '') + '" style="--c:' + r.c + '"><span class="blob" aria-hidden="true">' + ic(r.icon) + '</span>' +
      '<span class="team">' + team + '</span><h3>' + esc(r.name) + '</h3><span class="was">в классической мафии: ' + esc(r.was) + '</span>' +
      '<p>' + esc(r.does) + '</p><p class="fact"><b>Из жизни:</b> ' + esc(r.fact) + '</p></article>';
  }
  function roles() {
    document.title = 'Бизнес-мафия · роли';
    app.innerHTML = '<section class="card"><span class="kick">9 ролей</span><h2 style="margin-top:6px">Кто есть кто в бизнес-городе</h2><p class="lede">У каждой роли — способность в игре и настоящая профессия или явление из мира бизнеса.</p><p style="margin:14px 0 0"><a class="btn btn-red" href="cards.html">' + ic('download') + ' Карточки ролей для печати</a></p></section>' +
      '<div class="roles">' + ORDER.map(function (k) { return roleCard(k); }).join('') + '</div>';
  }

  // ───────── host console ─────────
  var G = null;
  try { G = JSON.parse(store('qsbi-mafia-game') || 'null'); } catch (e) {}
  function saveG() { store('qsbi-mafia-game', JSON.stringify(G)); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function host() {
    document.title = 'Бизнес-мафия · пульт ведущего';
    if (!G || G.stage === 'setup') return hostSetup();
    if (G.stage === 'deal') return hostDeal();
    return hostPlay();
  }
  function hostSetup() {
    var n = (G && G.n) || 10;
    app.innerHTML = '<section class="card sect"><span class="kick">Шаг 1 · настройка</span><h2>Сколько игроков?</h2>' +
      '<div class="stepper"><button id="minus" aria-label="Меньше">−</button><output id="n">' + n + '</output><button id="plus" aria-label="Больше">+</button></div>' +
      '<div class="mix" id="mix"></div>' +
      '<label class="field">Имена игроков (необязательно, каждое с новой строки)<textarea id="names" placeholder="Например:&#10;Айгерим&#10;Данияр&#10;…">' + esc(((G && G.names) || []).join('\n')) + '</textarea></label>' +
      '<div class="row"><button class="btn btn-red" id="go">' + ic('dice') + ' Раздать роли</button>' + (G && G.players ? '<button class="btn btn-ghost" id="resume">Продолжить прошлую игру</button>' : '') + '</div>' +
      '<p class="lede" style="margin:0">Роли раздаются случайно. Телефон или планшет передают по кругу: каждый смотрит свою роль и прячет её.</p></section>';
    function mix() { var s = setup(n); document.getElementById('n').textContent = n;
      document.getElementById('mix').innerHTML = ORDER.filter(function (k) { return s[k]; }).map(function (k) { return '<span class="' + (R[k].team !== 'good' ? 'bad' : '') + '">' + R[k].name + ' × ' + s[k] + '</span>'; }).join(''); }
    document.getElementById('minus').onclick = function () { n = Math.max(6, n - 1); mix(); };
    document.getElementById('plus').onclick = function () { n = Math.min(16, n + 1); mix(); };
    document.getElementById('go').onclick = function () {
      var names = document.getElementById('names').value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
      var s = setup(n), deck = []; ORDER.forEach(function (k) { for (var i = 0; i < (s[k] || 0); i++) deck.push(k); }); shuffle(deck);
      G = { stage: 'deal', n: n, names: names, players: deck.map(function (k, i) { return { name: names[i] || ('Игрок ' + (i + 1)), role: k, out: false }; }), i: 0, show: false, night: 0, auditUsed: false, log: [] };
      saveG(); host();
    };
    var r = document.getElementById('resume'); if (r) r.onclick = function () { G.stage = 'play'; G.phase = G.phase || 'night'; G.night = G.night || 1; saveG(); hostPlay(); };
    mix();
  }
  function hostDeal() {
    var p = G.players[G.i];
    app.innerHTML = '<section class="card reveal ' + (G.show ? '' : 'night') + '">' +
      '<span class="kick">Раздача ролей · ' + (G.i + 1) + ' из ' + G.players.length + '</span>' +
      (G.show ? '<div class="rcard">' + roleCard(p.role) + '</div><button class="btn btn-dark" id="next">Запомнил — спрятать и передать дальше</button>'
        : '<div class="who">' + esc(p.name) + '</div><p class="lede">Возьми устройство так, чтобы никто не видел экран.</p><button class="btn btn-red" id="show">' + ic('eye') + ' Показать мою роль</button>') +
      '</section>';
    if (G.show) document.getElementById('next').onclick = function () { G.show = false; G.i++; if (G.i >= G.players.length) { G.stage = 'play'; G.phase = 'night'; G.night = 1; } saveG(); host(); };
    else document.getElementById('show').onclick = function () { G.show = true; saveG(); hostDeal(); };
  }
  function alive(team) { return G.players.filter(function (p) { return !p.out && (!team || R[p.role].team === team); }); }
  function winner() {
    var bad = alive('bad').length, solo = alive('solo').length, all = alive().length;
    if (solo && all <= 2) return 'Победил корпоративный шпион!';
    if (!bad && !solo) return 'Победил честный бизнес! Картель раскрыт.';
    if (bad && bad >= all - bad) return 'Победил Теневой картель — он захватил рынок.';
    return '';
  }
  var NIGHT = [
    ['Биржа закрывается. Город засыпает…', 'Все закрывают глаза. Говорите медленно, выдержите паузу.'],
    ['Просыпается Теневой картель.', 'Рейдеры молча знакомятся (в первую ночь) и показывают пальцем на компанию для поглощения. Глава картеля решает при споре. Отметьте цель.'],
    ['Картель засыпает. Просыпается глава картеля.', 'Он показывает на игрока — вы киваете, если это финансовый детектив.'],
    ['Глава засыпает. Просыпается финансовый детектив.', 'Детектив показывает на игрока — вы показываете большой палец вверх (честный) или вниз (картель).'],
    ['Детектив засыпает. Просыпается корпоративный юрист.', 'Юрист показывает, кого защищает этой ночью.'],
    ['Юрист засыпает. Просыпаются дополнительные роли.', 'Журналист указывает на двух игроков (вы показываете: одна команда — кулаки вместе, разные — врозь). Лоббист выбирает гостя «делового ужина». Шпион выбирает жертву.'],
    ['Все засыпают… Биржа открывается!', 'Переходите к утренним новостям.']
  ];
  function hostPlay() {
    var w = winner();
    var ev = G.event ? '<div class="ev evdraw"><span class="ek">Событие дня</span><b>' + esc(G.event[0]) + '</b><p>' + esc(G.event[1]) + '</p></div>' : '';
    var night = G.phase === 'night';
    var step = NIGHT[Math.min(G.step || 0, NIGHT.length - 1)];
    app.innerHTML =
      (w ? '<section class="card winner">' + ic('trophy') + ' ' + esc(w) + '</section>' : '') +
      '<section class="card sect ' + (night ? 'night' : '') + '">' +
      '<span class="kick" style="' + (night ? 'color:#9FB4FF' : '') + '">' + (night ? 'Ночь ' + G.night + ' · биржа закрыта' : 'День ' + G.night + ' · совет акционеров') + '</span>' +
      (night ? '<div class="script"><div class="say">' + esc(step[0]) + '<small>' + esc(step[1]) + '</small></div>' +
        '<div class="row"><button class="btn btn-ghost" id="sprev">' + ic('chevl') + ' Назад</button>' + ((G.step || 0) < NIGHT.length - 1 ? '<button class="btn btn-red" id="snext">Дальше ' + ic('chevr') + '</button>' : '<button class="btn btn-red" id="toDay">' + ic('users') + ' Наступает день</button>') + '</div></div>'
        : newsBlock() + '<div class="row"><button class="btn btn-dark" id="draw">' + ic('dice') + ' Тянуть событие дня</button><button class="btn btn-ghost" id="t40">' + ic('timer') + ' Речь 40 с</button><button class="btn btn-ghost" id="t30">' + ic('timer') + ' Пресс-релиз 30 с</button><button class="btn btn-red" id="toNight">' + ic('eye') + ' Наступает ночь</button></div>' + ev +
          '<div class="timer" id="clock" hidden></div>') +
      '</section>' +
      '<section class="card sect"><div class="row" style="justify-content:space-between"><h2 style="font-size:20px">Игроки · в игре ' + alive().length + ' из ' + G.players.length + '</h2>' +
      '<label class="row" style="gap:6px;font-weight:700"><input type="checkbox" id="peek"' + (G.peek ? ' checked' : '') + '> показать роли (только ведущему)</label></div>' +
      '<p class="lede" style="margin:0">Нажмите на игрока, чтобы отметить выбывание (или вернуть). ' + (!G.auditUsed && G.players.some(function (p) { return p.role === 'auditor' && !p.out; }) ? 'Аудитор ещё может объявить аудит.' : '') + '</p>' +
      '<div class="plist">' + G.players.map(function (p, i) { var r = R[p.role]; return '<button class="pl' + (p.out ? ' out' : '') + '" data-pl="' + i + '"><span>' + esc(p.name) + '</span>' + (G.peek ? '<span class="rl' + (r.team !== 'good' ? ' bad' : '') + '">' + esc(r.name) + '</span>' : '<small>' + (p.out ? 'выбыл' : 'в игре') + '</small>') + '</button>'; }).join('') + '</div>' +
      '<div class="row"><button class="btn btn-ghost" id="reset">' + ic('cross') + ' Новая игра</button></div></section>';
    var q = function (id) { return document.getElementById(id); };
    if (night) {
      q('sprev').onclick = function () { G.step = Math.max(0, (G.step || 0) - 1); saveG(); hostPlay(); };
      if (q('snext')) q('snext').onclick = function () { G.step = (G.step || 0) + 1; saveG(); hostPlay(); };
      if (q('toDay')) q('toDay').onclick = function () { G.phase = 'day'; G.event = null; G.step = 0; saveG(); hostPlay(); };
    } else {
      q('draw').onclick = function () { G.event = EVENTS[Math.floor(Math.random() * EVENTS.length)]; saveG(); hostPlay(); };
      q('t40').onclick = function () { countdown(40); }; q('t30').onclick = function () { countdown(30); };
      q('toNight').onclick = function () { G.phase = 'night'; G.night++; G.step = 0; G.news = ''; saveG(); hostPlay(); };
    }
    if (!night) bindNews();
    q('peek').onchange = function () { G.peek = this.checked; saveG(); hostPlay(); };
    app.querySelectorAll('[data-pl]').forEach(function (b) { b.onclick = function () { var p = G.players[+b.getAttribute('data-pl')]; p.out = !p.out; saveG(); hostPlay(); }; });
    q('reset').onclick = function () { var keep = { stage: 'setup', n: G.n, names: G.names }; G = keep; saveG(); hostSetup(); };
  }

  function opts() { return alive().map(function (p) { var i = G.players.indexOf(p); return '<option value="' + i + '">' + esc(p.name) + '</option>'; }).join(''); }
  function newsBlock() {
    return '<div class="news"><span class="kick">' + ic('megaphone') + ' Утренние новости бизнес-города</span>' +
      '<div class="row"><select id="nwho" aria-label="Кого поглотили или выбрали">' + opts() + '</select><input id="nname" class="nname" placeholder="…или впишите имя" aria-label="Имя для новости">' +
      '<button class="btn btn-red" id="nout">' + ic('flame') + ' Поглощён ночью</button>' +
      '<button class="btn btn-ghost" id="nsave">' + ic('shield') + ' Атака отбита</button>' +
      '<button class="btn btn-ghost" id="nvote">' + ic('users') + ' Решение совета</button></div>' +
      (G.news ? '<blockquote class="story">' + esc(G.news) + '</blockquote>' : '') + '</div>';
  }
  function bindNews() {
    var who = function () { return G.players[+document.getElementById('nwho').value]; };
    var tell = function (list, out) { var typed = document.getElementById('nname').value.trim(), p = who(), nm = typed || (p ? p.name : 'кто-то'); G.news = pick(list).replace(/\{n\}/g, nm); if (out && p && !typed) p.out = true; saveG(); hostPlay(); };
    var b1 = document.getElementById('nout'), b2 = document.getElementById('nsave'), b3 = document.getElementById('nvote');
    if (b1) b1.onclick = function () { tell(NEWS_OUT, true); };
    if (b2) b2.onclick = function () { tell(NEWS_SAVED, false); };
    if (b3) b3.onclick = function () { tell(NEWS_VOTE, true); };
  }
  var tick = null;
  function countdown(s) {
    var el = document.getElementById('clock'); if (!el) return; clearInterval(tick); el.hidden = false;
    var left = s; el.textContent = left; el.style.color = '';
    tick = setInterval(function () { left--; el.textContent = left; if (left <= 5) el.style.color = '#C92A2A'; if (left <= 0) { clearInterval(tick); el.textContent = 'Время!'; } }, 1000);
  }

  window.addEventListener('hashchange', route);
  route();
})();
