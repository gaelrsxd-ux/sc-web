// Cloudflare Pages Function. Solo pruebas hasta contar con control de inventario y confirmación de pagos.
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
 if(!env.RMZ_STRIPE_SECRET?.startsWith('sk_test_'))return fail(503);
 const back=origin+'/rmz-detailer/';
 const body=new URLSearchParams({
 mode:'payment',locale:'es','payment_method_types[0]':'card',
 'line_items[0][price_data][currency]':'mxn',
 'line_items[0][price_data][product_data][name]':name,
 'line_items[0][price_data][unit_amount]':String(price*100),
 'line_items[0][quantity]':String(n),
 'phone_number_collection[enabled]':'true',
 success_url:back+'?pago=prueba#tienda',cancel_url:back+'#tienda'
 });
 const res=await fetch('https://api.stripe.com/v1/checkout/sessions',{method:'POST',headers:{Authorization:'Bearer '+env.RMZ_STRIPE_SECRET},body});
 if(!res.ok)return fail(502);
 const {url}=await res.json();
 return Response.json({url},{headers:{'Cache-Control':'no-store'}});
}
