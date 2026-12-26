import {DurableObject} from 'cloudflare:workers'
import {buildPushPayload} from '@block65/webcrypto-web-push'
import {clock,releases} from './schedule.mjs'
const origin='https://gesarim.github.io'
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'authorization,content-type','Cache-Control':'no-store'}
const reply=status=>new Response(null,{status,headers})
export default {async fetch(r,env){
 if(r.headers.get('Origin')!==origin)return reply(403)
 if(r.method==='OPTIONS')return reply(204)
 if(r.method!=='POST'||!env.ACCESS||r.headers.get('Authorization')!=='Bearer '+env.ACCESS)return reply(403)
 try{
  const {phone,action,...data}=await r.json()
  const monitor=()=>env.PHONES.get(env.PHONES.idFromName('last-test'))
  if(action==='status')return Response.json(await monitor().report(),{headers})
  if(!/^[a-f0-9-]{36}$/.test(phone)||!['save','test','remove'].includes(action))return reply(400)
  const stub=env.PHONES.get(env.PHONES.idFromName(phone))
  if(action==='test'){
   const result=await stub.handle(action,data).catch(()=>({status:503,stage:'rpc'}))
   await monitor().record(result).catch(()=>{})
   return reply(result.status)
  }
  return reply(await stub.handle(action,data))
 }catch{return reply(503)}
}}
export class Phone extends DurableObject{
 async record(result){await this.ctx.storage.put('result',{...result,time:new Date().toISOString()})}
 async report(){return (await this.ctx.storage.get('result'))||{}}
 async clear(){
  await this.ctx.storage.deleteAlarm()
  await this.ctx.storage.deleteAll()
 }
 async send(p,payload,diag={}){
  diag.stage='secret'
  const {x,y,d}=JSON.parse(this.env.VAPID)
  const decode=s=>atob(s.replaceAll('-','+').replaceAll('_','/'))
  const publicKey=btoa(String.fromCharCode(4)+decode(x)+decode(y)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
  diag.stage='encode'
  const request=await buildPushPayload({
   data:payload,options:{ttl:payload.id?43200:300,urgency:'high'}
  },p.sub,{subject:origin+'/shows-mobile/',publicKey,privateKey:d})
  diag.stage='fetch'
  const r=await fetch(p.sub.endpoint,{...request,redirect:'manual',signal:AbortSignal.timeout(8000)})
  diag.stage='provider'
  diag.http=r.status
  if(!r.ok){
   const reason=(await r.json().catch(()=>null))?.reason
   if(typeof reason==='string'&&/^[A-Za-z]{2,50}$/.test(reason))diag.reason=reason
  }
  if([410,404].includes(r.status)){await this.clear();return 410}
  return r.ok?204:502
 }
 async handle(action,d){
  return this.ctx.blockConcurrencyWhile(async()=>{
   if(action==='remove'){await this.clear();return 204}
   const old=await this.ctx.storage.get('device')
   if(action==='test'){
    const diag={stage:'subscription',status:410}
    if(old)try{
     diag.status=await this.send(old,{title:'Shows',body:'Уведомления подключены. Новые серии появятся здесь.'},diag)
    }catch(e){diag.error=e.name;diag.status=503}
    return diag
   }
   const url=new URL(d.sub.endpoint)
   if(url.protocol!=='https:'||url.port||!['web.push.apple.com','fcm.googleapis.com','updates.push.services.mozilla.com'].includes(url.hostname)||!d.token||!Array.isArray(d.list))return 400
   const {date}=clock(d.zone)
   const list=d.list.map(s=>{
    const prev=old?.list.find(a=>a.tv===s.tv&&a.n===s.n)
    return {...s,start:prev?.start||date,sent:prev?.sent||[]}
   })
   await this.ctx.storage.put('device',{...d,list})
   if(!list.length)await this.ctx.storage.deleteAlarm()
   else if(!await this.ctx.storage.getAlarm())await this.ctx.storage.setAlarm(Date.now()+60000)
   return 204
  })
 }
 async alarm(){
  const db=this.ctx.storage,p=await db.get('device')
  if(!p?.list.length)return
  const {date,quiet}=clock(p.zone)
  const cursor=p.cursor||0
  await db.setAlarm(Date.now()+3600000)
  if(quiet&&p.quiet)return
  // Bound subrequests per invocation. Resume large libraries in batches.
  for(const s of p.list.slice(cursor,cursor+18)){
   try{
    const r=await fetch('https://api.themoviedb.org/3/tv/'+Number(s.tv)+'/season/'+Number(s.n),{headers:{Authorization:'Bearer '+p.token},redirect:'manual',signal:AbortSignal.timeout(6000)})
    if(!r.ok)continue
    const episodes=(await r.json()).episodes
    const expired=await this.ctx.blockConcurrencyWhile(async()=>{
     const live=await db.get('device')
     const item=live?.list.find(a=>a.tv===s.tv&&a.n===s.n)
     if(!item)return !live
     const nums=releases(item,episodes,date)
     if(!nums.length)return false
     const body='Сезон '+s.n+' · '+(nums.length===1?'Серия ':'Серии ')+nums.join(', ')
     const status=await this.send(live,{title:item.title,body:body.slice(0,200),id:item.id,tag:s.tv+'-'+s.n+'-'+nums[0]})
     if(status===204){item.sent.push(...nums);await db.put('device',live)}
     return status===410
    })
    if(expired)return
   }catch{/* Retry unavailable seasons on the next pass. */}
  }
  const live=await db.get('device')
  if(!live?.list.length)return
  live.cursor=cursor+18<live.list.length?cursor+18:0
  await db.put('device',live)
  if(live.cursor)await db.setAlarm(Date.now()+15000)
 }
}
