'use strict'
const $=s=>document.querySelector(s), cats=['Все','Фильмы','Сериалы','Мультсериалы','Мультфильмы','Аниме','Документалки']
const series=c=>[2,3,5].includes(cats.indexOf(c)), uid=()=>crypto.randomUUID(), now=()=>Date.now()/1000-978307200
const esc=x=>String(x??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';')
// Tabler Icons 3.60.0 — https://tabler.io/icons (MIT, TABLER-LICENSE.txt)
const icons={copy:"<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"icon icon-tabler icons-tabler-outline icon-tabler-copy\" > <path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /> <path d=\"M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666\" /> <path d=\"M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1\" /> </svg>","dots": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"icon icon-tabler icons-tabler-outline icon-tabler-dots\" > <path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /> <path d=\"M4 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" /> <path d=\"M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" /> <path d=\"M18 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" /> </svg>", "chevron-down": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"icon icon-tabler icons-tabler-outline icon-tabler-chevron-down\" > <path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /> <path d=\"M6 9l6 6l6 -6\" /> </svg>", "pencil": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"icon icon-tabler icons-tabler-outline icon-tabler-pencil\" > <path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /> <path d=\"M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4\" /> <path d=\"M13.5 6.5l4 4\" /> </svg>", "check": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"icon icon-tabler icons-tabler-outline icon-tabler-check\" > <path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /> <path d=\"M5 12l5 5l10 -10\" /> </svg>",
  "later": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"icon icon-tabler icons-tabler-outline icon-tabler-eye\" > <path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /> <path d=\"M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0\" /> <path d=\"M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6\" /> </svg>",
  "add": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"icon icon-tabler icons-tabler-outline icon-tabler-plus\" > <path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /> <path d=\"M12 5l0 14\" /> <path d=\"M5 12l14 0\" /> </svg>",
  "search": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"icon icon-tabler icons-tabler-outline icon-tabler-search\" > <path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /> <path d=\"M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0\" /> <path d=\"M21 21l-6 -6\" /> </svg>",
  "prefs": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"icon icon-tabler icons-tabler-outline icon-tabler-adjustments-horizontal\" > <path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /> <path d=\"M12 6a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /> <path d=\"M4 6l8 0\" /> <path d=\"M16 6l4 0\" /> <path d=\"M6 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /> <path d=\"M4 12l2 0\" /> <path d=\"M10 12l10 0\" /> <path d=\"M15 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /> <path d=\"M4 18l11 0\" /> <path d=\"M19 18l1 0\" /> </svg>",
  "sort": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"icon icon-tabler icons-tabler-outline icon-tabler-arrows-sort\" > <path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /> <path d=\"M3 9l4 -4l4 4m-4 -4v14\" /> <path d=\"M21 15l-4 4l-4 -4m4 4v-14\" /> </svg>",
  "close": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"icon icon-tabler icons-tabler-outline icon-tabler-x\" > <path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /> <path d=\"M18 6l-12 12\" /> <path d=\"M6 6l12 12\" /> </svg>",
  "film": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"icon icon-tabler icons-tabler-outline icon-tabler-movie\" > <path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /> <path d=\"M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2l0 -12\" /> <path d=\"M8 4l0 16\" /> <path d=\"M16 4l0 16\" /> <path d=\"M4 8l4 0\" /> <path d=\"M4 16l4 0\" /> <path d=\"M4 12l16 0\" /> <path d=\"M16 8l4 0\" /> <path d=\"M16 16l4 0\" /> </svg>",
  "edit": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"icon icon-tabler icons-tabler-outline icon-tabler-edit\" > <path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /> <path d=\"M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1\" /> <path d=\"M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415\" /> <path d=\"M16 5l3 3\" /> </svg>",
  "trash": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"icon icon-tabler icons-tabler-outline icon-tabler-trash\" > <path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /> <path d=\"M4 7l16 0\" /> <path d=\"M10 11l0 6\" /> <path d=\"M14 11l0 6\" /> <path d=\"M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12\" /> <path d=\"M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3\" /> </svg>",
  "star": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"currentColor\" class=\"icon icon-tabler icons-tabler-filled icon-tabler-star\" > <path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /> <path d=\"M8.243 7.34l-6.38 .925l-.113 .023a1 1 0 0 0 -.44 1.684l4.622 4.499l-1.09 6.355l-.013 .11a1 1 0 0 0 1.464 .944l5.706 -3l5.693 3l.1 .046a1 1 0 0 0 1.352 -1.1l-1.091 -6.355l4.624 -4.5l.078 -.085a1 1 0 0 0 -.633 -1.62l-6.38 -.926l-2.852 -5.78a1 1 0 0 0 -1.794 0l-2.853 5.78z\" /> </svg>"
}
const icon=k=>icons[k]
const btn=(a,t,id='',cls='')=>'<button type="button" class="'+cls+'" data-a="'+a+'" data-id="'+esc(id)+'">'+t+'</button>'
const nav=$('nav'), dlg=$('dialog'), sheet=$('#sheet'), query=$('#query')
let db, data={entries:[],watchlist:[]},covers=new Map(),category=0, watching=false, sort=0, toastTimer,closeTimer,editing,fromLater,results=[],pendingCover,apiKey='',busy=false
const find=id=>data.entries.find(x=>x.id===id),later=id=>data.watchlist.find(x=>x.id===id)
const formats=['По дате','По оценке','По названию','По году']
function storage(mode,run){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('library',mode),store=tx.objectStore('library')
  tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)
  try{run(store)}catch(err){tx.abort();reject(err)}
 })
}
async function load(){
 db=await new Promise((ok,no)=>{
  const r=indexedDB.open('ShowsMobile',1)
  r.onupgradeneeded=()=>r.result.createObjectStore('library')
  r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)
 })
 const pictures=new Map()
 await storage('readonly',s=>{
  s.get('tmdb:key').onsuccess=e=>apiKey=e.target.result||''
  s.get('data').onsuccess=e=>data=e.target.result||{entries:[],watchlist:[]}
  s.openCursor(IDBKeyRange.bound("art:","art;")).onsuccess=e=>{let c=e.target.result;if(c){if(c.key.startsWith('art:'))pictures.set(c.key.slice(4),c.value);c.continue()}}
 })
 covers=pictures
}
async function save(id,art){
 await storage('readwrite',s=>{
  s.put(data,'data')
  if(id&&art!==undefined){if(art)s.put(art,'art:'+id);else s.delete('art:'+id)}
 })
 ghSync.changed()
 if(id&&art!==undefined){if(art)covers.set(id,art);else covers.delete(id)}
 render()
}
function toast(t){
 const el=$('#toast');clearTimeout(toastTimer);el.textContent=t;el.hidden=false
 toastTimer=setTimeout(()=>el.hidden=true,2800)
}
function show(title,body){
 clearTimeout(closeTimer);dlg.classList.remove('closing')
 sheet.innerHTML='<div class="row head"><h2>'+esc(title)+'</h2><button aria-label="Закрыть" data-a="close">'+icon('close')+'</button></div>'+body
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
function closeSheet(){
 dlg.classList.add('closing')
 closeTimer=setTimeout(()=>{dlg.close();sheet.innerHTML='';dlg.classList.remove('closing')},150)
}
dlg.oncancel=e=>{e.preventDefault();closeSheet()}
dlg.onclick=e=>{if(e.target===dlg&&e.clientY<dlg.getBoundingClientRect().top)closeSheet()}
function theme(mode){
 localStorage.setItem('shows.theme',mode)
 const light=mode==='light'||(mode==='auto'&&matchMedia('(prefers-color-scheme:light)').matches)
 document.documentElement.classList.toggle('light',light)
 $('meta[name="theme-color"]').content=light?'#f7f8fb':'#141518'
}
const mode=()=>localStorage.getItem('shows.theme')||'dark'
theme(mode());matchMedia('(prefers-color-scheme:light)').onchange=()=>theme(mode())
function locate(){
 const b=nav.querySelector('.active');if(!b)return
 const i=nav.querySelector('i');i.style.width=b.offsetWidth+'px';i.style.transform='translateX('+b.offsetLeft+'px)'
}
function ratingBadge(n){
 return '<span class="score'+(n===12?' top':'')+'">'+icon('star')+(n===12?'Шедевр':esc(n)+'/10')+'</span>'
}
function poster(x,badge=true){
 const pic=covers.get(x.id)
 return '<span class="poster">'+(pic?'<img loading="lazy" alt="" src="'+pic+'">':icon('film'))+
 (badge&&x.rating?'<span class="badge">'+ratingBadge(x.rating)+'</span>':'')+'</span>'
}
const year=x=>String(x.releaseDate||'').match(/\d{4}/)?.[0]||''
const genres=x=>x.genres?.join(', ')||x.genre||''
const norm=t=>String(t).toLowerCase().replaceAll('ё','е')
function render(animate=false){
 episodePush.schedule()
 refreshEpisodes()
 const all=data.entries.filter(x=>!category||x.category===cats[category])
 $('h1').innerHTML=cats[category]+' <span>('+all.length+')</span>'
 const tabs=!category||series(cats[category])
 $('#status').innerHTML=tabs?['Смотрю','Посмотрел'].map((t,i)=>btn('tab',t,i,watching===(i===0)?'active':'')).join(''):''
 $('#order span').innerHTML=icon('sort')+formats[sort]
 $('#order select').value=String(sort)
 nav.querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('active',i===category);b.setAttribute('aria-pressed',i===category)})
 locate()
 const q=norm(query.value.trim()).split(/\s+/)
 const items=all.filter(x=>(!tabs||watching===(x.watchStatus==='watching'))&&q.every(word=>norm([x.title,x.originalTitle,genres(x),year(x)].join(' ')).includes(word)))
 items.sort([(a,b)=>(b.createdAt??0)-(a.createdAt??0),(a,b)=>(b.rating||0)-(a.rating||0),(a,b)=>a.title.localeCompare(b.title,'ru'),(a,b)=>year(b).localeCompare(year(a))][sort])
 const lib=$('#library')
 const track=tabs&&watching
 lib.className=track?'trackingList':'grid'
 lib.innerHTML=items.map(x=>{
 if(track)return trackingCard(x)
 const sub=[year(x),genres(x)||x.category].filter(Boolean).join(' · ')
 return btn('detail',poster(x)+'<span class="caption"><b>'+esc(x.title)+'</b><small>'+esc(sub)+'</small></span>',x.id,'card')
 }).join('')
 if(track)resetTrackingMenus(lib)
 if(!items.length){
 lib.className='empty'
 const first=!data.entries.length&&!category&&!query.value
 lib.innerHTML=first?'<img src="shows-black-180.png" alt=""><h2>Твоя библиотека</h2><p>Открой файл из Safari или перенеси коллекцию с Mac.</p>'+btn('unpack','Открыть файл с ключами','','blue')+btn('unlock','Перенести по коду')+btn('add','Добавить вручную'):
 '<h2>'+(query.value?'Ничего не найдено':'Здесь пока пусто')+'</h2><br>'+(query.value?btn('clear','Сбросить поиск'):btn('add','Добавить запись','','blue'))
 }
 if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)lib.animate([{opacity:0},{opacity:1}],{duration:210,easing:'ease-out'})
}
function detail(x,scroll=0){
 show('Карточка','<div class="row info">'+poster(x,false)+'<div><small>'+esc([x.category,year(x)].filter(Boolean).join(' · '))+'</small><h2>'+esc(x.title)+'</h2><p>'+esc(genres(x))+'</p></div></div>'+ratingRow(x)+'<div class="stack">'+
 (x.originalTitle&&x.originalTitle!==x.title?'<p>'+esc(x.originalTitle)+'</p>':'')+esc(x.description).replaceAll('\n','<br>')+
 '<small>'+esc([x.country,x.production].filter(Boolean).join(' · '))+'</small>'+
 '<div id="frames"></div>'+
 (x.recommendedSeasons?'<p>Рекомендованные сезоны · '+esc(x.recommendedSeasons)+'</p>':'')+
 (series(x.category)?(x.watchStatus==='watching'?trackingMenu(x,true):btn('toggle','Продолжить смотреть',x.id,'blue'))+
 (x.seasonProgress||[]).map((s,i)=>'<div><h3>'+esc(s.seasonName||'Сезон '+s.seasonNumber)+(s.rating?' '+ratingBadge(s.rating):'')+' · '+s.watchedEpisodes.length+'/'+s.episodeCount+'</h3><div class="tags">'+Array.from({length:s.episodeCount},(_,n)=>btn('ep',n+1,x.id+':'+i+':'+(n+1),s.watchedEpisodes.includes(n+1)?'on':s.availableEpisodes?.includes(n+1)?'fresh':'')).join('')+'</div></div>').join('')+btn('season','Добавить сезон',x.id):'')+
 '</div>')
 const head=sheet.querySelector('.head')
 head.classList.add('detailHead')
 const actions=[
  ['copyDetails','copy','Скопировать данные'],
  ['edit','edit','Редактировать запись'],
  ['delete','trash','Удалить запись']
 ]
 head.querySelector('button').insertAdjacentHTML('beforebegin',actions.map(([action,symbol,label])=>
  `<button type="button" aria-label="${label}" data-a="${action}" data-id="${esc(x.id)}">${icon(symbol)}</button>`
 ).join(''))
 resetTrackingMenus(sheet)
 loadFrames(x)
 dlg.scrollTop=scroll
}
function laterView(){
 const rows=data.watchlist.map(x=>`
  <div class="watch-row">
   <span class="watch-eye">${icon('later')}</span>
   <div class="watch-copy"><b>${esc(x.title)}</b><small>${esc(x.releaseDate||'Дата выхода не указана')}</small></div>
   <button type="button" data-a="move" data-id="${esc(x.id)}" aria-label="Добавить в коллекцию — ${esc(x.title)}"><span class="blue">${icon('add')}</span></button>
   <button type="button" data-a="delLater" data-id="${esc(x.id)}" aria-label="Удалить из списка — ${esc(x.title)}"><span>${icon('trash')}</span></button>
  </div>`).join('')
 show('Буду смотреть',`
  <h3 class="watch-new">Новая запись</h3>
  <form id="future">
   <input required maxlength="200" name="title" placeholder="Название" aria-label="Название">
   <input name="release" placeholder="Дата выхода" aria-label="Дата выхода">
   <button class="blue" aria-label="Добавить в список" disabled>${icon('add')}</button>
  </form>
  <h3>Список (${data.watchlist.length})</h3>
  <div class="watch-list">${rows||'<p>Пока здесь пусто. Добавь то, что хочешь посмотреть позже.</p>'}</div>`)
 const f=$('#future')
 f.oninput=()=>{f.querySelector('button').disabled=!f.elements.title.value.trim()}
}
function prefs(){
 const themes=['auto','light','dark'].map((m,i)=>btn('theme',['Системное','Светлое','Тёмное'][i],m,mode()===m?'on':'')).join('')
 show('Настройки',`<div class="stack settings">
  <section class="stack"><h3>Оформление</h3><div class="tags">${themes}</div></section>
  <section id="episodePush" class="stack"></section>
  <section id="syncBox" class="stack"></section>
  <section class="stack">
   <h3>Поиск в TMDB</h3>
   <form id="api">
    <input type="password" name="key" autocomplete="off" placeholder="API Read Access Token" aria-label="Ключ TMDB">
    <button>${apiKey?'Заменить ключ':'Подключить'}</button>
   </form>
  </section>
  <section class="stack">
   <h3>Приложение</h3>
   ${btn('portable','Перенос с ключами')}
   ${btn('refreshApp','Обновить Shows')}
   <details><summary><small id="buildStatus" role="status">Версия ${appBuild}</small></summary>
    <small lang="en">This product uses the TMDB API but is not endorsed or certified by TMDB.</small>
   </details>
  </section>
 </div>`)
 episodePush.panel()
 ghSync.panel()
 if(availableBuild>appBuild)$('#buildStatus').textContent='Доступна версия '+availableBuild
}
const field=(label,k,v='',extra='')=>'<label>'+label+'<input name="'+k+'" value="'+esc(v)+'" '+extra+'></label>'
function editor(x={},origin='',art){
 editing=x.id||'';fromLater=origin;pendingCover=art
 const cat=x.category||cats[category]||cats[1]
 show(editing?'Изменить запись':'Новая запись','<form id="edit">'+
 '<label class="coverPicker"><input type="file" name="art" accept="image/*" hidden><span class="poster" id="artPreview"></span><span id="artLabel"></span></label>'+
 '<div class="titleGroup"><label for="entryTitle">Название</label><div class="titleInput"><input id="entryTitle" name="title" value="'+esc(x.title)+'" required maxlength="250" autocomplete="off" placeholder="Например, Интерстеллар">'+btn('lookup','TMDB')+'</div></div>'+
 '<div class="stack" id="results" aria-live="polite"></div>'+
 '<label>Категория<select name="category">'+cats.slice(1).map(c=>'<option '+(cat===c?'selected':'')+'>'+c+'</option>').join('')+'</select></label>'+
 '<label id="watchField">Статус<select name="status"><option value="watched">Посмотрел</option><option value="watching" '+((x.watchStatus|| (watching?'watching':'watched'))==='watching'?'selected':'')+'>Смотрю</option></select></label>'+
 field('Год или дата','release',x.releaseDate)+
 '<label id="scoreField"><span class="row">Оценка<output id="score"></output></span><input aria-label="Оценка" type="range" min="1" max="12" step="1" name="rating" value="'+(Number(x.rating)||7)+'"></label>'+
 field('Жанры через запятую','genres',genres(x))+
 '<label>Описание<textarea name="description">'+esc(x.description)+'</textarea></label></form><div class="saveBar"><button class="blue wide" form="edit" type="submit">Сохранить</button></div>')
 const form=$('#edit'),fields=form.elements
 form.source=x
 form.onkeydown=e=>{
  if(e.key==='Enter'&&['inlineKey','entryTitle'].includes(e.target.id)){
   e.preventDefault()
   form.querySelector('[data-a=lookup]').click()
  }
 }
 const refresh=()=>{
  const hasProgress=series(fields.category.value)
  $('#watchField').hidden=!hasProgress
  $('#scoreField').hidden=hasProgress&&fields.status.value==='watching'
 }
 fields.category.onchange=fields.status.onchange=refresh
 refresh()
 const updateRating=()=>{
  const value=Number(fields.rating.value)
  $('#score').innerHTML=value===12?ratingBadge(value):value+' / 12'
  fields.rating.setAttribute('aria-valuetext',value===12?'Шедевр':value+' из 12')
 }
 fields.rating.oninput=updateRating
 updateRating()
 const preview=src=>{
  const box=$('#artPreview')
  box.innerHTML=icon('film')
  if(src){const img=new Image();img.alt='Обложка';img.src=src;box.replaceChildren(img)}
  $('#artLabel').textContent=src?'Изменить обложку':'Выбрать обложку'
 }
 preview(art||covers.get(x.id))
 fields.art.onchange=async()=>{
  const file=fields.art.files[0]
  if(!file)return
  try{
   const next=await thumbnail(file)
   if(form.isConnected&&fields.art.files[0]===file){pendingCover=next;preview(next)}
  }catch{fields.art.value='';alert('Не удалось открыть изображение. Выбери другое.')}
 }
}
async function thumbnail(file){
 const img=new Image(),url=URL.createObjectURL(file)
 try{img.src=url;await img.decode();const canvas=document.createElement('canvas'),scale=Math.min(1,720/Math.max(img.width,img.height))
 canvas.width=img.width*scale;canvas.height=img.height*scale;canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
 return canvas.toDataURL('image/jpeg',.84)}finally{URL.revokeObjectURL(url)}
}
async function saveTMDB(value){
 const key=value.trim()
 if(!key)return false
 try{
  const response=await fetch('https://api.themoviedb.org/3/authentication',{headers:{Authorization:'Bearer '+key},credentials:'omit',redirect:'error',signal:AbortSignal.timeout(15000)})
  if(!response.ok)throw Error()
  await storage('readwrite',s=>s.put(key,'tmdb:key'))
  apiKey=key
  episodePush.schedule()
  refreshEpisodes()
  return true
 }catch{alert('Не удалось сохранить ключ TMDB. Проверь ключ и подключение.');return false}
}
async function tmdb(path,signal){
 const r=await fetch('https://api.themoviedb.org/3/'+path,{signal,headers:{Authorization:'Bearer '+apiKey},credentials:'omit',redirect:'error'})
 if(!r.ok)throw Error('TMDB недоступен. Проверь ключ и подключение.')
 return r.json()
}
async function lookup(){
 const q=$('[name=title]').value.trim(),out=$('#results')
 if(!q)return $('#entryTitle').focus()
 if(!apiKey){
  out.innerHTML='<small>Для поиска введи TMDB API Read Access Token. Он сохранится на этом устройстве.</small><input type="password" aria-label="Ключ TMDB" id="inlineKey" placeholder="API Read Access Token" autocomplete="off">'+btn('connect','Подключить и найти')
  $('#inlineKey').focus()
  return
 }
 out.textContent='Ищем…'
 try{
 const r=await tmdb('search/multi?language=ru-RU&query='+encodeURIComponent(q))
 if(!out.isConnected)return
 results=r.results.filter(x=>['movie','tv'].includes(x.media_type)).slice(0,6)
 out.innerHTML=results.map((x,i)=>btn('choose',esc((x.title||x.name)+' · '+(x.release_date||x.first_air_date||'').slice(0,4)),i)).join('')||'Ничего не найдено'
 }catch(e){out.textContent=e.message+' Проверь ключ в настройках.'}
}
async function choose(i){
 const f=$('#edit'),hit=results[i],kind=hit.media_type
 const x=await tmdb(kind+'/'+hit.id+'?language=ru-RU')
 let cover
 if(x.poster_path&&/^\/[\w.-]+$/.test(x.poster_path)){
 try{const r=await fetch('https://image.tmdb.org/t/p/w342'+x.poster_path);if(r.ok)cover=await thumbnail(await r.blob())}catch{}
 }
 if(!f.isConnected)return
 const cat=f.elements.category.value
 editor({...f.source,rating:Number(f.elements.rating.value),watchStatus:f.elements.status.value,title:x.title||x.name,originalTitle:x.original_title||x.original_name,category:series(cat)===(kind==='tv')?cat:(kind==='tv'?'Сериалы':'Фильмы'),tmdbID:x.id,searchKind:kind,tmdbRating:x.vote_average,description:x.overview,releaseDate:x.release_date||x.first_air_date,genres:x.genres.map(g=>g.name),seasonCatalog:(x.seasons||[]).filter(s=>s.season_number>0).map(s=>({seasonNumber:s.season_number,seasonName:s.name,episodeCount:s.episode_count}))},fromLater,cover||pendingCover)
}
function transferLibrary(){
 return {version:1,entries:data.entries.map(x=>({...x,coverURL:covers.get(x.id)})),watchlist:data.watchlist}
}
function validate(d){
 if(d?.version!==1||!Array.isArray(d.entries)||!Array.isArray(d.watchlist))throw Error()
 const ids=new Set(),art=new Map()
 for(const x of [...d.entries,...d.watchlist]){
 if(typeof x.title!=='string'||typeof x.id!=='string'||!/^[a-zA-Z0-9-]{1,80}$/.test(x.id)||ids.has(x.id))throw Error()
 ids.add(x.id)
 }
 for(const x of d.entries){
 if(!cats.slice(1).includes(x.category)||!Array.isArray(x.genres||[])||!Array.isArray(x.seasonProgress||[])||!Array.isArray(x.seasonCatalog||[]))throw Error()
 for(const s of x.seasonProgress||[])if(!Number.isInteger(s.episodeCount)||s.episodeCount<0||s.episodeCount>5000||!Array.isArray(s.watchedEpisodes))throw Error()
 if(x.coverURL){
 if(!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x.coverURL))throw Error()
 art.set(x.id,x.coverURL);delete x.coverURL
 }
 }
 return art
}
function unlock(){
 show('Перенос с Mac','<form id="unlock"><p>Вставь код из файла Shows-code.txt. Библиотека расшифруется на этом устройстве.</p><input name="code" aria-label="Код переноса" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Код переноса" required type="password"><button class="blue">Загрузить библиотеку</button><small role="status"></small></form>')
}
async function transfer(f,raw){
 const status=f.querySelector('small'),button=f.querySelector('button')
 const code=raw.toUpperCase().replace(/[\s-]/g,'')
 if(!/^[A-Z2-7]{26}$/.test(code)){status.textContent='Скопируй все 26 символов кода.';return}
 button.disabled=true
 try{
  status.textContent='Загружаем зашифрованную копию…'
  const response=await fetch('./transfer.bin',{cache:'no-store',credentials:'omit',redirect:'error'})
  if(!response.ok)throw Error()
  const bytes=new Uint8Array(await response.arrayBuffer())
  if(!f.isConnected)return
  status.textContent='Проверяем код…'
  const bits=Array.from(code,c=>'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5,'0')).join('')
  if(!bits.endsWith('00'))throw new DOMException('Invalid code','OperationError')
  const keyBytes=Uint8Array.from(bits.match(/.{8}/g),b=>parseInt(b,2))
  const key=await crypto.subtle.importKey('raw',keyBytes,'AES-GCM',false,['decrypt'])
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.subarray(0,12)},key,bytes.subarray(12))
  if(!f.isConnected)return
  const d=JSON.parse(new TextDecoder().decode(plain))
  status.textContent='Сохраняем библиотеку…'
  await mergeLibrary(d,validate(d))
  status.textContent=''
 }catch(error){status.textContent=error.name==='OperationError'?'Код не подошёл. Скопируй его ещё раз.':'Не удалось загрузить копию. Проверь подключение и повтори попытку.'}
 finally{button.disabled=false}
}
async function mergeLibrary(d,art){
 const known=new Set([...data.entries,...data.watchlist].map(x=>x.id))
 const incoming=d.entries.filter(x=>!known.has(x.id))
 const queued=d.watchlist.filter(x=>!known.has(x.id))
 if(!incoming.length&&!queued.length)return alert('Все записи из копии уже есть на этом устройстве.')
 if(known.size&&!confirm('Добавить записей: '+incoming.length+', в «Буду смотреть»: '+queued.length+'? Записи на телефоне сохранятся.'))return
 d={version:1, entries:[...data.entries,...incoming],watchlist:[...data.watchlist,...queued]}
 for(const id of known)art.delete(id)
 for(const [id,pic] of covers)art.set(id,pic)
 try{
 await storage('readwrite',s=>{s.put(d,'data');for(const [id,pic] of art)s.put(pic,'art:'+id)})
 ghSync.changed();data=d;covers=art;category=0;watching=false;query.value='';nav.scrollLeft=0;closeSheet();render(true);toast('В библиотеке: '+data.entries.length+' · Буду смотреть: '+data.watchlist.length)
 }catch{alert('Не удалось сохранить копию. Проверь свободное место на устройстве.')}
}
async function submit(f){
 const v=Object.fromEntries(new FormData(f))
 if(f.id==='unlock')return transfer(f,v.code)
 if(f.id==='portable')return portable.submit(f,v)
 if(f.id==='api'){if(await saveTMDB(v.key))prefs();return}
 if(f.id==='future'){
 if(!v.title.trim())return
 data.watchlist.unshift({id:uid(),title:v.title.trim(),releaseDate:v.release.trim(),createdAt:now()})
 await save();laterView();return
 }
 if(f.id==='season')return storeSeason(f,v)
 if(f.id==='finish')return finishSeries(f,v)
 if(f.id!=='edit'||!v.title.trim())return
 const id=editing||uid(),art=v.art?.size?await thumbnail(v.art):pendingCover
 const x={...f.source,id,title:v.title.trim(),category:v.category,createdAt:f.source.createdAt??now(),releaseDate:v.release.trim(),rating:series(v.category)&&v.status==='watching'?(f.source.rating??null):Number(v.rating),watchStatus:series(v.category)?v.status:'watched',description:v.description,genres:v.genres.split(',').map(g=>g.trim()).filter(Boolean),genre:''}
 if(editing)data.entries[data.entries.findIndex(a=>a.id===id)]=x
 else data.entries.unshift(x)
 if(fromLater)data.watchlist=data.watchlist.filter(a=>a.id!==fromLater)
 if(category&&cats[category]!==v.category)category=cats.indexOf(v.category)
 watching=x.watchStatus==='watching';query.value=''
 await save(id,art);closeSheet();scrollTo(0,0);center();toast('Сохранено')
}
function center(){
 const b=nav.querySelector('.active')
 nav.scrollTo({left:b.offsetLeft-(nav.clientWidth-b.offsetWidth)/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
async function act(a,id){
 const x=find(id)
 switch(a){
 case 'close':return closeSheet()
 case 'category':if(category===+id)return;category=+id;if(category&&!series(cats[category]))watching=false;break
 case 'tab':watching=id==='0';break
 case 'clear':query.value='';break
 case 'notifyOn':case 'notifyOff':case 'notifyTest':case 'notifyQuiet':return episodePush.action(a)
 case 'prefs':return prefs()
 case 'portable':return portable.open()
 case 'pack':case 'unpack':return portable.form(a==='unpack')
 case 'refreshApp':return refreshApp()
 case 'syncNow':setTimeout(()=>ghSync.sync(),0);return
 case 'theme':theme(id);return prefs()
 case 'unlock':return unlock()
 case 'later':return laterView()
 case 'move':return editor({title:later(id).title,releaseDate:later(id).releaseDate},id)
 case 'delLater':if(confirm('Убрать из списка?')){data.watchlist=data.watchlist.filter(v=>v.id!==id);await save();laterView()}return
 case 'add':return editor()
 case 'edit':return editor(x)
 case 'connect':
 case 'lookup':
  if($('#inlineKey')&&!await saveTMDB($('#inlineKey').value))return
  return lookup()
 case 'choose':return choose(+id)
 case 'detail':return detail(x)
 case 'copyDetails':return copyDetails(x)
 case 'frameLogin':return frameLogin(x)
 case 'retryFrames':return loadFrames(x)
 case 'delete':return deleteWithUndo(x)
 case 'undoDelete':return undoDelete()
 case 'toggle':watching=x.watchStatus!=='watching';x.watchStatus=watching?'watching':'watched';await save();closeSheet();break
 case 'ep':{
 const [key,i,n]=id.split(':'),entry=find(key),s=entry.seasonProgress[i],y=dlg.scrollTop
 s.watchedEpisodes=s.watchedEpisodes.includes(+n)?s.watchedEpisodes.filter(k=>k!==+n):[...s.watchedEpisodes,+n]
 await save();return detail(entry,y)}
 case 'season':case 'configure':case 'finish':case 'cancelSeries':
 case 'expand':case 'dropSeason':case 'episode':return trackingAction(a,id)
 default:return
 }
 render(true);center();scrollTo(0,0)
}
async function run(fn){
 if(busy)return
 busy=true
 try{await fn()}catch(err){console.error(err);alert('Действие не выполнено. Проверь подключение, файл и свободное место.');await load();render()}finally{busy=false}
}
const appBuild=37
let availableBuild=0
async function refreshApp(){
 const status=$('#buildStatus')
 status.textContent='Проверяем обновления…'
 try{
  const response=await fetch('./sw.js?check='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(10000)})
  const latest=Number((await response.text()).match(/const build=(\d+)/)?.[1])
  if(!response.ok||!latest)throw Error()
  if(latest<=appBuild){status.textContent='Установлена последняя версия · '+appBuild;return}
  location.replace('./update.html?v='+latest)
 }catch{status.textContent='Проверь подключение и повтори попытку.'}
}
function watchUpdates(){
 const sw=navigator.serviceWorker
 function check(){
  if(!sw.controller)return
  const pair=new MessageChannel()
  pair.port1.onmessage=({data})=>{
   pair.port1.close()
   if(data.build<=appBuild)return
   availableBuild=data.build
   const status=$('#buildStatus')
   if(status)status.textContent='Доступна версия '+availableBuild
  }
  sw.controller.postMessage('shows-version',[pair.port2])
 }
 sw.addEventListener('controllerchange',check)
 check()
 sw.register('./sw.js',{updateViaCache:'none'}).then(registration=>{
   function resume(){
     if(!document.hidden){check();registration.update().catch(()=>{})}
   }
   document.addEventListener('visibilitychange',resume)
   window.addEventListener('pageshow',resume)
   window.addEventListener('online',resume)
   resume()
 }).catch(()=>toast('Офлайн-режим недоступен'))
}
async function start(){
 const order=$('#order select')
 formats.forEach((text,index)=>order.add(new Option(text,String(index))))
 order.onchange=()=>{
  sort=Number(order.value)
  render(true)
  scrollTo(0,0)
 }
 await load()
 const params=new URLSearchParams(location.search)
 const updated=Number(params.get('updated'))
 if(location.hash==='#watching')watching=true
 if(updated||watching)history.replaceState(null,'',updated?'./':location.pathname)
 nav.insertAdjacentHTML('beforeend',cats.map((c,i)=>btn('category',i===6?'Док':c,i)).join(''))
 for(const a of ['later','prefs','add'])$('[data-a='+a+']').innerHTML=icon(a)
 $('#lens').innerHTML=icon('search')
 query.oninput=()=>{render();scrollTo(0,0)}
 document.addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(b)run(()=>act(b.dataset.a,b.dataset.id))})
 document.addEventListener('submit',e=>{e.preventDefault();run(()=>submit(e.target))})
 window.onresize=locate
 if(navigator.standalone||matchMedia('(display-mode: standalone)').matches){
  const root=document.documentElement
  root.classList.add('standalone')
  function positionMenu(){
   const vv=window.visualViewport
   if(vv&&vv.scale!==1)return
   // On a full-screen iPhone the viewport can shrink by the status bar
   // or home indicator. Keep the same screen edge across category changes.
   const height=vv?.height??innerHeight
   const fullScreen=Math.abs(screen.width-innerWidth)<2&&Math.abs(screen.height-height)<=100
   const edge=fullScreen?screen.height:height+(vv?.offsetTop||0)
   root.style.setProperty('--menu-height',edge+'px')
  }
  window.addEventListener('resize',positionMenu)
  window.visualViewport?.addEventListener('resize',positionMenu)
  window.addEventListener('pageshow',positionMenu)
  positionMenu()
  navigator.storage?.persist?.().catch(()=>{})
 }
 render()
 if(updated){
  if(appBuild>=updated){
   const notice=document.createElement('div')
   notice.id='updateNotice'
   notice.setAttribute('role','status')
   notice.textContent='Обновлено до версии '+appBuild
   document.body.append(notice)
   setTimeout(()=>notice.remove(),3500)
  }else{
   if(!params.has('retry'))return location.replace('./update.html?v='+updated+'&retry=1')
   toast('Не удалось запустить новую версию. Повтори обновление.')
  }
 }
 ghSync.start().catch(()=>toast('Проверь настройки синхронизации'))
 if('serviceWorker' in navigator)watchUpdates()
 episodePush.start().catch(()=>toast('Проверь настройки уведомлений'))
}
start().catch(()=>alert('Не удалось открыть хранилище Shows. Открой приложение вне приватного режима.'))
