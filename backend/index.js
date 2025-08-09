const express = require('express');
const morgan = require('morgan');
const path = require('path');

const { runImageOptimization } = require('../utilities/image-optimizer');

const app = express();
const PORT = 3000; // run backend on port 3000

app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));

// Serve static frontend
const frontendPath = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendPath));

// Health
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// Image optimizer route
app.post('/api/image-optimizer/run', async (req, res) => {
  try {
    const {
      inputDir,
      outputDir,
      format = 'avif',
      maxWidth = 1280,
      maxHeight = 1280,
      quality = 60,
    } = req.body || {};

    if (!inputDir || !outputDir) {
      return res.status(400).json({ error: 'inputDir and outputDir are required' });
    }
    if (!['avif', 'webp'].includes(String(format).toLowerCase())) {
      return res.status(400).json({ error: 'format must be avif or webp' });
    }

    const result = await runImageOptimization({
      inputDir,
      outputDir,
      format: String(format).toLowerCase(),
      maxWidth: Number(maxWidth) || 1280,
      maxHeight: Number(maxHeight) || 1280,
      quality: Number(quality) || 60,
    });

    res.json({ ok: true, result });
  } catch (error) {
    console.error('Image optimization failed:', error);
    res.status(500).json({ ok: false, error: String(error && error.message ? error.message : error) });
  }
});

app.listen(PORT, () => {
  console.log(`CodeUTILS server listening on http://localhost:${PORT}`);
});
