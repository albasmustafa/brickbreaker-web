// ======================================================================
// 23. TÜNEL FIRTINASI (12. bölüm): binlerce mavi piksel tuğladan duvar ve içinden geçen kırılmaz
//     gri çelik tüneller (L ve sarmal). Tünele giren top boru gibi çıkışa taşınır, duvarı içeriden
//     oyar ve zincir reaksiyon başlatır. Çıkışlardaki sarı +3 / turuncu x3 küpler topla düşer;
//     raketle yakala: +3 üç top ekler, x3 tüm topları üçe katlar (en çok 300) → top fırtınası.
//     Duvar bitince "Congratulations You win!" ve 3 yıldız.
//     Duvar bir ızgaradır (hücre başına 1 bayt): çarpışma hücre aramasıyla, çizim önbellekli tuvalden.
// ======================================================================
const PX = { s: 6, x: 22, y: 76, cols: 126, rows: 44, half: 18, steel: 2 };   // hücre 6 px · tünel içi 36 px · çelik 2 hücre
const PX_EMPTY = 0, PX_BLUE = 1, PX_STEEL = 2, PX_HOLLOW = 3, PX_BURN = 4;
const STORM_MAX = 300, STORM_AT = 30, CUBE = 15;
// Tünel yolları (duvarın kendi koordinatında px): ilk nokta duvarın altından girer, son nokta çıkıştır
const TUNNEL_PATHS = [
  [[100, 300], [100, 46], [300, 46]],                                                    // L
  [[430, 300], [430, 40], [720, 40], [720, 210], [540, 210], [540, 120], [630, 120]],   // sarmal
];
// CR7 KORİDORU (13. bölüm): bambaşka bir yerleşim — tümü mavi dolu duvar, yalnız ortada tek dar dikey koridor.
// Top alt ortadan girer, boru gibi yukarı taşınır, tepede zinciri tutuşturup yanları oya oya iner.
const KORIDOR_PATHS = [
  [[378, 292], [378, 40]],                                                               // ortadan tepeye düz dar koridor
];
const PX_BLUES = ["#1d5fe0", "#2470f5", "#2f80ff", "#3b8cff", "#1a56d0", "#4a9bff"];
const PX_ORANGES = ["#ff7b00", "#ff8c1a", "#ff9f1c", "#e85d04", "#f48c06", "#ffa62b"];   // CORE/BREAK çekirdeği
const PX_GREENS = ["#2fbf4f", "#35c956", "#2bb549", "#3dd25e", "#29b247", "#43d865"];     // H Duvarı: yeşil ızgara
const PX_YELLOWS = ["#ffd60a", "#ffdd26", "#f9cd08", "#ffe34d", "#f2c506", "#ffe86a"];    // Ejder Arenası: sarı tuğlalar
const PX_REDS = ["#e63946", "#ea4350", "#df323f", "#ef505c", "#d92c39", "#f25b66"];       // Labirent: kırmızı ızgara
const PX_PALETTES = { core: PX_ORANGES, h: PX_GREENS, ejder: PX_YELLOWS, labirent: PX_REDS };
const PX_COLORS = () => PX_PALETTES[pxWall.mode] || PX_BLUES;
const CUBE_KINDS = {
  plus: { label: "+3", color: "#ffd60a" }, mul: { label: "x3", color: "#ff8c1a" },
  fire: { label: "▲", color: "#ff6b35" },                                                  // koridor küpü: ateş
  wide: { label: "↔", color: "#90be6d" },                                                  // CORE/BREAK: geniş raket (ok kapsülü)
  num: { label: "5", color: "#3a86ff", shape: "circle" },                                 // sayılı daire: yazdığı sayı × 100 puan
  eksi: { label: "−", color: "#ff5d8f", shape: "circle" },                                // eksi: raket 8 sn küçülür (kötü)
  yildiz: { label: "★", color: "#ffd60a", shape: "star" },                                // yıldız: +1 can
};
const pxWall = { active: false, mode: null, s: PX.s, cols: PX.cols, rows: PX.rows, grid: null, owner: null, tone: null, total: 0, left: 0, tunnels: [], cubes: [], burns: [],
                 canvas: null, g: null, dirty: [], full: false, pend: 0, flushAt: 0, statAcc: 0, sfxAt: 0, enterSfxAt: 0, clankAt: 0,
                 entered: false, chained: false, finale: false, storm: false, maxed: false, won: false, wonAt: 0, peak: 1,
                 zones: null, juice: false, foes: [], foeSpawns: 0, foeTimer: 0, ki: 0, beam: null };   // 27–29: bölgeler, düşmanlar, Ki enerjisi
const pxSolid = t => t === PX_BLUE || t === PX_STEEL || t === PX_BURN;
const pxDone = () => !pxWall.active || pxWall.left <= 0;
const pxCellAt = (x, y) => {
  const c = Math.floor((x - PX.x) / pxWall.s), r = Math.floor((y - PX.y) / pxWall.s);
  return c < 0 || r < 0 || c >= pxWall.cols || r >= pxWall.rows ? -1 : r * pxWall.cols + c;
};
// Kolun dikdörtgeni (tünel yarı genişliği kadar şişirilmiş), ext: uç taraftan ek uzama
const inSegRect = (x, y, a, b, ext = 0) => x > Math.min(a[0], b[0]) - PX.half - ext && x < Math.max(a[0], b[0]) + PX.half + ext &&
                                          y > Math.min(a[1], b[1]) - PX.half - ext && y < Math.max(a[1], b[1]) + PX.half + ext;

// MİNİK HÜCRELİ DUVARLAR (4 px hücre; yoksa 6 px): aynı alanda ~2,25 kat daha çok minik tuğla
const PX_SMALL = new Set(["mikro", "mozaik", "adalar", "core", "halka", "yildiz", "damla", "ucgen", "dikdortgen", "zikzak", "bomba", "kalp", "yilan", "ejder"]);

// --- Şekil duvarları: dış hattı çizilen, içi boş biçimler (halka, yıldız, damla, üçgen, dikdörtgen, kalp) ---
// inside(dx, dy): merkezden (dx, dy) hücre uzaklıktaki hücre biçimin içinde mi? Hat TH hücre kalın: içinde olup
// TH çemberindeki 16 noktadan biriyle dışarı taşan hücreler hat olur (sivri uçlarda hat kendiliğinden kalınlaşır).
function outlineCells(grid, cols, rows, cx, cy, inside, TH, tone) {
  const ring = Array.from({ length: 16 }, (_, k) => [Math.round(TH * Math.cos(k * TAU / 16)), Math.round(TH * Math.sin(k * TAU / 16))]);
  for (let r2 = 0; r2 < rows; r2++) for (let c = 0; c < cols; c++) {
    const dx = c - cx, dy = r2 - cy;
    if (!inside(dx, dy) || ring.every(([ox, oy]) => inside(dx + ox, dy + oy))) continue;   // dışarıda ya da hattan içeride: boş
    grid[r2 * cols + c] = PX_BLUE;
    tone[r2 * cols + c] = Math.floor(Math.hypot(dx, dy) / 3) % PX_BLUES.length;
  }
}
const SHAPE_HOLE = 3;   // delik yarı genişliği, orta sütundan hücre sayısı (dahil): 7 hücre = 28 px; topun çapı 16 px
// Alt kenarın ortasında delik: fromRow'dan aşağı orta sütun ± SHAPE_HOLE hücreye tuğla koymaz
function cutBottomHole(grid, cols, rows, cx, fromRow) {
  for (let r2 = Math.max(0, fromRow | 0); r2 < rows; r2++)
    for (let c = cx - SHAPE_HOLE; c <= cx + SHAPE_HOLE; c++) grid[r2 * cols + c] = PX_HOLLOW;
}
// Şeklin altına üç küp (▲ ateş · +3 top · ×3 çoğaltma): top değince düşer, rakete yakalanır
function pushShapeCubes(cx, s, rows, rand, spread = 14) {
  for (const [kind, dc] of [["fire", -spread], ["plus", 0], ["mul", spread]]) {
    const hx = PX.x + (cx + dc) * s, hy = PX.y + (rows + 2) * s;
    pxWall.cubes.push({ kind, hx, hy, x: hx, y: hy, vy: 0, rot: 0, st: "idle", at: 0, pop: 0, ph: rand() * 6 });
  }
}

// ======================================================================
// 23b. YENİ MODLAR (27–29): H DUVARI, EJDER ARENASI, LABİRENT
//     Üçü de piksel duvar altyapısını kullanır; her birinin kendi paleti, duvar
//     yerleşimi ve küpleri var. Ortak mekanikler:
//       • bölgeler (pxWall.zones): topun içinde uçtuğu dikdörtgenler; orada kırılan
//         hücre zincir reaksiyonunu tutuşturur (pxBall) — "içeri girince zincir",
//       • görünüm (PX_SKIN): turuncu raket, beyaz/sarı top; Labirent'te raket ince,
//       • düşmanlar (H Duvarı), Ki enerjisi ve dövüş animasyonu (Ejder Arenası).
// ======================================================================
// Moda göre küp rengi (modların paleti); yoksa türün kendi rengi
const CUBE_SKIN = {
  h: { wide: "#2ec4b6" },
  ejder: { plus: "#ffe066", wide: "#2ec4b6", eksi: "#ff5d8f", num: "#3a86ff", yildiz: "#ffd60a" },
  labirent: { mul: "#2ec4b6", num: "#ff5d8f", eksi: "#8d5524" },
};
const cubeColor = q => (CUBE_SKIN[pxWall.mode] || {})[q.kind] || CUBE_KINDS[q.kind].color;
const cubeLabel = q => (q.kind === "num" ? String(q.n || 5) : CUBE_KINDS[q.kind].label);
// Mod görünümü: turuncu raket (uç kapakları açık sarı) ve top rengi. Labirent'te raket 9 px inceldir.
const PX_SKIN = {
  h: { pad: "#ff7a00", cap: "#ffd166", ball: "#ffffff" },
  ejder: { pad: "#ff7a00", cap: "#ffd166", ball: "#ffe066" },
  labirent: { pad: "#ff7a00", cap: "#ffd166", ball: "#ffffff", padH: 9 },
};
const pxSkin = () => PX_SKIN[pxWall.mode] || null;
// Çelik hücrenin tonları: gri; Ejder Arenası'nda duvarlar beyaz
const PX_STEEL_SKIN = {
  gri: { base: ["#8d99ae", "#97a3b6", "#8492a6"], hi: "#dfe7ef", lo: "#46505f", left: "#c3ccd8", right: "#56606f", rivet: "#5b6577" },
  beyaz: { base: ["#f4f7fa", "#ffffff", "#e9eef3"], hi: "#ffffff", lo: "#9aa6b2", left: "#e3e9ee", right: "#b4bec8", rivet: "#b0bac4" },
};
const pxSteel = () => (pxWall.mode === "ejder" ? PX_STEEL_SKIN.beyaz : PX_STEEL_SKIN.gri);
// Bölge: [c0, c1, r0, r1] hücre aralıkları (uçlar dahil)
const pxInZone = (c, r2) => !!pxWall.zones && pxWall.zones.some(z => c >= z[0] && c <= z[1] && r2 >= z[2] && r2 <= z[3]);
// Belirtilen konuma hareketsiz küp koyar: top değince düşer, rakete yakalanır. ek: türe özgü alan (num: n)
function pxCube(kind, hx, hy, ek) {
  pxWall.cubes.push(Object.assign({ kind, hx, hy, x: hx, y: hy, vy: 0, rot: 0, st: "idle", at: 0, pop: 0, ph: Math.random() * 6 }, ek));
}

// --- H DUVARI'NIN DÜŞMANLARI: siyah siluetler (3 tür × 2 kare) ---
// Duvarın altında yatay devriye gezer, salınır. Top değince top seker, siluet paramparça olur
// (150 puan); 5 sn sonra yenisi gelir, bölümde en çok 12 kez.
const FOE_FRAMES = [["..#....#..", "...#..#...", "..######..", ".##.##.##.", "##########", "#.######.#", "#.#....#.#", "...#..#..."], ["..#....#..", "#..#..#..#", "#.######.#", "###.##.###", "##########", ".########.", "..#....#..", ".#......#."], ["..........", "#........#", "##..##..##", "##########", ".##.##.##.", "..######..", "...#..#...", ".........."], ["..........", "..........", "..#.##.#..", ".########.", "##########", "#.######.#", "#..#..#..#", ".........."], ["..######..", ".########.", "##o####o##", "##########", "##########", "#.######.#", "#.##.##.##", "..#....#.."], ["..######..", ".########.", "##o####o##", "##########", "##########", "#.######.#", ".##.##.##.", ".#......#."]];
const FOE_MAX = 12, FOE_SC = 3.2;
function pxFoeSprite(k) {                  // önbellek: ince koyu halkalı siyah siluet (koyu zeminde seçilsin)
  pxWall.foeCache = pxWall.foeCache || {};
  if (pxWall.foeCache[k + "@" + DPR]) return pxWall.foeCache[k + "@" + DPR];
  const rows = FOE_FRAMES[k], w = rows[0].length, h = rows.length, sc = FOE_SC, c = document.createElement("canvas");
  c.width = Math.ceil((w + 2) * sc * DPR); c.height = Math.ceil((h + 2) * sc * DPR);
  const g = c.getContext("2d");
  g.scale(sc * DPR, sc * DPR);
  const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x + 1, y + 1, 1.02, 1.02); };
  for (const d of [[-1, 0], [1, 0], [0, -1], [0, 1]])                 // halka
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (rows[y][x] !== ".") px(x + d[0], y + d[1], "#232c3a");
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (rows[y][x] !== ".") px(x, y, rows[y][x] === "o" ? "#4cc9f0" : "#05070a");
  pxWall.foeCache[k + "@" + DPR] = c;
  return c;
}
function pxSpawnFoe() {
  const sag = Math.random() < 0.5;
  pxWall.foes.push({ kind: (Math.random() * 3) | 0, x: sag ? W - 44 : 44, y: rnd(360, paddle.y - 150), vx: (sag ? -1 : 1) * rnd(60, 110), w: 10 * FOE_SC, h: 8 * FOE_SC, t: Math.random() * 6 });
}
function pxFoes(dt) {
  const P = pxWall;
  if (state.mode !== "playing") return;
  P.foeTimer -= dt;
  if (P.foeTimer <= 0 && P.foes.length < 3 && P.foeSpawns < FOE_MAX) { pxSpawnFoe(); P.foeSpawns++; P.foeTimer = 4; }
  for (const f of P.foes) {
    f.x += f.vx * dt;
    if (f.x < 44 || f.x > W - 44) { f.vx *= -1; f.x = clamp(f.x, 44, W - 44); }
    f.t += dt;
    const fy = f.y + Math.sin(f.t * 3) * 8;
    for (const b of balls) {
      if (b.decoy) continue;
      const dx = b.x - clamp(b.x, f.x - f.w / 2, f.x + f.w / 2), dy = b.y - clamp(b.y, fy - f.h / 2, fy + f.h / 2);
      if (dx * dx + dy * dy > b.r * b.r) continue;
      if (Math.abs(dx) >= Math.abs(dy)) b.dx = Math.max(60, Math.abs(b.dx)) * (dx < 0 ? -1 : 1);   // en yakın kenardan seker
      else b.dy = Math.max(60, Math.abs(b.dy)) * (dy < 0 ? -1 : 1);
      f.dead = true;
      if (particles.length < 260) { spawnParticles(f.x - 6, fy - 6, "#05070a", 10, 5, 5); spawnParticles(f.x - 6, fy - 6, "#4cc9f0", 6, 4, 4); }
      addScore(150); addShake(4); sfx("boom");
      break;
    }
  }
  const once = P.foes.length;
  P.foes = P.foes.filter(f => !f.dead);
  if (P.foes.length < once) P.foeTimer = 5;
}

// --- EJDER ARENASI: Ki enerjisi, dövüş animasyonu, zemin ---
// Kırılan her tuğla Ki'yi doldurur; dolunca Kamehameha, en çok tuğla kalan 80 px'lik şeridi yakar.
const KI_PER_BRICK = 0.0015;
function pxKi() {
  const P = pxWall;
  if (P.ki < 1 || state.mode !== "playing") return;
  P.ki = 0;
  const cols = P.cols, hist = new Array(cols).fill(0);
  for (let i = 0; i < P.grid.length; i++) if (P.grid[i] === PX_BLUE) hist[i % cols]++;
  const bw = 20;
  let best = 0, bestN = -1;
  for (let c = 0; c + bw <= cols; c++) { const n = hist.slice(c, c + bw).reduce((a, b) => a + b, 0); if (n > bestN) { bestN = n; best = c; } }
  for (let i = 0; i < P.grid.length; i++) {             // şerit soldan sağa tutuşur
    const c = i % cols;
    if (P.grid[i] !== PX_BLUE || c < best || c >= best + bw) continue;
    P.grid[i] = PX_BURN;
    P.burns.push({ i, t: state.time + 0.05 + (c - best) / bw * 0.5 + grnd(0, 0.25), e: 0 });
  }
  P.beam = { x: PX.x + (best + bw / 2) * P.s, t: state.time };
  callout("🐉 KAMEHAMEHA!", "#4cc9f0");
  sfx("boom"); addShake(10);
}
// Piksel şemalar: SSJ Goku (sarı saç, turuncu gi) ve Frieza (beyaz-mor); 0 gedik · 1 yumruk · 2 yara
const DUEL_GOKU = [["...Y..Y.Y...", "..YYYYYYYY..", ".YYYYYYYYYY.", "..YSSSSSSY..", "..SSKSSSKS..", "...SSSSSSS..", "....SSSSS...", "..BBOOOOO...", ".SSOOOOOOSS.", ".SS.OOOO.SS.", "....OOOOO...", "...BBBBBBB..", "...OOOOOOO..", "...OOO.OOO..", "...BB...BB..", "...DD...DD.."], ["...Y..Y.Y...", "..YYYYYYYY..", ".YYYYYYYYYY.", "..YSSSSSSY..", "..SSKSSSKS..", "...SSSSSSS..", "....SSSSS...", ".BBOOOOO....", ".SSOOOOSSSSS", "....OOOOO...", "....OOOOO...", "...BBBBBBB..", "...OOOOOOO..", "...OOO.OOO..", "...BB...BB..", "...DD...DD.."], ["..Y.Y.Y.....", ".YYYYYYYY...", "YYYYYYYYYY..", ".YSSSSSSY...", ".SSKSSSKS...", "..SSSSSSS...", "...SSSSS....", "..SOOOOBB...", "..SOOOOOSS..", "...OOOOO....", "...OOOOO....", "..BBBBBBB...", "..OOOOOOO...", "..OOO.OOO...", "..BB...BB...", "..DD...DD..."]], DUEL_FRIEZA = [["....PPPP....", "...PPPPPP...", "..WWWWWWWW..", "..WRWWWKWW..", "..WWWWWWWW..", "...WWWWWWW..", "....WWWWW...", "..PPWWWWWP..", ".PWWWWWWWWW.", ".P.WWWWW.WP.", "...WWWWWW...", "..PWWWWWWP..", "..WWWWWWWW..", "..WWW..WWW..", "..PP....PP..", "..WW....WW.."], ["....PPPP....", "...PPPPPP...", "..WWWWWWWW..", "..WRWWWKWW..", "..WWWWWWWW..", "...WWWWWWW..", "....WWWWW...", "..PPWWWWWP..", "WWWWWWWWWWP.", "WW.WWWWWW.P.", "...WWWWWW...", "..PWWWWWWP..", "..WWWWWWWW..", "..WWW..WWW..", "..PP....PP..", "..WW....WW.."], [".....PPPP...", "....PPPPPP..", "...WWWWWWWW.", "...WRWWWKWW.", "...WWWWWWWW.", "....WWWWWWW.", ".....WWWWW..", "...PPWWWWWP.", "..PWWWWWWWWW", "..P.WWWWW.WP", "....WWWWWW..", "...PWWWWWWP.", "...WWWWWWWW.", "...WWW..WWW.", "...PP....PP.", "...WW....WW."]];
const DUEL_PAL = { Y: "#ffe22e", S: "#f7c29a", O: "#ff7a1a", B: "#2450d8", W: "#f4f6ff", P: "#a95bd8", K: "#141414", R: "#e63946", D: "#1d2430" };
const SPRITE_CACHE = {};
// Şemayı tuvale çizip önbelleğe alır. flash: bembeyaz kopya (vuruş anı)
function pxSprite(id, rows, sc, flash) {
  const key = id + (flash ? "f" : "n") + "@" + DPR;
  if (!SPRITE_CACHE[key]) {
    const c = document.createElement("canvas"), w = rows[0].length, h = rows.length, g = c.getContext("2d");
    c.width = Math.ceil(w * sc * DPR); c.height = Math.ceil(h * sc * DPR);
    g.scale(sc * DPR, sc * DPR);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (rows[y][x] !== ".") { g.fillStyle = flash ? "#ffffff" : DUEL_PAL[rows[y][x]]; g.fillRect(x, y, 1.02, 1.02); }
    SPRITE_CACHE[key] = c;
  }
  return SPRITE_CACHE[key];
}
// Sol altta sürekli döngüde dövüş: Goku yumruklar (0.8), Frieza yumruklar (2.0); 2.4 sn'de bir yinelenir
function pxDuel() {
  const t = state.time % 2.4, sc = 4, gy = H - 46, bob = Math.sin(state.time * 9) * 1.5;
  const yumrukta = (a, b2) => t >= a && t < b2;
  const gP = yumrukta(0.6, 0.8) ? 1 : yumrukta(0.8, 1.2) ? 2 : 0, fP = yumrukta(1.8, 2.0) ? 1 : yumrukta(0.8, 1.2) ? 2 : 0;
  const gX = 36 + (yumrukta(0.6, 0.8) ? 12 : 0) - (yumrukta(2.0, 2.2) ? 8 : 0);
  const fX = 104 - (yumrukta(1.8, 2.0) ? 12 : 0) + (yumrukta(0.8, 1.0) ? 8 : 0);
  ctx.globalAlpha = 0.22 + 0.10 * Math.sin(state.time * 24);                 // SSJ aurası
  circle(gX + 24, gy - 32 + bob, 36, "#ffe22e");
  ctx.globalAlpha = 1;
  for (const [rows, pose, x, flash] of [[DUEL_GOKU, gP, gX, yumrukta(2.0, 2.12)], [DUEL_FRIEZA, fP, fX, yumrukta(0.8, 0.92)]]) {
    const img = pxSprite(rows === DUEL_GOKU ? "g" : "f", rows[pose], sc, flash);
    ctx.drawImage(img, x, gy - 16 * sc + bob, 12 * sc, 16 * sc);
  }
  if (yumrukta(0.8, 0.95) || yumrukta(2.0, 2.15)) {                          // vuruş kıvılcımı
    const k = t % 1.2, mx = gX + 48 + 10, my = gy - 46 + bob;
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2;
    for (let a = 0; a < 6; a++) path([[mx + Math.cos(a) * 4, my + Math.sin(a) * 4], [mx + Math.cos(a) * (12 + k * 20), my + Math.sin(a) * (12 + k * 20)]]);
    ctx.stroke();
    circle(mx, my, 6, "#fff7cc");
  }
}
let pxChecker = null;
function pxEjderBack() {                     // yeşil kareli zemin (yıldızların üstünü örter) ve kırmızı üst çizgi
  if (!pxChecker) {
    const c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = c.height = 40;
    g.fillStyle = "#0f3a1b"; g.fillRect(0, 0, 40, 40);
    g.fillStyle = "#155026"; g.fillRect(0, 0, 20, 20); g.fillRect(20, 20, 20, 20);
    pxChecker = ctx.createPattern(c, "repeat");
  }
  ctx.fillStyle = pxChecker;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#e63946";
  ctx.fillRect(10, PX.y - 7, W - 20, 3);
}
function pxGround() {                        // koyu, dalgalı zemin
  ctx.fillStyle = "#07090d";
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 8) ctx.lineTo(x, H - 46 + Math.sin(x / 26 + state.time * 0.8) * 2.5);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
}
function pxKiBar() {                         // gökkuşağı enerji barısı: dolunca nabız atar
  const x0 = 14, w = W - 28, y = H - 13, h = 7, k = pxWall.ki;
  fillRR(x0 - 2, y - 2, w + 4, h + 4, 5, "rgba(0,0,0,0.6)");
  if (k > 0) {
    ctx.save();
    rrPath(x0, y, Math.max(3, w * k), h, 4);
    ctx.clip();
    ctx.fillStyle = lgrad(x0, 0, x0 + w, 0, ["#ff4d6d", "#ffd166", "#06d6a0", "#4cc9f0", "#c77dff"]);
    ctx.fillRect(x0, y, w, h);
    if (k >= 1) { ctx.globalAlpha = 0.25 + 0.25 * Math.sin(state.time * 20); ctx.fillStyle = "#ffffff"; ctx.fillRect(x0, y, w, h); ctx.globalAlpha = 1; }
    ctx.restore();
  }
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 1;
  rrPath(x0, y, w, h, 4);
  ctx.stroke();
}
function pxBeam() {                          // Kamehameha: Goku'nun ellerinden yanan şeride enerji ışını
  const b = pxWall.beam, age = state.time - b.t;
  if (age > 0.6 || state.mode !== "playing") { pxWall.beam = null; return; }
  const a = 1 - age / 0.6;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.lineCap = "round";
  for (const [lw, c] of [[26, "rgba(76,201,240,0.3)"], [14, "rgba(120,225,255,0.75)"], [6, "#ffffff"]]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = lw * (0.6 + 0.4 * a);
    path([[76, H - 76], [b.x, PX.y + 20]]);
    ctx.stroke();
  }
  ctx.restore();
}

function buildPixelWall(on) {
  Object.assign(pxWall, { active: !!on, mode: on || null, burns: [], cubes: [], dirty: [], pend: 0, flushAt: 0, statAcc: 0, entered: false, chained: false,
                          finale: false, storm: false, maxed: false, won: false, peak: 1,
                          zones: null, juice: !!PX_SKIN[on], foes: [], foeSpawns: 0, foeTimer: 0, ki: 0, beam: null });
  paddle.h = (PX_SKIN[on] || {}).padH || PADDLE_H;     // Labirent'te ince raket
  if (!on) { pxWall.grid = pxWall.owner = null; pxWall.tunnels = []; pxWall.s = PX.s; pxWall.cols = PX.cols; pxWall.rows = PX.rows; paddle.h = PADDLE_H; return; }
  const s = PX_SMALL.has(on) ? 4 : PX.s;                // minik hücreli duvarlarda hücre 4 px (yoksa 6 px)
  const cols = Math.round(PX.cols * PX.s / s), rows = Math.round(PX.rows * PX.s / s), n = cols * rows;
  Object.assign(pxWall, { s, cols, rows });
  const grid = new Uint8Array(n).fill(PX_BLUE), owner = new Uint8Array(n), tone = new Uint8Array(n);
  const rand = seeded(4242);                          // tuğla tonları her seferinde aynı
  for (let i = 0; i < n; i++) tone[i] = (rand() * PX_BLUES.length) | 0;
  const center = i => [(i % cols) * s + s / 2, ((i / cols) | 0) * s + s / 2];
  const paths = on === "koridor" ? KORIDOR_PATHS : on === "tunnel" ? TUNNEL_PATHS : [];
  // 1) Tünel içi (boşluk): yolun her kolu boyunca 36 px genişliğinde kanal
  paths.forEach((pts, k) => {
    for (let i = 0; i < n; i++) {
      const [x, y] = center(i);
      for (let j = 0; j < pts.length - 1; j++) if (inSegRect(x, y, pts[j], pts[j + 1])) { grid[i] = PX_HOLLOW; owner[i] = k + 1; break; }
    }
  });
  // 2) Çelik: kanalın çevresinde 2 hücre kalınlığında kırılmaz kaplama
  for (let i = 0; i < n; i++) {
    if (grid[i] !== PX_HOLLOW) continue;
    const c = i % cols, r = (i / cols) | 0;
    for (let dr = -PX.steel; dr <= PX.steel; dr++) for (let dc = -PX.steel; dc <= PX.steel; dc++) {
      const cc = c + dc, rr = r + dr, j = rr * cols + cc;
      if (cc >= 0 && cc < cols && rr >= 0 && rr < rows && grid[j] === PX_BLUE) grid[j] = PX_STEEL;
    }
  }
  // 3) Çıkış ağızları: son kolun ucundaki çelik açılır, kanal mavi tuğlalara bakar
  pxWall.tunnels = paths.map(local => {
    const pts = local.map(([x, y]) => [x + PX.x, y + PX.y]);
    const segs = pts.slice(0, -1).map((a, j) => {
      const b = pts[j + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / len, dy = (b[1] - a[1]) / len;
      return { a, b, len, dx, dy, px: -dy, py: dx };
    });
    const last = segs[segs.length - 1], e = local[local.length - 1], cap = [e[0] + last.dx * 30, e[1] + last.dy * 30];
    for (let i = 0; i < n; i++) if (grid[i] === PX_STEEL) { const [x, y] = center(i); if (inSegRect(x, y, e, cap)) grid[i] = PX_BLUE; }
    // Çıkış küpleri: Tünel'de sarı +3 ve turuncu x3; Koridor'da yeşil ok ve ateş de var (üçüncü küp ağzın içinde)
    const ex = last.b[0] - last.dx * 6, ey = last.b[1] - last.dy * 6;
    const kinds = on === "koridor"
      ? [["plus", -1, 0], ["mul", 1, 0], ["fire", 0, 26]]
      : [["plus", -1, 0], ["mul", 1, 0]];
    for (const [kind, side, back] of kinds) {
      const hx = ex + last.px * side * 8.5 - last.dx * back, hy = ey + last.py * side * 8.5 - last.dy * back;
      pxWall.cubes.push({ kind, hx, hy, x: hx, y: hy, vy: 0, rot: 0, st: "idle", at: 0, pop: 0, ph: rand() * 6 });
    }
    return { pts, segs };
  });
  if (on === "mikro") {   // kaburgalar: her 11. sıra çelik — yalnız üç boşluktan geçilir; topun duvara girmesi zordur
    const gaps = [[24, 38], [95, 109], [151, 165]];
    for (const rr of [11, 22, 33, 44, 55]) for (let c = 0; c < cols; c++) {
      if (gaps.some(([a, b]) => c >= a && c < b)) continue;
      const i = rr * cols + c;
      if (grid[i] === PX_BLUE) grid[i] = PX_STEEL;
    }
    for (const [kind, [a, b]] of [["fire", gaps[0]], ["plus", gaps[1]], ["mul", gaps[2]]]) {
      const hx = PX.x + (a + b) / 2 * s, hy = PX.y + 11 * s + 22;
      pxWall.cubes.push({ kind, hx, hy, x: hx, y: hy, vy: 0, rot: 0, st: "idle", at: 0, pop: 0, ph: rand() * 6 });
    }
  }
  if (on === "mozaik") {   // MOZAİK: 7×7 hücrelik (28 px) fayanslar — mavi/çelik/boşluk salınımı; fayans tek tondan
    const T = 7, tw = Math.floor(cols / T), th = Math.floor(rows / T);
    grid.fill(PX_HOLLOW);
    for (let ty = 0; ty < th; ty++) for (let tx = 0; tx < tw; tx++) {
      const v = (tx * 7 + ty * 13 + 3) % 10;                    // çeşitlilik: ~%60 mavi, %10 çelik, %30 aralık
      const tileTone = (tx * 3 + ty * 5) % PX_BLUES.length;
      for (let r2 = 0; r2 < T; r2++) for (let c2 = 0; c2 < T; c2++) {
        const i = (ty * T + r2) * cols + tx * T + c2;
        grid[i] = v < 6 ? PX_BLUE : v === 6 ? PX_STEEL : PX_HOLLOW;
        tone[i] = tileTone;
      }
    }
    for (let i = th * T * cols; i < n; i++) { grid[i] = PX_HOLLOW; }   // artan alt şerit boş
    for (const [kind, tx] of [["fire", 4], ["plus", 13], ["mul", 22]]) {   // üç fayans aralığı küp yuvası
      const hx = PX.x + (tx * T + T / 2) * s, hy = PX.y + (T + T / 2) * s;
      for (let r2 = 0; r2 < T; r2++) for (let c2 = 0; c2 < T; c2++) grid[(T + r2) * cols + tx * T + c2] = PX_HOLLOW;
      pxWall.cubes.push({ kind, hx, hy, x: hx, y: hy, vy: 0, rot: 0, st: "idle", at: 0, pop: 0, ph: rand() * 6 });
    }
  }
  if (on === "adalar") {    // ADALAR: serpilmiş küçük elmas tuğla takımları; bazılarının çelik çekirdeği var
    grid.fill(PX_HOLLOW);
    const irand = seeded(777);
    const place = (cx, cy, R, steel) => {
      const islandTone = (irand() * PX_BLUES.length) | 0;
      for (let dy2 = -R; dy2 <= R; dy2++) for (let dx2 = -R; dx2 <= R; dx2++) {
        if (Math.abs(dx2) + Math.abs(dy2) > R) continue;
        const c = cx + dx2, r2 = cy + dy2;
        if (c < 0 || c >= cols || r2 < 0 || r2 >= rows) continue;
        const i = r2 * cols + c;
        grid[i] = steel && Math.abs(dx2) + Math.abs(dy2) <= 1 ? PX_STEEL : PX_BLUE;
        tone[i] = islandTone;
      }
    };
    for (let iy = 0; iy < 8; iy++) for (let ix = 0; ix < 15; ix++) {
      const cx = 6 + ix * 13 + ((irand() * 5) | 0) - 2, cy = 4 + iy * 8 + ((irand() * 3) | 0) - 1;
      place(cx, cy, 3 + ((ix + iy) % 2), (ix * 2 + iy) % 4 === 0);
    }
    for (const [kind, cx, cy] of [["fire", 30, 30], ["plus", 95, 8], ["mul", 160, 30]]) {   // aralarda üç küp
      const hx = PX.x + cx * s, hy = PX.y + cy * s;
      for (let dy2 = -3; dy2 <= 3; dy2++) for (let dx2 = -3; dx2 <= 3; dx2++) {
        const c = cx + dx2, r2 = cy + dy2;
        if (c >= 0 && c < cols && r2 >= 0 && r2 < rows && Math.abs(dx2) + Math.abs(dy2) <= 3) grid[r2 * cols + c] = PX_HOLLOW;
      }
      pxWall.cubes.push({ kind, hx, hy, x: hx, y: hy, vy: 0, rot: 0, st: "idle", at: 0, pop: 0, ph: rand() * 6 });
    }
  }
  if (on === "core") {    // CORE/BREAK: koyu boşlukta TAM 3379 turuncu pikselden dairesel çekirdek (halkalı tonlar)
    grid.fill(PX_HOLLOW);
    const cx = (cols - 1) / 2, cy = (rows - 1) / 2;
    const cand = [];
    for (let i = 0; i < n; i++) {
      const c = i % cols, r2 = (i / cols) | 0, d2 = (c - cx) ** 2 + (r2 - cy) ** 2;
      cand.push([d2, i]);
    }
    cand.sort((a, b) => a[0] - b[0] || a[1] - b[1]);   // merkezden dışa: ilk 3379 hücre çekirdeği verir
    for (let k = 0; k < 3379; k++) {
      const i = cand[k][1];
      grid[i] = PX_BLUE;
      tone[i] = Math.floor(Math.sqrt(cand[k][0])) % PX_ORANGES.length;   // eş merkezli halkalar
    }
    for (const [kind, dc] of [["mul", -33], ["wide", 0], ["mul", 33]]) {  // çekirdeğin altında üç küp
      const hx = PX.x + (cx + dc) * s, hy = PX.y + (rows + 3) * s;
      pxWall.cubes.push({ kind, hx, hy, x: hx, y: hy, vy: 0, rot: 0, st: "idle", at: 0, pop: 0, ph: rand() * 6 });
    }
  }
  if (on === "halka") {     // HALKA: kalın dairesel hat, altta delik — top oradan içeri girer
    grid.fill(PX_HOLLOW);
    const cx = (cols - 1) / 2, cy = rows / 2, R = 27, TH = 8;
    for (let i = 0; i < n; i++) {
      const d = Math.hypot(i % cols - cx, ((i / cols) | 0) - cy);
      if (d < R - TH || d > R) continue;
      grid[i] = PX_BLUE;
      tone[i] = Math.floor(d) % PX_BLUES.length;
    }
    cutBottomHole(grid, cols, rows, cx, cy + R - TH - 1);
    pushShapeCubes(cx, s, rows, rand);
  }
  if (on === "yildiz") {    // YILDIZ: beş köşeli yıldızın hattı; alt çukurun dibi delikle açılır
    grid.fill(PX_HOLLOW);
    const cx = (cols - 1) / 2, cy = rows / 2, R = 31, rIn = R * 0.48, TH = 5, seg = TAU / 5;
    const star = (dx, dy) => {
      const d = Math.hypot(dx, dy);
      if (d > R) return false;
      const frac = (((Math.atan2(dy, dx) + Math.PI / 2) % seg) + seg) % seg / seg;   // 0 = uç, 0.5 = çukur; bir uç yukarıda
      return d <= rIn + (R - rIn) * Math.abs(2 * frac - 1);
    };
    outlineCells(grid, cols, rows, cx, cy, star, TH, tone);
    cutBottomHole(grid, cols, rows, cx, cy + rIn - 2 * TH);   // sivri çukurda hat kalınlaşır: delik daha yukarıdan başlar
    pushShapeCubes(cx, s, rows, rand);
  }
  if (on === "damla") {     // DAMLA: altı yuvarlak, üstü sivri; altta delik
    grid.fill(PX_HOLLOW);
    const cx = (cols - 1) / 2, R = 24, HORN = 34, TH = 5, cy = rows - 5 - R;
    const drop = (dx, dy) => {
      if (dy >= 0) return dx * dx + dy * dy <= R * R;         // yuvarlak kısım
      const t = -dy / HORN;                                    // sivri kısım: yavaş daralıp ucta sivrilir
      return t <= 1 && Math.abs(dx) <= R * (1 - t * t) ** 0.6;
    };
    outlineCells(grid, cols, rows, cx, cy, drop, TH, tone);
    cutBottomHole(grid, cols, rows, cx, cy + R - TH - 1);
    pushShapeCubes(cx, s, rows, rand);
  }
  if (on === "ucgen") {     // ÜÇGEN: tabanı geniş üçgenin hattı; tabanın ortasında delik
    grid.fill(PX_HOLLOW);
    const cx = (cols - 1) / 2, H = 58, W2 = 34, TH = 5, base = rows - 3;
    const tri = (dx, dy) => { const h = 1 + dy / H; return h >= 0 && h <= 1 && Math.abs(dx) <= W2 * h; };   // h: 0 = uç, 1 = taban
    outlineCells(grid, cols, rows, cx, base, tri, TH, tone);
    cutBottomHole(grid, cols, rows, cx, base - TH - 1);
    pushShapeCubes(cx, s, rows, rand);
  }
  if (on === "dikdortgen") {   // DİKDÖRTGEN: geniş çerçeve; tabanda delik
    grid.fill(PX_HOLLOW);
    const cx = (cols - 1) / 2, cy = rows / 2, W2 = 56, H2 = 22, TH = 6;
    outlineCells(grid, cols, rows, cx, cy, (dx, dy) => Math.abs(dx) <= W2 && Math.abs(dy) <= H2, TH, tone);
    cutBottomHole(grid, cols, rows, cx, cy + H2 - TH - 1);
    pushShapeCubes(cx, s, rows, rand);
  }
  if (on === "zikzak") {    // ZİKZAK: üç ince zigzak şerit — top şeritler arasındaki kanallarda kıvrılarak ilerler
    grid.fill(PX_HOLLOW);
    const cx = (cols - 1) / 2, P = cols / 4, AMP = 11, TH = 2;
    for (let i = 0; i < n; i++) {
      const c = i % cols, r2 = (i / cols) | 0, tri = Math.abs((c % P) / P * 4 - 2) - 1;   // üçgen dalga, -1..1
      if (![14, 33, 52].some(rc => Math.abs(r2 - rc - tri * AMP) <= TH)) continue;
      grid[i] = PX_BLUE;
      tone[i] = Math.floor(r2 / 3) % PX_BLUES.length;
    }
    pushShapeCubes(cx, s, rows, rand);
  }
  if (on === "bomba") {     // BOMBA: dolu daire, içinde küçük boşluk; boşluktan alta inen delik, sağ üstte fitil
    grid.fill(PX_HOLLOW);
    const cx = (cols - 1) / 2, cy = rows / 2 + 1, R = 25, CORE = 10;
    for (let i = 0; i < n; i++) {
      const dx = i % cols - cx, dy = ((i / cols) | 0) - cy, d = Math.hypot(dx, dy);
      if (d > R || d < CORE || (Math.abs(dx) <= SHAPE_HOLE && dy > 0)) continue;
      grid[i] = PX_BLUE;
      tone[i] = Math.floor(d / 3) % PX_BLUES.length;
    }
    for (let k = 0; k <= 9; k++) {                        // fitil: gövdeden sağ yukarı çıkan koyu şerit
      const fx = Math.round(cx + 10 + k * 0.7), fy = Math.round(cy - 23 - k), fi = fy * cols + fx;
      if (fx + 1 < cols && fy + 1 < rows) for (const fj of [fi, fi + 1, fi + cols, fi + cols + 1]) { grid[fj] = PX_BLUE; tone[fj] = 4; }
    }
    pushShapeCubes(cx, s, rows, rand);
  }
  if (on === "kalp") {      // KALP: kalp eğrisinin hattı; alt uçta delik
    grid.fill(PX_HOLLOW);
    const cx = (cols - 1) / 2, cy = rows / 2 + 1, S = 26, TH = 5;
    const heart = (dx, dy) => { const x = dx / S, y = -dy / S; return (x * x + y * y - 1) ** 3 <= x * x * y * y * y; };
    outlineCells(grid, cols, rows, cx, cy, heart, TH, tone);
    // Kalbin alt V'si aşağı doğru daralır: delik, orta sütunlar topa (7 hücre) dar geldiği ilk satırda
    // başlar. Sabit satır verildiğinde kapı 3 hücreye iniyor, top hedefe varmadan duvara değiyordu.
    const acik = r2 => { for (let c = cx - SHAPE_HOLE; c <= cx + SHAPE_HOLE; c++) if (grid[r2 * cols + c] !== PX_HOLLOW) return false; return true; };
    let giris = cy;
    while (giris < rows && acik(giris)) giris++;
    cutBottomHole(grid, cols, rows, cx, giris);
    pushShapeCubes(cx, s, rows, rand);
  }
  if (on === "yilan") {     // YILAN: S biçiminde kıvrılan kalın şerit; kuyruğu çatallı
    grid.fill(PX_HOLLOW);
    const cx = (cols - 1) / 2, TH = 10;
    for (let i = 0; i < n; i++) {
      const c = i % cols, r2 = (i / cols) | 0;
      if (r2 < 3 || r2 > rows - 6) continue;
      const t = (r2 - 3) / (rows - 9), sx = cx + Math.sin(t * Math.PI * 3) * 38;
      if (Math.abs(c - sx) > TH || (t > 0.9 && Math.abs(c - sx) < 4)) continue;
      grid[i] = PX_BLUE;
      tone[i] = Math.floor(t * 6) % PX_BLUES.length;
    }
    pushShapeCubes(cx, s, rows, rand);
  }
  // --- 27–29: yeni modlar (yerleşimler "23b" bloğunun başında anlatıldı) ---
  const dol = (c0, c1, r0, r1, t = PX_BLUE) => { for (let r2 = r0; r2 <= r1; r2++) for (let c = c0; c <= c1; c++) grid[r2 * cols + c] = t; };
  if (on === "h") {           // H DUVARI (6 px): yeşil tuğla ızgarası içinde gri çelik H; üstte 36 px koridor açık
    grid.fill(PX_EMPTY);
    dol(4, 121, 6, 37);
    dol(42, 45, 6, 37, PX_STEEL); dol(80, 83, 6, 37, PX_STEEL);   // H'nin iki dikey kolu
    dol(42, 83, 20, 23, PX_STEEL);                              // H'nin orta kolu
    pxWall.zones = [[46, 79, 6, 19], [46, 79, 24, 37]];         // kolların arasındaki iki cep: zincir bölgesi
    for (const [kind, dc] of [["fire", -40], ["plus", -20], ["mul", 0], ["wide", 20], ["yildiz", 40]]) pxCube(kind, PX.x + (62.5 + dc) * s, PX.y + (rows + 2) * s);
    for (let k = 0; k < 3; k++) pxSpawnFoe();
    pxWall.foeSpawns = 3;
  }
  if (on === "ejder") {       // EJDER ARENASI (4 px): üstte sarı bant; altta iç içe iki L'den labirent, odaları sarı
    grid.fill(PX_EMPTY);
    dol(16, 172, 6, 15);                                        // üstteki sarı kırılabilir bant
    dol(30, 33, 22, 50, PX_STEEL); dol(30, 109, 46, 49, PX_STEEL);     // dış L: dikey kol + taban (beyaz duvar)
    dol(66, 69, 22, 33, PX_STEEL); dol(74, 109, 34, 37, PX_STEEL);    // iç L (ters): odaları ayırır
    dol(34, 65, 24, 44); dol(74, 109, 39, 44);                 // sol oda ve sağ oda
    pxWall.zones = [[34, 65, 24, 44], [74, 109, 39, 44]];
    const cy = PX.y + (rows + 2) * s;
    [["plus", -18], ["wide", -9], ["eksi", 0], ["num", 9], ["yildiz", 18]].forEach(([kind, dc]) => pxCube(kind, PX.x + (94 + dc) * s, cy, kind === "num" ? { n: 7 } : undefined));
  }
  if (on === "labirent") {    // LABİRENT (6 px): gri çerçeve, sol altta labirent/tünel duvarları, içi kırmızı ızgara; altta geniş kapı
    grid.fill(PX_EMPTY);
    dol(16, 109, 8, 37);                                        // içerisi: kırmızı tuğla ızgarası
    dol(14, 111, 6, 7, PX_STEEL); dol(14, 61, 38, 39, PX_STEEL); dol(98, 111, 38, 39, PX_STEEL);   // çerçeve: üst kenar + alt kenar (ortada kapı)
    dol(14, 15, 6, 39, PX_STEEL); dol(110, 111, 6, 39, PX_STEEL);                                    // çerçeve: yan kenarlar
    dol(16, 60, 26, 27, PX_STEEL); dol(58, 59, 28, 37, PX_STEEL);    // sol alt cep: tavanı ve sağ duvarı
    dol(84, 85, 8, 21, PX_STEEL); dol(84, 108, 20, 21, PX_STEEL);    // sağ üst oda: sol duvarı ve tabanı
    dol(30, 37, 26, 27, PX_EMPTY); dol(96, 101, 20, 21, PX_EMPTY);   // odaların girişleri (tünel ağızları)
    dol(76, 83, 34, 37, PX_EMPTY);                              // kapının içindeki niş: ×3 küpü burada
    pxWall.zones = [[16, 109, 8, 37]];                          // çerçevenin içi: giren top zinciri tutuşturur
    pxCube("mul", PX.x + 80 * s, PX.y + 35.5 * s);              // yeşil ×3: kapının hemen içinde
    pxCube("num", PX.x + 36 * s, PX.y + 33 * s, { n: 5 });      // pembe sayı: sol alt cepte
    pxCube("eksi", PX.x + 97 * s, PX.y + 14 * s);               // kahverengi eksi: sağ üst odada
  }
  let blue = 0;
  for (let i = 0; i < n; i++) if (grid[i] === PX_BLUE) blue++;
  Object.assign(pxWall, { grid, owner, tone, total: blue, left: blue, full: true });
}

// Topun dairesine değen dolu hücreler (steelOnly: yalnızca çelik). out verilmezse ilk değmede true döner.
function pxOverlap(x, y, r, steelOnly, out) {
  const s = pxWall.s, cols = pxWall.cols, rows = pxWall.rows, g = pxWall.grid;
  const c0 = Math.max(0, Math.floor((x - r - PX.x) / s)), c1 = Math.min(cols - 1, Math.floor((x + r - PX.x) / s));
  const r0 = Math.max(0, Math.floor((y - r - PX.y) / s)), r1 = Math.min(rows - 1, Math.floor((y + r - PX.y) / s));
  let hit = false;
  for (let rr = r0; rr <= r1; rr++) for (let c = c0; c <= c1; c++) {
    const i = rr * cols + c, t = g[i];
    if (steelOnly ? t !== PX_STEEL : !pxSolid(t)) continue;
    const cx = PX.x + c * s, cy = PX.y + rr * s, dx = x - clamp(x, cx, cx + s), dy = y - clamp(y, cy, cy + s);
    if (dx * dx + dy * dy > r * r) continue;
    if (!out) return true;
    hit = true;
    out.push(i);
  }
  return hit;
}

// Fizik kancası (moveBall'un her alt adımında): tünel rehberliği, duvar çarpışması, oyma
const pxHits = [];
function pxBall(b, ox, oy, sdt) {
  if (b.tunCd > 0) b.tunCd -= sdt;
  if (b.tun) { pxGuide(b, sdt); if (b.tun) return; }
  const ci = pxCellAt(b.x, b.y);
  if (ci >= 0 && !b.decoy) {                               // modun "içi" (cep, oda, çerçeve): burada kırılan hücre zinciri tutuşturur
    const c = ci % pxWall.cols, r2 = (ci / pxWall.cols) | 0;
    if (pxInZone(c, r2)) b.tunnelUntil = Math.max(b.tunnelUntil || 0, state.time + 1.5);
  }
  if (ci >= 0 && pxWall.grid[ci] === PX_HOLLOW && !(b.tunCd > 0)) { pxEnter(b, pxWall.owner[ci] - 1); return; }
  pxHits.length = 0;
  if (!pxOverlap(b.x, b.y, b.r, false, pxHits)) return;
  const pierce = isFire() && !b.decoy, steelHit = pxHits.some(i => pxWall.grid[i] === PX_STEEL), bounce = steelHit || !pierce;
  let hx = false, hy = false, embedded = false;
  if (bounce) {                                       // eksen kararı oymadan önce verilir
    embedded = pxOverlap(ox, oy, b.r * 0.7, pierce, null);   // kara delik/daralan duvar içine soktuysa kilitlenmesin
    hx = pxOverlap(b.x, oy, b.r, pierce, null);
    hy = pxOverlap(ox, b.y, b.r, pierce, null);
  }
  if (!b.decoy) {
    const inside = b.tunnelUntil > state.time;        // tünelden yeni çıktı: içeriden oyuyor
    let broke = 0;
    for (const i of pxHits) {
      if (broke >= 4 || pxWall.grid[i] === PX_STEEL || !pxBreak(i)) continue;
      broke++;
      if (inside) {
        if (!pxWall.chained) { pxWall.chained = true; callout(tr("ZİNCİR REAKSİYON!"), "#4cc9f0"); sfx("boom"); addShake(6); pxIgnite(i, 14); addShock(b.x, b.y, "#4cc9f0"); if (pxWall.mode === "koridor" && typeof cr7Cheer === "function") cr7Cheer(1.4); }
        else pxIgnite(i, 5);
      }
    }
    if (steelHit && !broke && state.time - pxWall.clankAt > 0.06) { pxWall.clankAt = state.time; sfx("clank"); }
    if (broke >= 3 && pxWall.juice) addShake(1.2);          // çok hücreli vuruş: hafif sarsıntı (yıkım hissi)
  }
  if (!bounce || embedded) return;
  if (hx && !hy) { b.x = ox; b.dx = -b.dx; }
  else if (hy && !hx) { b.y = oy; b.dy = -b.dy; }
  else { b.x = ox; b.y = oy; b.dx = -b.dx; b.dy = -b.dy; }
  b.spin *= 0.5;
}
// Kolun ucunu geçti mi (> 0: geçti)
const pxPassed = (b, g) => (b.x - g.b[0]) * g.dx + (b.y - g.b[1]) * g.dy;
function pxEnter(b, k) {
  const tn = pxWall.tunnels[k];
  if (!tn) return;
  let s = 0;
  tn.segs.forEach((g, j) => { if (inSegRect(b.x, b.y, g.a, g.b)) s = j; });
  b.tun = { k, s };
  if (!pxWall.entered) { pxWall.entered = true; callout(tr("TÜNEL!"), "#c3ccd8"); }
  if (state.time - pxWall.enterSfxAt > 0.12) { pxWall.enterSfxAt = state.time; sfx("portal"); }
  if (particles.length < 300) spawnParticles(b.x - 8, b.y - 8, "#c3ccd8", 5, 16, 16);
}
// Boru gibi taşı: top kolun ortasına çekilir ve kol yönünde hızlanır; dönemeçte sonraki kola geçer
function pxGuide(b, sdt) {
  const tn = pxWall.tunnels[b.tun.k], ci = pxCellAt(b.x, b.y);
  if (!tn || ci < 0 || pxWall.grid[ci] !== PX_HOLLOW) { b.tun = null; return; }   // kara delik vb. dışarı attı
  let s = b.tun.s;
  while (s < tn.segs.length - 1 && pxPassed(b, tn.segs[s]) >= 0) s++;
  b.tun.s = s;
  const g = tn.segs[s];
  if (s === tn.segs.length - 1 && pxPassed(b, g) >= 0) { pxExit(b, g); return; }
  const lat = (b.x - g.a[0]) * g.px + (b.y - g.a[1]) * g.py, lim = Math.max(0, PX.half - b.r - 1);
  const nl = clamp(lat * Math.exp(-sdt * 14), -lim, lim);
  b.x += (nl - lat) * g.px;
  b.y += (nl - lat) * g.py;
  const m = Math.hypot(b.dx, b.dy) || mag();
  b.dx = g.dx * m;
  b.dy = g.dy * m;
  b.boost = Math.max(b.boost, 1.5);
  b.spin = 0;
}
function pxExit(b, g) {
  b.tun = null;
  b.tunCd = 0.5;                                      // çıkış ağzında yeniden yakalanmasın
  b.tunnelUntil = state.time + 2.5;
  const a = Math.atan2(g.dy, g.dx) + grnd(-0.5, 0.5), m = Math.hypot(b.dx, b.dy) || mag();
  b.dx = Math.cos(a) * m;
  b.dy = Math.sin(a) * m;
  b.boost = Math.max(b.boost, 1.7);
  if (particles.length < 300) spawnParticles(b.x - 10, b.y - 10, "#9fd3ff", 8, 20, 20);
}

function pxBreak(i) {
  const P = pxWall, t = P.grid[i];
  if (t !== PX_BLUE && t !== PX_BURN) return false;
  P.grid[i] = PX_EMPTY;
  P.left--;
  P.dirty.push(i);
  P.pend += 4 * (isFever() ? 2 : 1);
  if (P.mode === "ejder") P.ki = Math.min(1, P.ki + KI_PER_BRICK);
  if (++P.statAcc >= 20) { P.statAcc = 0; run.bricks++; track("bricks"); }   // 20 piksel = 1 tuğla (kariyer sayacı şişmesin)
  if (particles.length < 260 && Math.random() < (P.juice ? 1 : 0.5)) {   // yeni modlarda her kırılma parçacık saçar
spawnParticles(PX.x + (i % pxWall.cols) * pxWall.s, PX.y + ((i / pxWall.cols) | 0) * pxWall.s,
                   t === PX_BURN ? "#ff8c1a" : PX_COLORS()[P.tone[i]], t === PX_BURN || P.juice ? 3 : 2, pxWall.s, pxWall.s);   // kalite: kor rengi iz
  }
  if (state.time - P.sfxAt > 0.05) { P.sfxAt = state.time; sfx("brick", 1 + (P.left % 9)); }
  return true;
}
// Zincir reaksiyon: kırılan hücrenin komşuları tutuşur, kısa gecikmeyle kırılıp yayılır (çelik durdurur)
function pxIgnite(i, e) {
  const cols = pxWall.cols, g = pxWall.grid, c = i % cols;   // hücre sütunu (4 px'lik modlarda 189)
  for (const j of [i - cols, i + cols, c > 0 ? i - 1 : -1, c < cols - 1 ? i + 1 : -1]) {
    if (j < 0 || j >= g.length || g[j] !== PX_BLUE || (e < 4 && gameRandom() > 0.85)) continue;
    g[j] = PX_BURN;
    pxWall.burns.push({ i: j, t: state.time + grnd(0.03, 0.06), e: e - 1 });
  }
}

// Küp yakalandı: +3 üç top ekler, x3 her topu üçe katlar (en çok 300);
// koridorda ayrıca → yeşil ok yörünge kılavuzu ve ▲ ateş topu verir
function pxCatch(q) {
  const K = CUBE_KINDS[q.kind];
  addShake(3);
  run.powers++;
  if (q.kind === "plus") {
    for (let k = -1; k <= 1 && balls.length < STORM_MAX; k++) {
      const a = -Math.PI / 2 + k * 0.45;
      balls.push(Object.assign(newBall(false), { x: paddle.x + paddle.w / 2 + k * 14, y: paddle.y - 12, dx: Math.cos(a) * mag(), dy: Math.sin(a) * mag() }));
    }
  } else if (q.kind === "mul") {
    for (const s of balls.filter(b => !b.decoy && !b.stuck)) {
      const base = Math.atan2(s.dy, s.dx);
      for (const a of [-0.3, 0.3]) {
        if (balls.length >= STORM_MAX) break;
        balls.push(Object.assign(newBall(false), { x: s.x, y: s.y, dx: Math.cos(base + a) * mag(), dy: Math.sin(base + a) * mag(), tunnelUntil: s.tunnelUntil || 0 }));
      }
    }
  } else if (q.kind === "wide") {
    paddle.wideUntil = state.time + WIDE_TIME;
    addFloater(paddle.x + paddle.w / 2, paddle.y - 18, "↔ " + tr("GENİŞ") + "!", cubeColor(q));
    sfx("power");
  } else if (q.kind === "fire") {
    state.fireUntil = state.time + FX_TIME.fire;
    addFloater(paddle.x + paddle.w / 2, paddle.y - 18, "▲ " + tr("ATEŞ") + "!", cubeColor(q));
    sfx("fire");
  } else if (q.kind === "num") {
    addScore(100 * (q.n || 5));
    addFloater(paddle.x + paddle.w / 2, paddle.y - 18, "+" + 100 * (q.n || 5), cubeColor(q));
    sfx("coin");
  } else if (q.kind === "eksi") {
    state.miniUntil = Math.max(state.miniUntil, state.time + FX_TIME.mini);
    addFloater(paddle.x + paddle.w / 2, paddle.y - 18, "− " + tr("MİNİ") + "!", cubeColor(q));
    sfx("bad");
  } else if (q.kind === "yildiz") {
    if (state.lives < MAX_LIVES) { state.lives++; addFloater(paddle.x + paddle.w / 2, paddle.y - 18, "♥ +1", cubeColor(q)); }
    else { addScore(1000); addFloater(paddle.x + paddle.w / 2, paddle.y - 18, "+1000", cubeColor(q)); }
    sfx("heal");
  }
  if (pxWall.mode === "koridor" && typeof cr7Cheer === "function") cr7Cheer(1.6);
  const n = balls.length;
  pxWall.peak = Math.max(pxWall.peak, n);
  if (q.kind === "plus" || q.kind === "mul") addFloater(paddle.x + paddle.w / 2, paddle.y - 30, K.label + " → " + tr("{n} TOP", { n }), K.color);
  sfx("multi");
  addScore(50);
  if (!pxWall.storm && n >= STORM_AT) { pxWall.storm = true; callout(tr("🌪 TOP FIRTINASI!"), "#4cc9f0"); sfx("fever"); addShake(8); }
  else if (!pxWall.maxed && n >= STORM_MAX) { pxWall.maxed = true; callout(tr("300 TOP: MAKSİMUM!"), "#ffd60a"); sfx("fever"); }
}

function pxUpdate(dt) {
  const P = pxWall;
  if (!P.active) return;
  if (P.mode === "h") pxFoes(dt);
  if (P.mode === "ejder") pxKi();
  if (P.burns.length) {                               // zincir cephesi ilerler
    const due = [];
    P.burns = P.burns.filter(b => (b.t <= state.time ? (due.push(b), false) : true));
    for (const b of due) if (pxBreak(b.i) && b.e > 0) pxIgnite(b.i, b.e);
  }
  // Son %3 kalınca kalanların hepsi tutuşur: son kırıntıları kovalamak gerekmez
  if (!P.finale && state.mode === "playing" && P.left > 0 && P.left <= P.total * 0.03) {
    P.finale = true;
    callout(tr("FİNAL ZİNCİRİ!"), "#ffd60a");
    sfx("fever");
    for (let i = 0; i < P.grid.length; i++) if (P.grid[i] === PX_BLUE) { P.grid[i] = PX_BURN; P.burns.push({ i, t: state.time + grnd(0.05, 0.7), e: 0 }); }
  }
  for (const q of P.cubes) {
    q.pop = Math.max(0, q.pop - dt * 3);
    if (q.st === "idle") {
      if (state.mode !== "playing") continue;
      const hit = balls.find(b => !b.decoy && Math.abs(b.x - q.hx) < CUBE / 2 + b.r && Math.abs(b.y - q.hy) < CUBE / 2 + b.r);
      if (hit) {
        Object.assign(q, { st: "fall", x: q.hx, y: q.hy, vy: 40, rot: 0 });
        sfx("power");
        addFloater(q.hx, q.hy - 14, cubeLabel(q), cubeColor(q));
      }
    } else if (q.st === "fall") {
      q.vy = Math.min(q.vy + 520 * dt, 320);
      q.y += q.vy * dt;
      q.rot += dt * 5;
      const h = CUBE / 2;
      if (state.mode !== "playing") Object.assign(q, { st: "wait", at: state.time + 1 });
      else if (q.y + h >= paddle.y && q.y - h <= paddle.y + paddle.h && q.x + h >= paddle.x && q.x - h <= paddle.x + paddle.w) {
        pxCatch(q);
        Object.assign(q, { st: "wait", at: state.time + 3.5 });
      } else if (q.y > H + 20) Object.assign(q, { st: "wait", at: state.time + 2 });
    } else if (q.st === "wait" && state.time >= q.at) Object.assign(q, { st: "idle", pop: 1 });
  }
  P.peak = Math.max(P.peak, balls.length);
  if (P.pend && (state.time >= P.flushAt || P.left <= 0)) { addScore(P.pend); P.pend = 0; P.flushAt = state.time + 0.1; }
  if (P.left <= 0 && !P.burns.length) checkLevelDone();
}
// Bölüm bitti: kutlama, bonus, yıldız çanları. Koridorda toplar her yere saçılır ve CR7 kutlama yapar
function pxWin() {
  pxWall.won = true;
  if (pxWall.mode) { run.walls++; track("walls"); }   // piksel duvar kazanma sayacı (başarımlar)
  pxWall.wonAt = performance.now();
  state.callout = null;
  state.clearAt = state.time + 4.2;
  addScore(2500);
  for (let k = 0; k < 6; k++) spawnCoins(rnd(150, 650), rnd(140, 320), 18);
  for (let k = 0; k < 3; k++) tone("triangle", [784, 988, 1318][k], 0, 0.35, 0.2, 0.45 + k * 0.3);
  if (pxWall.mode) {
    if (pxWall.mode === "core") callout(tr("ALL CLEAR!"), "#ff9f1c");
    if (pxWall.mode === "koridor") {
      if (typeof cr7Cheer === "function") cr7Cheer(5);
      callout(tr("⚽ SIUUU!"), "#ffd60a");
    }
    for (let k = 0; k < 48 && balls.length < STORM_MAX; k++) {          // kazanma: toplar her yere saçılır
      const a = grnd(0, TAU), m2 = grnd(200, 460);
      balls.push(Object.assign(newBall(false), { x: W / 2 + grnd(-30, 30), y: H / 2 - 60, dx: Math.cos(a) * m2, dy: Math.sin(a) * m2 }));
    }
    pxWall.peak = Math.max(pxWall.peak, balls.length);
    addShake(6);
  }
}

// --- Çizim ---
function pxPaintCell(i) {
  const g = pxWall.g, s = pxWall.s, cols = pxWall.cols, rows = pxWall.rows, c = i % cols, r = (i / cols) | 0, x = c * s, y = r * s, t = pxWall.grid[i];
  g.clearRect(x, y, s, s);
  if (t === PX_BLUE || t === PX_BURN) {               // piksel tuğla: üstü/solu parlak, altı/sağı gölgeli (büyük hücrede tam bevel)
    g.fillStyle = PX_COLORS()[pxWall.tone[i]];
    g.fillRect(x + 0.5, y + 0.5, s - 1, s - 1);
    const openAbove = r > 0 && !pxSolid(g[i - cols]);
    const openBelow = r < rows - 1 && !pxSolid(g[i + cols]);
    g.fillStyle = openAbove ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.3)";   // AO: boşluğa bakan kenar daha belirgin
    g.fillRect(x + 0.5, y + 0.5, s - 1, 1);
    if (s >= 6) g.fillRect(x + 0.5, y + 0.5, 1, s - 1);
    g.fillStyle = openBelow ? "rgba(0,0,30,0.5)" : "rgba(0,0,30,0.32)";
    g.fillRect(x + 0.5, y + s - 1.5, s - 1, 1);
    if (s >= 6) g.fillRect(x + s - 1.5, y + 0.5, 1, s - 1);
  } else if (t === PX_STEEL) {                        // fırçalanmış çelik: kenarlarda pah
    const same = (dc, dr) => { const cc = c + dc, rr = r + dr; return cc >= 0 && cc < cols && rr >= 0 && rr < rows && pxWall.grid[rr * cols + cc] === PX_STEEL; };
    const sk = pxSteel();                           // gri; Ejder Arenası'nda beyaz
    g.fillStyle = sk.base[pxWall.tone[i] % 3];
    g.fillRect(x, y, s, s);
    if (!same(0, -1)) { g.fillStyle = sk.hi; g.fillRect(x, y, s, 1.5); }
    if (!same(0, 1)) { g.fillStyle = sk.lo; g.fillRect(x, y + s - 1.5, s, 1.5); }
    if (!same(-1, 0)) { g.fillStyle = sk.left; g.fillRect(x, y, 1.5, s); }
    if (!same(1, 0)) { g.fillStyle = sk.right; g.fillRect(x + s - 1.5, y, 1.5, s); }
    if ((c * 7 + r * 3) % 11 === 0) { g.fillStyle = sk.rivet; g.fillRect(x + 2, y + 2, 2, 2); }   // perçin
  } else if (t === PX_HOLLOW) {
    g.fillStyle = "rgba(6,10,22,0.82)";
    g.fillRect(x, y, s, s);
  }
}
const star5 = (x, y, R) => path(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.45 : R; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }), true);
function drawCube(x, y, q, rot, sc) {
  const K = CUBE_KINDS[q.kind], col = cubeColor(q), h = CUBE / 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(sc, sc);
  ctx.globalAlpha = 0.22 + 0.12 * Math.sin(state.time * 6);
  fillRR(-h - 4, -h - 4, CUBE + 8, CUBE + 8, 5, col);   // parıltı halesi
  ctx.globalAlpha = 1;
  if (K.shape === "circle") {                            // kapsül: dolgun daire + üst parlama (ok, eksi, sayı)
    circle(0, 0, h + 1, shade(col, -0.45));
    circle(0, 0, h - 0.5, col);
    fillRR(-h + 3, -h + 2, CUBE - 6, 4, 2, "rgba(255,255,255,0.45)");
    text(cubeLabel(q), 0, 3.5, "bold 9px monospace", dotColorFor(col));
  } else if (K.shape === "star") {                       // yıldız kapsülü
    star5(0, 1.5, h + 3);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = shade(col, -0.45);
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else {
    path([[-h, -h], [-h + 3, -h - 3], [h + 3, -h - 3], [h, -h]], true);
    ctx.fillStyle = shade(col, 0.45);
    ctx.fill();
    path([[h, -h], [h + 3, -h - 3], [h + 3, h - 3], [h, h]], true);
    ctx.fillStyle = shade(col, -0.3);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.fillRect(-h, -h, CUBE, CUBE);
    ctx.strokeStyle = shade(col, -0.45);
    ctx.lineWidth = 1;
    ctx.strokeRect(-h + 0.5, -h + 0.5, CUBE - 1, CUBE - 1);
    text(cubeLabel(q), 0, 3.5, "bold 9px monospace", "#2b1a00");
  }
  ctx.restore();
}
function drawPixelWall() {
  const P = pxWall;
  if (!P.active) return;
  if (P.mode === "ejder") pxEjderBack();          // yeşil kareli zemin ve kırmızı üst çizgi
  const ww = P.cols * P.s, wh = P.rows * P.s;
  if (!P.canvas) P.canvas = document.createElement("canvas");
  if (P.full) {                                       // bölüm başında bir kez tamamı, sonra yalnızca değişen hücreler
    P.canvas.width = ww * DPR;
    P.canvas.height = wh * DPR;
    P.g = P.canvas.getContext("2d");
    P.g.setTransform(DPR, 0, 0, DPR, 0, 0);
    for (let i = 0; i < P.grid.length; i++) pxPaintCell(i);
    P.full = false;
    P.dirty.length = 0;
  } else if (P.dirty.length) {
    for (const i of P.dirty) pxPaintCell(i);
    P.dirty.length = 0;
  }
  const reveal = clamp(state.buildFade / 3, 0, 1);    // bölüm başında yukarıdan aşağı belirir
  ctx.fillStyle = "rgba(0,0,0,0.20)";                 // cila: duvarın düşen gölgesi
  ctx.fillRect(PX.x + 2, PX.y + 4, ww, wh);
  const shg = ctx.createLinearGradient(0, PX.y + wh, 0, PX.y + wh + 16);
  shg.addColorStop(0, "rgba(0,0,0,0.26)");
  shg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = shg;
  ctx.fillRect(PX.x - 4, PX.y + wh, ww + 8, 16);
  ctx.save();
  ctx.beginPath();
  ctx.rect(PX.x - 2, PX.y - 2, ww + 4, wh * (1 - (1 - reveal) ** 3) + 4);
  ctx.clip();
  ctx.drawImage(P.canvas, PX.x, PX.y, ww, wh);
  // kalite: enerjiye göre ısıl gradyan (beyaz sıcak → sarı → turuncu) + hale
  for (const b of P.burns) if (P.grid[b.i] === PX_BURN) {
    const bx = PX.x + (b.i % P.cols) * P.s, by = PX.y + ((b.i / P.cols) | 0) * P.s;
    if (b.e >= 4) { ctx.fillStyle = "rgba(255,140,26,0.35)"; ctx.fillRect(bx - 2, by - 2, P.s + 4, P.s + 4); }
    const hot = b.e >= 9 ? "#fff7cc" : b.e >= 5 ? "#ffd166" : "#ff8c1a";
    ctx.fillStyle = calmFx() ? hot : (Math.sin(state.time * 40 + b.i) > 0 ? hot : "#ffffff");
    ctx.fillRect(bx, by, P.s - 0.5, P.s - 0.5);
  }
  ctx.restore();
  // Bekleyen küpler duvarın altında da olabilir: kesme dikdörtgeninin dışında çizilir (bölüm belirirken saydam)
  ctx.globalAlpha = reveal;
  for (const q of P.cubes) if (q.st === "idle") drawCube(q.hx, q.hy + Math.sin(state.time * 4 + q.ph) * 0.8, q, 0, q.pop > 0 ? Math.max(0.01, easeOutBack(1 - q.pop)) : 1);
  ctx.globalAlpha = 1;
  for (const q of P.cubes) if (q.st === "fall") drawCube(q.x, q.y, q, q.rot, 1);
  if (P.mode === "ejder") { pxGround(); pxDuel(); pxKiBar(); if (P.beam) pxBeam(); }   // zemin, dövüş, Ki barı, Kamehameha
  if (P.mode === "h") for (const f of P.foes) {
    const img = pxFoeSprite(f.kind * 2 + (Math.floor(f.t * 6) % 2)), fw = img.width / DPR, fh = img.height / DPR;
    ctx.drawImage(img, f.x - fw / 2, f.y + Math.sin(f.t * 3) * 8 - fh / 2, fw, fh);
  }
  if (P.storm && balls.length >= STORM_AT) {          // fırtına tonu
    ctx.fillStyle = `rgba(76,201,240,${0.05 + 0.03 * Math.sin(state.time * 5)})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (balls.length > 1) text("● " + tr("{n} TOP", { n: balls.length }), 20, pactNames() ? H - 30 : H - 12, "bold 12px monospace", balls.length >= STORM_AT ? "#4cc9f0" : T().dim, "left");
}
function drawPixelWin() {
  const t = (performance.now() - pxWall.wonAt) / 1000;
  overlay(0.25);
  drawCard(W / 2, H / 2, 540, 270);
  titleText(tr("Congratulations"), W / 2, H / 2 - 66, 40, "#ffd60a", T().accent, 500);
  titleText(tr("You win!"), W / 2, H / 2 - 20, 34, "#4cc9f0", "#ffffff", 500);
  for (let k = 0; k < 3; k++) {                       // yıldızlar sırayla zıplayarak dolar
    const sx = W / 2 + (k - 1) * 82, sy = H / 2 + 50 - (k === 1 ? 10 : 0), a = clamp((t - 0.35 - k * 0.3) / 0.35, 0, 1);
    star5(sx, sy, 30);
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fill();
    if (a <= 0) continue;
    ctx.save();
    ctx.translate(sx, sy);
    const sc = Math.max(0.01, easeOutBack(a));
    ctx.scale(sc, sc);
    ctx.rotate((1 - a) * 1.2);
    star5(0, 0, 30);
    ctx.fillStyle = lgrad(0, -30, 0, 30, ["#fff3b0", "#ffd60a", "#f4a300"]);
    ctx.fill();
    ctx.strokeStyle = "#b86e00";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }
  text(tr("+3000 · en çok {n} top", { n: pxWall.peak }), W / 2, H / 2 + 110, "bold 15px monospace", T().b2, "center", 500);
}
