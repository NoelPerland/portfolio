// Excursions use their own clock. Moving objectives resume in place after a reload.
const detourNames = ["Ray nursery", "Pearl divers", "Moonball"]
const detourDescriptions = [
  "Gather lost manta pups and guide them home.",
  "Wake giant clams and hunt their crystal keys.",
  "Strike a little moon into floating lanterns.",
]
const detourRounds = [5, 4, 13]
function makeDetour(kind, stage) {
  return { kind, stage, clock: 0, round: 0, mask: 0, x: hub.x, y: hub.y }
}
function validDetour(d) {
  return !!d && Number.isInteger(d.kind) && d.kind >= 0 && d.kind < 3 &&
    Number.isInteger(d.stage) && d.stage >= 0 && d.stage < 6 &&
    Number.isFinite(d.clock) && d.clock >= 0 &&
    Number.isInteger(d.round) && d.round >= 0 && d.round < detourRounds[d.kind] &&
    Number.isInteger(d.mask) && d.mask >= 0 && d.mask <= [15,15,2][d.kind] &&
    Number.isFinite(d.x) && d.x >= 45 && d.x <= 1555 &&
    Number.isFinite(d.y) && d.y >= 55 && d.y <= 1045
}

// Nursery switches from circling rays to weaving rays. In the treasure hunt,
// the second route splits the crystals into counter-rotating orbits.
function detourPoint(i) {
  const d = g.detour, alt = d.stage % 2, t = d.clock
  const offset = d.stage * 1.17 + d.round * 2.45
  if (d.kind === 0) {
    if (i === 4) return polar(hub, offset - 0.6, 166)
    // The last two schools travel as twins. One well-placed Pulse calls both.
    const spacing = d.round < 3 ? i * PI / 2 : floor(i/2)*PI + (i%2)*0.22
    const a = spacing + offset + (alt ? 0.49 * sin(t * 0.42 + i) : t * 0.18)
    return point(800 + (577 + 66 * sin(i + t)) * cos(a), 550 + (355 + 60 * cos(2*i + t)) * sin(a))
  }
  if (d.kind === 1) {
    if (i === 3) return polar(hub, offset, 319)
    const a = offset + i * tau / 3 + 0.48 + t * (alt && i === 1 ? -0.21 : 0.16)
    return point(800 + (alt && i === 1 ? 385 : 622) * cos(a), 550 + 390 * sin(a))
  }
  const a = offset + (alt ? 0.28 * sin(t * 0.8) : 0)
  return point(800 + 601 * cos(a), 550 + 390 * sin(a))
}
function detourIndex() {
  const d = g.detour, n = d.kind === 0 ? 4 : 3
  if (d.kind === 1 && !d.mask) return n
  let best = n, distance = Infinity
  for (let i = 0; i < n; i++) {
    if (d.mask & (1 << i)) continue
    const gap = dist(g, detourPoint(i))
    if (gap < distance) {
      distance = gap
      best = i
    }
  }
  return best
}
function detourTarget() {
  const d = g.detour
  return d.kind === 2 ? d : detourPoint(detourIndex())
}
function sealedKey(d,i) {
  return d.round >= 2 && i === d.round - 2
}
function detourReady() {
  const d = g.detour
  if (!d) return false
  if (d.kind === 2) return d.mask === 0 && dist(g,d) <= 109
  if (d.kind === 1) {
    if (!d.mask) return dist(g,detourPoint(3)) <= 119
    const i = detourIndex()
    return i < 3 && sealedKey(d,i) && dist(g,detourPoint(i)) <= 110
  }
  return d.mask !== 15 && dist(g,detourTarget()) <= 102
}
function detourChime(p, big = false) {
  const color = big ? "#ffe27d" : "#7affdf"
  wave(p, big ? 192 : 87, color)
  burst(p, color, big ? 26 : 13)
  tone(big ? 523 : 392, 0.37, 0.16, big ? 1046 : 587)
  g.cd = 0
}
function detourScore(p) {
  const d = g.detour
  detourChime(p,true)
  d.mask = 0
  const bonus = d.kind === 2 && d.power
  d.power = false
  d.round += bonus ? 2 : 1
  if (d.round >= detourRounds[d.kind]) finishDetour()
  else if (bonus) notify("Power shot! Two lanterns lit.")
}
function detourPulse() {
  if (!detourReady()) return
  const d = g.detour
  detourChime(detourTarget())
  if (d.kind === 0) {
    for (let i=0; i<4; i++) if (dist(g,detourPoint(i)) <= 102) d.mask |= 1 << i
  } else if (d.kind === 1) d.mask |= 1 << detourIndex()
  else {
    d.mask = dist(g,d) <= 58 ? 2 : 1
    d.power = d.round >= 4 && d.mask === 2 && d.round < detourRounds[2] - 1
  }
}
function detourTick(dt) {
  const d = g.detour
  d.clock += dt
  if (d.kind === 2) {
    if (!d.mask) return
    const goal = detourPoint(0), distance = dist(d,goal)
    if (distance <= 35) return detourScore(d)
    const step = min(1, dt * (d.mask === 2 ? 489 : 307) / distance)
    d.x += (goal.x - d.x) * step
    d.y += (goal.y - d.y) * step
    return
  }
  if (d.mask === 15) {
    const home = detourPoint(d.kind === 0 ? 4 : 3)
    if (dist(g,home) < 91) detourScore(home)
  } else if (d.kind === 1 && d.mask) {
    for (let i = 0; i < 3; i++) {
      if (d.mask & (1 << i)) continue
      const p = detourPoint(i)
      if (!sealedKey(d,i) && dist(g,p) <= 59) {
        d.mask |= 1 << i
        detourChime(p)
      }
    }
  }
}
function detourHints() {
  const d = g.detour
  const title = detourNames[d.kind] + " " + d.round + "/" + detourRounds[d.kind]
  const count = (d.mask & 1) + ((d.mask >> 1) & 1) + ((d.mask >> 2) & 1)
  let hint
  if (d.kind === 0) hint = d.mask === 15 ? "Guide the pups to the coral nest." :
    (count + (d.mask >> 3)) + "/4 pups · " + (detourReady() ? "Pulse to call this ray!" : d.round >= 3 ? "Pulse between twins to call both." : "Swim close to a ray and Pulse.")
  if (d.kind === 1) hint = !d.mask ? "Pulse near the shell to reveal crystals." :
    d.mask === 15 ? "Return to the shell for your pearl!" : sealedKey(d,detourIndex()) ? "Pulse at the gold crystal to free it." : count + "/3 keys · Swim through the crystals."
  if (d.kind === 2) hint = d.mask ? "Follow the moon to the next lantern!" :
    d.round >= 4 && d.round < 12 ? "Pulse in the inner ring for two points!" : dist(g,d) <= 58 ? "Pulse now for a power shot!" : "Pulse by the moon. Get closer for speed."
  return [title,hint]
}

function drawDetour() {
  const d = g.detour, t = soft ? 0 : d.clock, gold = "#ffe080", mint = "#77ffdb"
  const pulseRing = (p,r) => {
    arc(p.x,p.y,r,"#16304f99",7)
    arc(p.x,p.y,r,detourReady() ? mint : gold,3)
  }
  c.save()
  if (d.kind === 0) {
    const nest = detourPoint(4)
    for (let i = 0; i < 12; i++) {
      const a = i * tau / 12, p = polar(nest,a,74)
      oval(p.x,p.y,31 + 4*sin(i+t*2),14,"#522653",a)
      oval(p.x,p.y,28 + 4*sin(i+t*2),11,i%2 ? "#fd718c" : "#ffa358",a)
      dot(p.x,p.y,5,"#ffdfb6")
    }
    dot(nest.x,nest.y,57,"#2524459a")
    arc(nest.x,nest.y,56,d.mask === 15 ? mint : "#ffc1b4",4)
    const nearest = detourIndex()
    for (let i = 0; i < 4; i++) {
      const following = d.mask & (1 << i)
      const p = following ? polar(g, i*PI/2 + t*0.9, 68) : detourPoint(i)
      if (!following) {
        haze(p.x,p.y,69,"#67fff565")
        if (i === nearest) pulseRing(p,102)
      }
      c.save()
      c.translate(p.x,p.y)
      c.rotate(atan2(g.y-p.y,g.x-p.x))
      ray(point(0,0),following ? 15 : 32,[mint,gold,"#ff9bbd","#8adfff"][i])
      c.restore()
    }
  } else if (d.kind === 1) {
    const shell = detourPoint(3)
    c.save()
    c.translate(shell.x,shell.y)
    oval(0,18,79,31,"#351d58")
    for (let j = -3; j <= 3; j++) {
      const a = j * 0.41
      oval(49*sin(a),17-49*cos(a),21,50,"#632967",a)
      oval(49*sin(a),17-49*cos(a),17,45,j%2 ? "#ff85ab" : "#ffa58e",a)
    }
    oval(0,11,71,22,"#8a3766")
    if (d.mask === 15) {
      haze(0,-12,98,"#ffeba0b0")
      dot(0,-12,28,"#ffe7a9")
      dot(0,-15,24,"#fff9de")
      dot(-9,-25,9,"#ffffff")
    }
    oval(0,26,70,12,"#ffad94")
    c.restore()
    if (!d.mask || d.mask === 15) pulseRing(shell,d.mask ? 91 : 119)
    else for (let i = 0; i < 3; i++) {
      if (d.mask & (1 << i)) continue
      const p = detourPoint(i)
      c.save()
      c.translate(p.x,p.y)
      c.rotate(0.25*sin(t*3+i))
      haze(0,0,72,"#99ffff99")
      path([[0,-40],[26,-4],[0,39],[-26,-4]],"#122761")
      path([[0,-34],[21,-4],[0,31],[-21,-4]],"#4ca8f8")
      path([[0,-34],[0,31],[-21,-4]],"#76ffec")
      path([[0,-34],[21,-4],[-21,-4]],"#efffff")
      if (sealedKey(d,i)) {
        arc(0,0,104,gold,5)
        arc(0,0,85,gold,2)
        dot(0,0,12,gold)
      } else arc(0,0,57,mint,2)
      c.restore()
    }
  } else {
    const goal = detourPoint(0)
    c.setLineDash([6,13])
    path([[d.x,d.y],[goal.x,goal.y]],"#ffefa07a",3)
    c.setLineDash([])
    haze(goal.x,goal.y,123,"#ffb32f85")
    for (let i = 0; i < 8; i++) {
      const a = i * PI/4 + t * 0.4, p = polar(goal,a,69)
      oval(p.x,p.y,19,10,"#ff8463",a)
      dot(p.x,p.y,6,gold)
    }
    arc(goal.x,goal.y,53,"#fe7950",10)
    arc(goal.x,goal.y,53,gold,5)
    if (!d.mask) {
      pulseRing(d,109)
      arc(d.x,d.y,58,dist(g,d) <= 58 ? mint : d.round >= 4 ? gold : "#ffffff96",3)
    }
    haze(d.x,d.y,83,"#aefff7b0")
    dot(d.x,d.y,35,"#452562")
    dot(d.x,d.y,31,"#8a90ff")
    dot(d.x-4,d.y-5,26,"#d4f4ff")
    dot(d.x-14,d.y-16,9,"#ffffff")
    dot(d.x+10,d.y+8,6,"#b2ccff")
    dot(d.x+15,d.y-5,4,"#b2ccff")
  }
  c.restore()
}
