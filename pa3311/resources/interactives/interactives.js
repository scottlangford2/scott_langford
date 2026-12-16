/* Concept mini-interactives for PA 3311: normal curve, correlation, CLT.
   Standalone canvas widgets, no dependencies. Block comments only (minifier-safe). */

(function () {
  "use strict";

  var MAROON = "#501214", GOLD = "#6A5638", TINT = "#efe9df", LINE = "#d9d2c6",
      INK = "#1a1a1a", OK = "#1b7a3d";

  /* ---------- math helpers ---------- */
  function erf(x) {
    var s = x < 0 ? -1 : 1; x = Math.abs(x);
    var a1 = 0.254829592, a2 = -0.284496736, a3 = 1.421413741,
        a4 = -1.453152027, a5 = 1.061405429, p = 0.3275911;
    var t = 1 / (1 + p * x);
    var y = 1 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
    return s * y;
  }
  function normCDF(z) { return 0.5 * (1 + erf(z / Math.SQRT2)); }
  var spare = null;
  function randn() {
    if (spare !== null) { var v = spare; spare = null; return v; }
    var u = 0, w = 0;
    while (u === 0) u = Math.random();
    while (w === 0) w = Math.random();
    var r = Math.sqrt(-2 * Math.log(u));
    spare = r * Math.sin(2 * Math.PI * w);
    return r * Math.cos(2 * Math.PI * w);
  }
  function get(id) { return document.getElementById(id); }

  /* ======================================================= 1. NORMAL CURVE */
  (function normalCurve() {
    var cv = get("nc"); if (!cv) return;
    var ctx = cv.getContext("2d");
    var W = cv.width, H = cv.height, padL = 40, padR = 20, padB = 34, padT = 16;
    var mEl = get("nc_mean"), sdEl = get("nc_sd"), xEl = get("nc_x"), read = get("nc_read");

    function draw() {
      var mean = +mEl.value, sd = +sdEl.value, x = +xEl.value;
      var lo = mean - 4 * sd, hi = mean + 4 * sd;
      var toX = function (v) { return padL + (v - lo) / (hi - lo) * (W - padL - padR); };
      var pdf = function (v) { return Math.exp(-0.5 * Math.pow((v - mean) / sd, 2)) / (sd * Math.sqrt(2 * Math.PI)); };
      var peak = pdf(mean);
      var toY = function (d) { return (H - padB) - d / peak * (H - padB - padT); };

      ctx.clearRect(0, 0, W, H);
      /* shaded area below x */
      ctx.beginPath();
      ctx.moveTo(toX(lo), H - padB);
      for (var v = lo; v <= Math.min(x, hi); v += (hi - lo) / 400) ctx.lineTo(toX(v), toY(pdf(v)));
      ctx.lineTo(toX(Math.min(x, hi)), H - padB);
      ctx.closePath();
      ctx.fillStyle = "rgba(80,18,20,0.18)"; ctx.fill();
      /* curve */
      ctx.beginPath();
      for (var v2 = lo; v2 <= hi; v2 += (hi - lo) / 400) {
        var px = toX(v2), py = toY(pdf(v2));
        if (v2 === lo) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = MAROON; ctx.lineWidth = 2.5; ctx.stroke();
      /* baseline + mean + x lines */
      ctx.strokeStyle = LINE; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(padL, H - padB); ctx.lineTo(W - padR, H - padB); ctx.stroke();
      ctx.strokeStyle = GOLD; ctx.setLineDash([5, 4]); ctx.beginPath();
      ctx.moveTo(toX(mean), padT); ctx.lineTo(toX(mean), H - padB); ctx.stroke(); ctx.setLineDash([]);
      if (x >= lo && x <= hi) {
        ctx.strokeStyle = MAROON; ctx.lineWidth = 2; ctx.beginPath();
        ctx.moveTo(toX(x), padT); ctx.lineTo(toX(x), H - padB); ctx.stroke();
      }
      /* labels */
      ctx.fillStyle = INK; ctx.font = "12px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("mean " + mean, toX(mean), H - padB + 16);
      if (x >= lo && x <= hi) ctx.fillText("x = " + x, toX(x), padT + 2);

      var z = (x - mean) / sd, below = normCDF(z);
      read.innerHTML = "z-score <b>" + z.toFixed(2) + "</b> &nbsp;|&nbsp; proportion below x: <b>" +
        (below * 100).toFixed(1) + "%</b> &nbsp;|&nbsp; above: <b>" + ((1 - below) * 100).toFixed(1) + "%</b>";
    }
    [mEl, sdEl, xEl].forEach(function (e) { e.addEventListener("input", draw); });
    draw();
  })();

  /* ======================================================= 2. CORRELATION */
  (function correlation() {
    var cv = get("sc"); if (!cv) return;
    var ctx = cv.getContext("2d");
    var W = cv.width, H = cv.height, pad = 36, N = 90;
    var rEl = get("sc_r"), read = get("sc_read"), btn = get("sc_new");
    var xs = [], ys = [];

    function gen() {
      var r = +rEl.value, k = Math.sqrt(Math.max(0, 1 - r * r));
      xs = []; ys = [];
      for (var i = 0; i < N; i++) { var zx = randn(); xs.push(zx); ys.push(r * zx + k * randn()); }
      draw();
    }
    function pearson() {
      var n = xs.length, mx = 0, my = 0, i;
      for (i = 0; i < n; i++) { mx += xs[i]; my += ys[i]; } mx /= n; my /= n;
      var sxy = 0, sx = 0, sy = 0;
      for (i = 0; i < n; i++) { var dx = xs[i] - mx, dy = ys[i] - my; sxy += dx * dy; sx += dx * dx; sy += dy * dy; }
      return sxy / Math.sqrt(sx * sy);
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      var lo = -3, hi = 3;
      var toX = function (v) { return pad + (v - lo) / (hi - lo) * (W - 2 * pad); };
      var toY = function (v) { return (H - pad) - (v - lo) / (hi - lo) * (H - 2 * pad); };
      /* axes */
      ctx.strokeStyle = LINE; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad, toY(0)); ctx.lineTo(W - pad, toY(0)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(toX(0), pad); ctx.lineTo(toX(0), H - pad); ctx.stroke();
      /* points */
      ctx.fillStyle = "rgba(80,18,20,0.55)";
      for (var i = 0; i < xs.length; i++) { ctx.beginPath(); ctx.arc(toX(xs[i]), toY(ys[i]), 3.5, 0, 2 * Math.PI); ctx.fill(); }
      /* least-squares line */
      var r = pearson();
      ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(toX(lo), toY(r * lo)); ctx.lineTo(toX(hi), toY(r * hi)); ctx.stroke();
      read.innerHTML = "target r = <b>" + (+rEl.value).toFixed(2) + "</b> &nbsp;|&nbsp; actual r in this sample: <b>" +
        r.toFixed(2) + "</b> &nbsp;|&nbsp; R&sup2; = <b>" + (r * r).toFixed(2) + "</b>";
    }
    rEl.addEventListener("input", gen);
    btn.addEventListener("click", gen);
    gen();
  })();

  /* ======================================================= 3. CLT */
  (function clt() {
    var cv = get("clt"); if (!cv) return;
    var ctx = cv.getContext("2d");
    var W = cv.width, H = cv.height;
    var nEl = get("clt_n"), read = get("clt_read"), drawBtn = get("clt_draw"), resetBtn = get("clt_reset");
    var POPMEAN = 50;                         /* exponential population, mean 50, SD 50 */
    var XMAX = 150, BINS = 30, binW = XMAX / BINS;
    var means = [];

    /* True exponential draw (mean 50, SD 50) — NOT clamped, so the sample-mean statistics stay honest;
       the rare overflow is clamped only when choosing a histogram bin below. */
    function popSample() { return -POPMEAN * Math.log(1 - Math.random()); }
    function sampleMean(n) { var s = 0; for (var i = 0; i < n; i++) s += popSample(); return s / n; }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      var padL = 40, padR = 16;
      var topY0 = 18, topY1 = 150, botY0 = 210, botY1 = H - 30;
      var toX = function (v) { return padL + v / XMAX * (W - padL - padR); };

      /* --- population (top): exponential pdf --- */
      ctx.fillStyle = INK; ctx.font = "12px sans-serif"; ctx.textAlign = "left";
      ctx.fillText("Population (skewed) — one value at a time", padL, topY0 - 4);
      var pdf = function (x) { return (1 / POPMEAN) * Math.exp(-x / POPMEAN); };
      var peak = pdf(0);
      ctx.beginPath();
      for (var x = 0; x <= XMAX; x += XMAX / 300) {
        var px = toX(x), py = topY1 - pdf(x) / peak * (topY1 - topY0);
        if (x === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.strokeStyle = LINE; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(padL, topY1); ctx.lineTo(W - padR, topY1); ctx.stroke();

      /* --- sampling distribution of the mean (bottom): histogram --- */
      ctx.fillStyle = INK;
      ctx.fillText("Distribution of the sample AVERAGE (n = " + nEl.value + ")", padL, botY0 - 6);
      var counts = new Array(BINS).fill(0), i;
      for (i = 0; i < means.length; i++) {
        var b = Math.min(BINS - 1, Math.floor(means[i] / binW));
        counts[b]++;
      }
      var maxC = 1; for (i = 0; i < BINS; i++) if (counts[i] > maxC) maxC = counts[i];
      for (i = 0; i < BINS; i++) {
        if (!counts[i]) continue;
        var h = counts[i] / maxC * (botY1 - botY0);
        ctx.fillStyle = MAROON;
        ctx.fillRect(toX(i * binW) + 1, botY1 - h, (W - padL - padR) / BINS - 2, h);
      }
      ctx.strokeStyle = LINE; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(padL, botY1); ctx.lineTo(W - padR, botY1); ctx.stroke();
      /* true-mean marker */
      ctx.strokeStyle = OK; ctx.setLineDash([5, 4]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(toX(POPMEAN), botY0); ctx.lineTo(toX(POPMEAN), botY1); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = OK; ctx.font = "11px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("true mean " + POPMEAN, toX(POPMEAN), botY0 + 10);
      /* x labels */
      ctx.fillStyle = INK; ctx.textAlign = "center";
      [0, 50, 100, 150].forEach(function (t) { ctx.fillText(String(t), toX(t), botY1 + 16); });

      var n = +nEl.value, se = POPMEAN / Math.sqrt(n);
      var mm = 0; for (i = 0; i < means.length; i++) mm += means[i];
      mm = means.length ? mm / means.length : 0;
      var sdm = 0; for (i = 0; i < means.length; i++) sdm += Math.pow(means[i] - mm, 2);
      sdm = means.length > 1 ? Math.sqrt(sdm / (means.length - 1)) : 0;
      read.innerHTML = "samples drawn: <b>" + means.length + "</b> &nbsp;|&nbsp; average of the averages: <b>" +
        (means.length ? mm.toFixed(1) : "–") + "</b> (true 50) &nbsp;|&nbsp; spread of the averages: <b>" +
        (means.length ? sdm.toFixed(1) : "–") + "</b> &nbsp;|&nbsp; theory says SE = 50/√n = <b>" + se.toFixed(1) + "</b>";
    }
    function add(k) { var n = +nEl.value; for (var i = 0; i < k; i++) means.push(sampleMean(n)); draw(); }
    function reset() { means = []; draw(); }

    nEl.addEventListener("input", reset);
    drawBtn.addEventListener("click", function () { add(50); });
    resetBtn.addEventListener("click", reset);
    reset();
  })();

})();
