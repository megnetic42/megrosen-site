// Mobile menu
const toggle = document.querySelector('.menu-toggle');
const nav = document.getElementById('nav');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
}

// Lightbox for image galleries
const groups = document.querySelectorAll('.gallery');
if (groups.length) {
  const box = document.createElement('div');
  box.className = 'lightbox';
  box.innerHTML = '<button class="lb-close" aria-label="Close">×</button><button class="lb-prev" aria-label="Previous">‹</button><img alt=""><button class="lb-next" aria-label="Next">›</button>';
  document.body.appendChild(box);
  const big = box.querySelector('img');
  let list = [], i = 0;
  const show = () => { big.src = list[i].src; };
  const close = () => box.classList.remove('open');
  groups.forEach(g => {
    const imgs = [...g.querySelectorAll('img')];
    imgs.forEach((im, n) => im.addEventListener('click', () => {
      list = imgs; i = n; show(); box.classList.add('open');
    }));
  });
  box.querySelector('.lb-close').onclick = close;
  box.querySelector('.lb-prev').onclick = e => { e.stopPropagation(); i = (i - 1 + list.length) % list.length; show(); };
  box.querySelector('.lb-next').onclick = e => { e.stopPropagation(); i = (i + 1) % list.length; show(); };
  box.addEventListener('click', e => { if (e.target === box) close(); });
  document.addEventListener('keydown', e => {
    if (!box.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') box.querySelector('.lb-prev').click();
    if (e.key === 'ArrowRight') box.querySelector('.lb-next').click();
  });
}
