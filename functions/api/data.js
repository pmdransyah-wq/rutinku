const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const err=(msg,status=400)=>json({error:msg},status);
const allowed=['vehicles','services','bills'];
const isDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v+'T12:00:00Z'));
const text=(v,max=120)=>typeof v==='string'?v.trim().slice(0,max):'';
const idNum=v=>Number.isSafeInteger(Number(v))&&Number(v)>0?Number(v):null;
const amount=v=>Number.isSafeInteger(v)&&v>=0&&v<=1000000000000;
export async function onRequest({request,env}) {
 if(!env.DB)return err('Binding D1 DB belum dikonfigurasi.',503);
 const url=new URL(request.url),type=url.searchParams.get('type');
 if(!allowed.includes(type))return err('Jenis data tidak dikenal.');
 try {
  if(request.method==='GET') { const result=await env.DB.prepare(`SELECT * FROM ${type} ORDER BY id DESC LIMIT 500`).all(); return json(result.results); }
  if(request.method==='POST') {
   const body=await request.json(); if(!body||typeof body!=='object'||Array.isArray(body))return err('Data tidak valid.');
   let q,params;
   if(type==='vehicles') { if(!text(body.name)||!(body.next_service===''||isDate(body.next_service)))return err('Nama atau tanggal servis tidak valid.');q='INSERT INTO vehicles (name,plate,next_service) VALUES (?,?,?)';params=[text(body.name),text(body.plate,30),body.next_service||'']; }
   if(type==='services'){if(!idNum(body.vehicle_id)||!text(body.kind)||!isDate(body.service_date)||!amount(body.cost))return err('Data servis tidak valid.');q='INSERT INTO services (vehicle_id,kind,service_date,cost,notes) VALUES (?,?,?,?,?)';params=[idNum(body.vehicle_id),text(body.kind),body.service_date,body.cost,text(body.notes,500)];}
   if(type==='bills'){if(!text(body.title)||!isDate(body.due_date)||!amount(body.amount)||(body.vehicle_id!=null&&!idNum(body.vehicle_id)))return err('Data tagihan tidak valid.');q='INSERT INTO bills (title,due_date,amount,vehicle_id) VALUES (?,?,?,?)';params=[text(body.title),body.due_date,body.amount,body.vehicle_id==null?null:idNum(body.vehicle_id)];}
   const r=await env.DB.prepare(q).bind(...params).run();return json({ok:true,id:r.meta.last_row_id},201);
  }
  if(request.method==='PATCH'&&type==='bills') {const b=await request.json();if(!idNum(b.id)||typeof b.is_paid!=='boolean')return err('Status tidak valid.');await env.DB.prepare('UPDATE bills SET is_paid=?,paid_date=? WHERE id=?').bind(b.is_paid?1:0,b.is_paid?new Date().toISOString().slice(0,10):null,idNum(b.id)).run();return json({ok:true});}
  if(request.method==='DELETE') {const id=idNum(url.searchParams.get('id'));if(!id)return err('ID tidak valid.');await env.DB.prepare(`DELETE FROM ${type} WHERE id=?`).bind(id).run();return json({ok:true});}
  return err('Metode tidak didukung.',405);
 }catch(e){console.error('RUTINKU API:',e);return err('Permintaan gagal. Periksa data atau konfigurasi server.',500);}
}
