(() => {
  const lang = document.documentElement.lang.split('-')[0];
  try { localStorage.setItem('site-lang', lang); } catch {}
  const nav = document.querySelector('.report-language');
  if (!nav) return;
  nav.setAttribute('aria-label', {zh:'语言',ja:'言語',en:'Language'}[lang]);
  for (const link of nav.querySelectorAll('a')) {
    const target = link.pathname.match(/-(en|ja)\.html$/)?.[1] || 'zh';
    link.hreflang = target;
    if (target === lang) link.setAttribute('aria-current','page');
  }
})();
