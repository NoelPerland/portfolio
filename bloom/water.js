// Painterly backgrounds stay on a cached canvas. The current, silt and
// backlit swimmers use independent motion in front of it.
const deepInk = "#041320"
function habitat(ctx,id,w,h) {
  if (!seas.naturalWidth) return
  const portrait = w < h
  const sw = portrait ? 472 : 760
  const left = (id%2)*768 + (portrait ? (id%2 ? 288 : 6) : 4)
  ctx.drawImage(seas,left,floor(id/2)*341+5,sw,331,0,0,w,h)
}

function setSea(id) {
  zoneId = id
  const title = !active
  layer = document.createElement("canvas")
  layer.width = canvas.width
  layer.height = canvas.height
  const b = layer.getContext("2d")
  b.scale(D,D)
  b.fillStyle = deepInk
  b.fillRect(0,0,W,H)
  if (title && cover.naturalWidth) {
    const scale = max(W/cover.width,H/cover.height)
    b.drawImage(cover,(W-cover.width*scale)*0.84,0,cover.width*scale,cover.height*scale)
  } else if (!title) habitat(b,id,W,H)
  const vertical = b.createLinearGradient(0,0,0,H)
  if (title && W <= 740 && H > W)
    b.fillStyle = gradient(vertical,"#00131c00","#02131c15","#001019e6","#010d14f7")
  else if (title)
    b.fillStyle = gradient(b.createLinearGradient(0,0,W,0),"#010c126e","#00091032","#011a2300")
  else
    b.fillStyle = gradient(vertical,"#000d19a6","#030e1b45","#00182929","#000915a6")
  b.fillRect(0,0,W,H)
  let seed = 121 + id
  const f = () => (seed = Math.imul(1664525,seed) + 1013904223 >>> 0) / 4294967296
  dust = Array.from({length: min(390,85+floor(W*H/3900))},() => [f()*W,f()*H,0.35+f()**4*1.65,f()*tau])
  school = Array.from({length: 28},() => [f(),f(),2+f()*5])
}

function ocean(title) {
  const px = title || soft ? 0 : (cam.x-hub.x)*0.055
  const py = title || soft ? 0 : (cam.y-hub.y)*0.047
  if (title || soft) c.drawImage(layer,0,0,W,H)
  else c.drawImage(layer,-44-px,-27-py,W+88,H+54)
  if (!soft) {
    const shaft = W * (title ? 0.75 : [0.26,0.18,0.53,0.21,0.36,0.5][zoneId])
    const light = gradient(c.createLinearGradient(0,0,0,H*0.85),"#c9ffff0a","#c4f6ff04","#b8fffc00")
    for (let i=0;i<8;i++) {
      const x = shaft + sin(i*14.3+t*0.073)*W*0.12
      const end = x + (x-shaft)*1.3 - H*(title ? 0.51 : -0.32)
      path([[x,0],[x+W*0.014,0],[end+W*0.084,H],[end,H]],light)
    }
  }
  for (const [seed,drift,size] of school) {
    const x = ((seed*W*0.46+t*16)%(W+120))-30
    const y = H*(0.39+0.086*sin(x/W*6+t*0.16)+drift*0.12)+4*sin(t*1.5+seed*28)
    const col = "#02161e77"
    oval(x,y,size,size*0.28,col)
    const u = size*(1.55+0.22*sin(t*7+seed*12))
    path([[x-size*0.6,y],[x-u,y-size*0.47],[x-u,y+size*0.47]],col)
  }
  for (const [x,y,size,a] of dust) {
    c.globalAlpha = 0.34 + 0.29*sin(a+t*0.8)
    dot((x+W+sin(a+t*0.4)*14-px*size)%W,((y-t*size*4-py*size)%H+H)%H,size,a>4?"#fbe2a5":"#a8e7eb")
  }
  c.globalAlpha = 1
}
// Pre-filter the fine radial canals once for smaller bells and distant swimmers.
let smallBells
function smallAtlas() {
  if (!smallBells) {
    smallBells = document.createElement("canvas")
    smallBells.width = smallBells.height = 576
    const ctx = smallBells.getContext("2d")
    ctx.imageSmoothingQuality = "high"
    ctx.drawImage(sprite,0,0,576,576)
  }
  return smallBells
}
function medusa(x,y,h,angle,phase=0) {
  if (!sprite.naturalWidth) return
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  const i = floor((t*0.69+phase)*12)%12
  const source = h*D < 220 ? smallAtlas() : sprite
  const fw = source.width/4, fh = source.height/3
  c.drawImage(source,(i%4)*fw,floor(i/4)*fh,fw,fh,-h*0.375,-h*0.24,h*0.75,h)
  c.restore()
}
function titleArt() {
  const tall = W<=740 && H>W
  const h = tall ? min(W*1.12,H*(H<700 ? 0.398 : 0.48)) : min(W*0.635,H*0.96)
  const x = W*(tall ? 0.54 : 0.73)+h*0.015*sin(t*0.55)
  const y = H*(tall ? 0.14 : 0.31)+h*0.014*cos(t*1.15)
  c.globalAlpha = 0.38
  medusa(x-h*0.34,y+h*0.32,h*0.13,0.48,0.38)
  medusa(x+h*0.302,y+h*0.37,h*0.21,-0.23,0.6)
  c.globalAlpha = 1
  haze(x,y,h*0.45,"#ffa27738")
  medusa(x,y,h,0.32+0.075*sin(t*0.47))
  if (tall) {
    c.fillStyle = gradient(c.createLinearGradient(0,H*0.32,0,H*0.66),"#01131c00","#01131cb5","#01131c00")
    c.fillRect(0,H*0.32,W,H*0.34)
  }
}
