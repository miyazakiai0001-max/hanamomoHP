// グッズ一覧の絞り込み（犬種 × アイテム）
(function () {
  var cards = [].slice.call(document.querySelectorAll(".gd"));
  var sel = { breed: "", group: "" };
  function apply() {
    var n = 0;
    cards.forEach(function (c) {
      var ok = (!sel.breed || c.dataset.breed === sel.breed) &&
               (!sel.group || c.dataset.groups.split(" ").indexOf(sel.group) >= 0);
      c.hidden = !ok;
      if (ok) n++;
    });
    [].forEach.call(document.querySelectorAll(".gd-sec"), function (s) {
      s.hidden = !s.querySelector(".gd:not([hidden])");
    });
    document.getElementById("gdCount").textContent = n + "デザイン";
    document.getElementById("gdNone").hidden = n > 0;
  }
  [["gdBreeds", "breed"], ["gdGroups", "group"]].forEach(function (p) {
    var box = document.getElementById(p[0]);
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      sel[p[1]] = b.dataset[p[1]];
      [].forEach.call(box.children, function (x) { x.classList.toggle("on", x === b); });
      apply();
    });
  });
})();
