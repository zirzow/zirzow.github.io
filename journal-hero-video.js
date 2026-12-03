const journalHeroVideo = document.querySelector('[data-journal-hero-video]');
if (journalHeroVideo) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  function updateHeroMotion() {
    if (motion.matches || root.hasAttribute('data-az-motion-paused')) {
      journalHeroVideo.pause();
      journalHeroVideo.hidden = true;
      return;
    }
    if (!journalHeroVideo.hasAttribute('src')) journalHeroVideo.src = journalHeroVideo.dataset.journalHeroVideo;
    journalHeroVideo.play().catch(() => {});
  }
  journalHeroVideo.addEventListener('playing', () => {
    if (!motion.matches && !root.hasAttribute('data-az-motion-paused')) journalHeroVideo.hidden = false;
  });
  new MutationObserver(updateHeroMotion).observe(root, { attributes: true, attributeFilter: ['data-az-motion-paused'] });
  motion.addEventListener('change', updateHeroMotion);
  updateHeroMotion();
}
