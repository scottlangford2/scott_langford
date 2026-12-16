/* Analytical Techniques — infinite practice engine.
   Generates fresh, auto-graded problems for modules M1-M7, each flavored by one of
   the four running cases (PA cities / PS counties / Sports / Arts). Pure client-side,
   no build step, no network. NOTE: block comments only — the course website minifies
   inline scripts and strips line comments, so this file never uses them. */

(function () {
  "use strict";

  /* ---------- helpers ---------- */
  var R = Math.random;
  function rint(lo, hi) { return Math.floor(lo + R() * (hi - lo + 1)); }
  function rnum(lo, hi) { return lo + R() * (hi - lo); }
  function pick(a) { return a[Math.floor(R() * a.length)]; }
  function round(x, d) { var p = Math.pow(10, d || 0); return Math.round(x * p) / p; }
  function commas(n) { return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function money(n) { return "$" + commas(round(n)); }
  function money2(n) { return "$" + commas(round(n, 2).toFixed(2)); }
  function pct(x) { return round(x, 1) + "%"; }
  function mean(a) { return a.reduce(function (s, v) { return s + v; }, 0) / a.length; }
  function median(a) {
    var b = a.slice().sort(function (x, y) { return x - y; }), m = Math.floor(b.length / 2);
    return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
  }
  function sd(a) {
    var m = mean(a), s = a.reduce(function (t, v) { return t + (v - m) * (v - m); }, 0);
    return Math.sqrt(s / (a.length - 1));
  }

  /* ---------- the four running cases ---------- */
  var CASES = {
    PA: {
      label: "Cities", unit: "Texas city", units: "Texas cities", one: "a Texas city",
      measure: "per-capita sales-tax allocation", short: "per-capita allocation", fmt: money2, kind: "money"
    },
    PS: {
      label: "Counties", unit: "Texas county", units: "Texas counties", one: "a Texas county",
      measure: "voter turnout", short: "turnout", fmt: pct, kind: "pct"
    },
    SPORTS: {
      label: "College sports", unit: "university", units: "universities", one: "a university",
      measure: "athletics revenue", short: "athletics revenue", fmt: money, kind: "money"
    },
    ARTS: {
      label: "Arts nonprofits", unit: "arts nonprofit", units: "Texas arts nonprofits", one: "a Texas arts nonprofit",
      measure: "total revenue", short: "revenue", fmt: money, kind: "money"
    }
  };
  function chooseCase(sel) {
    if (sel && sel !== "any") return sel;
    return pick(["PA", "PS", "SPORTS", "ARTS"]);
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  /* realistic value draws per case for a single unit's level */
  function levelFor(key) {
    if (key === "PS") return rnum(42, 72);                 /* turnout % */
    if (key === "PA") return rnum(60, 1400);               /* $ per capita */
    if (key === "SPORTS") return rnum(900000, 55000000);   /* $ revenue */
    return rnum(80000, 9000000);                           /* ARTS $ revenue */
  }

  /* ---------- generators: each returns a question object ---------- */
  var GEN = {};

  GEN.M1 = function (key) {
    var c = CASES[key], name = cap(c.one);
    if (key === "PS") {
      var votes = rint(4000, 480000), vap = Math.round(votes / rnum(0.45, 0.70));
      var ans = votes / vap * 100;
      return {
        tags: ["M1 · Rates", c.label],
        prompt: "In 2020, <b>" + name + "</b> recorded <b>" + commas(votes) +
          "</b> votes from a voting-age population of <b>" + commas(vap) +
          "</b>. What was its voter turnout, as a percent?",
        mode: "numeric", answer: ans, tol: 0.2, unitHint: "%",
        solution: "Turnout = votes ÷ voting-age population × 100 = " + commas(votes) +
          " ÷ " + commas(vap) + " × 100 = <b>" + pct(ans) + "</b>. (A rate, not a raw count.)"
      };
    }
    if (key === "ARTS") {
      var rev = Math.round(levelFor("ARTS")), contrib = Math.round(rev * rnum(0.2, 0.9));
      var share = contrib / rev * 100;
      return {
        tags: ["M1 · Rates", c.label],
        prompt: "<b>" + name + "</b> reported <b>" + money(rev) + "</b> in total revenue, of which <b>" +
          money(contrib) + "</b> came from contributions. What share of revenue is contributions (percent)?",
        mode: "numeric", answer: share, tol: 0.3, unitHint: "%",
        solution: "Share = contributions ÷ revenue × 100 = " + money(contrib) + " ÷ " +
          money(rev) + " × 100 = <b>" + pct(share) + "</b>."
      };
    }
    /* PA or SPORTS: a per-unit dollar rate */
    var denomLabel = key === "SPORTS" ? "students enrolled" : "residents";
    var total, denom;
    if (key === "SPORTS") { denom = rint(6000, 60000); total = Math.round(denom * rnum(150, 900)); }
    else { denom = rint(600, 900000); total = Math.round(denom * rnum(60, 1200)); }
    var per = total / denom;
    return {
      tags: ["M1 · Rates", c.label],
      prompt: "<b>" + name + "</b> received <b>" + money(total) + "</b> in " + c.measure.replace("per-capita ", "").replace(" revenue", " revenue") +
        " and has <b>" + commas(denom) + "</b> " + denomLabel + ". What is the amount <i>per " +
        (key === "SPORTS" ? "student" : "resident") + "</i>?",
      mode: "numeric", answer: per, tol: Math.max(1, per * 0.01), unitHint: "$",
      solution: "Per-" + (key === "SPORTS" ? "student" : "capita") + " = total ÷ count = " + money(total) +
        " ÷ " + commas(denom) + " = <b>" + money2(per) + "</b>. Rates let you compare units of different size."
    };
  };

  GEN.M2 = function (key) {
    var c = CASES[key], name = c.label;
    var n = pick([5, 7]), vals = [];
    for (var i = 0; i < n; i++) vals.push(round(levelFor(key), key === "PS" ? 1 : 0));
    /* sometimes inject a big outlier to create skew */
    if (R() < 0.6) vals[rint(0, n - 1)] = round(levelFor(key) * (key === "PS" ? 1.2 : rnum(4, 9)), key === "PS" ? 1 : 0);
    var mu = mean(vals), md = median(vals), fmt = c.fmt;
    var shown = vals.map(fmt).join(", ");
    var mode = pick(["mean", "median", "skew"]);
    if (mode === "skew") {
      var correct = mu > md * 1.05 ? "Right-skewed (mean above median)" :
        (mu < md * 0.95 ? "Left-skewed (mean below median)" : "Roughly symmetric");
      return {
        tags: ["M2 · Shape", name],
        prompt: "For these " + CASES[key].units + " the mean of " + c.short + " is <b>" + fmt(mu) +
          "</b> and the median is <b>" + fmt(md) + "</b>. What is the shape of the distribution?",
        mode: "choice",
        choices: shuffle([
          { text: "Right-skewed (mean above median)", correct: correct.indexOf("Right") === 0 },
          { text: "Left-skewed (mean below median)", correct: correct.indexOf("Left") === 0 },
          { text: "Roughly symmetric", correct: correct.indexOf("Rough") === 0 }
        ]),
        solution: "Compare the two: mean " + fmt(mu) + " vs median " + fmt(md) +
          ". The mean is pulled toward the long tail, so the answer is <b>" + correct + "</b>."
      };
    }
    var ans = mode === "mean" ? mu : md;
    return {
      tags: ["M2 · Center", name],
      prompt: "Here is " + c.short + " for " + n + " " + CASES[key].units + ":<div class='data'>" + shown +
        "</div>Compute the <b>" + mode + "</b>.",
      mode: "numeric", answer: ans, tol: key === "PS" ? 0.2 : Math.max(1, ans * 0.01),
      unitHint: key === "PS" ? "%" : "$",
      solution: mode === "mean"
        ? "Mean = sum ÷ " + n + " = <b>" + fmt(mu) + "</b>."
        : "Sort the values and take the middle one (" + n + " values → the " + (Math.floor(n / 2) + 1) +
          "th): <b>" + fmt(md) + "</b>. The median resists outliers; the mean does not."
    };
  };

  GEN.M3 = function (key) {
    var c = CASES[key], name = cap(c.one), fmt = c.fmt;
    var m = levelFor(key), s = m * (key === "PS" ? 0.25 : rnum(0.4, 0.9));
    var variant = pick(["z", "x", "emp"]);
    if (variant === "emp") {
      var k = pick([1, 2]);
      var ans = k === 1 ? "About 68%" : "About 95%";
      return {
        tags: ["M3 · Normal", c.label],
        prompt: "Across " + c.units + ", " + c.short + " is roughly normal with mean <b>" + fmt(m) +
          "</b> and standard deviation <b>" + fmt(s) + "</b>. About what percent of " + c.units +
          " fall within <b>±" + k + "</b> standard deviation" + (k > 1 ? "s" : "") + " of the mean?",
        mode: "choice",
        choices: shuffle([
          { text: "About 68%", correct: k === 1 },
          { text: "About 95%", correct: k === 2 },
          { text: "About 50%", correct: false },
          { text: "About 99.7%", correct: false }
        ]),
        solution: "Empirical rule: ±1 sd ≈ 68%, ±2 sd ≈ 95%, ±3 sd ≈ 99.7%. Here ±" +
          k + " → <b>" + ans + "</b>."
      };
    }
    if (variant === "x") {
      var z = round(pick([-2, -1.5, -1, 1, 1.5, 2]) + rnum(-0.3, 0.3), 2);
      var x = m + z * s;
      return {
        tags: ["M3 · Normal", c.label],
        prompt: c.units.charAt(0).toUpperCase() + c.units.slice(1) + " have mean <b>" + fmt(m) +
          "</b> and sd <b>" + fmt(s) + "</b>. A unit has a z-score of <b>" + z +
          "</b>. What is its value of " + c.short + "?",
        mode: "numeric", answer: x, tol: Math.max(key === "PS" ? 0.3 : 1, Math.abs(x) * 0.01), unitHint: key === "PS" ? "%" : "$",
        solution: "x = mean + z × sd = " + fmt(m) + " + (" + z + ")×" + fmt(s) + " = <b>" + fmt(x) + "</b>."
      };
    }
    var xv = m + pick([-1, 1]) * s * rnum(0.2, 2.2);
    var zz = (xv - m) / s;
    return {
      tags: ["M3 · Normal", c.label],
      prompt: "<b>" + name + "</b> has " + c.short + " of <b>" + fmt(xv) +
        "</b>. Across all " + c.units + " the mean is <b>" + fmt(m) + "</b> and the standard deviation is <b>" +
        fmt(s) + "</b>. What is its z-score?",
      mode: "numeric", answer: zz, tol: 0.03, unitHint: "",
      solution: "z = (x − mean) ÷ sd = (" + fmt(xv) + " − " + fmt(m) + ") ÷ " + fmt(s) +
        " = <b>" + round(zz, 2) + "</b>. Positive means above average."
    };
  };

  GEN.M4 = function (key) {
    var c = CASES[key], fmt = c.fmt;
    var xbar = levelFor(key), s = xbar * (key === "PS" ? 0.22 : rnum(0.5, 1.1)), n = rint(30, 250);
    var mu = round(xbar * rnum(0.8, 1.15), key === "PS" ? 0 : 0);
    var se = s / Math.sqrt(n), t = (xbar - mu) / se;
    var variant = pick(["t", "decide"]);
    if (variant === "decide") {
      var tval = round(t, 2);
      var reject = Math.abs(tval) > 2;
      return {
        tags: ["M4 · Inference", c.label],
        prompt: "A one-sample t-test of mean " + c.short + " against a benchmark gives <b>t = " + tval +
          "</b> with a large sample. At the 5% level, what do you conclude?",
        mode: "choice",
        choices: shuffle([
          { text: "Reject the null — the mean differs from the benchmark", correct: reject },
          { text: "Fail to reject — the mean is consistent with the benchmark", correct: !reject },
          { text: "Accept the null as true", correct: false }
        ]),
        solution: "With a large sample the 5% cutoff is about ±2. |t| = " + Math.abs(tval) +
          (reject ? " > 2 → <b>reject</b>." : " ≤ 2 → <b>fail to reject</b>.") +
          " We never “accept” a null."
      };
    }
    return {
      tags: ["M4 · Inference", c.label],
      prompt: "A sample of <b>" + n + "</b> " + c.units + " has mean " + c.short + " <b>" + fmt(xbar) +
        "</b> and standard deviation <b>" + fmt(s) + "</b>. Test it against a benchmark of <b>" + fmt(mu) +
        "</b>: compute the one-sample <b>t</b> statistic.",
      mode: "numeric", answer: t, tol: 0.06, unitHint: "",
      solution: "SE = s ÷ √n = " + fmt(s) + " ÷ √" + n + " = " + fmt(se) +
        ". t = (mean − benchmark) ÷ SE = (" + fmt(xbar) + " − " + fmt(mu) + ") ÷ " + fmt(se) +
        " = <b>" + round(t, 2) + "</b>."
    };
  };

  GEN.M5 = function (key) {
    var c = CASES[key];
    var variant = pick(["which", "compute"]);
    if (variant === "which") {
      var scen = pick([
        { t: "comparing " + c.short + " for <b>metro</b> " + c.units + " against <b>rural</b> " + c.units + " (two different sets of units)", a: "Independent-samples t-test" },
        { t: "comparing the <b>same</b> " + c.units + " in <b>2019</b> and again in <b>2023</b>", a: "Paired-samples t-test" },
        { t: "testing whether the mean " + c.short + " equals a <b>fixed benchmark value</b>", a: "One-sample t-test" }
      ]);
      return {
        tags: ["M5 · Choosing a test", c.label],
        prompt: "You are " + scen.t + ". Which test is correct?",
        mode: "choice",
        choices: shuffle([
          { text: "Independent-samples t-test", correct: scen.a === "Independent-samples t-test" },
          { text: "Paired-samples t-test", correct: scen.a === "Paired-samples t-test" },
          { text: "One-sample t-test", correct: scen.a === "One-sample t-test" }
        ]),
        solution: "Two separate groups → independent; same units measured twice → paired; one group vs a fixed value → one-sample. Here: <b>" + scen.a + "</b>."
      };
    }
    var fmt = c.fmt, a = levelFor(key), b = a * rnum(0.6, 0.95), se = (a - b) / rnum(1.6, 4.5);
    var t = (a - b) / se;
    return {
      tags: ["M5 · Independent t", c.label],
      prompt: "Group A " + c.units + " average " + c.short + " <b>" + fmt(a) + "</b>; group B average <b>" +
        fmt(b) + "</b>. The standard error of the difference is <b>" + fmt(se) +
        "</b>. Compute the independent-samples <b>t</b>.",
      mode: "numeric", answer: t, tol: 0.06, unitHint: "",
      solution: "t = (mean A − mean B) ÷ SE = (" + fmt(a) + " − " + fmt(b) + ") ÷ " + fmt(se) +
        " = <b>" + round(t, 2) + "</b>."
    };
  };

  GEN.M6 = function (key) {
    var c = CASES[key], fmt = c.fmt;
    var variant = pick(["meandiff", "t", "which"]);
    if (variant === "which") {
      return {
        tags: ["M6 · Choosing a test", c.label],
        prompt: "You track the <b>same</b> " + c.units + " in two different years and want to know whether " +
          c.short + " changed. Which test fits?",
        mode: "choice",
        choices: shuffle([
          { text: "Paired-samples t-test", correct: true },
          { text: "Independent-samples t-test", correct: false },
          { text: "One-sample t-test", correct: false }
        ]),
        solution: "The same units are measured twice, so the two columns are linked → <b>paired t-test</b> on the within-unit differences."
      };
    }
    if (variant === "meandiff") {
      var n = pick([5, 6]), diffs = [];
      var base = key === "PS" ? rnum(2, 12) : (key === "PA" ? rnum(20, 120) : rnum(50000, 900000));
      for (var i = 0; i < n; i++) diffs.push(round(base * rnum(-0.4, 1.6), key === "PS" ? 1 : 0));
      var md = mean(diffs);
      return {
        tags: ["M6 · Paired", c.label],
        prompt: "For " + n + " " + c.units + ", the change in " + c.short +
          " (year 2 minus year 1) was:<div class='data'>" + diffs.map(fmt).join(", ") +
          "</div>Compute the <b>mean difference</b>.",
        mode: "numeric", answer: md, tol: key === "PS" ? 0.2 : Math.max(1, Math.abs(md) * 0.02), unitHint: key === "PS" ? "%" : "$",
        solution: "Mean difference = sum of the differences ÷ " + n + " = <b>" + fmt(md) +
          "</b>. The paired test runs on these differences, not the raw levels."
      };
    }
    var meandiff = key === "PS" ? rnum(3, 10) : (key === "PA" ? rnum(30, 90) : rnum(40000, 300000));
    var sdd = meandiff * rnum(0.8, 2.2), nn = rint(8, 60), se = sdd / Math.sqrt(nn), t = meandiff / se;
    return {
      tags: ["M6 · Paired", c.label],
      prompt: "Across <b>" + nn + "</b> " + c.units + ", the mean change in " + c.short + " is <b>" + fmt(meandiff) +
        "</b> with a standard deviation of the differences of <b>" + fmt(sdd) + "</b>. Compute the paired <b>t</b>.",
      mode: "numeric", answer: t, tol: 0.06, unitHint: "",
      solution: "SE = sd ÷ √n = " + fmt(sdd) + " ÷ √" + nn + " = " + fmt(se) +
        ". t = mean difference ÷ SE = " + fmt(meandiff) + " ÷ " + fmt(se) + " = <b>" + round(t, 2) + "</b>."
    };
  };

  GEN.M7 = function (key) {
    var c = CASES[key], fmt = c.fmt;
    var variant = pick(["predict", "slope", "r2"]);
    if (variant === "r2") {
      var r2 = round(rnum(0.1, 0.95), 2);
      return {
        tags: ["M7 · Regression", c.label],
        prompt: "A regression predicting " + c.short + " has <b>R² = " + r2 + "</b>. What does that mean?",
        mode: "choice",
        choices: shuffle([
          { text: Math.round(r2 * 100) + "% of the variation in " + c.short + " is explained by the predictor", correct: true },
          { text: "The prediction is correct " + Math.round(r2 * 100) + "% of the time", correct: false },
          { text: Math.round(r2 * 100) + "% of units fall exactly on the line", correct: false },
          { text: "The slope equals " + r2, correct: false }
        ]),
        solution: "R² is the share of <i>variation</i> in the outcome explained by the model → <b>" +
          Math.round(r2 * 100) + "%</b>. It is not an accuracy rate."
      };
    }
    /* build a plausible line y = b0 + b1 x */
    var b1, b0, xlab, ylab, x, xfmt;
    if (key === "PA") { b1 = 0.0057; b0 = 2709061; xlab = "taxable sales"; ylab = "allocation"; x = rint(5000000, 400000000); xfmt = money; }
    else if (key === "SPORTS") { b1 = 592; b0 = 1634959; xlab = "enrollment"; ylab = "athletics revenue"; x = rint(6000, 55000); xfmt = commas; }
    else if (key === "ARTS") { b1 = 0.75; b0 = 101476; xlab = "revenue"; ylab = "expenses"; x = rint(200000, 9000000); xfmt = money; }
    else { b1 = 0.0017; b0 = 0.425; xlab = "median income (in $1,000s)"; ylab = "turnout (proportion)"; x = rint(35, 95); xfmt = commas; }
    if (variant === "slope") {
      return {
        tags: ["M7 · Regression", c.label],
        prompt: "The fitted line is <b>" + ylab + " = " + (key === "PS" || key === "ARTS" ? b0 : commas(b0)) +
          " + " + b1 + " × " + xlab + "</b>. What does the slope " + b1 + " mean?",
        mode: "choice",
        choices: shuffle([
          { text: "Each extra unit of " + xlab + " predicts " + (b1 < 1 ? b1 : commas(b1)) + " more in " + ylab, correct: true },
          { text: xlab + " causes " + ylab, correct: false },
          { text: "It is the correlation between the two", correct: false },
          { text: "It is the predicted " + ylab + " when " + xlab + " is zero", correct: false }
        ]),
        solution: "The slope is the predicted change in " + ylab + " for a one-unit rise in " + xlab +
          ". (The intercept, not the slope, is the value when x = 0; and regression alone is not causation.)"
      };
    }
    var y = b0 + b1 * x;
    return {
      tags: ["M7 · Regression", c.label],
      prompt: "Using <b>" + ylab + " = " + (key === "PS" || key === "ARTS" ? b0 : commas(b0)) + " + " + b1 +
        " × " + xlab + "</b>, predict " + ylab + " when " + xlab + " = <b>" + xfmt(x) + "</b>.",
      mode: "numeric", answer: y, tol: Math.max(key === "PS" ? 0.01 : 1, Math.abs(y) * 0.01),
      unitHint: (key === "PS") ? "" : (key === "ARTS" || key === "PA" || key === "SPORTS" ? "$" : ""),
      solution: "Plug in x: " + ylab + " = " + (key === "PS" || key === "ARTS" ? b0 : commas(b0)) + " + " + b1 +
        " × " + commas(x) + " = <b>" + (key === "PS" ? round(y, 3) : money(y)) + "</b>."
    };
  };

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ---------- UI ---------- */
  var moduleSel = document.getElementById("module");
  var caseSel = document.getElementById("case");
  var elTags = document.getElementById("tags");
  var elPrompt = document.getElementById("prompt");
  var elInter = document.getElementById("interaction");
  var elFb = document.getElementById("feedback");
  var elSol = document.getElementById("solution");
  var elScore = document.getElementById("score");
  var solBtn = document.getElementById("solBtn");
  var newBtn = document.getElementById("newBtn");
  var right = 0, total = 0, current = null, answered = false;

  function newQuestion() {
    var mod = moduleSel.value;
    if (mod === "MIX") mod = pick(["M1", "M2", "M3", "M4", "M5", "M6", "M7"]);
    var key = chooseCase(caseSel.value);
    current = GEN[mod](key);
    answered = false;
    elTags.innerHTML = '<span class="tag">' + current.tags[0] + '</span><span class="tag case">' + current.tags[1] + "</span>";
    elPrompt.innerHTML = current.prompt;
    elFb.textContent = ""; elFb.className = "feedback";
    elSol.className = "solution"; elSol.innerHTML = "<h4>Worked solution</h4>" + current.solution;
    if (current.mode === "numeric") {
      var hint = current.unitHint ? ' <span class="muted">(' + (current.unitHint === "$" ? "dollars" : current.unitHint === "%" ? "percent" : "number") + ")</span>" : "";
      elInter.innerHTML = '<div class="answer-row"><input id="ans" type="text" inputmode="decimal" ' +
        'placeholder="your answer" autocomplete="off">' + hint +
        '<button class="btn primary" id="checkBtn" type="button">Check</button></div>';
      document.getElementById("checkBtn").onclick = checkNumeric;
      var inp = document.getElementById("ans");
      inp.focus();
      inp.onkeydown = function (e) { if (e.key === "Enter") checkNumeric(); };
    } else {
      var html = '<div class="choices">';
      current.choices.forEach(function (ch, i) { html += '<button type="button" data-i="' + i + '">' + ch.text + "</button>"; });
      html += "</div>";
      elInter.innerHTML = html;
      Array.prototype.forEach.call(elInter.querySelectorAll("button"), function (b) {
        b.onclick = function () { checkChoice(parseInt(b.getAttribute("data-i"), 10), b); };
      });
    }
  }

  function parseNum(s) { return parseFloat((s || "").replace(/[\s,$%]/g, "")); }

  function markAnswered(ok) {
    if (!answered) { answered = true; total++; if (ok) right++; elScore.textContent = "Score: " + right + " / " + total; }
  }

  function checkNumeric() {
    if (answered) return;
    var v = parseNum(document.getElementById("ans").value);
    if (isNaN(v)) { elFb.textContent = "Enter a number first."; elFb.className = "feedback bad"; return; }
    var ok = Math.abs(v - current.answer) <= current.tol;
    markAnswered(ok);
    elFb.textContent = ok ? "✓ Correct." : "✗ Not quite — the answer is " +
      formatAns(current.answer, current.unitHint) + ".";
    elFb.className = "feedback " + (ok ? "ok" : "bad");
    elSol.className = "solution show";
  }

  function formatAns(a, hint) {
    if (hint === "$") return money2(a);
    if (hint === "%") return round(a, 1) + "%";
    return round(a, 2).toString();
  }

  function checkChoice(i, btn) {
    if (answered) return;
    var ok = current.choices[i].correct;
    markAnswered(ok);
    Array.prototype.forEach.call(elInter.querySelectorAll("button"), function (b, j) {
      if (current.choices[j].correct) b.className = "pick-ok";
      else if (j === i) b.className = "pick-bad";
      b.disabled = true;
    });
    elFb.textContent = ok ? "✓ Correct." : "✗ Not quite.";
    elFb.className = "feedback " + (ok ? "ok" : "bad");
    elSol.className = "solution show";
  }

  solBtn.onclick = function () { elSol.className = "solution show"; if (!answered) markAnswered(false); };
  newBtn.onclick = newQuestion;
  moduleSel.onchange = newQuestion;
  caseSel.onchange = newQuestion;

  newQuestion();
})();
