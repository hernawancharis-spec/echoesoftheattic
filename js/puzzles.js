/**
 * puzzles.js
 * Seluruh teka-teki (UI berbasis DOM). Tiap teka-teki adalah fungsi builder
 * yang menerima `ctx` dan boleh mengembalikan fungsi cleanup.
 *
 * Jenis: simon, cipher, lock, sliding, lightsout, mastermind,
 *        sokoban, hanoi, riddles, finale.
 *
 * API publik: openPuzzle(cfg, handlers), closePuzzle(), isPuzzleOpen(), initAudio()
 */

const overlay = document.getElementById("puzzleOverlay");
const titleEl = document.getElementById("puzzleTitle");
const descEl = document.getElementById("puzzleDesc");
const bodyEl = document.getElementById("puzzleBody");
const msgEl = document.getElementById("puzzleMsg");
const closeBtn = document.getElementById("puzzleClose");

let active = null; // { token, cleanup, onClose, locked }
let audioCtx = null;

/* ------------------------------------------------------------------ */
/* Utilitas                                                            */
/* ------------------------------------------------------------------ */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rand = (n) => Math.floor(Math.random() * n);

/** Membuat elemen DOM dengan class dan teks. */
function h(tag, cls = "", text = "") {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

function setMsg(text, kind = "") {
  msgEl.textContent = text;
  msgEl.className = "puzzle-msg " + kind;
}

/** Mengaktifkan audio (harus dipanggil dari klik pengguna). */
export function initAudio() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
  } catch (e) { /* audio tidak tersedia */ }
}

/** Memainkan nada sederhana. */
function tone(freq, dur = 0.25, type = "sine", vol = 0.15) {
  if (!audioCtx) return;
  try {
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + dur);
  } catch (e) { /* abaikan */ }
}

const bad = () => tone(110, 0.3, "sawtooth", 0.12);

/** Kotak Catatan (petunjuk yang sudah ditemukan) di dalam teka-teki. */
function notesBox(ctx) {
  const box = h("div", "puzzle-notes");
  box.appendChild(h("b", "", "Catatanmu"));
  const ul = h("ul");
  const notes = ctx.notes();
  if (notes.length === 0) ul.appendChild(h("li", "empty", "Belum ada catatan. Jelajahi ruangan untuk mencari petunjuk."));
  notes.forEach((n) => ul.appendChild(h("li", "", "• " + n)));
  box.appendChild(ul);
  return box;
}

/* ------------------------------------------------------------------ */
/* API                                                                 */
/* ------------------------------------------------------------------ */

/**
 * Membuka teka-teki.
 * @param {object} cfg - konfigurasi dari levels.js
 * @param {{onSolve:Function,onClose?:Function,notes?:Function,shards?:Function}} handlers
 */
export function openPuzzle(cfg, handlers) {
  closePuzzle(true);
  const token = {};
  active = { token, cleanup: null, onClose: handlers.onClose, locked: false };

  titleEl.textContent = cfg.title;
  descEl.textContent = cfg.desc || "";
  bodyEl.innerHTML = "";
  setMsg("");
  overlay.classList.remove("hidden");

  const ctx = {
    body: bodyEl,
    cfg,
    setMsg,
    tone,
    bad,
    notes: handlers.notes || (() => []),
    shards: handlers.shards || (() => []),
    /** Dipanggil saat teka-teki selesai. */
    win(message) {
      if (!active || active.token !== token || active.locked) return;
      active.locked = true;
      setMsg(message || "Terpecahkan!", "ok");
      tone(523, 0.15); setTimeout(() => tone(659, 0.15), 150); setTimeout(() => tone(784, 0.4), 300);
      setTimeout(() => {
        if (active && active.token === token) {
          closePuzzle(true);
          if (handlers.onClose) handlers.onClose();
          handlers.onSolve();
        }
      }, 1400);
    },
  };

  active.cleanup = BUILDERS[cfg.type](ctx) || null;
}

/** Menutup teka-teki. */
export function closePuzzle(silent = false) {
  if (!active) return;
  const a = active;
  active = null;
  if (a.cleanup) a.cleanup();
  overlay.classList.add("hidden");
  bodyEl.innerHTML = "";
  setMsg("");
  if (!silent && a.onClose) a.onClose();
}

export const isPuzzleOpen = () => active !== null;
closeBtn.addEventListener("click", () => closePuzzle());

/* ------------------------------------------------------------------ */
/* 1. Simon: ulangi melodi                                             */
/* ------------------------------------------------------------------ */

function simon(ctx) {
  const colors = ["#d9534f", "#4f8bd9", "#5cb85c", "#f0ad4e"];
  const freqs = [262, 330, 392, 523];
  const seq = Array.from({ length: ctx.cfg.length }, () => rand(4));
  let round = 1, idx = 0, busy = true, alive = true;

  const grid = h("div", "simon-grid");
  const info = h("p", "puzzle-info");
  const pads = colors.map((c, i) => {
    const b = h("button", "simon-pad");
    b.style.setProperty("--c", c);
    b.addEventListener("click", () => press(i));
    grid.appendChild(b);
    return b;
  });
  ctx.body.append(grid, info);

  async function flash(i) {
    pads[i].classList.add("lit");
    ctx.tone(freqs[i], 0.35, "triangle", 0.2);
    await sleep(380);
    pads[i].classList.remove("lit");
  }

  async function playRound() {
    busy = true;
    idx = 0;
    info.textContent = `Ronde ${round} / ${seq.length}: dengarkan...`;
    await sleep(700);
    for (let i = 0; i < round && alive; i++) {
      await flash(seq[i]);
      await sleep(220);
    }
    if (!alive) return;
    busy = false;
    info.textContent = `Ronde ${round} / ${seq.length}: giliranmu!`;
  }

  function press(i) {
    if (busy || !alive) return;
    flash(i);
    if (i !== seq[idx]) {
      busy = true;
      ctx.setMsg("Nada salah. Dengarkan lagi.", "bad");
      ctx.bad();
      setTimeout(() => { if (alive) { ctx.setMsg(""); playRound(); } }, 1000);
      return;
    }
    idx++;
    if (idx === round) {
      busy = true;
      if (round === seq.length) ctx.win("Melodi utuh kembali!");
      else { round++; setTimeout(() => alive && playRound(), 900); }
    }
  }

  playRound();
  return () => { alive = false; };
}

/* ------------------------------------------------------------------ */
/* 2. Sandi Caesar: ketik kata asli                                    */
/* ------------------------------------------------------------------ */

function cipher(ctx) {
  const row = h("div", "input-row");
  const input = h("input", "text-input");
  input.type = "text";
  input.maxLength = 20;
  input.placeholder = "KATA ASLI";
  input.autocomplete = "off";
  const btn = h("button", "btn", "Buka Peti");

  const check = () => {
    const v = input.value.trim().toUpperCase();
    if (!v) return;
    if (v === ctx.cfg.answer) ctx.win("Peti terbuka!");
    else { ctx.setMsg("Bukan kata itu. Periksa lagi sandi dan petunjuk kuncinya.", "bad"); ctx.bad(); }
  };
  btn.addEventListener("click", check);
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });

  row.append(input, btn);
  ctx.body.append(
    notesBox(ctx),
    h("div", "alphabet", "A B C D E F G H I J K L M N O P Q R S T U V W X Y Z"),
    row
  );
  setTimeout(() => input.focus(), 60);
}

/* ------------------------------------------------------------------ */
/* 3. Gembok kombinasi                                                 */
/* ------------------------------------------------------------------ */

function lock(ctx) {
  const code = ctx.cfg.code;
  const vals = code.split("").map(() => 0);
  const row = h("div", "dial-row");

  vals.forEach((_, i) => {
    const col = h("div", "dial");
    const up = h("button", "dial-btn", "▲");
    const dg = h("div", "dial-digit", "0");
    const down = h("button", "dial-btn", "▼");
    const change = (d) => { vals[i] = (vals[i] + d + 10) % 10; dg.textContent = vals[i]; ctx.tone(300 + vals[i] * 30, 0.08, "square", 0.06); };
    up.addEventListener("click", () => change(1));
    down.addEventListener("click", () => change(-1));
    col.append(up, dg, down);
    row.appendChild(col);
  });

  const btn = h("button", "btn", "Buka Gembok");
  btn.addEventListener("click", () => {
    if (vals.join("") === code) ctx.win("Klik! Gembok terbuka.");
    else { ctx.setMsg("Gembok tidak bergeming. Kombinasinya salah.", "bad"); ctx.bad(); }
  });
  ctx.body.append(notesBox(ctx), row, btn);
}

/* ------------------------------------------------------------------ */
/* 4. Sliding puzzle 3x3                                               */
/* ------------------------------------------------------------------ */

function sliding(ctx) {
  const n = 3;
  const tiles = [1, 2, 3, 4, 5, 6, 7, 8, 0];
  let moves = 0, done = false;

  const neighbors = (i) => {
    const r = Math.floor(i / n), c = i % n, res = [];
    if (r > 0) res.push(i - n);
    if (r < n - 1) res.push(i + n);
    if (c > 0) res.push(i - 1);
    if (c < n - 1) res.push(i + 1);
    return res;
  };
  const isSolved = () => tiles.every((t, i) => t === (i === n * n - 1 ? 0 : i + 1));

  // Acak dengan langkah legal dari kondisi selesai (dijamin bisa diselesaikan)
  let blank = n * n - 1, prev = -1;
  do {
    for (let k = 0; k < 120; k++) {
      const opts = neighbors(blank).filter((x) => x !== prev);
      const nx = opts[rand(opts.length)];
      tiles[blank] = tiles[nx];
      tiles[nx] = 0;
      prev = blank;
      blank = nx;
    }
  } while (isSolved());

  const grid = h("div", "slide-grid");
  const info = h("p", "puzzle-info");
  ctx.body.append(grid, info);

  function render() {
    grid.innerHTML = "";
    tiles.forEach((t, i) => {
      if (t === 0) { grid.appendChild(h("div", "tile blank")); return; }
      const b = h("button", "tile", String(t));
      const hue = 25 + t * 12;
      b.style.background = `linear-gradient(135deg, hsl(${hue},45%,38%), hsl(${hue + 20},40%,26%))`;
      b.addEventListener("click", () => move(i));
      grid.appendChild(b);
    });
    info.textContent = `Langkah: ${moves}`;
  }

  function move(i) {
    if (done) return;
    const b = tiles.indexOf(0);
    if (!neighbors(b).includes(i)) return;
    tiles[b] = tiles[i];
    tiles[i] = 0;
    moves++;
    ctx.tone(220 + moves % 5 * 20, 0.06, "square", 0.05);
    render();
    if (isSolved()) { done = true; ctx.win("Potret utuh kembali!"); }
  }
  render();
}

/* ------------------------------------------------------------------ */
/* 5. Lights Out (dipakai Level 5 dan tahap 1 Level 10)                */
/* ------------------------------------------------------------------ */

function lightsout(ctx) {
  const n = ctx.cfg.size;
  const cells = Array(n * n).fill(true);
  let moves = 0, done = false;

  const toggleAround = (i) => {
    const r = Math.floor(i / n), c = i % n;
    [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => {
      const rr = r + dr, cc = c + dc;
      if (rr >= 0 && rr < n && cc >= 0 && cc < n) cells[rr * n + cc] = !cells[rr * n + cc];
    });
  };

  // Acak dengan menekan sekumpulan sel berbeda dari kondisi semua menyala (pasti bisa diselesaikan)
  do {
    cells.fill(true);
    const set = new Set();
    while (set.size < ctx.cfg.presses) set.add(rand(n * n));
    set.forEach(toggleAround);
  } while (cells.every(Boolean));

  const grid = h("div", "lo-grid");
  grid.style.setProperty("--n", n);
  const info = h("p", "puzzle-info");
  ctx.body.append(grid, info);

  function render() {
    grid.innerHTML = "";
    cells.forEach((on, i) => {
      const b = h("button", "lo-cell" + (on ? " on" : ""));
      b.addEventListener("click", () => press(i));
      grid.appendChild(b);
    });
    info.textContent = `Langkah: ${moves}   |   Lampu menyala: ${cells.filter(Boolean).length} / ${n * n}`;
  }

  function press(i) {
    if (done) return;
    toggleAround(i);
    moves++;
    ctx.tone(380 + (moves % 6) * 40, 0.08, "triangle", 0.08);
    render();
    if (cells.every(Boolean)) { done = true; ctx.win("Semua lampu menyala!"); }
  }
  render();
}

/* ------------------------------------------------------------------ */
/* 6. Mastermind: tebak kode warna                                     */
/* ------------------------------------------------------------------ */

const COLORS = [
  ["Merah", "#d9534f"], ["Biru", "#4f8bd9"], ["Hijau", "#5cb85c"],
  ["Kuning", "#f0d34f"], ["Ungu", "#9b59b6"], ["Oranye", "#f08a3c"],
];

function mastermind(ctx) {
  const LEN = 4, rows = ctx.cfg.rows;
  const allowed = COLORS.map((_, i) => i).filter((i) => i !== ctx.cfg.exclude);
  let secret, guesses, current, done = false;

  const reset = () => {
    secret = Array.from({ length: LEN }, () => allowed[rand(allowed.length)]);
    guesses = [];
    current = Array(LEN).fill(-1);
  };
  reset();

  /** Hitung peg: hitam = posisi & warna tepat; putih = warna benar, posisi salah. */
  const feedback = (g) => {
    let black = 0;
    const sRest = [], gRest = [];
    g.forEach((c, i) => { if (c === secret[i]) black++; else { sRest.push(secret[i]); gRest.push(c); } });
    let white = 0;
    gRest.forEach((c) => { const k = sRest.indexOf(c); if (k >= 0) { white++; sRest.splice(k, 1); } });
    return { black, white };
  };

  const history = h("div", "mm-history");
  const slots = h("div", "mm-slots");
  const palette = h("div", "mm-palette");
  const info = h("p", "puzzle-info");
  const actions = h("div", "btn-row");
  const guessBtn = h("button", "btn", "Tebak");
  const clearBtn = h("button", "btn", "Hapus");
  actions.append(guessBtn, clearBtn);
  ctx.body.append(history, slots, palette, actions, info);

  COLORS.forEach(([name, col], i) => {
    const d = h("div", "mm-dot");
    d.style.background = col;
    d.title = name;
    d.addEventListener("click", () => { const k = current.indexOf(-1); if (k >= 0) { current[k] = i; render(); } });
    palette.appendChild(d);
  });
  clearBtn.addEventListener("click", () => { current.fill(-1); render(); });

  guessBtn.addEventListener("click", () => {
    if (done) return;
    if (current.includes(-1)) { ctx.setMsg("Isi keempat posisi dulu.", "bad"); return; }
    const fb = feedback(current);
    guesses.push({ g: [...current], fb });
    current.fill(-1);
    if (fb.black === LEN) { done = true; render(); ctx.win("Brankas terbuka!"); return; }
    if (guesses.length >= rows) {
      ctx.setMsg("Kesempatan habis. Sang penjaga mengacak ulang kodenya.", "bad");
      ctx.bad();
      reset();
    } else {
      ctx.setMsg("");
      ctx.tone(300 + fb.black * 80, 0.12, "triangle", 0.1);
    }
    render();
  });

  function render() {
    history.innerHTML = "";
    guesses.forEach(({ g, fb }) => {
      const row = h("div", "mm-row");
      const dots = h("div", "mm-dots");
      g.forEach((c) => { const d = h("div", "mm-dot"); d.style.background = COLORS[c][1]; dots.appendChild(d); });
      const pegs = h("div", "mm-pegs");
      for (let i = 0; i < LEN; i++) pegs.appendChild(h("div", "mm-peg" + (i < fb.black ? " black" : i < fb.black + fb.white ? " white" : "")));
      row.append(dots, pegs);
      history.appendChild(row);
    });
    history.scrollTop = history.scrollHeight;

    slots.innerHTML = "";
    current.forEach((c, i) => {
      const d = h("div", "mm-dot");
      if (c >= 0) d.style.background = COLORS[c][1];
      d.addEventListener("click", () => { current[i] = -1; render(); });
      slots.appendChild(d);
    });
    info.textContent = `Percobaan: ${guesses.length} / ${rows}`;
  }
  render();
}

/* ------------------------------------------------------------------ */
/* 7. Sokoban: dorong peti                                             */
/* ------------------------------------------------------------------ */

function sokoban(ctx) {
  const map = ctx.cfg.map;
  const H = map.length, W = Math.max(...map.map((r) => r.length));
  const walls = new Set(), goals = new Set();
  let boxes = new Set(), px = 0, py = 0, moves = 0, done = false;

  map.forEach((row, y) => [...row].forEach((ch, x) => {
    const k = y * W + x;
    if (ch === "#") walls.add(k);
    if (ch === "." || ch === "*" || ch === "+") goals.add(k);
    if (ch === "$" || ch === "*") boxes.add(k);
    if (ch === "@" || ch === "+") { px = x; py = y; }
  }));
  const initial = { boxes: new Set(boxes), px, py };
  let history = [];

  const grid = h("div", "sok-grid");
  grid.style.gridTemplateColumns = `repeat(${W}, 38px)`;
  const info = h("p", "puzzle-info");
  const actions = h("div", "btn-row");
  const undoBtn = h("button", "btn", "Batalkan (Z)");
  const resetBtn = h("button", "btn", "Ulang (R)");
  actions.append(undoBtn, resetBtn);
  ctx.body.append(grid, actions, info);

  function render() {
    grid.innerHTML = "";
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const k = y * W + x;
        const cls = ["sok-cell"];
        if (walls.has(k)) cls.push("wall");
        if (goals.has(k)) cls.push("goal");
        if (boxes.has(k)) { cls.push("box"); if (goals.has(k)) cls.push("done"); }
        if (x === px && y === py) cls.push("player");
        grid.appendChild(h("div", cls.join(" ")));
      }
    }
    const on = [...goals].filter((g) => boxes.has(g)).length;
    info.textContent = `Langkah: ${moves}   |   Peti di sasaran: ${on} / ${goals.size}`;
  }

  function move(dx, dy) {
    if (done) return;
    const nx = px + dx, ny = py + dy;
    if (nx < 0 || ny < 0 || nx >= W || ny >= H) return;
    const k = ny * W + nx;
    if (walls.has(k)) return;
    const snapshot = { boxes: new Set(boxes), px, py };
    if (boxes.has(k)) {
      const bx = nx + dx, by = ny + dy;
      if (bx < 0 || by < 0 || bx >= W || by >= H) return;
      const bk = by * W + bx;
      if (walls.has(bk) || boxes.has(bk)) return;
      boxes.delete(k);
      boxes.add(bk);
      ctx.tone(150, 0.08, "square", 0.08);
    }
    history.push(snapshot);
    px = nx; py = ny; moves++;
    render();
    if ([...goals].every((g) => boxes.has(g))) { done = true; ctx.win("Semua peti di tempatnya!"); }
  }

  function undo() {
    if (done || history.length === 0) return;
    const s = history.pop();
    boxes = s.boxes; px = s.px; py = s.py; moves = Math.max(0, moves - 1);
    render();
  }

  function restart() {
    if (done) return;
    boxes = new Set(initial.boxes); px = initial.px; py = initial.py; moves = 0; history = [];
    render();
  }

  const DIRS = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
  const onKey = (e) => {
    const k = e.key.toLowerCase();
    if (DIRS[k]) { e.preventDefault(); move(...DIRS[k]); }
    else if (k === "z") undo();
    else if (k === "r") restart();
  };
  window.addEventListener("keydown", onKey);
  undoBtn.addEventListener("click", undo);
  resetBtn.addEventListener("click", restart);
  render();
  return () => window.removeEventListener("keydown", onKey);
}

/* ------------------------------------------------------------------ */
/* 8. Menara Hanoi                                                     */
/* ------------------------------------------------------------------ */

function hanoi(ctx) {
  const n = ctx.cfg.discs;
  const pegs = [Array.from({ length: n }, (_, i) => n - i), [], []]; // bawah -> atas
  let sel = -1, moves = 0, done = false;

  const board = h("div", "hanoi");
  const info = h("p", "puzzle-info");
  const resetBtn = h("button", "btn", "Ulang");
  ctx.body.append(board, info, resetBtn);

  function render() {
    board.innerHTML = "";
    pegs.forEach((p, pi) => {
      const col = h("div", "peg" + (sel === pi ? " sel" : ""));
      col.appendChild(h("div", "pole"));
      const stack = h("div", "stack");
      p.forEach((d) => {
        const disc = h("div", "disc");
        disc.style.width = 30 + d * 14 + "px";
        disc.style.background = `hsl(${d * 48},55%,48%)`;
        stack.appendChild(disc);
      });
      col.appendChild(stack);
      col.addEventListener("click", () => clickPeg(pi));
      board.appendChild(col);
    });
    info.textContent = `Langkah: ${moves}   |   Minimum: ${Math.pow(2, n) - 1}`;
  }

  function clickPeg(pi) {
    if (done) return;
    if (sel < 0) {
      if (pegs[pi].length) { sel = pi; ctx.tone(300, 0.06); }
    } else if (sel === pi) {
      sel = -1;
    } else {
      const a = pegs[sel][pegs[sel].length - 1];
      const b = pegs[pi][pegs[pi].length - 1];
      if (b === undefined || a < b) {
        pegs[sel].pop();
        pegs[pi].push(a);
        moves++;
        ctx.setMsg("");
        ctx.tone(400, 0.1, "triangle", 0.1);
      } else {
        ctx.setMsg("Cakram besar tidak boleh di atas cakram kecil.", "bad");
        ctx.bad();
      }
      sel = -1;
    }
    render();
    if (pegs[2].length === n) { done = true; ctx.win(`Selesai dalam ${moves} langkah!`); }
  }

  resetBtn.addEventListener("click", () => {
    if (done) return;
    pegs[0] = Array.from({ length: n }, (_, i) => n - i);
    pegs[1] = []; pegs[2] = [];
    sel = -1; moves = 0;
    ctx.setMsg("");
    render();
  });
  render();
}

/* ------------------------------------------------------------------ */
/* 9. Teka-teki logika berurutan                                       */
/* ------------------------------------------------------------------ */

function riddles(ctx) {
  const qs = ctx.cfg.questions;
  let qi = 0, alive = true;
  const box = h("div", "riddle");
  ctx.body.appendChild(box);

  function show() {
    box.innerHTML = "";
    const q = qs[qi];
    box.appendChild(h("p", "riddle-progress", `Teka-teki ${qi + 1} / ${qs.length}`));
    box.appendChild(h("p", "riddle-q", q.q));
    const opts = h("div", "riddle-opts");
    q.options.forEach((text, i) => {
      const b = h("button", "btn", text);
      b.addEventListener("click", () => {
        if (i === q.answer) {
          ctx.setMsg("Benar! " + q.explain, "ok");
          ctx.tone(660, 0.2);
          opts.querySelectorAll("button").forEach((x) => { x.disabled = true; });
          if (qi === qs.length - 1) ctx.win("Ketiga penjaga puas dengan jawabanmu.");
          else setTimeout(() => { if (alive) { qi++; ctx.setMsg(""); show(); } }, 2600);
        } else {
          b.disabled = true;
          ctx.setMsg("Salah. Pikirkan lagi...", "bad");
          ctx.bad();
        }
      });
      opts.appendChild(b);
    });
    box.appendChild(opts);
  }
  show();
  return () => { alive = false; };
}

/* ------------------------------------------------------------------ */
/* 10. Finale: Lights Out 5x5 lalu sandi serpihan                      */
/* ------------------------------------------------------------------ */

function finale(ctx) {
  const stage2 = () => {
    ctx.body.innerHTML = "";
    ctx.setMsg("Gerbang menyala penuh. Serpihan ke-10 muncul: \"H\".", "ok");

    // Serpihan diacak; susun menurut nomor level
    const letters = ctx.shards().concat(["H"]).map((ch, i) => ({ ch, lvl: i + 1 }));
    letters.sort(() => Math.random() - 0.5);
    const chips = h("div", "chips");
    letters.forEach(({ ch, lvl }) => {
      const c = h("div", "chip", ch);
      c.appendChild(h("small", "", String(lvl)));
      chips.appendChild(c);
    });

    const row = h("div", "input-row");
    const input = h("input", "text-input");
    input.type = "text";
    input.maxLength = 16;
    input.placeholder = "PESAN";
    input.autocomplete = "off";
    const btn = h("button", "btn", "Ucapkan");
    const check = () => {
      const v = input.value.trim().toUpperCase();
      if (!v) return;
      if (v === ctx.cfg.password) ctx.win("Gerbang terbuka. Pesan itu sampai.");
      else { ctx.setMsg("Gerbang tak bergeming. Urutkan huruf menurut nomor levelnya.", "bad"); ctx.bad(); }
    };
    btn.addEventListener("click", check);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
    row.append(input, btn);

    ctx.body.append(
      h("p", "puzzle-info", "Tahap 2: susun serpihan huruf Level 1 sampai 10 menurut nomor kecil di pojok tiap kotak, lalu ucapkan pesannya."),
      chips,
      row
    );
    setTimeout(() => input.focus(), 60);
  };

  return lightsout({
    ...ctx,
    cfg: { size: ctx.cfg.size, presses: ctx.cfg.presses },
    win: () => { ctx.tone(660, 0.3); setTimeout(stage2, 900); ctx.setMsg("Lampu gerbang menyala semua...", "ok"); },
  });
}

/* ------------------------------------------------------------------ */

const BUILDERS = { simon, cipher, lock, sliding, lightsout, mastermind, sokoban, hanoi, riddles, finale };
