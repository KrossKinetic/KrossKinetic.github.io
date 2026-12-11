function scene(canvas, night, small) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    z = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = w * z;
  canvas.height = h * z;
  const c = canvas.getContext("2d");
  c.scale(z, z);
  let seed = 462;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const f = small ? h * 0.72 : Math.min(w <= 760 ? 163 : 300, Math.max(184, w * 0.176)),
    sx = w * (small ? 0.68 : 0.57),
    sy = h - f * 0.77;
  function sky(y, b, colors) {
    let g = c.createLinearGradient(0, y, 0, b);
    colors.forEach(([i, col]) => g.addColorStop(i, col));
    c.fillStyle = g;
    c.fillRect(0, y, w, b - y);
  }
  function ellipse(x, y, a, b, col) {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, a, b, 0, 0, Math.PI * 2);
    c.fill();
  }
  function line(points, col, l = 1, fill = false) {
    c.beginPath();
    for (const p of points) c.lineTo(...p);
    c.strokeStyle = c.fillStyle = col;
    c.lineWidth = l;
    if (fill) c.fill();
    else c.stroke();
  }
  sky(
    0,
    h,
    night
      ? [
          [0, "#101933"],
          [0.56, "#202c50"],
          [1 - (f * 0.54) / h, "#7971a3"],
          [1, "#f8b399"],
        ]
      : [
          [0, "#b1d1e7"],
          [0.32, "#d7e7ef"],
          [1 - (f * 1.04) / h, "#fff2e3"],
          [1 - (f * 0.55) / h, "#ffca98"],
          [1, "#bcdcf4"],
        ],
  );
  const origin = canvas.getBoundingClientRect();
  const clear = small
    ? []
    : [...document.querySelectorAll(".profile,nav,.brand")].map((el) => el.getBoundingClientRect());
  if (night) {
    for (let i = 0; i < (w * h) / 910; i++) {
      let x = w * r(),
        y = r() * h,
        a = 0.24 + r() ** 4 * (small ? 1 : 1.5);
      c.globalAlpha = 0.28 + r() * 0.69;
      if (
        clear.some(
          (box) =>
            x + origin.left > box.left - 10 &&
            x + origin.left < box.right + 10 &&
            y + origin.top > box.top - 9 &&
            y + origin.top < box.bottom + 9,
        )
      )
        c.globalAlpha *= 0.075;
      ellipse(x, y, a, a, "white");
      if (a > 1.49) {
        line(
          [
            [x - 4, y],
            [x + 4, y],
          ],
          "white",
        );
        line(
          [
            [x, y - 5],
            [x, y + 5],
          ],
          "white",
        );
      }
    }
    c.globalAlpha = 1;
    if (small)
      for (let i = 0; i < 2000; i++) {
        let y = r() * h,
          x = 0.68 * w - y * 0.94 + (r() + r() + r() - 1.5) * 110;
        ellipse(x, y, r(), 0.6, "#fffee63a");
      }
  }
  seed = 837;
  const rad = f * 0.108;
  const glow = c.createRadialGradient(sx, sy, 0, sx, sy, rad * 6);
  glow.addColorStop(0, night ? "#cec8ff88" : "#fff6b5");
  glow.addColorStop(1, "#ffdc9b00");
  c.fillStyle = glow;
  c.fillRect(0, 0, w, h);
  ellipse(sx, sy, rad, rad, night ? "#fffceb" : "#fffde6");
  for (let i = 0; i < 42; i++) {
    const x = w * r(),
      y = h - f * (0.62 + r() * 0.45),
      a = f * (0.04 + 0.46 * r());
    for (let j = 0; j < 9; j++)
      ellipse(
        x + (r() - 0.5) * a,
        y + r() * f * 0.028,
        a * r(),
        f * (0.002 + r() * 0.01),
        night ? "#9d9ec911" : "#fffaf32e",
      );
  }
  const pal = (day, dark) => (night ? dark : day);
  function hill(height, color, texture, scale) {
    let points = [[0, h]],
      tops = [];
    for (let x = 0; x <= w; x++) {
      const y = h - height(x / w) * f + ((Math.sin(x / 15) + 0.7 * Math.sin(x / 6) + r() * 1.4) * f) / 205;
      points.push([x, y]);
      tops.push(y);
    }
    points.push([w, h]);
    line(points, color, 1, true);
    if (!texture) return;
    for (let j = 0; j < w * 4; j++) {
      const x = Math.floor(r() * w),
        y = tops[x] + r() * f * 0.19;
      const a = (0.25 + r()) * scale;
      const patch = (Math.sin(x / 32 + y / 14) + Math.cos(x / 13 - y / 20) + r() * 1.9) / 6 + 0.34;
      const tint = texture[Math.max(0, Math.min(texture.length - 1, Math.floor(patch * texture.length)))];
      ellipse(x, y, a, a * (0.64 + 0.5 * r()), tint);
      if (!night && r() < 0.5) ellipse(x - a * 0.22, y - a * 0.72, a * 0.64, a * 0.29, "#ffe3aa38");
    }
  }
  const peak = (t, k, size) => Math.exp(-(((t - k) / size) ** 2));
  hill(
    (t) => 0.647 + 0.063 * Math.cos(5 * Math.PI * t) + 0.07 * peak(t, 0.77, 0.08) + 0.04 * Math.sin(t * 19),
    pal("#98afc7", "#555a84"),
  );
  hill(
    (t) => 0.53 + 0.085 * Math.sin(11 * t) + 0.06 * Math.cos(25 * t) + 0.11 * peak(t, 0.74, 0.15),
    pal("#7f91ac", "#474e78"),
    [pal("#9b98ad66", "#39436899"), pal("#56779a66", "#525a8899"), pal("#dda09066", "#56537466")],
    2.2,
  );
  hill(
    (t) => 0.4 + 0.095 * Math.cos(11 * t) + 0.082 * peak(t, 0.12, 0.16) + 0.068 * Math.sin(17 * t),
    pal("#7b7c91", "#353b62"),
    night
      ? ["#272e5088", "#51567899", "#48466966"]
      : ["#546983cc", "#5f7590cc", "#90828ac9", "#ba7e70bb", "#e49670bb"],
    3.9,
  );
  const pine = pal("#243849", "#0e1427");
  const rust = pal("#b65642", "#343961");
  const amber = pal("#dd7748", "#484670");
  const ochre = pal("#ec995d", "#484670");
  // Place the building between the middle ridge and the foreground canopy.
  // All dimensions below are in the same local drawing coordinates in both themes.
  function drawDataCenter() {
    const scale = Math.min(w * 0.24, f * 0.65) / 158;
    c.save();
    c.translate(w * 0.405, h - f * 0.27);
    c.scale(scale, scale);
    const wall = pal("#e3cbab", "#555d74");
    const edge = pal("#fff0ca", "#8590a5");
    const shadow = pal("#6b747a", "#242d49");
    const rect = (x, y, width, height, fill) => {
      c.fillStyle = fill;
      c.fillRect(x, y, width, height);
    };

    // Recessed server bays with louvered screens and tiny interior lights.
    rect(-78, -26, 153, 49, shadow);
    rect(-73, -25, 35, 43, wall);
    for (let x = -70; x < -40; x += 4) rect(x, -22, 2, 32, shadow);
    rect(-46, -39, 102, 64, wall);
    rect(-43, -34, 96, 46, pal("#536777", "#182139"));
    for (let i = 0; i < 10; i++) {
      const x = -42 + i * 9.5;
      rect(x, -32, 7, 37, pal("#273e50", "#0f2036"));
      for (let j = 0; j < 9; j++) {
        rect(x + 1, -31 + j * 4, 5, 1, pal("#577888", "#35536b"));
        if ((i + j * 3) % 5 < 2) rect(x + 1, -31 + j * 4, 2, 1.4, night ? "#8ef3e1" : "#aed3cf");
      }
      if (i % 2) rect(x + 7, -34, 2.5, 50, edge);
    }
    rect(56, -38, 21, 54, shadow);
    for (let y = -34; y < 12; y += 4) rect(57, y, 18, 1.6, pal("#95a2a2", "#39445b"));
    rect(-45, -36, 100, 1.6, pal("#eed9ad", "#ffd39a"));

    // A planted terrace wraps around three banks of photovoltaic panels.
    rect(-80, -29, 35, 4, edge);
    rect(-81, -32, 35, 4, rust);
    rect(-48, -42, 127, 4, edge);
    rect(-48, -47, 127, 6, rust);
    for (let i = 0; i < 3; i++) {
      const x = -33 + 31 * i;
      const y = -45;
      line(
        [
          [x, y],
          [x + 5, y - 12],
          [x + 33, y - 12],
          [x + 28, y],
        ],
        pal("#294d75", "#1c3350"),
        1,
        true,
      );
      const grid = pal("#bed6e2", "#7196b6");
      for (let k = 0; k <= 4; k++)
        line(
          [
            [x + 7 * k, y],
            [x + 5 + 7 * k, y - 12],
          ],
          grid,
          0.9,
        );
      for (let k = 0; k <= 2; k++)
        line(
          [
            [x + 2.5 * k, y - 6 * k],
            [x + 28 + 2.5 * k, y - 6 * k],
          ],
          grid,
          0.9,
        );
    }
    // Keep the rest of the forest unchanged when adding trees to the terrace.
    const forestSeed = seed;
    fir(-73, -30, 22, pine);
    fir(-66, -30, 14, rust);
    fir(-59, -30, 18, pine);
    fir(-42, -44, 12, amber);
    fir(66, -44, 19, pine);
    fir(73, -44, 13, rust);
    for (let x = -80; x < 78; x += 3) {
      const y = x < -47 ? -31 : -44;
      ellipse(x, y, 3, 1.5 + r() * 2, r() < 0.5 ? rust : amber);
      if (r() < 0.55) ellipse(x, y - 1.6, 2, 1, ochre);
    }
    fir(-85, 6, 38, pine);
    fir(-75, 7, 27, amber);
    fir(-63, 9, 23, rust);
    fir(89, 4, 31, rust);
    fir(81, 5, 42, pine);
    fir(73, 4, 29, amber);
    fir(67, 5, 22, pine);
    seed = forestSeed;
    c.restore();
  }
  if (!small) drawDataCenter();
  hill(
    (t) => 0.274 + 0.165 * peak(t, 0.18, 0.18) + 0.274 * peak(t, 0.98, 0.245) - 0.07 * peak(t, 0.51, 0.07),
    pal("#414f69", "#232848"),
    night ? ["#25294a", "#343961", "#484670"] : ["#344964", "#505675", "#875a61", rust, amber, ochre],
    5,
  );
  // The illustrated hills turn into a sampled surface on the right.
  if (!small) {
    const columns = w < 700 ? 19 : 34,
      rows = 12;
    const mesh = [];
    const point = (u, v) => {
      const t = 0.555 + 0.48 * u + 0.042 * v * (u - 0.55);
      const elevation =
        0.58 +
        0.34 * peak(t, 0.78 + 0.035 * v, 0.083 + 0.035 * v) +
        0.06 * Math.sin(23 * t + v * 1.65) -
        v * 0.69;
      return [t * w, h - elevation * f];
    };
    c.save();
    for (let j = 0; j <= rows; j++) {
      const v = j / rows;
      const row = [];
      for (let i = 0; i <= columns; i++) {
        const u = i / columns;
        const p = point(u, v);
        row.push(p);
        if (!j || !i) continue;
        const a = row[i - 1],
          b = mesh[j - 1][i],
          d = mesh[j - 1][i - 1];
        c.globalAlpha = Math.min(1, u * 5) * (1 - v * 0.88);
        line([d, b, p, a], pal("#23639233", "#6cd1fc20"), 1, true);
        line([a, p, b], pal("#173665bf", "#b8eaffcb"), 0.9);
        if (j === 1) line([d, b], pal("#173665a8", "#b8eaffb0"), 1.2);
        if ((j + i) % 2 === 0) line([d, p], pal("#12407680", "#a4e8ff94"), 0.8);
        if (!(i % 3 || (j - 1) % 3)) ellipse(d[0], d[1], 2.1, 2.1, pal("#184272", "#ffe6ac"));
      }
      mesh.push(row);
    }
    c.restore();
  }

  const lake = h - f * 0.207;
  c.beginPath();
  c.moveTo(0.15 * w, lake);
  c.bezierCurveTo(w * 0.42, lake + f * 0.04, w * 0.59, lake - f * 0.062, w * 0.88, lake);
  c.lineTo(0.81 * w, h);
  c.lineTo(w * 0.22, h);
  c.closePath();
  c.save();
  c.clip();
  sky(
    lake - f * 0.04,
    h,
    night
      ? [
          [0, "#978497"],
          [1, "#474676"],
        ]
      : [
          [0, "#f8c698"],
          [0.45, "#e1ccd2"],
          [1, "#648499"],
        ],
  );
  for (let i = 0; i < w; i++)
    ellipse(w * (0.15 + 0.7 * r()), lake + (r() - 0.15) * f * 0.24, r() * f * 0.083, 0.55, "#fff3ec55");
  for (let j = 0; j < 100; j++)
    ellipse(
      sx + (r() - 0.5) * f * 0.135,
      lake + (r() - 0.15) * f * 0.24,
      r() * f * 0.053,
      r(),
      night ? "#fcf3fcaa" : "#fffdbca8",
    );
  c.restore();
  const left = (t) =>
    0.121 + 0.233 * peak(t, 0.008, 0.27) + 0.068 * peak(t, 0.29, 0.118) - 0.3 * peak(t, 0.74, 0.185);
  hill(
    left,
    pal("#734957", "#1b223e"),
    night ? ["#181e38", "#1d2843", "#292e4b"] : ["#294052", "#594054", "#843c36", "#b95638", "#ee9657"],
    6,
  );
  // Sunlit switchbacks winding down to the water.
  c.save();
  c.scale(w / 1000, f / 250);
  c.translate(0, (h * 250) / f);
  c.beginPath();
  c.moveTo(248, -63);
  c.bezierCurveTo(242, -47, 358, -52, 339, -39);
  c.bezierCurveTo(315, -28, 251, -28, 283, -17);
  c.bezierCurveTo(324, -4, 379, -21, 421, 10);
  c.bezierCurveTo(381, -11, 310, -1, 276, -14);
  c.bezierCurveTo(245, -28, 307, -29, 336, -40);
  c.bezierCurveTo(352, -51, 241, -46, 248, -63);
  c.fillStyle = pal("#ffda9d", "#8782a4");
  c.fill();
  c.restore();
  const front = (t) =>
    0.035 + 0.28 * peak(t, 0.971, 0.16) + 0.235 * peak(t, 0.035, 0.15) - 0.09 * peak(t, 0.52, 0.23);
  hill(
    front,
    pal("#334453", "#12192c"),
    night ? ["#101831", "#1c2339", "#222744"] : ["#1d3440", "#294151", "#573445", "#953931", "#d26235"],
    6.6,
  );
  function fir(x, y, size, col) {
    line(
      [
        [x, y],
        [x, y - size],
      ],
      col,
      Math.max(0.9, size / 50),
    );
    for (let i = 0; i < 28; i++) {
      const t = i / 28,
        dx = size * (0.016 + 0.18 * t) * (0.6 + 0.45 * r()),
        start = y - size * (1 - 0.79 * t);
      for (let side of [-1, 1])
        line(
          [
            [x, start],
            [x + dx * side, start + dx * 0.82],
            [x, start + dx * 0.52 + size * 0.05],
          ],
          col,
          1,
          true,
        );
    }
  }
  for (let i = 0; i < Math.ceil(w * 0.08); i++) {
    const tx = r() ** 2 * 0.24,
      t = i % 2 ? 1 - tx : tx;
    fir(w * t, h - f * front(t) + f * 0.108, f * (0.1 + 0.35 * r()) * (1 - tx * 3), pine);
  }
  if (small) {
    seed = 8872;
    for (let j = 0; j < 6; j++) {
      const x = w * 0.21 + f * (r() - 0.5) * 0.49,
        y = h - f * (0.76 + 0.17 * r()),
        s = (0.018 + r() * 0.021) * f;
      c.beginPath();
      c.moveTo(x - s, y);
      c.quadraticCurveTo(x - s * 0.36, y - s * 0.09, x, y + s * 0.49);
      c.quadraticCurveTo(x + s * 0.1, y, x + s, y - s * 0.22);
      c.strokeStyle = pal("#36475b", "#19213c");
      c.lineWidth = 1.4;
      c.stroke();
    }
  }
  const im = c.getImageData(0, 0, canvas.width, canvas.height),
    d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    const l = (r() - 0.5) * 14;
    d[i] += l;
    d[i + 1] += l;
    d[i + 2] += l;
  }
  c.putImageData(im, 0, 0);
}

// Pre-render the two skies so changing the time of day only animates opacity.
const ridge = document.getElementById("ridge");
const nightRidge = document.getElementById("night-ridge");
const stars = document.getElementById("stars");
const landscapeObserver = new ResizeObserver((entries) => {
  for (const { target } of entries) {
    if (target.clientWidth && target.clientHeight) scene(target, target !== ridge, target === stars);
  }
});
for (const canvas of [ridge, nightRidge, stars]) landscapeObserver.observe(canvas);
