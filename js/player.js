/**
 * player.js
 * Pemain: posisi, gerak (panah / WASD), tabrakan, dan karakter 2D
 * berbentuk manusia dengan animasi berjalan (kaki & lengan berayun,
 * badan naik-turun, menghadap 4 arah).
 *
 * Hitbox hanya selebar kaki (22x14). (x, y) = pojok kiri-atas hitbox.
 * Sprite digambar ke atas dari titik tengah-bawah hitbox.
 */

const MOVE_KEYS = ["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"];

const COLORS = {
  skin: "#f0c8a0",
  hair: "#2e1d12",
  shirt: "#4f7cac",
  shirtDark: "#3d6491",
  pants: "#33405a",
  pantsDark: "#262f45",
  shoes: "#1c1410",
  scarf: "#c0504d",
};

/** Menggambar persegi panjang bulat (langsung diisi). */
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export class Player {
  /**
   * @param {number} x - posisi awal hitbox (kiri)
   * @param {number} y - posisi awal hitbox (atas)
   */
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
    this.width = 22;
    this.height = 14;
    this.speed = 170;       // piksel per detik
    this.dir = "down";      // "up" | "down" | "left" | "right"
    this.moving = false;
    this.walkPhase = 0;     // fase animasi berjalan
    this.t = 0;             // waktu total (animasi napas saat diam)
    this.keys = new Set();
    this.canMove = true;
    this._bindControls();
  }

  /** Memindahkan pemain (dipakai saat pindah level). */
  setPosition(x, y) {
    this.x = x;
    this.y = y;
    this.keys.clear();
    this.moving = false;
  }

  /** Pasang event listener keyboard. Diabaikan bila sedang mengetik di kolom input. */
  _bindControls() {
    window.addEventListener("keydown", (e) => {
      if (e.target && e.target.tagName === "INPUT") return;
      const key = e.key.toLowerCase();
      if (MOVE_KEYS.includes(key)) {
        e.preventDefault();
        this.keys.add(key);
      }
    });
    window.addEventListener("keyup", (e) => this.keys.delete(e.key.toLowerCase()));
    window.addEventListener("blur", () => this.keys.clear());
  }

  /** Vektor arah ternormalisasi dari tombol yang ditekan. */
  _getDirection() {
    let dx = 0;
    let dy = 0;
    if (this.keys.has("arrowleft") || this.keys.has("a")) dx -= 1;
    if (this.keys.has("arrowright") || this.keys.has("d")) dx += 1;
    if (this.keys.has("arrowup") || this.keys.has("w")) dy -= 1;
    if (this.keys.has("arrowdown") || this.keys.has("s")) dy += 1;
    if (dx !== 0 && dy !== 0) {
      dx *= Math.SQRT1_2;
      dy *= Math.SQRT1_2;
    }
    return { dx, dy };
  }

  /**
   * Update posisi per frame. Sumbu X dan Y diproses terpisah agar pemain
   * dapat menyusuri tepi objek.
   * @param {number} dt - delta waktu (detik)
   * @param {{x:number,y:number,w:number,h:number}} bounds - area jelajah
   * @param {(x:number,y:number,w:number,h:number)=>boolean} isBlocked - cek tabrakan
   */
  update(dt, bounds, isBlocked) {
    this.t += dt;
    const { dx, dy } = this.canMove ? this._getDirection() : { dx: 0, dy: 0 };
    this.moving = dx !== 0 || dy !== 0;

    if (!this.moving) {
      this.walkPhase = 0;
      return;
    }

    if (Math.abs(dx) >= Math.abs(dy) && dx !== 0) this.dir = dx > 0 ? "right" : "left";
    else this.dir = dy > 0 ? "down" : "up";
    this.walkPhase += dt * 11;

    let nx = this.x + dx * this.speed * dt;
    nx = Math.max(bounds.x, Math.min(nx, bounds.x + bounds.w - this.width));
    if (!isBlocked(nx, this.y, this.width, this.height)) this.x = nx;

    let ny = this.y + dy * this.speed * dt;
    ny = Math.max(bounds.y, Math.min(ny, bounds.y + bounds.h - this.height));
    if (!isBlocked(this.x, ny, this.width, this.height)) this.y = ny;
  }

  /** Titik tengah hitbox (untuk jarak interaksi & pencahayaan). */
  get center() {
    return { x: this.x + this.width / 2, y: this.y + this.height / 2 };
  }

  /* ------------------------------------------------------------------ */
  /* Render karakter                                                     */
  /* ------------------------------------------------------------------ */

  /** Menggambar karakter lengkap dengan bayangan. */
  draw(ctx) {
    const fx = Math.round(this.x + this.width / 2);
    const fy = Math.round(this.y + this.height);
    const s = this.moving ? Math.sin(this.walkPhase) : 0;
    const bob = this.moving ? Math.abs(Math.sin(this.walkPhase)) * 1.8 : Math.sin(this.t * 2) * 0.6;

    ctx.save();
    ctx.translate(fx, fy);

    // Bayangan
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (this.dir === "left" || this.dir === "right") {
      if (this.dir === "left") ctx.scale(-1, 1);
      this._drawSide(ctx, s, bob);
    } else {
      this._drawFront(ctx, s, bob, this.dir === "up");
    }
    ctx.restore();
  }

  /** Tampak samping (menghadap kanan; kiri dicerminkan oleh scale). */
  _drawSide(ctx, s, bob) {
    const C = COLORS;
    const limb = (px, py, len, w, ang, col, shoe) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang);
      ctx.fillStyle = col;
      rr(ctx, -w / 2, 0, w, len, w / 2);
      if (shoe) {
        ctx.fillStyle = C.shoes;
        rr(ctx, -w / 2, len - 4, w + 5, 5, 2);
      }
      ctx.restore();
    };

    limb(0, -22, 22, 7, -s * 0.65, C.pantsDark, true);   // kaki belakang
    limb(0, -39 - bob, 18, 5, s * 0.65, C.shirtDark);    // lengan belakang

    ctx.fillStyle = C.shirt;                              // badan
    rr(ctx, -7, -42 - bob, 14, 23, 5);
    ctx.fillStyle = C.scarf;                              // syal
    rr(ctx, -6, -44 - bob, 12, 5, 2);

    limb(0, -22, 22, 7, s * 0.65, C.pants, true);         // kaki depan
    limb(0, -39 - bob, 18, 5, -s * 0.65, C.shirt);        // lengan depan
    ctx.fillStyle = C.skin;
    circle(ctx, Math.sin(s * 0.65) * 18, -39 - bob + Math.cos(s * 0.65) * 18, 2.6);

    // Kepala
    const hy = -52 - bob;
    ctx.fillStyle = C.skin;
    circle(ctx, 1, hy, 9);
    ctx.fillStyle = C.hair;                               // rambut (belakang & atas)
    ctx.beginPath();
    ctx.moveTo(1, hy);
    ctx.arc(1, hy, 9.6, Math.PI * 0.55, Math.PI * 1.9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#1a1a1a";                            // mata
    circle(ctx, 5.5, hy + 0.5, 1.4);
    ctx.fillStyle = "#d9a07e";                            // hidung
    circle(ctx, 10, hy + 2, 1.3);
  }

  /** Tampak depan / belakang. */
  _drawFront(ctx, s, bob, back) {
    const C = COLORS;

    // Kaki
    [-1, 1].forEach((sign) => {
      const lift = Math.max(0, s * sign) * 5;
      ctx.fillStyle = C.pants;
      rr(ctx, sign * 5 - 3.5, -22, 7, 22 - lift, 3);
      ctx.fillStyle = C.shoes;
      rr(ctx, sign * 5 - 4.5, -4 - lift, 9, 5, 2);
    });

    // Lengan (berayun berlawanan dengan kaki)
    [-1, 1].forEach((sign) => {
      const dy = -s * sign * 3;
      ctx.fillStyle = C.shirtDark;
      rr(ctx, sign * 11.5 - 3, -41 - bob + dy, 6, 19, 3);
      ctx.fillStyle = C.skin;
      circle(ctx, sign * 11.5, -21 - bob + dy, 3);
    });

    // Badan
    ctx.fillStyle = back ? C.shirtDark : C.shirt;
    rr(ctx, -9, -42 - bob, 18, 23, 6);
    if (!back) {
      ctx.fillStyle = C.scarf;
      rr(ctx, -7, -44 - bob, 14, 5, 2);
    }

    // Kepala
    const hy = -52 - bob;
    ctx.fillStyle = C.skin;
    circle(ctx, 0, hy, 9.5);
    ctx.fillStyle = C.hair;
    if (back) {
      circle(ctx, 0, hy - 0.5, 9.9);                      // belakang kepala seluruhnya rambut
    } else {
      ctx.beginPath();                                    // rambut atas + poni
      ctx.arc(0, hy - 1, 10, Math.PI, 0);
      ctx.lineTo(10, hy + 1);
      ctx.quadraticCurveTo(0, hy - 6, -10, hy + 1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#1a1a1a";                          // mata & mulut
      circle(ctx, -3.4, hy + 1.5, 1.4);
      circle(ctx, 3.4, hy + 1.5, 1.4);
      ctx.fillStyle = "#b86a5a";
      ctx.fillRect(-2, hy + 5.5, 4, 1.2);
    }
  }
}
