/* 全スタンプ検索：絞り込み・並び替え・もっと見る（JSがなくても全件が静的に表示されます） */
(function () {
  var cats = document.getElementById('cats');
  if (!cats) return;
  var cards = [].slice.call(cats.querySelectorAll('.cat'));
  var PAGE = 48;
  var state = { kind: 'all', breed: '', genre: '', anim: false, prem: false, soon: false, q: '', sort: 'new', limit: PAGE };
  var $ = function (id) { return document.getElementById(id); };

  function norm(s) { return (s || '').toLowerCase().replace(/[ぁ-ゖ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 96); }); }
  cards.forEach(function (c) { c._t = norm(c.getAttribute('data-t')) + ' ' + norm(c.querySelector('.breed').textContent); c._i = +c.dataset.i; });

  function apply(resetLimit) {
    if (resetLimit) state.limit = PAGE;
    var words = norm(state.q).split(/\s+/).filter(Boolean);
    var ok = cards.filter(function (c) {
      return (state.kind === 'all' || c.dataset.kind === state.kind) &&
        (!state.breed || c.dataset.breed === state.breed) &&
        (!state.genre || (' ' + c.dataset.genres + ' ').indexOf(' ' + state.genre + ' ') > -1) &&
        (!state.anim || c.dataset.anim === '1') && (!state.prem || c.dataset.prem === '1') && (!state.soon || c.dataset.soon === '1') &&
        words.every(function (w) { return c._t.indexOf(w) > -1; });
    });
    ok.sort(function (a, b) { return state.sort === 'new' ? a._i - b._i : b._i - a._i; });
    var rank = {};
    ok.forEach(function (c, i) { rank[c._i] = i; });
    cards.forEach(function (c) {
      var r = rank[c._i];
      if (r === undefined) { c.hidden = true; return; }
      c.style.order = r; c.hidden = r >= state.limit;
    });
    var n = ok.length;
    $('count').textContent = n === cards.length ? '全' + n + 'セット' : n + 'セットが見つかりました';
    $('none').hidden = n > 0;
    var more = $('more');
    more.hidden = n <= state.limit;
    more.textContent = 'もっと見る（残り' + Math.max(0, n - state.limit) + 'セット）';

    [].forEach.call(document.querySelectorAll('#breeds .bchip'), function (b) {
      b.hidden = state.kind !== 'all' && b.dataset.kind !== state.kind;
      b.classList.toggle('on', b.dataset.breed === state.breed);
    });
    [].forEach.call(document.querySelectorAll('#kinds .tab'), function (b) { b.classList.toggle('on', b.dataset.kind === state.kind); });
    [].forEach.call(document.querySelectorAll('#genres .gchip'), function (b) { b.classList.toggle('on', b.dataset.genre === state.genre); });

    var h = [];
    if (state.kind !== 'all') h.push('kind=' + encodeURIComponent(state.kind));
    if (state.breed) h.push('breed=' + state.breed);
    if (state.genre) h.push('genre=' + state.genre);
    if (state.q) h.push('q=' + encodeURIComponent(state.q));
    try { history.replaceState(null, '', h.length ? '#' + h.join('&') : location.pathname); } catch (e) { }
  }
  function toggle(key, val) { state[key] = state[key] === val ? '' : val; apply(true); }

  $('kinds').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { state.kind = b.dataset.kind; state.breed = ''; apply(true); } });
  $('breeds').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) toggle('breed', b.dataset.breed); });
  $('genres').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) toggle('genre', b.dataset.genre); });
  $('flags').addEventListener('change', function (e) { var i = e.target; if (i.dataset.flag) { state[i.dataset.flag] = i.checked; apply(true); } });
  $('q').addEventListener('input', function () { state.q = this.value; apply(true); });
  $('sort').addEventListener('change', function () { state.sort = this.value; apply(true); });
  $('more').addEventListener('click', function () { state.limit += PAGE; apply(false); });
  $('moreBreeds').addEventListener('click', function () {
    var o = $('breeds').classList.toggle('open');
    this.textContent = o ? '閉じる ▴' : 'ほかの種類も見る ▾';
  });
  $('reset').addEventListener('click', function () {
    state = { kind: 'all', breed: '', genre: '', anim: false, prem: false, soon: false, q: '', sort: 'new', limit: PAGE };
    $('q').value = ''; $('sort').value = 'new';
    [].forEach.call(document.querySelectorAll('#flags input'), function (i) { i.checked = false; });
    apply(true);
  });

  (location.hash || '').replace(/^#/, '').split('&').forEach(function (p) {
    var kv = p.split('='); if (kv.length < 2) return;
    var v = decodeURIComponent(kv[1]);
    if (kv[0] === 'kind') state.kind = v; else if (kv[0] === 'breed') state.breed = v;
    else if (kv[0] === 'genre') state.genre = v; else if (kv[0] === 'q') { state.q = v; $('q').value = v; }
  });
  if (state.breed) $('breeds').classList.add('open');
  apply(true);
})();
