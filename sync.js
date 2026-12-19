'use strict'
const ghSync=(()=>{
 const root='https://api.github.com/repos/gesarim/shows-library'
 const tokenURL='https://github.com/settings/personal-access-tokens/new?name=Shows-iPhone&target_name=gesarim&contents=write&expires_in=365'
 let key='',enabled=true,running=false,message='',last=0,timer,revision=0
 const bytes=new TextEncoder()
 const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes.encode(s))),b=>b.toString(16).padStart(2,'0')).join('')
 function encode(obj){
   const b=bytes.encode(JSON.stringify(obj))
   let str=''
   for(let i=0;i<b.length;i+=16384)str+=String.fromCharCode(...b.subarray(i,i+16384))
   return btoa(str)
 }
 function decode(s){return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s),x=>x.charCodeAt(0))))}
 async function readLocal(name){
   let value
   await storage('readonly',s=>{s.get('github:'+name).onsuccess=e=>value=e.target.result})
   return value
 }
 const config=()=>storage('readwrite',s=>s.put({key,enabled,last},'github:config'))
 async function request(path='',body,raw=false){
   const response=await fetch(root+path,{cache:'no-store',credentials:'omit',redirect:'error',
     method:body?'PUT':'GET',headers:{Authorization:'Bearer '+key,Accept:'application/vnd.github.'+(raw?'raw':'object')+'+json',...(body?{'Content-Type':'application/json'}:{})},
     body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(60000)})
   if(!response.ok)throw Error([401,403,404].includes(response.status)?'Проверь доступ токена к shows-library.':response.status===409?'Библиотека изменилась. Повторяем обмен.':'GitHub · '+response.status)
   return response.json()
 }
 const file=name=>'/contents/'+name+'.json'
 async function read(name){
   if(name.startsWith('seed'))return {value:await request(file(name),undefined,true)}
   const obj=await request(file(name))
   return {sha:obj.sha,value:obj.content?decode(obj.content):await request(file(name),undefined,true)}
 }
 const put=(name,value,sha)=>request(file(name),{message:'Shows · iPhone',content:encode(value),sha,branch:'main'})
 function status(){
   const el=$('#syncStatus')
   if(el)el.textContent=running?'Синхронизация…':message||(!key?'GitHub не подключён':last?'Обновлено '+new Date(last).toLocaleString('ru-RU'):'Ожидает синхронизации')
   document.querySelectorAll('#syncBox button,#syncBox input').forEach(el=>el.disabled=running)
 }
 function panel(){
   const box=$('#syncBox')
   if(!box)return
   box.innerHTML='<h3>Синхронизация</h3><small id="syncStatus" role="status"></small>'+
    (key?'<label class="auto"><input type="checkbox" id="automatic" '+(enabled?'checked':'')+'> Автоматически</label>'+
     btn('syncNow','Синхронизировать сейчас','','blue')+btn('disconnect','Отключить GitHub'):
     '<p>Подключи приватную библиотеку на Mac и iPhone.</p><a target="_blank" rel="noopener noreferrer" href="'+tokenURL+'">Создать токен GitHub ↗</a><small>Выбери Only select repositories → shows-library, Contents → Read and write. Токен сохранится в данных сайта на этом устройстве.</small><form id="connectGit"><input type="password" autocomplete="off" name="token" required placeholder="github_pat_…" aria-label="Токен GitHub"><button class="blue">Подключить GitHub</button></form>')+
    '<small>Обмен при запуске, после изменений и раз в 15 минут, пока Shows открыт. При первом подключении записи объединяются.</small>'
   if($('#automatic'))$('#automatic').onchange=async e=>{
     enabled=e.target.checked;clearTimeout(timer);await config();if(enabled)sync()
   }
   if($('#connectGit'))$('#connectGit').onsubmit=async e=>{
     e.preventDefault();e.stopPropagation()
     const token=e.target.elements.token.value.trim()
     if(!/^github_pat_[\w]+$/.test(token)){message='Нужен fine-grained токен GitHub.';status();return}
     key=token;running=true;status()
     try{
       const repo=await request()
       if(!repo.private||repo.permissions?.push===false)throw Error('Нужен доступ на запись к shows-library.')
       enabled=true;await config();running=false;panel();sync()
     }catch{key='';running=false;message='Не удалось подключиться. Проверь интернет, токен и права репозитория.';status()}
   }
   status()
 }
 function schedule(delay=10000){
   clearTimeout(timer)
   if(key&&enabled)timer=setTimeout(sync,delay)
 }
 function changed(){revision++;schedule()}
 async function sync(){
   if(!key)return
   if(running||busy||deletion||(dlg.open&&!$('#syncBox'))){schedule(3000);return}
   running=true;message='';status()
   const start=revision
   try{
     if(!(await request()).private)throw Error('Репозиторий должен быть приватным.')
     const state=await readLocal('state')
     const snapshot=structuredClone({...data,version:1})
     const pictures=new Map([...covers].map(([id,v])=>[id.toUpperCase(),v]))
     const result=await ShowsMerge.sync({
       read,hash,
       async photo(id){const image=pictures.get(id);return image?{signature:await hash(image),jpeg:()=>image}:null},
       async create(name,val){try{await put(name,val)}catch(e){if(!ShowsMerge.eq((await read(name)).value,val))throw e}},
       async write(value,sha){
         if(revision!==start)throw Error('Список изменился. Повторяем обмен.')
         await put('library',value,sha)
       }
     },snapshot,state)
     if(start!==revision||busy||deletion||(dlg.open&&!$('#syncBox'))){schedule(4000);return}
     const next={version:1,entries:result.base.entries.map(({art,...x})=>x),watchlist:result.base.watchlist}
     const nextCovers=new Map()
     for(const x of next.entries){
       const image=result.pics.get(x.id)||pictures.get(x.id)
       if(image)nextCovers.set(x.id,image)
     }
     const stamp=Date.now()
     await storage('readwrite',s=>{
       s.put(next,'data')
       s.put({base:result.base,fingerprints:result.fingerprints},'github:state')
       s.put({key,enabled,last:stamp},'github:config')
       for(const id of covers.keys())if(!nextCovers.has(id))s.delete('art:'+id)
       for(const [id,pic] of nextCovers)if(pic!==covers.get(id))s.put(pic,'art:'+id)
     })
     if(start!==revision){schedule();return}
     last=stamp;data=next;covers=nextCovers;render()
     if($('#syncBox'))prefs()
   }catch(error){
     message=error.message?.startsWith('Проверь')||error.message?.startsWith('GitHub')?error.message:'Обмен не завершён. Локальные данные сохранены.'
     schedule(error.message?.includes('Повторяем')?3000:90000)
   }finally{running=false;status()}
 }
 async function disconnect(){
   if(running)return
   clearTimeout(timer);key='';last=0;message=''
   await storage('readwrite',s=>s.delete('github:config'))
   panel()
 }
 async function start(){
   const conf=await readLocal('config')
   if(conf){key=conf.key;enabled=conf.enabled;last=conf.last}
   if(enabled)sync()
   window.addEventListener('online',()=>schedule(500))
   document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule(500)})
   setInterval(()=>{if(!document.hidden&&enabled)sync()},900000)
 }
 return {start,panel,changed,sync,disconnect}
})()
