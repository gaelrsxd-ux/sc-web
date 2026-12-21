const products=[
 ['Guías de manguera para neumáticos (4 piezas)',389,8],
 ['Lámpara frontal LED',229,4],
 ['Cepillo largo para rines',169,10],
 ['Guante de microfibra para rines',179,10],
 ['Fundas desechables para volante (100 piezas)',299,3]
];
export async function onRequestPost({request,env}){
 const fail=status=>new Response(null,{status});
 const origin=new URL(request.url).origin;
 if(request.headers.get('origin')!==origin||request.headers.get('content-type')!=='application/json')return fail(403);
 const data=await request.json().catch(()=>null);
 if(!Number.isInteger(data?.producto)||!products[data.producto])return fail(400);
 const [name,price,max]=products[data.producto],n=data.cantidad;
 if(!Number.isInteger(n)||n<1||n>max||data.precio!==price)return fail(400);
 const raw=env.RMZ_STRIPE_SECRET?.trim();
 const cleaned=raw?.replace(/[\u200B-\u200F\u2060\uFEFF]/g,'').replace(/^RMZ_STRIPE_SECRET\s*=\s*/,'').replace(/^Bearer\s+/i,'').replace(/^["“'‘]|["”'’]$/g,'').trim();
 if(origin!=='https://sycsolutions.company')return fail(403);
 if(!cleaned)return fail(503);
 const key=cleaned.replace(/\s/g,'').replace(/^(rk|sk)_live_/i,p=>p.toLowerCase());
 if(/[^\x21-\x7e]/.test(key))return fail(422);
 const back=origin+'/rmz-detailer/';
 const body=new URLSearchParams({
 mode:'payment',locale:'es','payment_method_types[0]':'card',
 'line_items[0][price_data][currency]':'mxn',
 'line_items[0][price_data][product_data][name]':name,
 'line_items[0][price_data][unit_amount]':String(price*100),
 'line_items[0][quantity]':String(n),
 'phone_number_collection[enabled]':'true',
 success_url:back+'?pago=retorno#tienda',cancel_url:back+'#tienda'
 });
 const res=await fetch('https://api.stripe.com/v1/checkout/sessions',{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+key},body});
 if(!res.ok)return fail(res.status===403?424:res.status===401?401:res.status===400?400:502);
 const {url,livemode}=await res.json();
 if(!livemode||!url?.startsWith('https://checkout.stripe.com/'))return fail(502);
 return Response.json({url},{headers:{'Cache-Control':'no-store'}});
}
