
(()=>{
// CATÁLOGO RMZ. Duplica una línea para agregar un producto. fotos admite varias rutas o URLs.
const lampara=Array.from({length:5},(_,i)=>'/rmz-detailer/led'+i+'.webp');
const catalogo=[
{"nombre":"Guías de manguera para neumáticos","precio":389,"stock":8,"contenido":"4 guías de manguera rojas con rodillo negro","descripcion":"Coloca la base de cada guía bajo el borde de la llanta con el rodillo hacia afuera. Así la manguera se desliza al rodear el auto sin atorarse. Cada guía mide 16.7 × 11.7 × 6.5 cm.","fotos":["/rmz-detailer/guia0.webp","/rmz-detailer/guia1.webp","/rmz-detailer/guia2.webp","/rmz-detailer/guia3.webp"]},
{nombre:"Lámpara frontal LED",precio:229,stock:4,contenido:"1 lámpara frontal LED y 1 cable USB",descripcion:"Con sus cuatro modos de iluminación puedes revisar el interior del auto con las manos libres. Ilumina debajo de los asientos y en las esquinas de la cabina.",fotos:lampara},
{nombre:"Cepillo largo para rines",precio:169,stock:10,contenido:"1 cepillo del color elegido",descripcion:"El cabezal de microfibra con interior de esponja ayuda a retirar suciedad entre los radios del rin. Mide 30 cm de largo y 8 cm de ancho, con mango de 14 cm. Elige uno o ambos colores abajo.",fotos:Array.from({length:6},(_,i)=>'/rmz-detailer/cepillo'+i+'.webp')},
{"nombre":"Cinta de microfibra para rines","precio":179,"stock":10,"contenido":"1 cinta de microfibra con dos asas","descripcion":"Pasa la cinta por detrás de un radio del rin. Sujeta un asa con cada mano y tira de forma alternada para limpiar ambos lados y alcanzar las zonas estrechas. Enjuaga la microfibra después de usarla.","fotos":["/rmz-detailer/cinta0.webp","/rmz-detailer/cinta1.webp","/rmz-detailer/cinta2.webp","/rmz-detailer/cinta3.webp","/rmz-detailer/cinta4.webp"]},
{nombre:"Fundas desechables para volante",precio:299,stock:3,contenido:"100 fundas desechables",descripcion:"Cubre el volante durante el servicio para evitar marcas de las manos y residuos de productos de limpieza.",fotos:[]}
];
const dibujos=[
[0,1,2,3].map(i=>'<g transform="translate('+(45+i*62)+' '+(78-i*6)+')"><path fill="#f6c42e" d="M0 30L16 0H59L45 30Z"/><path fill="#ad730f" d="M0 30H45L59 0V9L45 39H0Z"/><rect x="10" y="12" width="34" height="13" rx="6" fill="#282a30"/></g>').join(''),
'<ellipse cx="160" cy="77" rx="92" ry="32" fill="none" stroke="#53657c" stroke-width="18"/><rect x="104" y="74" width="112" height="47" rx="12" fill="#283747" stroke="#7991a9"/><rect x="115" y="86" width="90" height="22" rx="5" fill="#c2efff"/>',
'<g transform="rotate(-19 160 80)"><path stroke="#bacade" stroke-width="6" d="M60 80H278"/><path stroke="#477bee" stroke-width="46" stroke-dasharray="5 2" d="M42 80H172"/><rect x="192" y="69" width="96" height="22" rx="11" fill="#8898ac"/></g>',
'<path d="M112 111V54Q112 22 149 22H162Q192 22 192 57V70L208 56Q231 50 223 78L191 117Z" fill="#43bcaa" stroke="#8ae3ce" stroke-dasharray="2 4" stroke-width="5"/><rect x="110" y="110" width="82" height="25" rx="5" fill="#28736f"/>',
'<circle cx="160" cy="80" r="55" stroke="#bac8d9" stroke-width="20" fill="none"/><circle cx="160" cy="80" r="55" stroke="#fff" stroke-dasharray="1 4" stroke-width="24" fill="none"/><path d="M110 73L160 88L210 73M160 88V130" stroke="#67788c" stroke-width="13" fill="none"/>'
];
const $=s=>document.querySelector(s), d=$('#pedido'), list=$('#productos'), cartButton=$('#rmCart');
const money=n=>'$'+n.toLocaleString('es-MX')+' MXN';
const variants=['Azul con blanco','Negro con blanco'];
const rows=catalogo.flatMap((p,i)=>(i===2?variants:['']).map(color=>({producto:i,color,precio:p.precio})));
const keys=rows.map((_,k)=>k);
const product=k=>catalogo[rows[k].producto];
const label=k=>product(k).nombre+(rows[k].color?' · '+rows[k].color:'');
const used=(q,i)=>keys.reduce((sum,k)=>sum+(rows[k].producto===i?q[k]:0),0);
const empty=()=>keys.map(()=>0);
const total=q=>keys.reduce((sum,k)=>sum+rows[k].precio*q[k],0);
const storage='rmz-cart-v1';
let cart=empty();
try{
 const q=JSON.parse(localStorage.getItem(storage));
 if(Array.isArray(q)&&q.length===keys.length&&q.every(n=>Number.isInteger(n)&&n>=0)&&catalogo.every((p,i)=>used(q,i)<=p.stock))cart=q;
}catch{}
function save(){
 try{localStorage.setItem(storage,JSON.stringify(cart))}catch{}
 cartButton.textContent='Ver carrito ('+cart.reduce((a,b)=>a+b,0)+') · '+money(total(cart));
}
save();
const photo=(p,i)=>p.fotos.length?p.fotos.map((src,j)=>'<img class="rmFoto" alt="'+p.nombre+' · '+(j+1)+'" src="'+src+'">'):['<svg class="rmFoto" aria-label="Fundas para volante" viewBox="0 0 320 160">'+dibujos[i]+'</svg>'];
function show(html){
 d.innerHTML='<nav><button id="rmBack">← Volver a la tienda</button><button id="rmClose" aria-label="Cerrar">×</button></nav><div id="rmBody">'+html+'</div>';
 $('#rmBack').onclick=$('#rmClose').onclick=()=>d.close();
 if(!d.open)d.showModal();
 d.scrollTop=0;
 $('#rmBack').focus({preventScroll:true});
}
function counter(k,inCart){
 return '<div class="rmCantidad"><b>'+(rows[k].color||'Cantidad')+'</b><button data-step="-1" data-key="'+k+'" aria-label="Restar '+label(k)+'">−</button><output id="qty'+k+'"></output><button data-step="1" data-key="'+k+'" aria-label="Sumar '+label(k)+'">+</button></div>';
}
function actions(inCart){
 return '<p class="rmTotal" aria-live="polite"></p>'+(inCart?'':'<button id="rmAdd">Agregar al carrito</button>')+'<div class="acciones"><button id="rmPay">'+(inCart?'Pagar total':'Pagar directo')+'</button><a id="rmQuote" target="_blank" rel="noopener">Cotizar por WhatsApp</a></div><p class="rmAviso" role="status"></p>';
}
function wire(q,inCart){
 const pay=$('#rmPay'),wa=$('#rmQuote'),notice=d.querySelector('.rmAviso');
 const selected=()=>keys.filter(k=>q[k]);
 function refresh(){
  const sum=total(q);
  d.querySelectorAll('[data-step]').forEach(b=>{
   const k=+b.dataset.key;
   $('#qty'+k).textContent=q[k];
   b.disabled=+b.dataset.step<0?q[k]<=(inCart||!rows[k].color?1:0):used(q,rows[k].producto)>=product(k).stock;
  });
  if(inCart){
   save();
   selected().forEach(k=>$('#sub'+k).textContent=money(q[k]*rows[k].precio));
  }else $('#rmAdd').disabled=!sum;
  d.querySelector('.rmTotal').textContent='Total · '+money(sum);
  notice.textContent=sum?'':'Elige cuántos cepillos quieres de cada color.';
  pay.disabled=!sum;
  wa.hidden=!sum;
  if(sum)wa.href='https://wa.me/524821143941?text='+encodeURIComponent(['Hola, RMZ Detailer. Quiero cotizar:',...selected().map(k=>q[k]+' × '+label(k)+(rows[k].producto===0?' (4 piezas)':rows[k].producto===4?' (100 piezas)':'')+' a '+money(rows[k].precio)+' = '+money(q[k]*rows[k].precio)),'Total: '+money(sum),'¿Me confirman disponibilidad y entrega?'].join('\n'));
  else wa.removeAttribute('href');
 }
 d.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{q[+b.dataset.key]+=+b.dataset.step;refresh()});
 if(!inCart)$('#rmAdd').onclick=()=>{
  const next=cart.map((n,k)=>n+q[k]);
  if(catalogo.some((p,i)=>used(next,i)>p.stock)){
   notice.textContent='Con lo que ya tienes en el carrito superas las existencias. Ajusta la cantidad o abre el carrito.';
   return;
  }
  cart=next;save();openCart();
 };
 pay.onclick=async()=>{
  const items=selected().map(k=>({...rows[k],cantidad:q[k]}));
  if(!items.length)return;
  const body=$('#rmBody');
  body.inert=true;pay.disabled=true;notice.textContent='Abriendo el pago seguro…';
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
  try{
   const res=await fetch('/api/rmz-checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items}),signal:controller.signal});
   if(!res.ok || !res.headers.get('content-type')?.includes('application/json')){
    notice.textContent='No se pudo abrir el pago (RMZ-'+res.status+'). Conservamos tu selección. También puedes cotizar por WhatsApp.';
    return;
   }
   const {url}=await res.json();
   if(new URL(url).origin!=='https://checkout.stripe.com')throw Error();
   if(d.open&&pay.isConnected)location.assign(url);
  }catch(e){notice.textContent='RMZ-'+(e.name==='AbortError'?'Tiempo':e.name==='TypeError'?'Red':'Respuesta')+' · '+'No se pudo abrir Stripe. Tu selección sigue aquí. Puedes cotizar por WhatsApp.'}
  finally{clearTimeout(timer);body.inert=false;pay.disabled=false}
 };
 refresh();
}
function openCart(){
 const active=keys.filter(k=>cart[k]);
 show('<div class="rmInfo"><h3 id="nombreRM">Tu carrito</h3>'+(active.length?active.map(k=>'<div class="rmLine"><b>'+label(k)+'</b><p>'+money(rows[k].precio)+' por '+([0,4].includes(rows[k].producto)?'paquete':'pieza')+'</p>'+counter(k,true)+'<div class="rmRow"><strong id="sub'+k+'"></strong><button data-remove="'+k+'">Eliminar</button></div></div>').join('')+actions(true):'<p>Tu carrito está vacío.</p>')+'<button id="rmMore">Seguir comprando</button></div>');
 $('#rmMore').onclick=()=>d.close();
 d.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{cart[+b.dataset.remove]=0;save();openCart()});
 if(active.length)wire(cart,true);
}
cartButton.onclick=openCart;
catalogo.forEach((p,i)=>{
 const images=photo(p,i),b=document.createElement('button');
 b.innerHTML=images[0]+'<div class="rmInfo"><b>'+p.nombre+'</b><strong>'+money(p.precio)+(i===2?' / pieza':'')+'</strong><span>'+p.contenido+' · '+p.stock+' disponibles</span><em>Ver producto　→</em></div>';
 list.append(b);
 b.onclick=()=>{
  const q=empty(),options=keys.filter(k=>rows[k].producto===i);
  if(i!==2)q[options[0]]=1;
  show('<div class="rmFotos">'+images.join('')+'</div>'+(images.length>1?'<div class="pasos"><button aria-label="Foto anterior">←</button><output>1 / '+images.length+'</output><button aria-label="Foto siguiente">→</button></div>':'')+'<div class="rmInfo"><h3 id="nombreRM">'+p.nombre+'</h3><strong>'+money(p.precio)+(i===2?' por cepillo':'')+'</strong><p>'+p.descripcion+'</p><p>Incluye '+p.contenido+'.</p><small>'+p.stock+' disponibles</small>'+options.map(k=>counter(k,false)).join('')+actions(false)+'<button id="rmSee">Ver carrito</button></div>');
  $('#rmSee').onclick=openCart;
  const f=d.querySelector('.rmFotos');
  const current=()=>Math.round(f.scrollLeft/f.clientWidth);
  d.querySelectorAll('.pasos button').forEach((btn,j)=>btn.onclick=()=>{f.scrollLeft=((current()+(j?1:-1)+images.length)%images.length)*f.clientWidth});
  if(images.length>1)f.onscroll=()=>{const o=d.querySelector('.pasos output');if(o&&f.isConnected)o.textContent=(current()+1)+' / '+images.length};
  wire(q,false);
 };
});
})();
