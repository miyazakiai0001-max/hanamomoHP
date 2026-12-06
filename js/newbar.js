/* 新着スタンプバー：右から左へ自動で流れ、矢印・スワイプ・タップでめくれる */
(function () {
  var bar = document.querySelector('.nbar');
  if (!bar) return;
  var tr = bar.querySelector('.nbar-track');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var orig = [].slice.call(tr.children);
  for (var n = 0; n < 2; n++) orig.forEach(function (c) {   // 切れ目なく続くよう、同じものを2組つなげる（計3組）
    var k = c.cloneNode(true);
    k.setAttribute('aria-hidden', 'true'); k.tabIndex = -1;
    tr.appendChild(k);
  });
  var one = function () { return tr.scrollWidth / 3; };
  var pos = 0, last = 0, hold = 0, SPEED = 38; // px/秒
  function start() { tr.scrollLeft = one(); pos = tr.scrollLeft; }
  window.addEventListener('load', start); start();
  function pause(ms) { hold = Math.max(hold, performance.now() + ms); }
  function frame(t) {
    var dt = last ? Math.min(250, t - last) : 16; last = t;
    if (Math.abs(tr.scrollLeft - pos) > 2) pos = tr.scrollLeft;   // ユーザーが動かした位置に合わせる
    if (!reduce && t > hold && !document.hidden) {
      pos += SPEED * dt / 1000;
      tr.scrollLeft = pos;
    }
    var w = one();
    if (w > 0 && tr.scrollLeft >= 2 * w) { tr.scrollLeft -= w; pos = tr.scrollLeft; }
    else if (w > 0 && tr.scrollLeft < 0.25 * w) { tr.scrollLeft += w; pos = tr.scrollLeft; }
    requestAnimationFrame(frame);
  }
  ['pointerdown', 'touchstart', 'wheel', 'focusin'].forEach(function (e) { tr.addEventListener(e, function () { pause(4000); }, { passive: true }); });
  tr.addEventListener('mouseenter', function () { hold = Infinity; });
  tr.addEventListener('mouseleave', function () { hold = performance.now() + 800; });
  function go(dir) {
    var step = Math.max(200, tr.clientWidth * 0.8);
    pause(3500);
    tr.scrollTo({ left: tr.scrollLeft + dir * step, behavior: reduce ? 'auto' : 'smooth' });
  }
  bar.querySelector('.prev').addEventListener('click', function () { go(-1); });
  bar.querySelector('.next').addEventListener('click', function () { go(1); });
  tr.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1);
  });
  requestAnimationFrame(frame);
})();
