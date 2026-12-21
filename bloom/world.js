const $ = (id) => document.getElementById(id),
  canvas = document.querySelector("canvas"),
  c = canvas.getContext("2d")
const { sin, cos, PI, atan2, hypot, min, max, floor, random: r } = Math,
  tau = 2 * PI
const clamp = (v, l, h) => max(l, min(h, v)),
  dist = (a, b) => hypot(a.x - b.x, a.y - b.y)
const rand = (a, b) => a + (b - a) * r(),
  point = (x, y) => ({ x, y }),
  polar = (p, a, d) => point(p.x + d * cos(a), p.y + d * sin(a))
const zones = [
  [
    "Sunlit gardens",
    "The Tidekeeper",
    "Pass through 3 current rings",
    "Dash through the open water between volleys.",
  ],
  ["Violet rift", "The Splitfin", "Break 4 thorn nests", "Close in and pulse when the nests turn red."],
  [
    "Midnight trench",
    "The Pale Crown",
    "Guide the young ray home",
    "Swim close to the ray as it crosses the trench.",
  ],
  ["Ember shoals", "Sandclaw", "Carry 6 embers to the forges", "Slip between its pincers and Pulse at the clamps."],
  ["Aurora shelf", "Aurora", "Charge and Pulse 6 drifting prisms", "Follow the moving sparks through the current."],
  ["Solar caldera", "The Solar Regent", "Cross 8 moving sun gates", "Ride the eclipse back to the guardian."],
]
const organs = [
  [
    ["Nettle", "Fire a fan of three stingers."],
    ["Sail", "Swim 32% faster. Shorter pulse cooldown."],
    ["Mantle", "Grow 45 extra health and regenerate in combat."],
  ],
  [
    ["Brood", "Hatch twin hunting medusae."],
    ["Bloom", "Double pulse damage and expand its reach."],
    ["Siphon", "Absorb health from kills and attract distant pearls."],
  ],
  [
    ["Storm", "Fire twice as often."],
    ["Mirror", "Release a halo of stingers with every pulse."],
    ["Pearl heart", "Gain 75 health. Stingers deal 9 extra damage."],
  ],
  [
    ["Harpoon", "Deal 55% more damage to guardians."],
    ["Forked lightning", "Each volley also hits a second nearby target."],
    ["Molten armor", "Take 25% less damage. Pulse heals 9 health and cracks another 3% off guardian health."],
  ],
  [
    ["Ice needles", "Fire 40% faster and slow hostile shots by 20%."],
    ["Polar echo", "Pulse fires four homing shards at the nearest enemy."],
    ["Frost guard", "Recover 3 health a second and gain a longer Pulse shield."],
  ],
  [
    ["Supernova", "Double the damage of your main stingers."],
    ["Daybreak", "Every third volley fires three additional homing flares."],
    ["Sun ward", "Pulse cooldown drops by 40%. Each Pulse strikes nearby foes for 110 extra damage."],
  ],
]
const species = [
  ["Filter", 6, "Harvests plankton automatically. Stores up to 8."],
  ["Loom", 8, "Turns two plankton from a linked filter into a gene."],
  ["Spire", 12, "Shoots nearby predators and guardians."],
  ["Nursery", 14, "Heals you across the reef using spare plankton."],
  ["Tideforge", 24, "After evolving, convert genes into homing missiles. Releases on Pulse."],
  ["Skimmer", 18, "Sends a collector to retrieve pearls while you fight."],
]
const currents = [
  "",
  "Slipstream · Swim 20% faster. Hunters move 15% faster.",
  "Lightning · Pulse recovers 25% sooner. Enemy shots fly 20% faster.",
  "Red bloom · Reef production rises 30%. Guardians gain 15% health.",
]
const current = (tide = g.tide) => tide ? 1 + (tide - 1) % 3 : 0
const has = (i) => g.traits.includes(i),
  cost = () => (g.sunbell || g.stage >= 3 ? [14, 66, 154, 195, 235, 285] : [4, 28, 84])[g.stage] + min(3,g.tide) * [14, 34, 72, 80, 90, 100][g.stage],
  pulseDelay = () => (has(1) ? 1.9 : 3.1) * (1 - 0.05 * profile.ranks[2]) * (has(17) ? 0.6 : 1) * (current() === 2 ? 0.75 : 1),
  reefSpeed = () => (g.lineage === 1 ? 1.2 : 1) * (1 + profile.ranks[3] * 0.08) * (current() === 3 ? 1.3 : 1),
  hpMax = (dive = g) => 100 + (dive.traits.includes(2) ? 45 : 0) + (dive.traits.includes(8) ? 75 : 0) + 10 * min(profile.wins, 5) + profile.ranks[0] * 12
const box = (p) => {
  p.x = clamp(p.x, 45, 1555)
  p.y = clamp(p.y, 55, 1045)
  return p
}
const hub = point(800, 550),
  spawnAt = (i) => polar(hub, (i * PI) / 4 - PI / 2, i % 2 ? 282 : 235)
let g,
  profile = { stars: 0, wins: 0, seen: [], best: 0, forms: [], blueprint: [], highest: 0 },
  saved = null,
  mode = "home",
  active = false
let keys = new Set(),
  drag = null,
  bolts = [],
  motes = [],
  rings = [],
  enemies = [],
  shots = [],
  loot = [],
  packets = [],
  t = 0,
  shake = 0,
  freeze = 0,
  toastTime = 0,
  rest = 0
let muted = true,
  soft = matchMedia("(prefers-reduced-motion: reduce)").matches,
  ac,
  master,
  nextChord = 0
let canSave = true,
  saveDelay = 0,
  lastRecord = null
loadVault({})
const storageKey = "bloom:reef:1"
try {
  lastRecord = localStorage.getItem(storageKey)
  const data = JSON.parse(lastRecord || "null")
  if (data && Array.isArray(data.profile?.seen)) {
    if (Array.isArray(data.profile.forms))
      profile.forms = data.profile.forms.filter((x) => typeof x === "string" && /^[012][345][678]$/.test(x))
    if (
      validNodes(data.profile.blueprint) &&
      Number.isInteger(data.profile.highest) &&
      data.profile.highest >= 0
    ) {
      profile.blueprint = data.profile.blueprint
      profile.highest = data.profile.highest
    }
    profile.seen = [...new Set(data.profile.seen.filter(n => Number.isInteger(n) && zones[n]))]
    loadVault(data.profile)
    for (let k of ["wins", "best"])
      if (Number.isFinite(data.profile[k]) && data.profile[k] >= 0) profile[k] = data.profile[k]
    if (Number.isSafeInteger(data.profile.stars) && data.profile.stars >= 0) profile.stars = data.profile.stars
    saved = validDive(data.saved) ? data.saved : null
    muted = data.muted !== false
    soft = data.soft === true || soft
  }
} catch (error) {
  canSave = error instanceof SyntaxError
}
function validNodes(nodes) {
  return (
    Array.isArray(nodes) &&
    nodes.length <= 8 &&
    nodes.every(
      (n) =>
        n &&
        species[n.kind] &&
        Number.isInteger(n.kind) &&
        [1, 2, 3, 4].includes(n.level) &&
        Number.isFinite(n.wait) &&
        Number.isInteger(n.stock) &&
        n.stock >= 0 &&
        n.stock <= 8 &&
        (n.kind !== 1 || (Number.isInteger(n.source) && nodes[n.source]?.kind === 0)),
    )
  )
}
function validDive(s) {
  const pos = (p) => p && Number.isFinite(p.x) && Number.isFinite(p.y)
  if (
    !pos(s) ||
    !Number.isInteger(s.stage) || !zones[s.stage] ||
    ![
      "hp",
      "genes",
      "pearls",
      "kills",
      "total",
      "crafted",
      "tide",
      "clock",
      "fire",
      "spawn",
      "cd",
      "trial",
      "deaths",
    ].every((k) => Number.isFinite(s[k])) ||
    s.hp <= 0
  )
    return false
  if (
    !Array.isArray(s.traits) ||
    s.traits.length < s.stage ||
    s.traits.length > s.stage + 1 ||
    !s.traits.every((n, i) => Number.isInteger(n) && floor(n / 3) === i)
  )
    return false
  if (!validNodes(s.nodes)) return false
  if (s.stage >= 3 ? !validHorizon(s) : !Array.isArray(s.targets) || s.targets.length !== [3, 4, 0][s.stage] || !s.targets.every(pos))
    return false
  if (s.boss?.ward?.kind === "beam" && !Number.isFinite(s.boss.ward.held)) return false
  if (s.ray?.snared && (!Number.isFinite(s.ray.warning) || !Number.isInteger(s.ray.rescues))) return false
  if (s.stage === 2 && (!pos(s.ray) || !Number.isFinite(s.ray.progress))) return false
  if ((s.vent && !pos(s.vent)) || (s.boss?.ward && !pos(s.boss.ward))) return false
  return (
    !s.boss ||
    (pos(s.boss) && ["hp", "max", "fire", "charge", "angle", "size"].every((k) => Number.isFinite(s.boss[k])))
  )
}
function save() {
  if (g && active && g.hp > 0) saved = JSON.parse(JSON.stringify(g))
  if (canSave)
    try {
      if (localStorage.getItem(storageKey) !== lastRecord) {
        canSave = false
        notify("Another tab changed this dive. Reload to use its save.")
        return
      }
      const next = JSON.stringify({ profile, saved, muted, soft })
      localStorage.setItem(storageKey, next)
      lastRecord = next
    } catch {
      canSave = false
      notify("Storage unavailable. Progress lasts this session.")
    }
}
function notify(text) {
  $("toast").hidden = false
  $("toast").textContent = text
  toastTime = 3
}
function soundOn() {
  if (muted) return
  try {
    if (!ac) {
      ac = new AudioContext()
      master = ac.createGain()
      master.gain.value = 0.29
      master.connect(ac.destination)
    }
    ac.resume()
    master.gain.value = 0.29
  } catch {
    muted = true
  }
}
// Slow, interlocking swells. Each habitat changes the pitch center.
const depths = [73.42, 65.41, 55, 82.41, 98, 87.31]
function undertone() {
  if (!ac || ac.state !== "running" || muted) return
  const root = depths[g.stage]
  const now = ac.currentTime
  const step = floor(g.total / 6) % 4
  const pitches = [1,1.502,[2.245,2,2.52,2.994][step],g.boss ? 1.19 : 3.998]
  pitches.forEach((scale,i) => {
    const sound = ac.createOscillator(), envelope = ac.createGain()
    const begin = now + i*0.17, duration = g.boss ? 3.8 : 6
    const frequency = root * scale
    sound.frequency.setValueAtTime(frequency,begin)
    sound.frequency.linearRampToValueAtTime(frequency*1.005,begin+duration)
    envelope.gain.setValueAtTime(0,begin)
    envelope.gain.linearRampToValueAtTime(0.078/(1+i*0.38),begin+duration*0.34)
    envelope.gain.exponentialRampToValueAtTime(0.0001,begin+duration)
    sound.connect(envelope).connect(master)
    sound.start(begin)
    sound.stop(begin+duration+0.02)
  })
}
function tone(hz, len = 0.19, vol = 0.14, end = hz, type = "sine") {
  if (!ac || muted || ac.state !== "running") return
  const osc = ac.createOscillator(),
    v = ac.createGain(),
    now = ac.currentTime
  osc.type = type
  osc.frequency.value = hz
  osc.frequency.exponentialRampToValueAtTime(end, now + len)
  v.gain.setValueAtTime(0.0001, now)
  v.gain.exponentialRampToValueAtTime(vol, now + 0.017)
  v.gain.exponentialRampToValueAtTime(0.0001, now + len)
  osc.connect(v).connect(master)
  osc.start()
  osc.stop(now + len + 0.01)
}
function burst(p, color, n = 12, speed = 110) {
  for (let i = 0; i < (soft ? n / 3 : n); i++) {
    let v = polar(point(0, 0), r() * tau, rand(0.3, 1) * speed)
    motes.push({ ...point(p.x, p.y), vx: v.x, vy: v.y, life: rand(0.2, 0.72), color })
  }
}
function wave(p, size, color) {
  rings.push({ ...point(p.x, p.y), size, color, life: 0.48 })
}
function clearTransient() {
  resetGlide()
  enemies = []
  shots = []
  bolts = []
  motes = []
  rings = []
  packets = []
  shake = freeze = rest = 0
  loot = []
  for (let i = 0; i < 42; i++) drop(point(rand(70, 1530), rand(70, 1030)))
}
function drop(p, n = 1) {
  if (loot.length < 95) loot.push({ ...point(p.x, p.y), n, phase: r() * tau })
}
function startStage() {
  clearTransient()
  Object.assign(g, {
    x: 800,
    y: 550,
    vx: 0,
    vy: 0,
    hp: hpMax(),
    shield: 2,
    cd: 0,
    fire: 0,
    spawn: 5,
    clock: 0,
    boost: 0,
    autoTrade: false,
    surge: 0,
    vent: null,
    ventTime: 0,
    shoal: null,
    nextShoal: true,
    trail: null,
    trailPaid: false,
    volleyCount: 0,
    trial: 0,
    boss: null,
    targets: [],
    ray: null,
  })
  const a = g.stage
  if (a === 0) g.targets = [point(1250, 320), point(730, 920), point(275, 350)]
  if (a === 1)
    g.targets = [point(300, 220), point(1290, 270), point(1250, 875), point(380, 840)].map((p) => ({
      ...p,
      hp: 3,
      timer: 2,
    }))
  if (a === 2) g.ray = { x: g.tide % 2 ? 1420 : 180, y: 800, progress: 0, rescues: 0 }
  if (a >= 3) horizonStart()
  if (g.tide && a < 3) {
    // Rotate routes between generations while keeping every target inside the arena.
    const a = g.tide * 2.4
    for (const p of g.targets)
      Object.assign(p, polar(hub, atan2(p.y - hub.y, p.x - hub.x) + a, min(440, dist(p, hub))))
  }
  for (let i = 0; i < 10; i++) drop(polar(g, (i * tau) / 10, 112 + i * 14))
  save()
}
function run(resume = false, tide = 0, lineage = 0) {
  active = true
  soundOn()
  if (resume) {
    g = structuredClone(saved)
    // Older dives retain their original prices. A broken optional trail must not invalidate a dive.
    g.sunbell = g.sunbell === true || g.stage >= 3
    g.hp = min(g.hp, hpMax())
    if (!Number.isInteger(g.starSites) || g.starSites < 0 || g.starSites > 6) g.starSites = 0
    if (!Number.isSafeInteger(g.trails) || g.trails < 0) g.trails = 0
    if (g.trail && (!Number.isInteger(g.trail.step) || g.trail.step < 0 || g.trail.step >= 5 ||
        !Number.isFinite(g.trail.angle) || !Number.isFinite(g.trail.time) || !(g.trail.time > 0 && g.trail.time <= 15))) g.trail = null
    if (g.shoal && !["x", "y", "angle", "time", "held"].every((k) => Number.isFinite(g.shoal[k])))
      g.shoal = null
    if (g.boss?.ward && !g.boss.ward.kind) g.boss.ward.kind = "seal"
    initRelics(true)
    clearTransient()
    g.shield = 3
    g.vx = g.vy = 0
  } else {
    g = {
      stage: 0,
      tide,
      lineage,
      sunbell: true,
      pearls: 3 + min(profile.wins * 2, 12),
      genes: 0,
      traits: [],
      nodes: tide ? structuredClone(profile.blueprint) : [],
      kills: 0,
      total: 0,
      crafted: 0,
      deaths: 0,
    }
    initRelics(false)
    startStage()
  }
  cam.x = g.x
  cam.y = g.y
  setSea(g.stage)
  resumeRoute()
  if (!canSave) notify("Storage unavailable. Progress lasts this session.")
}
const evolved = () => g.traits.length > g.stage
const production = (i) => g.nodes.filter((n) => n.kind === i)
const food = () => production(0).reduce((a, b) => a + b.stock, 0)
const shoalYield = () => [2, 8, 20, 32, 42, 52][g.stage] + g.tide * 2
// A vent draws a five-star spiral leading back into the reef.
const starRank = () => profile.stars >= 8 ? 3 : profile.stars >= 3 ? 2 : profile.stars >= 1 ? 1 : 0
const starPosition = () => polar(g, (g.detour?.clock ?? g.clock) * 2.45, 80)
const trailYield = () => [2, 6, 14, 22, 30, 38][g.stage]
function trailPoint(step) {
  const turn = (g.tide + g.stage) % 2 ? -1 : 1
  return polar(hub, g.trail.angle + turn * (step + 1) * 0.53, 365 - step * 53)
}
function trailPoints() {
  return Array.from({length: 5 - g.trail.step}, (_, i) => trailPoint(g.trail.step + i))
}
function swimTrail(dt) {
  const trail = g.trail
  trail.time -= dt
  if (trail.time <= 0) {
    g.trail = null
    return
  }
  const star = trailPoint(trail.step)
  if (dist(g, star) > 53) return
  g.pearls++
  relicEvent("star")
  wave(star, 64, "#ffe672")
  burst(star, "#fff3ad", 8)
  tone([392, 494, 587, 784, 988][trail.step], 0.34)
  if (++trail.step === 5) {
    g.genes += trailYield()
    g.trail = null
    g.trails = (g.trails || 0) + 1
    wave(g, 150, "#ffcb4b")
    const previousRank = starRank()
    profile.stars++
    const reward = !previousRank ? "Nova joined you!" : starRank() > previousRank
      ? "Nova grew to rank " + starRank() + "!" : "Star trail complete!"
    const opals = rewardTrail()
    notify(reward + " +" + trailYield() + " genes" + (opals ? " · +" + opals + " opals" : ""))
    save()
  }
}
function forage(dt) {
  if (evolved() || !production(1).length) {
    g.trail = g.shoal = g.vent = null
    g.autoTrade = false
    return
  }
  if (g.autoTrade && g.stage > 0 && g.pearls >= 12 && g.genes < cost()) {
    const trades = min(floor(g.pearls / 12), Math.ceil((cost() - g.genes) / 5))
    g.pearls -= trades * 12
    g.genes += trades * 5
    tone(820)
  }
  if (g.trail) swimTrail(dt)
  // A started trail can still hatch Nova while Evolve is ready.
  if (g.genes >= cost()) {
    g.autoTrade = false
    g.shoal = g.vent = null
    return
  }
  if (!g.shoal && !g.vent) {
    g.ventTime = (g.ventTime ?? 0) - dt
    if (g.ventTime > 0) return
    if (g.nextShoal !== false) {
      const angle = atan2(g.y - hub.y, g.x - hub.x) + 0.58
      g.shoal = { ...polar(hub, 280, angle), angle, time: 11, held: 0 }
    } else g.vent = polar(hub, r() * tau, 410)
    g.nextShoal = !g.shoal
  }
  const s = g.shoal
  if (!s) return
  s.time -= dt
  s.angle += dt * (0.34 + 0.055 * g.stage) * (g.tide % 2 ? -1 : 1)
  Object.assign(s, polar(hub, s.angle, 280))
  if (dist(g, s) < 87) s.held += dt
  if (s.held >= 2) {
    g.genes += shoalYield()
    wave(s, 116, "#c0faff")
    burst(s, "#e7ffff", 20)
    tone(494, 0.46, 0.17, 988)
    notify("Shoal caught! +" + shoalYield() + " genes")
  } else if (s.time > 0) return
  g.shoal = null
  g.ventTime = 1
}
function produce(dt) {
  const filters = production(0)
  for (let [i, n] of g.nodes.entries()) {
    n.wait -= dt * (n.kind <= 1 && g.boost > 0 ? 2 : 1) * (n.kind <= 1 ? reefSpeed() : 1)
    if (n.wait > 0) continue
    let p = spawnAt(i),
      lvl = n.level
    if (n.kind === 0) {
      if (n.stock >= 8) continue
      n.stock++
      n.wait = 2.15 / lvl
      burst(p, "#8efad6", 4, 35)
    } else if (n.kind === 1) {
      let from = g.nodes[n.source]
      if (!from || from.stock < 2) continue
      from.stock -= 2
      n.wait = 3.5 / lvl
      packets.push({ a: spawnAt(n.source), b: p, u: 0 })
      g.genes++
      g.crafted++
      relicEvent("gene")
      if (!evolved() && g.genes === cost()) {
        notify("Mutation ready. Open Evolve.")
        tone(523, 0.5)
        tone(784, 0.7)
      }
    } else if (n.kind === 2) {
      let target = nearest(p, 440)
      if (target) {
        sting(p, target, 17 * lvl, "#ffc075")
        n.wait = 0.85
      }
    } else if (n.kind === 4) {
      if (!evolved() || g.genes < 1 || n.stock >= lvl + 2) continue
      g.genes--
      n.stock++
      n.wait = 6 / lvl
      wave(p, 38, "#ffb579")
    } else if (n.kind === 5) {
      const pearl = loot.reduce((a, b) => (!a || dist(b, p) < dist(a, p) ? b : a), null)
      if (pearl) {
        packets.push({ a: point(pearl.x, pearl.y), b: p, u: 0, gold: true })
        g.pearls += pearl.n
        loot.splice(loot.indexOf(pearl), 1)
        n.wait = 5 / lvl
      }
    } else if (g.hp < hpMax()) {
      let from = filters.sort((a, b) => b.stock - a.stock)[0]
      if (!from || from.stock < 1 || (!evolved() && g.hp > hpMax() * 0.65 && from.stock < 3)) continue
      from.stock--
      heal(5 * lvl)
      n.wait = 5
      wave(g, 43, "#a4ffbf")
    }
  }
}
function heal(n) {
  g.hp = min(hpMax(), g.hp + n)
}
function nearest(p, d) {
  let best
  for (let a of enemies.concat(g.boss || [])) {
    let l = dist(p, a)
    if (l < d && a.hp > 0 && !a.ward) {
      best = a
      d = l
    }
  }
  return best
}
function sting(p, enemy, power, color, spread = 0) {
  const a = atan2(enemy.y - p.y, enemy.x - p.x) + spread
  bolts.push({
    x: p.x,
    y: p.y,
    a,
    power,
    color,
    life: color === "#ffd478" ? 1.85 : 0.94,
    target: spread === 0 ? enemy : null,
  })
}
function pulse() {
  if (mode !== "play" || g.cd > 0) return
  let rad = has(4) ? 245 : 166
  if (g.detour) {
    g.cd = 0.8
    wave(g,120,"#a4fff9")
    tone(490,0.22,0.14,780)
    detourPulse()
    return
  }
  g.cd = pulseDelay()
  if (has(11)) heal(9)
  if (has(13)) {
    const foe = nearest(g, 495)
    if (foe) for (let i = 0; i < 4; i++) sting(polar(g, i * PI / 2, 37), foe, 38, "#a0ffff")
  }
  g.shield = max(g.shield, (g.lineage === 2 ? 1.15 : 0.6) + (has(14) ? 0.5 : 0))
  wave(g, rad, "#c7ffff")
  burst(g, "#91fff4", 28, 260)
  tone(380, 0.54, 0.27, 48)
  shake = soft ? 0 : 4
  shots = shots.filter((s) => dist(s, g) > rad)
  for (let n of production(4))
    while (n.stock > 0) {
      let aim = nearest(g, 750)
      if (!aim) break
      sting(g, aim, 60, "#ffd478")
      n.stock--
    }
  if (has(7)) for (let i = 0; i < 20; i++) sting(g, polar(g, (tau * i) / 20, 1), 30, "#ffd9a3")
  for (let e of enemies.concat(g.boss || [])) {
    if (dist(g, e) > rad + e.size) continue
    const fracture = e.boss && g.stage >= 3 ? e.max * (has(11) ? 0.06 : 0.03) : 0
    hit(e, (has(4) ? 104 : 52) + (has(17) ? 110 : 0) + fracture)
    if (!e.boss) {
      const v = polar(e, atan2(e.y - g.y, e.x - g.x), 70)
      box(Object.assign(e, v))
    }
  }
  if (g.vent && dist(g.vent, g) < rad + 24) {
    g.boost = 13
    g.ventTime = 16
    if (g.sunbell) g.trail = { angle: atan2(g.vent.y - hub.y, g.vent.x - hub.x), step: 0, time: 15 }
    g.pearls += 4
    burst(g.vent, "#9dffe2", 35, 210)
    wave(g.vent, 135, "#95ffe3")
    g.vent = null
    notify(g.sunbell ? "Double production! Follow the stars." : "Double production for 13s")
    tone(279, 0.7, 0.2, 982)
  }
  if (g.stage >= 3 && evolved()) horizonPulse()
  if (g.boss?.ward?.kind === "counter") {
    if (canParry(g.boss)) breakShield(g.boss)
    else notify(dist(g, g.boss) > 215 ? "Too far away. Swim closer." : "Too early. Wait for the open ring.")
  }
  if (g.ray?.snared && dist(g, g.ray) < rad) {
    g.ray.snared = false
    g.ray.rescues++
    heal(9)
    wave(g.ray, 136, "#95ffe3")
    tone(530, 0.5, 0.18, 865)
    notify("Ray freed! +9 health")
  }
  if (g.stage === 1 && evolved())
    for (let p of g.targets)
      if (p.hp > 0 && dist(g, p) < rad + 28) {
        p.hp -= has(4) ? 3 : 2
        burst(p, "#ffa884", 20)
        if (p.hp <= 0) {
          g.trial++
          drop(p, 5)
        } else g.cd = min(g.cd, 0.95)
      }
  relicEvent("pulse")
}
function hit(e, n) {
  if (e.hp <= 0 || e.ward) return
  if (e.boss && has(9)) n *= 1.55
  if (e.boss && !e.split && e.hp - n <= e.max * 0.5) {
    e.hp = e.max * 0.5
    e.split = true
    shots = []
    e.charge = 3
    e.ward = g.stage >= 3 ? horizonWard(e) :
      g.stage === 0
        ? { ...polar(hub, atan2(g.y - hub.y, g.x - hub.x) + PI * 0.77, 361), kind: "seal" }
        : g.stage === 1
          ? { ...point(e.x, e.y), kind: "counter" }
          : { ...point(e.x, e.y), kind: "beam", held: 0 }
    g.cd = 0
    wave(e, 105, "#93ffda")
    notify(
      g.stage >= 3 ? horizonHints()[0] : ["Swim through the gold seal", "Wait for the charge, then Pulse", "Protect the ray from the beam"][
        g.stage
      ],
    )
    tone(490, 0.6, 0.18, 220)
    return
  }
  e.hp -= n
  e.flash = 0.1
  burst(e, "#ffd6b5", 3, 65)
  if (e.hp > 0) return
  burst(e, "#ffb886", 24, 170)
  wave(e, e.size * 2, "#ff9b83")
  if (e.boss) return
  g.kills++
  relicEvent("kill",e)
  drop(e, e.type === 2 ? 3 : 1)
  if (has(5)) heal(4)
  tone(117, 0.16, 0.085, 60, "triangle")
}
function hurt(n) {
  if (g.shield > 0) return
  if (g.boss) g.boss.untouched = false
  g.hp = max(0, g.hp - n * (has(11) ? 0.75 : 1) * (1 - 0.05 * profile.ranks[5]))
  g.shield = 1.1
  relicEvent("hurt")
  rest = 4
  shake = soft ? 0 : 7
  freeze = soft ? 0 : 0.05
  burst(g, "#ff7365")
  tone(130, 0.4, 0.32, 35, "triangle")
}
function volley(p, count, speed, base = 0) {
  for (let i = 0; i < count; i++) {
    const a = base + (tau * i) / count
    shots.push({ x: p.x, y: p.y, vx: cos(a) * speed, vy: sin(a) * speed, life: 5 })
  }
}
function summon() {
  const hp = [685, 1680, 3300, 4900, 6350, 8800][g.stage] * (1 + 0.45 * g.tide) * (current() === 3 ? 1.15 : 1)
  g.boss = {
    ...point(g.x < 800 ? 1330 : 270, 510),
    size: 58,
    hp,
    max: hp,
    boss: true,
    untouched: true,
    fire: 2,
    charge: 4.7,
    flash: 0,
    angle: 0,
  }
  notify(zones[g.stage][1] + " has surfaced")
  tone(67, 2, 0.27, 31)
  save()
}
function breakShield(e) {
  burst(e.ward, "#aeffda", 22)
  wave(e.ward, 98, "#bbffed")
  heal(8)
  tone(653, 0.5)
  e.ward = null
  relicEvent("break")
  e.fire = 1.6
  e.charge = 3.6
  notify("Shield down. Strike now!")
}
function canParry(e) {
  return e.charge <= 1.35 && e.charge > -0.35 && dist(e, g) <= 215
}
function guardian(dt) {
  const e = g.boss
  if (e.hp <= 0) {
    finishStage()
    return
  }
  const w = e.ward
  if (w) {
    if (g.stage >= 3) return horizonGuardian(e, dt)
    e.flash = 0
    if (w.kind === "counter") {
      e.charge -= dt
      const a = atan2(g.y - e.y, g.x - e.x)
      if (e.charge > 1) e.angle = a
      if (e.charge <= 0) {
        Object.assign(e, box(polar(e, e.angle, 480 * dt)))
        if (dist(e, g) < 73) hurt(16)
        if (e.charge < -0.6) {
          e.charge = 3.3
          notify("Move close. Pulse when the ring opens.")
        }
      } else if (e.charge > 1.35 && dist(e, g) > 135) Object.assign(e, box(polar(e, a, 105 * dt)))
      Object.assign(w, point(e.x, e.y))
      return
    }
    e.fire -= dt
    if (e.fire < 0) {
      volley(e, 10, 109, g.clock)
      e.fire = 3
    }
    if (w.kind === "beam") {
      // Orbit the rescued ray on the inward side of the arena.
      const a = atan2(hub.y - e.y, hub.x - e.x) + 0.63 * sin(g.clock * 1.35)
      Object.assign(g.ray, box(polar(e, a, 425)))
      Object.assign(w, point((e.x + g.ray.x) / 2, (e.y + g.ray.y) / 2))
      if (dist(g, w) < 82) w.held += dt
      if (w.held >= 3) breakShield(e)
    } else if (dist(w, g) < 53) breakShield(e)
    return
  }
  let fierce = e.hp < e.max * 0.51
  e.flash -= dt
  e.charge -= dt
  e.fire -= dt
  const a = atan2(g.y - e.y, g.x - e.x)
  if (e.charge > 1) e.angle = a
  if (g.stage >= 3) return deepFight(e, dt, a, fierce)
  if (e.charge < -0.65) e.charge = fierce ? 3.7 : 5.4
  if (e.charge <= 0) Object.assign(e, box(polar(e, e.angle, dt * (fierce ? 640 : 500))))
  else if (e.charge > 1 && dist(e, g) > 135) Object.assign(e, box(polar(e, a, dt * (45 + g.stage * 14))))
  if (e.fire <= 0 && e.charge > 1) {
    e.fire = fierce ? 1.6 : 2.4
    if (g.stage === 0) volley(e, fierce ? 12 : 8, 120, a)
    if (g.stage === 1) for (let j = -2; j <= 2; j++) volley(e, 1, 160 + 16 * j, a + j * 0.24)
    if (g.stage === 2) {
      volley(e, 14, 144, g.clock)
      volley(e, 9, 92, -g.clock)
    }
    tone(164, 0.38, 0.1, 69)
  }
  if (dist(g, e) < e.size + 16) hurt(21 + g.stage * 3)
}
function trial(dt) {
  if (!evolved()) return
  if (g.boss) {
    guardian(dt)
    return
  }
  if (g.stage >= 3) return horizonTrial(dt)
  if (g.stage === 0) {
    let target = g.targets[g.trial]
    if (target && dist(target, g) < 54) {
      g.trial++
      wave(target, 110, "#fff6b8")
      tone(440 + 110 * g.trial, 0.4)
      g.pearls += 4
      heal(12)
    }
    if (g.trial >= 3) summon()
  } else if (g.stage === 1) {
    for (let p of g.targets)
      if (p.hp > 0) {
        p.timer -= dt
        if (p.timer <= 0) {
          volley(p, 7, 112, g.clock)
          p.timer = 3.4
        }
      }
    if (g.trial >= 4) summon()
  } else {
    let ray = g.ray
    if (ray.rescues === undefined) ray.rescues = floor(ray.progress * 3)
    if (ray.snared) {
      ray.warning -= dt
      if (ray.warning <= 0) {
        volley(ray, 8, 105, g.clock)
        ray.warning = 3
      }
      return
    }
    if (dist(ray, g) < 202) {
      ray.progress = min(1, ray.progress + dt / 16)
      if (ray.rescues < 2 && ray.progress >= (ray.rescues + 1) / 3) {
        ray.snared = true
        g.cd = 0
        notify("Snared! Pulse beside the ray")
        ray.warning = 2
      }
      ray.x = g.tide % 2 ? 1420 - 1240 * ray.progress : 180 + 1240 * ray.progress
      ray.y = 560 + 240 * cos(ray.progress * PI * 3)
    }
    if (ray.progress >= 1) summon()
  }
}
function spawn() {
  let type = g.clock < 18 && g.stage === 0 ? 0 : floor(r() * (g.stage === 0 ? 2 : 3))
  let hp = [27, 46, 74][type] * (1 + 0.41 * g.stage + 0.19 * g.tide)
  let p = box(polar(g, tau * r(), rand(420, 630)))
  if (dist(p, g) < 320) p = point(g.x < 800 ? 1450 : 150, rand(90, 1000))
  enemies.push({ ...p, type, hp, angle: 0, flash: 0, size: [15, 20, 23][type], fire: rand(1.7, 3.8) })
}
function tick(dt) {
  if (freeze > 0) {
    freeze -= dt
    return
  }
  if (!g.detour) g.clock += dt
  g.total += dt
  g.cd = max(0, g.cd - dt)
  g.shield -= dt
  g.surge = max(0, (g.surge || 0) - dt)
  g.spawn -= dt
  g.fire -= dt
  rest -= dt
  saveDelay -= dt
  if (saveDelay <= 0) {
    save()
    saveDelay = 4
  }
  if (!muted && ac && ac.currentTime >= nextChord) {
    nextChord = ac.currentTime + (g.boss ? 2.45 : 4.1)
    undertone()
  }
  if (g.hp <= 0) {
    defeat()
    return
  }
  let x = +(keys.has("d") || keys.has("arrowright")) - +(keys.has("a") || keys.has("arrowleft"))
  let y = +(keys.has("s") || keys.has("arrowdown")) - +(keys.has("w") || keys.has("arrowup"))
  if (drag) {
    x = (drag.x - W / 2) / zoom + cam.x - g.x
    y = (drag.y - H / 2) / zoom + cam.y - g.y
    if (hypot(x, y) < 12) x = y = 0
  }
  const speed = glideFactor(dt) * (has(1) ? 292 : 222) * (current() === 1 ? 1.2 : 1) / max(1, hypot(x, y)),
    a = 1 - Math.exp(-dt * 11)
  g.vx += (x * speed - g.vx) * a
  g.vy += (y * speed - g.vy) * a
  g.x += g.vx * dt
  g.y += g.vy * dt
  box(g)
  if (keys.has(" ")) pulse()
  if (mode !== "play") return
  if (g.detour) return detourTick(dt)
  if (!g.boss && rest <= 0) heal(dt * 0.92)
  if (has(2)) heal(dt * 1.25)
  if (has(14)) heal(dt * 3)
  for (let p of loot) {
    let d = dist(p, g)
    if (d < (has(5) ? 210 : 93) + (g.lineage === 3 ? 66 : 0) + 24 * profile.ranks[1])
      Object.assign(p, polar(p, atan2(g.y - p.y, g.x - p.x), min(d, 410 * dt)))
    if (d < 26) {
      g.pearls += p.n
      collectGlide()
      relicEvent("pearl")
      p.gone = true
      burst(p, "#ffdf95", 8, 65)
      tone([523, 659, 784, 988, 1046][g.pearls % 5], 0.26, 0.105)
    }
  }
  loot = loot.filter((p) => !p.gone)
  if (loot.length < 34 && r() < dt * 0.73) drop(point(rand(60, 1540), rand(70, 1030)))
  g.boost = max(0, (g.boost || 0) - dt)
  produce(dt)
  forage(dt)
  trial(dt)
  if (mode !== "play") return
  if (g.spawn <= 0 && enemies.length < (g.boss ? 5 : 12)) {
    spawn()
    g.spawn = max(0.84, (g.boss ? 4.6 : 2.9) - 0.5 * min(g.stage, 2) - 0.18 * g.tide - min(0.95, g.clock / 140))
  }
  if (g.fire <= 0) {
    let e = nearest(g, 388)
    if (e) {
      g.fire = (has(6) ? 0.245 : 0.48) / (has(12) ? 1.4 : 1) / (g.surge > 0 ? 1.5 : 1)
      let damage = (has(8) ? 23 : 14) + 2 * g.stage + (g.lineage === 3 ? 3 : 0)
      damage *= (1 + profile.ranks[4] * 0.08) * (has(15) ? 2 : 1)
      if (has(10)) {
        const second = enemies.find(other => other !== e && other.hp > 0 && dist(other,g) < 400)
        if (second) sting(g, second, damage, "#f4a3ff")
        else sting(g, e, damage * 0.55, "#f4a3ff")
      }
      if (has(16) && ++g.volleyCount % 3 === 0)
        for (const angle of [0,2,4]) sting(polar(g,angle,48), e, 48, "#ffb46d")
      sting(g, e, damage, "#c9fffb")
      if (starRank() && g.sunbell) sting(starPosition(), e, 2 + starRank(), "#ffe167")
      if (has(0)) for (let da of [-0.16, 0.16]) sting(g, e, damage * 0.78, "#ffd2c9", da)
      if (has(3)) for (let i = 0; i < 2; i++) sting(polar(g, t * 1.7 + PI * i, 63), e, 9, "#ffada0")
      tone(335, 0.12, 0.022, 130)
    }
  }
  for (let e of enemies) {
    e.flash -= dt
    e.fire -= dt
    let d = dist(g, e),
      a = atan2(g.y - e.y, g.x - e.x),
      v = ([68, 92, 47][e.type] + g.stage * 12) * (current() === 1 ? 1.15 : 1)
    if (e.type === 1) {
      if (e.fire > 0.68) e.angle = a
      v = e.fire <= 0 ? 310 : e.fire < 0.68 ? 0 : v
      if (e.fire < -0.42) e.fire = 3
    } else e.angle = a
    if (e.type === 2) {
      if (d < 250) v = 0
      if (e.fire < 0) {
        volley(e, 1, 155, a)
        e.fire = 2.2
      }
    }
    Object.assign(e, box(polar(e, e.angle, v * dt)))
    if (d < e.size + 14) hurt(11 + e.type * 3)
  }
  const travel = dt * (has(12) ? 0.8 : 1) * (current() === 2 ? 1.2 : 1)
  for (let s of shots) {
    s.x += s.vx * travel
    s.y += s.vy * travel
    s.life -= dt
    if (dist(s, g) < 20) {
      s.life = 0
      hurt(12)
    }
  }
  shots = shots.filter((s) => s.life > 0)
  for (let b of bolts) {
    if (b.target?.hp > 0) b.a = atan2(b.target.y - b.y, b.target.x - b.x)
    Object.assign(b, polar(b, b.a, 550 * dt))
    b.life -= dt
    let e = nearest(b, 78)
    if (e && dist(b, e) < e.size + 8) {
      hit(e, b.power)
      b.life = 0
    }
  }
  bolts = bolts.filter((b) => b.life > 0)
  enemies = enemies.filter((e) => e.hp > 0)
  for (let p of packets) p.u += dt * 0.95
  packets = packets.filter((p) => p.u < 1)
  if (g.hp <= 0) defeat()
}

// Distinct attack rhythms, with the charge direction locked for its final second.
function deepFight(e, dt, aim, fierce) {
  const crab = g.stage === 3, eel = g.stage === 4
  const gap = dist(g,e)
  if (e.charge <= 0) {
    Object.assign(e,box(polar(e,e.angle,dt * (eel ? 760 : crab ? 415 : 535))))
    if (e.charge <= -0.62) {
      if (eel) volley(e,10,124,e.angle)
      e.charge = (crab ? 6.4 : eel ? 4.1 : 5.3) - (fierce ? 0.65 : 0)
    }
  } else if (e.charge > 1) {
    const strafe = crab ? 1.16 * sin(g.clock * 1.45) : eel ? 0.68 * cos(g.clock * 3) : 0.94
    const direction = gap > 300 ? aim : aim + strafe + (gap < 140 ? PI / 2 : 0)
    Object.assign(e,box(polar(e,direction,dt * (eel ? 127 : 79))))
    if (e.fire <= 0) {
      if (crab) {
        for (const sign of [-1,1]) {
          const claw = polar(e, aim + sign * PI / 2, 70)
          for (let i=0; i<4; i++) volley(claw,1,145 + 8*i,aim - sign * (0.13 + i * 0.19))
        }
        e.fire = fierce ? 1.5 : 2.1
      } else if (eel) {
        for (const side of [-1,0,1]) volley(e,1,192,aim + side * 0.36)
        e.fire = fierce ? 0.84 : 1.1
      } else {
        volley(e,6,131,g.clock * 0.53)
        if (fierce) volley(e,4,162,-g.clock * 0.44)
        e.fire = 0.92
      }
      tone(crab ? 126 : eel ? 247 : 196,0.27,0.075,77)
    }
  }
  if (dist(g,e) < e.size + 16) hurt(crab ? 28 : 23)
}
