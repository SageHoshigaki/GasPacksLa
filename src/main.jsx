// Pack Haus is the public entrance; existing GasPacks routes retain their entry point.
if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
  window.location.replace('/pack-haus/index.html' + window.location.search + window.location.hash);
} else if (window.location.pathname === '/strains' || window.location.pathname === '/retailers' || window.location.pathname.startsWith('/retailers/')) {
  import('./haus-entry.jsx');
} else {
  import('./gaspacks-entry.jsx');
}
