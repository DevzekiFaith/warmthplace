const sharp = require('c:/Users/USER/Desktop/arthome/warmthplace/node_modules/sharp');
const path = require('path');
const fs = require('fs');

const uploadsDir = 'C:/Users/USER/.gemini/antigravity/brain/4d334f09-0712-4e6e-bf03-a4d06de4786c/.user_uploaded';
const outDir = 'c:/Users/USER/Desktop/arthome/warmthplace/public/images/catalogue';

const imgProcessSrc = path.join(uploadsDir, 'media_1795891473848_44f0d40b.jpg'); // Artist beading in studio
const imgRoomSrc = path.join(uploadsDir, 'media_1795891473848_ce399cef.jpg');    // In-situ room
const imgFramedSrc = path.join(uploadsDir, 'media_1795891473848_ca73d52f.jpg');  // Framed artwork

const slug = 'maternal-radiance-azure-backcarry';

async function run() {
  console.log(`Processing images for ${slug}...`);

  // 1. In-situ Room View (Position 0 - Primary Catalogue & Room View)
  const roomBuf = await sharp(imgRoomSrc)
    .resize({ width: 1400, withoutEnlargement: true, kernel: sharp.kernel.lanczos3 })
    .modulate({ brightness: 1.04, saturation: 1.05 })
    .sharpen({ sigma: 0.7, m1: 1.0, m2: 0.4 })
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();
  const roomDest = path.join(outDir, `${slug}-room.jpg`);
  fs.writeFileSync(roomDest, roomBuf);
  console.log(`[OK] Saved in-situ room: ${roomDest} (${(roomBuf.length / 1024).toFixed(1)} KB)`);

  // 2. Framed Artwork (Position 1 - Pure Framed View)
  const framedBuf = await sharp(imgFramedSrc)
    .resize({ width: 1400, withoutEnlargement: true, kernel: sharp.kernel.lanczos3 })
    .modulate({ brightness: 1.04, saturation: 1.05 })
    .sharpen({ sigma: 0.8, m1: 1.1, m2: 0.5 })
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();
  const framedDest = path.join(outDir, `${slug}.jpg`);
  fs.writeFileSync(framedDest, framedBuf);
  console.log(`[OK] Saved framed artwork: ${framedDest} (${(framedBuf.length / 1024).toFixed(1)} KB)`);

  // 3. Canvas Detail (Position 2 - Inner Canvas Crop)
  // Framed dimensions: 1024 x 979, frame is ~75px wide
  const canvasCropBuf = await sharp(imgFramedSrc)
    .extract({ left: 75, top: 75, width: 874, height: 829 })
    .resize({ width: 1200, withoutEnlargement: true, kernel: sharp.kernel.lanczos3 })
    .modulate({ brightness: 1.04, saturation: 1.06 })
    .sharpen({ sigma: 0.8, m1: 1.1, m2: 0.5 })
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();
  const canvasDest = path.join(outDir, `${slug}-canvas.jpg`);
  fs.writeFileSync(canvasDest, canvasCropBuf);
  console.log(`[OK] Saved canvas detail: ${canvasDest} (${(canvasCropBuf.length / 1024).toFixed(1)} KB)`);

  // 4. Studio Provenance & Process (Position 3 - Hand-Beading by Nkem Agbo)
  const processBuf = await sharp(imgProcessSrc)
    .resize({ width: 1200, withoutEnlargement: true, kernel: sharp.kernel.lanczos3 })
    .modulate({ brightness: 1.04, saturation: 1.04 })
    .sharpen({ sigma: 0.7, m1: 1.0, m2: 0.4 })
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();
  const processDest = path.join(outDir, `${slug}-process.jpg`);
  fs.writeFileSync(processDest, processBuf);
  console.log(`[OK] Saved studio process: ${processDest} (${(processBuf.length / 1024).toFixed(1)} KB)`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
