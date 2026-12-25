// Highlight the current page in the menu
const page = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('header.site nav a').forEach(a => {
  if (a.getAttribute('href') === page) a.setAttribute('aria-current', 'page');
});
// Build the timeline from the projects, and follow along while scrolling
const list = document.querySelector('.timeline ol');
if (list) {
  const projects = [...document.querySelectorAll('.project')];
  const links = projects.map(p => {
    const li = document.createElement('li'), a = document.createElement('a'), d = document.createElement('span');
    a.href = '#' + p.id;
    d.textContent = p.dataset.date;
    a.append(d);
    a.setAttribute('aria-label', p.dataset.date + ', ' + p.dataset.name);
    li.append(a);
    list.append(li);
    return a;
  });
  const nav = document.querySelector('.timeline');
  let current = -1;
  const update = () => {
    let i = 0;
    projects.forEach((p, n) => { if (p.getBoundingClientRect().top < innerHeight * 0.4) i = n; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = projects.length - 1;
    if (i === current) return;
    current = i;
    links.forEach((a, n) => n === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    nav.scrollLeft = links[i].parentElement.offsetLeft - list.offsetLeft;
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}
// Open the resume full size
const viewer = document.querySelector('.viewer');
if (viewer && document.querySelector('.paper')) {
  document.querySelector('.paper').addEventListener('click', e => { e.preventDefault(); viewer.showModal(); });
  viewer.querySelector('button').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
}
// Slideshows: arrows, dots and swiping
document.querySelectorAll('.slides').forEach(slides => {
  const count = slides.children.length;
  let index = 0;
  const box = document.createElement('div');
  box.className = 'slideshow';
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', slides.dataset.label);
  slides.replaceWith(box);
  box.append(slides);
  const dots = document.createElement('div');
  dots.className = 'dots';
  for (let i = 0; i < count; i++) dots.append(document.createElement('i'));
  const mark = () => [...dots.children].forEach((d, i) => d.classList.toggle('on', i === index));
  const go = step => {
    index = (index + step + count) % count;
    slides.scrollTo({ left: index * slides.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    mark();
  };
  [['prev', 'Previous photo', -1], ['next', 'Next photo', 1]].forEach(([name, label, step]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'arrow ' + name;
    b.setAttribute('aria-label', label);
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (step < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '"/></svg>';
    b.addEventListener('click', () => go(step));
    box.append(b);
  });
  box.append(dots);
  let timer;
  slides.addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { index = Math.round(slides.scrollLeft / slides.clientWidth); mark(); }, 120);
  });
  mark();
});
// Click a project photo to enlarge it
const photoViewer = document.querySelector('.photo-viewer');
if (photoViewer) {
  const big = photoViewer.querySelector('img');
  document.querySelectorAll('.print img').forEach(img => {
    const open = () => { big.src = img.src; big.alt = img.alt; photoViewer.showModal(); };
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', 'Enlarge photo: ' + img.alt);
    img.addEventListener('click', open);
    img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  photoViewer.querySelector('button').addEventListener('click', () => photoViewer.close());
  photoViewer.addEventListener('click', e => { if (e.target === photoViewer) photoViewer.close(); });
}
// Experience tabs
const tabs = [...document.querySelectorAll('[role="tab"]')];
if (tabs.length) {
  const select = tab => tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const other = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      select(other);
      other.focus();
    });
  });
}
