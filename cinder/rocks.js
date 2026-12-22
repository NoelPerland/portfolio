// One light-raked, triangulated height field per sprite. Keep all texture work
// off the animation path. Only cracks and their pulse respond to current HP.
const drawRock = (() => {
  const cache = new Map()
  const colors = ['#ffa953','#ff5e30','#28e0ff','#b276ff','#ffdb28']
  const hot = ['#ffe2ac','#ffc084','#aaffff','#f2caff','#fffbc1']
  const tau = Math.PI * 2
  const side = 224
  const variants = 8

  function bake(kind, variant) {
    let n = 41731 + variant * 17031 + kind * 1279
    const rnd = () => (n = (Math.imul(n,1664525) + 1013904223) >>> 0) / 4294967296
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = side
    const c = canvas.getContext('2d',{willReadFrequently:true})
    c.translate(side/2,side/2)

    // Sample a ragged perimeter with lower-frequency bulges. The intermediate
    // rings reuse that profile so the facets belong to the same stone.
    const count = 24
    const phase = rnd()*tau
    const shape = Array.from({length:count}, (_,i) => {
      const a = i*tau/count + phase
      return 89 + Math.sin(3*a+phase)*8 + Math.cos(5*a-phase)*6 + (rnd()-.5)*12
    })
    let last
    const center = [rnd()*24-12,rnd()*24-12,94]
    function face(a,b,d) {
      const x = b[0]-a[0], y = b[1]-a[1], z = b[2]-a[2]
      const u = d[0]-a[0], v = d[1]-a[1], w = d[2]-a[2]
      const nx = y*w-z*v, ny = z*u-x*w, nz = x*v-y*u
      const len = Math.hypot(nx,ny,nz) || 1
      const light = Math.max(0,(-.63*nx-.69*ny+.35*nz)/len)
      const bounce = Math.max(0,(nx*.8+ny*.48)/len)
      const ao = Math.max(0,1-(a[0]+a[1]+b[0]+b[1]+d[0]+d[1])/420)
      const base = (9+rnd()*17)*ao
      const key = light*(55+rnd()*90)*(.44+.56*ao)
      c.beginPath()
      c.moveTo(a[0],a[1]); c.lineTo(b[0],b[1]); c.lineTo(d[0],d[1]); c.closePath()
      c.fillStyle = 'rgb('+(base+key*1.12+bounce*9)+','+(base+key*.87+bounce*21)+','+(base*1.19+key*.7+bounce*34)+')'
      c.fill()
      if (light>.28 && rnd()<.5) {
        c.strokeStyle = 'rgba(255,215,159,'+light*rnd()*.54+')'
        c.lineWidth = rnd()*1.8
        c.beginPath(); c.moveTo(a[0],a[1]); c.lineTo(b[0],b[1]); c.stroke()
      }
    }
    const contour = new Path2D()
    for (let j=1;j<=6;j++) {
      const ring = shape.map((radius,i) => {
        const a = i*tau/count+phase+(rnd()-.5)*.11
        const t = (j+(j===6 ? 0 : (rnd()-.5)*.6))/6
        return [Math.cos(a)*radius*t,Math.sin(a)*radius*t,
          89*Math.sqrt(1-t*t)+(rnd()-.5)*17+Math.sin(4*a+phase)*7]
      })
      if (j===6) {
        for (const [x,y] of ring) contour.lineTo(x,y)
        contour.closePath()
        c.fillStyle = '#0c111a'
        c.lineWidth = 3; c.strokeStyle = '#040910'; c.stroke(contour)
      }
      // The solid backing must go behind all previously emitted facets.
      if (j===6) {
        c.globalCompositeOperation = 'destination-over'
        c.fill(contour)
        c.globalCompositeOperation = 'source-over'
      }
      for (let i=0;i<count;i++) {
        const k=(i+1)%count
        if (!last) face(center,ring[i],ring[k])
        else {
          face(last[i],ring[i],ring[k])
          face(last[i],ring[k],last[k])
        }
      }
      last=ring
    }

    c.clip(contour)
    // Pits and occlusion, with narrow, bright lower lips.
    for(let i=0;i<36;i++) {
      const x=rnd()*180-90, y=rnd()*180-90, r=1+rnd()**3*9
      c.fillStyle='#050910a1'
      c.beginPath(); c.ellipse(x,y,r,.74*r,.45,0,tau); c.fill()
      c.strokeStyle='#ffe1b237'
      c.lineWidth=1.2
      c.beginPath(); c.ellipse(x,y,r,.74*r,.45,.2,2.1); c.stroke()
    }
    const image=c.getImageData(0,0,side,side)
    const pixels=image.data
    for(let i=0;i<pixels.length;i+=4) {
      if (!pixels[i+3]) continue
      const grain=(rnd()-.52)*(21+pixels[i]*.39)
      pixels[i]+=grain; pixels[i+1]+=grain; pixels[i+2]+=grain
    }
    c.putImageData(image,0,0)
    const rim=c.createLinearGradient(-68,-70,67,70)
    rim.addColorStop(0,'#ffe4ae'); rim.addColorStop(.48,'#d0ac9355')
    rim.addColorStop(.65,'#928b9a44'); rim.addColorStop(1,'#82aaceaa')
    c.lineWidth=3.6; c.strokeStyle=rim; c.stroke(contour)

    const ox = rnd()*44-22, oy=rnd()*44-22
    const light=c.createRadialGradient(ox,oy,0,ox,oy,81)
    light.addColorStop(0,colors[kind]+'b0')
    light.addColorStop(1,colors[kind]+'00')
    c.fillStyle=light; c.fillRect(-112,-112,224,224)
    const ore=new Path2D(), damage=[]
    const seams = variant%3 === 0 ? [0,4] : variant%3 === 1 ? [0,2,5] : [0,3,6]
    for(let j=0;j<9;j++) {
      const p=new Path2D()
      let x=ox, y=oy
      const a=phase+j*tau/9+(rnd()-.5)*.49
      const mineral = seams.includes(j)
      p.moveTo(x,y)
      for(let i=0;i<13;i++) {
        const dx = Math.cos(a)*10, dy = Math.sin(a)*10, drift=(rnd()-.5)*1.35
        x+=dx+dy*drift; y+=dy-dx*drift
        p.lineTo(x,y)
        if(rnd()<.27) {
          p.lineTo(x-dy*1.2,y+dx*1.2)
          p.moveTo(x,y)
        }
        if(mineral && i<6 && rnd()<.8) {
          const s = 2+rnd()*5
          ore.moveTo(x-s,y); ore.lineTo(x,y-s); ore.lineTo(x+2*s,y-s*.5)
          ore.lineTo(x,y+s*1.3); ore.closePath()
        }
      }
      if (mineral) ore.addPath(p)
      else damage.push(p)
    }
    c.lineJoin='round'
    c.lineWidth=8; c.strokeStyle='#070916b8'; c.stroke(ore)
    c.fillStyle=colors[kind]; c.fill(ore)
    c.lineWidth=4.2; c.strokeStyle=colors[kind]; c.stroke(ore)
    c.lineWidth=1.6; c.strokeStyle=hot[kind]; c.stroke(ore)
    for (let i=0;i<27;i++) {
      const x=ox+(rnd()-.5)*100,y=oy+(rnd()-.5)*100
      c.fillStyle=i%3?colors[kind]:hot[kind]
      c.fillRect(x,y,1+rnd()*4,1+rnd()*3)
    }
    return {canvas,damage,contour}
  }

  return function drawRock(ctx,rock,time) {
    const {x,y,r,kind,seed,hp,max}=rock
    const variant=(seed>>>0)%variants
    const key=kind*variants+variant
    if(!cache.has(key)) cache.set(key,bake(kind,variant))
    const {canvas,damage,contour}=cache.get(key)
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(.58*Math.sin(seed)+.16*Math.sin(time*.36+seed))
    ctx.scale(r/92,r/92)
    ctx.drawImage(canvas,-side/2,-side/2)
    const opened=Math.min(6,Math.floor((1-hp/max)*7))
    if(opened>0) {
      ctx.clip(contour)
      ctx.lineJoin='round'
      for (let j=0;j<opened;j++) {
        ctx.lineWidth=9; ctx.strokeStyle='#070814'; ctx.stroke(damage[j])
        ctx.lineWidth=3.2; ctx.strokeStyle=colors[kind]; ctx.stroke(damage[j])
        ctx.lineWidth=1.8+Math.sin(time*5+j)*.65; ctx.strokeStyle=hot[kind]; ctx.stroke(damage[j])
      }
    }
    ctx.restore()
  }
})()
