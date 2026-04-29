/**
 * app.js — Alex Nova Link Page
 * Handles: animated canvas bg, scroll reveal, parallax, contact form
 */

/* ============================================================
   1. ANIMATED BACKGROUND CANVAS
   Soft floating orbs + a subtle grid
   ============================================================ */
(function initCanvas() {
  const canvas = document.getElementById('bg-canvas');
  const ctx    = canvas.getContext('2d');

  let W, H;
  const orbs = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  // Create orbs
  function createOrbs() {
    orbs.length = 0;
    const count = Math.min(6, Math.floor(W / 220));
    const palette = [
      [124, 109, 255],  // accent purple
      [255, 107, 157],  // accent pink
      [ 56, 189, 248],  // sky
    ];

    for (let i = 0; i < count; i++) {
      const c = palette[i % palette.length];
      orbs.push({
        x  : Math.random() * W,
        y  : Math.random() * H,
        r  : 180 + Math.random() * 220,
        vx : (Math.random() - 0.5) * 0.18,
        vy : (Math.random() - 0.5) * 0.18,
        cr : c[0], cg : c[1], cb : c[2],
        alpha: 0.055 + Math.random() * 0.06,
      });
    }
  }

  function drawOrbs() {
    ctx.clearRect(0, 0, W, H);

    orbs.forEach(o => {
      const grad = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
      grad.addColorStop(0,   `rgba(${o.cr},${o.cg},${o.cb},${o.alpha})`);
      grad.addColorStop(0.5, `rgba(${o.cr},${o.cg},${o.cb},${o.alpha * 0.4})`);
      grad.addColorStop(1,   `rgba(${o.cr},${o.cg},${o.cb},0)`);

      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Move
      o.x += o.vx;
      o.y += o.vy;

      // Bounce
      if (o.x < -o.r)  o.x = W + o.r;
      if (o.x > W + o.r) o.x = -o.r;
      if (o.y < -o.r)  o.y = H + o.r;
      if (o.y > H + o.r) o.y = -o.r;
    });
  }

  // Subtle dot grid
  function drawGrid() {
    const spacing = 48;
    const dotR    = 0.7;
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    for (let x = spacing / 2; x < W; x += spacing) {
      for (let y = spacing / 2; y < H; y += spacing) {
        ctx.beginPath();
        ctx.arc(x, y, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function loop() {
    drawOrbs();
    drawGrid();
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', () => { resize(); createOrbs(); });
  resize();
  createOrbs();
  loop();
})();


/* ============================================================
   2. SCROLL REVEAL
   Uses IntersectionObserver to add .visible to .reveal elements
   ============================================================ */
(function initReveal() {
  const items = document.querySelectorAll('.reveal');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  items.forEach(el => observer.observe(el));
})();


/* ============================================================
   3. PARALLAX — subtle mouse-move tilt on the hero avatar
   ============================================================ */
(function initParallax() {
  const avatarWrap = document.querySelector('.avatar-wrap');
  if (!avatarWrap) return;

  let ticking = false;

  document.addEventListener('mousemove', (e) => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const cx = window.innerWidth  / 2;
      const cy = window.innerHeight / 2;
      const dx = (e.clientX - cx) / cx;  // -1 to +1
      const dy = (e.clientY - cy) / cy;

      const tiltX =  dy * 8;   // max 8deg
      const tiltY = -dx * 8;

      avatarWrap.style.transform = `perspective(600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
      ticking = false;
    });
  });

  // Reset on leave
  document.addEventListener('mouseleave', () => {
    avatarWrap.style.transform = 'perspective(600px) rotateX(0deg) rotateY(0deg)';
  });
})();


/* ============================================================
   4. LINK BUTTON — ripple on click
   ============================================================ */
(function initRipple() {
  document.querySelectorAll('.link-btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
      // Prevent duplicate ripples
      const existingRipple = this.querySelector('.ripple');
      if (existingRipple) existingRipple.remove();

      const rect = this.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const size = Math.max(rect.width, rect.height) * 1.5;

      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      Object.assign(ripple.style, {
        position  : 'absolute',
        left      : `${x - size / 2}px`,
        top       : `${y - size / 2}px`,
        width     : `${size}px`,
        height    : `${size}px`,
        borderRadius : '50%',
        background: 'rgba(124,109,255,0.18)',
        transform : 'scale(0)',
        animation : 'ripple-expand 0.55s ease-out forwards',
        pointerEvents: 'none',
        zIndex    : '0',
      });

      this.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });

  // Inject ripple keyframe if not already present
  if (!document.getElementById('ripple-style')) {
    const style = document.createElement('style');
    style.id = 'ripple-style';
    style.textContent = `
      @keyframes ripple-expand {
        to { transform: scale(1); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }
})();


/* ============================================================
   5. CONTACT FORM
   Validates & shows success state with animation
   ============================================================ */
(function initContactForm() {
  const btn     = document.getElementById('send-btn');
  const nameEl  = document.getElementById('name');
  const emailEl = document.getElementById('email');
  const msgEl   = document.getElementById('message');

  if (!btn) return;

  btn.addEventListener('click', () => {
    // Simple validation
    const nameVal  = nameEl.value.trim();
    const emailVal = emailEl.value.trim();
    const msgVal   = msgEl.value.trim();

    if (!nameVal || !emailVal || !msgVal) {
      // Shake invalid fields
      [nameEl, emailEl, msgEl].forEach(el => {
        if (!el.value.trim()) shake(el);
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailVal)) {
      shake(emailEl);
      return;
    }

    // Success!
    const textSpan = btn.querySelector('.send-btn__text');
    const iconSpan = btn.querySelector('.send-btn__icon');

    btn.classList.add('success');
    textSpan.textContent = 'Message Sent!';
    iconSpan.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px"><polyline points="20 6 9 17 4 12"/></svg>`;
    btn.disabled = true;

    // Reset after 3s
    setTimeout(() => {
      btn.classList.remove('success');
      textSpan.textContent = 'Send Message';
      iconSpan.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`;
      btn.disabled = false;
      nameEl.value  = '';
      emailEl.value = '';
      msgEl.value   = '';
    }, 3000);
  });

  function shake(el) {
    el.style.animation = 'none';
    el.offsetHeight; // reflow
    el.style.animation = 'shake 0.4s ease';
    el.addEventListener('animationend', () => { el.style.animation = ''; }, { once: true });
    el.style.borderColor = 'rgba(255,107,157,0.7)';
    setTimeout(() => { el.style.borderColor = ''; }, 1500);
  }

  // Inject shake keyframe
  if (!document.getElementById('shake-style')) {
    const style = document.createElement('style');
    style.id = 'shake-style';
    style.textContent = `
      @keyframes shake {
        0%,100% { transform: translateX(0); }
        20%     { transform: translateX(-6px); }
        40%     { transform: translateX( 6px); }
        60%     { transform: translateX(-4px); }
        80%     { transform: translateX( 4px); }
      }
    `;
    document.head.appendChild(style);
  }
})();


/* ============================================================
   6. CURSOR GLOW (desktop only)
   Soft glow that follows the cursor
   ============================================================ */
(function initCursorGlow() {
  if (window.matchMedia('(pointer: coarse)').matches) return; // skip touch

  const glow = document.createElement('div');
  Object.assign(glow.style, {
    position   : 'fixed',
    top        : '0',
    left       : '0',
    width      : '380px',
    height     : '380px',
    borderRadius: '50%',
    background : 'radial-gradient(circle, rgba(124,109,255,0.06) 0%, transparent 65%)',
    pointerEvents: 'none',
    transform  : 'translate(-50%, -50%)',
    zIndex     : '1',
    transition : 'opacity 0.3s ease',
    opacity    : '0',
  });
  document.body.appendChild(glow);

  let mouseX = 0, mouseY = 0;
  let glowX  = 0, glowY  = 0;
  let active = false;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!active) {
      active = true;
      glow.style.opacity = '1';
      animateGlow();
    }
  });

  document.addEventListener('mouseleave', () => {
    glow.style.opacity = '0';
    active = false;
  });

  function animateGlow() {
    if (!active) return;
    glowX += (mouseX - glowX) * 0.08;
    glowY += (mouseY - glowY) * 0.08;
    glow.style.transform = `translate(${glowX - 190}px, ${glowY - 190}px)`;
    requestAnimationFrame(animateGlow);
  }
})();
