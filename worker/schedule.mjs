export function clock(zone,now=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'}).formatToParts(now)
 const {year,month,day,hour}=Object.fromEntries(parts.map(p=>[p.type,p.value]))
 return {date:[year,month,day].join('-'),quiet:+hour>=23||+hour<9}
}
export function releases(s,episodes,today){
 return [...new Set(episodes.filter(e=>Number.isInteger(e.episode_number)&&e.episode_number>0&&(!s.count||e.episode_number<=s.count)&&
 /^\d{4}-\d{2}-\d{2}$/.test(e.air_date)&&e.air_date>s.start&&e.air_date<=today&&
 !s.watched.includes(e.episode_number)&&!s.sent.includes(e.episode_number)).map(e=>e.episode_number))].sort((a,b)=>a-b)
}
