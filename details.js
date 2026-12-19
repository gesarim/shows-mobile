'use strict'
let deletion, undoTimer
async function deleteWithUndo(x) {
  const index=data.entries.indexOf(x)
  if(index<0||!confirm(`Вы действительно хотите удалить «${x.title}» из библиотеки?`))return
  const record={x,index,cover:covers.get(x.id)}
  data.entries.splice(index,1)
  await save(x.id,null)
  closeSheet()
  clearTimeout(undoTimer)
  deletion=record
  const bar=$('#undoBar')
  bar.innerHTML='<span>Удалено</span>'+btn('undoDelete','Отменить')+'<i></i>'
  bar.hidden=false
  bar.querySelector('i').animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:10000,fill:'forwards'})
  undoTimer=setTimeout(()=>{deletion=null;bar.hidden=true},10000)
}
async function undoDelete(){
  if(!deletion)return
  const {x,index,cover}=deletion
  if(!find(x.id)){
    data.entries.splice(index,0,x)
    await save(x.id,cover)
  }
  clearTimeout(undoTimer)
  deletion=null
  $('#undoBar').hidden=true
  toast('Запись восстановлена')
}
async function copyDetails(x){
  const payload=['Название: '+x.title,'Жанр: '+(x.genre||genres(x)||'Не указан'),'Оценка: '+(x.rating?x.rating+'/10':'ещё смотрю')].join('\n')
  const b=$('[data-a=copyDetails]')
  try{
    await navigator.clipboard.writeText(payload)
    b.innerHTML=icon('check')
    b.classList.add('blue')
    setTimeout(()=>{b.innerHTML=icon('copy');b.classList.remove('blue')},1700)
  }catch{
    let text=$('#copyText')
    if(!text){
      text=document.createElement('textarea')
      text.id='copyText';text.readOnly=true
      sheet.querySelector('.head').after(text)
    }
    text.value=payload;text.focus();text.select()
  }
}
function ratingRow(x){
  return '<div class="ratings"><div><small>Моя оценка</small>'+(x.rating?ratingBadge(x.rating):'<strong>—</strong>')+'</div><div><small>TMDB</small><strong>'+(Number(x.tmdbRating)>0?Number(x.tmdbRating).toFixed(1)+'/10':'—')+'</strong></div></div>'
}
function galleryKey(x){
  const kind=['movie','tv'].includes(x.searchKind)?x.searchKind:(series(x.category)?'tv':'movie')
  return kind+'/'+Number(x.tmdbID)
}
const inFlight=new Map()
async function getFrames(key){
  let frames
  await storage('readonly',s=>{s.get('frames:'+key).onsuccess=e=>frames=e.target.result})
  if(frames?.length)return frames
  if(!apiKey)return null
  const response=await tmdb(key+'/images?include_image_language=ru,null,en')
  const paths=(response.backdrops||[]).map(b=>b.file_path).filter(p=>/^\/[\w.-]+$/.test(p)).slice(0,5)
  if(!paths.length)return []
  const images=await Promise.allSettled(paths.map(async path=>{
    const r=await fetch('https://image.tmdb.org/t/p/w780'+path,{credentials:'omit',redirect:'error'})
    if(!r.ok||!r.headers.get('content-type')?.startsWith('image/'))throw Error()
    return r.blob()
  }))
  frames=images.filter(i=>i.status==='fulfilled').map(i=>i.value)
  if(!frames.length)throw Error()
  if(frames.length===paths.length)await storage('readwrite',s=>s.put(frames,'frames:'+key)).catch(()=>{})
  return frames
}
async function loadFrames(x){
  const box=$('#frames')
  if(!Number(x.tmdbID)){box.hidden=true;return}
  const key=galleryKey(x)
  box.innerHTML='<h3>Кадры</h3><small>Загружаем…</small>'
  try{
    if(!inFlight.has(key))inFlight.set(key,getFrames(key).finally(()=>inFlight.delete(key)))
    const frames=await inFlight.get(key)
    if(!box.isConnected)return
    if(!frames){
      box.innerHTML='<h3>Кадры</h3><small>Для первой загрузки кадров подключи TMDB.</small>'+btn('frameLogin','Подключить TMDB',x.id,'wide')
      return
    }
    if(!frames.length){box.innerHTML='<small>В TMDB пока нет кадров.</small>';return}
    const strip=document.createElement('div')
    strip.className='frameStrip'
    box.innerHTML='<h3>Кадры <span>'+frames.length+'</span></h3>'
    box.append(strip)
    frames.forEach((blob,i)=>{
      const img=new Image()
      img.alt='Кадр '+(i+1)+' · '+x.title
      const url=URL.createObjectURL(blob)
      img.onload=img.onerror=()=>URL.revokeObjectURL(url)
      img.src=url
      strip.append(img)
    })
  }catch{
    if(box.isConnected)box.innerHTML='<h3>Кадры</h3><small>Не удалось загрузить кадры. Проверь соединение и ключ TMDB.</small>'+btn('retryFrames','Повторить',x.id)+btn('frameLogin','Ключ TMDB',x.id)
  }
}
function frameLogin(x){
  const box=$('#frames')
  box.innerHTML='<h3>Кадры</h3><form id="frameKey"><input type="password" placeholder="TMDB API Read Access Token" autocomplete="off" required><button>Загрузить кадры</button></form>'
  box.querySelector('form').onsubmit=async e=>{
    e.preventDefault();e.stopPropagation()
    if(!await saveTMDB(box.querySelector('input').value))return
    loadFrames(x)
  }
  box.querySelector('input').focus()
}
