function deliveryDates(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Mexico_City',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(now);
 const {year,month,day}=Object.fromEntries(parts.map(p=>[p.type,Number(p.value)]));
 const fmt=new Intl.DateTimeFormat('es-MX',{day:'numeric',month:'long',timeZone:'UTC'});
 const date=n=>fmt.format(Date.UTC(year,month-1,day+n));
 return 'Del '+date(3)+' al '+date(14);
}
const products=[
 ['Guías de manguera para neumáticos (4 piezas)',389,8],
 ['Lámpara frontal LED',249,4],
 ['Cepillo largo para rines',169,10],
 ['Cinta de microfibra para rines',179,10],
 ['Fundas desechables para volante (100 piezas)',299,3]
];
export async function onRequestPost({request,env}){
 const fail=status=>Response.json({error:'checkout_unavailable'},{status,headers:{'Cache-Control':'no-store'}});
 try{
 const origin=new URL(request.url).origin;
 if(request.headers.get('origin')!==origin||request.headers.get('content-type')!=='application/json')return fail(403);
 if(origin!=='https://sycsolutions.company')return fail(403);
 const rawBody=await request.text();
 if(rawBody.length>6000)return fail(413);
 let data;
 try{data=JSON.parse(rawBody)}catch{return fail(400)}
 const items=data?.items===undefined?[data]:data.items;
 if(!Array.isArray(items)||!items.length||items.length>6)return fail(400);
 const counts=products.map(()=>0), lines={}, seen=new Set();
 for(const [i,row] of items.entries()){
   const {producto:id,cantidad:n,precio,color=''}=row||{};
   if(!Number.isInteger(id)||!products[id]||!Number.isInteger(n)||n<1)return fail(400);
   const [name,price,max]=products[id];
   if(id===2?!['Azul con blanco','Negro con blanco'].includes(color):color!=='')return fail(400);
   if(seen.has(id+color)||precio!==price||(counts[id]+=n)>max)return fail(400);
   seen.add(id+color);
   const prefix='line_items['+i+']';
   lines[prefix+'[price_data][currency]']='mxn';
   lines[prefix+'[price_data][product_data][name]']=name+(color?' · '+color:'');
   lines[prefix+'[price_data][unit_amount]']=String(price*100);
   lines[prefix+'[quantity]']=String(n);
 }
 const raw=env.RMZ_STRIPE_SECRET?.trim();
 const cleaned=raw?.replace(/[\u200B-\u200F\u2060\uFEFF]/g,'').replace(/^RMZ_STRIPE_SECRET\s*=\s*/,'').replace(/^Bearer\s+/i,'').replace(/^["“'‘]|["”'’]$/g,'').trim();
 if(!cleaned)return fail(503);
 const key=cleaned.replace(/\s/g,'').replace(/^(rk|sk)_live_/i,p=>p.toLowerCase());
 if(/[^\x21-\x7e]/.test(key))return fail(422);
 const back=origin+'/rmz-detailer/';
 const body=new URLSearchParams({
 mode:'payment',locale:'es',
 ...lines,
 'custom_text[submit][message]':'Entrega estimada en 3 a 14 días. '+deliveryDates()+'.',
 'shipping_address_collection[allowed_countries][0]':'MX',
 'phone_number_collection[enabled]':'true',
 'custom_text[shipping_address][message]':'Incluye el número exterior en la calle. Si no existe, escribe S/N. El interior es opcional.',
 'payment_intent_data[description]':items.map(({cantidad,producto,color})=>cantidad+' × '+products[producto][0]+(color?' · '+color:'')).join(', '),
 success_url:back+'?pago=retorno#tienda',cancel_url:back+'?pago=cancelado#tienda'
 });
 let res;
 try{res=await fetch('https://api.stripe.com/v1/checkout/sessions',{method:'POST',redirect:'manual',headers:{Authorization:'Bearer '+key,'Content-Type':'application/x-www-form-urlencoded'},body:body.toString()});}catch{return fail(504)}
 if(res.status===400){
   const {error}=await res.json().catch(()=>({}));
   const problem=reason=>Response.json({error:'checkout_unavailable',reason},{status:({NOMBRE:409,ACTIVACION:412,PERMISOS:424,METODOS:406,MONEDA:415,URL:421,ARTICULOS:422,TELEFONO:428,VERSION:426})[reason]||422,headers:{'Cache-Control':'no-store'}});
   const msg=error?.message||'';
   // Only fixed diagnostic categories may reach the storefront.
   if(/business name|public name/i.test(msg))return problem('NOMBRE');
   if(/activat|onboard|live charges|live payments|complete your|verification|cannot currently|accept payments/i.test(msg))return problem('ACTIVACION');
   if(/permission|access to|restricted key/i.test(msg))return problem('PERMISOS');
   if(/no (valid |available |supported )*payment method/i.test(msg))return problem('SIN-METODOS');
   if(/payment.method|card payments|capabilit/i.test(msg))return problem('METODOS');
   if(/currency/i.test(msg))return problem('MONEDA');
   if(/url/i.test(error?.param||''))return problem('URL');
   if(/line_items/.test(error?.param||''))return problem('ARTICULOS');
   if(/phone/.test(error?.param||''))return problem('TELEFONO');
   if(/api version/i.test(msg))return problem('VERSION');
   return problem('STRIPE-'+(/^[a-z_]{1,48}$/.test(error?.code||'')?error.code:'CONFIG'));
 }
 if(!res.ok)return fail(res.status===403?424:res.status===401?401:503);
 const {url,livemode}=await res.json().catch(()=>({}));
 if(!livemode)return fail(409);
 if(!url?.startsWith('https://checkout.stripe.com/'))return fail(502);
 return Response.json({url},{headers:{'Cache-Control':'no-store'}});
 }catch{return fail(520)}
}
