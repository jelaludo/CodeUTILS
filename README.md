# CodeUTILS (Local Utilities)

Local-only utilities with a simple web landing page to select a tool and run it. Server runs on port 3000.

## Setup

```powershell
cd "C:\\Users\\owner\\Documents\\02_CodingProjects\\01_CodeUTILS"
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Utilities

- Image Optimizer: Create resized/mobile-friendly AVIF or WebP versions from a folder of images.

### Image Optimizer

- Inputs: `inputDir`, `outputDir`, `format` (avif|webp), `maxWidth`, `maxHeight`, `quality`.
- Preserves folder structure relative to `inputDir`.
- Skips converting if output already exists.

Call API directly (example):

```powershell
Invoke-RestMethod -Method Post -ContentType 'application/json' -Uri 'http://localhost:3000/api/image-optimizer/run' -Body (@{
  inputDir = "C:\\path\\to\\images";
  outputDir = "C:\\path\\to\\images_optimized";
  format = "avif";
  maxWidth = 1280;
  maxHeight = 1280;
  quality = 60
} | ConvertTo-Json)
```

Notes:
- Intended for local use. No auth.
- Sharp provides prebuilt binaries on Windows (Node 18+ recommended).
- Add more utilities under `utilities/` and expose routes in `backend/`.
