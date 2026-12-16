/* Live filter for the PA 3311 glossary. Standalone, no dependencies.
   Block comments only (the site minifier strips line comments). */

(function () {
  "use strict";
  var q = document.getElementById("q");
  var terms = Array.prototype.slice.call(document.querySelectorAll(".term"));
  var countEl = document.getElementById("count");
  var noneEl = document.getElementById("none");
  var total = terms.length;

  /* Pre-lowercase each term's text once for fast matching. */
  terms.forEach(function (t) { t._hay = t.textContent.toLowerCase(); });

  function update() {
    var needle = q.value.trim().toLowerCase();
    var shown = 0;
    terms.forEach(function (t) {
      var hit = needle === "" || t._hay.indexOf(needle) !== -1;
      t.style.display = hit ? "" : "none";
      if (hit) shown++;
    });
    noneEl.style.display = shown === 0 ? "block" : "none";
    countEl.textContent = needle === ""
      ? (total + " terms")
      : (shown + " of " + total + " terms");
  }

  q.addEventListener("input", update);
  update();
})();
