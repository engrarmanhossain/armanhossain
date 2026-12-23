/**
 * Interactive Knowledge Network (Head Map) Force-Directed Canvas Engine
 * Portable module: auto-mounts on #knowledge-network with window.headMapData,
 * or call window.KnowledgeNetwork.mount(rootElement, data) on any page.
 */
(function (global) {
  function mountKnowledgeNetwork(rootEl, customData) {
    const dataSource = customData || global.headMapData;
    const sectionEl = typeof rootEl === 'string' ? document.querySelector(rootEl) : (rootEl || document.getElementById('knowledge-network'));
    if (!dataSource || !sectionEl) return null;

    const canvas = sectionEl.querySelector('#kn-canvas') || document.getElementById('kn-canvas');
    const stage = sectionEl.querySelector('#kn-stage') || document.getElementById('kn-stage');
    if (!canvas || !stage) return null;

  const ctx = canvas.getContext('2d');

  // UI Elements
  const searchInput = document.getElementById('kn-search-input');
  const searchClear = document.getElementById('kn-search-clear');
  const domainPillsEl = document.getElementById('kn-domain-pills');
  const crossLinksToggle = document.getElementById('kn-crosslinks-toggle');
  const sandboxToggle = document.getElementById('kn-sandbox-toggle');
  const addNodeBtn = document.getElementById('kn-add-node-btn');
  const resetBtn = document.getElementById('kn-reset-btn');
  const zoomInBtn = document.getElementById('kn-zoom-in');
  const zoomOutBtn = document.getElementById('kn-zoom-out');

  const tooltip = document.getElementById('kn-tooltip');
  const tooltipTitle = document.getElementById('kn-tooltip-title');
  const tooltipMeta = document.getElementById('kn-tooltip-meta');

  const inspector = document.getElementById('kn-inspector');
  const inspClose = document.getElementById('kn-insp-close');
  const inspBadge = document.getElementById('kn-insp-badge');
  const inspTitle = document.getElementById('kn-insp-title');
  const inspExpLabel = document.getElementById('kn-insp-exp-label');
  const inspStars = document.getElementById('kn-insp-stars');
  const inspBar = document.getElementById('kn-insp-bar');
  const inspSliderWrap = document.getElementById('kn-insp-slider-wrap');
  const inspSlider = document.getElementById('kn-insp-slider');
  const inspSliderVal = document.getElementById('kn-insp-slider-val');
  const inspDesc = document.getElementById('kn-insp-desc');
  const inspConnections = document.getElementById('kn-insp-connections');

  const sandboxModal = document.getElementById('kn-sandbox-modal');
  const sandboxClose = document.getElementById('kn-sandbox-close');
  const newLabelInput = document.getElementById('kn-new-label');
  const newDomainSelect = document.getElementById('kn-new-domain');
  const newExpSlider = document.getElementById('kn-new-exp');
  const newExpVal = document.getElementById('kn-new-exp-val');
  const newConnectSelect = document.getElementById('kn-new-connect');
  const sandboxAddSubmit = document.getElementById('kn-sandbox-add-submit');
  const sandboxResetBtn = document.getElementById('kn-sandbox-reset-btn');

  // State
  let nodes = [];
  let links = [];
  let nodeMap = new Map();
  let domainMap = new Map();

  let activeDomain = 'all';
  let searchQuery = '';
  let showCrossLinks = true;
  let sandboxMode = false;
  let selectedNodeId = null;
  let hoveredNodeId = null;

  // Physics & Animation State
  let alpha = 1;
  let dashOffset = 0;
  let pulsePhase = 0;
  let floatTime = 0;
  let isInView = true;
  let rafId = null;

  // Viewport / Camera
  let width = 800;
  let height = 680;
  let dpr = 1;
  const camera = {
    x: 0,
    y: 0,
    zoom: 1,
    targetX: 0,
    targetY: 0,
    targetZoom: 1,
    animating: false
  };

  // Pointer / Drag State
  let dragNode = null;
  let isPanning = false;
  let pointerDownPos = { x: 0, y: 0 };
  let lastPointerPos = { x: 0, y: 0 };
  let pointerMoved = false;
  let pinchDist = null;

  function radiusForExpertise(exp) {
    const map = { 1: 10, 2: 14, 3: 18, 4: 22, 5: 27 };
    return map[Math.max(1, Math.min(5, Math.round(exp || 3)))] || 18;
  }

  function starsForExpertise(exp) {
    const n = Math.max(1, Math.min(5, Math.round(exp || 3)));
    return '\u2605'.repeat(n) + '\u2606'.repeat(5 - n);
  }

  function hexToRgba(hex, a) {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }

  function getFitZoom() {
    if (width < 520) return 0.42;
    if (width < 820) return 0.62;
    return Math.max(0.62, Math.min(1.05, Math.min((width - 280) / 920, height / 490)));
  }

  function assignFloatProps(node, scale) {
    node.floatPhaseX = Math.random() * Math.PI * 2;
    node.floatPhaseY = Math.random() * Math.PI * 2;
    node.floatSpeedX = 0.65 + Math.random() * 0.55;
    node.floatSpeedY = 0.75 + Math.random() * 0.65;
    node.floatAmpX = (5 + Math.random() * 5) * scale;
    node.floatAmpY = (6 + Math.random() * 6) * scale;
    return node;
  }

  function getBubblePos(n) {
    if (!n || n === dragNode || !n.floatAmpX) {
      return { x: n.x, y: n.y };
    }
    const dx = Math.sin(floatTime * n.floatSpeedX + n.floatPhaseX) * n.floatAmpX
      + Math.cos(floatTime * 0.45 + n.floatPhaseY) * (n.floatAmpX * 0.3);
    const dy = Math.cos(floatTime * n.floatSpeedY + n.floatPhaseY) * n.floatAmpY
      + Math.sin(floatTime * 0.52 + n.floatPhaseX) * (n.floatAmpY * 0.3);
    return { x: n.x + dx, y: n.y + dy };
  }

  function getDefaultCenterX() {
    return width >= 901 ? -110 : 0;
  }

  function buildGraphFromData() {
    nodes = [];
    links = [];
    nodeMap = new Map();
    domainMap = new Map();

    dataSource.domains.forEach((d) => {
      domainMap.set(d.id, d);
    });

    // 1. Center Node (Big Red Circle)
    const c = dataSource.center;
    const centerNode = {
      id: c.id,
      label: c.label,
      type: 'center',
      nodeType: 'center',
      domain: 'center',
      color: c.color || '#EF4444',
      glow: 'rgba(239, 68, 68, 0.45)',
      expertise: c.expertise || 5,
      r: 48,
      description: c.description,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      anchorX: 0,
      anchorY: 0
    };
    assignFloatProps(centerNode, 0.35);
    nodes.push(centerNode);
    nodeMap.set(centerNode.id, centerNode);

    // 2. Domain Hub Nodes (wide elliptical layout for landscape canvas)
    const domainRadiusX = 425;
    const domainRadiusY = 185;
    const domainChildren = new Map();
    dataSource.domains.forEach((d) => domainChildren.set(d.id, []));
    dataSource.nodes.forEach((n) => {
      if (domainChildren.has(n.domain)) {
        domainChildren.get(n.domain).push(n);
      }
    });

    dataSource.domains.forEach((d) => {
      const ax = Math.cos(d.angle) * domainRadiusX;
      const ay = Math.sin(d.angle) * domainRadiusY;
      const hubNode = {
        id: 'hub-' + d.id,
        label: d.label,
        type: 'domain',
        domain: d.id,
        color: d.color,
        glow: d.glow,
        expertise: 5,
        r: 25,
        description: d.description,
        x: ax,
        y: ay,
        vx: 0,
        vy: 0,
        anchorX: ax,
        anchorY: ay
      };
      assignFloatProps(hubNode, 0.72);
      nodes.push(hubNode);
      nodeMap.set(hubNode.id, hubNode);

      links.push({
        source: centerNode.id,
        target: hubNode.id,
        kind: 'primary',
        color: d.color
      });

      // 3. Skill / Milestone Nodes fanned outward around each Domain Hub
      const children = domainChildren.get(d.id) || [];
      const spread = Math.PI * 0.78;
      children.forEach((item, idx) => {
        const offset = children.length === 1
          ? 0
          : ((idx / (children.length - 1)) - 0.5) * spread;
        const angle = d.angle + offset;
        const dist = 140 + (idx % 2) * 38;
        const sx = ax + Math.cos(angle) * dist * 1.35;
        const sy = ay + Math.sin(angle) * dist * 0.92;

        const skillNode = {
          id: item.id,
          label: item.label,
          type: 'skill',
          nodeType: item.nodeType || 'skill',
          domain: d.id,
          color: d.color,
          glow: d.glow,
          expertise: item.expertise,
          r: radiusForExpertise(item.expertise),
          description: item.description,
          x: sx,
          y: sy,
          vx: 0,
          vy: 0,
          anchorX: sx,
          anchorY: sy
        };
        assignFloatProps(skillNode, 1.0);
        nodes.push(skillNode);
        nodeMap.set(skillNode.id, skillNode);

        links.push({
          source: hubNode.id,
          target: skillNode.id,
          kind: 'primary',
          color: d.color
        });
      });
    });

    // 4. Cross-Domain Links
    dataSource.crossLinks.forEach((cl) => {
      if (nodeMap.has(cl.source) && nodeMap.has(cl.target)) {
        links.push({
          source: cl.source,
          target: cl.target,
          kind: 'cross',
          color: '#38BDF8'
        });
      }
    });

    alpha = 0.85;
    populateSandboxSelects();
  }

  function populateUIControls() {
    // Domain Filter Pills
    const existingPills = domainPillsEl.querySelectorAll('[data-domain]:not([data-domain="all"])');
    existingPills.forEach((el) => el.remove());

    dataSource.domains.forEach((d) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'kn-domain-btn';
      btn.setAttribute('data-domain', d.id);
      btn.style.setProperty('--pill-color', d.color);
      btn.style.setProperty('--pill-glow', d.glow);
      btn.innerHTML = `<span class="kn-domain-dot" style="background:${d.color}"></span>${d.label}`;
      domainPillsEl.appendChild(btn);
    });

    domainPillsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.kn-domain-btn');
      if (!btn) return;
      activeDomain = btn.getAttribute('data-domain') || 'all';
      domainPillsEl.querySelectorAll('.kn-domain-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      alpha = Math.max(alpha, 0.15);
      ensureLoop();
    });
  }

  function populateSandboxSelects() {
    if (!newDomainSelect || !newConnectSelect) return;
    newDomainSelect.innerHTML = dataSource.domains
      .map((d) => `<option value="${d.id}">${d.label}</option>`)
      .join('');

    const skillNodes = nodes.filter((n) => n.type === 'skill');
    newConnectSelect.innerHTML = '<option value="">None (Domain Hub only)</option>' +
      skillNodes.map((n) => `<option value="${n.id}">${n.label}</option>`).join('');
  }

  // Coordinate Transforms
  function worldToScreen(wx, wy) {
    return {
      x: (wx - camera.x) * camera.zoom + width / 2,
      y: (wy - camera.y) * camera.zoom + height / 2
    };
  }

  function screenToWorld(sx, sy) {
    return {
      x: (sx - width / 2) / camera.zoom + camera.x,
      y: (sy - height / 2) / camera.zoom + camera.y
    };
  }

  function resizeCanvas() {
    const rect = stage.getBoundingClientRect();
    width = Math.max(300, rect.width);
    height = Math.max(420, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getConnectedIds(nodeId) {
    const set = new Set();
    links.forEach((l) => {
      if (l.source === nodeId) set.add(l.target);
      else if (l.target === nodeId) set.add(l.source);
    });
    return set;
  }

  function isNodeHighlighted(node) {
    const q = searchQuery.trim().toLowerCase();
    const domainMatch = activeDomain === 'all' || node.type === 'center' || node.domain === activeDomain;

    if (!q) return domainMatch;

    const labelMatch = node.label.toLowerCase().includes(q) ||
      (node.description && node.description.toLowerCase().includes(q));
    return domainMatch && labelMatch;
  }

  // Physics Step
  function stepPhysics() {
    if (alpha <= 0.002 && !dragNode) return;

    const kCenter = 0.035;
    const kAnchor = 0.024;
    const damping = 0.80;

    // Anchor & center pull
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n === dragNode) continue;
      if (n.type === 'center') {
        n.vx += (0 - n.x) * kCenter * alpha;
        n.vy += (0 - n.y) * kCenter * alpha;
      } else {
        n.vx += (n.anchorX - n.x) * kAnchor * alpha;
        n.vy += (n.anchorY - n.y) * kAnchor * alpha;
      }
    }

    // Link springs
    for (let i = 0; i < links.length; i++) {
      const l = links[i];
      const a = nodeMap.get(l.source);
      const b = nodeMap.get(l.target);
      if (!a || !b) continue;

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 1;
      const rest = l.kind === 'cross' ? 300 : (a.type === 'center' ? 245 : 138);
      const strength = l.kind === 'cross' ? 0.002 : 0.024;
      const force = (dist - rest) * strength * alpha;
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;

      if (a !== dragNode) { a.vx += fx; a.vy += fy; }
      if (b !== dragNode) { b.vx -= fx; b.vy -= fy; }
    }

    // Elliptical label-aware collision & spacing repulsion
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const rx = a.r + b.r + 142;
        const ry = a.r + b.r + 58;
        const nx = dx / rx;
        const ny = dy / ry;
        const ellipDist = Math.hypot(nx, ny) || 0.01;
        if (ellipDist < 1) {
          const push = ((1 - ellipDist) / ellipDist) * 0.34 * Math.max(alpha, 0.14);
          const fx = dx * push;
          const fy = dy * push;
          if (a !== dragNode) { a.vx -= fx; a.vy -= fy; }
          if (b !== dragNode) { b.vx += fx; b.vy += fy; }
        }
      }
    }

    // Integrate
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n === dragNode) {
        n.vx = 0;
        n.vy = 0;
        continue;
      }
      n.vx *= damping;
      n.vy *= damping;
      n.x += n.vx;
      n.y += n.vy;
    }

    alpha *= 0.975;
    if (alpha < 0.002) alpha = 0;
  }

  function stepCamera() {
    if (!camera.animating) return;
    camera.x += (camera.targetX - camera.x) * 0.14;
    camera.y += (camera.targetY - camera.y) * 0.14;
    camera.zoom += (camera.targetZoom - camera.zoom) * 0.14;
    if (
      Math.abs(camera.targetX - camera.x) < 0.3 &&
      Math.abs(camera.targetY - camera.y) < 0.3 &&
      Math.abs(camera.targetZoom - camera.zoom) < 0.002
    ) {
      camera.x = camera.targetX;
      camera.y = camera.targetY;
      camera.zoom = camera.targetZoom;
      camera.animating = false;
    }
  }

  function drawBackdropGrid() {
    const step = 36 * camera.zoom;
    if (step < 14) return;
    const offsetX = ((width / 2 - camera.x * camera.zoom) % step + step) % step;
    const offsetY = ((height / 2 - camera.y * camera.zoom) % step + step) % step;
    ctx.fillStyle = 'rgba(148, 163, 184, 0.11)';
    for (let x = offsetX; x < width; x += step) {
      for (let y = offsetY; y < height; y += step) {
        ctx.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
      }
    }
  }

  function render() {
    ctx.clearRect(0, 0, width, height);
    drawBackdropGrid();

    const activeFocusId = hoveredNodeId || selectedNodeId;
    const focusNeighbors = activeFocusId ? getConnectedIds(activeFocusId) : null;
    const hasSearch = searchQuery.trim().length > 0;

    // 1. Links (smooth quadratic Bezier curves)
    for (let i = 0; i < links.length; i++) {
      const l = links[i];
      if (l.kind === 'cross' && !showCrossLinks) continue;

      const a = nodeMap.get(l.source);
      const b = nodeMap.get(l.target);
      if (!a || !b) continue;

      const ba = getBubblePos(a);
      const bb = getBubblePos(b);
      const pa = worldToScreen(ba.x, ba.y);
      const pb = worldToScreen(bb.x, bb.y);

      const aActive = isNodeHighlighted(a);
      const bActive = isNodeHighlighted(b);
      let opacity = l.kind === 'cross' ? 0.36 : 0.34;

      if (activeDomain !== 'all' || hasSearch) {
        opacity = (aActive && bActive) ? (l.kind === 'cross' ? 0.72 : 0.58) : 0.05;
      }

      if (activeFocusId) {
        const touchesFocus = l.source === activeFocusId || l.target === activeFocusId;
        opacity = touchesFocus ? 0.92 : Math.min(opacity, 0.08);
      }

      const dx = pb.x - pa.x;
      const dy = pb.y - pa.y;
      const dist = Math.hypot(dx, dy) || 1;
      const curveSign = (i % 2 === 0 ? 1 : -1);
      const bend = l.kind === 'cross'
        ? Math.min(48, dist * 0.16) * curveSign
        : Math.min(18, dist * 0.08);
      const cx = (pa.x + pb.x) / 2 - (dy / dist) * bend;
      const cy = (pa.y + pb.y) / 2 + (dx / dist) * bend;

      ctx.save();
      ctx.beginPath();
      if (l.kind === 'cross') {
        ctx.setLineDash([5, 5]);
        ctx.lineDashOffset = -dashOffset;
        ctx.lineWidth = Math.max(1.1, 1.45 * camera.zoom);
        ctx.strokeStyle = hexToRgba('#38BDF8', opacity);
      } else {
        ctx.lineWidth = Math.max(1.2, 1.9 * camera.zoom);
        ctx.strokeStyle = hexToRgba(l.color, opacity);
      }
      ctx.moveTo(pa.x, pa.y);
      ctx.quadraticCurveTo(cx, cy, pb.x, pb.y);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Nodes (draw skills first, then domain hubs, then center on top)
    const drawOrder = nodes.slice().sort((a, b) => {
      const rank = { skill: 0, domain: 1, center: 2 };
      return (rank[a.type] || 0) - (rank[b.type] || 0);
    });

    for (let i = 0; i < drawOrder.length; i++) {
      const n = drawOrder[i];
      const bp = getBubblePos(n);
      const pos = worldToScreen(bp.x, bp.y);
      const r = n.r * camera.zoom;

      // Skip off-screen nodes
      if (pos.x < -160 || pos.x > width + 160 || pos.y < -160 || pos.y > height + 160) continue;

      let nodeAlpha = 1;
      const highlighted = isNodeHighlighted(n);
      if ((activeDomain !== 'all' || hasSearch) && !highlighted) {
        nodeAlpha = 0.14;
      }
      if (activeFocusId && n.id !== activeFocusId && !focusNeighbors.has(n.id)) {
        nodeAlpha = Math.min(nodeAlpha, 0.24);
      }

      const isSelected = n.id === selectedNodeId;
      const isHovered = n.id === hoveredNodeId;

      ctx.save();
      ctx.globalAlpha = nodeAlpha;

      // Center Node Pulse Glow (Red)
      if (n.type === 'center') {
        const pulseR = r + 10 + Math.sin(pulsePhase) * 3.5;
        const grad = ctx.createRadialGradient(pos.x, pos.y, r * 0.5, pos.x, pos.y, pulseR + 22);
        grad.addColorStop(0, 'rgba(239, 68, 68, 0.45)');
        grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, pulseR + 22, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(pos.x, pos.y, pulseR, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.48)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      } else if (n.type === 'domain') {
        // Distinct orbital ring for Domain Hubs
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r + 5, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(n.color, isSelected || isHovered ? 0.85 : 0.35);
        ctx.lineWidth = 1.25;
        ctx.stroke();
      } else if (isSelected || isHovered || (hasSearch && highlighted)) {
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r + 6, 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba(n.color, 0.25);
        ctx.fill();
      }

      // Node Body: Center = Big Red Circle, Skill = Filled, Project = Outlined Ring, Gap = Dashed Ring
      const kind = n.nodeType || 'skill';
      if (n.type === 'center') {
        const bodyGrad = ctx.createRadialGradient(pos.x - r * 0.28, pos.y - r * 0.28, r * 0.08, pos.x, pos.y, r);
        bodyGrad.addColorStop(0, '#F87171');
        bodyGrad.addColorStop(0.55, '#EF4444');
        bodyGrad.addColorStop(1, '#991B1B');
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        ctx.fillStyle = bodyGrad;
        ctx.fill();
        ctx.lineWidth = isSelected ? 3 : 2.4;
        ctx.strokeStyle = isSelected ? '#FFFFFF' : '#FCA5A5';
        ctx.stroke();
      } else if (n.type === 'domain' || kind === 'skill') {
        const bodyGrad = ctx.createRadialGradient(pos.x - r * 0.32, pos.y - r * 0.32, r * 0.08, pos.x, pos.y, r);
        if (n.type === 'domain') {
          bodyGrad.addColorStop(0, hexToRgba(n.color, 0.95));
          bodyGrad.addColorStop(1, hexToRgba(n.color, 0.45));
        } else {
          bodyGrad.addColorStop(0, hexToRgba(n.color, 0.92));
          bodyGrad.addColorStop(1, hexToRgba(n.color, 0.52));
        }
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        ctx.fillStyle = bodyGrad;
        ctx.fill();
        ctx.lineWidth = isSelected ? 2.6 : 1.7;
        ctx.strokeStyle = isSelected ? '#FFFFFF' : hexToRgba(n.color, 0.98);
        ctx.stroke();
      } else if (kind === 'project') {
        // Outlined Ring
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(8, 13, 26, 0.85)';
        ctx.fill();
        ctx.lineWidth = isSelected ? 3.6 : 3.0;
        ctx.strokeStyle = isSelected ? '#FFFFFF' : n.color;
        ctx.stroke();
      } else {
        // Gap = Dashed Ring
        ctx.save();
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(8, 13, 26, 0.78)';
        ctx.fill();
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = isSelected ? 3.2 : 2.5;
        ctx.strokeStyle = isSelected ? '#FFFFFF' : n.color;
        ctx.stroke();
        ctx.restore();
      }

      // Subtle inner core ring for Level 5 Expert skill nodes
      if (n.type === 'skill' && kind === 'skill' && n.expertise >= 5 && r > 12) {
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r - 4, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Labels
      if (n.type === 'center') {
        const fs = Math.max(9.5, Math.round(11.5 * camera.zoom));
        ctx.font = `800 ${fs}px "Plus Jakarta Sans", Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('ARMAN', pos.x, pos.y - fs * 0.58);
        ctx.fillText('HOSSAIN', pos.x, pos.y + fs * 0.58);
      } else {
        const fontSize = n.type === 'domain'
          ? Math.max(9.5, Math.round(11 * camera.zoom))
          : Math.max(9, Math.round(10 * camera.zoom));
        ctx.font = `${n.type === 'domain' ? 700 : 600} ${fontSize}px "Plus Jakarta Sans", Inter, sans-serif`;

        const textW = ctx.measureText(n.label).width;
        const padX = n.type === 'domain' ? 8 : 6;
        const pillW = textW + padX * 2;
        const pillH = fontSize + 6;

        // Place label radially outward (above if node is above its hub)
        const hubNode = nodeMap.get('hub-' + n.domain);
        const placeAbove = n.type === 'skill' && hubNode && n.y < hubNode.y - 10;
        const pillX = pos.x - pillW / 2;
        const pillY = placeAbove ? (pos.y - r - pillH - 5) : (pos.y + r + 5);
        const radius = pillH / 2;

        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(pillX, pillY, pillW, pillH, radius);
        } else {
          ctx.rect(pillX, pillY, pillW, pillH);
        }
        ctx.fillStyle = n.type === 'domain' ? 'rgba(3, 7, 18, 0.92)' : 'rgba(3, 7, 18, 0.84)';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = n.type === 'domain'
          ? hexToRgba(n.color, 0.65)
          : (isSelected || isHovered ? hexToRgba(n.color, 0.8) : 'rgba(255, 255, 255, 0.1)');
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = n.type === 'domain' ? '#FFFFFF' : '#E2E8F0';
        ctx.fillText(n.label, pos.x, pillY + pillH / 2 + 0.5);
      }

      ctx.restore();
    }
  }

  function loop() {
    if (!isInView || document.hidden) {
      rafId = null;
      return;
    }
    dashOffset = (dashOffset + 0.35) % 44;
    pulsePhase = (pulsePhase + 0.04) % (Math.PI * 2);
    floatTime += 0.022;
    stepPhysics();
    stepCamera();
    render();
    rafId = requestAnimationFrame(loop);
  }

  function ensureLoop() {
    if (!rafId && isInView && !document.hidden) {
      rafId = requestAnimationFrame(loop);
    }
  }

  // Hit-testing
  function findNodeAtScreen(sx, sy) {
    const world = screenToWorld(sx, sy);
    for (let i = nodes.length - 1; i >= 0; i--) {
      const n = nodes[i];
      const bp = getBubblePos(n);
      const hitPad = 6 / camera.zoom;
      if (Math.hypot(world.x - bp.x, world.y - bp.y) <= n.r + hitPad) {
        return n;
      }
    }
    return null;
  }

  function updateTooltip(node, sx, sy) {
    if (!node) {
      tooltip.classList.remove('visible');
      return;
    }
    const dom = domainMap.get(node.domain);
    const domainName = node.type === 'center' ? 'Core Hub' : (dom ? dom.label : 'Domain');
    const typeLabel = node.type === 'skill'
      ? (node.nodeType === 'project' ? 'Project' : (node.nodeType === 'gap' ? 'Gap' : 'Skill'))
      : (node.type === 'domain' ? 'Area Hub' : 'Center');
    tooltipTitle.innerHTML = `<span class="kn-domain-dot" style="background:${node.color}"></span>${node.label}`;
    tooltipMeta.textContent = node.type === 'center'
      ? 'Center Hub • Core Engineer'
      : `${domainName} • ${typeLabel} • ${starsForExpertise(node.expertise)} (${node.expertise}/5)`;
    tooltip.style.left = Math.max(90, Math.min(width - 90, sx)) + 'px';
    tooltip.style.top = Math.max(46, sy - 10) + 'px';
    tooltip.classList.add('visible');
  }

  function openInspector(nodeId) {
    const node = nodeMap.get(nodeId);
    if (!node) return;
    selectedNodeId = nodeId;

    const dom = domainMap.get(node.domain);
    const domainName = node.type === 'center' ? 'Center Hub' : (dom ? dom.label : node.label);
    const typeTag = node.type === 'skill'
      ? ' · ' + (node.nodeType === 'project' ? 'Project' : (node.nodeType === 'gap' ? 'Gap' : 'Skill'))
      : '';

    inspBadge.innerHTML = `<span class="kn-domain-dot" style="background:${node.color}"></span>${domainName}${typeTag}`;
    inspBadge.style.borderColor = hexToRgba(node.color, 0.5);
    inspTitle.textContent = node.label;
    inspExpLabel.textContent = `Expertise Level: ${node.expertise}/5`;
    inspStars.textContent = starsForExpertise(node.expertise);
    inspBar.style.width = `${(node.expertise / 5) * 100}%`;
    inspBar.style.background = node.color;
    inspDesc.textContent = node.description || '';

    // Sandbox slider
    const canSlide = sandboxMode && node.type === 'skill';
    inspSliderWrap.classList.toggle('visible', canSlide);
    if (canSlide) {
      inspSlider.value = node.expertise;
      inspSliderVal.textContent = `${node.expertise}/5`;
    }

    // Connected nodes
    const connectedIds = Array.from(getConnectedIds(node.id));
    inspConnections.innerHTML = '';
    if (connectedIds.length === 0) {
      inspConnections.innerHTML = '<span style="font-size:12px;color:var(--text-dim);">No direct links</span>';
    } else {
      connectedIds.forEach((cid) => {
        const cn = nodeMap.get(cid);
        if (!cn) return;
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'kn-conn-pill';
        pill.innerHTML = `<span class="kn-domain-dot" style="background:${cn.color}"></span>${cn.label}`;
        pill.addEventListener('click', () => {
          focusAndSelectNode(cn.id);
        });
        inspConnections.appendChild(pill);
      });
    }

    inspector.classList.add('open');
    ensureLoop();
  }

  function focusAndSelectNode(nodeId) {
    const node = nodeMap.get(nodeId);
    if (!node) return;
    camera.targetX = node.x;
    camera.targetY = node.y;
    camera.targetZoom = Math.max(camera.zoom, 1.05);
    camera.animating = true;
    openInspector(nodeId);
  }

  function resetCamera() {
    camera.targetX = getDefaultCenterX();
    camera.targetY = 0;
    camera.targetZoom = getFitZoom();
    camera.animating = true;
    ensureLoop();
  }

  // Pointer Events (Mouse + Touch)
  function getLocalCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  canvas.addEventListener('mousedown', (e) => {
    const pos = getLocalCoords(e.clientX, e.clientY);
    pointerDownPos = { ...pos };
    lastPointerPos = { ...pos };
    pointerMoved = false;
    camera.animating = false;

    const hit = findNodeAtScreen(pos.x, pos.y);
    if (hit) {
      dragNode = hit;
      canvas.classList.add('is-grabbing');
    } else {
      isPanning = true;
      canvas.classList.add('is-grabbing');
    }
  });

  window.addEventListener('mousemove', (e) => {
    const pos = getLocalCoords(e.clientX, e.clientY);
    if (dragNode) {
      if (Math.hypot(pos.x - pointerDownPos.x, pos.y - pointerDownPos.y) > 3) {
        pointerMoved = true;
      }
      const world = screenToWorld(pos.x, pos.y);
      dragNode.x = world.x;
      dragNode.y = world.y;
      alpha = Math.max(alpha, 0.35);
      updateTooltip(dragNode, pos.x, pos.y);
      ensureLoop();
      return;
    }

    if (isPanning) {
      if (Math.hypot(pos.x - pointerDownPos.x, pos.y - pointerDownPos.y) > 3) {
        pointerMoved = true;
      }
      const dx = (pos.x - lastPointerPos.x) / camera.zoom;
      const dy = (pos.y - lastPointerPos.y) / camera.zoom;
      camera.x -= dx;
      camera.y -= dy;
      camera.targetX = camera.x;
      camera.targetY = camera.y;
      lastPointerPos = { ...pos };
      ensureLoop();
      return;
    }

    // Hover detection when inside canvas
    if (pos.x >= 0 && pos.x <= width && pos.y >= 0 && pos.y <= height) {
      const hit = findNodeAtScreen(pos.x, pos.y);
      hoveredNodeId = hit ? hit.id : null;
      canvas.classList.toggle('is-pointer', Boolean(hit));
      updateTooltip(hit, pos.x, pos.y);
    } else if (hoveredNodeId) {
      hoveredNodeId = null;
      canvas.classList.remove('is-pointer');
      updateTooltip(null);
    }
  });

  window.addEventListener('mouseup', (e) => {
    if (!dragNode && !isPanning) return;
    const pos = getLocalCoords(e.clientX, e.clientY);
    if (!pointerMoved) {
      const hit = findNodeAtScreen(pos.x, pos.y);
      if (hit) {
        openInspector(hit.id);
      } else {
        selectedNodeId = null;
        inspector.classList.remove('open');
      }
    }
    dragNode = null;
    isPanning = false;
    canvas.classList.remove('is-grabbing');
  });

  // Wheel Zoom
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const pos = getLocalCoords(e.clientX, e.clientY);
    const before = screenToWorld(pos.x, pos.y);
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    camera.zoom = Math.max(0.45, Math.min(2.4, camera.zoom * factor));
    camera.targetZoom = camera.zoom;
    const after = screenToWorld(pos.x, pos.y);
    camera.x += before.x - after.x;
    camera.y += before.y - after.y;
    camera.targetX = camera.x;
    camera.targetY = camera.y;
    camera.animating = false;
    ensureLoop();
  }, { passive: false });

  // Touch Events (Drag, Pan, Pinch-to-Zoom, Tap)
  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      dragNode = null;
      isPanning = false;
      pinchDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      return;
    }
    if (e.touches.length === 1) {
      const t = e.touches[0];
      const pos = getLocalCoords(t.clientX, t.clientY);
      pointerDownPos = { ...pos };
      lastPointerPos = { ...pos };
      pointerMoved = false;
      camera.animating = false;
      const hit = findNodeAtScreen(pos.x, pos.y);
      if (hit) {
        dragNode = hit;
      } else {
        isPanning = true;
      }
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && pinchDist) {
      e.preventDefault();
      const newDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const scale = newDist / pinchDist;
      pinchDist = newDist;
      camera.zoom = Math.max(0.45, Math.min(2.4, camera.zoom * scale));
      camera.targetZoom = camera.zoom;
      ensureLoop();
      return;
    }
    if (e.touches.length === 1) {
      e.preventDefault();
      const t = e.touches[0];
      const pos = getLocalCoords(t.clientX, t.clientY);
      if (Math.hypot(pos.x - pointerDownPos.x, pos.y - pointerDownPos.y) > 4) {
        pointerMoved = true;
      }
      if (dragNode) {
        const world = screenToWorld(pos.x, pos.y);
        dragNode.x = world.x;
        dragNode.y = world.y;
        alpha = Math.max(alpha, 0.35);
      } else if (isPanning) {
        camera.x -= (pos.x - lastPointerPos.x) / camera.zoom;
        camera.y -= (pos.y - lastPointerPos.y) / camera.zoom;
        camera.targetX = camera.x;
        camera.targetY = camera.y;
        lastPointerPos = { ...pos };
      }
      ensureLoop();
    }
  }, { passive: false });

  canvas.addEventListener('touchend', () => {
    if (!pointerMoved && (dragNode || isPanning)) {
      const hit = findNodeAtScreen(pointerDownPos.x, pointerDownPos.y);
      if (hit) {
        openInspector(hit.id);
      } else {
        selectedNodeId = null;
        inspector.classList.remove('open');
      }
    }
    dragNode = null;
    isPanning = false;
    pinchDist = null;
  });

  // Toolbar & Inspector Listeners
  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value;
    searchClear.classList.toggle('visible', searchQuery.length > 0);
    ensureLoop();
  });

  searchClear.addEventListener('click', () => {
    searchInput.value = '';
    searchQuery = '';
    searchClear.classList.remove('visible');
    ensureLoop();
  });

  crossLinksToggle.addEventListener('click', () => {
    showCrossLinks = !showCrossLinks;
    crossLinksToggle.classList.toggle('is-on', showCrossLinks);
    ensureLoop();
  });

  sandboxToggle.addEventListener('click', () => {
    sandboxMode = !sandboxMode;
    sandboxToggle.classList.toggle('is-sandbox-on', sandboxMode);
    addNodeBtn.classList.toggle('visible', sandboxMode);
    if (!sandboxMode) {
      sandboxModal.classList.remove('open');
    }
    if (selectedNodeId) {
      openInspector(selectedNodeId);
    }
  });

  addNodeBtn.addEventListener('click', () => {
    sandboxModal.classList.toggle('open');
    if (sandboxModal.classList.contains('open')) {
      newLabelInput.focus();
    }
  });

  sandboxClose.addEventListener('click', () => {
    sandboxModal.classList.remove('open');
  });

  newExpSlider.addEventListener('input', () => {
    newExpVal.textContent = newExpSlider.value;
  });

  inspSlider.addEventListener('input', () => {
    if (!selectedNodeId) return;
    const node = nodeMap.get(selectedNodeId);
    if (!node || node.type !== 'skill') return;
    const val = parseInt(inspSlider.value, 10);
    node.expertise = val;
    node.r = radiusForExpertise(val);
    inspSliderVal.textContent = `${val}/5`;
    inspExpLabel.textContent = `Expertise Level: ${val}/5`;
    inspStars.textContent = starsForExpertise(val);
    inspBar.style.width = `${(val / 5) * 100}%`;
    alpha = Math.max(alpha, 0.25);
    ensureLoop();
  });

  sandboxAddSubmit.addEventListener('click', () => {
    const label = newLabelInput.value.trim();
    if (!label) {
      newLabelInput.focus();
      return;
    }
    const domainId = newDomainSelect.value;
    const dom = domainMap.get(domainId);
    const exp = parseInt(newExpSlider.value, 10) || 3;
    const crossTargetId = newConnectSelect.value;
    const hub = nodeMap.get('hub-' + domainId);
    const id = 'sandbox-' + Date.now();

    const angle = dom ? dom.angle + (Math.random() - 0.5) * 0.6 : 0;
    const sx = (hub ? hub.x : 0) + Math.cos(angle) * 120;
    const sy = (hub ? hub.y : 0) + Math.sin(angle) * 120;

    const newNode = {
      id,
      label,
      type: 'skill',
      domain: domainId,
      color: dom ? dom.color : '#38BDF8',
      glow: dom ? dom.glow : 'rgba(56, 189, 248, 0.35)',
      expertise: exp,
      r: radiusForExpertise(exp),
      description: 'Temporary Sandbox node added for interactive exploration.',
      x: sx,
      y: sy,
      vx: 0,
      vy: 0,
      anchorX: sx,
      anchorY: sy
    };

    nodes.push(newNode);
    nodeMap.set(id, newNode);
    if (hub) {
      links.push({ source: hub.id, target: id, kind: 'primary', color: newNode.color });
    }
    if (crossTargetId && nodeMap.has(crossTargetId)) {
      links.push({ source: id, target: crossTargetId, kind: 'cross', color: '#38BDF8' });
    }

    newLabelInput.value = '';
    sandboxModal.classList.remove('open');
    alpha = 0.6;
    populateSandboxSelects();
    focusAndSelectNode(id);
  });

  sandboxResetBtn.addEventListener('click', () => {
    selectedNodeId = null;
    inspector.classList.remove('open');
    sandboxModal.classList.remove('open');
    buildGraphFromData();
    resetCamera();
  });

  resetBtn.addEventListener('click', () => {
    searchInput.value = '';
    searchQuery = '';
    searchClear.classList.remove('visible');
    activeDomain = 'all';
    domainPillsEl.querySelectorAll('.kn-domain-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-domain') === 'all');
    });
    selectedNodeId = null;
    inspector.classList.remove('open');
    resetCamera();
  });

  inspClose.addEventListener('click', () => {
    selectedNodeId = null;
    inspector.classList.remove('open');
    ensureLoop();
  });

  zoomInBtn.addEventListener('click', () => {
    camera.targetZoom = Math.min(2.4, camera.targetZoom * 1.2);
    camera.animating = true;
    ensureLoop();
  });

  zoomOutBtn.addEventListener('click', () => {
    camera.targetZoom = Math.max(0.45, camera.targetZoom * 0.82);
    camera.animating = true;
    ensureLoop();
  });

  // Pause simulation when scrolled out of view or tab hidden
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        isInView = entry.isIntersecting;
        if (isInView) {
          ensureLoop();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      });
    }, { threshold: 0.05 });
    obs.observe(sectionEl);
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && isInView) {
      ensureLoop();
    }
  });

  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(() => {
      resizeCanvas();
      ensureLoop();
    });
    ro.observe(stage);
  }

  window.addEventListener('resize', () => {
    resizeCanvas();
    ensureLoop();
  }, { passive: true });

  // Initialize
  resizeCanvas();
  populateUIControls();
  buildGraphFromData();
  camera.x = getDefaultCenterX();
  camera.targetX = camera.x;
  camera.zoom = getFitZoom();
  camera.targetZoom = camera.zoom;
  ensureLoop();

  return {
    resetView: resetCamera,
    focusNode: focusAndSelectNode,
    rebuild: () => {
      buildGraphFromData();
      resetCamera();
    }
  };
  }

  global.KnowledgeNetwork = { mount: mountKnowledgeNetwork };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => mountKnowledgeNetwork('#knowledge-network', global.headMapData));
  } else {
    mountKnowledgeNetwork('#knowledge-network', global.headMapData);
  }
})(window);
