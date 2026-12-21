// Contour lines sampled from a repeatable height field, separate from gameplay RNG.
const soundings = [[10,70],[25,32],[43,54],[58,78],[73,45],[90,24]]
function chartLine(next) {
  return zones.map((_,i) => '<i class="' + (i===next ? 'here' : i<next ? 'cleared' : '') + '"></i>').join("")
}
let chartBase
function bathymetry() {
  if (chartBase) return chartBase
  const tile = document.createElement("canvas")
  const w = tile.width = 1080, h = tile.height = 432
  const ctx = tile.getContext("2d"), image = ctx.createImageData(w,h)
  let seed = 121
  const noise = createNoise2D(() => (seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296)
  for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
    const u = x/500, v = y/420
    const z = 0.53 + 0.32*noise(u,v) + 0.11*noise(3*u,3*v) + 0.035*noise(9*u,9*v)
    const edge = (z*15)%1 < 0.065
    const shade = floor(z*15)*2 + (edge?26:0) + (!(x%90) || !(y%72) ? 11:0)
    const k = (y*w+x)*4
    image.data[k] = 2+shade*0.8
    image.data[k+1] = 21+shade*1.6
    image.data[k+2] = 30+shade*1.7
    image.data[k+3] = 255
  }
  ctx.putImageData(image,0,0)
  ctx.setLineDash([6,8])
  path(soundings.map(([x,y])=>[w*x/100,h*y/100]),"#ebd9b8",2,ctx)
  chartBase = tile
  return tile
}
function chart(back,selection) {
  const dive = active ? g : saved
  const stage = dive?.stage ?? (profile.fullBest ? 5 : 0)
  const id = selection ?? stage
  const [name,guardian,trial,advice] = zones[id]
  const map = document.createElement("div")
  map.className = "soundings"
  map.append(bathymetry())
  soundings.forEach(([x,y],i) => {
    const pin = button(String(i+1),() => chart(back,i),id===i?"primary":"")
    pin.style.left = x+"%"
    pin.style.top = y+"%"
    pin.setAttribute("aria-label",zones[i][0])
    pin.setAttribute("aria-pressed",String(i===id))
    map.append(pin)
  })
  const info = document.createElement("section")
  info.className = "location"
  const visited = profile.seen.includes(id)
  info.innerHTML = "<h3>" + name + "</h3><span>" + (visited ? guardian+" defeated" : id===stage ? "Current habitat" : "Uncharted") +
    "</span><p>" + trial + ". " + (visited ? advice : "") + "</p>"
  const banner = document.createElement("canvas")
  banner.width = 980
  banner.height = 200
  habitat(banner.getContext("2d"),id,980,200)
  info.prepend(banner)
  menu("Dive chart","Select a habitat to see its trial.",back,[map,info],[button("Back",back,"primary"),button("Field journal",()=>journal(()=>chart(back,id)))])
  if (selection !== undefined) map.children[id+1].focus({preventScroll:true})
}
