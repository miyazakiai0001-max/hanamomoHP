// お正月特集：発売前の新作を 種類・タイプ・発売日・キーワードで絞り込み
(function () {
  var box = document.getElementById("upFilter");
  if (!box) return;
  var items = [].slice.call(document.querySelectorAll(".ny-upcoming .up"));
  var st = { form: "", kind: "", tag: "", day: "", q: "" };
  function norm(s) { return (s || "").toLowerCase().replace(/[ぁ-ゖ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 96); }); }
  items.forEach(function (a) { a._t = norm(a.dataset.t); a._g = " " + a.dataset.tags + " "; });
  function apply() {
    var words = norm(st.q).split(/\s+/).filter(Boolean), n = 0;
    items.forEach(function (a) {
      var ok = (!st.form || a.dataset.form === st.form) && (!st.kind || a.dataset.kind === st.kind) && (!st.tag || a._g.indexOf(" " + st.tag + " ") > -1) &&
        (!st.day || a.dataset.d === st.day) && words.every(function (w) { return a._t.indexOf(w) > -1; });
      a.hidden = !ok; if (ok) n++;
    });
    [].forEach.call(document.querySelectorAll(".up-group"), function (g) { g.hidden = !g.querySelector(".up:not([hidden])"); });
    [].forEach.call(document.querySelectorAll(".up-kind"), function (k) {
      var el = k.nextElementSibling, any = false;
      while (el && el.classList.contains("up-group")) { if (!el.hidden) any = true; el = el.nextElementSibling; }
      k.hidden = !any;
    });
    document.getElementById("upCount").textContent = (n === items.length ? "" : "絞り込み中：") + n + "セット";
    document.getElementById("upNone").hidden = n > 0;
    [].forEach.call(box.querySelectorAll(".up-chips"), function (row) {
      [].forEach.call(row.children, function (b) { b.classList.toggle("on", b.dataset.v === st[row.dataset.g]); });
    });
    [].forEach.call(document.querySelectorAll(".up-pick"), function (b) { b.classList.toggle("on", b.dataset.tag ? b.dataset.tag === st.tag : b.dataset.form === st.form); });
  }
  box.addEventListener("click", function (e) {
    var b = e.target.closest(".up-chips button");
    if (b) { st[b.parentNode.dataset.g] = b.dataset.v; apply(); }
    if (e.target.id === "upReset") { st = { form: "", kind: "", tag: "", day: "", q: "" }; document.getElementById("upQ").value = ""; apply(); }
  });
  document.getElementById("upQ").addEventListener("input", function () { st.q = this.value; apply(); });
  [].forEach.call(document.querySelectorAll(".up-pick"), function (b) {
    b.addEventListener("click", function () { if (b.dataset.form) st.form = st.form === b.dataset.form ? "" : b.dataset.form; else st.tag = st.tag === b.dataset.tag ? "" : b.dataset.tag; apply(); box.scrollIntoView({ block: "start" }); });
  });
})();
