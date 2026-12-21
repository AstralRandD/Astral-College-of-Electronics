// Keep the ordinary new-tab link for small screens, modified clicks and blocked pop-ups.
document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
      event.shiftKey || event.altKey || !matchMedia('(min-width: 960px) and (pointer: fine)').matches) return;
  const link = event.target.closest('a.ar-ask, .ar-short a, a.review-link');
  if (!link || link.origin !== location.origin || !link.pathname.endsWith('/reviews/report/')) return;
  const width = Math.min(610, Math.round(screen.availWidth * .44));
  const height = Math.max(480, screen.availHeight - 110);
  const left = (screen.availLeft || 0) + screen.availWidth - width - 16;
  let panel;
  try {
    panel = window.open('about:blank', '_blank',
      'popup=yes,resizable=yes,scrollbars=yes,width='+width+',height='+height+',left='+left+',top='+((screen.availTop || 0)+16));
    if (!panel || panel.closed) return;
    panel.opener = null;
    panel.location.replace(link.href);
    event.preventDefault();
  } catch {
    if (panel) panel.close();
  }
});
