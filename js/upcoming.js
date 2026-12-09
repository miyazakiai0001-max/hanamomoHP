// お正月特集：発売日で絞り込み
(function () {
  var box = document.getElementById("upChips");
  if (!box) return;
  var items = [].slice.call(document.querySelectorAll(".ny-upcoming .up"));
  box.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var d = b.dataset.d, n = 0;
    [].forEach.call(box.children, function (x) { x.classList.toggle("on", x === b); });
    items.forEach(function (a) { var ok = !d || a.dataset.d === d; a.hidden = !ok; if (ok) n++; });
    [].forEach.call(document.querySelectorAll(".up-group"), function (g) { g.hidden = !g.querySelector(".up:not([hidden])"); });
    [].forEach.call(document.querySelectorAll(".up-kind"), function (k) {
      var el = k.nextElementSibling, any = false;
      while (el && el.classList.contains("up-group")) { if (!el.hidden) any = true; el = el.nextElementSibling; }
      k.hidden = !any;
    });
    document.getElementById("upCount").textContent = n + "セット";
  });
})();
