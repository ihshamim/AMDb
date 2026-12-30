'use strict'
const $ = s => document.querySelector(s)
const make = (tag,text='',cls='') => {
  const e=document.createElement(tag)
  e.textContent=text
  e.className=cls
  return e
}
function button(label,action,cls=''){
  const b=make('button',label,cls)
  b.onclick=action
  return b
}
const grid=$('#grid'), hero=$('#hero'), q=$('#q'), statusBox=$('#status'), more=$('#more')
const genre=$('#genre'), year=$('#year'), sort=$('#sort'), info=$('#info'), video=$('#video')
const genres={28:'Action',12:'Adventure',16:'Animation',35:'Comedy',80:'Crime',99:'Documentary',18:'Drama',10751:'Family',14:'Fantasy',36:'History',27:'Horror',10402:'Music',9648:'Mystery',10749:'Romance',878:'Sci-Fi',10770:'TV Movie',53:'Thriller',10752:'War',37:'Western'}
for(const [id,name] of Object.entries(genres).sort((a,b)=>a[1].localeCompare(b[1]))) genre.add(new Option(name,id))
for(let y=new Date().getFullYear()+1;y>=1888;y--) year.add(new Option(y,y))
function read(key,fallback){
  try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}
}
function save(key,value){
  try{localStorage.setItem(key,value)}catch{statusBox.textContent='Storage unavailable. Changes will last for this session.'}
}
const lists={favorites:read('favorites',[]),watchlist:read('amdb.watchlist',[])}
for(const k in lists) lists[k]=Array.isArray(lists[k])?lists[k].filter(m=>m && Number.isInteger(m.id) && typeof m.title==="string"):[]
const icons={
 heart:'M20.5 5.5a5.3 5.3 0 0 0-7.5 0l-1 1-1-1a5.3 5.3 0 0 0-7.5 7.5L12 21l8.5-8a5.3 5.3 0 0 0 0-7.5Z',
 bookmark:'M5 4q0-1 1-1h12q1 0 1 1v17l-7-5-7 5Z',
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0Z',
 moon:'M21 14A9.5 9.5 0 0 1 10 3a9.3 9.3 0 1 0 11 11Z',
 search:'M17 10.5a6.5 6.5 0 1 0-13 0 6.5 6.5 0 1 0 13 0ZM16 16l5 5',
 mic:'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0M12 18v4',
 filter:'M3 7h5m4 0h9M3 17h10m4 0h4M8 5h4v4H8zM13 15h4v4h-4z',
 play:'M6 4v16l13-8Z',info:'M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0ZM12 11v5m0-9v.4',
 next:'M9 5l7 7-7 7',prev:'M15 5l-7 7 7 7'
}
function icon(name){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 24 24')
  svg.setAttribute('aria-hidden','true')
  const path=document.createElementNS(svg.namespaceURI,'path')
  path.setAttribute('d',icons[name])
  svg.append(path)
  return svg
}
const header=$('header')
for(const [key,label,symbol] of [['favorites','Favorites','heart'],['watchlist','Watchlist','bookmark']]){
  const b=$('[data-list="'+key+'"]')
  b.className='saved'
  b.replaceChildren(icon(symbol),make('span',label))
  b.title=label
  b.setAttribute('aria-label',label)
  header.insertBefore(b,$('#theme'))
}
$('.search').prepend(icon('search'))
const filters=make('div','','filters')
filters.id='filters'
filters.append(genre,year,sort)
const filterBtn=button('Filters',()=>{
  const on=filterBtn.getAttribute('aria-expanded')!=='true'
  filterBtn.setAttribute('aria-expanded',on)
  filters.classList.toggle('expanded',on)
},'filter-toggle')
filterBtn.prepend(icon('filter'))
filterBtn.setAttribute('aria-expanded','false')
filterBtn.setAttribute('aria-controls','filters')
$('.bar').append(filterBtn,filters)
function notify(message){
  const toast=$('#notice')
  toast.textContent=message
  toast.hidden=false
  clearTimeout(notify.timer)
  notify.timer=setTimeout(()=>toast.hidden=true,1900)
}
const notice=make('div')
notice.id='notice'
notice.hidden=true
notice.setAttribute('role','status')
document.body.append(notice)
function theme(t){
  document.documentElement.dataset.theme=t
  $('#theme').replaceChildren(icon(t==='dark'?'sun':'moon'))
  $('#theme').title=t==='dark'?'Use light theme':'Use dark theme'
}
try{theme(localStorage.getItem('theme')||'dark')}catch{}
$('#theme').onclick=()=>{
  theme(document.documentElement.dataset.theme==='dark'?'light':'dark')
  save('theme',document.documentElement.dataset.theme)
}
const cache=new Map()
async function api(path,params={},signal){
  const proxy=typeof MOVIE_PROXY==='string' && MOVIE_PROXY
  const url=new URL(path,proxy||'https://api.themoviedb.org/3/')
  url.search=new URLSearchParams(proxy?params:{...params,api_key:TMDB_API_KEY})
  const hit=cache.get(url.href)
  if(hit && Date.now()-hit.time<300000) return hit.data
  const ctl=new AbortController()
  signal?.addEventListener('abort',()=>ctl.abort(),{once:true})
  const timer=setTimeout(()=>ctl.abort(),12000)
  try{
    const res=await fetch(url,{signal:ctl.signal,referrerPolicy:'no-referrer'})
    if(!res.ok) throw Error(String(res.status))
    const data=await res.json()
    if(cache.size>=50) cache.delete(cache.keys().next().value)
    cache.set(url.href,{time:Date.now(),data})
    return data
  }finally{clearTimeout(timer)}
}
const pic=(path,size='w342')=>'https://image.tmdb.org/t/p/'+size+path
function poster(m){
  const img=make('img')
  img.alt=m.title
  img.loading='lazy'
  img.onerror=()=>{img.onerror=null;img.classList.add('placeholder');img.src='assets/images/logo.svg'}
  if(!m.poster_path)img.classList.add('placeholder')
  img.src=m.poster_path?pic(m.poster_path):'assets/images/logo.svg'
  return img
}
const date=m=>m.release_date?.slice(0,4)||'TBA'
const rating=m=>m.vote_average?m.vote_average.toFixed(1):'NR'
let list='trending/movie/day',movies=[],page=0,total=0,request,delay,slide=0
function toggle(m,key,b){
  const items=lists[key]
  const i=items.findIndex(x=>x.id===m.id)
  if(i<0) items.push(m)
  else items.splice(i,1)
  save(key==='favorites'?key:'amdb.watchlist',JSON.stringify(items))
  b.setAttribute('aria-pressed',i<0)
  notify((i<0?'Added to ':'Removed from ')+key)
  if(list===key){movies=items;render();$('header [data-list="'+key+'"]').focus({preventScroll:true})}
}
function busy(value){
  grid.setAttribute('aria-busy',String(value))
  for(const field of [genre,year,sort]) field.disabled=value
  if(value) more.hidden=true
}
function render(){
  let rows=movies.filter(m=>(!genre.value||m.genre_ids?.includes(+genre.value))&&(!year.value||date(m)===year.value))
  if(sort.value==='rating') rows.sort((a,b)=>(b.vote_average||0)-(a.vote_average||0))
  if(sort.value==='recent') rows.sort((a,b)=>(b.release_date||'').localeCompare(a.release_date||''))
  filterBtn.classList.toggle('applied',Boolean(genre.value||year.value||sort.value))
  const existing=new Set([...grid.children].map(c=>c.dataset.movie))
  const fragment=document.createDocumentFragment()
  for(const m of rows){
    const card=make('div','','card')
    card.dataset.movie=m.id
    if(!existing.has(String(m.id))){
      card.classList.add('enter')
      card.style.animationDelay=Math.min(fragment.childElementCount,7)*32+'ms'
    }
    const open=button('',()=>details(m.id),'poster')
    open.setAttribute('aria-label','Details for '+m.title)
    open.append(poster(m),make('span','★ '+rating(m)))
    const actions=make('div','','actions')
    actions.append(make('small',date(m)))
    for(const key in lists){
      const b=button('',()=>toggle(m,key,b))
      b.append(icon(key==='favorites'?'heart':'bookmark'))
      b.title=(key==='favorites'?'Favorite ':'Watchlist ')+m.title
      b.setAttribute('aria-label',b.title)
      b.setAttribute('aria-pressed',lists[key].some(x=>x.id===m.id))
      actions.append(b)
    }
    const title=make('strong',m.title)
    title.title=m.title
    card.append(open,title,actions)
    fragment.append(card)
  }
  grid.replaceChildren(fragment)
  statusBox.textContent=rows.length?'':movies.length?'No matching movies in this selection.':lists[list]?'Your list is empty. Use the heart or bookmark on a movie to save it.':'No movies found. Try another title.'
  if(genre.value||year.value||sort.value){
    if(rows.length) statusBox.textContent=rows.length+' of '+movies.length+' loaded movies'
    statusBox.append(' ',button('Reset filters',()=>{genre.value=year.value=sort.value='';render();(genre.offsetWidth?genre:filterBtn).focus()}))
  }
  more.hidden=page>=total || grid.getAttribute("aria-busy")==="true"
}
function feature(){
  hero.replaceChildren()
  const featured=movies.filter(m=>m.backdrop_path).slice(0,5)
  if(list!=='trending/movie/day'||!featured.length) return
  const m=featured[slide]
  const backdrop=make('img','','backdrop')
  backdrop.alt=''
  backdrop.fetchPriority='high'
  backdrop.src=pic(m.backdrop_path,'w1280')
  backdrop.onerror=()=>backdrop.remove()
  hero.append(backdrop)
  const controls=make('div','','actions')
  const play=button('Trailer',()=>details(m.id,true),'primary')
  play.prepend(icon('play'))
  const about=button('More info',()=>details(m.id))
  about.prepend(icon('info'))
  controls.append(play,about)
  const arrows=make('div','','arrows')
  arrows.append(make('span',String(slide+1).padStart(2,'0')+' / '+String(featured.length).padStart(2,'0')))
  for(const d of [-1,1]){
    const b=button(d<0?'←':'→',()=>{slide=(slide+d+featured.length)%featured.length;feature();hero.querySelector(d<0?'[aria-label="Previous feature"]':'[aria-label="Next feature"]').focus({preventScroll:true})})
    b.setAttribute('aria-label',d<0?'Previous feature':'Next feature')
    b.replaceChildren(icon(d<0?'prev':'next'))
    arrows.append(b)
  }
  const meta=make('div','','meta')
  meta.append(make('strong','★ '+rating(m)),make('span',date(m)))
  const tags=m.genre_ids?.map(id=>genres[id]).filter(Boolean).slice(0,2)
  if(tags?.length)meta.append(make('span',tags.join(' · ')))
  hero.append(make('small','Spotlight'),make('h1',m.title),meta,make('p',m.overview),controls,arrows)
}
async function load(next=1){
  request?.abort()
  const ctl=request=new AbortController()
  more.hidden=true
  if(next===1){
    movies=[];page=total=slide=0
    hero.replaceChildren()
    grid.replaceChildren(...Array.from({length:10},()=>make('div','','loading')))
    statusBox.textContent=''
    $('#suggest').replaceChildren()
    for(const b of document.querySelectorAll('[data-list]')){
      b.setAttribute('aria-pressed',b.dataset.list===list)
      if(b.dataset.list===list) $('#title').textContent=b.textContent
    }
    if(lists[list]){busy(false);movies=lists[list];render();return}
  }
  busy(true)
  const params={page:next}
  if(list==='search/movie'){
    params.query=q.value.trim()
    $('#title').textContent='Results for “'+params.query+'”'
  }
  statusBox.textContent='Loading movies…'
  try{
    const data=await api(list,params,ctl.signal)
    if(ctl.signal.aborted) return
    for(const m of data.results) if(!movies.some(x=>x.id===m.id)) movies.push(m)
    page=next;total=Math.min(500,data.total_pages)
    if(next===1){
      feature()
      if(params.query) $('#suggest').replaceChildren(...movies.slice(0,6).map(m=>new Option(m.title,m.title)))
    }
    busy(false)
    render()
  }catch{
    if(ctl.signal.aborted)return
    busy(false)
    if(next===1) grid.replaceChildren()
    statusBox.replaceChildren('Could not load movies. ',button('Retry',()=>load(next)))
  }
}
more.onclick=()=>load(page+1)
for(const b of document.querySelectorAll('[data-list]')) b.onclick=()=>{
  clearTimeout(delay)
  q.value=genre.value=year.value=sort.value=''
  filters.classList.remove('expanded')
  filterBtn.setAttribute('aria-expanded','false')
  list=b.dataset.list
  load()
}
genre.onchange=year.onchange=sort.onchange=render
q.oninput=()=>{
  clearTimeout(delay)
  request?.abort()
  busy(true)
  delay=setTimeout(()=>{
    list=q.value.trim()?'search/movie':'trending/movie/day'
    load()
  },320)
}
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
if(Speech){
  const mic=$('#mic'), voice=new Speech()
  mic.replaceChildren(icon('mic'))
  mic.hidden=false
  voice.lang='en-US'
  mic.onclick=()=>{try{voice.start();mic.disabled=true;mic.classList.add('listening')}catch{}}
  voice.onresult=e=>{q.value=e.results[0][0].transcript;q.oninput()}
  voice.onend=()=>{mic.disabled=false;mic.classList.remove('listening')}
  voice.onerror=()=>{statusBox.textContent='Voice unavailable. Type a movie title instead.'}
}
const article=$('article')
let detailRequest
let seq=0
function trailer(key){
  const frame=make('iframe')
  frame.title='YouTube trailer'
  frame.allowFullscreen=true
  frame.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(key)
  video.append(frame)
  video.showModal()
}
video.onclose=()=>video.querySelector('iframe')?.remove()
for(const d of [video,info]){
  d.querySelector('button').onclick=()=>d.close()
  d.onclick=e=>{const r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()}
}
async function details(id,play=false,push=true){
  detailRequest?.abort()
  detailRequest=new AbortController()
  const n=++seq
  if(push){
    const url=new URL(location.href)
    url.searchParams.set('movie',id)
    history.pushState({movie:id},'',url)
  }
  if(!info.open)info.showModal()
  info.scrollTop=0
  article.textContent='Loading details…'
  try{
    const m=await api('movie/'+id,{append_to_response:'videos,credits'},detailRequest.signal)
    if(seq!==n||!info.open)return
    const clip=m.videos?.results?.find(v=>v.site==='YouTube'&&v.type==='Trailer')
    const actions=make('div','','actions')
    const share=button('Share link',async()=>{
      try{await navigator.clipboard.writeText(location.origin+location.pathname+'?movie='+id);share.textContent='Copied!'}
      catch{actions.append(make('p',location.origin+location.pathname+'?movie='+id));share.disabled=true}
    })
    actions.append(share)
    if(clip) actions.append(button('Watch trailer',()=>trailer(clip.key),'primary'))
    else actions.append(make('small','Trailer unavailable'))
    article.replaceChildren(poster(m),make('h2',m.title),make('p',[date(m),m.runtime?m.runtime+' min':'','★ '+rating(m),m.status].filter(Boolean).join(' · ')),
      make('strong',m.genres.map(g=>g.name).join(' · ')),make('p',m.overview||'No synopsis available.'),
      make('p','Director · '+(m.credits?.crew?.find(c=>c.job==='Director')?.name||'Unknown')),
      make('p','Cast · '+(m.credits?.cast?.slice(0,6).map(c=>c.name).join(', ')||'Unknown')),actions)
    if(play&&clip)trailer(clip.key)
  }catch{
    if(n===seq)article.replaceChildren('Details unavailable. ',button('Retry',()=>details(id,play,false)))
  }
}
info.onclose=()=>{
  detailRequest?.abort()
  seq++
  if(history.state?.movie)history.back()
  else {
    const url=new URL(location.href)
    url.searchParams.delete('movie')
    history.replaceState(null,'',url)
  }
}
function route(){
  const id=new URLSearchParams(location.search).get('movie')
  video.close()
  if(id&&/^\d+$/.test(id))details(id,false,false)
  else info.close()
}
window.onpopstate=route
load()
route()
