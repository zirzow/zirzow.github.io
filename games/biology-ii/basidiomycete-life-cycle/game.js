const stageArt = [
  "leaf-litter",
  "underground-soil",
  "underground-soil",
  "underground-soil",
  "forest-floor",
  "decaying-wood",
  "mushroom-gills",
  "mushroom-gills",
];
const foodArt = ["leaf-litter", "decaying-wood", "leaf-litter"].map((name) => {
  const picture = new Image();
  picture.src = "assets/" + name + ".webp";
  return picture;
});
const motionReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
const scrollBehavior = () => (motionReduced.matches ? "instant" : "smooth");
const sporeArt = new Image();
sporeArt.src = "assets/basidiospore.png";
const $ = (id) => document.getElementById(id),
  G = $("game"),
  Q = $("quiz"),
  F = $("feedback");
let stage = -1,
  start = 0,
  score = 0,
  correct = 0,
  answered = 0,
  nutrients = 0,
  locked = false,
  cleanup = () => {};
const titles = [
  "A new beginning",
  "The underground kingdom",
  "Finding a compatible partner",
  "Two nuclei, one network",
  "The awakening",
  "Build a mushroom",
  "The genetic transformation",
  "Into the wind",
];
const questions = [
  [
    "What is the nuclear condition of a typical basidiospore?",
    [
      "Diploid (2n)",
      "Haploid (n)",
      "Dikaryotic (n+n)",
      "Tetraploid",
      "No chromosomes",
    ],
    1,
    "A typical basidiospore contains a haploid nucleus.",
  ],
  [
    "How does this fungus obtain nutrients?",
    [
      "Photosynthesis",
      "Swallows leaves whole",
      "Extracellular digestion and absorption",
      "Nitrogen fixation only",
      "Absorbs sunlight",
    ],
    2,
    "Enzymes digest organic matter outside the hyphae, and soluble products are absorbed.",
  ],
  [
    "What is the fusion of compatible cytoplasm called?",
    ["Meiosis", "Karyogamy", "Mitosis", "Plasmogamy", "Germination"],
    3,
    "Plasmogamy joins cytoplasm without immediately fusing nuclei.",
  ],
  [
    "What happens during dikaryotic vegetative growth?",
    [
      "Both nuclei fuse",
      "Meiosis occurs in every cell",
      "Each haploid nucleus divides by mitosis",
      "Chromosomes disappear",
      "All compartments become diploid",
    ],
    2,
    "Coordinated mitosis maintains two separate haploid nuclei in new compartments.",
  ],
  [
    "What can trigger fruiting in this model?",
    [
      "Rain alone always works",
      "Suitable environmental conditions plus developmental readiness",
      "Karyogamy in every hypha",
      "Loss of all nutrients",
      "Photosynthesis",
    ],
    1,
    "Fruiting depends on interacting environmental, nutritional and genetic factors.",
  ],
  [
    "Where are basidia located in this gilled mushroom?",
    [
      "Inside the roots",
      "On the fertile hymenium of the gills",
      "In the soil only",
      "On the stalk only",
      "Inside every spore",
    ],
    1,
    "The gills support the hymenium, which contains basidia.",
  ],
  [
    "What separates during meiosis I?",
    [
      "Sister chromatids",
      "Cell walls",
      "Homologous chromosomes",
      "Two intact parental nuclei",
      "Spores from gills",
    ],
    2,
    "Homologs separate in meiosis I; sister chromatids separate in meiosis II.",
  ],
  [
    "What drives active discharge of many basidiospores?",
    [
      "Muscular contraction",
      "Photosynthesis",
      "Flagella",
      "Surface tension during droplet coalescence",
      "Nuclear fusion",
    ],
    3,
    "Buller’s drop merges with a surface droplet and launches the spore.",
  ],
];
const chapters = [...document.querySelectorAll("#chapter-list li")];
function status() {
  chapters.forEach((chapter, index) => {
    if (index === stage) chapter.setAttribute("aria-current", "step");
    else chapter.removeAttribute("aria-current");
  });
  $("progress").setAttribute("aria-valuenow", Math.max(0, stage));
  $("progress").firstElementChild.style.width =
    Math.max(0, (stage / 8) * 100) + "%";
  $("status").innerHTML =
    `<span class="pill">${stage < 0 ? "Ready" : stage >= 8 ? "Cycle complete" : "Stage " + (stage + 1) + " / 8"}</span><span class="pill">${stage < 2 ? "Haploid · n" : stage < 6 ? "Dikaryotic · n + n" : stage === 6 ? "Nuclear transformation" : "Haploid offspring · n"}</span><span class="pill">Score ${score} / 1000</span>`;
}
setInterval(() => {
  if (start && stage < 8) {
    let t = Math.floor((Date.now() - start) / 1000);
    $("timer").textContent =
      String(Math.floor(t / 60)).padStart(2, "0") +
      ":" +
      String(t % 60).padStart(2, "0");
  }
}, 1000);
function say(s) {
  F.textContent = s;
}
function celebrateCorrectAnswer() {
  if (motionReduced.matches) return;
  document.querySelector(".quiz-confetti")?.remove();
  const layer = document.createElement("div");
  layer.className = "quiz-confetti";
  layer.setAttribute("aria-hidden", "true");
  const colors = ["#d4ec9e", "#ffd470", "#87d7ff", "#ffa9ce", "#cfb0ff", "#fff5d6"];
  for (let index = 0; index < 108; index++) {
    const piece = document.createElement("span");
    piece.style.left = (index + Math.random()) / 108 * 100 + "%";
    piece.style.top = -10 + Math.random() * 48 + "vh";
    piece.style.backgroundColor = colors[index % colors.length];
    piece.style.setProperty("--drift", (Math.random() - .5) * 28 + "vw");
    piece.style.setProperty("--spin", (Math.random() - .5) * 1020 + "deg");
    piece.style.setProperty("--delay", Math.random() * 240 + "ms");
    piece.style.setProperty("--duration", 1150 + Math.random() * 900 + "ms");
    layer.append(piece);
  }
  document.body.append(layer);
  window.setTimeout(() => layer.remove(), 2400);
}

const chapterPapers = [
  [
    "What germinating spores look like under an electron microscope",
    [
      [
        "Voelz & Niederpruem · Basidiospore fine structure",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC277435/"
      ]
    ]
  ],
  [
    "How wood-decay fungi release enzymes that break down plant material",
    [
      [
        "Zhu et al. · Enzymes secreted by wood-decay fungi",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC4761152/"
      ]
    ]
  ],
  [
    "The two mating-type pathways and the pheromone–receptor genes that help determine compatibility",
    [
      [
        "O’Shea et al. · Pheromone and receptor genes",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC1460031/"
      ],
      [
        "Kües et al. · Roles of the A and B mating-type pathways",
        "https://pubmed.ncbi.nlm.nih.gov/12395201/"
      ]
    ]
  ],
  [
    "How researchers used live-cell imaging to study growing hyphae and clamp connections",
    [
      [
        "Live-cell imaging of dikaryotic hyphae",
        "https://pubmed.ncbi.nlm.nih.gov/37349479/"
      ]
    ]
  ],
  [
    "How gene activity changes during mushroom development, from primordia to mature tissues",
    [
      [
        "RNA sequencing across fruiting body development",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC4624876/"
      ]
    ]
  ],
  [
    "How spore-bearing cells develop in the fertile layer of the gills",
    [
      [
        "Rosin & Moore · Differentiation of the hymenium",
        "https://www.sciencedirect.com/science/article/pii/S0007153685801169"
      ]
    ]
  ],
  [
    "How researchers detected genetic recombination during mushroom meiosis",
    [
      [
        "A physical assay for meiotic recombination",
        "https://pubmed.ncbi.nlm.nih.gov/9180690/"
      ]
    ]
  ],
  [
    "How researchers studied droplet-driven spore launch and dispersal after launch",
    [
      [
        "Adaptation of the spore discharge mechanism",
        "https://doi.org/10.1371/journal.pone.0004163"
      ],
      [
        "Airflow and spore dispersal",
        "https://doi.org/10.1073/pnas.1509612113"
      ]
    ]
  ]
];

function chapterReferences(chapter) {
  const [description, papers] = chapterPapers[chapter];
  const note = document.createElement("aside");
  note.className = "chapter-papers";
  note.setAttribute("aria-label", "Primary research for this chapter");
  const heading = document.createElement("strong");
  heading.textContent = "Primary research";
  const summary = document.createElement("p");
  summary.textContent = description + ".";
  const list = document.createElement("ul");
  for (const [title, url] of papers) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = title + " (opens in a new tab)";
    item.append(link);
    list.append(item);
  }
  note.append(heading, summary, list);
  return note;
}

function quiz(i, done = next) {
  if (locked) return;
  locked = true;
  Q.classList.remove("hidden");
  let [q, a, c, ex] = questions[i];
  Q.innerHTML = `<h2>Knowledge checkpoint</h2><p>${q}</p><div id="answers"></div><p id="explain" aria-live="polite"></p>`;
  let first = true;
  a.forEach((v, j) => {
    let b = document.createElement("button");
    b.className = "secondary";
    b.textContent = String.fromCharCode(65 + j) + ". " + v;
    b.onclick = () => {
      if (first) {
        answered++;
        if (j === c) {
          correct++;
          score += 50;
        }
        first = false;
        status();
      }
      if (j !== c) {
        b.classList.add("wrong");
        b.disabled = true;
        $("explain").textContent = "Not quite. " + ex + " Try again.";
      } else {
        b.classList.add("correct");
        [...$("answers").children].forEach((x) => (x.disabled = true));
        const indicator = document.createElement("strong");
        indicator.className = "quiz-correct-indicator";
        indicator.textContent = "✓ Correct!";
        $("explain").replaceChildren(indicator, document.createTextNode(ex));
        $("explain").classList.add("quiz-correct-feedback");
        celebrateCorrectAnswer();
        let n = document.createElement("button");
        n.textContent = "Continue →";
        n.onclick = () => {
          locked = false;
          Q.classList.add("hidden");
          done();
        };
        Q.append(n);
      }
    };
    $("answers").append(b);
  });
  Q.focus({ preventScroll: true });
  Q.scrollIntoView({ behavior: scrollBehavior(), block: "nearest" });
}
function finishTask() {
  if (locked) return;
  score += 75;
  status();
  quiz(stage);
}
function next() {
  cleanup();
  cleanup = () => {};
  stage++;
  locked = false;
  Q.classList.add("hidden");
  say("");
  status();
  render();
  G.focus({ preventScroll: true });
  G.scrollIntoView({ block: "start", behavior: scrollBehavior() });
}
function base(content) {
  G.dataset.scene = stageArt[stage];
  G.innerHTML = `<small>Chapter ${stage + 1} of 8</small><h2>${titles[stage]}</h2>${content}`;
  (G.querySelector(":scope > p") ?? G.querySelector("h2")).after(chapterReferences(stage));
}
function button(text, fn, parent = G) {
  let b = document.createElement("button");
  b.textContent = text;
  b.onclick = fn;
  parent.append(b);
  return b;
}
function nuclei(n) {
  return `<svg viewBox="0 0 420 130" aria-label="Nuclear state diagram"><rect x="30" y="15" width="360" height="95" rx="45" fill="#354d3d" stroke="#9bb69b"/>${n.map(([x, c, t]) => `<circle cx="${x}" cy="62" r="23" fill="${c}"/><text x="${x}" y="68" text-anchor="middle" fill="white" font-size="18">${t}</text>`).join("")}</svg>`;
}
function growHyphalNetwork(canvas, context, germinate) {
  const label = $("germination-step");
  const controls = document.createElement("div");
  controls.className = "network-controls";
  controls.innerHTML = `<p>Click the scene to choose a growth direction, or use the direction buttons. Select an earlier growth point to start a side branch.</p>
    <label>Growth point <select aria-label="Growth point"></select></label>
    <div class="choices" aria-label="Grow by mitosis in a direction"></div>
    <p class="network-count"></p>`;
  germinate.replaceWith(controls);
  const select = controls.querySelector("select");
  const choices = controls.querySelector(".choices");
  const count = controls.querySelector(".network-count");
  const nodes = [{ x: 0, y: 0, parent: null }, { x: 96, y: 0, parent: 0 }, { x: 192, y: 0, parent: 1 }];
  const minimum = 3;
  let active = 2;
  let cycles = 0;
  let pending;
  let camera;
  let frame = 0;
  let shownMessage = "";
  const midpoint = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const interpolate = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const limit = n => Math.max(0, Math.min(1, n));

  function message(text) {
    if (text === shownMessage) return;
    shownMessage = text;
    label.textContent = text;
    canvas.setAttribute("aria-label", text + " " + cycles + " additional divisions completed.");
  }

  function draw(progress = 0) {
    const width = canvas.width;
    const height = canvas.height;
    const points = pending ? [...nodes, interpolate(nodes[active], pending, limit(progress / .55))] : nodes;
    const xs = points.map(point => point.x);
    const ys = points.map(point => point.y);
    const xMin = Math.min(...xs), xMax = Math.max(...xs);
    const yMin = Math.min(...ys), yMax = Math.max(...ys);
    const scale = Math.min(2.55 / (1 + (cycles + progress) * .19), (width - 105) / Math.max(1, xMax - xMin), (height - 92) / Math.max(1, yMax - yMin));
    const originX = width / 2 - (xMin + xMax) / 2 * scale;
    const originY = (height - 20) / 2 - (yMin + yMax) / 2 * scale;
    camera = { scale, originX, originY };
    context.clearRect(0, 0, width, height);
    context.fillStyle = "#101d16a8";
    context.fillRect(0, 0, width, height);
    context.save();
    context.translate(originX, originY);
    context.scale(scale, scale);
    context.lineCap = "round";

    function stroke(from, to, color, width) {
      context.strokeStyle = color;
      context.lineWidth = width;
      context.beginPath();
      context.moveTo(from.x, from.y);
      context.lineTo(to.x, to.y);
      context.stroke();
    }
    function circle(point, radius, color) {
      context.fillStyle = color;
      context.beginPath();
      context.arc(point.x, point.y, radius, 0, Math.PI * 2);
      context.fill();
    }
    function septum(from, to, fraction) {
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const length = Math.hypot(dx, dy);
      if (!length || fraction <= 0) return;
      // Leave the junction clear so the septum spans only the new branch.
      const center = interpolate(from, to, Math.min(30 / length, .4));
      const lateral = { x: -10.5 * dy / length, y: 10.5 * dx / length };
      for (const side of [-1, 1]) {
        const edge = { x: center.x + side * lateral.x, y: center.y + side * lateral.y };
        stroke(edge, interpolate(edge, center, fraction), "#f5dc9d", 1.7);
      }
    }
    const segments = nodes.slice(1).map(node => [nodes[node.parent], node]);
    if (pending) segments.push([nodes[active], interpolate(nodes[active], pending, limit(progress / .55))]);
    for (const [from, to] of segments) stroke(from, to, "#d6c387", 23);
    const selected = nodes[active];
    stroke(nodes[selected.parent], selected, "#ffe294", 29);
    for (const [from, to] of segments) stroke(from, to, "#30463c", 19);
    circle(nodes[0], 14, "#e4c895");
    circle(nodes[0], 11, "#a37c50");

    for (let i = 1; i < nodes.length; i++) {
      const node = nodes[i], parent = nodes[node.parent];
      if (!(pending && i === active)) circle(midpoint(parent, node), 4.6, "#a0e3f9");
      if (i > 1) septum(parent, node, 1);
    }
    if (pending) {
      const division = limit((progress - .25) / .37);
      const former = midpoint(nodes[nodes[active].parent], nodes[active]);
      const daughter = midpoint(nodes[active], pending);
      circle(former, 4.6, "#a0e3f9");
      if (progress > .25) {
        const joint = nodes[active];
        const migrating = division < .5
          ? interpolate(former, joint, 2 * division)
          : interpolate(joint, daughter, 2 * division - 1);
        circle(migrating, 4.6, "#a0e3f9");
      }
      if (progress > .63) septum(nodes[active], pending, limit((progress - .63) / .27));
    }
    context.restore();
    context.fillStyle = "#fff3d7";
    context.font = "16px system-ui";
    context.fillText("Blue: haploid nuclei (n)     Thick outline: selected compartment", 16, height - 13);
  }

  function updateControls() {
    select.replaceChildren(...nodes.slice(1).map((node, index) => new Option("Point " + (index + 1), String(index + 1))));
    select.value = String(active);
    count.textContent = cycles < minimum
      ? cycles + " of " + minimum + " additional divisions to unlock the knowledge check."
      : cycles + " additional divisions. Keep growing or open the knowledge check.";
    checkpoint.disabled = cycles < minimum;
  }

  function grow(angle) {
    if (locked || pending) return;
    const from = nodes[active];
    const step = Math.round(angle / (Math.PI / 4)) * Math.PI / 4;
    const next = { x: from.x + 96 * Math.cos(step), y: from.y + 96 * Math.sin(step), parent: active };
    if (nodes.some(node => Math.hypot(node.x - next.x, node.y - next.y) < 42)) {
      message("That direction leads into an existing part of the network. Try another direction.");
      return;
    }
    pending = next;
    const interactive = [...controls.querySelectorAll("button, select")];
    interactive.forEach(control => { control.disabled = true; });
    let started;
    function animate(now) {
      started ??= now;
      const progress = motionReduced.matches ? 1 : limit((now - started) / 1350);
      if (progress < 1) {
        message(progress < .25 ? "The hyphal tip extends." : progress < .63
          ? "Mitosis makes two haploid nuclei. A daughter nucleus moves into the new growth."
          : "A septum forms behind the new tip.");
        draw(progress);
        frame = requestAnimationFrame(animate);
        return;
      }
      nodes.push(pending);
      pending = undefined;
      active = nodes.length - 1;
      cycles++;
      interactive.forEach(control => { control.disabled = false; });
      updateControls();
      draw();
      message("A new hyphal compartment has formed. Choose another direction or growth point.");
    }
    frame = requestAnimationFrame(animate);
  }

  for (const [direction, angle] of [["Up ↑", -Math.PI / 2], ["Right →", 0], ["Down ↓", Math.PI / 2], ["Left ←", Math.PI]]) {
    button(direction, () => grow(angle), choices);
  }
  const checkpoint = button("Open knowledge check", () => {
    if (pending || cycles < minimum || locked) return;
    controls.querySelectorAll("button, select").forEach(control => { control.disabled = true; });
    canvas.onclick = null;
    finishTask();
  }, controls);
  select.addEventListener("change", () => {
    active = Number(select.value);
    draw();
    message("Growth point " + active + " selected. Choose a direction.");
  });
  canvas.onclick = event => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * canvas.width / rect.width;
    const y = (event.clientY - rect.top) * canvas.height / rect.height;
    const point = nodes[active];
    const dx = x - (camera.originX + point.x * camera.scale);
    const dy = y - (camera.originY + point.y * camera.scale);
    if (Math.hypot(dx, dy) >= 10) grow(Math.atan2(dy, dx));
  };
  cleanup = () => { cancelAnimationFrame(frame); canvas.onclick = null; };
  updateControls();
  draw();
  message("Choose a direction to extend the hypha and repeat mitosis.");
  select.focus({ preventScroll: true });
}

function render() {
  if (stage === 0) {
    base(
      '<p>A magnifying lens reveals a resting spore. Select Germinate to follow the germ tube, watch the nucleus divide by mitosis, and see a cross-wall form.</p><canvas id="cv" width="800" height="300" role="img" aria-label="An ungerminated spore magnified under a lens"></canvas><p id="germination-step" role="status"></p>',
    );
    let c = $("cv"),
      x = c.getContext("2d");
    function drawRestingSpore() {
      x.clearRect(0, 0, 800, 300);
      x.fillStyle = "#131b1363";
      x.fillRect(0, 0, 800, 300);
      const lensX = 228;
      const lensY = 138;
      const radius = 88;
      x.lineCap = "round";
      x.strokeStyle = "#162315";
      x.lineWidth = 24;
      x.beginPath();
      x.moveTo(166, 201);
      x.lineTo(113, 255);
      x.stroke();
      x.strokeStyle = "#8b7150";
      x.lineWidth = 12;
      x.beginPath();
      x.moveTo(164, 204);
      x.lineTo(116, 252);
      x.stroke();
      const glass = x.createRadialGradient(lensX - 25, lensY - 33, 8, lensX, lensY, radius);
      glass.addColorStop(0, "#dfedce4d");
      glass.addColorStop(1, "#122a28a6");
      x.fillStyle = glass;
      x.beginPath();
      x.arc(lensX, lensY, radius, 0, 2 * Math.PI);
      x.fill();
      x.strokeStyle = "#d6c391";
      x.lineWidth = 5;
      x.stroke();
      x.strokeStyle = "#f2f8dc85";
      x.lineWidth = 2.5;
      x.beginPath();
      x.arc(lensX, lensY, radius - 9, 3.7, 5.05);
      x.stroke();

      if (sporeArt.complete && sporeArt.naturalWidth) {
        x.drawImage(sporeArt, lensX - 61, lensY - 43, 122, 86);
      } else {
        x.fillStyle = "#d4b18a";
        x.beginPath();
        x.ellipse(lensX, lensY, 48, 29, -.18, 0, 2 * Math.PI);
        x.fill();
      }
      x.fillStyle = "#77afe2";
      x.beginPath();
      x.arc(lensX, lensY, 11, 0, 2 * Math.PI);
      x.fill();

      x.fillStyle = "#fff";
      x.font = "18px system-ui";
      x.fillText("Ungerminated haploid spore (n)", 30, 275);
    }

    const phases = [
      "Germ tube emerges. The spore wall opens at the germination site.",
      "The haploid nucleus moves into the elongating germ tube.",
      "Before mitosis, DNA is copied. A representative chromosome is shown.",
      "Mitosis separates the sister chromatids. Two haploid daughter nuclei form.",
      "A septum grows inward between the nuclei, forming two compartments.",
      "The hyphal tip keeps growing. Both daughter nuclei remain haploid (n).",
    ];
    let shownPhase = -1;

    function drawGermination(phase, amount) {
      if (phase !== shownPhase) {
        $("germination-step").textContent = phases[phase];
        c.setAttribute("aria-label", phases[phase]);
        shownPhase = phase;
      }

      x.clearRect(0, 0, 800, 300);
      x.fillStyle = "#0f1c16b8";
      x.fillRect(0, 0, 800, 300);
      const y = 142;
      const tip = phase === 0 ? 195 + 228 * amount :
        phase === 1 ? 423 + 137 * amount : phase === 5 ? 560 + 155 * amount : 560;

      x.beginPath();
      x.moveTo(160, y - 28);
      x.quadraticCurveTo(188, y - 36, Math.min(tip, 225), y - 37);
      x.lineTo(tip, y - 37);
      x.bezierCurveTo(tip + 40, y - 37, tip + 40, y + 37, tip, y + 37);
      x.lineTo(Math.min(tip, 225), y + 37);
      x.quadraticCurveTo(188, y + 36, 160, y + 28);
      x.closePath();
      x.fillStyle = "#30463c";
      x.strokeStyle = "#d5c78e";
      x.lineWidth = 4;
      x.fill();
      x.stroke();

      x.beginPath();
      x.ellipse(135, y, 58, 43, -.14, 0, Math.PI * 2);
      x.fillStyle = "#9d754e";
      x.fill();
      if (sporeArt.complete && sporeArt.naturalWidth) x.drawImage(sporeArt, 63, y - 52, 144, 104);
      x.lineWidth = 3;
      x.strokeStyle = "#e7d29d";
      x.stroke();

      function chromosome(cx, offset, mirrored = false) {
        x.beginPath();
        x.moveTo(cx + offset - (mirrored ? -4 : 4), y - 8);
        x.quadraticCurveTo(cx + offset, y, cx + offset + (mirrored ? -4 : 4), y + 8);
        x.strokeStyle = "#273b6e";
        x.lineWidth = 2.4;
        x.stroke();
      }

      function nucleus(cx, replicated = false) {
        x.beginPath();
        x.arc(cx, y, 17, 0, Math.PI * 2);
        x.fillStyle = "#9ed9ec";
        x.strokeStyle = "#daf8ff";
        x.lineWidth = 2;
        x.fill();
        x.stroke();
        chromosome(cx, replicated ? -2 : 0);
        if (replicated) chromosome(cx, 2, true);
      }

      if (phase < 3) {
        const position = phase === 0 ? 135 : phase === 1 ? 135 + 267 * amount : 402;
        nucleus(position, phase === 2 && amount >= .4);
      } else if (phase === 3 && amount < .7) {
        const separation = 35 * amount / .7;
        x.setLineDash([4, 4]);
        x.beginPath();
        x.moveTo(357, y);
        x.lineTo(447, y);
        x.strokeStyle = "#bbd9df";
        x.lineWidth = 1.5;
        x.stroke();
        x.setLineDash([]);
        chromosome(402, -separation - 2);
        chromosome(402, separation + 2, true);
      } else {
        const movement = phase === 3 ? (amount - .7) / .3 : 1;
        const left = 367 - 15 * movement;
        const right = 437 + 53 * movement;
        nucleus(left);
        nucleus(right);
        if (phase >= 4) {
          const inward = phase === 4 ? 35 * amount : 35;
          x.beginPath();
          x.moveTo(421, y - 37);
          x.lineTo(421, y - 37 + inward);
          x.moveTo(421, y + 37);
          x.lineTo(421, y + 37 - inward);
          x.strokeStyle = "#f2d593";
          x.lineWidth = 4;
          x.stroke();
        }
        x.fillStyle = "#e8f9f8";
        x.font = "17px system-ui";
        x.fillText("n", left - 4, y + 63);
        x.fillText("n", right - 4, y + 63);
      }
      x.fillStyle = "#fff3d7";
      x.font = "18px system-ui";
      x.fillText(phase < 3 ? "Haploid germling (n)" : phase === 3 ? "Mitosis" : "Septum and haploid daughter nuclei", 30, 275);
    }

    drawRestingSpore();
    const germinate = button("Germinate", () => {
      germinate.disabled = true;
      const phaseLength = 1400;
      let phase = 0;
      let phaseStart;
      let frame;
      const animate = now => {
        phaseStart ??= now;
        const amount = Math.min(1, (now - phaseStart) / phaseLength);
        drawGermination(phase, motionReduced.matches ? 1 : amount);
        if (amount === 1) {
          phase++;
          phaseStart = now;
        }
        if (phase < phases.length) frame = requestAnimationFrame(animate);
        else {
          say("Continue building the mycelium. This is a simplified model of tip growth, nuclear division, and septum formation.");
          growHyphalNetwork(c, x, germinate);
        }
      };
      frame = requestAnimationFrame(animate);
      cleanup = () => cancelAnimationFrame(frame);
    });
    if (!sporeArt.complete) {
      sporeArt.addEventListener("load", () => {
        if (!germinate.disabled) drawRestingSpore();
      }, { once: true });
    }
  } else if (stage === 1) soil();
  else if (stage === 2) {
    base(
      "<p>Signals from neighboring hyphae reveal their mating types. Your genotype is <b>A1 B1</b>. In this simplified tetrapolar model, a fully compatible partner must carry a different allele at both A and B.</p>" +
        nuclei([[210, "#5289bb", "n"]]) +
        '<div id="mates" class="choices"></div>',
    );
    ["A1 B1", "A2 B1", "A2 B2"].forEach((v, i) =>
      button(
        v,
        (e) => {
          if (locked) return;
          if (i !== 2) {
            say("Not fully compatible: both mating-type loci must differ.");
            return;
          }
          $("mates").innerHTML = nuclei([
            [155, "#5289bb", "n"],
            [265, "#bb864e", "n"],
          ]);
          say(
            "Plasmogamy! Cytoplasm connects and compatible nuclei migrate; the nuclei remain separate.",
          );
          finishTask();
        },
        $("mates"),
      ),
    );
  } else if (stage === 3) {
    base(
      '<p>Both parental nuclei divide during growth. Maintain one nucleus of each type in every new compartment.</p><div id="nuc">' +
        nuclei([
          [150, "#5289bb", "n"],
          [270, "#bb864e", "n"],
        ]) +
        '</div><details><summary>See a clamp connection</summary><img class="field-diagram" src="assets/clamp-connection.svg" alt="A curved hyphal bridge helps one nucleus enter the adjacent compartment." loading="lazy"></details>',
    );
    let b = button("Divide both nuclei by mitosis", () => {
      $("nuc").innerHTML = nuclei([
        [100, "#5289bb", "n"],
        [170, "#bb864e", "n"],
        [250, "#5289bb", "n"],
        [320, "#bb864e", "n"],
      ]);
      b.disabled = true;
      let p = button("Partition into two compartments", () => {
        p.disabled = true;
        $("nuc").innerHTML = nuclei([
          [100, "#5289bb", "n"],
          [170, "#bb864e", "n"],
          [250, "#5289bb", "n"],
          [320, "#bb864e", "n"],
        ]).replace(
          "</svg>",
          '<path d="M210 15 V110" stroke="#9bb69b" stroke-width="4"/></svg>',
        );
        say(
          "Each new compartment is dikaryotic (n+n), not diploid (2n). Clamp connections can assist this process in many species.",
        );
        finishTask();
      });
    });
  } else if (stage === 4) weather();
  else if (stage === 5) anatomy();
  else if (stage === 6) genetics();
  else if (stage === 7) dispersal();
  else certificate();
}
function soil() {
  base(
    '<p>Direct your growing hyphal tip toward three food sources. The network stays behind as it grows. Click or tap a target, or use the accessible food buttons.</p><canvas id="cv" width="800" height="390" aria-label="Underground mycelium growth and food sources"></canvas><div class="choices" id="food"></div><p id="reserve">Nutrients: 0 / 3 sources</p>',
  );
  let c = $("cv"),
    x = c.getContext("2d"),
    targets = [
      [115, 140, "Leaf litter"],
      [645, 160, "Dead wood"],
      [420, 315, "Dead leaf"],
    ],
    paths = [],
    used = new Set(),
    busy = false;
  function draw() {
    x.clearRect(0, 0, 800, 390);
    x.fillStyle = "#15140f75";
    x.fillRect(0, 0, 800, 390);
    targets.forEach(([a, b, t], i) => {
      x.save();
      x.beginPath();
      x.ellipse(a, b, 42, 23, -0.2, 0, Math.PI * 2);
      x.clip();
      const art = foodArt[i];
      if (art.complete && art.naturalWidth)
        x.drawImage(art, a - 46, b - 26, 92, 52);
      else {
        x.fillStyle = "#ab8752";
        x.fillRect(a - 46, b - 26, 92, 52);
      }
      x.restore();
      x.strokeStyle = used.has(i) ? "#c3f083" : "#f0ce8c";
      x.lineWidth = 2;
      x.beginPath();
      x.ellipse(a, b, 42, 23, -0.2, 0, Math.PI * 2);
      x.stroke();
      x.fillStyle = "#fff";
      x.font = "17px system-ui";
      x.shadowColor = "#12140c";
      x.shadowBlur = 8;
      x.fillText(t, a - 44, b - 30);
      x.shadowBlur = 0;
    });
    x.strokeStyle = "#e2f5ad";
    x.shadowColor = "#c6f073";
    x.shadowBlur = 8;
    x.lineWidth = 3;
    x.lineCap = "round";
    for (let p of paths) {
      x.beginPath();
      x.moveTo(p[0][0], p[0][1]);
      p.slice(1).forEach((q) => x.lineTo(...q));
      x.stroke();
    }
    x.shadowBlur = 0;
    x.fillStyle = "#85b5de";
    x.beginPath();
    x.arc(400, 100, 7, 0, 7);
    x.fill();
  }
  draw();
  foodArt.forEach((image) => {
    if (!image.complete) image.addEventListener("load", draw, { once: true });
  });
  function grow(i) {
    if (busy || used.has(i) || locked) return;
    busy = true;
    let [a, b] = targets[i],
      path = [[400, 100]];
    paths.push(path);
    let t = 0;
    let id = setInterval(() => {
      t += 0.05;
      let xx = 400 + (a - 400) * t,
        yy = 100 + (b - 100) * t + Math.sin(t * Math.PI * 4) * 12;
      path.push([xx, yy]);
      if (path.length % 5 === 0)
        paths.push([
          [xx, yy],
          [xx + 22, yy + 20],
          [xx + 40, yy + 12],
        ]);
      draw();
      if (t >= 1) {
        clearInterval(id);
        used.add(i);
        nutrients = used.size;
        busy = false;
        draw();
        $("reserve").textContent = "Nutrients: " + nutrients + " / 3 sources";
        say(
          "Extracellular enzymes break down organic matter; dissolved nutrients enter the hyphae.",
        );
        if (nutrients === 3) finishTask();
      }
    }, 35);
    cleanup = () => clearInterval(id);
  }
  targets.forEach((t, i) =>
    button("Grow toward " + t[2], () => grow(i), $("food")),
  );
  c.onclick = (e) => {
    let r = c.getBoundingClientRect(),
      a = ((e.clientX - r.left) * 800) / r.width,
      b = ((e.clientY - r.top) * 390) / r.height;
    let i = targets.findIndex((t) => Math.hypot(t[0] - a, t[1] - b) < 75);
    if (i >= 0) grow(i);
  };
}
function weather() {
  base(
    '<p>Your mature dikaryotic network has nutrient reserves. Observe changing forest conditions and choose a suitable fruiting window.</p><div class="grid" id="weather"></div><figure class="fruiting-cutaway"><canvas id="cv" width="800" height="460" role="img" aria-label="Forest floor above branching mycelium underground"></canvas><figcaption>The soil cutaway shows the branching mycelium underground. As fruiting begins, mushrooms emerge above the surface.</figcaption></figure><div id="weatherbuttons"></div>',
  );
  let states = [
      ["Dry afternoon", 25, 45, 29],
      ["Waterlogged storm", 100, 98, 19],
      ["Cool, moist morning", 75, 90, 19],
    ],
    s = 0,
    growing = false;
  const canvas = $("cv");
  const context = canvas.getContext("2d");
  const scenes = {
    resting: ["assets/fruiting-cutaway/mycelium.webp", "Forest floor above a branching underground mycelium network"],
    primordia: ["assets/fruiting-cutaway/primordia.webp", "Tiny mushroom primordia above the soil, with mycelium branching below"],
    young: ["assets/fruiting-cutaway/young.webp", "Young mushrooms above the soil, with mycelium branching below"],
    mature: ["assets/fruiting-cutaway/mature.webp", "Mature mushrooms above the soil, with mycelium branching below"]
  };
  for (const [src] of Object.values(scenes)) {
    const image = new Image();
    image.src = src;
  }

  function paint(progress = 0) {
    const stage = progress === 0 ? "resting" : progress < .33 ? "primordia" : progress < .72 ? "young" : "mature";
    if (canvas.dataset.growth !== stage) {
      const [src, description] = scenes[stage];
      canvas.dataset.growth = stage;
      canvas.style.backgroundImage = 'url("' + src + '")';
      canvas.setAttribute("aria-label", description);
    }
    context.clearRect(0, 0, canvas.width, canvas.height);
    if (s === 1) {
      context.strokeStyle = "#d0e3ed9e";
      for (let i = 0; i < 60; i++) {
        const x = (i * 71) % canvas.width;
        const y = (i * 43) % 132;
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x - 5, y + 14);
        context.stroke();
      }
    }
    let a = states[s];
    $("weather").innerHTML =
      `<div class="stat">${a[0]}</div><div class="stat">Moisture index<strong>${a[1]}</strong></div><div class="stat">Humidity<strong>${a[2]}%</strong></div><div class="stat">Temperature<strong>${a[3]}°C</strong></div>`;
  }
  paint();
  button(
    "Observe next weather window",
    () => {
      if (!locked && !growing) {
        s = (s + 1) % 3;
        paint();
        say("");
      }
    },
    $("weatherbuttons"),
  );
  button(
    "Initiate fruiting",
    () => {
      if (locked || growing) return;
      if (s !== 2) {
        say(
          "Not suitable in this model. Look for moist, aerated substrate and cool, humid conditions.",
        );
        return;
      }
      growing = true;
      let t = 0;
      let id = setInterval(() => {
        paint((t += 0.04));
        if (t >= 1) {
          clearInterval(id);
          say("Hyphal aggregation → primordium → mature basidiocarp.");
          finishTask();
        }
      }, 45);
      cleanup = () => clearInterval(id);
    },
    $("weatherbuttons"),
  );
}
function anatomy() {
  base(
    `<p>Identify four structures in the mushroom. Choose the correct term for each numbered marker.</p><svg viewBox="0 0 450 300" role="img" aria-label="Mushroom diagram with numbered markers"><rect y="230" width="450" height="70" fill="#634c37"/><g stroke="#ded8b4" stroke-width="2" fill="none"><path d="M225 231 L130 260 L60 280 M130 260 L170 295 M225 231 L310 262 L390 280 M310 262 L280 295 M225 231 V290"/></g><path d="M210 90 L200 230 Q225 242 250 230 L240 90Z" fill="#e6d5ad"/><ellipse cx="225" cy="104" rx="145" ry="35" fill="#ceb18b"/>${Array.from({ length: 20 }, (_, i) => `<path d="M225 100 L${225 + 145 * Math.cos((i * Math.PI) / 19)} ${104 + 35 * Math.sin((i * Math.PI) / 19)}" stroke="#806a52" stroke-width="2"/>`).join("")}<path d="M80 104 Q100 10 225 10 Q350 10 370 104 Q225 85 80 104" fill="#af7852"/>${[
      [225, 45],
      [315, 120],
      [225, 180],
      [130, 265],
    ]
      .map(
        ([x, y], i) =>
          `<circle cx="${x}" cy="${y}" r="14" fill="#eaf2d8"/><text x="${x}" y="${y + 5}" text-anchor="middle" fill="#20332a" font-weight="bold">${i + 1}</text>`,
      )
      .join(
        "",
      )}</svg><details><summary>Compare the diagram to mushroom gills</summary><img class="field-diagram" src="assets/mushroom-gills.webp" alt="Illustrated macro view of radial lamellae under a gilled mushroom cap" loading="lazy"></details><h3 id="prompt">Identify marker 1</h3><div class="choices" id="parts"></div>`,
  );
  let p = 0,
    terms = ["Pileus (cap)", "Lamellae (gills)", "Stipe (stalk)", "Mycelium"],
    descriptions = [
      "The cap supports the spore-bearing structures.",
      "Gills provide a large surface for the hymenium, which contains basidia.",
      "The stalk elevates the cap.",
      "The vegetative network lies within the substrate.",
    ];
  [2, 0, 3, 1].forEach((i) =>
    button(
      terms[i],
      () => {
        if (locked) return;
        if (i !== p) {
          say("Try again: look at marker " + (p + 1));
          return;
        }
        say(descriptions[p]);
        p++;
        if (p === 4) {
          $("prompt").textContent = "All structures identified!";
          finishTask();
        } else $("prompt").textContent = "Identify marker " + (p + 1);
      },
      $("parts"),
    ),
  );
}
function genetics() {
  base(
    '<p>Zoom into the hymenium. In a club-shaped basidium, the two haploid nuclei finally fuse.</p><div id="gen"></div><details><summary>See the structures at this scale</summary><div class="diagram-grid"><img class="field-diagram" src="assets/basidium.svg" alt="Basidium with four external basidiospores on sterigmata." loading="lazy"><img class="field-diagram" src="assets/chromosome.svg" alt="Paired replicated homologs, each formed from two sister chromatids." loading="lazy"></div></details><p id="gdesc"></p><div id="gbuttons"></div>',
  );
  let step = 0;
  let labels = [
    "Fuse nuclei: karyogamy",
    "Replicate DNA and pair homologs",
    "Separate homologous chromosomes: meiosis I",
    "Separate sister chromatids: meiosis II",
    "Form four external basidiospores",
  ];
  let desc = [
    "Two separate haploid nuclei (n+n).",
    "One diploid nucleus (2n), briefly.",
    "DNA replication and homologous pairing allow crossing over.",
    "Two haploid nuclei, each with duplicated chromosomes.",
    "Four haploid nuclei with genetic variation.",
    "Four typical external basidiospores on sterigmata.",
  ];
  function paint() {
    let pts = [
      [
        [180, 130, "#5289bb", "n"],
        [240, 130, "#bb864e", "n"],
      ],
      [[210, 130, "#9678ad", "2n"]],
      [[210, 130, "#9678ad", "2n"]],
      [
        [178, 130, "#719d80", "n"],
        [242, 130, "#719d80", "n"],
      ],
      [
        [180, 95, "#719d80", "n"],
        [240, 95, "#719d80", "n"],
        [180, 155, "#719d80", "n"],
        [240, 155, "#719d80", "n"],
      ],
      [
        [125, 24, "#719d80", "n"],
        [180, 16, "#719d80", "n"],
        [240, 16, "#719d80", "n"],
        [295, 24, "#719d80", "n"],
      ],
    ][step];
    $("gen").innerHTML =
      `<svg viewBox="0 0 420 250" role="img" aria-label="Basidium nuclear transformation"><path d="M170 245 V200 Q105 150 130 90 Q145 42 210 42 Q275 42 290 90 Q315 150 250 200 V245Z" fill="#354d3d" stroke="#91b99b" stroke-width="2"/>${step === 5 ? pts.map(([x, y]) => `<path d="M${x} ${y + 12} L${210 + (x - 210) * 0.6} 55" stroke="#a9c4a2" stroke-width="3"/>`).join("") : ""}${pts.map(([x, y, c, t]) => `<circle cx="${x}" cy="${y}" r="${step === 5 ? 14 : 22}" fill="${c}"/><text x="${x}" y="${y + 5}" text-anchor="middle" fill="white">${t}</text>`).join("")}${step === 2 ? '<path d="M195 116 l12 25 m0 -25 l-12 25 M216 116 l12 25 m0 -25 l-12 25" stroke="#f0d4a7" stroke-width="3"/>' : ""}</svg>`;
    $("gdesc").textContent = desc[step];
    $("gbuttons").innerHTML = "";
    if (step < 5)
      button(
        labels[step],
        () => {
          step++;
          paint();
        },
        $("gbuttons"),
      );
    else finishTask();
  }
  paint();
}
function dispersal() {
  base(
    '<p>Water condenses near the base of a mature spore. Buller’s drop coalesces with a surface droplet and surface tension launches the spore clear of the gills.</p><canvas id="cv" width="800" height="310" aria-label="Spore discharge and dispersal simulation"></canvas><div id="controls"></div><div id="results" class="grid"></div>',
  );
  let c = $("cv"),
    x = c.getContext("2d"),
    phase = 0;
  function launch(t) {
    x.clearRect(0, 0, 800, 310);
    x.fillStyle = "#141b117d";
    x.fillRect(0, 0, 800, 310);
    x.fillStyle = "#afaa8c";
    x.fillRect(85, 120, 220, 25);
    x.fillStyle = "#c6a879";
    x.beginPath();
    x.ellipse(325 + t * 330, 135 + t * 60, 29, 17, -0.2, 0, 7);
    x.fill();
    x.fillStyle = "#8ec8dc";
    x.beginPath();
    x.arc(302 + t * 330, 159 + t * 60, 12, 0, 7);
    x.fill();
    x.fillStyle = "white";
    x.font = "20px system-ui";
    x.fillText(
      t ? "Surface tension launches the spore" : "Buller’s drop",
      40,
      280,
    );
  }
  launch(0);
  let b = button(
    "Discharge spore",
    () => {
      b.disabled = true;
      let t = 0,
        id = setInterval(() => {
          launch((t += 0.035));
          if (t >= 1) {
            clearInterval(id);
            windUI();
          }
        }, 35);
      cleanup = () => clearInterval(id);
    },
    $("controls"),
  );
  function windUI() {
    $("controls").innerHTML =
      '<label for="wind">Wind speed: <span id="windval">2</span> m/s</label><input id="wind" type="range" min="0" max="6" step=".5" value="2"><p class="muted">Illustrative dispersal model, not a prediction for a real species.</p>';
    $("wind").oninput = () => ($("windval").textContent = $("wind").value);
    button("Release 160 representative spores", release, $("controls"));
  }
  function release() {
    if (locked) return;
    let w = +$("wind").value,
      particles = Array.from({ length: 160 }, () => {
        let d = -Math.log(Math.max(0.0001, Math.random())) * (0.08 + w * 0.07),
          y = 70 + Math.random() * 160;
        return {
          d,
          y,
          good:
            ((d > 0.12 && d < 0.42) || (d > 0.65 && d < 1.05)) &&
            y > 100 &&
            y < 205,
        };
      });
    x.clearRect(0, 0, 800, 310);
    x.fillStyle = "#101b117f";
    x.fillRect(0, 0, 800, 310);
    x.fillStyle = "#729466";
    x.fillRect(100 + 0.12 * 420, 100, 0.3 * 420, 105);
    x.fillRect(100 + 0.65 * 420, 100, 0.4 * 420, 105);
    x.fillStyle = "#fff";
    x.font = "15px system-ui";
    x.fillText("Moist litter", 150, 195);
    x.fillText("Dead wood", 390, 195);
    let t = 0;
    let id = setInterval(() => {
      x.clearRect(0, 0, 800, 310);
      x.fillStyle = "#101b117f";
      x.fillRect(0, 0, 800, 310);
      x.fillStyle = "#729466";
      x.fillRect(150, 100, 126, 105);
      x.fillRect(373, 100, 168, 105);
      x.fillStyle = "#fff";
      x.fillText("Moist litter", 155, 195);
      x.fillText("Dead wood", 395, 195);
      particles.forEach((p) => {
        x.fillStyle = p.good ? "#e1f6ae" : "#dbbb8a";
        x.beginPath();
        x.arc(
          Math.min(790, 100 + p.d * 420 * t),
          150 + (p.y - 150) * t,
          2,
          0,
          7,
        );
        x.fill();
      });
      t += 0.035;
      if (t >= 1) {
        clearInterval(id);
        let good = particles.filter((p) => p.good).length;
        $("results").innerHTML =
          `<div class="stat">Mean distance<strong>${(particles.reduce((a, p) => a + p.d, 0) / 160).toFixed(2)} m</strong></div><div class="stat">Farthest<strong>${Math.max(...particles.map((p) => p.d)).toFixed(2)} m</strong></div><div class="stat">Suitable landings<strong>${good}</strong></div>`;
        say(
          "Suitable landings are not guaranteed germination. Some viable spores can begin a new haploid network.",
        );
        $("controls").innerHTML = "";
        button(
          "Follow a viable spore into the next generation",
          () => {
            if (!locked) {
              say(
                "A new haploid spore germinates by mitosis. The cycle begins again.",
              );
              finishTask();
            }
          },
          $("controls"),
        );
      }
    }, 35);
    cleanup = () => clearInterval(id);
  }
}
function certificate() {
  delete G.dataset.scene;
  document.body.classList.add("completed");
  status();
  G.innerHTML = `<h2>Cycle complete!</h2><p>You grew a mycelium, found a compatible partner, produced a basidiocarp and released a new generation of haploid spores.</p><div class="grid"><div class="stat">Score<strong>${score}/1000</strong></div><div class="stat">First-attempt accuracy<strong>${Math.round((correct / answered) * 100)}%</strong></div><div class="stat">Time<strong>${$("timer").textContent}</strong></div></div><p><label for="student">Name for certificate (optional)</label></p><input type="text" id="student" placeholder="Student name"><div class="cert"><img src="assets/mushroom.png" alt="" width="180" height="180"><small style="color:#56705a">ZIRZOW LAB · BIOLOGY LEARNING SERIES</small><h2>Certificate of Completion</h2><p>This certifies that</p><h2 id="certname">Student</h2><p>completed</p><h2>The Secret Life of a Mushroom</h2><p>Sexual Reproduction in Basidiomycota</p><p>Score: ${score}/1000 · ${Math.round((correct / answered) * 100)}% first-attempt accuracy</p><p>${new Date().toLocaleString()}</p><p class="certificate-url">https://zirzowlab.org/games/biology-ii/basidiomycete-life-cycle/</p></div>`;
  $("student").oninput = () =>
    ($("certname").textContent = $("student").value || "Student");
  button("Print / save certificate as PDF", () => window.print());
  button("Play again", () => location.reload());
}
G.innerHTML =
  '<h2>Begin as a single spore</h2><p>Explore the forest floor as a living network, find a compatible partner, and grow a mushroom that releases the next generation.</p><p class="muted">Eight chapters. Use your keyboard, mouse, or touchscreen. You can retry any knowledge check.</p>';
button("Begin the life cycle →", () => {
  start = Date.now();
  next();
});
status();
