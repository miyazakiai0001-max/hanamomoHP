(function () {
  // mobile menu
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', false); }
    });
  }

  // scroll reveal
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 90 + 'ms'; io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }

  // note articles (data/articles.json is refreshed automatically by GitHub Actions)
  var box = document.getElementById('articles');
  if (box && window.fetch) {
    fetch('data/articles.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (list) {
        if (!Array.isArray(list) || !list.length) return;
        var esc = function (s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
        box.innerHTML = list.slice(0, 6).map(function (a) {
          var d = (a.date || '').slice(0, 10);
          var img = a.image
            ? '<img src="' + esc(a.image) + '" loading="lazy" width="640" height="360" alt="">'
            : '<img src="images/placeholder/note-01.svg" loading="lazy" width="640" height="360" alt="">';
          return '<article class="article reveal in"><div class="thumb">' + img + '</div><div class="body">' +
            '<time datetime="' + esc(d) + '">' + esc(d.replace(/-/g, '.')) + '</time>' +
            '<h3><a href="' + esc(a.url) + '" target="_blank" rel="noopener">' + esc(a.title) + '</a></h3>' +
            '<p>' + esc(a.summary) + '</p></div></article>';
        }).join('');
      })
      .catch(function () { /* keep static fallback */ });
  }
})();

/* アクセス数の集計（個人は特定しません。管理画面のアクセス数に使います） */
(function () {
  try {
    var path = location.pathname;
    if (path.indexOf('/admin') === 0 || location.hostname === 'localhost' || location.hostname === '127.0.0.1') return;
    var key = 'hm_hit:' + path;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
    fetch('/api/hit', { method: 'POST', headers: { 'content-type': 'application/json', 'x-hm': '1' }, body: JSON.stringify({ p: path }), keepalive: true });
  } catch (e) { /* ignore */ }
})();
