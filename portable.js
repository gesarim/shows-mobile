'use strict'
const portable=(()=>{
 const utf=new TextEncoder()
 const header=utf.encode('Shows01')
 async function derive(password,salt){
   const source=await crypto.subtle.importKey('raw',utf.encode(password),'PBKDF2',false,['deriveKey'])
   return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},source,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 }
 function open(){
   show('Перенос с ключами','<div class="stack"><p>В Safari сохрани файл в «Файлы». Затем открой Shows с главного экрана и выбери этот файл здесь.</p>'+
    btn('pack','Создать файл','','blue')+btn('unpack','Открыть файл')+'<small>Внутри — библиотека, обложки, список «Буду смотреть» и сохранённые ключи. Файл защищён паролем. Обычная копия JSON ключей не содержит.</small></div>')
 }
 async function readSettings(){
   const settings={}
   await storage('readonly',s=>{
     for(const name of ['config','state'])s.get('github:'+name).onsuccess=e=>settings[name]=e.target.result
   })
   return settings
 }
 async function form(importing){
   const {config}=await readSettings()
   const keys=[config?.key&&'GitHub',apiKey&&'TMDB'].filter(Boolean)
   show(importing?'Открыть файл':'Создать файл','<form id="portable">'+
    (importing?'<label>Файл Shows<input type="file" name="archive" required></label>':
     '<p>'+(keys.length?'Сохранённые ключи — '+keys.join(', '):'Сохранённых ключей пока нет')+'.</p><small>Придумай пароль от 10 символов. Он понадобится для открытия файла.</small>')+
    '<input type="password" required minlength="10" name="password" placeholder="Пароль файла" autocomplete="off">'+
    (importing?'':'<input type="password" required name="repeat" placeholder="Повтори пароль" autocomplete="off">')+
    '<button class="blue">'+(importing?'Восстановить':'Зашифровать')+'</button><small role="status"></small></form>')
 }
 async function submit(f,v){
   const status=f.querySelector('small[role]')
   if(ghSync.running||deletion){status.textContent='Дождись завершения текущего действия и повтори.';return}
   if(!v.archive&&v.password!==v.repeat){status.textContent='Пароли не совпадают.';return}
   status.textContent='Подожди немного…'
   if(!v.archive){
     const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
     const payload={library:backupData(),tmdb:apiKey,theme:mode(),...await readSettings()}
     const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},await derive(v.password,salt),utf.encode(JSON.stringify(payload)))
     if(!f.isConnected)return
     const url=URL.createObjectURL(new Blob([header,salt,iv,encrypted],{type:'application/octet-stream'}))
     show('Файл готов','<div class="stack"><p>Сохрани файл и открой его в Shows с главного экрана.</p>'+btn('downloadPack','Сохранить файл','','blue')+'</div>')
     const button=$('[data-a=downloadPack]')
     button.removeAttribute('data-a')
     button.onclick=()=>{
       const link=document.createElement('a')
       link.href=url;link.download='Shows-'+new Date().toISOString().slice(0,10)+'.shows'
       document.body.append(link);link.click();link.remove()
     }
     const observer=new MutationObserver(()=>{
       if(!button.isConnected){observer.disconnect();setTimeout(()=>URL.revokeObjectURL(url),60000)}
     })
     observer.observe(sheet,{childList:true})
     return
   }
   let payload,art
   try{
     const bytes=new Uint8Array(await v.archive.arrayBuffer())
     if(!header.every((b,i)=>bytes[i]===b))throw Error()
     const key=await derive(v.password,bytes.subarray(7,23))
     const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.subarray(23,35)},key,bytes.subarray(35))
     payload=JSON.parse(new TextDecoder().decode(plain))
     art=validate(payload.library)
     if(typeof payload.tmdb!=='string'||(payload.config&&!/^github_pat_\w+$/.test(payload.config.key)))throw Error()
   }catch{status.textContent='Проверь пароль и выбери файл .shows.';return}
   const {library,config,tmdb,state}=payload
   if(!f.isConnected||!confirm('Добавить недостающие записи и применить ключи из файла? Текущие записи сохранятся.')){status.textContent='';return}
   const known=new Set([...data.entries,...data.watchlist].map(x=>x.id.toUpperCase()))
   const fresh=x=>!known.has(x.id.toUpperCase())
   const entries=library.entries.filter(fresh)
   const next={version:1,entries:data.entries.concat(entries),watchlist:data.watchlist.concat(library.watchlist.filter(fresh))}
   await storage('readwrite',s=>{
     s.put(next,'data')
     for(const x of entries)if(art.has(x.id))s.put(art.get(x.id),'art:'+x.id)
     if(tmdb)s.put(tmdb,'tmdb:key')
     if(config){
       s.put({key:config.key,enabled:config.enabled!==false,last:0},'github:config')
       if(!known.size&&state)s.put(state,'github:state')
     }
   })
   if(['light','dark','auto'].includes(payload.theme))theme(payload.theme)
   location.reload()
 }
 return {open,form,submit}
})()
