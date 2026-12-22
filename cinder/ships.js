// Local +X is the mining axis. Only the optics, exhaust and tool joints redraw.
const drawShip = (() => {
  const skins = new Map()
  const ink = '#0a1018', steel = '#384457', silver = '#96a4ad', ivory = '#e8e4d7'
  const orange = '#fd711e', ice = '#9bfcff'
  function poly(c, fill, pts, line = 0) {
    c.beginPath()
    for (let i=0; i<pts.length; i+=2) c.lineTo(pts[i],pts[i+1])
    c.closePath()
    c.fillStyle = fill
    c.fill()
    if (line) {
      c.lineWidth = line
      c.strokeStyle = ink
      c.stroke()
    }
  }
  function disk(c,x,y,r,color) {
    c.beginPath()
    c.arc(x,y,r,0,Math.PI*2)
    c.fillStyle = color
    c.fill()
  }
  function lamp(c,x,y,r,color) {
    const light = c.createRadialGradient(x,y,0,x,y,4*r)
    light.addColorStop(0,color)
    light.addColorStop(1,color+'00')
    disk(c,x,y,4*r,light)
    disk(c,x,y,r,'#f3ffff')
  }
  function skin(tier, drone) {
    const key = drone ? 'drone' : tier
    if (skins.has(key)) return skins.get(key)
    const sheet = document.createElement('canvas')
    const scale = drone ? 1 : 2
    sheet.width = sheet.height = 216*scale
    const c = sheet.getContext('2d')
    c.scale(scale,scale)
    c.translate(108,108)
    c.lineJoin = 'round'
    const panel = (x,y,w,h,color) => {
      c.fillStyle=color
      c.fillRect(x,y,w,h)
    }
    const p = (color, pts, line) => poly(c,color,pts,line)
    const bevel = c.createLinearGradient(0,-29,0,32)
    ;['#6c7378','#fffce8','#d3cfc5','#656c74'].forEach((col,i)=>bevel.addColorStop(i/3,col))
    // Mirrored thrust nacelles, armored hardpoints and nested radiators.
    for (const sign of [-1,1]) {
      c.save()
      c.scale(1,sign)
      p(steel,[-63,6,-82,55,-60,66,8,66,39,28,44,0],6)
      p('#14212b',[-30,26,10,26,-11,78,-25,82,-38,64],4)
      for (let i=0;i<5;i++) panel(-32+i*6,39,3,33,silver)
      p(ink,[-96,30,-68,35,-68,54,-96,59],4)
      panel(-96,30,6,29,silver)
      panel(-97,33,3,23,ice)
      for (let x=-88;x<-70;x+=6) panel(x,33,3,22,steel)
      p(sign>0?'#aaa89f':ivory,[-77,29,-64,21,-4,25,24,44,2,64,-53,67,-77,59],5)
      p('#65717b',[-76,54,10,49,2,64,-54,66,-76,59])
      p('#fdf4d7',[-75,29,-63,22,-4,26,7,33,-75,34])
      p(orange,[-68,26,-46,24,-46,64,-68,61])
      panel(-66,29,18,4,'#ffb945')
      panel(-65,55,17,5,'#b34520')
      panel(-44,28,3,35,ink)
      for(let x=-38;x<-12;x+=6) panel(x,36,4,11,ink)
      if (!drone) {
        disk(c,12,53,21,ink)
        disk(c,12,53,17,silver)
        disk(c,12,53,12,steel)
        disk(c,12,53,6,orange)
        p(steel,[-61,67,-43,68,-31,80,-72,88],4)
        panel(-60,74,14,4,orange)
        if(tier>=1){
          p(bevel,[-29,62,1,69,-5,84,-24,87,-35,78],4)
          panel(-23,71,14,6,orange)
        }
      }
      c.restore()
    }
    p(steel,[-80,-24,-20,-34,49,-29,83,-12,83,12,49,29,-20,34,-80,24],6)
    panel(-84,-18,20,36,ink)
    for(let i=0;i<4;i++) panel(-84+i*5,-17,3,34,steel)
    panel(-86,-14,5,28,ice)
    p(bevel,[-66,-17,-46,-26,20,-28,47,-21,69,-9,69,9,47,21,20,28,-46,26,-66,17],4)
    p(orange,[-62,-15,-40,-24,-27,-24,-27,24,-40,24,-62,15])
    panel(-42,-23,4,46,'#ffbb58')
    panel(-24,-24,3,48,steel)
    panel(-17,-18,16,36,ink)
    for(let y=-15;y<=15;y+=6) panel(-15,y,12,3,silver)
    p(ink,[6,-12,20,-21,48,-17,67,-7,67,7,48,17,20,21,6,12])
    p('#257387',[13,-9,23,-16,45,-12,56,-5,56,5,45,12,23,16,13,9])
    p(ice,[16,-10,24,-15,43,-11,48,-8,24,-7,16,2])
    panel(33,-14,3,28,ink)
    if(drone) {
      disk(c,25,0,31,ink)
      disk(c,25,0,24,orange)
      disk(c,25,0,17,'#ffe5ae')
    } else {
      for(const sign of [-1,1]) {
        panel(59,sign*18-3,26,6,ink)
        panel(61,sign*18-2,20,3,silver)
        if(tier===2) panel(18,sign*33-4,38,8,orange)
      }
    }
    panel(72,-11,16,22,ink)
    panel(78,-9,8,18,orange)
    skins.set(key,sheet)
    return sheet
  }
  return function drawShip(c,x,y,r,angle,time,level,drone) {
    const tier = (level>=6)+(level>=15)
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    c.scale(r/100,r/100)
    c.lineJoin='round'
    c.save()
    c.globalCompositeOperation='lighter'
    for(const lane of [-1,0,1]) {
      const px=lane?-94:-84, py=lane*44
      const len=(lane?48:73)+tier*6+7*Math.sin(time*23+x*.08+lane)+4*Math.cos(time*39+lane)
      const flame=c.createLinearGradient(px,0,px-len,0)
      flame.addColorStop(0,'#e0ffff')
      flame.addColorStop(.24,'#45deffbd')
      flame.addColorStop(1,'#227dff00')
      poly(c,flame,[px,py-11,px-len*.38,py-8,px-len,py,px-len*.38,py+8,px,py+11])
      lamp(c,px,py,6,'#61edff')
    }
    c.restore()
    if (!drone) for(const sign of [-1,1]) {
      c.save()
      c.scale(1,sign)
      c.translate(12,53)
      c.rotate(.085*Math.sin(time*2.4)-tier*.045)
      poly(c,steel,[0,-11,52,-10,78,-30,73,-9,55,9,0,11],5)
      poly(c,orange,[15,-9,51,-8,45,6,15,8])
      poly(c,ivory,[46,5,56,-11,77,-28,68,-8])
      for(let i=0;i<3;i++) poly(c,ink,[19+i*9,-8,24+i*9,-8,19+i*9,4,14+i*9,4])
      lamp(c,72,-21,4,'#ff9531')
      c.restore()
    }
    c.drawImage(skin(tier,drone),-108,-108,216,216)
    lamp(c,88,0,drone?9:5,'#ffb94b')
    if(!drone) lamp(c,-59,-73,3+1.6*Math.cos(time*5),'#ff4a26')
    c.restore()
  }
})()
