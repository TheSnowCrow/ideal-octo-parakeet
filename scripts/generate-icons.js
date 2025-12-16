/**
 * Icon Generation Script
 *
 * This script generates PNG icons from SVG source files.
 * Run with: node scripts/generate-icons.js
 *
 * Note: This script requires the 'sharp' package to be installed.
 * If you don't have it, you can install it with: npm install sharp --save-dev
 *
 * Alternatively, you can use online tools like:
 * - https://realfavicongenerator.net/
 * - https://www.pwabuilder.com/imageGenerator
 */

const fs = require('fs');
const path = require('path');

// Try to use sharp if available
let sharp;
try {
  sharp = require('sharp');
} catch (e) {
  console.log('Sharp not installed. Using fallback method.');
  console.log('To generate PNG icons, either:');
  console.log('1. Install sharp: npm install sharp --save-dev');
  console.log('2. Use an online converter like realfavicongenerator.net');
  console.log('3. The SVG icons will work in modern browsers');
  process.exit(0);
}

const PUBLIC_DIR = path.join(__dirname, '..', 'public');

const ICONS = [
  { name: 'pwa-192x192.png', size: 192 },
  { name: 'pwa-512x512.png', size: 512 },
  { name: 'apple-touch-icon.png', size: 180 },
];

async function generateIcons() {
  // Read the base SVG
  const svgPath = path.join(PUBLIC_DIR, 'pwa-512x512.svg');
  const svgBuffer = fs.readFileSync(svgPath);

  for (const icon of ICONS) {
    const outputPath = path.join(PUBLIC_DIR, icon.name);

    await sharp(svgBuffer)
      .resize(icon.size, icon.size)
      .png()
      .toFile(outputPath);

    console.log(`Generated: ${icon.name}`);
  }

  console.log('All icons generated successfully!');
}

generateIcons().catch(console.error);
