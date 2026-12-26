'use strict'
const episodePush=(()=>{
 const endpoint='https://shows-episodes.recipeshelf.workers.dev/'
 const publicKey='BAJlqPdaivDg6bdKqErsY_2qDvMFRLq3ce7yy_9cV6kZxaobeMft5Okfx-jpA-evJ21wmvMeM4XZdqTsII6lfjk'
 let config,reg,last='',timer,running=false,problem=''
 const supported=()=>('PushManager' in window&&'Notification' in window&&'serviceWorker' in navigator)
 const list=()=>data.entries.filter(x=>x.watchStatus==='watching'&&series(x.category)&&Number.isInteger(x.tmdbID)).flatMap(x=>(x.seasonProgress||[]).filter(s=>s.seasonNumber>0).map(s=>({
  id:x.id,tv:x.tmdbID,title:x.title.slice(0,120),n:s.seasonNumber,count:s.episodeCount,watched:s.watchedEpisodes
 })))
 function panel(message=''){
  const box=$('#episodePush')
  if(!box)return
  const on=config?.enabled
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
  const hint=ios&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches?'Открой Shows с экрана «Домой».':
   !supported()?'На этом устройстве веб-уведомления недоступны.':
   Notification.permission==='denied'?'Разреши уведомления для Shows в настройках устройства.':
   !apiKey?'Сначала подключи TMDB ниже.':!reg?'Подключаем сервис уведомлений…':''
  box.innerHTML='<h3>Уведомления о новых сериях</h3>'+
   '<small>Раз в час проверяем добавленные сезоны из «Смотрю». Сообщаем о сериях с датой выхода в TMDB позже дня подключения сезона. Сезонов для проверки: '+list().length+'.</small>'+
   (!on?'<small>Для работы в фоне сервис Shows на Cloudflare сохранит подписку, ключ TMDB, названия, номера сезонов, отметки просмотра и часовой пояс. Для подключения нужен доступ к GitHub Shows.</small>':'')+
   '<small role="status">'+esc(message||hint||problem||(on?'Включены':'Выключены'))+'</small>'+
   (on?btn('notifyQuiet','Тихие часы 23:00–09:00 · '+(config.quiet?'вкл.':'выкл.'),'',config.quiet?'on':'')+
   btn('notifyTest','Отправить тестовое уведомление')+btn('notifyOff','Отключить уведомления','','danger'):
   hint?'':btn('notifyOn','Включить уведомления','','blue'))
  box.querySelectorAll('button').forEach(b=>b.disabled=running)
 }
 async function post(action,body={}){
  const res=await fetch(endpoint,{method:'POST',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(15000),
   headers:{Authorization:'Bearer '+config.key,'Content-Type':'application/json'},
   body:JSON.stringify({action,phone:config.phone,...body})})
  if(!res.ok)throw Error(res.status===410?'Подписка устарела. Отключи уведомления и включи снова.':'Сервис уведомлений недоступен. Повтори попытку.')
 }
 const persist=()=>storage('readwrite',s=>s.put(config,'notifications:device'))
 function payload(){return {token:apiKey,zone:Intl.DateTimeFormat().resolvedOptions().timeZone,quiet:config.quiet,list:list()}}
 async function update(sub){
  const body=payload()
  await post('save',{...body,sub})
  last=JSON.stringify(body)
  problem=''
 }
 async function action(a){
  if(running)return
  running=true
  let message=''
  try{
   if(a==='notifyOn'){
    const permission=await Notification.requestPermission()
    if(permission!=='granted')throw Error('Разрешение не получено.')
    const sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(publicKey.replaceAll("-","+").replaceAll("_","/")),c=>c.charCodeAt(0))})
    const key=await ghSync.pushKey().catch(()=>{throw Error('Подключи GitHub в настройках синхронизации и повтори попытку.')})
    config={key,phone:config?.phone||uid(),quiet:true,enabled:false}
    await persist()
    await update(sub)
    config.enabled=true
    await persist()
    message='Включены. Можно отправить тестовое уведомление.'
   }else if(a==='notifyOff'){
    await post('remove')
    config=null;last='';problem=''
    await persist()
    await reg?.pushManager.getSubscription().then(s=>s?.unsubscribe()).catch(()=>{})
   }else if(a==='notifyTest'){
    await post('test')
    message='Тест отправлен. Проверь уведомления на телефоне.'
   }else if(a==='notifyQuiet'){
    config.quiet=!config.quiet
    await persist()
    last=''
   }
  }catch(e){message=e.name==='Error'?e.message:'Не удалось подключиться. Проверь сеть и разрешения.'}
  finally{running=false;panel(message);schedule()}
 }
 function schedule(){
  clearTimeout(timer)
  if(!config?.enabled||!reg||!apiKey)return
  timer=setTimeout(async()=>{
   if(running)return schedule()
   if(!config?.enabled||JSON.stringify(payload())===last)return
   running=true
   try{
    const sub=await reg.pushManager.getSubscription()
    if(!sub||Notification.permission!=='granted'){
     await post('remove')
     config=null;last=''
     await persist()
     problem='Подписка отключена. Включи уведомления заново.'
     return
    }
    await update(sub)
   }catch{problem='Не удалось обновить подписку. Проверь сеть и разрешение на уведомления.'}
   finally{running=false;panel();if(!problem&&config?.enabled&&JSON.stringify(payload())!==last)schedule()}
  },650)
 }
 function open(id){
  const x=data.entries.find(x=>x.id.toLowerCase()===String(id).toLowerCase())
  if(x)detail(x)
  else if(id)toast('Сериал не найден в библиотеке')
 }
 async function start(){
  const url=new URL(location.href)
  if(url.searchParams.has('episode')){open(url.searchParams.get('episode'));history.replaceState(null,'','./')}
  if(!supported())return
  navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.episode)open(e.data.episode)})
  await storage('readonly',s=>{s.get('notifications:device').onsuccess=e=>config=e.target.result})
  reg=await navigator.serviceWorker.ready
  panel();schedule()
  window.addEventListener('online',schedule)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()})
  setInterval(()=>{if(!document.hidden)schedule()},60000)
 }
 return {panel,start,schedule,action}
})()
