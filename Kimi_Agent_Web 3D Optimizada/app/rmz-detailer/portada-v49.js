
if (!new URLSearchParams(location.search).has('pago') && ['', '#tienda', '#servicios'].includes(location.hash)) {
  history.scrollRestoration = 'manual';
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
  window.addEventListener('pageshow', () => window.scrollTo({top:0,behavior:'instant'}), {once:true});
}

// RMZ checkout visual styling.
{const style=document.createElement('style');style.textContent="#pedido .acciones #rmPay{background:#111!important;color:white!important;border-radius:12px;min-height:58px}#pedido .acciones #rmPay:active:not(:disabled){transform:scale(.98)}#pedido .acciones #rmPay:disabled{opacity:.55}";document.head.append(style);}
