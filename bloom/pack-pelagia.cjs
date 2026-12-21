const sharp = require("sharp")
const { join } = require("node:path")
const { copyFile } = require("node:fs/promises")
const dir = process.argv[2]

async function pack() {
  const tiles = []
  const width = 576, height = 768
  for (let frame = 0; frame < 12; frame++) {
    const input = join(dir, "pelagia" + frame + ".png")
    const tile = sharp(input)
    const { data, info } = await tile.extractChannel("alpha").raw().toBuffer({resolveWithObject: true})
    if (info.width !== width || info.height !== height) throw Error("Wrong size at frame " + frame)
    let visible = 0
    for (let i = 0; i < data.length; i++) {
      if (data[i] < 8) continue
      visible++
      const x = i % width
      if (x < 2 || x >= width - 2 || i < 2 * width || i >= (height - 2) * width)
        throw Error("Clipped frame " + frame)
    }
    if (!visible) throw Error("Empty frame " + frame)
    tiles.push({input, left: width * (frame % 4), top: height * Math.floor(frame / 4)})
  }
  await sharp({create: {width: width * 4, height: height * 3, channels: 4, background: "#00000000"}})
    .composite(tiles).webp({quality: 84, alphaQuality: 72, effort: 5}).toFile(join(__dirname, "pelagia.webp"))
  await copyFile(join(dir, "Pelagia.blend"), join(__dirname, "blender", "Pelagia.blend"))
}
pack().catch(e => { console.error(e); process.exitCode = 1 })
