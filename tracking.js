'use strict'
const selectedSeasons = new Map()
const expandedSeasons = new Set()
function seasonName(s) {
  return s.seasonName?.trim() || 'Сезон ' + s.seasonNumber
}
function seasonsOf(x) {
  return [...(x.seasonProgress || [])].sort((a,b)=>a.seasonNumber-b.seasonNumber)
}
function currentSeason(x) {
  const seasons=seasonsOf(x)
  return seasons.find(s=>s.seasonNumber===selectedSeasons.get(x.id)) || seasons.at(-1)
}
function episodePanel(x) {
  const s=currentSeason(x)
  if(!s)return '<p class="noSeason">Добавь сезон, чтобы отмечать серии.</p>'
  const total=s.episodeCount, seen=new Set(s.watchedEpisodes), available=new Set(s.availableEpisodes||[])
  const key=x.id+':'+s.seasonNumber, open=expandedSeasons.has(key)
  const options=seasonsOf(x).map(item=>`<option value="${item.seasonNumber}" ${item===s?'selected':''}>${esc(seasonName(item))} · ${item.watchedEpisodes.length}/${item.episodeCount}</option>`).join('')
  const ids=Array.from({length:total},(_,i)=>i+1)
  const next=ids.find(n=>!seen.has(n))||total
  const start=open?0:Math.min(Math.max(0,total-14),Math.floor((next-1)/14)*14)
  const buttons=ids.slice(start,open?total:start+14).map(n=>{
    const checked=seen.has(n), fresh=!checked&&available.has(n)
    return `<button data-a="episode" data-id="${x.id}:${n}" aria-pressed="${checked}" aria-label="Серия ${n}${fresh?', доступна':''}" class="${checked?'on':fresh?'fresh':''}">${n}</button>`
  }).join('')
  return `<div class="seasonLine">
    <label class="picker"><span>${esc(seasonName(s))}</span>${icon('chevron-down')}
      <select aria-label="Выбрать сезон" data-season="${x.id}">${options}</select>
    </label>
    ${btn('configure',seen.size+' из '+total+' '+icon('pencil'),x.id,'countBtn')}
  </div>
  <div class="episodes">${buttons}</div>
  ${total>14?btn('expand',open?'Свернуть':'Все серии ('+total+')',x.id,'expand'):''}
  ${!total?btn('configure','Указать количество серий',x.id,'wide'):''}`
}
function trackingCard(x) {
  const seasons=seasonsOf(x),total=seasons.reduce((a,s)=>a+s.episodeCount,0),seen=seasons.reduce((a,s)=>a+s.watchedEpisodes.length,0)
  return `<article class="tracking" data-show="${x.id}">
    <div class="trackingTop">
      <button class="seriesTitle" data-a="detail" data-id="${x.id}">${poster(x,false)}
        <span><b>${esc(x.title)}</b><small>${total?'Просмотрено '+seen+' из '+total:esc(x.category)}</small>
        <span class="meter"><i style="width:${total?100*seen/total:0}%"></i></span></span>
      </button>
      ${trackingMenu(x)}
    </div>
    ${episodePanel(x)}
  </article>`
}
// iOS displays even hidden placeholder options in the native picker.
function resetTrackingMenus(root) {
  for(const menu of root.querySelectorAll('select[data-tracking-menu]'))menu.selectedIndex=-1
}
function refreshTracking(x) {
  const card=document.querySelector('[data-show="'+x.id+'"]')
  if(!card)return
  const wrapper=document.createElement('template')
  wrapper.innerHTML=trackingCard(x)
  const next=wrapper.content.firstElementChild
  card.replaceWith(next)
  resetTrackingMenus(next)
}
document.addEventListener('change',e=>{
  const menu=e.target
  if(menu.matches('select[data-tracking-menu]')){
    const action=menu.value
    menu.selectedIndex=-1
    if(action)return run(()=>act(action,menu.dataset.trackingMenu))
    return
  }
  const id=e.target.dataset.season
  if(!id)return
  selectedSeasons.set(id,Number(e.target.value))
  refreshTracking(find(id))
})
function trackingMenu(x,full=false) {
  return `<label class="picker trackingMenu ${full?'blue':'compact'}">
    ${full?'Управление просмотром':icon('dots')}
    <select data-tracking-menu="${esc(x.id)}" aria-label="Управление просмотром — ${esc(x.title)}">
      <option value="season">Добавить сезон</option>
      <option value="edit">Редактировать</option>
      <option value="finish">Завершить просмотр</option>
      <option value="cancelSeries">Отменить просмотр</option>
    </select>
  </label>`
}
function seasonForm(x,adding) {
  const seasons=seasonsOf(x),s=adding?null:currentSeason(x)
  const n=s?.seasonNumber??((seasons.at(-1)?.seasonNumber||0)+1)
  const catalog=num=>x.seasonCatalog?.find(c=>c.seasonNumber===num)
  const count=s?.episodeCount||catalog(n)?.episodeCount||''
  show(adding?'Добавить сезон':'Настроить сезон',
    `<form id="season" data-id="${x.id}" data-original="${s?.seasonNumber??''}">
    <b>${esc(x.title)}</b>
    ${field('Номер сезона','number',n,'required type="number" min="0" max="999" inputmode="numeric"')}
    ${field('Название сезона','seasonName',s?.seasonName||'','placeholder="Сезон '+n+'" maxlength="100"')}
    ${field('Количество серий','count',count,'required type="number" min="1" max="5000" inputmode="numeric"')}
    <button class="blue">${adding?'Добавить сезон':'Сохранить'}</button>
    ${s?btn('dropSeason','Удалить сезон',x.id,'danger'):''}</form>`)
  const fields=$('#season').elements
  fields.number.oninput=()=>{
    const num=Number(fields.number.value)
    fields.seasonName.placeholder='Сезон '+num
    if(adding)fields.count.value=catalog(num)?.episodeCount||''
  }
}
async function storeSeason(f,v) {
  const x=find(f.dataset.id),num=Number(v.number),count=Number(v.count)
  x.seasonProgress??=[]
  const old=f.dataset.original===''?null:x.seasonProgress.find(s=>s.seasonNumber===Number(f.dataset.original))
  if(x.seasonProgress.some(s=>s!==old&&s.seasonNumber===num))return alert('Этот сезон уже есть.')
  if(old?.watchedEpisodes.some(n=>n>count)&&!confirm('Серии после '+count+' потеряют отметки. Уменьшить количество?'))return
  const s=old||{watchedEpisodes:[]}
  if(s.seasonNumber!==num){s.availableEpisodes=[];s.releaseDatesKnown=false}
  else s.availableEpisodes=(s.availableEpisodes||[]).filter(n=>n<=count)
  episodeChecks.delete(s)
  s.seasonNumber=num;s.seasonName=v.seasonName.trim()||'Сезон '+num
  s.episodeCount=count;s.watchedEpisodes=s.watchedEpisodes.filter(n=>n<=count)
  if(!old)x.seasonProgress.push(s)
  selectedSeasons.set(x.id,num)
  await save();closeSheet()
}
function finishForm(x) {
  const seasons=seasonsOf(x)
  const sliders=(seasons.length?seasons:[{seasonName:'Оценка сериала'}]).map((s,i)=>
    `<label class="seasonRating"><span class="row">${esc(seasonName(s))}<output></output></span>
     <input type="range" min="1" max="12" step="1" name="score${i}" value="${Number(s.rating||x.rating)||8}"></label>`).join('')
  show('Завершить просмотр',`<form id="finish" data-id="${x.id}"><b>${esc(x.title)}</b>
    <p>Оцени ${seasons.length?'каждый сезон':'сериал'}. Отметки серий сохранятся.</p>${sliders}
    <button class="blue">Сохранить</button>${btn('close','Отмена')}</form>`)
  for(const slider of document.querySelectorAll('#finish input')){
    slider.oninput=()=>{
      slider.parentElement.querySelector('output').innerHTML=slider.value==='12'?ratingBadge(12):slider.value+' / 12'
    }
    slider.oninput()
  }
}
async function finishSeries(f,v) {
  const x=find(f.dataset.id),seasons=seasonsOf(x)
  seasons.forEach((s,i)=>s.rating=Number(v['score'+i]))
  x.rating=seasons.length?Math.round(seasons.reduce((sum,s)=>sum+s.rating,0)/seasons.length):Number(v.score0)
  await stopWatching(x,'Просмотр завершён')
}
async function stopWatching(x,message) {
  x.watchStatus='watched';watching=false
  await save();closeSheet();scrollTo(0,0);toast(message)
}
async function trackingAction(a,id) {
  const [key,number]=id.split(':'),x=find(key),s=currentSeason(x)
  switch(a){
    case 'configure':return seasonForm(x,false)
    case 'season':return seasonForm(x,true)
    case 'finish':return finishForm(x)
    case 'cancelSeries':
      if(confirm('Вернуть сериал в «Посмотрел»? Отметки серий и оценки сохранятся.'))await stopWatching(x,'Сериал возвращён в «Посмотрел»')
      return
    case 'expand':{
      const k=key+':'+s.seasonNumber
      if(expandedSeasons.has(k))expandedSeasons.delete(k);else expandedSeasons.add(k)
      return refreshTracking(x)
    }
    case 'dropSeason':
      if(!confirm('Удалить «'+seasonName(s)+'» вместе с отметками серий?'))return
      x.seasonProgress=x.seasonProgress.filter(item=>item!==s)
      selectedSeasons.delete(key)
      await save();closeSheet();return
    case 'episode':{
      const n=Number(number)
      s.watchedEpisodes=s.watchedEpisodes.includes(n)?s.watchedEpisodes.filter(k=>k!==n):[...s.watchedEpisodes,n].sort((a,b)=>a-b)
      await storage('readwrite',store=>store.put(data,'data'))
      ghSync.changed()
      refreshTracking(x)
    }
  }
}

// Compare TMDB calendar dates in the viewer's local timezone.
function airedEpisodes(episodes,count,date=new Date()){
  const today=[date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,'0')).join('-')
  const known=episodes.filter(e=>Number.isInteger(e.episode_number)&&e.episode_number>0&&/^\d{4}-\d{2}-\d{2}$/.test(e.air_date))
  return {
    releaseDatesKnown:known.length>0,
    availableEpisodes:[...new Set(known.filter(e=>e.air_date<=today&&(!count||e.episode_number<=count)).map(e=>e.episode_number))].sort((a,b)=>a-b)
  }
}
const episodeChecks=new WeakMap()
let checkingEpisodes=false, checkAgain=false
async function refreshEpisodes(){
  if(checkingEpisodes){checkAgain=true;return}
  if(document.hidden||!apiKey||!navigator.onLine)return
  checkingEpisodes=true
  try{
    for(const x of data.entries){
      if(x.watchStatus!=='watching'||!series(x.category)||!Number.isInteger(x.tmdbID))continue
      for(const s of x.seasonProgress||[]){
        const number=s.seasonNumber, id=x.tmdbID, key=[id,number,s.episodeCount,new Date().toDateString()].join('/')
        const last=episodeChecks.get(s)
        if(!(number>0)||(last?.key===key&&last.until>Date.now()))continue
        episodeChecks.set(s,{key,until:Date.now()+60000})
        try{
          const result=await tmdb('tv/'+id+'/season/'+number,AbortSignal.timeout(15000))
          if(find(x.id)!==x||x.watchStatus!=='watching'||x.tmdbID!==id||!x.seasonProgress.includes(s)||s.seasonNumber!==number)break
          if(!Array.isArray(result.episodes)||!result.episodes.length)continue
          const next=airedEpisodes(result.episodes,s.episodeCount)
          if(next.releaseDatesKnown!==s.releaseDatesKnown||String(next.availableEpisodes)!==String(s.availableEpisodes||[])){
            Object.assign(s,next)
            await save()
            const prefix=x.id+':'+x.seasonProgress.indexOf(s)+':'
            for(const b of dlg.querySelectorAll('[data-a="ep"]')){
              if(b.dataset.id.startsWith(prefix))b.classList.toggle('fresh',!b.classList.contains('on')&&s.availableEpisodes.includes(Number(b.dataset.id.slice(prefix.length))))
            }
          }
          episodeChecks.set(s,{key,until:Date.now()+3600000})
        }catch{/* Keep saved availability while offline and retry later. */}
      }
    }
  }finally{
    checkingEpisodes=false
    if(checkAgain){checkAgain=false;refreshEpisodes()}
  }
}
document.addEventListener('visibilitychange',refreshEpisodes)
window.addEventListener('online',refreshEpisodes)
setInterval(refreshEpisodes,60000)
