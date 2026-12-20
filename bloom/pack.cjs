const sharp = require("sharp")
const { join } = require("node:path")
const dir = process.argv[2]
async function pack() {
  const tiles = Array.from({ length: 16 }, (_, i) => ({
    input: join(dir, "pip" + String(i+1).padStart(2, "0") + ".png"),
    left: (i%4)*512, top: Math.floor(i/4)*640
  }))
  const sheet = sharp({create:{width:2048,height:2560,channels:4,background:"#00000000"}})
  await sheet.composite(tiles).webp({quality:90}).toFile(join(__dirname,"sunbell.webp"))
  await sharp(join(dir,"garden.png")).webp({quality:92}).toFile(join(__dirname,"garden.webp"))
}
pack().catch(e=>{console.error(e);process.exitCode=1})
