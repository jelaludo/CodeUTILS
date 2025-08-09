const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const fg = require('fast-glob');
const sharp = require('sharp');

/**
 * Optimize images in a folder by resizing and converting format.
 *
 * @param {Object} opts
 * @param {string} opts.inputDir
 * @param {string} opts.outputDir
 * @param {'avif'|'webp'} opts.format
 * @param {number} opts.maxWidth
 * @param {number} opts.maxHeight
 * @param {number} opts.quality
 */
async function runImageOptimization(opts) {
  const startTime = Date.now();

  const inputDir = path.resolve(opts.inputDir);
  const outputDir = path.resolve(opts.outputDir);
  const format = opts.format === 'webp' ? 'webp' : 'avif';
  const maxWidth = Number(opts.maxWidth) || 1280;
  const maxHeight = Number(opts.maxHeight) || 1280;
  const quality = Number(opts.quality) || 60;

  await ensureDirectory(outputDir);

  const patterns = ['**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG}'];
  const entries = await fg(patterns, {
    cwd: inputDir,
    onlyFiles: true,
    dot: false,
    unique: true,
    followSymbolicLinks: false,
  });

  let processedCount = 0;
  let skippedCount = 0;
  const errors = [];

  for (const relative of entries) {
    const sourcePath = path.join(inputDir, relative);
    const parsed = path.parse(relative);
    const targetRelative = path.join(parsed.dir, `${parsed.name}.${format}`);
    const targetPath = path.join(outputDir, targetRelative);

    try {
      await ensureDirectory(path.dirname(targetPath));

      // Skip if exists
      if (await fileExists(targetPath)) {
        skippedCount += 1;
        continue;
      }

      const image = sharp(sourcePath, { failOn: 'none' }).rotate();
      const resized = image.resize({
        width: maxWidth,
        height: maxHeight,
        fit: 'inside',
        withoutEnlargement: true,
      });

      if (format === 'avif') {
        await resized.avif({ quality, effort: 4 }).toFile(targetPath);
      } else {
        await resized.webp({ quality }).toFile(targetPath);
      }

      processedCount += 1;
    } catch (err) {
      errors.push({ file: sourcePath, error: String(err && err.message ? err.message : err) });
    }
  }

  const elapsedMs = Date.now() - startTime;
  return {
    inputDir,
    outputDir,
    format,
    maxWidth,
    maxHeight,
    quality,
    found: entries.length,
    processed: processedCount,
    skipped: skippedCount,
    errors,
    elapsedMs,
  };
}

async function ensureDirectory(dirPath) {
  await fsp.mkdir(dirPath, { recursive: true });
}

async function fileExists(p) {
  try {
    await fsp.access(p, fs.constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

module.exports = { runImageOptimization };
