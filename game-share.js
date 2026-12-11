(() => {
  const title = document.querySelector('h1');
  if (!title?.parentNode || document.querySelector('.game-share-trigger')) return;

  const path = location.pathname.replace(/\/index\.html$/, '/');
  const gameUrl = 'https://zirzowlab.org' + path;
  const gameTitle = document.title.split(/\s+\|\s+/)[0].trim();
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = '/game-share.css?v=2';
  document.head.append(style);

  function make(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function button(label, action) {
    const node = make('button', label, 'game-share-button');
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }

  function link(label, url, openNew = true) {
    const node = make('a', label, 'game-share-button');
    node.setAttribute('href', url);
    if (openNew) {
      node.target = '_blank';
      node.rel = 'noopener noreferrer';
    }
    return node;
  }

  const trigger = button('Share this game', () => dialog.showModal());
  trigger.className = 'game-share-trigger';
  trigger.setAttribute('aria-haspopup', 'dialog');
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('aria-hidden', 'true');
  icon.setAttribute('focusable', 'false');
  icon.innerHTML = '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/>';
  trigger.prepend(icon);

  const action = document.querySelector('.lab-entry') ||
    document.querySelector('.hero-link') ||
    document.querySelector('#studentForm') ||
    document.querySelector('#startBtn + .actions') ||
    document.querySelector('#startBtn')?.closest('.actions') ||
    document.querySelector('#startButton')?.closest('.splash-buttons') ||
    document.querySelector('#btn-enter-game') ||
    document.querySelector('#start') ||
    document.querySelector('[data-vocab-mode="quiz"]')?.parentElement ||
    document.querySelector('.uag-actions') ||
    title.parentElement.lastElementChild || title;

  const mount = make('div', '', 'game-share-mount');
  mount.append(trigger);
  action.after(mount);

  const dialog = make('dialog', '', 'game-share-dialog');
  dialog.setAttribute('aria-labelledby', 'game-share-title');
  const heading = make('h2', 'Share this game');
  heading.id = 'game-share-title';
  const close = button('Close', () => dialog.close());
  const header = make('div', '', 'game-share-header');
  header.append(heading, close);

  const urlField = make('input', '', 'game-share-url');
  urlField.type = 'url';
  urlField.readOnly = true;
  urlField.value = gameUrl;
  urlField.setAttribute('aria-label', 'Game link');
  urlField.addEventListener('focus', () => urlField.select());

  const status = make('p', '', 'game-share-status');
  status.setAttribute('role', 'status');
  const options = make('div', '', 'game-share-options');

  async function copyLink(platform) {
    try {
      await navigator.clipboard.writeText(gameUrl);
    } catch (_) {
      urlField.focus();
      urlField.select();
      if (typeof document.execCommand !== 'function' || !document.execCommand('copy')) {
        status.textContent = 'The link is selected. Copy it and paste it where you want to share.';
        return;
      }
    }
    status.textContent = platform ? 'Link copied. Paste it into ' + platform + '.' : 'Link copied.';
  }

  function socialCopy(platform, url) {
    const node = link('Copy & open ' + platform, url);
    node.addEventListener('click', () => { void copyLink(platform); });
    return node;
  }

  if (navigator.share) {
    options.append(button('Share from this device', async () => {
      try {
        await navigator.share({ title:gameTitle, url:gameUrl });
      } catch (error) {
        if (error.name !== 'AbortError') status.textContent = 'Device sharing is unavailable. You can copy the link or use a sharing option below.';
      }
    }));
  }

  const qrToggle = button('Show QR code', toggleQr);
  qrToggle.setAttribute('aria-expanded', 'false');
  qrToggle.setAttribute('aria-controls', 'game-share-qr');
  options.append(
    button('Copy link', () => copyLink()),
    link('Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(gameUrl)),
    socialCopy('Discord', 'https://discord.com/channels/@me'),
    socialCopy('Instagram', 'https://www.instagram.com/direct/inbox/'),
    link('Text message', 'sms:?body=' + encodeURIComponent(gameTitle + ' ' + gameUrl), false),
    qrToggle
  );

  const qrPanel = make('div', '', 'game-share-qr');
  qrPanel.id = 'game-share-qr';
  qrPanel.hidden = true;
  let qrScript;
  let qrReady = false;

  function loadQrEncoder() {
    if (typeof window.qrcode === 'function') return Promise.resolve();
    if (!qrScript) {
      qrScript = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = '/assets/vendor/qrcode-generator-2.0.4.js';
        script.onload = resolve;
        script.onerror = () => {
          qrScript = undefined;
          script.remove();
          reject(new Error('QR encoder unavailable'));
        };
        document.head.append(script);
      });
    }
    return qrScript;
  }

  function qrImage() {
    const code = window.qrcode(0, 'M');
    code.addData(gameUrl);
    code.make();
    const scale = 8;
    const margin = 4;
    const count = code.getModuleCount();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = (count + margin * 2) * scale;
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#000';
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (code.isDark(row, col)) context.fillRect((col + margin) * scale, (row + margin) * scale, scale, scale);
      }
    }
    return canvas;
  }

  async function toggleQr() {
    qrPanel.hidden = !qrPanel.hidden;
    qrToggle.setAttribute('aria-expanded', String(!qrPanel.hidden));
    qrToggle.textContent = qrPanel.hidden ? 'Show QR code' : 'Hide QR code';
    if (qrPanel.hidden || qrReady) return;
    qrPanel.textContent = 'Creating QR code…';
    try {
      await loadQrEncoder();
      if (qrReady) return;
      const canvas = qrImage();
      const image = make('img');
      image.alt = 'QR code for ' + gameTitle;
      image.width = canvas.width;
      image.height = canvas.height;
      image.src = canvas.toDataURL('image/png');
      const download = link('Save QR code', image.src, false);
      download.download = 'zirzowlab-' + (path.split('/').filter(Boolean).pop() || 'game').replace(/[^a-z0-9-]/gi, '-') + '-qr.png';
      const actions = make('div', '', 'game-share-options');
      actions.append(download);
      qrPanel.replaceChildren(image, actions);
      qrReady = true;
      canvas.toBlob(blob => {
        if (blob) actions.append(link('Open QR image', URL.createObjectURL(blob)));
      }, 'image/png');
    } catch (_) {
      qrPanel.textContent = 'The QR code couldn’t be created. You can still copy the link.';
    }
  }

  dialog.append(header, urlField, options, status, qrPanel);
  document.body.append(dialog);
  dialog.addEventListener('close', () => trigger.focus());
})();
