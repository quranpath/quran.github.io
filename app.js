const $=s=>document.querySelector(s)
const icon=name=>'<svg aria-hidden="true"><use href="icons.svg#'+name+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon))
const audio=$('audio'),popup=$('#popup'),dialog=$('dialog')
const all=tracks.map(t=>t[0]),get=id=>tracks[id-1]
const state=JSON.parse(localStorage.getItem('quranPath')||'null')||{favorites:[],recent:[],lists:[],dark:false}
const save=()=>localStorage.setItem('quranPath',JSON.stringify(state))
let current=1,page=0,visible=all,order=all,original=all,repeat=0,mixed=false,adding=null
const clock=n=>[...(n>=3600?[Math.floor(n/3600)]:[]),Math.floor(n/60)%60,Math.floor(n)%60].map((v,i)=>i?String(v).padStart(2,'0'):v).join(':')
function button(name,label,action){
 const b=document.createElement('button')
 b.innerHTML=icon(name)
 b.append(document.createTextNode(label))
 b.onclick=action
 return b
}
let filter='',sort='Default'
function filterLibrary(key){
 filter=filter===key?'':key
 for(const k of ['albums','playlists'])$('#'+k).classList.toggle('selected',filter===k)
 render()
}
$('#albums').onclick=()=>filterLibrary('albums')
$('#playlists').onclick=()=>filterLibrary('playlists')
$('#home').onclick=()=>select(0)
$('#history').onclick=()=>select(2)
function theme(){
 document.body.classList.toggle('night',state.dark)
 $('#theme').innerHTML=icon(state.dark?'sun':'moon')
 $('#theme').title=state.dark?'Light mode':'Dark mode'
}
theme()
$('#theme').onclick=()=>{state.dark=!state.dark;save();theme()}
$('#profile').onclick=()=>select(1)
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeNav()})
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.onfullscreenchange=()=>{
 $('#full').innerHTML=icon(document.fullscreenElement?'minimize-2':'maximize-2')
 $('#full').title=document.fullscreenElement?'Exit full screen':'Full screen'
}
$('#sort').onclick=e=>menu(e.currentTarget,['Default','Title','Duration','Ayahs'].map(key=>[key===sort?'check':'arrow-up-down',key,()=>{sort=key;render()}]))
$('#save').onclick=e=>menu(e.currentTarget,[['plus','New playlist with all tracks',()=>newList([...visible])],...state.lists.map(p=>['list-music',p.name,()=>{p.ids=[...new Set([...p.ids,...visible])];save();render()}])])
$('#like').onclick=()=>favorite(current)
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',document.body.classList.toggle('open'))
function closeNav(){document.body.classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}
$('#shade').onclick=closeNav
$('#close').onclick=closeNav
function select(i){
 sort='Default';page=i;$('#search').value='';closeNav();render();$('main').scrollTo(0,0)
}
function render(){
 const nav=$('#library'),lists=$('#lists')
 nav.replaceChildren()
 lists.replaceChildren()
 const names=['The Holy Quran','Favorites','Recently Played',...state.lists.map(p=>p.name)]
 names.forEach((name,i)=>{
  if((filter==='albums'&&i!==0)||(filter==='playlists'&&i===0))return
  const b=document.createElement('button')
  b.innerHTML='<span class="tile">'+(i===0?'<img src="cover.png" alt="">':icon(i===1?'heart':i===2?'history':'list-music'))+'</span><span class="details"><b></b><small></small></span>'
  b.querySelector('b').textContent=name
  const n=i===1?state.favorites.length:i===2?state.recent.length:i>2?state.lists[i-3].ids.length:0
  b.querySelector('small').textContent=i===0?'Album • Mishary Rashid Alafasy':(i===2?'History':'Playlist')+' • '+n+' surah'+(n===1?'':'s')
  b.onclick=()=>select(i)
  b.classList.toggle('selected',i===page)
  ;(i<3?nav:lists).append(b)
 })
 if(!state.lists.length&&filter!=='albums')lists.append(button('plus','New Playlist',()=>newList()))
 const query=$('#search').value.trim().toLowerCase()
 const clean=s=>s.normalize('NFKD').replace(/[أإآ]/g,'ا').replace(/[ًٌٍَُِّْٕٔ]/g,'').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]/g,'')
 visible=query?all.filter(id=>get(id).slice(1,4).some(s=>clean(s).includes(clean(query)))||id==query)
 :page===-1?order.slice(order.indexOf(current)):page===0?all:page===1?state.favorites:page===2?state.recent:state.lists[page-3].ids
 $('#title').textContent=query?'Search Results':page===0?'The Holy Quran':page===-1?'Playing Next':names[page]
 if(sort!=='Default')visible=[...visible].sort((a,b)=>sort==='Title'?get(a)[1].localeCompare(get(b)[1]):get(b)[sort==='Duration'?5:4]-get(a)[sort==='Duration'?5:4])
 $('#sort').innerHTML=icon('arrow-up-down')+'<span>'+(sort==='Default'?'Surah order':sort)+'</span>'
 $('#sort').title='Sort surahs'
 $('#count').textContent=visible.length
 ;['home','profile','history'].forEach((k,i)=>$('#'+k).classList.toggle('selected',page===i))
 $('#kind').textContent=query?'Surah search':page===0?'Complete recitation':page===-1?'Your queue':'My library'
 const secs=visible.reduce((s,i)=>s+get(i)[5],0)
 $('#meta').textContent=' • '+visible.length+' surah'+(visible.length===1?'':'s')+', '+(secs>=3600?Math.floor(secs/3600)+' hr ':'')+Math.floor(secs/60)%60+' min'
 $('#meta').dataset.text=$('#meta').textContent.slice(3)
 $('#play').disabled=$('#shuffle').disabled=$('#save').disabled=!visible.length
 $('#songs').innerHTML=visible.map(id=>{
  const [n,name,arabic,english,count,time]=get(id),fav=state.favorites.includes(id)
  return '<div class="row" data-id="'+n+'"><span>'+n+'</span><button class="trackname"><b>'+name+'</b><small>'+english+'</small></button><span class="arabic" lang="ar">'+arabic+'</span><span>'+count+' ayahs</span><button class="star '+(fav?'filled':'')+'" title="'+(fav?'Remove from':'Add to')+' Favorites">'+icon('heart')+'</button><span class="duration">'+clock(time)+'</span><button class="options" title="Options for '+name+'">'+icon('ellipsis')+'</button></div>'
 }).join('')||'<p>'+(query?'No matching surahs.':page===1?'Select the heart beside a surah to save it here.':page===2?'Surahs you play will appear here.':'Open a surah’s ••• menu to add it here.')+'</p>'
 highlight()
}
$('#search').oninput=()=>{closeNav();render();if($('main').scrollTop>0||innerWidth<700)$('.bar').scrollIntoView()}
$('#search').onkeydown=e=>{if(e.key==='Enter'){$('#search').blur();closeNav()}}
function highlight(){
 const liked=state.favorites.includes(current)
 $('#like').innerHTML=icon('heart')
 $('#like').title=(liked?'Remove from':'Add to')+' Favorites'
 $('#like').classList.toggle('active',liked)
 const playing=!audio.paused&&visible.includes(current)&&visible.length===original.length&&visible.every((v,i)=>v===original[i])
 $('#play').innerHTML=icon(playing?'pause':'play')+(playing?'Pause':audio.src&&visible.includes(current)&&original.length===visible.length?'Resume':'Play all')
 $('#play').title=playing?'Pause':'Play'
 $('#mix').classList.toggle('active',mixed)
 $('#shuffle').classList.toggle('active',mixed)

 document.querySelectorAll('.row[data-id]').forEach(row=>{
  const id=+row.dataset.id,on=id===current&&!!audio.src
  row.classList.toggle('current',on)
  row.firstElementChild.innerHTML=on&&!audio.paused?icon('audio-lines'):id
 })
 $('#toggle').innerHTML=icon(audio.paused?'play':'pause')
 $('#toggle').title=audio.paused?'Play':'Pause'
}
function favorite(id){
 const f=state.favorites
 if(f.includes(id))f.splice(f.indexOf(id),1)
 else f.push(id)
 save();render()
}
function newList(id=null){
 adding=id;$('#name').value='';dialog.showModal();$('#name').focus()
}
$('#cancel').onclick=()=>dialog.close()
$('#add').onclick=()=>newList()
$('form').onsubmit=e=>{
 e.preventDefault()
 const name=$('#name').value.trim()
 if(!name)return
 state.lists.push({name,ids:Array.isArray(adding)?adding:adding?[adding]:[]})
 dialog.close();save()
 if(adding&&!Array.isArray(adding))render();else select(state.lists.length+2)
}
function menu(el,items){
 popup.replaceChildren(...items.map(item=>button(...item)))
 popup.hidden=false
 const rect=el.getBoundingClientRect()
 popup.style.right=Math.max(6,innerWidth-rect.right)+'px'
 popup.style.top=Math.max(5,Math.min(rect.bottom,innerHeight-popup.offsetHeight-6))+'px'
}
document.addEventListener('click',()=>popup.hidden=true,true)
$('main').addEventListener('scroll',()=>popup.hidden=true)
$('#more').onclick=e=>{
 const items=[['plus','New Playlist',()=>newList()],['list-music','Playing Next',()=>select(-1)]]
 if(page>=3&&!$('#search').value)items.push(['trash-2','Delete Playlist',()=>{
  if(confirm('Delete this playlist?')){state.lists.splice(page-3,1);save();select(0)}
 }])
 menu(e.currentTarget,items)
}
$('#songs').onclick=e=>{
 const row=e.target.closest('[data-id]')
 if(!row)return
 const id=+row.dataset.id
 if(e.target.closest('.star'))return favorite(id)
 const more=e.target.closest('.options')
 if(more)return menu(more,[
  ['heart',state.favorites.includes(id)?'Remove from Favorites':'Add to Favorites',()=>favorite(id)],
  ['plus','Add to New Playlist',()=>newList(id)],
  ...state.lists.map(p=>['list-music',(p.ids.includes(id)?'Remove from ':'Add to ')+p.name,()=>{
   if(p.ids.includes(id))p.ids.splice(p.ids.indexOf(id),1)
   else p.ids.push(id)
   save();render()
  }])
 ])
 if(id===current&&audio.src&&!audio.error&&original.includes(id)&&visible.length===original.length&&visible.every((v,i)=>v===original[i]))return toggle()
 start(id,false)
}
function shuffled(ids){
 const a=[...ids]
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
function start(id,shuffle){
 original=[...visible];mixed=shuffle;order=mixed?shuffled(original):original
 $('#mix').classList.toggle('active',mixed)
 play(id||order[0])
}
$('#mix').onclick=()=>{
 mixed=!mixed
 order=mixed?[current,...shuffled(original.filter(x=>x!==current))]:original
 $('#mix').classList.toggle('active',mixed)
 if(page===-1)render();else highlight()
}
$('#loop').onclick=()=>{
 repeat=(repeat+1)%3
 $('#loop').classList.toggle('active',!!repeat)
 $('#loop').innerHTML=icon(repeat===2?'repeat-1':'repeat')
 $('#loop').title=['Repeat off','Repeat all','Repeat one'][repeat]
}
$('#queue').onclick=()=>select(page===-1?0:-1)
$('#play').onclick=()=>$('#play').title==='Pause'?toggle():audio.paused&&audio.src&&visible.length===original.length&&visible.every((v,i)=>v===original[i])?toggle():start(null,false)
$('#shuffle').onclick=()=>start(null,true)
function showTrack(){
 $('#track').textContent=get(current)[1]
 $('#artist').textContent='Mishary Rashid Alafasy'
 $('#total').textContent=clock(get(current)[5])
 $('#seek').max=get(current)[5]
}
const local=['127.0.0.1','localhost'].includes(location.hostname)
const remote='https://cdn.mp3quran.net/audio/mishary-alafasy/r1/'
const filename=()=>String(current).padStart(3,'0')+'.mp3'
function resume(){
 audio.play().catch(e=>{if(e.name==='NotAllowedError')$('#artist').textContent='Press play to resume'})
}
function play(id){
 pendingSeek=null;current=id;showTrack()
 audio.src=(local?'audio/':remote)+filename()
 resume()
 if(page===-1)render()
 highlight()
}
audio.onerror=()=>{
 if(audio.src.startsWith(location.origin+'/')){audio.src=remote+filename();resume()}
 else $('#artist').textContent='Unavailable · Press play to retry'
}
function toggle(){
 if(!audio.src||audio.error)play(current)
 else if(audio.paused)resume()
 else audio.pause()
}
$('#toggle').onclick=toggle
audio.onplaying=()=>{
 state.recent=[current,...state.recent.filter(n=>n!==current)]
 save();highlight()
 const recents=$('#library button:nth-child(3) small')
 if(recents)recents.textContent='History • '+state.recent.length+' surah'+(state.recent.length===1?'':'s')
}
audio.onpause=highlight
function move(delta){
 play(order[(order.indexOf(current)+delta+order.length)%order.length])
}
$('#prev').onclick=()=>{if(audio.currentTime>4)audio.currentTime=0;else move(-1)}
$('#next').onclick=()=>move(1)
audio.onended=()=>{
 if(repeat===2)play(current)
 else if(repeat||current!==order.at(-1))move(1)
 else highlight()
}
function fill(el){el.style.setProperty('--p',el.value/el.max*100+'%')}
const seek=$('#seek'),vol=$('#volume')
audio.ontimeupdate=()=>{
 seek.value=audio.currentTime;fill(seek);$('#elapsed').textContent=clock(audio.currentTime)
}
let pendingSeek=null
audio.onloadedmetadata=()=>{
 if(pendingSeek!==null){audio.currentTime=pendingSeek;pendingSeek=null}
 if(Number.isFinite(audio.duration)){seek.max=audio.duration;$('#total').textContent=clock(audio.duration)}
}
seek.oninput=()=>{
 const pos=+seek.value
 if(!audio.src)play(current)
 if(audio.readyState)audio.currentTime=pos
 else pendingSeek=pos
 fill(seek)
}
function volume(){
 audio.volume=vol.value;fill(vol)
 $('#mute').innerHTML=icon(audio.muted||!audio.volume?'volume-x':'volume-2')
 $('#mute').title=audio.muted?'Unmute':'Mute'
}
vol.oninput=()=>{audio.muted=false;volume()}
$('#mute').onclick=()=>{audio.muted=!audio.muted;volume()}
document.onkeydown=e=>{
 if(e.key==='Escape'){popup.hidden=true;closeNav()}
 if(e.code==='Space'&&!e.target.closest('button,input,dialog')){e.preventDefault();toggle()}
}
volume();showTrack();render()
if('mediaSession' in navigator){
 const session=navigator.mediaSession
 audio.addEventListener('playing',()=>{
  session.metadata=new MediaMetadata({title:get(current)[1],artist:'Mishary Rashid Alafasy',album:'The Holy Quran',artwork:[{src:'cover.png',type:'image/png'}]})
 })
 session.setActionHandler('nexttrack',()=>move(1))
 session.setActionHandler('previoustrack',()=>move(-1))
}
const dock=$('.dock')
const expand=button('chevron-down','',()=>{
 const open=dock.classList.toggle('expanded')
 expand.title=open?'Close player':'Now playing'
})
expand.title='Now playing'
expand.id='expand'
dock.append(expand)
$('#queue').addEventListener('click',()=>{if(dock.classList.contains('expanded'))expand.click()})