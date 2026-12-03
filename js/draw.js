/**
 * draw.js
 * Semua fungsi menggambar latar ruangan, pintu, dan objek.
 * Seluruh grafis dibuat dengan kode (tanpa file gambar).
 */

import { WORLD, FLOOR_TOP } from "./levels.js";

/* ---------- Helper kecil ---------- */
const rect = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const circ = (c, col, x, y, r) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };

/* ------------------------------------------------------------------ */
/* Ruangan                                                             */
/* ------------------------------------------------------------------ */

/**
 * Menggambar dinding, balok atap, lantai, karpet, dan jendela bulan.
 * Latar diperluas hingga tepi layar (v = area dunia yang terlihat).
 */
export function drawRoom(ctx, th, v, time) {
  const wb = FLOOR_TOP;

  // Dinding + wallpaper bergaris
  rect(ctx, th.wall, v.x, v.y, v.w, wb - v.y);
  for (let x = Math.floor(v.x / 56) * 56; x < v.x + v.w; x += 56) rect(ctx, th.stripe, x, v.y, 22, wb - v.y);

  // Balok kayu atap
  for (let x = Math.floor(v.x / 200) * 200 + 60; x < v.x + v.w; x += 200) rect(ctx, th.beam, x, v.y, 16, wb - v.y);

  // Lantai papan kayu
  rect(ctx, th.floor, v.x, wb, v.w, v.y + v.h - wb);
  ctx.strokeStyle = "rgba(0,0,0,0.28)";
  ctx.lineWidth = 2;
  for (let y = wb + 34; y < v.y + v.h; y += 34) {
    ctx.beginPath();
    ctx.moveTo(v.x, y);
    ctx.lineTo(v.x + v.w, y);
    ctx.stroke();
  }

  // Plint
  rect(ctx, th.beam, v.x, wb - 6, v.w, 10);

  // Karpet
  ctx.fillStyle = th.rug;
  ctx.beginPath();
  ctx.ellipse(WORLD.w / 2, 390, 230, 80, 0, 0, Math.PI * 2);
  ctx.fill();

  // Jendela + berkas cahaya bulan di lantai
  const wx = 480, wy = 24, ww = 70, wh = 60;
  const flick = 0.05 + 0.015 * Math.sin(time * 1.5);
  ctx.fillStyle = `rgba(190,210,255,${flick})`;
  ctx.beginPath();
  ctx.moveTo(wx, wb);
  ctx.lineTo(wx + ww, wb);
  ctx.lineTo(wx + ww + 70, wb + 300);
  ctx.lineTo(wx - 70, wb + 300);
  ctx.closePath();
  ctx.fill();

  rect(ctx, th.window, wx, wy, ww, wh);
  circ(ctx, "rgba(240,240,220,0.85)", wx + 48, wy + 18, 7);
  ctx.strokeStyle = "#5a4126";
  ctx.lineWidth = 4;
  ctx.strokeRect(wx, wy, ww, wh);
  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy);
  ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + wh / 2);
  ctx.lineTo(wx + ww, wy + wh / 2);
  ctx.stroke();
}

/** Menggambar pintu keluar (terkunci atau terbuka dengan cahaya hangat). */
export function drawDoor(ctx, d, time) {
  const { x, y, w, h, open } = d;
  rect(ctx, "#2a1a0c", x - 6, y - 6, w + 12, h + 6);

  if (open) {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, "#fff1c4");
    g.addColorStop(1, "#e9b45a");
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = "#5a3a1c"; // daun pintu yang terbuka
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w * 0.28, y + 8);
    ctx.lineTo(x + w * 0.28, y + h - 4);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();

    const a = 0.1 + 0.04 * Math.sin(time * 2); // pendar cahaya ke lantai
    ctx.fillStyle = `rgba(255,220,140,${a})`;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w + 40, y + h + 120);
    ctx.lineTo(x - 40, y + h + 120);
    ctx.closePath();
    ctx.fill();
  } else {
    rect(ctx, "#4a2f17", x, y, w, h);
    ctx.strokeStyle = "#2a1a0c";
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 8, y + 10, w - 16, 38);
    ctx.strokeRect(x + 8, y + 56, w - 16, 34);
    // Gembok
    ctx.strokeStyle = "#c9a24a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2 - 2, 7, Math.PI, 0);
    ctx.stroke();
    rect(ctx, "#c9a24a", x + w / 2 - 9, y + h / 2 - 2, 18, 14);
    rect(ctx, "#2a1a0c", x + w / 2 - 2, y + h / 2 + 3, 4, 6);
  }
}

/* ------------------------------------------------------------------ */
/* Objek                                                               */
/* ------------------------------------------------------------------ */

const ART = {
  musicBox(c, o) {
    const { x, y, w, h } = o;
    rect(c, "#3b2512", x + 4, y + h - 26, 6, 26);
    rect(c, "#3b2512", x + w - 10, y + h - 26, 6, 26);
    rect(c, "#5a3a1c", x, y + h - 32, w, 8);
    rect(c, "#7a4a24", x + 10, y + h - 52, w - 20, 20);
    rect(c, "#9a6431", x + 8, y + h - 58, w - 16, 8);
    rect(c, "#d4a84b", x + w - 14, y + h - 46, 8, 5);
    rect(c, "#d4a84b", x + w / 2 - 4, y + h - 55, 8, 3);
  },

  photoFrame(c, o) {
    const { x, y, w, h } = o;
    rect(c, "#b8935a", x, y, w, h);
    rect(c, "#2b2622", x + 5, y + 5, w - 10, h - 10);
    circ(c, "#7a7064", x + w * 0.36, y + h * 0.42, 6);
    circ(c, "#7a7064", x + w * 0.66, y + h * 0.45, 5);
    rect(c, "#6e6558", x + w * 0.36 - 8, y + h * 0.42 + 6, 16, 14);
    rect(c, "#6e6558", x + w * 0.66 - 7, y + h * 0.45 + 5, 14, 12);
    if (o.cracked) {
      c.strokeStyle = "#e8dcc0";
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(x + 6, y + 8); c.lineTo(x + w * 0.45, y + h * 0.5); c.lineTo(x + w - 6, y + h * 0.35);
      c.moveTo(x + w * 0.45, y + h * 0.5); c.lineTo(x + w * 0.55, y + h - 6);
      c.stroke();
    }
  },

  suitcase(c, o) {
    const { x, y, w, h } = o;
    rect(c, "#5c3a1e", x, y, w, h);
    rect(c, "#3a2411", x + 18, y, 8, h);
    rect(c, "#3a2411", x + w - 26, y, 8, h);
    rect(c, "#c9a24a", x + w / 2 - 5, y + 10, 10, 8);
    c.strokeStyle = "#2a1a0c";
    c.lineWidth = 3;
    c.strokeRect(x + w / 2 - 14, y - 6, 28, 8);
  },

  bookshelf(c, o) {
    const { x, y, w, h } = o;
    const cols = ["#8a3a2a", "#2f5a7a", "#5a7a3a", "#a8802a", "#6a3a6a", "#3a3a3a"];
    rect(c, "#4a2f17", x, y, w, h);
    rect(c, "#2a1a0c", x + 5, y + 5, w - 10, h - 10);
    const rows = 4, rh = (h - 10) / rows;
    for (let r = 0; r < rows; r++) {
      let bx = x + 8;
      let i = 0;
      while (bx < x + w - 12) {
        const bw = 6 + ((i * 7 + r * 3) % 5);
        const bh = rh - 8 - ((i * 5 + r) % 4) * 2;
        rect(c, cols[(i + r * 2) % cols.length], bx, y + 5 + (r + 1) * rh - 3 - bh, bw, bh);
        bx += bw + 1;
        i++;
      }
      rect(c, "#4a2f17", x + 5, y + 5 + (r + 1) * rh - 3, w - 10, 4);
    }
  },

  clock(c, o, time) {
    const { x, y, w } = o;
    const cx = x + w / 2, cy = y + w / 2, r = w / 2;
    circ(c, "#c9a24a", cx, cy, r);
    circ(c, "#f1e6c8", cx, cy, r - 4);
    c.strokeStyle = "#3a2a1a";
    c.lineWidth = 1.5;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * (r - 8), cy + Math.sin(a) * (r - 8));
      c.lineTo(cx + Math.cos(a) * (r - 5), cy + Math.sin(a) * (r - 5));
      c.stroke();
    }
    c.lineWidth = 2.5;
    const ha = (7 / 12) * Math.PI * 2 - Math.PI / 2; // jarum pendek di angka 7
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ha) * (r - 14), cy + Math.sin(ha) * (r - 14)); c.stroke();
    c.lineWidth = 1.8;
    const ma = -Math.PI / 2 + Math.sin(time * 0.3) * 0.02; // jarum panjang di angka 12
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ma) * (r - 8), cy + Math.sin(ma) * (r - 8)); c.stroke();
    circ(c, "#3a2a1a", cx, cy, 2.5);
  },

  painting(c, o) {
    const { x, y, w, h } = o;
    rect(c, "#b8935a", x, y, w, h);
    rect(c, "#27406a", x + 5, y + 5, w - 10, h - 10);
    circ(c, "#e8e2c0", x + w * 0.72, y + h * 0.3, 7);
    c.fillStyle = "#1d3a2a";
    c.beginPath();
    c.moveTo(x + 5, y + h - 5);
    c.quadraticCurveTo(x + w * 0.3, y + h * 0.4, x + w * 0.6, y + h - 5);
    c.quadraticCurveTo(x + w * 0.8, y + h * 0.55, x + w - 5, y + h - 5);
    c.closePath();
    c.fill();
  },

  chest(c, o) {
    const { x, y, w, h } = o;
    rect(c, "#6b3f1f", x, y + h * 0.38, w, h * 0.62);
    rect(c, "#7a4a24", x - 2, y + h * 0.08, w + 4, h * 0.32);
    rect(c, "#c9a24a", x + 10, y + h * 0.08, 7, h * 0.92);
    rect(c, "#c9a24a", x + w - 17, y + h * 0.08, 7, h * 0.92);
    rect(c, "#e2b865", x + w / 2 - 6, y + h * 0.34, 12, 11);
    rect(c, "#2a1a0c", x + w / 2 - 1.5, y + h * 0.34 + 4, 3, 5);
  },

  doll(c, o) {
    const { x, y, w, h } = o;
    c.fillStyle = "#3d6aa8";
    c.beginPath();
    c.moveTo(x + w / 2, y + h * 0.38);
    c.lineTo(x + w, y + h);
    c.lineTo(x, y + h);
    c.closePath();
    c.fill();
    rect(c, "#f0c8a0", x + w / 2 - 3, y + h * 0.3, 6, 6);
    circ(c, "#f0c8a0", x + w / 2, y + h * 0.2, 9);
    c.fillStyle = "#5a2f1a";
    c.beginPath(); c.arc(x + w / 2, y + h * 0.17, 9.5, Math.PI, 0); c.fill();
    circ(c, "#111", x + w / 2 + 3, y + h * 0.22, 1.8);
    rect(c, "#d8cdb8", x + w / 2 - 6, y + h * 0.18, 3, 3);
  },

  globe(c, o) {
    const { x, y, w, h } = o;
    rect(c, "#3b2512", x + w / 2 - 3, y + h * 0.6, 6, h * 0.4 - 4);
    rect(c, "#3b2512", x + w * 0.2, y + h - 6, w * 0.6, 6);
    circ(c, "#2f6fa8", x + w / 2, y + h * 0.36, w * 0.42);
    c.fillStyle = "#4f8a4a";
    c.beginPath(); c.ellipse(x + w * 0.4, y + h * 0.3, 9, 6, 0.5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(x + w * 0.62, y + h * 0.45, 6, 8, -0.3, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#c9a24a";
    c.lineWidth = 2;
    c.beginPath(); c.arc(x + w / 2, y + h * 0.36, w * 0.46, Math.PI * 0.8, Math.PI * 2.1); c.stroke();
  },

  piano(c, o) {
    const { x, y, w, h } = o;
    rect(c, "#241912", x, y, w, h - 10);
    rect(c, "#3a2a1c", x - 4, y, w + 8, 8);
    rect(c, "#120d09", x + 8, y + 14, w - 16, 18);
    rect(c, "#efe6d0", x + 6, y + h - 42, w - 12, 24);
    const n = Math.floor((w - 12) / 8);
    for (let i = 0; i < n; i++) {
      rect(c, "rgba(0,0,0,0.35)", x + 6 + i * 8, y + h - 42, 1, 24);
      if (i % 7 !== 2 && i % 7 !== 6) rect(c, "#111", x + 6 + i * 8 + 5, y + h - 42, 6, 14);
    }
    rect(c, "#3b2512", x + 4, y + h - 18, 8, 18);
    rect(c, "#3b2512", x + w - 12, y + h - 18, 8, 18);
  },

  fusebox(c, o, time) {
    const { x, y, w, h } = o;
    rect(c, "#4a5560", x, y, w, h);
    rect(c, "#2b3138", x + 6, y + 6, w - 12, h - 12);
    for (let r = 0; r < 4; r++) {
      for (let q = 0; q < 4; q++) {
        const a = o.solved ? 0.95 : 0.25 + 0.2 * Math.sin(time * 2 + r * 1.7 + q * 2.3);
        circ(c, `rgba(255,200,90,${a})`, x + 17 + q * 15.5, y + 17 + r * 15.5, 5);
      }
    }
  },

  hanoiBoard(c, o) {
    const { x, y, w, h } = o;
    rect(c, "#6b4a2a", x, y + h - 14, w, 14);
    [0.17, 0.5, 0.83].forEach((f) => rect(c, "#c9a24a", x + w * f - 3, y + 8, 6, h - 22));
    ["#c0504d", "#4f81bd", "#9bbb59"].forEach((col, i) => rect(c, col, x + w * 0.17 - 16 + i * 4, y + h - 14 - (i + 1) * 8, 32 - i * 8, 8));
  },

  statue(c, o) {
    const { x, y, w, h } = o;
    rect(c, "#6a6a70", x - 2, y + h - 22, w + 4, 22);
    rect(c, "#8a8a92", x + w * 0.22, y + h * 0.32, w * 0.56, h * 0.46);
    circ(c, "#9a9aa2", x + w / 2, y + h * 0.22, h * 0.14);
    rect(c, "#7a7a82", x + w * 0.08, y + h * 0.36, w * 0.14, h * 0.34);
    rect(c, "#7a7a82", x + w * 0.78, y + h * 0.36, w * 0.14, h * 0.34);
    circ(c, "rgba(220,120,90,0.9)", x + w / 2 - 4, y + h * 0.21, 1.7);
    circ(c, "rgba(220,120,90,0.9)", x + w / 2 + 4, y + h * 0.21, 1.7);
  },

  gate(c, o, time) {
    const { x, y, w, h } = o;
    const cx = x + w / 2, r = w / 2;
    c.fillStyle = "#2f1d0e";
    c.beginPath(); c.arc(cx, y + r, r, Math.PI, 0); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); c.fill();
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, o.solved ? "#fff3c0" : "#2a2a55");
    g.addColorStop(1, o.solved ? "#f0b840" : "#14142e");
    c.fillStyle = g;
    c.beginPath(); c.arc(cx, y + r, r - 10, Math.PI, 0); c.lineTo(x + w - 10, y + h); c.lineTo(x + 10, y + h); c.closePath(); c.fill();
    c.strokeStyle = "#8a6a3a";
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(cx, y + 10); c.lineTo(cx, y + h); c.moveTo(x + 10, y + r + 10); c.lineTo(x + w - 10, y + r + 10); c.stroke();
    for (let i = 0; i < 10; i++) {
      const a = Math.PI + (i / 9) * Math.PI;
      const on = o.solved || Math.sin(time * 2 + i) > 0.3;
      circ(c, on ? "#ffd987" : "#4a3a2a", cx + Math.cos(a) * (r - 4), y + r + Math.sin(a) * (r - 4), 3);
    }
  },

  mirror(c, o) {
    const { x, y, w, h } = o;
    c.fillStyle = "#b8935a";
    c.beginPath(); c.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); c.fill();
    const g = c.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, "#a9bfd8");
    g.addColorStop(1, "#5e7491");
    c.fillStyle = g;
    c.beginPath(); c.ellipse(x + w / 2, y + h / 2, w / 2 - 5, h / 2 - 5, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "rgba(255,255,255,0.45)";
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(x + w * 0.3, y + h * 0.25); c.lineTo(x + w * 0.45, y + h * 0.15); c.stroke();
  },

  crates(c, o) {
    const { x, y, w, h } = o;
    const crate = (cx, cy, s) => {
      rect(c, "#8a5a2c", cx, cy, s, s);
      c.strokeStyle = "#4a2f17";
      c.lineWidth = 3;
      c.strokeRect(cx + 1.5, cy + 1.5, s - 3, s - 3);
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + s, cy + s); c.moveTo(cx + s, cy); c.lineTo(cx, cy + s); c.stroke();
    };
    crate(x, y + h - 38, 38);
    crate(x + 44, y + h - 38, 38);
    crate(x + 20, y + h - 74 + 8, 36);
  },

  lamp(c, o, time) {
    const { x, y, w, h } = o;
    rect(c, "#2a1a0c", x + w / 2 - 2, y + 22, 4, h - 28);
    rect(c, "#3b2512", x + 4, y + h - 8, w - 8, 8);
    const a = 0.2 + 0.05 * Math.sin(time * 5);
    c.fillStyle = `rgba(255,210,120,${a})`;
    c.beginPath(); c.arc(x + w / 2, y + 16, 26, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#e8c060";
    c.beginPath(); c.moveTo(x + 3, y + 24); c.lineTo(x + w - 3, y + 24); c.lineTo(x + w - 8, y + 4); c.lineTo(x + 8, y + 4); c.closePath(); c.fill();
  },

  desk(c, o) {
    const { x, y, w, h } = o;
    rect(c, "#3b2512", x + 6, y + h - 30, 8, 30);
    rect(c, "#3b2512", x + w - 14, y + h - 30, 8, 30);
    rect(c, "#5a3a1c", x, y + h - 38, w, 10);
    rect(c, "#d9c7a3", x + 18, y + h - 46, 28, 9);
    rect(c, "#8a7352", x + 31, y + h - 46, 1.5, 9);
    rect(c, "#cfc4a8", x + w - 34, y + h - 54, 5, 16);
    circ(c, "rgba(255,200,90,0.9)", x + w - 31.5, y + h - 57, 2.5);
  },
};

/**
 * Menggambar satu objek lengkap dengan bayangan dan penanda status
 * (bintang berkedip = belum diperiksa, centang = selesai).
 */
export function drawObject(ctx, o, time) {
  if (!o.wall) {
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, o.y + o.h - 2, o.w * 0.55, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  (ART[o.type] || ART.crates)(ctx, o, time);
  ctx.restore();

  const mx = o.x + o.w / 2;
  const my = Math.max(o.y - 12, 14);
  ctx.textAlign = "center";

  if (o.kind === "puzzle") {
    if (o.solved) {
      ctx.fillStyle = "rgba(140,210,140,0.95)";
      ctx.font = "bold 18px Georgia";
      ctx.fillText("✓", mx, my + 5);
    } else {
      const a = 0.55 + 0.4 * Math.sin(time * 3);
      circ(ctx, `rgba(255,215,120,${a})`, mx, my, 6);
      ctx.strokeStyle = `rgba(255,215,120,${a * 0.6})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(mx, my, 10 + Math.sin(time * 3) * 2, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (!o.read) {
    circ(ctx, `rgba(255,255,255,${0.35 + 0.25 * Math.sin(time * 3 + o.x)})`, mx, my, 3.5);
  } else {
    ctx.fillStyle = "rgba(180,180,170,0.6)";
    ctx.font = "13px Georgia";
    ctx.fillText("✓", mx, my + 4);
  }
}
