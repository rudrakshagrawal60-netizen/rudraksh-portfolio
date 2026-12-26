(() => {
  "use strict";
  if (document.getElementById("portfolio-extras")) return;

  const host = document.createElement("section");
  host.id = "portfolio-extras";
  host.className = "px-extras";
  host.innerHTML = [
    '<div class="px-wrap">',
    '<header class="px-heading"><p class="px-eyebrow">Interactive Lab</p>',
    '<h2>ML Playground &amp; Project Demos</h2>',
    '<p>Explore a small model and browse project walkthroughs.</p></header>',
    '<div id="px-performance-slot"></div>',
    '<div id="px-ml" class="px-card">',
    '<h3>Live ML Playground</h3>',
    '<p>A logistic regression classifier trained in your browser on synthetic data. Classes A and B are illustrative.</p>',
    '<div class="px-ml-grid"><div class="px-controls">',
    '<label for="px-x">Feature 1 <output id="px-x-out" for="px-x"></output></label>',
    '<input id="px-x" type="range" min="0" max="100" value="55">',
    '<label for="px-y">Feature 2 <output id="px-y-out" for="px-y"></output></label>',
    '<input id="px-y" type="range" min="0" max="100" value="60">',
    '<label for="px-lambda">Regularization <output id="px-lambda-out" for="px-lambda"></output></label>',
    '<input id="px-lambda" type="range" min="0" max="0.5" step="0.01" value="0.05">',
    '<button id="px-reset" type="button">Reset model</button>',
    '<div class="px-result" id="px-prediction" role="status" aria-live="polite"></div>',
    '<p id="px-accuracy"></p></div>',
    '<div><svg id="px-chart" viewBox="0 0 360 252" role="img" aria-label="Classification regions and training samples"></svg>',
    '<p class="px-legend"><span>● Class A</span><span>● Class B</span><span>◆ Your input</span></p></div></div></div>',
    '<div id="px-demo-slot"></div></div>'
  ].join("");

  const contact = document.getElementById("contact");
  const main = document.querySelector("main");
  if (contact) contact.before(host);
  else (main || document.body).appendChild(host);

  // Synthetic training data: [feature 1, feature 2, class].
  const samples = [
    [12,22,0],[22,18,0],[26,38,0],[35,24,0],[38,44,0],
    [44,32,0],[18,48,0],[47,45,0],[28,53,0],
    [52,58,1],[62,48,1],[64,69,1],[74,56,1],[78,80,1],
    [86,68,1],[90,86,1],[67,88,1],[55,72,1]
  ];
  const x = document.getElementById("px-x");
  const y = document.getElementById("px-y");
  const lambda = document.getElementById("px-lambda");
  const chart = document.getElementById("px-chart");
  let weights = [0, 0, 0];
  const norm = value => (Number(value) - 50) / 25;
  const sigmoid = z => 1 / (1 + Math.exp(-Math.max(-35, Math.min(35, z))));
  const predict = (a, b) => sigmoid(weights[0] + weights[1] * norm(a) + weights[2] * norm(b));

  function train() {
    weights = [0, 0, 0];
    const penalty = Number(lambda.value);
    for (let step = 0; step < 600; step++) {
      const grad = [0, 0, 0];
      for (const [a, b, label] of samples) {
        const error = predict(a, b) - label;
        grad[0] += error;
        grad[1] += error * norm(a);
        grad[2] += error * norm(b);
      }
      weights[0] -= 0.15 * grad[0] / samples.length;
      weights[1] -= 0.15 * (grad[1] / samples.length + penalty * weights[1]);
      weights[2] -= 0.15 * (grad[2] / samples.length + penalty * weights[2]);
    }
    const correct = samples.filter(([a,b,label]) => Number(predict(a,b) >= 0.5) === label).length;
    document.getElementById("px-accuracy").textContent =
      "Training accuracy: " + Math.round(100 * correct / samples.length) + "% (" + samples.length + " synthetic samples).";
    drawChart();
  }

  function drawChart() {
    const left = 38, top = 12, width = 308, height = 200;
    const px = a => left + width * a / 100;
    const py = b => top + height * (1 - b / 100);
    let svg = "";
    for (let i = 0; i < 14; i++) {
      for (let j = 0; j < 10; j++) {
        const p = predict((i + 0.5) * 100 / 14, (j + 0.5) * 10);
        const fill = p >= 0.5 ? "#2dd4bf" : "#a78bfa";
        svg += '<rect x="' + (left + i * width / 14) + '" y="' + (top + (9-j) * height / 10) +
          '" width="' + (width / 14 + 0.5) + '" height="' + (height / 10 + 0.5) +
          '" fill="' + fill + '" opacity="0.18"/>';
      }
    }
    svg += '<rect x="' + left + '" y="' + top + '" width="' + width + '" height="' + height +
      '" fill="none" stroke="#94a3b8" stroke-width="1"/>';
    for (const [a,b,label] of samples) {
      svg += '<circle cx="' + px(a) + '" cy="' + py(b) + '" r="4.5" fill="' +
        (label ? "#2dd4bf" : "#a78bfa") + '" stroke="#0f172a" stroke-width="1.5"/>';
    }
    for (const n of [0,50,100]) {
      svg += '<text x="' + px(n) + '" y="227" text-anchor="middle">' + n + '</text>';
      svg += '<text x="30" y="' + (py(n)+4) + '" text-anchor="end">' + n + '</text>';
    }
    svg += '<text x="192" y="246" text-anchor="middle">Feature 1</text>';
    svg += '<text transform="translate(11 112) rotate(-90)" text-anchor="middle">Feature 2</text>';
    svg += '<path id="px-marker" fill="#fbbf24" stroke="#0f172a" stroke-width="1.5"/>';
    chart.innerHTML = svg;
    updatePrediction();
  }

  function updatePrediction() {
    const a = Number(x.value), b = Number(y.value);
    document.getElementById("px-x-out").textContent = a;
    document.getElementById("px-y-out").textContent = b;
    const p = predict(a,b);
    document.getElementById("px-prediction").textContent =
      "Prediction: Class " + (p >= 0.5 ? "B" : "A") +
      " · P(B): " + (p * 100).toFixed(1) + "%";
    const cx = 38 + 308 * a / 100, cy = 12 + 200 * (1 - b / 100);
    const marker = document.getElementById("px-marker");
    if (marker) marker.setAttribute("d", "M " + cx + " " + (cy-7) +
      " l 7 7 l -7 7 l -7 -7 Z");
  }

  function updateLambda() {
    document.getElementById("px-lambda-out").textContent = Number(lambda.value).toFixed(2);
  }
  x.addEventListener("input", updatePrediction);
  y.addEventListener("input", updatePrediction);
  lambda.addEventListener("input", updateLambda);
  lambda.addEventListener("change", train);
  document.getElementById("px-reset").addEventListener("click", () => {
    x.value = 55; y.value = 60; lambda.value = 0.05;
    updateLambda(); train();
  });
  updateLambda();
  train();
})();
