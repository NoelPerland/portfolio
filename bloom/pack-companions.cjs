const sharp = require("sharp")
const { join } = require("node:path")
const { copyFile } = require("node:fs/promises")
const dir = process.argv[2]

async function pack() {
  const tiles = []
  for (let frame = 0; frame < 8; frame++) {
    const strip = sharp(join(dir, "buddy" + frame + ".png"))
    for (let row = 0; row < 3; row++) {
      const tile = strip.clone().extract({left: row * 160, top: 0, width: 160, height: 160})
      const alpha = await tile.clone().extractChannel("alpha").raw().toBuffer()
      let visible = 0
      for (let i = 0; i < alpha.length; i++) {
        if (alpha[i] < 8) continue
        visible++
        if (i % 160 < 2 || i % 160 > 157 || i < 320 || i >= 158*160) {
          throw new Error("Clipped row " + row + " frame " + frame)
        }
      }
      if (!visible) throw new Error("Empty tile")
      tiles.push({input: await tile.png().toBuffer(), left: 160 * frame, top: 160 * row})
    }
  }
  await sharp({create: {width: 1280, height: 480, channels: 4, background: "#00000000"}})
    .composite(tiles).webp({quality: 91}).toFile(join(__dirname, "companions.webp"))
  await copyFile(join(dir, "Companions.blend"), join(__dirname, "blender", "Companions.blend"))
}
pack().catch(e => { console.error(e); process.exitCode = 1 })
