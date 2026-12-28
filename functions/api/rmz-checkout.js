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
 const a=data?.envio;
 const field=k=>typeof a?.[k]==='string'?a[k].trim():'';
 const phone=field('telefono').replace(/[\s().-]/g,'').replace(/^\+52/,'');
 const sn=a?.sinNumero===true;
 if(['nombre','calle','colonia','ciudad','estado'].some(k=>!/\p{L}/u.test(field(k))||field(k).length>90)||
    !/^\d{10}$/.test(phone)||!/^\d{5}$/.test(field('cp'))||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field('correo'))||field('correo').length>200||
    (sn?field('exterior')!=='':!/[0-9\p{L}]/u.test(field('exterior')))||
    field('exterior').length>20||field('interior').length>20||
    Object.values(a).some(v=>typeof v==='string'&&/[\x00-\x1f\x7f]/.test(v)))return fail(400);
 const address={
   line1:field('calle')+' '+(sn?'S/N':field('exterior')),
   line2:field('colonia')+(field('interior')?' · Int. '+field('interior'):''),
   city:field('ciudad'),state:field('estado'),postal_code:field('cp'),country:'MX'
 };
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
 customer_email:field('correo'),
 'payment_intent_data[shipping][name]':field('nombre'),
 'payment_intent_data[shipping][phone]':'+52'+phone,
 'payment_intent_data[description]':items.map(({cantidad,producto,color})=>cantidad+' × '+products[producto][0]+(color?' · '+color:'')).join(', '),
 ...Object.fromEntries(Object.entries(address).map(([k,v])=>['payment_intent_data[shipping][address]['+k+']',v])),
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
