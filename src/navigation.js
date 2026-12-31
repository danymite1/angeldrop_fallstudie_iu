const nav = document.querySelector('.site-nav');
const toggle = nav.querySelector('.site-menu-toggle');
const links = nav.querySelector('.site-nav-links');
const mobile = window.matchMedia('(max-width: 1199.98px)');

function setMenuOpen(open) {
  nav.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
  links.inert = mobile.matches && !open;
}

nav.classList.add('has-menu');
setMenuOpen(false);
toggle.addEventListener('click', () => setMenuOpen(!nav.classList.contains('is-open')));
nav.querySelectorAll('.site-nav-links a').forEach((link) => {
  link.addEventListener('click', () => setMenuOpen(false));
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('is-open')) {
    setMenuOpen(false);
    toggle.focus();
  }
});
document.addEventListener('click', (event) => {
  if (nav.classList.contains('is-open') && !nav.contains(event.target)) setMenuOpen(false);
});
mobile.addEventListener('change', () => setMenuOpen(false));
