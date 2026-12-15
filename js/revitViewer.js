/**
 * Interactive 3D Revit 4-View Orbit Viewer
 * Supports click-to-rotate, angle pills, drag/swipe orbit, and Studio Render toggle.
 */
(function initRevitViewer() {
  const stage = document.getElementById('revit-stage');
  const viewport3d = document.getElementById('revit-viewport-3d');
  const angleLabel = document.getElementById('revit-angle-label');
  const prevBtn = document.getElementById('revit-prev-btn');
  const nextBtn = document.getElementById('revit-next-btn');
  const renderToggle = document.getElementById('revit-render-toggle');
  const autoToggle = document.getElementById('revit-auto-toggle');
  const angleBtns = document.querySelectorAll('.revit-angle-btn');
  const viewImgs = document.querySelectorAll('.revit-view-img');

  if (!stage || !viewport3d || viewImgs.length === 0) return;

  const ANGLES = ['0° · View 1', '90° · View 2', '180° · View 3', '270° · View 4'];
  let currentIndex = 0;
  let autoTimer = null;
  let isAuto = false;
  let isRendered = true;

  // Drag / Orbit state
  let isDragging = false;
  let startX = 0;
  let dragDelta = 0;
  let didDrag = false;

  function setView(index) {
    const total = viewImgs.length;
    currentIndex = ((index % total) + total) % total;

    viewImgs.forEach((img, idx) => {
      img.classList.toggle('is-visible', idx === currentIndex);
    });

    angleBtns.forEach((btn, idx) => {
      btn.classList.toggle('is-active', idx === currentIndex);
    });

    if (angleLabel) {
      angleLabel.textContent = `${ANGLES[currentIndex]} (${currentIndex + 1}/${total})`;
    }
  }

  function rotateBy(step) {
    viewport3d.style.transform = `rotateY(${step > 0 ? -6 : 6}deg)`;
    setView(currentIndex + step);
    setTimeout(() => {
      viewport3d.style.transform = 'rotateY(0deg)';
    }, 180);
  }

  function startAutoOrbit() {
    stopAutoOrbit();
    autoTimer = setInterval(() => {
      if (!isDragging) {
        rotateBy(1);
      }
    }, 2600);
  }

  function stopAutoOrbit() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      rotateBy(-1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      rotateBy(1);
    });
  }

  angleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-view-index'), 10);
      if (!isNaN(idx)) setView(idx);
    });
  });

  if (renderToggle) {
    renderToggle.addEventListener('click', () => {
      isRendered = !isRendered;
      stage.classList.toggle('is-rendered', isRendered);
      renderToggle.classList.toggle('is-active', isRendered);
      renderToggle.textContent = isRendered ? 'Studio Render: ON' : 'Studio Render: OFF';
    });
  }

  if (autoToggle) {
    autoToggle.addEventListener('click', () => {
      isAuto = !isAuto;
      autoToggle.classList.toggle('is-active', isAuto);
      if (isAuto) {
        startAutoOrbit();
      } else {
        stopAutoOrbit();
      }
    });
  }

  // Click left/right side or drag horizontally to orbit
  stage.addEventListener('mousedown', (e) => {
    if (e.target.closest('.revit-nav-arrow')) return;
    isDragging = true;
    didDrag = false;
    startX = e.clientX;
    dragDelta = 0;
    stage.classList.add('is-dragging');
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    dragDelta = e.clientX - startX;
    if (Math.abs(dragDelta) > 6) {
      didDrag = true;
    }
    const tilt = Math.max(-14, Math.min(14, dragDelta * 0.12));
    viewport3d.style.transform = `rotateY(${tilt}deg)`;

    if (Math.abs(dragDelta) >= 65) {
      rotateBy(dragDelta > 0 ? -1 : 1);
      startX = e.clientX;
      dragDelta = 0;
    }
  });

  window.addEventListener('mouseup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    stage.classList.remove('is-dragging');
    viewport3d.style.transform = 'rotateY(0deg)';

    if (!didDrag && !e.target.closest('.revit-nav-arrow')) {
      const rect = stage.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      rotateBy(clickX < rect.width * 0.45 ? -1 : 1);
    }
  });

  // Touch swipe support
  stage.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    isDragging = true;
    didDrag = false;
    startX = e.touches[0].clientX;
    dragDelta = 0;
    stage.classList.add('is-dragging');
  }, { passive: true });

  stage.addEventListener('touchmove', (e) => {
    if (!isDragging || e.touches.length !== 1) return;
    dragDelta = e.touches[0].clientX - startX;
    if (Math.abs(dragDelta) > 6) didDrag = true;
    const tilt = Math.max(-12, Math.min(12, dragDelta * 0.12));
    viewport3d.style.transform = `rotateY(${tilt}deg)`;

    if (Math.abs(dragDelta) >= 55) {
      rotateBy(dragDelta > 0 ? -1 : 1);
      startX = e.touches[0].clientX;
      dragDelta = 0;
    }
  }, { passive: true });

  stage.addEventListener('touchend', () => {
    if (!isDragging) return;
    isDragging = false;
    stage.classList.remove('is-dragging');
    viewport3d.style.transform = 'rotateY(0deg)';
  });

  setView(0);
})();
