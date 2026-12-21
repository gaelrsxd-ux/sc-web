
(()=>{
// CATÁLOGO RMZ. Duplica una línea para agregar un producto. fotos admite varias rutas o URLs.
const lampara=Array.from({length:5},(_,i)=>'/rmz-detailer/led'+i+'.webp');
const catalogo=[
{"nombre":"Guías de manguera para neumáticos","precio":389,"stock":8,"contenido":"4 guías de manguera rojas con rodillo negro","descripcion":"Coloca la base de cada guía bajo el borde de la llanta con el rodillo hacia afuera. Así la manguera se desliza al rodear el auto sin atorarse. Cada guía mide 16.7 × 11.7 × 6.5 cm.","fotos":["/rmz-detailer/guia0.webp","/rmz-detailer/guia1.webp","/rmz-detailer/guia2.webp","/rmz-detailer/guia3.webp"]},
{nombre:"Lámpara frontal LED",precio:229,stock:4,contenido:"1 lámpara frontal LED y 1 cable USB",descripcion:"Con sus cuatro modos de iluminación puedes revisar el interior del auto con las manos libres. Ilumina debajo de los asientos y en las esquinas de la cabina.",fotos:lampara},
{nombre:"Cepillo largo para rines",precio:169,stock:10,contenido:"1 cepillo del color elegido",descripcion:"El cabezal de microfibra con interior de esponja ayuda a retirar suciedad entre los radios del rin. Mide 30 cm de largo y 8 cm de ancho, con mango de 14 cm. Elige uno o ambos colores abajo.",fotos:Array.from({length:6},(_,i)=>'/rmz-detailer/cepillo'+i+'.webp')},
{"nombre":"Cinta de microfibra para rines","precio":179,"stock":10,"contenido":"1 cinta de microfibra con dos asas","descripcion":"Pasa la cinta por detrás de un radio del rin. Sujeta un asa con cada mano y tira de forma alternada para limpiar ambos lados y alcanzar las zonas estrechas. Enjuaga la microfibra después de usarla.","fotos":["/rmz-detailer/cinta0.webp","/rmz-detailer/cinta1.webp","/rmz-detailer/cinta2.webp","/rmz-detailer/cinta3.webp","/rmz-detailer/cinta4.webp"]},
{nombre:"Fundas desechables para volante",precio:299,stock:3,contenido:"1 paquete de 100 fundas",descripcion:"El borde elástico se ajusta al aro del volante y ayuda a protegerlo del polvo y las marcas durante el detallado. Retira la funda antes de conducir.",fotos:Array.from({length:4},(_,i)=>'/rmz-detailer/funda'+i+'.webp')}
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
const photo=(p,i)=>p.fotos.map((src,j)=>'<img class="rmFoto" alt="'+p.nombre+' · '+(j+1)+'" src="'+src+'">');
let toastTimer;
function notify(k,step){
 const toast=$('#rmToast');
 const n=cart[k], color=rows[k].color;
 toast.textContent=(color?color+' · ':'')+(n===0?'Eliminado del carrito':(step>0?'Agregado al carrito':'Cantidad actualizada')+' · '+n+([0,4].includes(rows[k].producto)?(n===1?' paquete':' paquetes'):(n===1?' unidad':' unidades')));
 toast.hidden=false;
 clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>toast.hidden=true,2300);
}
function show(html){
 d.innerHTML='<nav><button id="rmBack">← Volver a la tienda</button><button id="rmClose" aria-label="Cerrar">×</button><span id="rmToast" role="status" hidden></span></nav><div id="rmBody">'+html+'</div>';
 $('#rmBack').onclick=$('#rmClose').onclick=()=>d.close();
 if(!d.open)d.showModal();
 d.scrollTop=0;
 $('#rmBack').focus({preventScroll:true});
}
function counter(k,inCart){
 return '<div class="rmCantidad"><b>'+(rows[k].color||'Cantidad')+'</b><button data-step="-1" data-key="'+k+'" aria-label="Restar '+label(k)+'">−</button><output id="qty'+k+'"></output><button data-step="1" data-key="'+k+'" aria-label="Sumar '+label(k)+'">+</button></div>';
}
function actions(inCart){
 return '<p class="rmTotal" aria-live="polite"></p>'+'<div class="acciones"><button id="rmPay">'+(inCart?'Pagar total':'Pagar directo')+'</button><a id="rmQuote" target="_blank" rel="noopener">Cotizar por WhatsApp</a></div><p class="rmAviso" role="status"></p>';
}
function wire(q,inCart){
 const pay=$('#rmPay'),wa=$('#rmQuote'),notice=d.querySelector('.rmAviso');
 const selected=()=>keys.filter(k=>q[k]);
 function refresh(){
  const sum=total(q);
  d.querySelectorAll('[data-step]').forEach(b=>{
   const k=+b.dataset.key;
   $('#qty'+k).textContent=q[k];
   b.disabled=+b.dataset.step<0?q[k]<=0:used(q,rows[k].producto)>=product(k).stock;
  });
  if(inCart){
   save();
   selected().forEach(k=>$('#sub'+k).textContent=money(q[k]*rows[k].precio));
  }else $('#rmSee').textContent=cartButton.textContent;
  d.querySelector('.rmTotal').textContent='Total · '+money(sum);
  notice.textContent=sum?'':'Usa + para agregar al carrito.';
  pay.disabled=!sum;
  wa.hidden=!sum;
  if(sum)wa.href='https://wa.me/524821143941?text='+encodeURIComponent(['Hola, RMZ Detailer. Quiero cotizar:',...selected().map(k=>q[k]+' × '+label(k)+(rows[k].producto===0?' (4 piezas)':rows[k].producto===4?' (100 piezas)':'')+' a '+money(rows[k].precio)+' = '+money(q[k]*rows[k].precio)),'Total: '+money(sum),'¿Me confirman disponibilidad y entrega?'].join('\n'));
  else wa.removeAttribute('href');
 }
 d.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{
  const k=+b.dataset.key, step=+b.dataset.step;
  if(step<0?cart[k]===0:used(cart,rows[k].producto)>=product(k).stock)return;
  cart[k]+=step;
  q[k]=cart[k];
  save();
  if(inCart&&!cart[k])openCart();else refresh();
  notify(k,step);
 });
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
 const top=d.open&&$('#rmMore')?d.scrollTop:0;
 const active=keys.filter(k=>cart[k]);
 show('<div class="rmInfo"><h3 id="nombreRM">Tu carrito</h3>'+(active.length?active.map(k=>'<div class="rmLine"><b>'+label(k)+'</b><p>'+money(rows[k].precio)+' por '+([0,4].includes(rows[k].producto)?'paquete':'pieza')+'</p>'+counter(k,true)+'<div class="rmRow"><strong id="sub'+k+'"></strong><button data-remove="'+k+'">Eliminar</button></div></div>').join('')+actions(true):'<p>Tu carrito está vacío.</p>')+'<button id="rmMore">Seguir comprando</button></div>');
 $('#rmMore').onclick=()=>d.close();
 d.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{cart[+b.dataset.remove]=0;save();openCart()});
 if(active.length)wire(cart,true);
 d.scrollTop=top;
}
cartButton.onclick=()=>openCart();
catalogo.forEach((p,i)=>{
 const images=photo(p,i),b=document.createElement('button');
 b.innerHTML=images[0]+'<div class="rmInfo"><b>'+p.nombre+'</b><strong>'+money(p.precio)+(i===2?' / pieza':'')+'</strong><span>'+p.contenido+' · '+p.stock+' disponibles</span><em>Ver producto　→</em></div>';
 list.append(b);
 b.onclick=()=>{
  const q=empty(),options=keys.filter(k=>rows[k].producto===i);
  options.forEach(k=>q[k]=cart[k]);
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
