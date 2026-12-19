'use strict'
// Both clients use the same three-way merge. Never transmit local file paths.
const ShowsMerge=(()=>{
 const fields='id createdAt title description rating category genre originalTitle tmdbRating tmdbID searchKind releaseDate country genres production recommendedSeasons watchStatus seasonCatalog seasonProgress art'.split(' ')
 function clean(x,watch=false){
   const out={}
   for(const k of watch?['id','createdAt','title','releaseDate']:fields){
     if(x[k]!=null)out[k]=x[k]
   }
   if(!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(out.id)||typeof out.title!=='string')throw Error('Неверная запись')
   out.id=out.id.toUpperCase()
   if(!watch){
     if(!['Фильмы','Сериалы','Мультсериалы','Мультфильмы','Аниме','Документалки'].includes(out.category))throw Error('Неизвестная категория')
     for(const k of ['description','genre','originalTitle','releaseDate','country','production','recommendedSeasons'])out[k]??=''
     out.watchStatus??='watched'
     out.genres??=[]
     out.seasonCatalog=(out.seasonCatalog||[]).map(s=>({seasonNumber:s.seasonNumber,episodeCount:s.episodeCount||0,name:s.name||s.seasonName||''}))
     out.seasonProgress=(out.seasonProgress||[]).map(s=>{
       if(!Number.isInteger(s.seasonNumber)||!Number.isInteger(s.episodeCount)||s.episodeCount<0||s.episodeCount>5000)throw Error('Проверь данные сезона')
       return {seasonNumber:s.seasonNumber,seasonName:s.seasonName||'',episodeCount:s.episodeCount,watchedEpisodes:s.watchedEpisodes||[],availableEpisodes:s.availableEpisodes||[],...(s.rating?{rating:s.rating}:{}),...(s.releaseDatesKnown==null?{}:{releaseDatesKnown:s.releaseDatesKnown})}
     })
     if(out.art&&!/^(seed\d+|art-[a-f0-9]{64})$/.test(out.art))throw Error('Неверная обложка')
   }
   return out
 }
 function normalize(d){
   if(d.version!==1||!Array.isArray(d.entries)||!Array.isArray(d.watchlist))throw Error('Неизвестный формат библиотеки')
   const entries=d.entries.map(x=>clean(x)),watchlist=d.watchlist.map(x=>clean(x,true))
   if(new Set([...entries,...watchlist].map(x=>x.id)).size!==entries.length+watchlist.length)throw Error('Повторяющиеся записи')
   return {version:1,entries,watchlist,deleted:d.deleted||[]}
 }
 const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
 const index=(xs,k='id')=>new Map(xs.map(x=>[x[k],x]))
 function combine(b,l,r){
   if(eq(l,b))return r
   if(eq(r,b)||eq(l,r))return l
   const result={...r}
   for(const k of new Set([...Object.keys(b||{}),...Object.keys(l)])){
     if(eq(l[k],b?.[k]))continue
     if(k==='seasonProgress'){
       result[k]=rows(b?.[k]||[],l[k]||[],r[k]||[],'seasonNumber').sort((a,b)=>a.seasonNumber-b.seasonNumber)
     }else if(k==='watchedEpisodes'){
       const base=new Set(b?.[k]||[]),local=new Set(l[k]),remote=new Set(r[k])
       result[k]=[...new Set([...local,...remote])].filter(n=>!base.has(n)||(local.has(n)&&remote.has(n))).sort((a,b)=>a-b)
     }else if(l[k]===undefined)delete result[k]
     else result[k]=l[k]
   }
   return result
 }
 function rows(base,local,remote,k='id',deleted=new Set(),first=false){
   const B=index(base,k),L=index(local,k),R=index(remote,k),out=[]
   for(const id of new Set([...R.keys(),...L.keys(),...B.keys()])){
     const b=B.get(id),l=L.get(id),r=R.get(id)
     if(l&&r)out.push(combine(b,l,r))
     else if(r&&(first||!b||!eq(r,b)))out.push(r)
     else if(l&&!deleted.has(id)&&(!b||!eq(l,b)))out.push(l)
     else if(b||r)deleted.add(id)
   }
   return out
 }
 function merge(base,local,remote,first=false){
   const deleted=new Set(remote.deleted)
   const entries=rows(base.entries,local.entries,remote.entries,'id',deleted,first)
   const watchlist=rows(base.watchlist,local.watchlist,remote.watchlist,'id',deleted,first)
   for(const x of [...entries,...watchlist])deleted.delete(x.id)
   return normalize({version:1,entries,watchlist,deleted:[...deleted]})
 }
 async function sync(adapter,raw,state){
   const {value,sha}=await adapter.read('library')
   const remote=normalize(value),base=normalize(state?.base||((await adapter.read('baseline')).value))
   const local=normalize(raw),B=index(base.entries),R=index(remote.entries)
   const fingerprints={},pics=new Map(),packs=new Map()
   for(const x of local.entries){
     const key=x.id,photo=await adapter.photo(key)
     const old=B.get(key)?.art
     if(photo){
       const signature=photo.signature
       fingerprints[key]=signature
       if(old&&(!state?.fingerprints?.[key]||state.fingerprints[key]===signature))x.art=old
       else{
         const jpeg=await photo.jpeg()
         x.art='art-'+await adapter.hash(jpeg)
         if(x.art!==R.get(key)?.art&&x.art!==old)await adapter.create(x.art,{image:jpeg})
       }
     }else if(old)x.art=old
   }
   const next=merge(base,local,remote,!state?.base)
   const L=index(local.entries)
   for(const x of next.entries){
     if(!x.art||(fingerprints[x.id]&&L.get(x.id)?.art===x.art))continue
     if(!packs.has(x.art))packs.set(x.art,(await adapter.read(x.art)).value)
     const pack=packs.get(x.art),image=pack.image||pack[x.id]
     if(typeof image!=='string'||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(image))throw Error('Не удалось получить обложку')
     pics.set(x.id,image)
     fingerprints[x.id]=await adapter.hash(image)
   }
   if(!eq(remote,next))await adapter.write(next,sha)
   return {base:next,fingerprints,pics}
 }
 return {sync,merge,normalize,eq}
})()
if(typeof module!=='undefined')module.exports=ShowsMerge
