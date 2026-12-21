let W,
  H,
  D,
  zoom,
  layer,
  zoneId = 0,
  cam = point(800, 550),
  dust = [],
  school = []
const palettes = [
  ["#affff0", "#12cddd", "#0980b7", "#104180", "#082f6e", "#4bfadd", "#ff8074"],
  ["#ffc78d", "#c65dcc", "#6334ae", "#231965", "#100d23", "#c989da", "#ff845c"],
  ["#79fded", "#1376be", "#153a94", "#091950", "#060f23", "#3890c7", "#9797ff"],
  ["#ffdd8b", "#ec7042", "#ac3359", "#481f50", "#3e1746", "#ffba43", "#f45436"],
  ["#abffdc", "#18b8b2", "#2644a4", "#132556", "#152b6e", "#8effd9", "#c5a5ff"],
  ["#fff095", "#f59735", "#ae3257", "#482269", "#261650", "#f89851", "#ed6688"],
]
const gradient = (grad, ...colors) => {
  colors.forEach((v, i) => grad.addColorStop(i / (colors.length - 1), v))
  return grad
}
function oval(x, y, w, h, color, angle = 0, ctx = c) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(x, y, w, h, angle, 0, tau)
  ctx.fill()
}
function dot(x, y, s, color) {
  oval(x, y, s, s, color)
}
function haze(x, y, size, col, ctx = c) {
  const f = ctx.createRadialGradient(x, y, 0, x, y, size)
  f.addColorStop(0, col)
  f.addColorStop(1, col.slice(0, 7) + "00")
  ctx.fillStyle = f
  ctx.fillRect(x - size, y - size, size * 2, size * 2)
}
function path(points, col, width, ctx = c) {
  ctx.beginPath()
  for (let [x, y] of points) ctx.lineTo(x, y)
  if (width) {
    ctx.lineWidth = width
    ctx.strokeStyle = col
    ctx.stroke()
  } else {
    ctx.fillStyle = col
    ctx.fill()
  }
}
function arc(x, y, s, color, w = 2, end = tau, start = 0) {
  c.beginPath()
  c.arc(x, y, s, start, end)
  c.strokeStyle = color
  c.lineWidth = w
  c.stroke()
}
function resize() {
  W = innerWidth
  H = innerHeight
  D = min(devicePixelRatio, 2, Math.sqrt(2700000 / (W * H)))
  canvas.width = W * D
  canvas.height = H * D
  c.setTransform(D, 0, 0, D, 0, 0)
  c.lineCap = "round"
  zoom = clamp(min(W / 910, H / 675), 0.62, 1.58)
  if (W < 620 && W < H) zoom = clamp(W / 545, 0.58, 0.95)
  setSea(zoneId)
  if (mode === "menu") {
    ocean(!active)
    if (active) drawScene(0)
    else titleArt()
  }
}
// Each Blender cell has a transparent margin around the object.
function gardenArt(ctx, index, x, y, size) {
  if (!garden.naturalWidth) return
  const side = size * 2
  ctx.drawImage(garden, (index % 4) * 384, floor(index / 4) * 384, 384, 384, x - size, y - size, side, side)
}
function setSea(id) {
  zoneId = id
  const colors = palettes[id],
    x = W * (W < H ? 0.58 : 0.74)
  let seed = 127 + id,
    f = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  layer = document.createElement("canvas")
  layer.width = canvas.width
  layer.height = canvas.height
  const b = layer.getContext("2d")
  b.scale(D, D)
  b.lineCap = "round"
  b.fillStyle = gradient(
    b.createRadialGradient(x, -0.1 * H, 0, x, 0, max(H * 1.1, W * 0.82)),
    ...colors.slice(0, 4),
  )
  b.fillRect(0, 0, W, H)
  for (let i = 0; i < 130; i++) {
    let a = x + (f() - 0.5) * W * 0.73,
      d = a + (a - x) * 1.6 - H * 0.49
    path(
      [
        [a, 0],
        [a + f() * 30, 0],
        [d + f() * 116, H],
        [d, H],
      ],
      gradient(b.createLinearGradient(0, 0, 0, H), "#e0fff90c", "#bdffed00"),
      0,
      b,
    )
  }
  for (let i = 0; i < 1250; i++) {
    let y = f() ** 3 * H * 0.155,
      u = f() * W
    oval(
      u,
      y,
      W * f() * 0.047,
      0.3 + f() * 2,
      f() < 0.58 ? "#dffffa0c" : "#092e420b",
      0.06 * cos(u * 0.023),
      b,
    )
  }
  function fan(x, y, h, a, k, col) {
    const u = x + h * sin(a),
      v = y - h * cos(a)
    b.beginPath()
    b.moveTo(x, y)
    b.quadraticCurveTo(x, y - h * 0.51, u, v)
    b.lineWidth = 0.55 + k * h * 0.025
    b.strokeStyle = col
    b.stroke()
    if (k > 0)
      for (let side of [-1, 1])
        fan(u, v, h * (0.58 + 0.29 * f()), 0.82 * a + side * (0.14 + f() * 0.84), k - 1, col)
    else if (f() < 0.35) oval(u, v, 1, 1, col, 0, b)
  }
  function kelp(x, y, h, col) {
    let u = x
    for (let j = 0; j < 12; j++) {
      let v = y - (h * j) / 12,
        w = x + sin(j * 0.51 + x) * h * 0.09
      path(
        [
          [u, v + h / 12],
          [w, v],
        ],
        col,
        1.8,
        b,
      )
      oval(w + (j % 2 ? 1 : -1) * h * 0.04, v - h * 0.04, h * 0.019, h * 0.084, col, j % 2 ? 0.62 : -0.62, b)
      u = w
    }
  }
  // Paint landmarks once per habitat or resize, outside the animation loop.
  if (id === 3) {
    for (let i = 0; i < 16; i++) {
      const u = W * i / 15, v = H * (0.32 + f() * 0.39), w = W / 19
      path([[u-w,H],[u-w,v],[u,v-w/3],[u+w,v],[u+w,H]],"#58204564",0,b)
      path([[u-w,v],[u,v+w/3],[u,H],[u-w,H]],"#43154563",0,b)
      path([[u-w,v],[u,v+w/3],[u+w,v],[u,v-w/3]],"#ffa0597a",0,b)
      path([[u,v+w/3],[u,v+56],[u-w/3,v+77],[u-w/3,H]],"#ff924866",3,b)
      haze(u,v,95,"#ff934636",b)
    }
  } else if (id === 4) {
    for (let j = 0; j < 3; j++) {
      const light = gradient(b.createLinearGradient(0,0,0,H*0.49),"#94fbe800","#80faff33","#ba8cff00")
      for (let u = -50; u < W; u += 3) {
        const v = H * (0.24 + j*0.09 + 0.1*sin(6*u/W+j*2) + 0.03*sin(14*u/W))
        path([[u+48,0],[u,v]],light,2+2*f(),b)
        path([[u,v],[u+2,v]],j===1?"#9effed47":"#a8bfff45",3,b)
      }
    }
  } else if (id === 5) {
    const y = H*0.29, radius = min(W,H)*0.145
    haze(x,y,radius*2.7,"#ffed97aa",b)
    oval(x,y,radius,radius,"#933064a8",0,b)
    for (const scale of [1,1.12,1.55]) {
      b.beginPath()
      b.arc(x,y,radius*scale,0,tau)
      b.lineWidth = scale === 1 ? 5 : 1.5
      b.strokeStyle = "#ffeda688"
      b.stroke()
    }
    for (let i = 0; i < 32; i++) {
      const a = i*tau/32
      const ray = (angle,n) => [x+cos(angle)*radius*n,y+sin(angle)*radius*n]
      path([ray(a-.042,1.15),ray(a,i%4?1.39:1.88),ray(a+.042,1.15)],"#ffe69188",0,b)
    }
  }
  // Distant stone vaults in the rift, black smokers below the light line.
  if (id === 1) {
    for (let i = 0; i < 5; i++) {
      const ax = (i - 0.2) * W * 0.28,
        ay = H * (0.4 + 0.12 * sin(i * 7)),
        radius = W * 0.118
      b.strokeStyle = "#25153966"
      b.lineWidth = W * 0.052
      b.beginPath()
      b.moveTo(ax - radius, H)
      b.lineTo(ax - radius, ay)
      b.ellipse(ax, ay, radius, H * 0.18, 0, PI, tau)
      b.lineTo(ax + radius, H)
      b.stroke()
      for (let j = 0; j < 20; j++) {
        const a = PI + (PI * j) / 20
        fan(ax + cos(a) * radius, ay + sin(a) * H * 0.18, H * 0.028, sin(i + j), 3, "#2b153966")
      }
    }
  } else if (id === 2) {
    for (let i = 0; i < 14; i++) {
      const ax = (W * (i + 0.3)) / 14,
        ay = H * (0.64 + 0.16 * sin(i * 5)),
        w = H * (0.014 + 0.021 * f())
      path(
        [
          [ax - w * 3, H],
          [ax - w, ay],
          [ax + w, ay],
          [ax + w * 2, H],
        ],
        "#081332aa",
        0,
        b,
      )
      oval(ax, ay, w, w * 0.24, "#609aff66", 0, b)
      for (let j = 0; j < 13; j++)
        haze(ax + sin(j * 0.8) * w, ay - j * w * 0.57, w * (1 + j * 0.16), "#6badee1a", b)
    }
  }
  for (let j = 0; j < 4; j++) {
    const col = [colors[2] + "75", colors[3] + "9a", colors[4], "#020f1c"][j]
    for (let i = 0; i < W / 3 + 32; i++) {
      let a = i * 3 - 45,
        n = Math.abs(a / W - 0.54) * 2,
        y =
          H *
          (0.88 +
            j * 0.065 -
            n ** 2 * (0.53 - j * 0.065) +
            0.047 * cos(a * 0.013 + j * 3) +
            0.025 * sin(a * 0.037) +
            f() * 0.035)
      let h = min(H, W * 0.95) * (0.012 + f() * 0.038) * (0.6 + n)
      b.fillStyle = col
      b.fillRect(a - 5, y, 18, H)
      oval(a, y, h, h * 0.73, col, 0, b)
      if (f() < 0.075) fan(a, y, h * (1 + f()), f() * 1.5 - 0.75, 4, col)
      if (f() < 0.115) kelp(a, y, h * (1 + f() * 3), col)
      if (j === 2 && f() < 0.048) {
        haze(a, y - h, 42, colors[5] + "44", b)
        fan(a, y, h, f() - 0.5, 5, colors[5] + "9b")
      }
      if (j === 3 && f() < 0.1) {
        fan(a, y, h * 0.89, f() - 0.5, 5, colors[6] + "c9")
      }
    }
  }
  for (let i = 0; i < 180; i++) {
    let a = f() * W,
      y = H * (1.15 - (a / W - 0.5) ** 2 * 1.65 - f() * 0.18)
    if (y > H) continue
    haze(a, y, 13, colors[5] + "6a", b)
    oval(a, y, 0.8 + f() * 2, 1.7, colors[5], 0, b)
  }
  // Bake sea gardens into the parallax layer, leaving open water in the center.
  for (let j = 0; j < 2; j++) {
    b.globalAlpha = j ? 1 : 0.50
    for (let i = 0; i < 13; i++) {
      const u = i / 12
      const size = min(W * 0.32, H * 0.235) * (0.62 + f() * 0.55)
      const y = H * (0.94 + 0.055 * j - 0.21 * (2 * u - 1) ** 2 + f() * 0.09)
      b.save()
      b.translate(u * W, y)
      b.rotate((0.5 - u) * 0.65 + f() * 0.34 - 0.17)
      gardenArt(b, 6 + [0, 1, 3, 2, id % 4][(i + 2 * id + j) % 5], 0, 0, size)
      b.restore()
    }
  }
  b.globalAlpha = 1
  dust = Array.from({ length: Math.floor(min(430, (W * H) / 3000 + 95)) }, () => [
    f() * W,
    f() * H,
    0.35 + f() ** 4 * 2.7,
    f() * tau,
  ])
  school = Array.from({ length: 53 }, () => [f(), f(), 2 + f() * 10])
}
function ocean(title) {
  const px = title || soft ? 0 : (cam.x - hub.x) * 0.028
  const py = title || soft ? 0 : (cam.y - hub.y) * 0.028
  if (title || soft) c.drawImage(layer, 0, 0, W, H)
  else c.drawImage(layer, -24 - px, -16 - py, W + 48, H + 32)
  if (zoneId === 2) {
    for (let i = 0; i < 60; i++) {
      const a = (W * ((i % 14) + 0.3)) / 14 + sin(t * 0.6 + i) * 8
      const u = (t * 0.095 + i * 0.373) % 1
      arc(a, H * (0.64 + 0.16 * sin((i % 14) * 5) - u * 0.3), 1 + 2 * u, "#a4cbfe33", 1)
    }
  }
  for (let [x, y, s] of school) {
    let a = ((x * W + t * 15) % (W + 180)) - 55,
      b = H * (0.31 + 0.087 * sin((a / W) * 7 + t * 0.18) + y * 0.14) + 4 * sin(t * 1.5 + x * 18)
    oval(a, b, s, s * 0.34, "#001c3280")
    path(
      [
        [a - s * 0.66, b],
        [a - s * 1.6, b - s * 0.56],
        [a - s * 1.48, b + s * 0.48],
      ],
      "#001c3280",
    )
  }
  if (title) {
    const tall = W <= 620 && W < H
    c.fillStyle = gradient(
      tall ? c.createLinearGradient(0, H * 0.25, 0, H * 0.76) : c.createLinearGradient(0, 0, W * 0.78, 0),
      "#021222" + (tall ? "00" : "dc"),
      "#042653" + (tall ? "cc" : "ad"),
      "#031424" + (tall ? "ed" : "00"),
    )
  } else c.fillStyle = "#051c443f"
  c.fillRect(0, 0, W, H)
  for (let [x, y, s, a] of dust) {
    c.globalAlpha = 0.43 + 0.31 * sin(a + t)
    dot(
      (((x + 16 * sin(t * 0.4 + a) - cam.x * s * 0.09) % W) + W) % W,
      (((y - t * s * 4 - cam.y * s * 0.09) % H) + H) % H,
      s,
      "#bffff0",
    )
  }
  c.globalAlpha = 1
}
function medusa(x, y, h, angle, phase = 0) {
  if (!sprite.naturalWidth) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  const i = floor((t * 0.86 + phase) * 16) % 16
  c.drawImage(sprite, (i % 4) * 512, floor(i / 4) * 640, 512, 640, -h * 0.4, -h * 0.31, h * 0.8, h)
  c.restore()
}
function titleArt() {
  const tall = W <= 620 && W < H,
    h = tall ? min(W * 0.95, H * 0.45) : min(W * 0.47, H * 0.78)
  const x = W * (tall ? 0.51 : 0.748) + h * 0.017 * sin(t * 0.63),
    y = H * (tall ? 0.155 : 0.32) + h * 0.021 * cos(t * 1.3)
  c.globalAlpha = 0.93
  medusa(x + h * 0.41, y + h * 0.38, h * 0.23, 0.33, 0.2)
  medusa(x - h * 0.4, y - h * 0.09, h * 0.16, -0.33, 0.6)
  c.globalAlpha = 1
  haze(x, y, h * 0.41, "#ffa4b739")
  medusa(x, y, h, 0.22 + sin(t * 0.7) * 0.09)
  for (let i = 0; i < 18; i++) {
    let u = x + sin(i * 37 + t * 0.3) * h * 0.38,
      v = y + h * (0.76 - ((i * 0.19 + t * 0.04) % 1))
    arc(u, v, 1 + (i % 5), "#dcfff660", 0.8)
    arc(u, v, 1 + (i % 5), "#ffffffaa", 1, 5, 3.8)
  }
}
function ray(p, size, col) {
  c.save()
  c.translate(p.x, p.y)
  c.scale(size / 50, size / 50)
  for (let s of [-1, 1]) {
    c.save()
    c.scale(1, s)
    c.fillStyle = col
    c.beginPath()
    c.moveTo(29, 0)
    c.bezierCurveTo(24, 22, -5, 24, -19, 52 + 8 * sin(t * 4))
    c.quadraticCurveTo(-16, 14, -31, -1)
    c.fill()
    for (let j = 0; j < 5; j++) oval(12 - j * 5, 9 + j * 4, 2, 1.3, "#083246")
    c.restore()
  }
  path(
    [
      [-15, 0],
      [-52, 2],
      [-84, sin(t * 5) * 8],
    ],
    col,
    3,
  )
  oval(16, 0, 14, 9, col)
  dot(21, 0, 4, "#102442")
  c.restore()
}
function predator(e) {
  const s = e.size,
    id = e.boss ? g.stage : e.type
  c.save()
  c.translate(e.x, e.y)
  c.rotate(e.angle)
  const size = s * [3.58,4.1,3.58,3,3.65,3.2][id]
  const atlas = id >= 3 ? deepAtlas : guardians
  if (atlas.naturalWidth) {
    let frame = floor((t * 13 + id * 3) % 12)
    c.drawImage(atlas, 320 * frame, 320 * (id % 3), 320, 320, -size / 2, -size / 2, size, size)
  } else dot(0, 0, s, "#ff8360")
  if (e.flash > 0) arc(0, 0, s * 1.12, "#ffead9aa", 2.2)
  c.restore()
  if (
    (e.boss ? e.charge : e.type === 1 ? e.fire : 10) > 0 &&
    (e.boss ? e.charge : e.fire) < (e.boss ? 1 : 0.68)
  ) {
    let p = polar(e, e.angle, e.boss ? [415,415,415,258,471,332][g.stage] : 146)
    path(
      [
        [e.x, e.y],
        [p.x, p.y],
      ],
      "#ff735531",
      e.size * 1.75,
    )
    path(
      [
        [e.x, e.y],
        [p.x, p.y],
      ],
      "#ffb09d",
      2,
    )
  }
}
function network() {
  for (let [i, n] of g.nodes.entries()) {
    if (n.kind !== 1) continue
    let a = spawnAt(i),
      b = spawnAt(n.source)
    c.setLineDash([6, 9])
    c.lineDashOffset = t * 18
    path(
      [
        [a.x, a.y],
        [b.x, b.y],
      ],
      "#7ffadc99",
      2,
    )
    c.setLineDash([])
  }
  for (let { a, b, u, gold } of packets)
    dot(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, 5, gold ? "#ffce67" : "#acfff0")
  for (let [i, n] of g.nodes.entries()) {
    const { x, y } = spawnAt(i),
      col = ["#89ffde", "#ffb4db", "#ffd69b", "#95efab", "#ffc174", "#89c7ff"][n.kind]
    haze(x, y, 53, col + "45")
    oval(x, y + 18, 30, 12, "#08205b77")
    gardenArt(c, n.kind, x, y - 3 + sin(t * 3 + i) * 2, 67 + n.level * 4)
    for (let k = 0; k < n.level; k++) dot(x + (k - (n.level - 1) * 0.5) * 7, y + 33, 2.4, col)
    if (!n.kind) arc(x, y, 29, col, 2, (tau * n.stock) / 8)
    if (n.kind === 4) arc(x, y, 29, col, 3, (tau * n.stock) / (2 + n.level))
    if (n.kind === 5) arc(x, y, 29, col, 3, tau * (1 - (max(0, n.wait) * n.level) / 5))
  }
}
function objective() {
  if (g.trail) {
    const stars = trailPoints()
    c.save()
    c.setLineDash([6, 9])
    path(stars.map(p => [p.x, p.y]), "#fff5abbb", 3)
    c.restore()
    stars.forEach((star, i) => {
      c.globalAlpha = i ? 0.65 : 1
      if (!i) arc(star.x, star.y, 31 + 3 * sin(5 * t), "#fff5be", 3)
      gardenArt(c, 11, star.x, star.y, i ? 34 : 51)
    })
    c.globalAlpha = 1
  }
  const s = g.shoal
  if (s) {
    const near = dist(g, s) < 87
    haze(s.x, s.y, 110, "#69caff66")
    arc(s.x, s.y, 87, near ? "#fffac6" : "#97ddff", 2)
    arc(s.x, s.y, 81, "#ffe395", 6, -PI / 2 + PI * s.held, -PI / 2)
    for (let i = 0; i < 11; i++) {
      const angle = s.angle + PI / 2 + (g.tide % 2 ? PI : 0)
      c.save()
      c.translate(s.x, s.y)
      c.rotate(angle)
      const x = 41 * cos(i * 2.35) + sin(i + t * 4) * 6,
        y = 48 * sin(i * 1.72)
      oval(x, y, 10, 4, "#dffbff")
      path(
        [
          [x - 8, y],
          [x - 16, y - 5],
          [x - 16, y + 5],
        ],
        "#78d7ff",
      )
      dot(x + 5, y, 1.6, "#04314e")
      c.restore()
    }
  }
  if (g.vent) {
    let v = g.vent
    haze(v.x, v.y, 90, "#57ffe474")
    for (let j = 0; j < 4; j++) arc(v.x, v.y, 36, "#96ffe2", 4, (j * PI) / 2 + t + 1.12, (j * PI) / 2 + t)
    for (let j = 0; j < 7; j++) {
      let p = polar(v, -t * 2 + (j * tau) / 7, 16 + 6 * sin(4 * t))
      oval(p.x, p.y, 5, 9, "#b4fff3", -t * 2 + (j * tau) / 7)
    }
  }
  if (g.stage >= 3 && evolved()) return horizonDraw()
  if (g.boss?.ward) {
    const p = g.boss.ward
    dot(g.boss.x, g.boss.y, 92, "#85fff625")
    arc(g.boss.x, g.boss.y, 92, "#89ffe7", 3)
    if (p.kind === "counter") {
      const ready = canParry(g.boss),
        color = ready ? "#aaffda" : "#ff9569"
      arc(p.x, p.y, 215, color + "82", 2)
      arc(p.x, p.y, ready ? 120 : 92 + clamp(g.boss.charge - 1.35, 0, 1.95) * 55, color, ready ? 9 : 4)
      if (ready)
        for (let i = 0; i < 8; i++) {
          const u = polar(p, (i * PI) / 4, 144)
          dot(u.x, u.y, 5, color)
        }
      return
    }
    if (p.kind === "beam") {
      const beam = [
          [g.boss.x, g.boss.y],
          [g.ray.x, g.ray.y],
        ],
        col = dist(p, g) < 82 ? "#90ffe5" : "#ff927b"
      path(beam, col + "40", 22)
      path(beam, col, 4)
      ray(g.ray, 46, "#96fbea")
      arc(p.x, p.y, 82, col, 2)
      arc(p.x, p.y, 76, "#ffe4a5", 7, -PI / 2 + (tau * p.held) / 3, -PI / 2)
      return
    }
    path(
      [
        [g.boss.x, g.boss.y],
        [p.x, p.y],
      ],
      "#afffdf61",
      2,
    )
    haze(p.x, p.y, 85, "#ffd56a77")
    for (let j = 0; j < 4; j++) arc(p.x, p.y, 44, "#ffd57f", 5, (j * PI) / 2 + t + 1.33, (j * PI) / 2 + t)
    arc(p.x, p.y, 31, "#fff5b4", 1.8)
    return
  }
  if (!evolved() || g.boss) return
  if (g.stage === 0) {
    const p = target()
    if (!p) return
    haze(p.x, p.y, 88, "#ffb64355")
    arc(p.x, p.y, 46 + 4 * sin(4 * t), "#ffdf87", 4)
    for (let i = 0; i < 16; i++) {
      const a = polar(p, t + (i * PI) / 8, 56)
      dot(a.x, a.y, 2.4, "#fff6bb")
    }
  } else if (g.stage === 1) {
    for (let p of g.targets)
      if (p.hp > 0) {
        dot(p.x, p.y, 31, "#632039")
        arc(p.x, p.y, 32, "#ff815f", 4)
        for (let i = 0; i < 9; i++) {
          let q = polar(p, t * 0.4 + (i * tau) / 9, 38)
          dot(q.x, q.y, 7, "#ff7765")
        }
        arc(p.x, p.y, 18, "#fff4be", 6, (tau * p.hp) / 3)
      }
  } else {
    if (g.ray.snared) {
      arc(g.ray.x, g.ray.y, 72, "#ffcc7b", 5, tau * min(1, g.ray.warning / 2))
      for (let j = 0; j < 7; j++) {
        const a = polar(g.ray, (j * tau) / 7, 67),
          b = polar(g.ray, ((j + 3) * tau) / 7, 67)
        path(
          [
            [a.x, a.y],
            [b.x, b.y],
          ],
          "#ff856e",
          4,
        )
        dot(a.x, a.y, 6, "#ffcf92")
      }
    }
    arc(g.ray.x, g.ray.y, g.ray.snared ? 166 : 202, dist(g.ray, g) < 202 ? "#8affd5" : "#ffd78b", 2)
    ray(g.ray, 46, "#96fbea")
  }
}
function drawScene(dt) {
  const { x, y } = g,
    move = 1 - Math.exp(-dt * 9)
  cam.x += (x - cam.x) * move
  cam.y += (y - cam.y) * move
  c.save()
  c.translate(W / 2 + rand(-shake, shake), H / 2 + rand(-shake, shake))
  c.scale(zoom, zoom)
  c.translate(-cam.x, -cam.y)
  shake = max(0, shake - 22 * dt)
  c.strokeStyle = "#a4f6db70"
  c.lineWidth = 3
  c.beginPath()
  c.roundRect(25, 35, 1550, 1030, 28)
  c.stroke()
  for (let p of loot) {
    if (Math.abs(p.x - cam.x) * zoom > W * 0.55 || Math.abs(p.y - cam.y) * zoom > H * 0.55) continue
    let v = p.y + 3 * sin(p.phase + 2 * t)
    haze(p.x, v, 23, "#ffb24299")
    dot(p.x, v, p.n > 1 ? 14 : 11, "#693a38")
    gardenArt(c, 10, p.x, v, p.n > 1 ? 27 : 21)
  }
  if (g.detour) drawDetour()
  else {
    network()
    objective()
  }
  for (let p of enemies) predator(p)
  if (g.boss) predator(g.boss)
  for (let b of bolts) {
    let rocket = b.color === "#ffd478"
    path(
      [
        [b.x, b.y],
        [b.x - (rocket ? 29 : 14) * cos(b.a), b.y - (rocket ? 29 : 14) * sin(b.a)],
      ],
      b.color,
      rocket ? 7 : 4,
    )
    if (rocket) {
      haze(b.x, b.y, 23, "#ffb355af")
      dot(b.x, b.y, 5, "#fffada")
    }
  }
  for (let q of shots) {
    dot(q.x, q.y, 8, "#ff654a")
    dot(q.x, q.y, 4, "#fff1c1")
  }
  if (g.surge > 0) arc(x, y, 45, "#ffd796", 3, (tau * g.surge) / 8)
  if (has(3))
    for (let i = 0; i < 2; i++) {
      let p = polar(g, t * 1.7 + PI * i, 63)
      medusa(p.x, p.y, 46, 0, 0.4)
    }
  if (g.sunbell && (starRank() || profile.buddy)) {
    const buddy = starPosition()
    const size = 25 + starRank() * 4
    for (let j = 1; j <= 4; j++) {
      const spark = polar(g, (g.detour?.clock ?? g.clock) * 2.45 - j * 0.125, 80)
      dot(spark.x, spark.y, 4 - j * 0.7, "#ffec9990")
    }
    if (profile.buddy && companions.naturalWidth)
      buddySprite(c,profile.buddy,buddy.x,buddy.y,58,floor(t*10)%8)
    else {
      gardenArt(c, 11, buddy.x, buddy.y, size)
      for (const sign of [-1,1]) dot(buddy.x + sign * 3.2, buddy.y, 1.65, "#311737")
    }
  }
  if (g.shield > 0) {
    dot(x, y, 40, "#b7fff319")
    arc(x, y, 39, "#bffff0", 2)
  }
  if (has(4) || has(5) || has(7)) {
    for (let i = 0; i < 5; i++) {
      const a = t * 1.25 + (i * tau) / 5
      const pos = polar(g, a, 31 + 3 * sin(4 * t))
      oval(pos.x, pos.y, has(4) ? 8 : 5, 3, has(7) ? "#ffe5a7" : has(4) ? "#a5ffee" : "#ed95ce", a)
    }
  }
  if (has(0)) for (let i = -1; i <= 1; i++) dot(x + i * 15, y - 21 - 5 * cos(i), 3, "#ffcca9")
  if (has(2) || has(8))
    for (let i = 0; i < 6; i++) arc(x, y, 33, "#f8ce90", 3, (i * PI) / 3 + 0.49 + t, (i * PI) / 3 + t)
  if (has(1) || has(6)) for (let i of [-1, 1]) oval(x + i * 24, y + 12, 6, 19, "#9bfff2aa", i * 0.43)
  haze(x, y, 58, "#ffb1cb55")
  medusa(x, y, 91 + g.traits.length * 6, clamp(g.vx / 410, -0.62, 0.62))
  if (profile.routes.every(mask => mask === 7)) {
    c.save()
    c.translate(x,y-33-g.traits.length*1.6)
    c.rotate(clamp(g.vx/410,-0.5,0.5))
    path([[-18,-14],[-8,-7],[0,-21],[8,-7],[18,-14],[14,2],[-14,2]],"#ffce55")
    path([[-14,1],[14,1]],"#f68c46",4)
    for (const i of [-1,0,1]) dot(i*17,i ? -14 : -21,3,"#fff4a8")
    dot(0,-6,4,"#e85777")
    c.restore()
  }
  for (let a of rings) {
    a.life -= dt
    if (a.life <= 0) continue
    c.globalAlpha = a.life / 0.48
    arc(a.x, a.y, a.size * (1 - (a.life / 0.48) ** 3), "#ffffff", 2)
    arc(a.x, a.y, a.size * (1 - (a.life / 0.48) ** 3), a.color, 6)
  }
  c.globalAlpha = 1
  rings = rings.filter((a) => a.life > 0)
  for (let m of motes) {
    m.x += m.vx * dt
    m.y += m.vy * dt
    m.life -= dt
    c.globalAlpha = clamp(m.life * 3, 0, 1)
    dot(m.x, m.y, 2.6, m.color)
  }
  c.globalAlpha = 1
  motes = motes.filter((m) => m.life > 0)
  const goal = target()
  if (goal && dist(g, goal) > 96) {
    let a = atan2(goal.y - y, goal.x - x),
      q = polar(g, a, min(117, (H * 0.19) / zoom, (W * 0.26) / zoom))
    c.save()
    c.translate(q.x, q.y)
    c.rotate(a)
    path(
      [
        [14, 0],
        [-9, -12],
        [-4, 0],
        [-9, 12],
      ],
      "#ffd581",
    )
    c.restore()
  }
  c.restore()
  if (W > 780 && H > 530) sonar(goal)
}
function sonar(goal) {
  const x = W - 76,
    y = 139,
    k = 0.055
  c.save()
  c.translate(x, y)
  dot(0, 0, 55, "#021424bb")
  arc(0, 0, 55, "#b3ecf054", 1)
  arc(0, 0, 27, "#b3ecf027", 1)
  const mark = (p, r, col) => dot((p.x - hub.x) * k, (p.y - hub.y) * k, r, col)
  if (!g.detour) g.nodes.forEach((n, i) => mark(spawnAt(i), 1.8, "#77f8ca"))
  for (let p of enemies) mark(p, 1.9, "#fe846f")
  if (g.boss) mark(g.boss, 4, "#ff726d")
  if (goal) arc((goal.x - hub.x) * k, (goal.y - hub.y) * k, 4 + sin(t * 3), "#ffdf95", 1.5)
  mark(g, 3.2, "#fffaf6")
  c.restore()
}
let previous = 0,
  hudTimer = 0
function frame(ms) {
  const dt = min(0.05, (ms - previous) * 0.001)
  previous = ms
  if (mode === "play" || mode === "home") {
    t += soft ? dt * 0.35 : dt
    if (mode === "play") {
      const steps = Math.ceil(dt * 70)
      for (let i = 0; i < steps && mode === "play"; i++) tick(dt / steps)
      if (mode !== "play") {
        requestAnimationFrame(frame)
        return
      }
      hudTimer -= dt
      toastTime -= dt
      if (hudTimer < 0) {
        updateHUD()
        hudTimer = 0.09
      }
      if (toastTime <= 0) $("toast").hidden = true
    }
    ocean(mode === "home")
    if (mode === "home") titleArt()
    else drawScene(dt)
  }
  requestAnimationFrame(frame)
}
addEventListener("resize", resize)
garden.addEventListener("load", () => setSea(zoneId))
resize()
soundIcon()
home()
requestAnimationFrame(frame)
