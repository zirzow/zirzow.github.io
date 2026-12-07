(() => {
  const canvas = document.querySelector('.research-dna');
  const context = canvas.getContext('2d');
  if (!context) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const strands = [
    { position: .13, size: .62, offset: .22, opacity: .20 },
    { position: .36, size: .85, offset: .72, opacity: .18 },
    { position: .62, size: .72, offset: .44, opacity: .34 },
    { position: .78, size: 1, offset: .04, opacity: .46 },
    { position: .93, size: .8, offset: .58, opacity: .36 }
  ];
  let width;
  let height;
  let visible = true;
  let frame = 0;

  function paint(time, still) {
    context.clearRect(0, 0, width, height);
    for (const { position, size, offset, opacity } of strands) {
      const phase = (time / (9500 + size * 1800) + offset) % 1;
      const length = still ? height : height * Math.min(phase / .72, 1);
      const fade = still ? 1 : Math.min(phase * 15, 1, (1 - phase) * 8);
      const center = position * width;
      const amplitude = Math.min(width * .035, 39) * size;
      const wave = y => Math.sin(y / (20 * size) + offset * 7);
      context.lineWidth = 1.2;
      for (let y = 4; y < length; y += 11 * size) {
        const spread = amplitude * wave(y);
        context.strokeStyle = y % 3 < 1 ? '#c9a6ff' : '#a2e8ec';
        context.globalAlpha = opacity * fade * .86;
        context.beginPath();
        context.moveTo(center - spread, y);
        context.lineTo(center + spread, y);
        context.stroke();
      }
      for (const direction of [-1, 1]) {
        context.strokeStyle = direction === 1 ? '#b8fbf3' : '#c8c0ff';
        context.globalAlpha = opacity * fade;
        context.lineWidth = 1.75;
        context.beginPath();
        context.moveTo(center + direction * amplitude * wave(0), 0);
        for (let y = 2; y <= length; y += 2) {
          context.lineTo(center + direction * amplitude * wave(y), y);
        }
        context.stroke();
      }
    }
    context.globalAlpha = 1;
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const still = reducedMotion.matches || document.documentElement.hasAttribute('data-az-motion-paused');
    if (still) {
      paint(0, true);
      return;
    }
    function animate(time) {
      paint(time, false);
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }

  new ResizeObserver(([entry]) => {
    ({ width, height } = entry.contentRect);
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    sync();
  }).observe(canvas);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  new MutationObserver(sync).observe(document.documentElement, {
    attributeFilter: ['data-az-motion-paused']
  });
  reducedMotion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();
