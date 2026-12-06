/* 全スタンプ検索：絞り込み（JSがなくても全件が静的に表示されます） */
(function () {
  var cards = [].slice.call(document.querySelectorAll('#cats .cat'));
  if (!cards.length) return;
  var q = document.getElementById('q');
  var state = { kind: 'all', breed: '', genre: '', anim: false, prem: false, q: '' };

  function norm(s) { return (s || '').toLowerCase().replace(/[ぁ-ゖ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 96); }); }
  cards.forEach(function (c) { c._t = norm(c.getAttribute('data-t')) + ' ' + norm(c.querySelector('.t-breed').textContent); });

  function apply() {
    var words = norm(state.q).split(/\s+/).filter(Boolean), n = 0;
    cards.forEach(function (c) {
      var ok = (state.kind === 'all' || c.dataset.kind === state.kind) &&
        (!state.breed || c.dataset.breed === state.breed) &&
        (!state.genre || (' ' + c.dataset.genres + ' ').indexOf(' ' + state.genre + ' ') > -1) &&
        (!state.anim || c.dataset.anim === '1') && (!state.prem || c.dataset.prem === '1') &&
        words.every(function (w) { return c._t.indexOf(w) > -1; });
      c.hidden = !ok; if (ok) n++;
    });
    document.getElementById('count').textContent = n === cards.length ? '全' + n + 'セット' : n + 'セットが見つかりました';
    document.getElementById('none').hidden = n > 0;
    [].forEach.call(document.querySelectorAll('#breeds .f-chip'), function (b) {
      b.hidden = state.kind !== 'all' && b.dataset.kind !== state.kind;
      b.classList.toggle('on', b.dataset.breed === state.breed);
    });
    [].forEach.call(document.querySelectorAll('#kinds .f-btn'), function (b) { b.classList.toggle('on', b.dataset.kind === state.kind); });
    [].forEach.call(document.querySelectorAll('#genres .f-chip'), function (b) { b.classList.toggle('on', b.dataset.genre === state.genre); });
    [].forEach.call(document.querySelectorAll('#flags .f-chip'), function (b) { b.classList.toggle('on', state[b.dataset.flag]); });
    var h = [];
    if (state.kind !== 'all') h.push('kind=' + encodeURIComponent(state.kind));
    if (state.breed) h.push('breed=' + state.breed);
    if (state.genre) h.push('genre=' + state.genre);
    if (state.q) h.push('q=' + encodeURIComponent(state.q));
    try { history.replaceState(null, '', h.length ? '#' + h.join('&') : location.pathname); } catch (e) { }
  }
  function toggle(key, val) { state[key] = state[key] === val ? '' : val; apply(); }

  document.getElementById('kinds').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    state.kind = b.dataset.kind; state.breed = ''; apply();
  });
  document.getElementById('breeds').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) toggle('breed', b.dataset.breed); });
  document.getElementById('genres').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) toggle('genre', b.dataset.genre); });
  document.getElementById('flags').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { state[b.dataset.flag] = !state[b.dataset.flag]; apply(); } });
  q.addEventListener('input', function () { state.q = q.value; apply(); });
  document.getElementById('reset').addEventListener('click', function () { state = { kind: 'all', breed: '', genre: '', anim: false, prem: false, q: '' }; q.value = ''; apply(); });

  (location.hash || '').replace(/^#/, '').split('&').forEach(function (p) {
    var kv = p.split('='); if (kv.length < 2) return;
    var v = decodeURIComponent(kv[1]);
    if (kv[0] === 'kind') state.kind = v; else if (kv[0] === 'breed') state.breed = v;
    else if (kv[0] === 'genre') state.genre = v; else if (kv[0] === 'q') { state.q = v; q.value = v; }
  });
  apply();
})();
