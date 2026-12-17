const send=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const fail=(message,status=400)=>send({error:message},status);
const tables=new Set(['vehicles','services','bills']);
const clean=(v,max=180)=>typeof v==='string'?v.trim().slice(0,max):'';
const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v+'T12:00:00Z'));
const positiveId=v=>Number.isSafeInteger(Number(v))&&Number(v)>0?Number(v):null;
const validMoney=v=>Number.isSafeInteger(v)&&v>=0&&v<=1000000000000;
const parseData=(type,b)=>{
 if(!b||typeof b!=='object'||Array.isArray(b))throw Error('Data tidak valid.');
 if(type==='vehicles'){
  if(!clean(b.name)||!(b.next_service===''||validDate(b.next_service)))throw Error('Nama atau jadwal kendaraan tidak valid.');
  return [clean(b.name),clean(b.plate,40),b.next_service||''];
 }
 if(type==='services'){
  if(!positiveId(b.vehicle_id)||!clean(b.kind)||!validDate(b.service_date)||!validMoney(b.cost))throw Error('Data servis tidak valid.');
  return [positiveId(b.vehicle_id),clean(b.kind),b.service_date,b.cost,clean(b.notes,500)];
 }
 if(!clean(b.title)||!validDate(b.due_date)||!validMoney(b.amount)||(b.vehicle_id!=null&&!positiveId(b.vehicle_id)))throw Error('Data tagihan tidak valid.');
 return [clean(b.title),b.due_date,b.amount,b.vehicle_id==null?null:positiveId(b.vehicle_id)];
};
export async function onRequest({request,env}){
 if(!env.DB)return fail('Binding Cloudflare D1 (DB) belum terpasang.',503);
 const url=new URL(request.url),type=url.searchParams.get('type');
 if(!tables.has(type))return fail('Jenis data tidak dikenal.');
 try{
  if(request.method==='GET'){
   const records=await env.DB.prepare(`SELECT * FROM ${type} ORDER BY id DESC LIMIT 5000`).all();return send(records.results);
  }
  if(request.method==='POST'){
   const b=await request.json(),v=parseData(type,b);
   const statements={vehicles:'INSERT INTO vehicles (name,plate,next_service) VALUES (?,?,?)',services:'INSERT INTO services (vehicle_id,kind,service_date,cost,notes) VALUES (?,?,?,?,?)',bills:'INSERT INTO bills (title,due_date,amount,vehicle_id) VALUES (?,?,?,?)'};
   const r=await env.DB.prepare(statements[type]).bind(...v).run();return send({ok:true,id:r.meta.last_row_id},201);
  }
  if(request.method==='PATCH'){
   const b=await request.json();const id=positiveId(b?.id);if(!id)return fail('ID tidak valid.');
   if(type==='bills'&&typeof b.is_paid==='boolean'){
    const r=await env.DB.prepare('UPDATE bills SET is_paid=?,paid_date=? WHERE id=?').bind(b.is_paid?1:0,b.is_paid?new Date().toISOString().slice(0,10):null,id).run();return r.meta.changes?send({ok:true}):fail('Tagihan tidak ditemukan.',404);
   }
   const v=parseData(type,b),statements={vehicles:'UPDATE vehicles SET name=?,plate=?,next_service=? WHERE id=?',services:'UPDATE services SET vehicle_id=?,kind=?,service_date=?,cost=?,notes=? WHERE id=?',bills:'UPDATE bills SET title=?,due_date=?,amount=?,vehicle_id=? WHERE id=?'};
   const r=await env.DB.prepare(statements[type]).bind(...v,id).run();return r.meta.changes?send({ok:true}):fail('Data tidak ditemukan.',404);
  }
  if(request.method==='DELETE'){
   const id=positiveId(url.searchParams.get('id'));if(!id)return fail('ID tidak valid.');
   const r=await env.DB.prepare(`DELETE FROM ${type} WHERE id=?`).bind(id).run();return r.meta.changes?send({ok:true}):fail('Data tidak ditemukan.',404);
  }
  return fail('Metode tidak didukung.',405);
 }catch(e){
  if(e instanceof SyntaxError)return fail('Format JSON tidak valid.');
  if(e.message?.includes('tidak valid'))return fail(e.message);
  console.error('RUTINKU API failure:',e);return fail('Operasi database gagal. Cek tabel D1 dan konfigurasi.',500);
 }
}
