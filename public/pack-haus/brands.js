const menu = document.querySelector('.brand-menu-dialog');
const trigger = document.querySelector('[data-open-menu]');
if (menu && trigger) {
  trigger.addEventListener('click', () => { menu.showModal(); trigger.setAttribute('aria-expanded', 'true'); });
  menu.addEventListener('close', () => { trigger.setAttribute('aria-expanded', 'false'); trigger.focus(); });
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => menu.close()));
}
const hero = document.querySelector('.brand-hero');
const sticky = document.querySelector('.sticky-brand');
if (hero && sticky && 'IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    const visible = !entry.isIntersecting;
    sticky.classList.toggle('visible', visible);
    sticky.inert = !visible;
    sticky.setAttribute('aria-hidden', String(!visible));
  }, { threshold: 0 }).observe(hero);
}
