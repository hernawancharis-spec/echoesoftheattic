/**
 * main.js
 * Entry point game: menu start, game loop, update, tabrakan/jarak,
 * render fullscreen (skala otomatis), dan dialog di bawah layar.
 */

import { Player } from "./player.js";
import { atticObjects, INTERACT_DISTANCE } from "./objects.js";

/* ------------------------------------------------------------------ */
/* Referensi DOM & canvas                                              */
/* ------------------------------------------------------------------ */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const dialogBox = document.getElementById("dialogBox");
const dialogTitle = document.getElementById("dialogTitle");
const dialogText = document.getElementById("dialogText");
const dialogHint = document.getElementById("dialogHint");

const startScreen = document.getElementById("startScreen");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const howBtn = document.getElementById("howBtn");
const howPanel = document.getElementById("howPanel");
const fsBtn = document.getElementById("fsBtn");
const topButtons = document.getElementById("topButtons");
const menuBtn = document.getElementById("menuBtn");
const fsMiniBtn = document.getElementById("fsMiniBtn");

/* ------------------------------------------------------------------ */
/* Konfigurasi dunia                                                   */
/* ------------------------------------------------------------------ */

// Dunia game memakai koordinat logis 800x600, lalu diskalakan agar pas di layar.
const WORLD_W = 800;
const WORLD_H = 600;
const ROOM = { x: 30, y: 60, w: WORLD_W - 60, h: WORLD_H - 90 }; // area yang bisa dijelajahi
const DIALOG_RESERVE = 170; // ruang di bawah layar yang disisakan untuk kotak dialog (px)

const PLAYER_START = { x: WORLD_W / 2 - 14, y: 300 };

// Transformasi dunia -> layar (diisi oleh resize())
const view = { scale: 1, ox: 0, oy: 0 };

/* ------------------------------------------------------------------ */
/* State game                                                          */
/* ------------------------------------------------------------------ */

const player = new Player(PLAYER_START.x, PLAYER_START.y);

let gameState = "menu"; // "menu" | "playing"
let hasStarted = false;

const dialog = {
  open: false,
  fullText: "",
  shownChars: 0,
  speed: 45, // karakter per detik (efek mesin tik)
};

let nearbyObject = null;
let lastTime = 0;
let time = 0; // waktu total untuk animasi

/* ------------------------------------------------------------------ */
/* Layar penuh & ukuran canvas                                         */
/* ------------------------------------------------------------------ */

/**
 * Menyesuaikan ukuran canvas dengan jendela dan menghitung skala dunia.
 * Dunia 800x600 diskalakan seragam dan ditaruh di tengah area di atas dialog.
 */
function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const availH = Math.max(200, canvas.height - DIALOG_RESERVE);
  view.scale = Math.min(canvas.width / WORLD_W, availH / WORLD_H);
  view.ox = (canvas.width - WORLD_W * view.scale) / 2;
  view.oy = (availH - WORLD_H * view.scale) / 2;
}

/**
 * Masuk/keluar mode layar penuh (harus dipanggil dari aksi pengguna, mis. klik).
 */
function toggleFullscreen() {
  try {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      document.documentElement.requestFullscreen();
    }
  } catch (err) {
    console.warn("Fullscreen tidak didukung:", err);
  }
}

window.addEventListener("resize", resize);

/* ------------------------------------------------------------------ */
/* Menu & state                                                        */
/* ------------------------------------------------------------------ */

/**
 * Memulai game (atau melanjutkan setelah dijeda).
 */
function startGame() {
  gameState = "playing";
  startScreen.classList.add("hidden");
  topButtons.classList.remove("hidden");
  dialogBox.classList.remove("hidden");

  if (!hasStarted) {
    hasStarted = true;
    startBtn.textContent = "Lanjutkan";
    restartBtn.classList.remove("hidden");
    showIdleMessage(
      "Debu beterbangan di bawah cahaya bulan. Loteng ini menyimpan sesuatu... " +
      "Dekati benda-benda tua itu dan tekan [E]."
    );
    if (!document.fullscreenElement) toggleFullscreen(); // otomatis layar penuh saat mulai
  }
}

/**
 * Membuka menu jeda.
 */
function openMenu() {
  gameState = "menu";
  player.keys.clear();
  startScreen.classList.remove("hidden");
  topButtons.classList.add("hidden");
}

/**
 * Mengulang game dari awal: reset pemain, objek, dan dialog.
 */
function restartGame() {
  atticObjects.forEach((o) => (o.interacted = false));
  player.x = PLAYER_START.x;
  player.y = PLAYER_START.y;
  player.canMove = true;
  dialog.open = false;
  showIdleMessage("Kau kembali ke loteng yang sunyi. Kenangan-kenangan itu masih menunggu...");
  startGame();
}

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", restartGame);
howBtn.addEventListener("click", () => howPanel.classList.toggle("hidden"));
fsBtn.addEventListener("click", toggleFullscreen);
fsMiniBtn.addEventListener("click", toggleFullscreen);
menuBtn.addEventListener("click", openMenu);

window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  if ((key === "p" || key === "escape") && gameState === "playing" && !e.repeat) {
    openMenu();
  }
});

/* ------------------------------------------------------------------ */
/* Dialog                                                              */
/* ------------------------------------------------------------------ */

/**
 * Menampilkan pesan biasa di kotak dialog.
 */
function showIdleMessage(message) {
  dialogTitle.textContent = "";
  dialogText.textContent = message;
  dialogHint.textContent = "";
}

/**
 * Membuka dialog untuk sebuah objek dan menandainya sudah diinteraksi.
 * @param {object} obj - objek dari atticObjects
 */
function openDialog(obj) {
  dialog.open = true;
  dialog.fullText = obj.story;
  dialog.shownChars = 0;
  obj.interacted = true;
  player.canMove = false;
  player.keys.clear();

  dialogTitle.textContent = obj.name;
  dialogText.textContent = "";
  dialogHint.textContent = "";
}

/**
 * Menutup dialog dan mengembalikan kontrol pada pemain.
 */
function closeDialog() {
  dialog.open = false;
  player.canMove = true;

  const found = atticObjects.filter((o) => o.interacted).length;
  if (found === atticObjects.length) {
    dialogTitle.textContent = "Gema Terakhir";
    dialogText.textContent =
      "Ketiga kenangan telah kau temukan. Loteng itu kembali sunyi, " +
      "tetapi kali ini terasa hangat. Kau tahu, semua ini akan selalu menunggumu.";
  } else {
    dialogTitle.textContent = "";
    dialogText.textContent = `Kenangan ditemukan: ${found} / ${atticObjects.length}. Jelajahi lagi loteng ini...`;
  }
  dialogHint.textContent = "";
}

/**
 * Memperbarui efek mesin tik pada teks dialog.
 * @param {number} dt - delta waktu (detik)
 */
function updateDialog(dt) {
  if (!dialog.open) return;

  if (dialog.shownChars < dialog.fullText.length) {
    dialog.shownChars = Math.min(dialog.fullText.length, dialog.shownChars + dialog.speed * dt);
    dialogText.textContent = dialog.fullText.slice(0, Math.floor(dialog.shownChars));
    dialogHint.textContent = "[E] Percepat";
  } else {
    dialogHint.textContent = "[E] Tutup";
  }
}

/**
 * Menangani tombol E: buka dialog, percepat teks, atau tutup dialog.
 */
function handleInteractKey(e) {
  if (gameState !== "playing") return;
  if (e.key.toLowerCase() !== "e" || e.repeat) return;

  if (dialog.open) {
    if (dialog.shownChars < dialog.fullText.length) {
      dialog.shownChars = dialog.fullText.length;
    } else {
      closeDialog();
    }
  } else if (nearbyObject) {
    openDialog(nearbyObject);
  }
}

window.addEventListener("keydown", handleInteractKey);

/* ------------------------------------------------------------------ */
/* Tabrakan & jarak                                                    */
/* ------------------------------------------------------------------ */

/**
 * Cek tabrakan AABB antara kotak (x,y,w,h) dan semua objek di ruangan.
 * @returns {boolean} true jika menabrak
 */
function isBlocked(x, y, w, h) {
  return atticObjects.some(
    (o) => x < o.x + o.width && x + w > o.x && y < o.y + o.height && y + h > o.y
  );
}

/**
 * Mencari objek terdekat dalam jangkauan interaksi dari pemain.
 * @returns {object|null}
 */
function findNearbyObject() {
  const c = player.center;
  let closest = null;
  let closestDist = Infinity;

  for (const o of atticObjects) {
    const nx = Math.max(o.x, Math.min(c.x, o.x + o.width));
    const ny = Math.max(o.y, Math.min(c.y, o.y + o.height));
    const dist = Math.hypot(c.x - nx, c.y - ny);

    if (dist <= INTERACT_DISTANCE * 0.5 && dist < closestDist) {
      closest = o;
      closestDist = dist;
    }
  }
  return closest;
}

/* ------------------------------------------------------------------ */
/* Update                                                              */
/* ------------------------------------------------------------------ */

/**
 * Memperbarui logika game per frame. Saat menu aktif, hanya animasi yang berjalan.
 * @param {number} dt - delta waktu (detik)
 */
function update(dt) {
  time += dt;
  if (gameState !== "playing") return;

  player.update(dt, ROOM, isBlocked);
  nearbyObject = dialog.open ? null : findNearbyObject();
  updateDialog(dt);
}

/* ------------------------------------------------------------------ */
/* Render                                                              */
/* ------------------------------------------------------------------ */

/**
 * Menghitung area dunia yang terlihat di layar (untuk menggambar latar sampai tepi layar).
 */
function getVisibleRect() {
  return {
    x: -view.ox / view.scale,
    y: -view.oy / view.scale,
    w: canvas.width / view.scale,
    h: canvas.height / view.scale,
  };
}

/**
 * Menggambar latar ruangan: dinding, balok atap, lantai kayu, dan jendela.
 * Latar diperluas hingga memenuhi seluruh layar.
 */
function drawRoom() {
  const v = getVisibleRect();
  const wallBottom = ROOM.y + 20;

  // Dinding belakang
  ctx.fillStyle = "#3d2b1a";
  ctx.fillRect(v.x, v.y, v.w, wallBottom - v.y);

  // Balok kayu atap
  ctx.fillStyle = "#4a3418";
  for (let x = Math.floor(v.x / 160) * 160 + 40; x < v.x + v.w; x += 160) {
    ctx.fillRect(x, v.y, 14, wallBottom - v.y);
  }

  // Lantai
  ctx.fillStyle = "#6a4a2e";
  ctx.fillRect(v.x, wallBottom, v.w, v.y + v.h - wallBottom);

  // Garis papan lantai
  ctx.strokeStyle = "rgba(0, 0, 0, 0.3)";
  ctx.lineWidth = 2;
  for (let y = ROOM.y + 50; y < v.y + v.h; y += 36) {
    ctx.beginPath();
    ctx.moveTo(v.x, y);
    ctx.lineTo(v.x + v.w, y);
    ctx.stroke();
  }

  // Jendela dengan cahaya bulan
  ctx.fillStyle = "#1b2a44";
  ctx.fillRect(WORLD_W / 2 - 40, 14, 80, 48);
  ctx.strokeStyle = "#5a4126";
  ctx.lineWidth = 4;
  ctx.strokeRect(WORLD_W / 2 - 40, 14, 80, 48);
  ctx.beginPath();
  ctx.moveTo(WORLD_W / 2, 14);
  ctx.lineTo(WORLD_W / 2, 62);
  ctx.moveTo(WORLD_W / 2 - 40, 38);
  ctx.lineTo(WORLD_W / 2 + 40, 38);
  ctx.stroke();

  // Garis pinggir area jelajah (plint) agar batas ruangan terasa
  ctx.strokeStyle = "rgba(20, 12, 6, 0.55)";
  ctx.lineWidth = 3;
  ctx.strokeRect(ROOM.x, ROOM.y + 20, ROOM.w, ROOM.h - 20);
}

/**
 * Menggambar satu objek antik sesuai tipenya.
 * @param {object} o - objek dari atticObjects
 */
function drawObject(o) {
  ctx.save();

  switch (o.type) {
    case "musicBox":
      ctx.fillStyle = "#6b3f1f";
      ctx.fillRect(o.x, o.y + 12, o.width, o.height - 12);
      ctx.fillStyle = "#8a5a2c";
      ctx.fillRect(o.x - 3, o.y, o.width + 6, 14);
      ctx.fillStyle = "#d4a84b";
      ctx.fillRect(o.x + o.width - 4, o.y + 22, 10, 6);
      break;

    case "photoFrame":
      ctx.fillStyle = "#b8935a";
      ctx.fillRect(o.x, o.y, o.width, o.height);
      ctx.fillStyle = "#2b2622";
      ctx.fillRect(o.x + 6, o.y + 6, o.width - 12, o.height - 12);
      ctx.fillStyle = "#6e6558";
      ctx.beginPath();
      ctx.arc(o.x + o.width / 2, o.y + 24, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(o.x + o.width / 2 - 12, o.y + 34, 24, 18);
      break;

    case "suitcase":
      ctx.fillStyle = "#5c3a1e";
      ctx.fillRect(o.x, o.y, o.width, o.height);
      ctx.fillStyle = "#3a2411";
      ctx.fillRect(o.x + 18, o.y, 8, o.height);
      ctx.fillRect(o.x + o.width - 26, o.y, 8, o.height);
      ctx.fillStyle = "#c9a24a";
      ctx.fillRect(o.x + o.width / 2 - 5, o.y + 8, 10, 8);
      ctx.strokeStyle = "#2a1a0c";
      ctx.lineWidth = 3;
      ctx.strokeRect(o.x + o.width / 2 - 14, o.y - 6, 28, 8);
      break;
  }

  // Titik berkilau bila belum diinteraksi, centang bila sudah
  if (!o.interacted) {
    const alpha = 0.3 + 0.25 * Math.sin(time * 3);
    ctx.fillStyle = `rgba(255, 220, 140, ${alpha})`;
    ctx.beginPath();
    ctx.arc(o.x + o.width / 2, o.y - 14, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = "rgba(140, 200, 140, 0.85)";
    ctx.font = "16px Georgia";
    ctx.textAlign = "center";
    ctx.fillText("✓", o.x + o.width / 2, o.y - 10);
  }

  ctx.restore();
}

/**
 * Menggambar pemain (sosok sederhana dengan mata).
 */
function drawPlayer() {
  const { x, y, width: w, height: h, facing } = player;

  ctx.fillStyle = "#cdd6e0";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#8896a8";
  ctx.fillRect(x, y + h - 8, w, 8);

  ctx.fillStyle = "#111";
  const eyeX = facing === 1 ? x + w - 11 : x + 5;
  ctx.fillRect(eyeX, y + 8, 6, 6);
}

/**
 * Efek penerangan: lingkaran cahaya mengikuti pemain, sisanya redup.
 * Di menu, cahaya diam di tengah ruangan sebagai latar.
 */
function drawLighting() {
  const v = getVisibleRect();
  const c = gameState === "playing" ? player.center : { x: WORLD_W / 2, y: WORLD_H / 2 };

  const gradient = ctx.createRadialGradient(c.x, c.y, 80, c.x, c.y, 420);
  gradient.addColorStop(0, "rgba(0, 0, 0, 0)");
  gradient.addColorStop(1, "rgba(0, 0, 0, 0.6)");
  ctx.fillStyle = gradient;
  ctx.fillRect(v.x, v.y, v.w, v.h);

  // Area di luar radius gradien tetap redup (bukan hitam pekat)
  ctx.fillStyle = "rgba(0, 0, 0, 0.0)";
}

/**
 * Menggambar petunjuk "[E]" di atas objek yang bisa diinteraksi.
 */
function drawInteractPrompt() {
  if (!nearbyObject) return;
  const o = nearbyObject;
  const text = `[E] ${o.name}`;

  ctx.font = "15px Georgia";
  ctx.textAlign = "center";
  const tw = ctx.measureText(text).width + 16;
  const px = o.x + o.width / 2;
  const py = o.y - 34;

  ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
  ctx.fillRect(px - tw / 2, py - 15, tw, 22);
  ctx.fillStyle = "#e2b865";
  ctx.fillText(text, px, py);
}

/**
 * Menggambar HUD di koordinat layar (pojok kiri atas), tidak ikut skala dunia.
 */
function drawHUD() {
  const found = atticObjects.filter((o) => o.interacted).length;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = "16px Georgia";
  ctx.textAlign = "left";
  ctx.fillStyle = "#b8935a";
  ctx.fillText(`Kenangan: ${found} / ${atticObjects.length}`, 18, 30);
}

/**
 * Merender satu frame penuh ke canvas.
 */
function render() {
  // Bersihkan seluruh layar (koordinat layar)
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#0a0705";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Gambar dunia dengan skala & offset
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  drawRoom();
  atticObjects.forEach(drawObject);
  drawPlayer();
  drawLighting();
  drawInteractPrompt();

  if (gameState === "playing") drawHUD();
}

/* ------------------------------------------------------------------ */
/* Game loop                                                           */
/* ------------------------------------------------------------------ */

/**
 * Loop utama menggunakan requestAnimationFrame.
 * @param {number} timestamp - waktu dari browser (ms)
 */
function gameLoop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
  lastTime = timestamp;

  update(dt);
  render();
  requestAnimationFrame(gameLoop);
}

/**
 * Inisialisasi: ukuran canvas, lalu mulai loop. Game dimulai di layar menu.
 */
function init() {
  resize();
  requestAnimationFrame((t) => {
    lastTime = t;
    requestAnimationFrame(gameLoop);
  });
}

init();