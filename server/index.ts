import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import {createServer} from 'node:http';
import {Server} from 'socket.io';
import crypto from 'node:crypto';
import {Pool} from 'pg';

const app=express();
app.use(cors({origin:process.env.CLIENT_ORIGIN?.split(',')||'*'}));
app.use(express.json());
const http=createServer(app);
const io=new Server(http,{cors:{origin:process.env.CLIENT_ORIGIN?.split(',')||'*',methods:['GET','POST']}});
const pool=process.env.DATABASE_URL?new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.DATABASE_URL.includes('localhost')?false:{rejectUnauthorized:false}}):null;

const premiumCatalog:Record<number,{name:string;stars:number}>={
 29:{name:'НЕБЕСНЫЙ ИМПЕРАТОР',stars:199},
 30:{name:'КИБЕР-ФЕНИКС',stars:249},
 31:{name:'АБСОЛЮТ НУЛЯ',stars:299}
};
function safeEqual(a:string,b:string){const aa=Buffer.from(a),bb=Buffer.from(b);return aa.length===bb.length&&crypto.timingSafeEqual(aa,bb);}
function verifyTelegram(initData:string){
 const token=process.env.TELEGRAM_BOT_TOKEN;if(!token||!initData)return null;
 const params=new URLSearchParams(initData);const hash=params.get('hash');if(!hash)return null;params.delete('hash');
 const check=[...params.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>`${k}=${v}`).join('\n');
 const secret=crypto.createHmac('sha256','WebAppData').update(token).digest();
 const calculated=crypto.createHmac('sha256',secret).update(check).digest('hex');
 if(!safeEqual(calculated,hash))return null;
 const authDate=Number(params.get('auth_date'));if(!authDate||Date.now()/1000-authDate>86400)return null;
 try{return JSON.parse(params.get('user')||'{}') as {id:number;first_name?:string;username?:string};}catch{return null;}
}
async function telegram(method:string,body:unknown){
 const token=process.env.TELEGRAM_BOT_TOKEN;if(!token)throw new Error('TELEGRAM_BOT_TOKEN is not configured');
 const response=await fetch(`https://api.telegram.org/bot${token}/${method}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const data=await response.json() as {ok:boolean;result?:unknown;description?:string};
 if(!data.ok)throw new Error(data.description||`Telegram API ${method} failed`);
 return data.result;
}
app.get('/health',(_req,res)=>res.json({ok:true,service:'ball-arena',database:!!pool}));
app.post('/api/stars/invoice',async(req,res)=>{
 try{
  const user=verifyTelegram(String(req.body?.initData||''));if(!user?.id)return res.status(401).json({error:'Не удалось подтвердить Telegram-профиль'});
  if(!pool)return res.status(503).json({error:'Покупки пока не подключены: добавьте DATABASE_URL в Render'});
  const ballId=Number(req.body?.ballId);const product=premiumCatalog[ballId];if(!product)return res.status(400).json({error:'Неизвестный премиум-шар'});
  await pool.query(`insert into players(telegram_id,display_name) values($1,$2) on conflict(telegram_id) do nothing`,[user.id,user.first_name||'Arena player']);
  const orderId=crypto.randomUUID();const payload=`ballarena:${ballId}:${user.id}:${orderId}`;
  await pool.query(`insert into star_orders(order_id,telegram_id,ball_id,stars,payload,status) values($1,$2,$3,$4,$5,'pending')`,[orderId,user.id,ballId,product.stars,payload]);
  const invoiceLink=await telegram('createInvoiceLink',{title:product.name,description:`Премиальный шар BALL ARENA — ${product.name}`,payload,currency:'XTR',prices:[{label:product.name,amount:product.stars}]});
  res.json({invoiceLink});
 }catch(error){res.status(500).json({error:error instanceof Error?error.message:'Ошибка создания счёта'});}
});
app.get('/api/me/balls',async(req,res)=>{
 const auth=String(req.headers.authorization||'');const initData=auth.startsWith('tma ')?auth.slice(4):'';
 const user=verifyTelegram(initData);if(!user?.id)return res.status(401).json({error:'Unauthorized'});
 if(!pool)return res.status(503).json({error:'Database unavailable'});
 const result=await pool.query('select ball_id from player_balls where telegram_id=$1 order by ball_id',[user.id]);
 res.json({owned:result.rows.map(row=>Number(row.ball_id))});
});
app.post('/api/telegram/webhook',async(req,res)=>{
 if(!process.env.TELEGRAM_WEBHOOK_SECRET||req.header('x-telegram-bot-api-secret-token')!==process.env.TELEGRAM_WEBHOOK_SECRET)return res.sendStatus(401);
 try{
  const update=req.body;
  if(update.pre_checkout_query){
   const q=update.pre_checkout_query;
   const parts=String(q.invoice_payload||'').split(':');const ballId=Number(parts[1]),telegramId=Number(parts[2]),orderId=parts[3],product=premiumCatalog[ballId];
   const valid=!!product&&!!pool&&telegramId===Number(q.from.id)&&q.currency==='XTR'&&q.total_amount===product.stars&&!!orderId;
   await telegram('answerPreCheckoutQuery',{pre_checkout_query_id:q.id,ok:valid,error_message:valid?undefined:'Счёт недействителен. Обновите приложение.'});
  }
  const payment=update.message?.successful_payment;
  if(payment){
   if(!pool)throw new Error('DATABASE_URL is not configured');
   const fromId=Number(update.message.from.id),parts=String(payment.invoice_payload||'').split(':');
   const ballId=Number(parts[1]),telegramId=Number(parts[2]),orderId=parts[3],product=premiumCatalog[ballId];
   if(!product||fromId!==telegramId||payment.currency!=='XTR'||payment.total_amount!==product.stars||!orderId)throw new Error('Invalid Stars payment payload');
   const client=await pool.connect();
   try{
    await client.query('begin');
    const order=await client.query(`select * from star_orders where order_id=$1 and telegram_id=$2 and ball_id=$3 and status='pending' for update`,[orderId,telegramId,ballId]);
    if(order.rowCount){
     await client.query(`insert into player_balls(telegram_id,ball_id) values($1,$2) on conflict do nothing`,[telegramId,ballId]);
     await client.query(`insert into star_payments(telegram_payment_charge_id,telegram_id,ball_id,stars) values($1,$2,$3,$4) on conflict(telegram_payment_charge_id) do nothing`,[payment.telegram_payment_charge_id,telegramId,ballId,product.stars]);
     await client.query(`update star_orders set status='paid',paid_at=now() where order_id=$1`,[orderId]);
    }
    await client.query('commit');
   }catch(e){await client.query('rollback');throw e;}finally{client.release();}
  }
  res.sendStatus(200);
 }catch(error){console.error('Telegram webhook error',error);res.sendStatus(500);}
});

// Simple room-code lobby. Game-state authority and match settlement still require a later PvP implementation.
const rooms=new Map<string,{host:string;guest?:string;players:Map<string,{name:string}>}>();
const roomCode=()=>crypto.randomBytes(3).toString('hex').toUpperCase();
io.on('connection',(socket)=>{
 socket.on('room:create',({name='Player'}={})=>{let code=roomCode();while(rooms.has(code))code=roomCode();const room={host:socket.id,players:new Map([[socket.id,{name:String(name).slice(0,24)}]])};rooms.set(code,room);socket.join(code);socket.emit('room:created',{code});});
 socket.on('room:join',({code,name='Player'}={})=>{code=String(code||'').trim().toUpperCase();const room=rooms.get(code);if(!room){socket.emit('room:error',{message:'Комната не найдена'});return;}if(room.guest){socket.emit('room:error',{message:'Комната уже заполнена'});return;}room.guest=socket.id;room.players.set(socket.id,{name:String(name).slice(0,24)});socket.join(code);io.to(code).emit('room:ready',{code,players:[...room.players.values()]});});
 socket.on('disconnect',()=>{for(const [code,room] of rooms){if(room.players.has(socket.id)){room.players.delete(socket.id);if(room.players.size===0)rooms.delete(code);else io.to(code).emit('room:waiting');}}});
});
http.listen(Number(process.env.PORT||3001),'0.0.0.0',()=>console.log('BALL ARENA server listening'));
