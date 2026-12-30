// Optional build step when portfolio artwork changes. The site ships the generated files.
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');
const cases = path.resolve(__dirname, '../dist/assets/cases');

async function build() {
  for (const size of ['sm', 'lg', 'thumb']) {
    await fs.mkdir(path.join(cases, 'preview', size), {recursive: true});
  }
  for (const name of await fs.readdir(cases)) {
    if (!/-\d+\.webp$/.test(name) || name.startsWith('bear-')) continue;
    const source = path.join(cases, name);
    const strip = /^(luu|jasmine|reels)-/.test(name);
    const sizes = strip
      ? [['sm', 960, 900], ['lg', 1500, 1250], ['thumb', 120, 120]]
      : [['sm', 552, 690], ['lg', 864, 1080]];
    for (const [size, width, height] of sizes) {
      const thumb = size === 'thumb';
      const result = await sharp(source)
        .resize({width, height, fit: thumb ? 'cover' : 'inside', withoutEnlargement: true})
        .webp({quality: thumb ? 76 : 86, effort: 5, smartSubsample: true})
        .toBuffer();
      const dest = path.join(cases, 'preview', size, name);
      if (result.length < (await fs.stat(source)).size) await fs.writeFile(dest, result);
      else await fs.copyFile(source, dest);
    }
  }
}

build().catch(error => { console.error(error); process.exitCode = 1; });
