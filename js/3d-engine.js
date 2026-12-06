/**
 * ============================================================================
 * RAJAB ALI — LIGHTWEIGHT 60-FPS SMART HYBRID 3D ENGINE
 * 1. Real-Time 3D Geodesic Sphere & Neural Particle Network Canvas
 * 2. Interactive Draggable 3D Glass Tech Cube with Inertia Physics
 * 3. Smooth 3D Perspective Tilt & Holographic Glare Cards
 * Zero external dependencies — works 100% offline & mobile-safe.
 * ============================================================================
 */

(function () {
  "use strict";

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --------------------------------------------------------------------------
     1. 3D HERO GEOMETRIC SPHERE & PARTICLE NETWORK CANVAS
     -------------------------------------------------------------------------- */
  function initHero3DCanvas() {
    const canvas = document.getElementById("hero3dCanvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const isSmallScreen = window.innerWidth < 768;
    const sphereNodeCount = isSmallScreen ? 46 : 78;
    const ambientCount = isSmallScreen ? 28 : 54;

    // Generate evenly spaced 3D Fibonacci Sphere vertices
    const sphereNodes = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < sphereNodeCount; i++) {
      const y = 1 - (i / (sphereNodeCount - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      sphereNodes.push({
        x: Math.cos(theta) * radiusAtY,
        y: y,
        z: Math.sin(theta) * radiusAtY,
        accent: i % 7 === 0,
      });
    }

    // Precompute neighbor edges on the 3D sphere for clean wireframe links
    const sphereEdges = [];
    const maxEdgeDistSq = isSmallScreen ? 0.42 : 0.28;
    for (let i = 0; i < sphereNodes.length; i++) {
      for (let j = i + 1; j < sphereNodes.length; j++) {
        const dx = sphereNodes[i].x - sphereNodes[j].x;
        const dy = sphereNodes[i].y - sphereNodes[j].y;
        const dz = sphereNodes[i].z - sphereNodes[j].z;
        const dSq = dx * dx + dy * dy + dz * dz;
        if (dSq < maxEdgeDistSq) {
          sphereEdges.push([i, j]);
        }
      }
    }

    // Ambient floating 3D starfield particles
    const ambientNodes = [];
    for (let i = 0; i < ambientCount; i++) {
      ambientNodes.push({
        x: (Math.random() - 0.5) * 2.8,
        y: (Math.random() - 0.5) * 1.9,
        z: (Math.random() - 0.5) * 2.2,
        size: 1.1 + Math.random() * 1.8,
        speed: 0.0005 + Math.random() * 0.0011,
        gold: i % 5 === 0,
      });
    }

    // Rotation & smooth mouse parallax state
    let rotY = 0;
    let rotX = 0.22;
    let targetMouseX = 0;
    let targetMouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let isHeroVisible = true;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    window.addEventListener(
      "pointermove",
      (e) => {
        targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );

    if ("IntersectionObserver" in window) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          isHeroVisible = entries[0].isIntersecting;
        },
        { threshold: 0.02 }
      );
      heroObserver.observe(canvas.parentElement);
    }

    function getPalette() {
      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      return isLight
        ? {
            edge: "rgba(2, 132, 199, ",
            node: "rgba(2, 132, 199, ",
            gold: "rgba(217, 119, 6, ",
            ambient: "rgba(37, 99, 235, ",
          }
        : {
            edge: "rgba(56, 189, 248, ",
            node: "rgba(56, 189, 248, ",
            gold: "rgba(251, 191, 36, ",
            ambient: "rgba(125, 211, 252, ",
          };
    }

    function project(x, y, z, cx, cy, scale, fov) {
      const depth = fov + z * scale;
      const factor = fov / Math.max(80, depth);
      return {
        sx: cx + x * scale * factor,
        sy: cy + y * scale * factor,
        scale: factor,
        z: z,
      };
    }

    function renderFrame() {
      requestAnimationFrame(renderFrame);
      if (document.hidden || !isHeroVisible) return;

      ctx.clearRect(0, 0, width, height);

      const palette = getPalette();
      smoothMouseX += (targetMouseX - smoothMouseX) * 0.05;
      smoothMouseY += (targetMouseY - smoothMouseY) * 0.05;

      if (!prefersReducedMotion) {
        rotY += 0.0032;
      }

      const angleY = rotY + smoothMouseX * 0.55;
      const angleX = rotX + smoothMouseY * 0.35;

      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      // Position sphere subtly toward right-center on desktop, centered on mobile
      const cx = width > 960 ? width * 0.72 : width * 0.5;
      const cy = height * 0.5;
      const sphereRadius = Math.min(width, height) * (width > 960 ? 0.34 : 0.36);
      const fov = 720;

      // 1. Ambient 3D Particles
      for (let i = 0; i < ambientNodes.length; i++) {
        const p = ambientNodes[i];
        if (!prefersReducedMotion) {
          p.y -= p.speed;
          if (p.y < -1.1) p.y = 1.1;
        }
        const rx = p.x * cosY - p.z * sinY;
        const rz = p.x * sinY + p.z * cosY;
        const proj = project(rx, p.y, rz, width * 0.5, height * 0.5, Math.min(width, height) * 0.48, 860);
        const alpha = Math.max(0.08, Math.min(0.55, (proj.scale - 0.5) * 0.7));

        ctx.beginPath();
        ctx.arc(proj.sx, proj.sy, p.size * proj.scale, 0, Math.PI * 2);
        ctx.fillStyle = (p.gold ? palette.gold : palette.ambient) + alpha.toFixed(3) + ")";
        ctx.fill();
      }

      // 2. Transform Sphere Nodes
      const projected = new Array(sphereNodes.length);
      for (let i = 0; i < sphereNodes.length; i++) {
        const n = sphereNodes[i];
        // Rotate Y then X
        const x1 = n.x * cosY - n.z * sinY;
        const z1 = n.x * sinY + n.z * cosY;
        const y2 = n.y * cosX - z1 * sinX;
        const z2 = n.y * sinX + z1 * cosX;

        projected[i] = project(x1, y2, z2, cx, cy, sphereRadius, fov);
        projected[i].accent = n.accent;
      }

      // 3. Draw 3D Wireframe Edges with depth-based alpha
      ctx.lineWidth = 1;
      for (let i = 0; i < sphereEdges.length; i++) {
        const a = projected[sphereEdges[i][0]];
        const b = projected[sphereEdges[i][1]];
        const avgZ = (a.z + b.z) * 0.5;
        const alpha = Math.max(0.03, Math.min(0.28, (avgZ + 1.15) * 0.14));

        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.strokeStyle = palette.edge + alpha.toFixed(3) + ")";
        ctx.stroke();
      }

      // 4. Draw Glowing Depth-Sorted Nodes
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        const depthAlpha = Math.max(0.12, Math.min(0.88, (p.z + 1.2) * 0.42));
        const r = (p.accent ? 2.8 : 1.9) * p.scale;

        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
        ctx.fillStyle = (p.accent ? palette.gold : palette.node) + depthAlpha.toFixed(3) + ")";
        ctx.fill();
      }
    }

    renderFrame();
  }

  /* --------------------------------------------------------------------------
     2. INTERACTIVE DRAGGABLE 3D GLASS TECH CUBE WITH INERTIA
     -------------------------------------------------------------------------- */
  function initDraggable3DCube() {
    const arena = document.getElementById("cubeArena");
    const cube = document.getElementById("techCube");
    if (!arena || !cube) return;

    let rotX = -18;
    let rotY = 32;
    let velX = 0;
    let velY = 0;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;

    let snapTarget = null;

    // Allow external switcher tabs to smoothly orient cube to a target face
    window.snapCubeTo = function (targetRx, targetRy) {
      snapTarget = { x: targetRx, y: targetRy };
      velX = 0;
      velY = 0;
    };

    arena.addEventListener("pointerdown", (e) => {
      isDragging = true;
      snapTarget = null;
      lastX = e.clientX;
      lastY = e.clientY;
      velX = 0;
      velY = 0;
      if (arena.setPointerCapture) {
        try {
          arena.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
    });

    window.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      velY = dx * 0.48;
      velX = -dy * 0.48;
      rotY += velY;
      rotX += velX;
    });

    function endDrag() {
      isDragging = false;
    }

    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    function animateCube() {
      requestAnimationFrame(animateCube);
      if (document.hidden) return;

      if (!isDragging) {
        if (snapTarget) {
          rotX += (snapTarget.x - rotX) * 0.1;
          rotY += (snapTarget.y - rotY) * 0.1;
          if (Math.abs(snapTarget.x - rotX) < 0.4 && Math.abs(snapTarget.y - rotY) < 0.4) {
            snapTarget = null;
          }
        } else {
          rotX += velX;
          rotY += velY;
          velX *= 0.94;
          velY *= 0.94;

          // Gentle idle auto-rotation
          if (!prefersReducedMotion && Math.abs(velY) < 0.08 && Math.abs(velX) < 0.08) {
            rotY += 0.34;
            rotX += (-16 - rotX) * 0.008;
          }
        }
      }

      cube.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    }

    animateCube();
  }

  /* --------------------------------------------------------------------------
     3. 3D PERSPECTIVE TILT & SPECULAR HOLOGRAPHIC GLARE CARDS
     -------------------------------------------------------------------------- */
  function init3DTiltCards() {
    if (prefersReducedMotion) return;
    if (window.matchMedia && !window.matchMedia("(hover: hover)").matches) return;

    const cards = document.querySelectorAll("[data-tilt-card]");
    cards.forEach((card) => {
      const maxTilt = parseFloat(card.getAttribute("data-tilt-max")) || 8;

      card.addEventListener("pointermove", (e) => {
        // Don't tilt stage card while dragging the cube inside it
        if (e.target.closest("#cubeArena")) return;

        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;

        const tiltY = (px - 0.5) * (maxTilt * 2);
        const tiltX = (0.5 - py) * (maxTilt * 2);

        card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
        card.style.transform = `perspective(1000px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translateY(-3px)`;
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)";
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHero3DCanvas();
    initDraggable3DCube();
    init3DTiltCards();
  });
})();
