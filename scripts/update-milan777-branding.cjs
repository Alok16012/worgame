const sharp = require('sharp');
const fs = require('node:fs/promises');
const path = require('node:path');

const SRC = 'public/landing-logo.jpg';
const RES = 'android/app/src/main/res';

const DENSITIES = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
const SPLASH = {
  'drawable': [480, 480],
  'drawable-land-mdpi': [480, 320],
  'drawable-land-hdpi': [800, 480],
  'drawable-land-xhdpi': [1280, 720],
  'drawable-land-xxhdpi': [1600, 960],
  'drawable-land-xxxhdpi': [1920, 1280],
  'drawable-port-mdpi': [320, 480],
  'drawable-port-hdpi': [480, 800],
  'drawable-port-xhdpi': [720, 1280],
  'drawable-port-xxhdpi': [960, 1600],
  'drawable-port-xxxhdpi': [1280, 1920],
};

const circleMask = (px) =>
  Buffer.from(`<svg width="${px}" height="${px}"><circle cx="${px / 2}" cy="${px / 2}" r="${px / 2}" fill="#fff"/></svg>`);

(async () => {
  // Sample deep navy background color from inside the rounded border (e.g. 50, 50)
  const { data } = await sharp(SRC).extract({ left: 50, top: 50, width: 1, height: 1 }).raw().toBuffer({ resolveWithObject: true });
  const NAVY = { r: data[0], g: data[1], b: data[2], alpha: 1 };
  const hex = '#' + [NAVY.r, NAVY.g, NAVY.b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  console.log('Sampled logo background:', hex, NAVY);

  // Crop outer 28px border so the gold frame of the card doesn't create a square box inside icons
  const meta = await sharp(SRC).metadata();
  const cropMargin = 24;
  const croppedBuf = await sharp(SRC)
    .extract({
      left: cropMargin,
      top: cropMargin,
      width: meta.width - cropMargin * 2,
      height: meta.height - cropMargin * 2,
    })
    .toBuffer();

  const squareIcon = async (px, padRatio = 0.88) => {
    const inner = Math.round(px * padRatio);
    const resized = await sharp(croppedBuf)
      .resize(inner, inner, { fit: 'contain', background: NAVY })
      .toBuffer();
    return sharp({
      create: { width: px, height: px, channels: 4, background: NAVY },
    })
      .composite([{ input: resized, gravity: 'centre' }])
      .png();
  };

  // 1. Web & App icons
  const icon512 = await (await squareIcon(512, 0.9)).toBuffer();
  const icon192 = await (await squareIcon(192, 0.9)).toBuffer();
  const icon180 = await (await squareIcon(180, 0.9)).toBuffer();

  await fs.writeFile('public/milan777-logo.png', icon512);
  await fs.writeFile('public/quiz-logo.png', icon512);
  await fs.writeFile('public/shrikalyan-logo.png', icon512);
  await fs.writeFile('public/logo.png', icon512);
  await fs.writeFile('public/icon.png', icon512);
  await fs.writeFile('public/icon-512.png', icon512);
  await fs.writeFile('public/icon-192.png', icon192);
  await fs.writeFile('app/icon.png', icon512);
  await fs.writeFile('app/apple-icon.png', icon180);

  // 2. Android mipmaps
  for (const [d, scale] of Object.entries(DENSITIES)) {
    const dir = path.join(RES, `mipmap-${d}`);
    await fs.mkdir(dir, { recursive: true });
    const px = Math.round(48 * scale);

    const sqBuf = await (await squareIcon(px, 0.9)).toBuffer();
    await fs.writeFile(path.join(dir, 'ic_launcher.png'), sqBuf);

    await sharp(sqBuf)
      .composite([{ input: circleMask(px), blend: 'dest-in' }])
      .png()
      .toFile(path.join(dir, 'ic_launcher_round.png'));

    // Adaptive foreground: 108dp canvas, artwork inside 66dp safe zone
    const canvas = Math.round(108 * scale);
    const logoW = Math.round(canvas * 0.68);
    const fgLogo = await sharp(croppedBuf)
      .resize(logoW, logoW, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();

    await sharp({
      create: { width: canvas, height: canvas, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .composite([{ input: fgLogo, gravity: 'centre' }])
      .png()
      .toFile(path.join(dir, 'ic_launcher_foreground.png'));
  }

  await fs.writeFile(
    path.join(RES, 'values/ic_launcher_background.xml'),
    `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${hex}</color>\n</resources>\n`
  );

  // 3. Android Splash Screens
  for (const [dir, [w, h]] of Object.entries(SPLASH)) {
    const outDir = path.join(RES, dir);
    await fs.mkdir(outDir, { recursive: true });
    const logoSize = Math.round(Math.min(w, h) * 0.65);
    const splashLogo = await sharp(croppedBuf)
      .resize(logoSize, logoSize, { fit: 'contain', background: NAVY })
      .png()
      .toBuffer();
    await sharp({
      create: { width: w, height: h, channels: 3, background: NAVY },
    })
      .composite([{ input: splashLogo, gravity: 'centre' }])
      .png()
      .toFile(path.join(outDir, 'splash.png'));
  }

  console.log('All Milan 777 icons, adaptive layers, and splash screens generated!');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

