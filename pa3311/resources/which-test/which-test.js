/* "Which test do I use?" decision wizard for PA 3311.
   Standalone, no dependencies. Block comments only (the site minifier strips line comments). */

(function () {
  "use strict";

  /* The decision tree. A node is either a question (q + options) or a result (leaf). */
  var NODES = {
    start: {
      q: "What are you trying to do?",
      options: [
        { label: "Describe or summarize one variable", next: "describe" },
        { label: "Compare an average to a specific target number", next: "onesample" },
        { label: "Compare an average between groups or across time", next: "compare" },
        { label: "See how two numeric variables relate, or predict one", next: "relate" }
      ]
    },
    compare: {
      q: "How are your two sets of numbers related?",
      options: [
        { label: "Two separate groups (e.g., Metro vs. Non-Metro cities)", next: "independent" },
        { label: "The same units measured twice (e.g., 2019 vs. 2023, or before/after)", next: "paired" }
      ]
    },
    relate: {
      q: "What do you want from the relationship?",
      options: [
        { label: "Just its strength and direction", next: "correlation" },
        { label: "To predict it, quantify it, or hold other factors constant", next: "regression" }
      ]
    },

    describe: { result: {
      test: "Descriptive statistics + a histogram",
      mod: "Module 2 (standardize with a z-score in Module 3)",
      why: "You have one variable and want its center, spread, and shape — no comparison or relationship yet.",
      excel: "#descriptives",
      example: "Filter the city panel to 2024 and summarize sales_tax_alloc_per_capita: mean, median, SD, and a histogram showing the right skew."
    }},
    onesample: { result: {
      test: "One-sample t-test",
      mod: "Module 5",
      why: "You are comparing one group's average against a single fixed number (a target, benchmark, or claim).",
      excel: "#ttest",
      example: "Is the average per-capita sales tax across Texas cities different from a stated statewide benchmark?"
    }},
    independent: { result: {
      test: "Independent-samples t-test",
      mod: "Module 5",
      why: "You are comparing the averages of two separate groups made up of different units.",
      excel: "#ttest",
      example: "Per-capita sales tax for Metro cities vs. Non-Metro cities in 2024 — two different sets of cities. In Excel use 't-Test: Two-Sample Assuming Unequal Variances.'"
    }},
    paired: { result: {
      test: "Paired-samples t-test",
      mod: "Module 6",
      why: "The two columns are the SAME units measured twice, so each value in column 1 pairs with its partner in column 2. Pairing is what makes the test powerful — don't throw it away.",
      excel: "#ttest",
      example: "sales_tax_alloc for each city in 2019 vs. 2023 — same cities, two years, rows lined up. In Excel use 't-Test: Paired Two Sample for Means.'"
    }},
    correlation: { result: {
      test: "Correlation (r)",
      mod: "Module 7",
      why: "You want a single number for how strongly two numeric variables move together, and in which direction — not a prediction.",
      excel: "#regression",
      example: "=CORREL(taxable_sales, sales_tax_alloc) for one year, plus a scatterplot to see it."
    }},
    regression: { result: {
      test: "Regression (simple or multiple)",
      mod: "Module 7",
      why: "You want to predict or quantify Y from one or more predictors — 'a one-unit change in X moves Y by this much, holding the others constant.'",
      excel: "#regression",
      example: "Regress sales_tax_alloc on business_outlets, then add taxable_sales and watch the coefficient move (omitted-variable bias)."
    }}
  };

  var EXCEL = "../excel/";
  var box = document.getElementById("wiz");
  var path = [];   /* chosen option labels, for the breadcrumb */
  var stack = [];  /* visited node keys, for the Back button */

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }

  function crumbLine() {
    var c = el("p", "crumbs");
    c.innerHTML = path.length ? ("You chose: " + path.map(function (p) { return "<span>" + p + "</span>"; }).join(" → ")) : "&nbsp;";
    return c;
  }

  function render(key) {
    var node = NODES[key];
    box.innerHTML = "";
    box.appendChild(crumbLine());

    if (node.result) {
      var r = node.result;
      var wrap = el("div", "result");
      wrap.appendChild(el("p", "rtest", "→ " + r.test));
      wrap.appendChild(el("p", "rmod", r.mod));
      wrap.appendChild(el("p", null, "<strong>Why:</strong> " + r.why));
      wrap.appendChild(el("p", null, "<strong>Example:</strong> " + r.example));
      wrap.appendChild(el("p", null, '<a class="btn" href="' + EXCEL + r.excel + '">Excel steps for this test →</a>'));
      box.appendChild(wrap);

      var ctrls = el("div", "ctrls");
      var back = el("button", null, "← Back");
      back.onclick = goBack;
      var over = el("button", null, "Start over");
      over.onclick = reset;
      ctrls.appendChild(back);
      ctrls.appendChild(over);
      box.appendChild(ctrls);
      return;
    }

    box.appendChild(el("p", "q", node.q));
    node.options.forEach(function (opt) {
      var b = el("button", "opt", opt.label);
      b.onclick = function () {
        path.push(opt.label);
        stack.push(key);
        render(opt.next);
      };
      box.appendChild(b);
    });

    if (stack.length) {
      var ctrls2 = el("div", "ctrls");
      var back2 = el("button", null, "← Back");
      back2.onclick = goBack;
      ctrls2.appendChild(back2);
      box.appendChild(ctrls2);
    }
  }

  function goBack() {
    if (!stack.length) return;
    path.pop();
    render(stack.pop());
  }

  function reset() {
    path = [];
    stack = [];
    render("start");
  }

  reset();
})();
