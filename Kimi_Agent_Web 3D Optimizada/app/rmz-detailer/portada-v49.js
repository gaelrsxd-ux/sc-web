
if (!new URLSearchParams(location.search).has('pago') && ['', '#tienda', '#servicios'].includes(location.hash)) {
  history.scrollRestoration = 'manual';
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
  window.addEventListener('pageshow', () => window.scrollTo({top:0,behavior:'instant'}), {once:true});
}

// RMZ checkout visual styling.
{const style=document.createElement('style');style.textContent="#pedido .acciones #rmPay{background:#635bff!important;border:1px solid #8079ff!important;color:white!important;border-radius:12px;min-height:58px;box-shadow:0 4px 14px #635bff40;gap:4px}#pedido .acciones #rmPay::after{content:'stripe';font:bold 17px/1 Arial;color:white}#pedido .acciones #rmPay:active:not(:disabled){transform:scale(.98)}#pedido .acciones #rmPay:disabled{opacity:.55}";document.head.append(style);}
