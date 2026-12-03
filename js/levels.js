/**
 * levels.js
 * Data 10 level: cerita, tema ruangan, objek (cerita / petunjuk / teka-teki),
 * dan konfigurasi teka-teki. Menambah level = menambah satu entri di LEVELS.
 *
 * Jenis objek (kind):
 *   "story"  - hanya menampilkan cerita
 *   "clue"   - menampilkan cerita + menyimpan `note` ke Catatan pemain
 *   "puzzle" - membuka teka-teki (konfigurasi di properti `puzzle`)
 */

export const WORLD = { w: 800, h: 600 };
export const FLOOR_TOP = 124;                              // batas dinding & lantai
export const PLAYER_BOUNDS = { x: 40, y: 130, w: 720, h: 440 }; // area jelajah (hitbox kaki)
export const INTERACT_RANGE = 46;                          // jarak interaksi (px dunia)
export const SHARD_WORD = "KEMBALILAH";                    // 10 serpihan huruf, satu per level

const DOOR = { x: 690, y: 24, w: 76, h: 100 };
const START = { x: 380, y: 440 };

export const LEVELS = [
  /* ============================ LEVEL 1 ============================ */
  {
    title: "Nada yang Hilang",
    subtitle: "Ruang Kenangan I",
    theme: { wall: "#3d2b1a", stripe: "#44301e", beam: "#4a3418", floor: "#6a4a2e", window: "#1b2a44", rug: "rgba(120,40,30,0.35)", dark: 0.55 },
    start: START,
    door: DOOR,
    goal: "Hidupkan kembali melodi kotak musik.",
    intro:
      "Tangga loteng berderit di bawah langkahmu. Sepuluh tahun sudah sejak terakhir kau menginjak rumah Nenek dan Kakek.\n\n" +
      "Di ambang pintu menempel secarik catatan: \"Setiap kenangan dikunci dengan teka-teki. Selesaikan satu, dan satu pintu akan terbuka.\" - Kakek.\n\n" +
      "Di tengah ruangan, sebuah kotak musik membisu. Mungkin ia masih ingat lagunya.",
    outro:
      "Melodi itu utuh kembali, dan di sela dentingnya kau mendengar suara Nenek menyenandungkan lagu pengantar tidur. Pintu di ujung ruangan berderit terbuka.",
    objects: [
      { id: "frame", type: "photoFrame", name: "Foto Nenek", x: 120, y: 62, w: 56, h: 62, wall: true, kind: "story",
        text: "Foto Nenek muda yang tertawa di depan rumah. Di sudut foto ada tulisan tangan: \"Lagu ini hanya untuk cucuku.\"" },
      { id: "box", type: "musicBox", name: "Kotak Musik", x: 330, y: 250, w: 70, h: 62, kind: "puzzle",
        puzzle: { type: "simon", title: "Kotak Musik Nenek", length: 5,
          desc: "Dengarkan nada yang dimainkan, lalu ulangi persis sama. Setiap ronde menambah satu nada." } },
      { id: "case", type: "suitcase", name: "Koper Tua", x: 570, y: 400, w: 96, h: 60, kind: "story",
        text: "Koper itu penuh kain flanel dan not-not tulisan tangan. Kakek menyalin melodi favorit Nenek berulang kali, setiap kali ia takut lupa." },
    ],
  },

  /* ============================ LEVEL 2 ============================ */
  {
    title: "Surat Berkode",
    subtitle: "Ruang Kenangan II",
    theme: { wall: "#2f3b2c", stripe: "#34422f", beam: "#3f4a2a", floor: "#5f5238", window: "#1b2a44", rug: "rgba(40,90,70,0.35)", dark: 0.55 },
    start: START,
    door: DOOR,
    goal: "Temukan pesan sandi dan kuncinya, lalu buka peti surat.",
    intro:
      "Pintu berikutnya mengarah ke ruang kerja Kakek. Dulu ia seorang telegrafis, begitu cinta pada sandi sampai surat cintanya pun ia enkripsi.\n\n" +
      "Kata Nenek, \"Aku butuh tiga tahun untuk bisa membaca surat pertamanya.\"",
    outro:
      "RUMAH. Satu kata yang selalu Kakek tulis di akhir suratnya. Di dalam peti, semua surat ditutup dengan kalimat yang sama: \"Aku selalu pulang ke rumah.\"",
    objects: [
      { id: "frame", type: "photoFrame", name: "Bingkai Tua", x: 110, y: 62, w: 56, h: 62, wall: true, kind: "clue",
        note: "Pesan sandi di balik bingkai: UXPDK",
        text: "Di balik bingkai terselip kertas kecil. Tulisannya hanya satu kata ganjil: \"UXPDK\". Bukan bahasa apa pun yang kau kenal." },
      { id: "clock", type: "clock", name: "Jam Dinding", x: 250, y: 64, w: 56, h: 56, wall: true, kind: "story",
        text: "Jarum jam berhenti tepat di pukul 7. Kakek bilang jam itu tak rusak, ia hanya menunggu seseorang pulang." },
      { id: "chest", type: "chest", name: "Peti Surat", x: 330, y: 290, w: 84, h: 58, kind: "puzzle",
        puzzle: { type: "cipher", title: "Peti Surat", answer: "RUMAH",
          desc: "Peti ini hanya terbuka oleh kata asli di balik sandi Kakek. Temukan pesan dan petunjuk kuncinya di ruangan ini." } },
      { id: "desk", type: "desk", name: "Meja Kakek", x: 520, y: 380, w: 104, h: 64, kind: "clue",
        note: "Kakek: tiap huruf digeser tiga langkah ke DEPAN dalam abjad",
        text: "Buku catatan Kakek terbuka. \"Rahasiaku sederhana: setiap huruf kugeser tiga langkah ke depan dalam abjad. A menjadi D, B menjadi E, dan seterusnya.\"" },
    ],
  },

  /* ============================ LEVEL 3 ============================ */
  {
    title: "Gembok Tiga Angka",
    subtitle: "Ruang Kenangan III",
    theme: { wall: "#2a3348", stripe: "#2f394f", beam: "#3a3f55", floor: "#55493a", window: "#1b2a44", rug: "rgba(60,70,130,0.35)", dark: 0.55 },
    start: START,
    door: DOOR,
    goal: "Kumpulkan tiga petunjuk, lalu tentukan kode gembok.",
    intro:
      "Ruang ini dulunya perpustakaan kecil. Kakek menyimpan sesuatu untukmu di dalam peti bergembok tiga angka.\n\n" +
      "\"Petunjuknya tersebar,\" tulisnya. \"Perhatikan benda-benda yang berbicara.\"",
    outro:
      "Di dalam peti ada ratusan kartu ulang tahun. Setiap tahun Kakek menulis satu untukmu, walau kau tak pernah membalasnya.",
    objects: [
      { id: "shelf", type: "bookshelf", name: "Rak Buku", x: 70, y: 14, w: 96, h: 110, wall: true, kind: "clue",
        note: "Angka pertama = jumlah hari dalam seminggu",
        text: "Di antara buku-buku terselip kertas: \"Angka pertama adalah jumlah hari dalam seminggu.\"" },
      { id: "clock", type: "clock", name: "Jam Dinding", x: 220, y: 64, w: 56, h: 56, wall: true, kind: "clue",
        note: "Angka kedua = jumlah sisi sebuah segitiga",
        text: "Di balik jam tertempel catatan: \"Angka kedua adalah jumlah sisi sebuah segitiga.\"" },
      { id: "painting", type: "painting", name: "Lukisan", x: 330, y: 50, w: 90, h: 70, wall: true, kind: "clue",
        note: "Jumlah ketiga angka = 15",
        text: "Pada bingkai lukisan terukir kalimat kecil: \"Jumlah ketiga angka adalah lima belas.\"" },
      { id: "chest", type: "chest", name: "Peti Bergembok", x: 360, y: 330, w: 84, h: 58, kind: "puzzle",
        puzzle: { type: "lock", title: "Gembok Tiga Angka", code: "735",
          desc: "Putar tiap angka sesuai petunjuk. Periksa Catatan jika lupa. Peti tidak akan terbuka dengan menebak sembarangan." } },
      { id: "lamp", type: "lamp", name: "Lampu Baca", x: 640, y: 300, w: 30, h: 90, kind: "story",
        text: "Lampu baca Kakek. Kabelnya sudah getas, tetapi kau bersumpah melihat cahayanya berkedip sejenak, seperti mengenalimu." },
    ],
  },

  /* ============================ LEVEL 4 ============================ */
  {
    title: "Potret yang Retak",
    subtitle: "Ruang Kenangan IV",
    theme: { wall: "#3d2f45", stripe: "#443550", beam: "#4b3a42", floor: "#5d4a45", window: "#1b2a44", rug: "rgba(110,60,120,0.35)", dark: 0.55 },
    start: START,
    door: DOOR,
    goal: "Susun kembali keping potret keluarga.",
    intro:
      "Potret keluarga ini jatuh dan pecah menjadi sembilan keping saat Kakek terakhir kali membersihkannya. Ia tak sempat memperbaikinya.\n\n" +
      "Mungkin kini giliranmu.",
    outro:
      "Wajah-wajah itu utuh kembali: Nenek, Kakek, Ibu, dan kau kecil di pangkuan. Di balik foto tertulis: \"Kita pernah sebahagia ini.\"",
    objects: [
      { id: "frame", type: "photoFrame", name: "Potret yang Retak", x: 330, y: 48, w: 84, h: 76, wall: true, cracked: true, kind: "puzzle",
        puzzle: { type: "sliding", title: "Potret yang Retak",
          desc: "Geser keping bernomor hingga berurutan 1 sampai 8, dengan kotak kosong di pojok kanan bawah." } },
      { id: "doll", type: "doll", name: "Boneka Kain", x: 200, y: 380, w: 34, h: 54, kind: "story",
        text: "Boneka kain bergaun biru, matanya hanya tersisa satu kancing. Ibumu menjahitnya untuk Nenek, dulu sekali." },
      { id: "globe", type: "globe", name: "Globe Berdebu", x: 560, y: 360, w: 50, h: 64, kind: "story",
        text: "Kakek menandai kota-kota tempat ia bertugas dengan pin merah. Semuanya jauh, tetapi ia selalu pulang." },
    ],
  },

  /* ============================ LEVEL 5 ============================ */
  {
    title: "Lampu yang Padam",
    subtitle: "Ruang Kenangan V",
    theme: { wall: "#2c3338", stripe: "#32393e", beam: "#3c4248", floor: "#4b4a46", window: "#13203a", rug: "rgba(80,90,100,0.3)", dark: 0.62 },
    start: START,
    door: DOOR,
    goal: "Nyalakan semua lampu di kotak sekering.",
    intro:
      "Badai malam itu memadamkan seluruh listrik rumah. Kau ingat Kakek berdiri dalam gelap sambil tersenyum: \"Gelap itu cuma lampu yang belum dinyalakan.\"\n\n" +
      "Kotak sekering tua menunggu di dinding.",
    outro:
      "Semua lampu menyala dan loteng terang benderang. Di bawah cahaya itu kau seakan melihat Kakek tersenyum: ia tak pernah takut gelap, selama ada yang menunggu di rumah.",
    objects: [
      { id: "fuse", type: "fusebox", name: "Kotak Sekering", x: 330, y: 44, w: 80, h: 80, wall: true, kind: "puzzle",
        puzzle: { type: "lightsout", title: "Kotak Sekering", size: 4, presses: 7,
          desc: "Klik sebuah lampu untuk membalik dirinya dan empat lampu di sekitarnya (atas, bawah, kiri, kanan). Nyalakan semua lampu." } },
      { id: "lamp", type: "lamp", name: "Lentera Tua", x: 140, y: 310, w: 30, h: 90, kind: "story",
        text: "Lentera minyak yang dulu dipakai saat listrik padam. Masih tercium aroma minyak tanah dan cerita-cerita hantu Kakek." },
      { id: "shelf", type: "bookshelf", name: "Rak Buku", x: 560, y: 14, w: 96, h: 110, wall: true, kind: "story",
        text: "Buku-buku teknik listrik penuh coretan. Di salah satu halaman Kakek menulis: \"Satu saklar bisa mengubah banyak hal.\"" },
      { id: "desk", type: "desk", name: "Meja Kerja", x: 520, y: 400, w: 104, h: 64, kind: "story",
        text: "Sebatang lilin tinggal separuh dan korek api. Nenek selalu menyiapkannya setiap musim hujan." },
    ],
  },

  /* ============================ LEVEL 6 ============================ */
  {
    title: "Kode Sang Penjaga",
    subtitle: "Ruang Kenangan VI",
    theme: { wall: "#4a2a24", stripe: "#52302a", beam: "#5a3320", floor: "#664834", window: "#1b2a44", rug: "rgba(150,60,40,0.35)", dark: 0.55 },
    start: START,
    door: DOOR,
    goal: "Pecahkan kode empat warna pada brankas.",
    intro:
      "Kakek menyimpan hal paling berharga di brankas: kunci kamar tidur Nenek. Brankasnya memakai empat kancing warna, sandi yang hanya bisa dipecahkan dengan menalar.\n\n" +
      "\"Setiap tebakan akan berbisik padamu,\" tulisnya.",
    outro:
      "Brankas terbuka. Kuncinya terikat pita biru yang mulai pudar, dan di bawahnya ada surat Nenek untukmu yang tak pernah terkirim.",
    objects: [
      { id: "globe", type: "globe", name: "Globe Kakek", x: 120, y: 300, w: 50, h: 64, kind: "clue",
        note: "Kode tidak pernah memakai warna KUNING",
        text: "Di dasar globe terukir tulisan Kakek: \"Sang penjaga membenci cahaya matahari, maka tak satu pun kancingnya berwarna kuning.\"" },
      { id: "piano", type: "piano", name: "Piano Tua", x: 300, y: 34, w: 120, h: 90, wall: true, kind: "story",
        text: "Satu tuts piano ini hilang. Kata Nenek, piano itu 'lupa cara menangis' sejak Kakek tak lagi bermain di malam hari." },
      { id: "painting", type: "painting", name: "Lukisan Ibu", x: 90, y: 50, w: 90, h: 70, wall: true, kind: "story",
        text: "Lukisan rumah di tepi sawah saat matahari tenggelam. Tanda tangannya kecil di pojok: \"Sari, 1987\", Ibumu." },
      { id: "safe", type: "chest", name: "Brankas", x: 520, y: 360, w: 84, h: 58, kind: "puzzle",
        puzzle: { type: "mastermind", title: "Brankas Sang Penjaga", rows: 10, exclude: 3,
          desc: "Tebak urutan 4 warna (warna boleh berulang). Peg hitam = warna dan posisi tepat. Peg putih = warna benar tetapi posisi salah. Kesempatan: 10 kali." } },
    ],
  },

  /* ============================ LEVEL 7 ============================ */
  {
    title: "Gudang Peti",
    subtitle: "Ruang Kenangan VII",
    theme: { wall: "#3b3a33", stripe: "#403f37", beam: "#4f4630", floor: "#5a5144", window: "#1b2a44", rug: "rgba(0,0,0,0.18)", dark: 0.58 },
    start: START,
    door: DOOR,
    goal: "Dorong semua peti ke tanda sasaran.",
    intro:
      "Gudang di bawah atap penuh peti bekas kiriman Kakek. Salah satu peti menyimpan harta yang ia sembunyikan, tetapi pintu gesernya hanya akan terbuka bila semua peti berada di tempatnya.\n\n" +
      "Salah dorong sedikit saja, dan jalannya bisa buntu selamanya.",
    outro:
      "Pintu geser terbuka. Di balik tumpukan peti ada topi Kakek dan setumpuk tiket kereta yang ia janjikan akan kalian pakai berdua.",
    objects: [
      { id: "crates", type: "crates", name: "Papan Peti", x: 320, y: 300, w: 90, h: 70, kind: "puzzle",
        puzzle: { type: "sokoban", title: "Susun Peti",
          map: [
            "#########",
            "#       #",
            "# #$# # #",
            "#  $  . #",
            "# #$# #.#",
            "#  @  . #",
            "#########",
          ],
          desc: "Dorong tiga peti ke tiga titik emas. Gerak: panah/WASD. Z = batalkan langkah, R = ulang. Peti hanya bisa didorong, tidak bisa ditarik." } },
      { id: "case", type: "suitcase", name: "Koper Rusak", x: 120, y: 400, w: 96, h: 60, kind: "story",
        text: "Isinya hanya label alamat kiriman: kota-kota yang tak pernah sempat kau kunjungi bersama Kakek." },
      { id: "lamp", type: "lamp", name: "Lampu Gudang", x: 600, y: 300, w: 30, h: 90, kind: "story",
        text: "Lampu gudang berayun pelan tertiup angin dari celah atap, seolah seseorang baru saja lewat." },
      { id: "clock", type: "clock", name: "Jam Gudang", x: 200, y: 64, w: 56, h: 56, wall: true, kind: "story",
        text: "Jam gudang berdetak terlalu lambat. Kakek bilang, \"Di gudang ini, waktu menunggu giliran.\"" },
    ],
  },

  /* ============================ LEVEL 8 ============================ */
  {
    title: "Menara Waktu",
    subtitle: "Ruang Kenangan VIII",
    theme: { wall: "#47381f", stripe: "#4e3e22", beam: "#5c4720", floor: "#6e5733", window: "#1b2a44", rug: "rgba(180,140,60,0.3)", dark: 0.55 },
    start: START,
    door: DOOR,
    goal: "Pindahkan lima cakram ke tiang paling kanan.",
    intro:
      "Kakek senang bermain Menara Hanoi bersamamu: lima cakram, tiga tiang, satu aturan: jangan pernah menaruh cakram besar di atas yang kecil.\n\n" +
      "\"Kesabaran,\" katanya, \"adalah jalan tercepat.\"",
    outro:
      "Cakram terakhir turun dengan bunyi \"tak\" yang lembut. Jam di dinding berdetak lagi, seolah baru terbangun dari tidur panjang.",
    objects: [
      { id: "hanoi", type: "hanoiBoard", name: "Menara Hanoi", x: 330, y: 290, w: 110, h: 74, kind: "puzzle",
        puzzle: { type: "hanoi", title: "Menara Waktu", discs: 5,
          desc: "Pindahkan seluruh cakram ke tiang paling kanan. Satu cakram sekali pindah, dan cakram besar tak boleh berada di atas cakram kecil. Klik tiang asal, lalu tiang tujuan." } },
      { id: "clock", type: "clock", name: "Jam Besar", x: 140, y: 62, w: 60, h: 60, wall: true, kind: "story",
        text: "Jam ini berhenti berdetak sejak malam Kakek tak kembali dari stasiun. Pendulumnya masih bergoyang pelan." },
      { id: "desk", type: "desk", name: "Buku Harian Kakek", x: 560, y: 380, w: 104, h: 64, kind: "clue",
        note: "Menara 5 cakram: paling cepat 31 langkah",
        text: "Halaman terakhir buku harian Kakek: \"Menara lima cakram selesai dalam 31 langkah. Tidak kurang. Orang yang tergesa-gesa akan menghabiskan lebih banyak.\"" },
      { id: "painting", type: "painting", name: "Lukisan Kapal", x: 240, y: 50, w: 90, h: 70, wall: true, kind: "story",
        text: "Sebuah kapal kecil di tengah badai. Di bawahnya: \"Yang paling tangguh bukan yang paling cepat, tetapi yang tahu arah pulang.\"" },
    ],
  },

  /* ============================ LEVEL 9 ============================ */
  {
    title: "Tiga Penjaga",
    subtitle: "Ruang Kenangan IX",
    theme: { wall: "#33353a", stripe: "#383a40", beam: "#44464c", floor: "#4a4b50", window: "#1b2a44", rug: "rgba(80,80,100,0.3)", dark: 0.6 },
    start: START,
    door: DOOR,
    goal: "Jawab keempat teka-teki logika sang penjaga.",
    intro:
      "Tiga patung penjaga berdiri di ruang ini, dan pintu hanya terbuka bagi mereka yang berpikir jernih.\n\n" +
      "\"Logika,\" tulis Kakek di dinding, \"adalah lilin yang tidak pernah padam.\"",
    outro:
      "Ketiga penjaga menundukkan kepala seakan menghormatimu. Dari kejauhan terdengar tawa kecil, tawa Kakek saat kau pertama kali memenangkan permainan tebak-tebakan darinya.",
    objects: [
      { id: "statueL", type: "statue", name: "Penjaga Kiri", x: 150, y: 300, w: 44, h: 90, kind: "story",
        text: "Pada kaki patung terukir: \"Jangan percaya semua yang kau dengar, tetapi dengarkan semuanya.\"" },
      { id: "statueC", type: "statue", name: "Penjaga Utama", x: 350, y: 290, w: 54, h: 100, kind: "puzzle",
        puzzle: { type: "riddles", title: "Tiga Penjaga",
          desc: "Jawab keempat teka-teki dengan benar untuk membuka pintu.",
          questions: [
            { q: "Sebuah kunci tersembunyi di balik salah satu dari tiga potret: A, B, atau C. Tepat SATU dari tiga pernyataan ini yang benar.\n\nPotret A: \"Kunci ada di A atau B.\"\nPotret B: \"Kunci tidak ada di B.\"\nPotret C: \"Kunci ada di C.\"\n\nDi balik potret mana kunci itu?",
              options: ["Potret A", "Potret B", "Potret C"], answer: 1,
              explain: "Jika kunci di A atau di C, dua pernyataan benar sekaligus. Hanya jika kunci di B, tepat satu pernyataan yang benar." },
            { q: "Lanjutkan pola angka berikut:\n\n2, 6, 12, 20, 30, ...",
              options: ["36", "40", "42", "44"], answer: 2,
              explain: "Polanya 1x2, 2x3, 3x4, 4x5, 5x6, maka berikutnya 6x7 = 42." },
            { q: "Dua penjaga menjaga dua pintu. Satu SELALU jujur, satu SELALU berbohong, dan kau tak tahu siapa yang mana. Satu pintu menuju kebebasan, satu menuju jurang. Kau hanya boleh bertanya SATU pertanyaan kepada salah satu penjaga. Pertanyaan mana yang pasti menuntunmu ke pintu yang aman?",
              options: [
                "\"Pintu mana yang aman?\"",
                "\"Pintu mana yang akan ditunjuk penjaga lain sebagai pintu aman?\" (lalu pilih pintu sebaliknya)",
                "\"Apakah kamu penjaga yang jujur?\"",
                "\"Apakah pintu kiri aman?\"",
              ], answer: 1,
              explain: "Penjaga jujur melaporkan kebohongan temannya, penjaga pembohong membohongi jawaban jujur temannya. Keduanya menunjuk pintu jurang, jadi pilih yang sebaliknya." },
            { q: "Seekor siput memanjat dinding setinggi 10 meter. Siang hari ia naik 3 meter, malam hari ia merosot 2 meter. Pada hari ke berapa siput itu mencapai puncak?",
              options: ["Hari ke-7", "Hari ke-8", "Hari ke-10", "Hari ke-11"], answer: 1,
              explain: "Setiap hari penuh ia maju bersih 1 meter. Pagi hari ke-8 ia sudah di 7 meter, lalu naik 3 meter dan langsung tiba di 10 meter." },
          ] } },
      { id: "statueR", type: "statue", name: "Penjaga Kanan", x: 560, y: 300, w: 44, h: 90, kind: "story",
        text: "Pada kaki patung terukir: \"Yang jujur pun bisa keliru, yang berbohong pun bisa menolong. Periksa, jangan hanya percaya.\"" },
      { id: "mirror", type: "mirror", name: "Cermin Retak", x: 620, y: 34, w: 50, h: 90, wall: true, kind: "story",
        text: "Bayanganmu di cermin tampak lebih tua, lebih lelah, namun matanya masih milik anak kecil yang dulu memanjat tangga loteng ini." },
    ],
  },

  /* ============================ LEVEL 10 ============================ */
  {
    title: "Gerbang Terakhir",
    subtitle: "Ruang Kenangan X",
    theme: { wall: "#262244", stripe: "#2c2750", beam: "#3a3258", floor: "#463d55", window: "#2a2f66", rug: "rgba(200,160,80,0.28)", dark: 0.5 },
    start: START,
    door: null,
    final: true,
    goal: "Nyalakan gerbang, lalu ucapkan pesan terakhir.",
    intro:
      "Inilah ruang terakhir. Sebuah gerbang tinggi dari kayu dan kaca berdiri di tengah, dihiasi lampu-lampu kecil. Di bawahnya terukir kalimat:\n\n" +
      "\"Nyalakan cahayanya, lalu ucapkan pesan yang kami titipkan padamu.\"",
    outro:
      "Gerbang terbuka perlahan. Cahaya hangat tumpah ke seluruh loteng, bersama aroma kue Nenek dan suara Kakek yang memanggil namamu dari bawah.",
    objects: [
      { id: "mirror", type: "mirror", name: "Cermin Tua", x: 130, y: 34, w: 56, h: 90, wall: true, kind: "story",
        text: "Di cermin kau melihat dirimu yang kecil, berlari menaiki tangga, mengejar tawa Nenek yang bersembunyi di balik lemari." },
      { id: "frame", type: "photoFrame", name: "Foto Keluarga", x: 600, y: 58, w: 56, h: 64, wall: true, kind: "story",
        text: "Foto yang sama seperti di Level 4, kini utuh dan berkilau. Semua orang di dalamnya menatap lurus ke arahmu." },
      { id: "gate", type: "gate", name: "Gerbang Terakhir", x: 335, y: 6, w: 130, h: 118, wall: true, kind: "puzzle",
        puzzle: { type: "finale", title: "Gerbang Terakhir", size: 5, presses: 9, password: "KEMBALILAH",
          desc: "Tahap 1: nyalakan seluruh 25 lampu gerbang. Klik lampu untuk membalik dirinya dan empat tetangganya." } },
      { id: "box", type: "musicBox", name: "Kotak Musik", x: 110, y: 380, w: 70, h: 62, kind: "story",
        text: "Kotak musik dari Level 1. Ia memainkan sendiri nada pertamanya begitu kau mendekat." },
      { id: "case", type: "suitcase", name: "Koper Kakek", x: 600, y: 400, w: 96, h: 60, kind: "story",
        text: "Koper Kakek kini terbuka lebar. Tiket kereta di dalamnya semua bertujuan sama: rumah ini." },
    ],
  },
];
