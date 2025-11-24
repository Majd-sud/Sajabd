// Start at top (avoid restoring previous scroll)
window.history.scrollRestoration = "manual";
window.addEventListener("load", () => window.scrollTo(0, 0));

const $ = (s) => document.querySelector(s);

/* =========================================================
   🎈 Balloons (pastel red) + confetti
   ========================================================= */
const balloonsWrap = $("#balloons");
const balloonColors = [
  "linear-gradient(160deg, #ff4d4d, #d41414)",
  "linear-gradient(160deg, #ff5e5e, #a30808)",
  "linear-gradient(160deg, #ff7373, #8b0000)",
  "linear-gradient(160deg, #ff8a8a, #b30000)",
];

function spawnBalloon() {
  if (!balloonsWrap) return;
  const b = document.createElement("div");
  b.className = "balloon";
  b.style.left = `${Math.random() * 100}vw`;
  b.style.width = `${60 + Math.random() * 40}px`;
  b.style.height = `${80 + Math.random() * 40}px`;
  b.style.background =
    balloonColors[Math.floor(Math.random() * balloonColors.length)];
  b.style.animationDuration = `${10 + Math.random() * 10}s`;
  b.style.willChange = "transform, opacity";
  b.style.cursor = "pointer";

  b.addEventListener(
    "pointerdown",
    () => {
      if (b.dataset.popped) return;
      b.dataset.popped = "1";

      const r = b.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;

      b.style.transition = "transform .18s ease, opacity .22s ease";
      b.style.transform = "scale(1.5)";
      b.style.opacity = "0";

      if (typeof emitConfetti === "function") emitConfetti(cx, cy, 22);
      try {
        new Audio(
          "https://cdn.pixabay.com/audio/2021/12/20/audio_3a6b3c6cc6.mp3"
        ).play();
      } catch (e) {}

      setTimeout(() => b.remove(), 220);
    },
    { once: true }
  );

  balloonsWrap.appendChild(b);
  setTimeout(() => b.remove(), 20000);
}
if (balloonsWrap) setInterval(spawnBalloon, 1200);

// Fireworks / confetti canvas
const canvas = document.getElementById("fx");
const ctx = canvas?.getContext("2d");
let W = 0,
  H = 0,
  particles = [];

function resize() {
  if (!canvas) return;
  W = canvas.width = innerWidth;
  H = canvas.height = innerHeight;
}
addEventListener("resize", resize);
resize();

function emitConfetti(x, y, count = 20) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 1.2) * 6,
      life: 60 + Math.random() * 30,
      color: `hsl(${Math.floor(0 + Math.random() * 10)}, 100%, ${
        50 + Math.random() * 20
      }%)`,
      size: 2 + Math.random() * 2,
    });
  }
}

function loop() {
  requestAnimationFrame(loop);
  if (!ctx) return;
  ctx.clearRect(0, 0, W, H);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.vy += 0.05;
    p.x += p.vx;
    p.y += p.vy;
    p.life--;
    ctx.globalAlpha = Math.max(p.life / 90, 0);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    if (p.life <= 0) particles.splice(i, 1);
  }
}
loop();

/* =========================================================
   📝 Vision Board (draggable sticky notes with localStorage)
   ========================================================= */
/* =========================================================
   📝 Vision Board (draggable sticky notes with localStorage)
   ========================================================= */
(() => {
  const LS_KEY = "vb_notes_v2";
  const COLORS = ["rose", "blush", "peach", "mauve", "mint"];

  const board = document.getElementById("visionBoard");
  const canvas = document.getElementById("vbCanvas");
  const addBtn = document.getElementById("vbAdd");
  if (!board || !canvas) return;

  // (no dreamToggle code here anymore ✅)

  // Load notes
  let notes = [];
  try {
    notes = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
  } catch {}

  function save() {
    localStorage.setItem(LS_KEY, JSON.stringify(notes));
  }

  function createNote(data) {
    const n = document.createElement("div");
    n.className = "vb-note";
    n.dataset.c = data.c || COLORS[Math.floor(Math.random() * COLORS.length)];
    n.style.left = (data.x ?? 12) + "px";
    n.style.top = (data.y ?? 12) + "px";
    n.style.setProperty("--rot", (data.rot ?? Math.random() * 6 - 3) + "deg");
    n.dataset.id = data.id;

    const pin = document.createElement("div");
    pin.className = "vb-pin";
    const txt = document.createElement("div");
    txt.className = "vb-text";
    txt.textContent = data.text || "Your dream goes here…";
    txt.setAttribute("contenteditable", "true");

    txt.addEventListener("blur", () => {
      const item = notes.find((k) => k.id === data.id);
      if (!item) return;
      item.text = txt.textContent.trim();
      save();
    });

    // drag logic ...
    let sx = 0, sy = 0, ox = 0, oy = 0, dragging = false;
    n.addEventListener("pointerdown", (e) => {
      if (e.target === txt && document.getSelection()?.toString()) return;
      dragging = true;
      n.setPointerCapture(e.pointerId);
      sx = e.clientX;
      sy = e.clientY;
      const r = n.getBoundingClientRect();
      ox = r.left;
      oy = r.top;
    });
    n.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      const bounds = canvas.getBoundingClientRect();
      n.style.left =
        Math.max(0, Math.min(canvas.clientWidth - n.offsetWidth, ox + dx - bounds.left)) + "px";
      n.style.top =
        Math.max(0, Math.min(canvas.clientHeight - n.offsetHeight, oy + dy - bounds.top)) + "px";
    });
    n.addEventListener("pointerup", (e) => {
      if (!dragging) return;
      dragging = false;
      n.releasePointerCapture(e.pointerId);
      const item = notes.find((k) => k.id === data.id);
      if (!item) return;
      item.x = parseInt(n.style.left);
      item.y = parseInt(n.style.top);
      save();
    });

    // send to sky on double-click
    n.addEventListener("dblclick", () => {
      n.classList.add("fly");
      const rect = n.getBoundingClientRect();
      if (typeof emitConfetti === "function")
        emitConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 28);
      setTimeout(() => {
        notes = notes.filter((k) => k.id !== data.id);
        save();
        n.remove();
      }, 900);
    });

    n.append(pin, txt);
    canvas.appendChild(n);
  }

  function render() {
    canvas.innerHTML = "";
    notes.forEach(createNote);
  }
  render();

  addBtn?.addEventListener("click", () => {
    const id = Date.now();
    const x = 14 + Math.random() * (canvas.clientWidth - 200);
    const y = 14 + Math.random() * (canvas.clientHeight - 130);
    const rot = (Math.random() * 6 - 3).toFixed(2);
    const c = COLORS[Math.floor(Math.random() * COLORS.length)];
    const item = { id, x, y, text: "I will…", c, rot: parseFloat(rot) };
    notes.push(item);
    save();
    createNote(item);
  });
})();


/* =========================================================
   ⏱️ Sleek Pomodoro (auto-cycle + ring)
   ========================================================= */
(() => {
  const timeEl = document.getElementById("ckTime");
  const ringEl = document.getElementById("ckRing");
  const labelEl = document.getElementById("ckLabel");
  const timerUI = document.getElementById("ckTimer");
  const toggle = document.getElementById("ckToggle");
  const reset = document.getElementById("ckReset");
  const presets = document.querySelectorAll(".ck-presets button");
  const cyclesEl = document.getElementById("ckCycles");
  const soundCB = document.getElementById("ckSound");

  if (!timeEl || !ringEl || !labelEl || !timerUI) return;

  // lengths (seconds)
  const DUR = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };

  // restore state
  let state = {
    mode: localStorage.getItem("ck_mode") || "focus",
    left: parseInt(localStorage.getItem("ck_left") || DUR.focus, 10),
    cycle: parseInt(localStorage.getItem("ck_cycle") || 0, 10), // 0..3 then long
    running: false,
  };

  const fmt = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(
      Math.floor(s % 60)
    ).padStart(2, "0")}`;
  const CIRC = 2 * Math.PI * 54;

  function save() {
    localStorage.setItem("ck_mode", state.mode);
    localStorage.setItem("ck_left", state.left);
    localStorage.setItem("ck_cycle", state.cycle);
  }

function paint() {
  timeEl.textContent = fmt(state.left);
  labelEl.textContent =
    state.mode === "focus" ? "Focus" : state.mode === "short" ? "Break" : "Long Break";

  // start empty → fill as time passes
  const pct = state.left / DUR[state.mode];   // 1 at start → 0 at end
  ringEl.style.strokeDasharray  = CIRC;
  ringEl.style.strokeDashoffset = (CIRC * pct).toFixed(2); // CIRC → 0

  toggle.textContent = state.running ? "Pause" : "Start";
  timerUI.classList.toggle("running", state.running);

  presets.forEach(b => b.classList.toggle("active", b.dataset.mode === state.mode));

  // cycle dots (4)
  cyclesEl.innerHTML = "";
  for (let i = 0; i < 4; i++) {
    const d = document.createElement("div");
    d.className = "ck-dot" + (i < state.cycle ? " done" : "");
    cyclesEl.appendChild(d);
  }
}


  function nextModeAfterFinish() {
    if (state.mode === "focus") {
      state.cycle = (state.cycle + 1) % 4;
      state.mode = state.cycle === 0 ? "long" : "short";
    } else {
      state.mode = "focus";
    }
    state.left = DUR[state.mode];
  }

  // timer tick
  function tick() {
    if (!state.running) return;
    state.left = Math.max(0, state.left - 1);
    paint();
    save();

    if (state.left === 0) {
      // finish chime + confetti
      if (soundCB?.checked) {
        try {
          new Audio(
            "https://cdn.pixabay.com/audio/2022/03/15/audio_2a0b3b.mp3"
          ).play();
        } catch (e) {}
      }
      if (typeof emitConfetti === "function") emitConfetti(innerWidth - 160, 140, 48);

      nextModeAfterFinish();
      paint();
      save();
    }
  }
  setInterval(tick, 1000);

  // controls
  toggle?.addEventListener("click", () => {
    state.running = !state.running;
    paint();
    save();
  });

  reset?.addEventListener("click", () => {
    state.running = false;
    state.left = DUR[state.mode];
    paint();
    save();
  });

  presets.forEach((b) =>
    b.addEventListener("click", () => {
      state.mode = b.dataset.mode;
      state.left = DUR[state.mode];
      state.running = false;
      paint();
      save();
    })
  );

  // keyboard: Space toggles
  

  // initial paint
  if (isNaN(state.left) || state.left <= 0) state.left = DUR[state.mode];
  paint();
})();
/* =========================================================
   🗒️ Quick To-Do (under the Care Kit) – saves to localStorage
   ========================================================= */
(() => {
  const LS_KEY = "ck_todos_v1";
  const listEl = document.getElementById("todoList");
  const form = document.getElementById("todoForm");
  const input = document.getElementById("todoInput");
  const clearBtn = document.getElementById("todoClear");
  const countEl = document.getElementById("todoCount");
  if (!listEl || !form || !input) return;

  let todos = [];
  try { todos = JSON.parse(localStorage.getItem(LS_KEY) || "[]"); } catch {}

  function save(){ localStorage.setItem(LS_KEY, JSON.stringify(todos)); }
  function updateCount(){
    const left = todos.filter(t => !t.done).length;
    countEl.textContent = `${left} left`;
  }

  function render(){
    listEl.innerHTML = "";
    todos.forEach(t => {
      const li = document.createElement("li");
      li.className = "todo-item" + (t.done ? " done" : "");
      li.dataset.id = t.id;

      const cb = document.createElement("input");
      cb.type = "checkbox"; cb.checked = t.done;

      const txt = document.createElement("div");
      txt.className = "todo-text"; txt.textContent = t.text;

      const del = document.createElement("button");
      del.className = "todo-del"; del.textContent = "✕";

      cb.addEventListener("change", () => {
        const item = todos.find(x => x.id === t.id);
        if (item){ item.done = cb.checked; save(); render(); }
      });
      del.addEventListener("click", () => {
        todos = todos.filter(x => x.id !== t.id); save(); render();
      });

      li.append(cb, txt, del);
      listEl.appendChild(li);
    });
    updateCount();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    todos.push({ id: Date.now(), text, done: false });
    input.value = "";
    save(); render();
  });

  clearBtn?.addEventListener("click", () => {
  // remove ALL tasks
  todos = [];
  save();
  render();
});


  render();
})();
