const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;

const wrap = document.getElementById('rose-wrap');
const img = document.getElementById('rose-img');

function resetBloom() {
  wrap?.classList.remove('blooming', 'bloomed', 'pulse');
  if (img) {
    // Force reflow restart of CSS animation.
    img.style.animation = 'none';
    // eslint-disable-next-line no-unused-expressions
    img.offsetHeight;
    img.style.animation = '';
  }
}

function startBloom() {
  if (!wrap) return;
  resetBloom();

  if (prefersReduced) {
    wrap.classList.add('bloomed', 'pulse');
    return;
  }

  wrap.classList.add('blooming');

  window.setTimeout(() => {
    wrap.classList.remove('blooming');
    wrap.classList.add('bloomed', 'pulse');
  }, 3050);
}

function onReady() {
  // Ensure the image is decoded before bloom starts (prevents a “pop”).
  const p = img?.decode?.();
  if (p && typeof p.then === 'function') {
    p.catch(() => {}).finally(startBloom);
  } else {
    startBloom();
  }

  // Optional: tap the rose to replay the bloom.
  wrap?.addEventListener('pointerdown', startBloom, { passive: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', onReady, { once: true });
} else {
  onReady();
}

