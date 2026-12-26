import assert from 'node:assert/strict'
import {clock,releases} from './schedule.mjs'
import {readFileSync,writeFileSync,unlinkSync} from 'node:fs'
import ece from 'http_ece'
import {generateKeyPairSync,randomBytes,createECDH} from 'node:crypto'
assert(clock('Europe/Moscow',new Date('2026-03-01T20:00:00Z')).quiet)
assert(!clock('Europe/Moscow',new Date('2026-03-01T06:00:00Z')).quiet)
const pair=()=>generateKeyPairSync('ec',{namedCurve:'prime256v1'}).privateKey.export({format:'jwk'})
const k=pair()
const sub={endpoint:'https://web.push.apple.com/test',keys:{auth:randomBytes(16).toString('base64url'),p256dh:Buffer.concat([Buffer.of(4),Buffer.from(k.x,'base64url'),Buffer.from(k.y,'base64url')]).toString('base64url')}}
writeFileSync('stub.mjs',readFileSync('index.mjs','utf8').replace("import {DurableObject} from 'cloudflare:workers'","class DurableObject {}"))
const {Phone}=await import('./stub.mjs')
unlinkSync('stub.mjs')
const phone=new Phone(),store=new Map()
phone.env={VAPID:JSON.stringify(pair())}
phone.ctx={blockConcurrencyWhile:f=>f(),storage:{get:k=>structuredClone(store.get(k)),put:(k,v)=>store.set(k,structuredClone(v)),setAlarm:v=>store.set('alarm',v),getAlarm:()=>store.get('alarm')}}
const item={tv:1,n:1,count:4,watched:[2],title:'Shows',id:'example'}
const zone='UTC',date=clock(zone).date
const data={zone,token:'fake',quiet:false,list:[item],sub}
const receiver=createECDH('prime256v1')
receiver.setPrivateKey(Buffer.from(k.d,'base64url'))
let sends=0,received
global.fetch=async (url,opt)=>{
 assert.equal(opt.redirect,'manual')
 new Request(url,opt)
 if(url.startsWith('https://api.themoviedb.org'))return Response.json({episodes:['2000-01-01',date,date,'2999-01-01',date].map((air_date,i)=>({air_date,episode_number:i+1}))})
 assert.equal(url,sub.endpoint)
 assert.equal(opt.headers['content-encoding'],'aes128gcm')
 assert.match(opt.headers.authorization,/^vapid t=/)
 received=JSON.parse(ece.decrypt(Buffer.from(opt.body),{
  version:'aes128gcm',privateKey:receiver,authSecret:Buffer.from(sub.keys.auth,'base64url')
 }).toString())
 sends++
 return new Response(null,{status:201})
}
await phone.handle('save',data)
await phone.alarm()
assert.equal(sends,0)
store.get('device').list[0].start='2000-01-01'
await phone.alarm()
assert.deepEqual(store.get('device').list[0].sent,[3])
await phone.handle('save',data)
await phone.alarm()
assert.equal(sends,1)
assert.equal(received.id,item.id)
assert.equal(received.body,'Сезон 1 · Серия 3')
assert.equal((await phone.handle('test',{})).status,204)
assert.match(received.body,/Уведомления подключены/)
console.log('PASS baseline, watched, future, count, encrypted payload, duplicate suppression, quiet hours')
