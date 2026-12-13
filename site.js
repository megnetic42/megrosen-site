// megrosen.me behaviour: image fade-in, menus, the RnD reel, justified gallery rows and a lightbox.
(function () {
  const root = document.documentElement;

  // ---------- Images fade in when loaded ----------
  function markLoaded(img) { img.classList.add('is-loaded'); }
  document.querySelectorAll('main img').forEach(img => {
    if (img.complete && img.naturalWidth) markLoaded(img);
    else {
      img.addEventListener('load', () => markLoaded(img), { once: true });
      img.addEventListener('error', () => markLoaded(img), { once: true });
    }
  });

  // ---------- Desktop "Work" dropdown (hover, plus click/tap) ----------
  document.querySelectorAll('.folder').forEach(folder => {
    const btn = folder.querySelector('.folder-title');
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const open = folder.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
    });
    document.addEventListener('click', () => { folder.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); });
  });

  // ---------- Mobile menu ----------
  const burger = document.querySelector('.burger');
  const menu = document.getElementById('mobile-menu');
  if (burger && menu) {
    const setOpen = open => {
      burger.setAttribute('aria-expanded', open);
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (open) {
        menu.hidden = false;
        requestAnimationFrame(() => root.classList.add('menu-open'));
        document.body.style.overflow = 'hidden';
      } else {
        root.classList.remove('menu-open', 'work-open');
        document.body.style.overflow = '';
        setTimeout(() => { if (!root.classList.contains('menu-open')) menu.hidden = true; }, 300);
      }
    };
    burger.addEventListener('click', () => setOpen(!root.classList.contains('menu-open')));
    menu.querySelector('.mobile-open-work').addEventListener('click', () => root.classList.add('work-open'));
    menu.querySelector('.mobile-back').addEventListener('click', () => root.classList.remove('work-open'));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) setOpen(false); });
    window.addEventListener('resize', () => { if (innerWidth > 767 && root.classList.contains('menu-open')) setOpen(false); });
  }

  // ---------- Background video: hide the section if the file isn't there ----------
  document.querySelectorAll('.video-sec video').forEach(v => {
    v.addEventListener('error', () => v.closest('.video-sec').classList.add('no-video'));
    const src = v.getAttribute('src');
    if (src) fetch(src, { method: 'HEAD' }).then(r => { if (!r.ok) v.closest('.video-sec').classList.add('no-video'); }).catch(() => {});
  });

  // ---------- Reel (RnD Summit): current slide centred, neighbours peek in, loops ----------
  document.querySelectorAll('[data-reel]').forEach(reel => {
    const list = reel.querySelector('.reel-list');
    const items = [...reel.querySelectorAll('.reel-item')];
    const n = items.length;
    let current = 0, lastRel = items.map((_, i) => i);
    const widthOf = item => {
      const im = item.querySelector('img');
      const h = list.clientHeight;
      return im.naturalWidth ? h * im.naturalWidth / im.naturalHeight : h * 1.5;
    };
    function rel(i) { // position of item i relative to the current one, in -n/2..n/2
      let r = (i - current) % n; if (r < 0) r += n;
      if (r > n / 2) r -= n;
      return r;
    }
    function layout(animate) {
      const W = list.clientWidth;
      const widths = items.map(widthOf);
      const x = new Array(n);
      x[current] = (W - widths[current]) / 2;
      for (let k = 1; k <= Math.floor(n / 2); k++) {
        const r = (current + k) % n, prevR = (current + k - 1) % n;
        x[r] = x[prevR] + widths[prevR];
      }
      for (let k = 1; k < Math.ceil(n / 2); k++) {
        const l = (current - k + n) % n, nextL = (current - k + 1 + n) % n;
        if (x[l] === undefined) x[l] = x[nextL] - widths[l];
      }
      items.forEach((it, i) => {
        const r = rel(i);
        // Slides that wrap from one end to the other move instantly (they're off-screen)
        const jump = Math.abs(r - lastRel[i]) > n / 2;
        it.style.transition = (!animate || jump) ? 'none' : '';
        it.style.transform = `translateX(${x[i]}px)`;
        lastRel[i] = r;
      });
    }
    const go = d => { current = (current + d + n) % n; layout(true); };
    reel.querySelector('[data-prev]').addEventListener('click', () => go(-1));
    reel.querySelector('[data-next]').addEventListener('click', () => go(1));
    items.forEach(it => it.querySelector('img').addEventListener('load', () => layout(false)));
    window.addEventListener('resize', () => layout(false));
    // swipe
    let startX = null;
    list.addEventListener('pointerdown', e => { startX = e.clientX; });
    list.addEventListener('pointerup', e => {
      if (startX === null) return;
      const dx = e.clientX - startX; startX = null;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    });
    layout(false);
    requestAnimationFrame(() => reel.classList.add('ready'));
  });

  // ---------- Gallery "strips": justified rows ----------
  function justify(strip) {
    const items = [...strip.querySelectorAll('.strip-item')];
    if (innerWidth <= 767) { items.forEach(it => { it.style.width = ''; it.style.height = ''; }); return; }
    const W = strip.clientWidth, gap = parseFloat(strip.dataset.gap) || 40, target = W * 0.38;
    const ar = items.map(it => parseFloat(it.dataset.ar) || 1.5);
    // Choose row breaks that keep every row close to the target height
    const n = ar.length, best = new Array(n + 1).fill(Infinity), from = new Array(n + 1);
    best[0] = 0;
    for (let j = 1; j <= n; j++) {
      let sum = 0;
      for (let i = j - 1; i >= 0 && j - i <= 4; i--) {
        sum += ar[i];
        const h = (W - gap * (j - i - 1)) / sum;
        const cost = best[i] + Math.pow(h - target, 2);
        if (cost < best[j]) { best[j] = cost; from[j] = i; }
      }
    }
    let rows = [];
    if (strip.dataset.rows) { // the exact rows Squarespace used
      let i = 0;
      strip.dataset.rows.split(',').map(Number).forEach(c => { rows.push([i, Math.min(i + c, n)]); i += c; });
    } else {
      for (let j = n; j > 0; j = from[j]) rows.unshift([from[j], j]);
    }
    rows.forEach(([i, j]) => {
      let sum = 0; for (let k = i; k < j; k++) sum += ar[k];
      const h = (W - gap * (j - i - 1)) / sum;
      for (let k = i; k < j; k++) {
        items[k].style.width = (h * ar[k] - 0.01) + 'px';
        items[k].style.height = h + 'px';
      }
    });
  }
  const strips = [...document.querySelectorAll('.strips')];
  const relayout = () => strips.forEach(justify);
  relayout();
  window.addEventListener('resize', relayout);

  // ---------- Lightbox for gallery images ----------
  const groups = document.querySelectorAll('[data-lightbox]');
  if (groups.length) {
    const box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.innerHTML = '<button class="lb-close" aria-label="Close"></button>'
      + '<button class="lb-prev" aria-label="Previous image"><svg viewBox="0 0 60 30"><path d="M15.9 23.7 7.1 15l8.7-8.7M52.9 15H8.5"/></svg></button>'
      + '<img alt="">'
      + '<button class="lb-next" aria-label="Next image"><svg viewBox="0 0 60 30"><path d="M44.1 6.3 52.9 15l-8.7 8.7M7.1 15h44.4"/></svg></button>';
    document.body.appendChild(box);
    const big = box.querySelector('img');
    let list = [], i = 0, lastFocus = null;
    const show = () => {
      big.classList.add('swap');
      setTimeout(() => { big.src = list[i]; }, 120);
    };
    big.addEventListener('load', () => big.classList.remove('swap'));
    const open = (links, n) => {
      list = links.map(a => a.getAttribute('href')); i = n; lastFocus = document.activeElement;
      big.src = list[i]; big.classList.remove('swap');
      box.classList.add('open'); document.body.style.overflow = 'hidden';
      box.querySelector('.lb-close').focus();
    };
    const close = () => { box.classList.remove('open'); document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };
    const step = d => { i = (i + d + list.length) % list.length; show(); };
    groups.forEach(g => {
      const links = [...g.querySelectorAll('a')];
      links.forEach((a, n) => a.addEventListener('click', e => { e.preventDefault(); open(links, n); }));
    });
    box.querySelector('.lb-close').addEventListener('click', close);
    box.querySelector('.lb-prev').addEventListener('click', e => { e.stopPropagation(); step(-1); });
    box.querySelector('.lb-next').addEventListener('click', e => { e.stopPropagation(); step(1); });
    box.addEventListener('click', e => { if (e.target === box) close(); });
    document.addEventListener('keydown', e => {
      if (!box.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });
    let sx = null;
    box.addEventListener('pointerdown', e => { sx = e.clientX; });
    box.addEventListener('pointerup', e => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); });
  }
})();
