// Compass, HUD and drawing share the simulation's moving objectives.
const horizonTotal = [6, 6, 8]
const horizonKinds = ["clamps", "spark", "eclipse"]
const prismTime = 2.2
const horizonColors = ["#ffac53", "#7efff5", "#ffed77"]

function horizonStart() {
  g.targets = []
  g.trial = 0
  g.relay = { carrying: false, charge: 0, flare: 0 }
}

function validHorizon(s) {
  const r = s.relay, w = s.boss?.ward
  const inside = (v, maxValue) => Number.isFinite(v) && v >= 0 && v <= maxValue
  return Array.isArray(s.targets) && !s.targets.length &&
    Number.isInteger(s.trial) && inside(s.trial, horizonTotal[s.stage - 3]) &&
    !!r && typeof r.carrying === "boolean" && inside(r.charge, prismTime) && inside(r.flare, 3) &&
    (!w || (w.kind === horizonKinds[s.stage - 3] && Number.isInteger(w.step) &&
      inside(w.step, 1) && Number.isFinite(w.x) && Number.isFinite(w.y)))
}

function horizonGoal() {
  if (g.boss) return g.boss.ward || g.boss
  const turn = g.tide % 2 ? -1 : 1
  const offset = g.tide * 1.77
  if (g.stage === 3) {
    // The destination lies across the caldera from the pickup.
    const a = offset + g.trial * PI / 3
    return polar(hub, a + (g.relay.carrying ? PI : 0), 428)
  }
  if (g.stage === 4) {
    const a = offset + turn * g.clock * 0.19 + g.trial * 2.47
    return point(hub.x + 568 * cos(a), hub.y + 375 * sin(a))
  }
  const a = offset + g.trial * 2.75 + turn * 0.28 * sin(g.clock * 0.82)
  return point(hub.x + 621 * cos(a), hub.y + 419 * sin(a))
}

function horizonReward(p) {
  const col = horizonColors[g.stage - 3]
  burst(p, col, 14)
  wave(p, 108, col)
  tone(460 + g.trial * 43, 0.36, 0.14, 900)
  g.trial++
  g.pearls += 3
  heal(6)
}

function horizonTrial(dt) {
  if (g.trial >= horizonTotal[g.stage - 3]) return summon()
  const p = horizonGoal(), d = dist(p, g), r = g.relay
  if (g.stage === 3) {
    if (d > 62) return
    if (r.carrying) horizonReward(p)
    else {
      wave(p, 94, "#ffd287")
      tone(392, 0.26, 0.12, 585)
      volley(p, 6, 105, g.clock)
      g.shield = max(g.shield, 0.75)
    }
    r.carrying = !r.carrying
  } else if (g.stage === 4) {
    // Charge is cumulative so dodging a volley cannot erase a near-complete prism.
    if (d < 107 && r.charge < prismTime) {
      r.charge = min(prismTime, r.charge + dt)
      if (r.charge === prismTime) {
        g.cd = 0
        tone(720, 0.29, 0.14, 1120)
        wave(p, 138, "#9effde")
      }
    }
  } else {
    r.flare -= dt
    if (r.flare <= 0) {
      volley(hub, 14, 156, g.trial * 0.43)
      r.flare = 3
    }
    if (d < 62) {
      horizonReward(p)
      g.shield = max(g.shield, 1.25)
      g.cd = 0
    }
  }
}

function horizonWard(e) {
  const w = { kind: horizonKinds[g.stage - 3], step: 0 }
  placeHorizonWard(e, w)
  return w
}

function placeHorizonWard(e, w) {
  let p
  if (w.kind === "clamps") {
    const a = w.step * PI + 0.46 * sin(g.clock * 0.75)
    p = polar(hub, a, 392)
  } else if (w.kind === "spark") {
    const a = g.clock * 0.39 + PI * w.step
    p = polar(hub, a, 330)
  } else {
    const a = atan2(hub.y - e.y, hub.x - e.x)
    p = w.step ? e : box(polar(e, a, 510))
  }
  w.x = p.x
  w.y = p.y
}

function horizonGuardian(e, dt) {
  const w = e.ward
  e.flash = 0
  e.angle = atan2(g.y - e.y, g.x - e.x)
  e.fire -= dt
  if (e.fire <= 0) {
    volley(e, 9 + g.stage, 110, g.clock)
    e.fire = 2.9
  }
  placeHorizonWard(e, w)
  if (w.kind === "clamps" || w.step && w.kind === "eclipse" || dist(g, w) > 61) return
  advanceHorizonWard(e)
}

function advanceHorizonWard(e) {
  const w = e.ward
  if (w.step) return breakShield(e)
  wave(w, 108, "#aaffcf")
  tone(544, 0.4, 0.14, 988)
  w.step = 1
  placeHorizonWard(e, w)
  g.cd = 0
  g.shield = max(g.shield, 1)
}

function horizonCanPulse() {
  if (g.stage < 3 || !evolved()) return false
  const w = g.boss?.ward
  if (w) {
    if (w.kind === "clamps") return dist(g, w) < 121
    return w.kind === "eclipse" && w.step === 1 && dist(g, w) < 158
  }
  return !g.boss && g.stage === 4 && g.relay.charge >= prismTime && dist(g, horizonGoal()) < 107
}

function horizonPulse() {
  if (!horizonCanPulse()) return
  if (g.boss) advanceHorizonWard(g.boss)
  else {
    horizonReward(horizonGoal())
    g.relay.charge = 0
  }
}

function horizonHints() {
  const w = g.boss?.ward
  if (w) {
    if (w.kind === "clamps")
      return ["Crack the clamps " + w.step + "/2", horizonCanPulse() ? "Pulse inside the clamp!" : "Swim into the orange lock and Pulse."]
    if (w.kind === "spark")
      return ["Ground the sparks " + w.step + "/2", "Catch the moving lightning twice."]
    return w.step
      ? ["Break the eclipse", horizonCanPulse() ? "Pulse now!" : "Carry the sun to the Regent and Pulse."]
      : ["Steal the sun", "Swim through the golden disc."]
  }
  const progress = " " + g.trial + "/" + horizonTotal[g.stage - 3]
  if (g.stage === 3)
    return ["Fire the forges" + progress, g.relay.carrying ? "Carry the ember to the open forge." : "Pick up the ember. Watch for sparks!"]
  if (g.stage === 4)
    return ["Light the prisms" + progress, horizonCanPulse() ? "Pulse now to light the prism!" :
      "Swim inside the moving ring. Charge " + floor(100 * g.relay.charge / prismTime) + "%"]
  return ["Cross the sun gates" + progress, "Dodge solar flares. Each gate recharges Pulse."]
}

function horizonDraw() {
  const w = g.boss?.ward
  if (!evolved() || g.boss && !w) return
  const p = horizonGoal(), col = horizonColors[g.stage - 3]
  const ready = horizonCanPulse()
  const radius = w ? (w.kind === "clamps" ? 121 : w.kind === "eclipse" && w.step ? 158 : 61)
    : g.stage === 4 ? 107 : 62
  const pulseColor = ready ? "#8affba" : col
  if (w) {
    dot(g.boss.x, g.boss.y, 92, "#85fff625")
    arc(g.boss.x, g.boss.y, 92, "#89ffe7", 3)
    path([[g.boss.x, g.boss.y], [p.x, p.y]], col + "88", 4)
  }
  haze(p.x, p.y, radius + 24, col + "70")
  arc(p.x, p.y, radius, "#062747", 7)
  arc(p.x, p.y, radius, pulseColor, ready ? 6 : 3)
  if (g.stage === 3) {
    if (!w && !g.relay.carrying) {
      gardenArt(c, 11, p.x, p.y, 70)
      dot(p.x, p.y, 10, "#ff7827")
    } else {
      for (let j = 0; j < 6; j++) {
        const a = j * PI / 3
        arc(p.x, p.y, 37, col, 15, a + 0.83, a)
      }
      if (w) {
        arc(p.x, p.y - 5, 12, "#fff8d5", 6, tau, PI)
        path([[p.x - 16,p.y + 6],[p.x + 16,p.y + 6]], "#fff8d5", 19)
      }
    }
  } else if (g.stage === 4) {
    if (w) {
      const bolt = [[10,-39],[-26,4],[-4,4],[-11,38],[26,-7],[6,-7]]
      path(bolt.map(([x,y]) => [x + p.x,y + p.y]), "#fff9ac")
    } else {
      const x = p.x, y = p.y
      path([[x,y-44],[x-24,y],[x,y+44],[x+24,y]], "#4c6ded")
      path([[x,y-44],[x-24,y],[x,y+14]], "#bffffe")
      path([[x,y-44],[x+24,y],[x,y+14]], "#29e3ef")
      arc(x, y, 98, "#fff5ab", 8, tau * g.relay.charge / prismTime - PI / 2, -PI / 2)
    }
  } else {
    if (!w && g.relay.flare < 1) arc(hub.x, hub.y, 28 + g.relay.flare * 64, "#ff7a66", 5)
    for (let j = 0; j < 12; j++) {
      const a = j * PI / 6 + t * 0.6
      const u = polar(p, a, radius + 11)
      oval(u.x, u.y, 10, 4, col, a)
    }
    if (w && !w.step) dot(p.x, p.y, 28, "#ffdf63")
  }
  if (w ? w.kind === "eclipse" && w.step : g.relay.carrying)
    gardenArt(c, 11, g.x, g.y - 45, 50)
}
