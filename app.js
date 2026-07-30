/* =====================================================================
   Viva Board — app logic (no framework, no build step, GitHub Pages ready)
   ===================================================================== */

const STORAGE_KEY = "vivaBoardState_v1";
const main = document.getElementById("vb-main");
const nav = document.getElementById("vb-nav");

/* ---------------------- persistent state ---------------------- */
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) throw new Error("none");
    return JSON.parse(raw);
  } catch {
    return { bookmarks: [], ratings: {}, personalLog: [], history: [] };
  }
}
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
const state = loadState();

/* ---------------------- build question index ---------------------- */
// Assign stable ids based on array position in data.js
QUESTIONS.forEach((q, i) => { q.id = "q" + i; });

function personalAsQuestions() {
  return state.personalLog.map((e, i) => ({
    id: "p" + i, cat: "currentaffairs", board: "member2",
    q: e.headline, points: e.points, source: e.source || "Your log", date: e.date, personal: true,
  }));
}
function allQuestions() { return QUESTIONS.concat(personalAsQuestions()); }
function questionById(id) { return allQuestions().find((q) => q.id === id); }

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function esc(s) { return (s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

/* ---------------------- navigation ---------------------- */
const VIEWS = {
  dashboard: renderDashboard,
  mockviva: renderMockSetup,
  browse: renderBrowseHome,
  currentaffairs: renderCurrentAffairs,
  review: renderReview,
  resources: renderResources,
  about: renderAbout,
};

nav.addEventListener("click", (e) => {
  const btn = e.target.closest(".vb-navbtn");
  if (!btn) return;
  stopTimer();
  [...nav.children].forEach((b) => b.classList.remove("vb-navbtn--active"));
  btn.classList.add("vb-navbtn--active");
  VIEWS[btn.dataset.view]();
});

/* ---------------------- DASHBOARD ---------------------- */
function renderDashboard() {
  const total = allQuestions().length;
  const attempted = Object.keys(state.ratings).length;
  const weak = Object.values(state.ratings).filter((r) => r === "weak").length;
  const bookmarks = state.bookmarks.length;

  const catCounts = CATEGORIES.map((c) => ({
    ...c, count: allQuestions().filter((q) => q.cat === c.id).length,
  }));

  main.innerHTML = `
    <div class="vb-eyebrow">Practice Desk</div>
    <h1 class="vb-h1">Good luck with your Foreign Affairs viva</h1>
    <p class="vb-note">This board draws questions from Bangladesh's diplomatic history, live bilateral files, multilateral engagements, and dated current-affairs items through end of July 2026. Keep adding today's headlines under "Today's Paper" as your viva date approaches.</p>

    <div class="vb-stats-grid">
      <div class="vb-stat"><div class="vb-stat__num">${total}</div><div class="vb-stat__label">Questions in bank</div></div>
      <div class="vb-stat"><div class="vb-stat__num">${attempted}</div><div class="vb-stat__label">Attempted so far</div></div>
      <div class="vb-stat"><div class="vb-stat__num">${weak}</div><div class="vb-stat__label">Marked weak</div></div>
      <div class="vb-stat"><div class="vb-stat__num">${bookmarks}</div><div class="vb-stat__label">Bookmarked</div></div>
    </div>

    <div class="vb-actions" style="margin-bottom:26px;">
      <button class="vb-btn vb-btn--primary" id="dash-start-viva">Start a Mock Viva →</button>
      <button class="vb-btn" id="dash-review">Review weak &amp; bookmarked</button>
    </div>

    <h2 class="vb-h2">Topics</h2>
    <div class="vb-catgrid">
      ${catCounts.map((c) => `
        <button class="vb-catcard" data-cat="${c.id}">
          <div class="vb-catcard__name">${esc(c.name)}</div>
          <div class="vb-catcard__blurb">${esc(c.blurb)}</div>
          <div class="vb-catcard__count">${c.count} questions</div>
        </button>`).join("")}
    </div>
  `;

  main.querySelector("#dash-start-viva").onclick = () => { setNavView("mockviva"); renderMockSetup(); };
  main.querySelector("#dash-review").onclick = () => { setNavView("review"); renderReview(); };
  main.querySelectorAll(".vb-catcard").forEach((btn) => {
    btn.onclick = () => { setNavView("browse"); renderBrowseCategory(btn.dataset.cat); };
  });
}

function setNavView(view) {
  [...nav.children].forEach((b) => b.classList.toggle("vb-navbtn--active", b.dataset.view === view));
}

/* ---------------------- MOCK VIVA: SETUP ---------------------- */
let mockConfig = { count: 12, cats: CATEGORIES.map((c) => c.id), prep: 60, includePersonal: true };

function renderMockSetup() {
  main.innerHTML = `
    <div class="vb-eyebrow">Simulation</div>
    <h1 class="vb-h1">Mock Viva Session</h1>
    <p class="vb-note">A rotating board of examiners will put questions to you one at a time, in random order, mixing broad policy, precise historical detail, current affairs, and personality/situational questions — much like the real board.</p>

    <div class="vb-panel">
      <div class="vb-field">
        <label>Number of questions</label>
        <div class="vb-chiprow" id="mock-count">
          ${[8, 12, 20, 30].map((n) => `<button class="vb-chip ${n === mockConfig.count ? "vb-chip--active" : ""}" data-n="${n}">${n}</button>`).join("")}
        </div>
      </div>
      <div class="vb-field">
        <label>Preparation time per question</label>
        <div class="vb-chiprow" id="mock-prep">
          ${[30, 60, 90, 0].map((n) => `<button class="vb-chip ${n === mockConfig.prep ? "vb-chip--active" : ""}" data-n="${n}">${n === 0 ? "No timer" : n + "s"}</button>`).join("")}
        </div>
      </div>
      <div class="vb-field">
        <label>Topics to include</label>
        <div class="vb-chiprow" id="mock-cats">
          <label class="vb-catcheck"><input type="checkbox" id="mock-cats-all" checked> All topics</label>
          ${CATEGORIES.map((c) => `<label class="vb-catcheck"><input type="checkbox" class="mock-cat-box" value="${c.id}" checked> ${esc(c.name)}</label>`).join("")}
        </div>
      </div>
      <div class="vb-field">
        <label><input type="checkbox" id="mock-personal" ${mockConfig.includePersonal ? "checked" : ""}> Include my own "Today's Paper" entries in the mix</label>
      </div>
      <button class="vb-btn vb-btn--primary" id="mock-begin">Begin Mock Viva →</button>
    </div>
  `;

  main.querySelectorAll("#mock-count .vb-chip").forEach((b) => b.onclick = () => {
    mockConfig.count = Number(b.dataset.n);
    main.querySelectorAll("#mock-count .vb-chip").forEach((x) => x.classList.remove("vb-chip--active"));
    b.classList.add("vb-chip--active");
  });
  main.querySelectorAll("#mock-prep .vb-chip").forEach((b) => b.onclick = () => {
    mockConfig.prep = Number(b.dataset.n);
    main.querySelectorAll("#mock-prep .vb-chip").forEach((x) => x.classList.remove("vb-chip--active"));
    b.classList.add("vb-chip--active");
  });
  const allBox = main.querySelector("#mock-cats-all");
  const catBoxes = [...main.querySelectorAll(".mock-cat-box")];
  allBox.onchange = () => catBoxes.forEach((cb) => (cb.checked = allBox.checked));
  catBoxes.forEach((cb) => cb.onchange = () => { if (!cb.checked) allBox.checked = false; });

  main.querySelector("#mock-begin").onclick = () => {
    mockConfig.cats = catBoxes.filter((cb) => cb.checked).map((cb) => cb.value);
    mockConfig.includePersonal = main.querySelector("#mock-personal").checked;
    startMockViva();
  };
}

/* ---------------------- MOCK VIVA: SESSION ---------------------- */
let mockQueue = [];
let mockIndex = 0;
let mockResults = [];
let timerInterval = null;
let timerSeconds = 0;

function stopTimer() { if (timerInterval) { clearInterval(timerInterval); timerInterval = null; } window.speechSynthesis && window.speechSynthesis.cancel(); }

function startMockViva() {
  let pool = allQuestions().filter((q) => mockConfig.cats.includes(q.cat));
  if (!mockConfig.includePersonal) pool = pool.filter((q) => !q.personal);
  if (pool.length === 0) { alert("No questions match your filters — pick at least one topic."); return; }
  mockQueue = shuffle(pool).slice(0, Math.min(mockConfig.count, pool.length));
  mockIndex = 0;
  mockResults = [];
  renderMockQuestion();
}

function renderMockQuestion() {
  stopTimer();
  const q = mockQueue[mockIndex];
  const total = mockQueue.length;
  const board = BOARD[q.board] || BOARD.chairman;
  const pct = Math.round((mockIndex / total) * 100);

  main.innerHTML = `
    <div class="vb-eyebrow">Mock Viva · Question ${mockIndex + 1} of ${total}</div>
    <div class="vb-progress-track"><div class="vb-progress-fill" style="width:${pct}%"></div></div>

    <div class="vb-cable">
      <div class="vb-cable__ref">
        <span class="vb-cable__board">${esc(board.label)}<span class="vb-cable__tag">${esc(CATEGORIES.find((c) => c.id === q.cat)?.name || q.cat)}</span></span>
        <span>${q.date ? esc(q.date) : ""}</span>
      </div>
      <p class="vb-cable__q">${esc(q.q)}</p>
      <div class="vb-note" style="margin-bottom:6px;">${esc(board.style)}</div>

      <div class="vb-actions">
        <button class="vb-btn vb-btn--sm" id="mq-speak">🔊 Read question aloud</button>
        ${mockConfig.prep > 0 ? `<span class="vb-timer" id="mq-timer"><span class="vb-timer__dot"></span><span id="mq-timer-label">${fmt(mockConfig.prep)}</span></span><button class="vb-btn vb-btn--sm" id="mq-timer-toggle">Start prep</button>` : ""}
      </div>

      <div id="mq-reveal-zone" style="margin-top:16px;">
        <button class="vb-btn vb-btn--primary" id="mq-reveal">Reveal key points →</button>
      </div>
    </div>
  `;

  main.querySelector("#mq-speak").onclick = () => {
    if (!("speechSynthesis" in window)) return alert("Speech synthesis isn't supported in this browser.");
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(q.q);
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  };

  if (mockConfig.prep > 0) {
    timerSeconds = mockConfig.prep;
    const toggleBtn = main.querySelector("#mq-timer-toggle");
    let running = false;
    toggleBtn.onclick = () => {
      running = !running;
      toggleBtn.textContent = running ? "Pause prep" : "Resume prep";
      if (running) {
        timerInterval = setInterval(() => {
          timerSeconds--;
          const label = main.querySelector("#mq-timer-label");
          if (label) label.textContent = fmt(Math.max(0, timerSeconds));
          if (timerSeconds <= 0) stopTimer();
        }, 1000);
      } else stopTimer();
    };
  }

  main.querySelector("#mq-reveal").onclick = revealPoints;
}

function fmt(s) { const m = String(Math.floor(s / 60)).padStart(2, "0"); const ss = String(s % 60).padStart(2, "0"); return `${m}:${ss}`; }

function revealPoints() {
  stopTimer();
  const q = mockQueue[mockIndex];
  const zone = main.querySelector("#mq-reveal-zone");
  zone.innerHTML = `
    <ul class="vb-points">${(q.points || []).map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
    ${q.source ? `<div class="vb-cable__source">Source: ${esc(q.source)}</div>` : ""}
    <div class="vb-note" style="margin-top:10px;">How did your spoken answer compare?</div>
    <div class="vb-rate-row">
      <button class="vb-rate vb-rate--confident" data-r="confident">🟢 Confident</button>
      <button class="vb-rate vb-rate--shaky" data-r="shaky">🟡 Shaky</button>
      <button class="vb-rate vb-rate--weak" data-r="weak">🔴 Weak — revisit</button>
    </div>
  `;
  zone.querySelectorAll(".vb-rate").forEach((btn) => {
    btn.onclick = () => {
      state.ratings[q.id] = btn.dataset.r;
      saveState();
      mockResults.push({ id: q.id, r: btn.dataset.r });
      nextMockQuestion();
    };
  });
}

function nextMockQuestion() {
  mockIndex++;
  if (mockIndex >= mockQueue.length) renderMockSummary();
  else renderMockQuestion();
}

function renderMockSummary() {
  const counts = { confident: 0, shaky: 0, weak: 0 };
  mockResults.forEach((r) => counts[r.r]++);
  const weakQs = mockResults.filter((r) => r.r === "weak").map((r) => questionById(r.id)).filter(Boolean);
  state.history.push({ date: new Date().toISOString(), total: mockResults.length, ...counts });
  saveState();

  main.innerHTML = `
    <div class="vb-eyebrow">Session Complete</div>
    <h1 class="vb-h1">Board debrief</h1>
    <div class="vb-summary-grid">
      <div class="vb-stat"><div class="vb-stat__num">${counts.confident}</div><div class="vb-stat__label">Confident</div></div>
      <div class="vb-stat"><div class="vb-stat__num">${counts.shaky}</div><div class="vb-stat__label">Shaky</div></div>
      <div class="vb-stat"><div class="vb-stat__num">${counts.weak}</div><div class="vb-stat__label">Weak</div></div>
    </div>
    ${weakQs.length ? `<h2 class="vb-h2">Revisit these before your next session</h2>` + weakQs.map((q) => `<div class="vb-cable"><p class="vb-cable__q" style="font-size:14.5px;">${esc(q.q)}</p><ul class="vb-points">${(q.points || []).map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>`).join("") : `<p class="vb-note">No weak marks this round — well held.</p>`}
    <div class="vb-actions">
      <button class="vb-btn vb-btn--primary" id="sum-again">Start another session</button>
      <button class="vb-btn" id="sum-dash">Back to dashboard</button>
    </div>
  `;
  main.querySelector("#sum-again").onclick = () => { setNavView("mockviva"); renderMockSetup(); };
  main.querySelector("#sum-dash").onclick = () => { setNavView("dashboard"); renderDashboard(); };
}

/* ---------------------- BROWSE TOPICS ---------------------- */
function renderBrowseHome() {
  main.innerHTML = `
    <div class="vb-eyebrow">Reference</div>
    <h1 class="vb-h1">Browse by topic</h1>
    <div class="vb-search"><input class="vb-input" id="browse-search" placeholder="Search all questions… (e.g. 'Teesta', 'UNGA', 'LDC')"></div>
    <div id="browse-results"></div>
    <h2 class="vb-h2">Or pick a topic</h2>
    <div class="vb-catgrid">
      ${CATEGORIES.map((c) => `<button class="vb-catcard" data-cat="${c.id}"><div class="vb-catcard__name">${esc(c.name)}</div><div class="vb-catcard__blurb">${esc(c.blurb)}</div><div class="vb-catcard__count">${allQuestions().filter((q) => q.cat === c.id).length} questions</div></button>`).join("")}
    </div>
  `;
  main.querySelectorAll(".vb-catcard").forEach((btn) => btn.onclick = () => renderBrowseCategory(btn.dataset.cat));
  main.querySelector("#browse-search").oninput = (e) => {
    const term = e.target.value.trim().toLowerCase();
    const zone = main.querySelector("#browse-results");
    if (!term) { zone.innerHTML = ""; return; }
    const hits = allQuestions().filter((q) => (q.q + " " + (q.points || []).join(" ")).toLowerCase().includes(term)).slice(0, 30);
    zone.innerHTML = hits.length
      ? accordionHTML(hits)
      : `<p class="vb-note">No matches yet — try a different term.</p>`;
    bindAccordion(zone);
  };
}

function renderBrowseCategory(catId) {
  const cat = CATEGORIES.find((c) => c.id === catId);
  const qs = allQuestions().filter((q) => q.cat === catId);
  main.innerHTML = `
    <div class="vb-eyebrow">Topic</div>
    <h1 class="vb-h1">${esc(cat.name)}</h1>
    <p class="vb-note">${esc(cat.blurb)} · ${qs.length} questions</p>
    <div class="vb-actions" style="margin-bottom:16px;">
      <button class="vb-btn vb-btn--primary" id="cat-mockviva">Mock viva on just this topic →</button>
      <button class="vb-btn" id="cat-back">← All topics</button>
    </div>
    <div id="cat-list">${accordionHTML(qs)}</div>
  `;
  bindAccordion(main.querySelector("#cat-list"));
  main.querySelector("#cat-back").onclick = renderBrowseHome;
  main.querySelector("#cat-mockviva").onclick = () => {
    mockConfig.cats = [catId];
    mockConfig.count = Math.min(mockConfig.count, qs.length);
    setNavView("mockviva");
    startMockViva();
  };
}

function accordionHTML(qs) {
  return qs.map((q) => {
    const bookmarked = state.bookmarks.includes(q.id);
    return `
    <div class="vb-accordion-item" data-id="${q.id}">
      <div class="vb-accordion-head">
        <span class="vb-accordion-q">${esc(q.q)}</span>
        <button class="vb-star ${bookmarked ? "vb-star--on" : ""}" data-star="${q.id}" title="Bookmark">★</button>
      </div>
      <div class="vb-accordion-body" hidden>
        <ul class="vb-points">${(q.points || []).map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
        ${q.source ? `<div class="vb-cable__source">Source: ${esc(q.source)}</div>` : ""}
      </div>
    </div>`;
  }).join("");
}

function bindAccordion(root) {
  root.querySelectorAll(".vb-accordion-head").forEach((head) => {
    head.addEventListener("click", (e) => {
      if (e.target.closest(".vb-star")) return;
      const body = head.parentElement.querySelector(".vb-accordion-body");
      body.hidden = !body.hidden;
    });
  });
  root.querySelectorAll(".vb-star").forEach((star) => {
    star.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = star.dataset.star;
      const idx = state.bookmarks.indexOf(id);
      if (idx === -1) state.bookmarks.push(id); else state.bookmarks.splice(idx, 1);
      saveState();
      star.classList.toggle("vb-star--on");
    });
  });
}

/* ---------------------- CURRENT AFFAIRS / TODAY'S PAPER ---------------------- */
function renderCurrentAffairs() {
  const dated = QUESTIONS.filter((q) => q.cat === "currentaffairs").slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  main.innerHTML = `
    <div class="vb-eyebrow">Current Affairs</div>
    <h1 class="vb-h1">Today's Paper</h1>
    <p class="vb-note">Built-in dated items below reflect news through late July 2026. Read a Bangladeshi or international outlet daily (see Resources), then log fresh headlines here as your own viva questions — they'll join the mock-viva pool automatically.</p>

    <div class="vb-panel">
      <h2 class="vb-h2" style="margin-top:0;">Add today's headline</h2>
      <div class="vb-field"><label>Headline / question</label><input class="vb-input" id="ca-headline" placeholder="e.g. What did the Foreign Minister say about X today?"></div>
      <div class="vb-field"><label>Date</label><input class="vb-input" id="ca-date" type="date"></div>
      <div class="vb-field"><label>Source</label><input class="vb-input" id="ca-source" placeholder="e.g. The Daily Star, 30 July 2026"></div>
      <div class="vb-field"><label>Your key points (one per line)</label><textarea class="vb-textarea" id="ca-points" rows="4" placeholder="Point one&#10;Point two&#10;Point three"></textarea></div>
      <button class="vb-btn vb-btn--primary" id="ca-save">Save to my log</button>
    </div>

    <h2 class="vb-h2">My log (${state.personalLog.length})</h2>
    <div id="ca-mylog">${personalLogHTML()}</div>

    <h2 class="vb-h2" style="margin-top:26px;">Built-in dated items (${dated.length})</h2>
    <div id="ca-builtin">${accordionHTML(dated)}</div>
  `;
  main.querySelector("#ca-save").onclick = () => {
    const headline = main.querySelector("#ca-headline").value.trim();
    const date = main.querySelector("#ca-date").value || new Date().toISOString().slice(0, 10);
    const source = main.querySelector("#ca-source").value.trim();
    const points = main.querySelector("#ca-points").value.split("\n").map((s) => s.trim()).filter(Boolean);
    if (!headline || points.length === 0) { alert("Add a headline and at least one key point."); return; }
    state.personalLog.unshift({ headline, date, source, points });
    saveState();
    renderCurrentAffairs();
  };
  bindAccordion(main.querySelector("#ca-builtin"));
  bindPersonalLog();
}

function personalLogHTML() {
  if (state.personalLog.length === 0) return `<p class="vb-note">Nothing logged yet — add your first headline above.</p>`;
  return state.personalLog.map((e, i) => `
    <div class="vb-accordion-item" data-i="${i}">
      <div class="vb-accordion-head">
        <span class="vb-accordion-q">${esc(e.headline)}</span>
        <button class="vb-btn vb-btn--sm vb-btn--ghost" data-del="${i}">Delete</button>
      </div>
      <div class="vb-accordion-body" hidden>
        <div class="vb-cable__source">${esc(e.date || "")}${e.source ? " · " + esc(e.source) : ""}</div>
        <ul class="vb-points">${e.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
      </div>
    </div>
  `).join("");
}
function bindPersonalLog() {
  const zone = main.querySelector("#ca-mylog");
  zone.querySelectorAll(".vb-accordion-head").forEach((head) => head.addEventListener("click", (e) => {
    if (e.target.closest("[data-del]")) return;
    const body = head.parentElement.querySelector(".vb-accordion-body");
    body.hidden = !body.hidden;
  }));
  zone.querySelectorAll("[data-del]").forEach((btn) => btn.addEventListener("click", (e) => {
    e.stopPropagation();
    state.personalLog.splice(Number(btn.dataset.del), 1);
    saveState();
    renderCurrentAffairs();
  }));
}

/* ---------------------- BOOKMARKS & WEAK LIST ---------------------- */
function renderReview() {
  const bookmarked = allQuestions().filter((q) => state.bookmarks.includes(q.id));
  const weak = allQuestions().filter((q) => state.ratings[q.id] === "weak");
  main.innerHTML = `
    <div class="vb-eyebrow">Personal Review</div>
    <h1 class="vb-h1">Bookmarks &amp; weak list</h1>

    <h2 class="vb-h2">Marked weak in mock vivas (${weak.length})</h2>
    <div id="rv-weak">${weak.length ? accordionHTML(weak) : `<p class="vb-note">Nothing marked weak yet — run a Mock Viva session to populate this.</p>`}</div>

    <h2 class="vb-h2" style="margin-top:24px;">Bookmarked (${bookmarked.length})</h2>
    <div id="rv-book">${bookmarked.length ? accordionHTML(bookmarked) : `<p class="vb-note">Star any question while browsing to save it here.</p>`}</div>
  `;
  bindAccordion(main.querySelector("#rv-weak"));
  bindAccordion(main.querySelector("#rv-book"));
}

/* ---------------------- RESOURCES ---------------------- */
const RESOURCES = [
  { name: "MOFA Bangladesh — Press Releases", desc: "Official ministry statements and visit readouts.", url: "https://mofa.gov.bd" },
  { name: "BSS News Flash", desc: "Bangladesh Sangbad Sangstha — the state news agency's rolling wire.", url: "https://www.bssnews.net/news-flash" },
  { name: "The Daily Star — Diplomacy", desc: "English-language coverage of Bangladesh's foreign relations.", url: "https://www.thedailystar.net/news/bangladesh/diplomacy" },
  { name: "The Business Standard — Foreign Policy", desc: "Business-lens coverage of trade and diplomatic news.", url: "https://www.tbsnews.net/foreign-policy" },
  { name: "Prothom Alo English", desc: "Leading Bangla daily's English desk, strong on politics and diplomacy.", url: "https://en.prothomalo.com" },
  { name: "Foreign Policy — South Asia Brief", desc: "Weekly expert analysis on Bangladesh and the wider region.", url: "https://foreignpolicy.com/tag/bangladesh/" },
  { name: "The Diplomat — South Asia", desc: "In-depth analytical pieces, useful for viva-style 'why' questions.", url: "https://thediplomat.com/regions/south-asia/" },
  { name: "BIISS", desc: "Bangladesh Institute of International and Strategic Studies — policy research.", url: "https://biiss.org" },
  { name: "UN — Bangladesh Country Page", desc: "UN engagement, LDC graduation and development updates.", url: "https://bangladesh.un.org" },
];
function renderResources() {
  main.innerHTML = `
    <div class="vb-eyebrow">Daily Habit</div>
    <h1 class="vb-h1">Resources to read every day</h1>
    <p class="vb-note">A strong current-affairs answer in the real viva usually traces back to a habit of reading two or three of these sources daily. Skim headlines each morning, then log anything Foreign-Affairs-relevant under "Today's Paper."</p>
    ${RESOURCES.map((r) => `<a class="vb-reslink" href="${r.url}" target="_blank" rel="noopener"><div class="vb-reslink__name">${esc(r.name)} ↗</div><div class="vb-reslink__desc">${esc(r.desc)}</div></a>`).join("")}
  `;
}

/* ---------------------- ABOUT ---------------------- */
function renderAbout() {
  main.innerHTML = `
    <div class="vb-eyebrow">About this desk</div>
    <h1 class="vb-h1">How to use Viva Board</h1>
    <p class="vb-note">This is a static, offline-first web app — everything (your bookmarks, ratings, and personal current-affairs log) is stored only in your browser's local storage on this device. Nothing is sent to a server.</p>
    <ul class="vb-points">
      <li><strong>Mock Viva</strong> simulates a real board: questions arrive one at a time from a rotating "examiner," with an optional preparation timer, then reveal key talking points (not scripted answers) to check your own response against.</li>
      <li><strong>Browse Topics</strong> lets you study systematically by subject before testing yourself randomly.</li>
      <li><strong>Today's Paper</strong> holds dated questions tied to real 2025–26 developments, plus a form to log fresh headlines yourself as your viva date approaches — treat this as a running diary of what you read.</li>
      <li><strong>Bookmarks &amp; Weak List</strong> collects anything you star or rate "weak" so revision stays targeted.</li>
    </ul>
    <p class="vb-note"><strong>A note on accuracy:</strong> the built-in current-affairs items were compiled from public reporting as of 30 July 2026. Treat them as a study aid, not a substitute for reading the actual news yourself — always verify facts, figures and names against a primary source before repeating them in your viva.</p>
    <p class="vb-note">Hosting: this app is plain HTML/CSS/JS with no build step, so it can be served directly from GitHub Pages — see the README in the repository for setup steps.</p>
  `;
}

/* ---------------------- boot ---------------------- */
renderDashboard();
