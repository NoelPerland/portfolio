// Transient steering skill. Only swimming between pickups charges it.
// Magnetic pulls, pearl value and time spent in a menu cannot extend a glide.
const glide = { links: 0, left: 0, x: 0, y: 0, sample: 0, wake: [] }
const glideWindow = 1.65, glideDuration = 2.8
function resetGlide() {
  glide.links = glide.left = glide.sample = 0
  glide.wake.length = 0
}
function collectGlide() {
  if (glide.links === 3 || g.detour || g.vx ** 2 + g.vy ** 2 < 80 ** 2) return
  if (glide.links && hypot(g.x - glide.x,g.y - glide.y) < 40) return
  glide.x = g.x
  glide.y = g.y
  glide.links++
  glide.left = glide.links === 3 ? glideDuration : glideWindow
  if (glide.links === 3) tone(330,0.64,0.13,990)
}
function glideFactor(dt) {
  if (!glide.links) return 1
  glide.left -= dt
  if (glide.left <= 0 || g.detour) {
    resetGlide()
    return 1
  }
  if (glide.links !== 3) return 1
  // Sample the actual route on the simulation clock, including bends and stops.
  if (!soft && (glide.sample -= dt) <= 0) {
    const speed = max(80,hypot(g.vx,g.vy))
    const wake = glide.wake
    const p = wake.length === 18 ? wake.pop() : {}
    p.x = g.x
    p.y = g.y
    p.nx = -g.vy / speed
    p.ny = g.vx / speed
    wake.unshift(p)
    glide.sample += 1 / 30
  }
  const ramp = min(1,(glideDuration - glide.left) / 0.21,glide.left / 0.5)
  return 1 + 0.25 * ramp * ramp * (3 - 2 * ramp)
}
function drawGlide() {
  if (!glide.links || g.detour) return
  const active = glide.links === 3
  const remaining = glide.left / (active ? glideDuration : glideWindow)
  c.save()
  if (active && !soft && glide.wake.length > 1) {
    const tail = glide.wake.at(-1)
    const light = c.createLinearGradient(g.x,g.y,tail.x,tail.y)
    light.addColorStop(0,"#ecfffa")
    light.addColorStop(0.45,"#8dfffdda")
    light.addColorStop(1,"#63ddd200")
    const opacity = min(1,remaining * 5,hypot(g.vx,g.vy) / 80)
    for (const side of [-1,1]) {
      c.beginPath()
      for (let i=0; i<glide.wake.length; i++) {
        const p = glide.wake[i]
        const width = side * (17 + i * 0.95 + 4 * sin(i * 0.41 + glide.left * 6))
        c.lineTo(p.x + p.nx * width,p.y + p.ny * width)
      }
      c.lineJoin = "round"
      c.strokeStyle = light
      c.lineWidth = 6
      c.globalAlpha = opacity * 0.19
      c.stroke()
      c.globalAlpha = opacity
      c.lineWidth = 1.6
      c.stroke()
    }
  }
  // Three etched notches beside the bell. The shrinking arc also works with motion reduced.
  c.globalAlpha = 1
  const ink = active ? "#abfff9" : "#ffda8f"
  arc(g.x,g.y,52,"#041720d9",4,0.45,-0.45)
  arc(g.x,g.y,52,ink,2.4,-0.45 + 0.9 * remaining,-0.45)
  for (let i=0; i<3; i++) {
    const angle = (i - 1) * 0.27
    const x = g.x + cos(angle) * 63, y = g.y + sin(angle) * 63
    c.beginPath()
    c.moveTo(x,y-5)
    c.lineTo(x+4,y)
    c.lineTo(x,y+5)
    c.lineTo(x-4,y)
    c.closePath()
    c.fillStyle = i < glide.links ? ink : "#042133"
    c.fill()
    c.strokeStyle = i < glide.links ? "#052034" : "#b2ccc9"
    c.lineWidth = 1.2
    c.stroke()
  }
  c.restore()
}
