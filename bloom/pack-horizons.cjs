const sharp = require("sharp")
const { join } = require("node:path")
const { copyFile } = require("node:fs/promises")
const dir = process.argv[2]

async function pack() {
  const tiles = []
  for (let frame = 0; frame < 12; frame++) {
    const strip = sharp(join(dir, "horizon" + frame + ".png"))
    for (let row = 0; row < 3; row++) {
      const tile = strip.clone().extract({left: row * 320, top: 0, width: 320, height: 320})
      const alpha = await tile.clone().extractChannel("alpha").raw().toBuffer()
      let visible = 0
      for (let i = 0; i < alpha.length; i++) {
        if (alpha[i] < 8) continue
        visible++
        if (i % 320 < 2 || i % 320 > 317 || i < 640 || i >= 318*320) {
          throw new Error("Clipped row " + row + " frame " + frame)
        }
      }
      if (!visible) throw new Error("Empty tile")
      tiles.push({input: await tile.png().toBuffer(), left: 320 * frame, top: 320 * row})
    }
  }
  await sharp({create: {width: 3840, height: 960, channels: 4, background: "#00000000"}})
    .composite(tiles).webp({quality: 91}).toFile(join(__dirname, "horizons.webp"))
  await copyFile(join(dir, "Horizons.blend"), join(__dirname, "blender", "Horizons.blend"))
}
pack().catch(e => { console.error(e); process.exitCode = 1 })
