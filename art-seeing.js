(() => {
  const byId = id => document.getElementById('art-' + id);
  const image = byId('painting');
  const surface = byId('surface');
  const dropper = byId('eyedropper');
  const crosshair = byId('crosshair');
  const status = byId('status');
  const picker = byId('color');
  const input = byId('hex');
  const palette = [
    ['Open water', '#3063BD'], ['Deep current', '#4042A6'], ['Shell rim', '#B4A9A8'],
    ['Warm shell', '#9C826D'], ['Cobalt water', '#3D5BC5'], ['Water midtone', '#3166C1']
  ];
  let sampling = false;
  let pixels;
  let point = { x: .5, y: .5 };
  const announce = message => { status.textContent = message; };

  function toHsl(red, green, blue) {
    const [r, g, b] = [red, green, blue].map(channel => channel / 255);
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const delta = max - min, lightness = (max + min) / 2;
    let hue = 0, saturation = 0;
    if (delta) {
      saturation = delta / (1 - Math.abs(2 * lightness - 1));
      if (max === r) hue = (g - b) / delta;
      else if (max === g) hue = (b - r) / delta + 2;
      else hue = (r - g) / delta + 4;
      hue = (hue * 60 + 360) % 360;
    }
    return 'hsl(' + hue.toFixed(1) + ', ' + (saturation * 100).toFixed(1) + '%, ' + (lightness * 100).toFixed(1) + '%)';
  }

  function updateColor(hex, message) {
    const [r, g, b] = hex.slice(1).match(/../g).map(pair => parseInt(pair, 16));
    picker.value = hex;
    input.value = hex;
    input.setCustomValidity('');
    byId('preview').style.backgroundColor = hex;
    const codes = {
      hex,
      rgb: 'rgb(' + [r, g, b].join(', ') + ')',
      rgba: 'rgba(' + [r, g, b, 1].join(', ') + ')',
      hsl: toHsl(r, g, b),
      css: 'background-color: ' + hex + ';',
      js: 'const color = { r: ' + r + ', g: ' + g + ', b: ' + b + ' };',
      python: 'rgb = (' + [r, g, b].join(', ') + ')'
    };
    for (const [language, code] of Object.entries(codes)) byId('code-' + language).textContent = code;
    for (const output of document.querySelectorAll('[data-color-code]')) output.textContent = codes[output.dataset.colorCode];
    for (const swatch of byId('palette').children) {
      swatch.setAttribute('aria-pressed', String(swatch.dataset.color === hex));
    }
    if (message) announce(message + ' ' + hex + '.');
  }

  for (const [name, hex] of palette) {
    const swatch = document.createElement('button');
    const chip = document.createElement('span');
    swatch.type = 'button';
    swatch.dataset.color = hex;
    chip.style.backgroundColor = hex;
    chip.setAttribute('aria-hidden', 'true');
    swatch.append(chip, name);
    swatch.setAttribute('aria-label', name + ' ' + hex);
    swatch.title = name + ' ' + hex;
    swatch.addEventListener('click', () => updateColor(hex, name));
    byId('palette').append(swatch);
  }
  updateColor(palette[0][1]);
  picker.addEventListener('input', () => updateColor(picker.value.toUpperCase()));
  picker.addEventListener('change', () => announce('Custom color ' + input.value + '.'));
  input.addEventListener('input', () => input.setCustomValidity(''));
  byId('hex-form').addEventListener('submit', event => {
    event.preventDefault();
    let hex = input.value.trim().replace(/^#/, '');
    if (!/^(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) {
      input.setCustomValidity('Enter three or six hexadecimal digits, such as #3063BD.');
      input.reportValidity();
      return;
    }
    if (hex.length === 3) hex = [...hex].map(digit => digit.repeat(2)).join('');
    updateColor('#' + hex.toUpperCase(), 'Custom color');
  });

  document.querySelectorAll('[data-copy]').forEach(button => {
    button.addEventListener('click', async () => {
      const code = byId('code-' + button.dataset.copy);
      try {
        await navigator.clipboard.writeText(code.textContent);
        announce('Copied ' + button.getAttribute('aria-label').slice(5) + '.');
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        announce('Code selected. Use your device’s copy command.');
      }
    });
  });

  byId('anatomy').addEventListener('click', event => {
    const show = byId('overlay').hasAttribute('hidden');
    byId('overlay').toggleAttribute('hidden', !show);
    byId('anatomy-notes').hidden = !show;
    event.currentTarget.setAttribute('aria-pressed', String(show));
  });
  byId('gray').addEventListener('click', event => {
    const gray = image.classList.toggle('seeing-grayscale');
    event.currentTarget.textContent = gray ? 'Back to color' : 'Grayscale view';
    event.currentTarget.setAttribute('aria-pressed', String(gray));
  });

  function placeCrosshair(x, y) {
    point = { x: Math.max(0, Math.min(x, 1)), y: Math.max(0, Math.min(y, 1)) };
    crosshair.style.left = point.x * 100 + '%';
    crosshair.style.top = point.y * 100 + '%';
  }

  function setSampling(active) {
    sampling = active;
    dropper.setAttribute('aria-pressed', String(active));
    byId('sampling-help').hidden = !active;
    crosshair.hidden = !active;
    surface.classList.toggle('seeing-sampling', active);
    if (active) {
      surface.tabIndex = 0;
      surface.setAttribute('role', 'button');
      surface.setAttribute('aria-label', 'Sample a pixel from Dream Chasers');
      surface.setAttribute('aria-describedby', 'art-sampling-help');
      placeCrosshair(point.x, point.y);
      surface.focus();
    } else {
      for (const attr of ['tabindex', 'role', 'aria-label', 'aria-describedby']) surface.removeAttribute(attr);
    }
  }

  function sample() {
    const { width, height } = pixels.canvas;
    try {
      const rgba = pixels.getImageData(
        Math.min(width - 1, Math.floor(point.x * width)),
        Math.min(height - 1, Math.floor(point.y * height)), 1, 1
      ).data;
      const hex = '#' + [...rgba.slice(0, 3)].map(channel => channel.toString(16).padStart(2, '0')).join('').toUpperCase();
      updateColor(hex, 'Sampled color');
      byId('sampling-help').textContent = 'Sampled ' + hex + '. The Selected color panel shows your sample.';
    } catch {
      announce('Pixel sampling is unavailable. Choose a palette swatch or use the color selector.');
    }
  }

  dropper.addEventListener('click', () => {
    if (sampling) { setSampling(false); return; }
    if (!image.complete || !image.naturalWidth) {
      byId('sampling-help').hidden = false;
      byId('sampling-help').textContent = 'The painting is unavailable or still loading. You can still use the palette and color selector.';
      return;
    }
    if (!pixels) {
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      pixels = canvas.getContext('2d', { willReadFrequently: true });
      if (!pixels) {
        byId('sampling-help').hidden = false;
        byId('sampling-help').textContent = 'This browser cannot sample the image. You can still use the palette and color selector.';
        return;
      }
      pixels.drawImage(image, 0, 0);
    }
    byId('sampling-help').textContent = 'Pick a point on the painting. Use arrow keys to move the crosshair and Enter or Space to sample.';
    setSampling(true);
  });

  function trackPointer(event) {
    const rect = image.getBoundingClientRect();
    placeCrosshair((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
  }
  surface.addEventListener('pointermove', event => {
    if (sampling && event.pointerType !== 'touch') trackPointer(event);
  });
  surface.addEventListener('click', event => {
    if (!sampling) return;
    trackPointer(event);
    sample();
  });
  surface.addEventListener('keydown', event => {
    if (!sampling) return;
    const offsets = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const direction = offsets[event.key];
    if (direction) {
      event.preventDefault();
      const step = event.shiftKey ? .08 : .01;
      placeCrosshair(point.x + direction[0] * step, point.y + direction[1] * step);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      sample();
    } else if (event.key === 'Escape') {
      setSampling(false);
      dropper.focus();
    }
  });
  byId('view-controls').hidden = false;
})();
