
if (!new URLSearchParams(location.search).has('pago') && ['', '#tienda', '#servicios'].includes(location.hash)) {
  history.scrollRestoration = 'manual';
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
  window.addEventListener('pageshow', () => window.scrollTo({top:0,behavior:'instant'}), {once:true});
}
