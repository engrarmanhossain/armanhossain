/**
 * First-Visit "Are You Human?" CAPTCHA Gate
 * Locks scrolling until visitor passes the verification challenge.
 * Persists verification for the current browser session via sessionStorage.
 */
(function initHumanGate() {
  const STORAGE_KEY = 'arman_human_verified';
  const overlay = document.getElementById('human-gate-overlay');
  if (!overlay) return;

  try {
    if (sessionStorage.getItem(STORAGE_KEY) === '1') {
      overlay.classList.add('hg-verified');
      overlay.style.display = 'none';
      return;
    }
  } catch (e) {
    // Ignore storage restriction
  }

  const card = document.getElementById('hg-card');
  const checkBtn = document.getElementById('hg-check-btn');
  const challengeWrap = document.getElementById('hg-challenge-wrap');
  const canvas = document.getElementById('hg-captcha-canvas');
  const refreshBtn = document.getElementById('hg-refresh-btn');
  const input = document.getElementById('hg-input');
  const submitBtn = document.getElementById('hg-submit-btn');
  const feedback = document.getElementById('hg-feedback');

  if (!canvas || !checkBtn || !challengeWrap || !input || !submitBtn) return;

  // Lock page scroll while gate is active
  document.documentElement.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';

  const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let currentCode = '';
  let attempts = 0;

  function generateCode() {
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += CHARS.charAt(Math.floor(Math.random() * CHARS.length));
    }
    currentCode = code;
    drawCaptcha(code);
  }

  function drawCaptcha(code) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle dark gradient backdrop
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#070d1a');
    bg.addColorStop(1, '#0f172a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Noise lines
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.25)' : 'rgba(129, 140, 248, 0.22)';
      ctx.lineWidth = 1.2;
      ctx.moveTo(Math.random() * w, Math.random() * h);
      ctx.bezierCurveTo(
        Math.random() * w, Math.random() * h,
        Math.random() * w, Math.random() * h,
        Math.random() * w, Math.random() * h
      );
      ctx.stroke();
    }

    // Noise dots
    for (let i = 0; i < 36; i++) {
      ctx.fillStyle = 'rgba(203, 213, 225, 0.22)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 1.8, 1.8);
    }

    // Characters
    const step = (w - 36) / code.length;
    for (let i = 0; i < code.length; i++) {
      const ch = code.charAt(i);
      const x = 26 + i * step;
      const y = h / 2 + (Math.random() - 0.5) * 8;
      const angle = (Math.random() - 0.5) * 0.42;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.font = 'bold 28px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = i % 2 === 0 ? '#F8FAFC' : '#38BDF8';
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    }
  }

  function unlockPortfolio() {
    if (feedback) {
      feedback.className = 'hg-feedback is-ok';
      feedback.textContent = 'Verified! Entering portfolio...';
    }
    try {
      sessionStorage.setItem(STORAGE_KEY, '1');
    } catch (e) {
      // Ignore storage restriction
    }
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    overlay.classList.add('hg-verified');
    setTimeout(() => {
      overlay.style.display = 'none';
    }, 460);
  }

  function verifyCode() {
    const val = (input.value || '').trim().toUpperCase();
    if (!val) {
      if (feedback) {
        feedback.className = 'hg-feedback';
        feedback.textContent = 'Please enter the 5-character code.';
      }
      input.focus();
      return;
    }

    if (val === currentCode) {
      unlockPortfolio();
      return;
    }

    attempts++;
    if (card) {
      card.classList.remove('hg-shake');
      void card.offsetWidth;
      card.classList.add('hg-shake');
    }
    if (feedback) {
      feedback.className = 'hg-feedback';
      feedback.textContent = attempts >= 3
        ? 'Incorrect code. Generated a new challenge.'
        : 'Code does not match. Please try again.';
    }
    input.value = '';
    if (attempts >= 3) {
      attempts = 0;
      generateCode();
    }
    input.focus();
  }

  checkBtn.addEventListener('click', () => {
    checkBtn.classList.add('is-checked');
    const box = checkBtn.querySelector('.hg-box');
    if (box) box.innerHTML = '&#10003;';
    challengeWrap.classList.add('is-open');
    if (!currentCode) generateCode();
    setTimeout(() => input.focus(), 60);
  });

  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      generateCode();
      input.value = '';
      if (feedback) feedback.textContent = '';
      input.focus();
    });
  }

  submitBtn.addEventListener('click', verifyCode);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      verifyCode();
    }
  });
})();
