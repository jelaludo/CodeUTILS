(function () {
  const form = document.getElementById('imgForm');
  const resultEl = document.getElementById('result');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    resultEl.textContent = 'Running...';

    const payload = {
      inputDir: document.getElementById('inputDir').value.trim(),
      outputDir: document.getElementById('outputDir').value.trim(),
      format: document.getElementById('format').value,
      maxWidth: Number(document.getElementById('maxWidth').value) || 1280,
      maxHeight: Number(document.getElementById('maxHeight').value) || 1280,
      quality: Number(document.getElementById('quality').value) || 60,
    };

    try {
      const res = await fetch('/api/image-optimizer/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      resultEl.textContent = JSON.stringify(data, null, 2);
    } catch (err) {
      resultEl.textContent = String(err);
    }
  });
})();
