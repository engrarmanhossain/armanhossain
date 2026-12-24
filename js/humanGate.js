/**
 * Cloudflare Turnstile Human Verification Gate
 * Locks scrolling until visitor passes Cloudflare Turnstile on every page load.
 */
(function initCloudflareGate() {
  const CLOUDFLARE_SITE_KEY = '0x4AAAAAAG_k-iCyjVFQagIk';
  const overlay = document.getElementById('human-gate-overlay');
  const container = document.getElementById('hg-turnstile-box');
  const feedback = document.getElementById('hg-feedback');
  if (!overlay || !container) return;

  // Lock page scroll while gate is active
  document.documentElement.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';

  if (window.location.protocol === 'file:') {
    if (feedback) {
      feedback.className = 'hg-feedback';
      feedback.textContent = 'Cloudflare Turnstile requires http:// or https:// (cannot run on file://). Open via localhost or GitHub Pages.';
    }
    return;
  }

  let widgetId = null;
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
    if (widgetId !== null) return;
    if (window.turnstile && typeof window.turnstile.render === 'function') {
      widgetId = window.turnstile.render(container, {
        sitekey: CLOUDFLARE_SITE_KEY,
        theme: 'dark',
        retry: 'auto',
        callback: function () {
          unlockPortfolio();
        },
        'error-callback': function (errorCode) {
          if (feedback) {
            feedback.className = 'hg-feedback';
            if (String(errorCode) === '110200') {
              var host = window.location.hostname || '(local file)';
              feedback.textContent = 'Domain "' + host + '" is not allowed in Cloudflare Turnstile Hostname Management (Error 110200).';
            } else {
              feedback.textContent = 'Cloudflare verification error' + (errorCode ? ' (' + errorCode + ')' : '') + '. Please refresh and try again.';
            }
          }
          return true;
        },
        'expired-callback': function () {
          if (feedback) {
            feedback.className = 'hg-feedback';
            feedback.textContent = 'Verification expired. Please complete the check again.';
          }
          if (window.turnstile && widgetId !== null) {
            window.turnstile.reset(widgetId);
          }
        }
      });
      return;
    }

    attempts++;
    if (attempts < 50) {
      setTimeout(renderWidget, 150);
    } else if (feedback) {
      feedback.className = 'hg-feedback';
      feedback.textContent = 'Unable to load Cloudflare verification. Please refresh the page.';
    }
  }

  renderWidget();
})();
