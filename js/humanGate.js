/**
 * Cloudflare Turnstile Human Verification Gate
 * Locks scrolling until visitor passes Cloudflare Turnstile on every page load.
 * Replace CLOUDFLARE_SITE_KEY with your live Site Key from Cloudflare Dashboard -> Turnstile.
 */
(function initCloudflareGate() {
  const CLOUDFLARE_SITE_KEY = '1x00000000000000000000AA'; // Cloudflare official test key (always passes)
  const overlay = document.getElementById('human-gate-overlay');
  const container = document.getElementById('hg-turnstile-box');
  const feedback = document.getElementById('hg-feedback');
  if (!overlay || !container) return;

  // Lock page scroll while gate is active
  document.documentElement.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';

  let rendered = false;
  let attempts = 0;

  function unlockPortfolio() {
    if (feedback) {
      feedback.className = 'hg-feedback is-ok';
      feedback.textContent = 'Verified! Entering portfolio...';
    }
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    setTimeout(() => {
      overlay.classList.add('hg-verified');
      setTimeout(() => {
        overlay.style.display = 'none';
      }, 460);
    }, 350);
  }

  function renderWidget() {
    if (rendered) return;
    if (window.turnstile && typeof window.turnstile.render === 'function') {
      rendered = true;
      window.turnstile.render(container, {
        sitekey: CLOUDFLARE_SITE_KEY,
        theme: 'dark',
        callback: function () {
          unlockPortfolio();
        },
        'error-callback': function () {
          if (feedback) {
            feedback.className = 'hg-feedback';
            feedback.textContent = 'Cloudflare verification encountered an error. Please retry.';
          }
        },
        'expired-callback': function () {
          if (feedback) {
            feedback.className = 'hg-feedback';
            feedback.textContent = 'Verification expired. Please complete the check again.';
          }
        }
      });
      return;
    }

    attempts++;
    if (attempts < 40) {
      setTimeout(renderWidget, 150);
    } else if (feedback) {
      feedback.className = 'hg-feedback';
      feedback.textContent = 'Unable to load Cloudflare verification. Please refresh the page.';
    }
  }

  renderWidget();
})();
