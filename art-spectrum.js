(() => {
  const get = name => document.getElementById('spectrum-' + name);
  const example = document.getElementById('art-painting');
  const file = get('file'), preview = get('preview'), mood = get('mood');
  const status = get('status'), result = get('result');
  let request = 0, sourcePixels, previewLabel;
  const presets = {
    calm: {saturation:.7, contrast:.88, tint:[-10, 5, 22], description:'Softer contrast and a cooler blue tint.'},
    joyful: {saturation:1.2, contrast:.95, tint:[31, 17, -12], description:'Brighter, warmer colors with boosted saturation.'},
    energetic: {saturation:1.65, contrast:1.23, tint:[9, 0, 8], description:'Stronger saturation and sharper light–dark contrast.'},
    dramatic: {saturation:.82, contrast:1.34, tint:[-18, -25, -10], description:'Deeper shadows and a cooler, more contrasted palette.'},
    nostalgic: {saturation:.52, contrast:.78, tint:[24, 12, -4], description:'Muted colors, softened contrast, and a warm tint.'}
  };

  function measure(pixels) {
    const channels = Array.from({length:4}, () => Array(32).fill(0));
    const tones = [0,0,0];
    let count = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] === 0) continue;
      const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
      const gray = Math.round(.2126 * r + .7152 * g + .0722 * b);
      [r,g,b,gray].forEach((value, channel) => channels[channel][value >> 3]++);
      tones[gray < 85 ? 0 : gray < 170 ? 1 : 2]++;
      count++;
    }
    return {channels, tones, count};
  }

  function chart(series, count, title, colors, dash) {
    const width = 440, height = 218, left = 58, right = 420, top = 15, bottom = 171;
    const max = Math.max(...series.flat()) / count * 100;
    const ceiling = Math.min(100, Math.max(1, Math.ceil(max / (max > 10 ? 5 : 1)) * (max > 10 ? 5 : 1)));
    const x = value => left + (right - left) * value / 256;
    const y = value => bottom - (bottom - top) * value / ceiling;
    const grid = [0, .25, .5, .75, 1].map(fraction => {
      const value = fraction * ceiling, line = y(value);
      return '<line x1="' + left + '" x2="' + right + '" y1="' + line + '" y2="' + line + '" opacity=".24" stroke="currentColor"/><text x="51" y="' + (line + 4) + '" text-anchor="end">' + Number(value.toFixed(2)) + '%</text>';
    }).join('');
    const plots = series.map((values, index) => {
      const points = values.map((value, bin) => x(bin * 8 + 4).toFixed(2) + ',' + y(value / count * 100).toFixed(2)).join(' ');
      return '<polyline fill="none" stroke="' + colors[index] + '" stroke-width="2.5" stroke-dasharray="' + dash[index] + '" points="' + points + '"/>';
    }).join('');
    const ticks = [0,64,128,192,255].map(value => '<text x="' + x(value) + '" y="192" text-anchor="middle">' + value + '</text>').join('');
    return '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' + title + '" font-family="system-ui" font-size="13" fill="currentColor">' +
      grid + plots + ticks + '<text x="240" y="213" text-anchor="middle">Pixel intensity</text></svg>';
  }

  function renderMood() {
    if (!sourcePixels) return;
    const preset = presets[mood.value];
    const pixels = new Uint8ClampedArray(sourcePixels.data);
    if (preset) {
      for (let i = 0; i < pixels.length; i += 4) {
        if (!pixels[i + 3]) continue;
        const gray = .2126 * pixels[i] + .7152 * pixels[i + 1] + .0722 * pixels[i + 2];
        for (let c = 0; c < 3; c++) {
          const saturated = gray + (pixels[i + c] - gray) * preset.saturation;
          pixels[i + c] = (saturated - 128) * preset.contrast + 128 + preset.tint[c];
        }
      }
    }
    const {width, height} = sourcePixels;
    preview.width = width;
    preview.height = height;
    preview.getContext('2d').putImageData(new ImageData(pixels, width, height), 0, 0);
    const label = mood.selectedOptions[0].textContent;
    preview.setAttribute('aria-label', previewLabel + ' · ' + label);
    const {channels, tones, count} = measure(pixels);
      get('rgb').innerHTML = chart(channels.slice(0,3), count, 'RGB intensity distribution. Vertical axis is percent of pixels per bin.', ['#e44959','#5aa849','#4488ef'], ['none','7 4','2 4']);
      get('gray').innerHTML = chart(channels.slice(3), count, 'Brightness distribution. Vertical axis is percent of pixels per bin.', ['currentColor'], ['none']);
      const pct = value => (100 * value / count).toFixed(1) + '%';
      get('summary').textContent = pct(tones[0]) + ' shadows · ' + pct(tones[1]) + ' midtones · ' + pct(tones[2]) + ' highlights';
    get('question').textContent = preset ?
      preset.description + ' What changed in the charts, and where do you see it in the artwork?' :
      'Select a mood to compare its color treatment with the original.';
  }

  async function analyze(source, name, isExample) {
    const id = ++request;
    const image = new Image();
    const url = isExample ? source : URL.createObjectURL(source);
    status.textContent = 'Analyzing ' + name + '…';
    try {
      image.src = url;
      await image.decode();
      if (id !== request) return;
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, 640 / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d', {willReadFrequently:true});
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const pixels = context.getImageData(0,0,canvas.width,canvas.height);
      const {count} = measure(pixels.data);
      if (!count) throw Error('No visible pixels');
      get('name').textContent = name;
      get('caption').textContent = isExample ?
        'Acrylic painting by Amanda Zirzow showing two sea turtles in swirling blue water. The digital reproduction is used for the pixel measurements in Figures 2 and 3.' :
        'Artwork selected for analysis. The image supplies the pixel measurements in Figures 2 and 3.';
      get('example').hidden = !isExample;
      sourcePixels = pixels;
      previewLabel = isExample ? example.alt : 'Preview of your artwork';
      mood.value = 'original';
      renderMood();
      result.hidden = false;
      status.textContent = count.toLocaleString() + ' visible pixels analyzed.';
    } catch {
      if (id === request) status.textContent = 'Could not analyze this image. Try a JPEG, PNG, or WebP with visible content.';
    } finally {
      if (!isExample) URL.revokeObjectURL(url);
    }
  }

  function reset() {
    file.value = '';
    analyze(example.currentSrc || example.src, 'Dream Chasers', true);
  }
  file.addEventListener('change', () => {
    const artwork = file.files[0];
    if (artwork) analyze(artwork, artwork.name, false);
  });
  get('reset').addEventListener('click', reset);
  mood.addEventListener('change', renderMood);
  reset();
})();
