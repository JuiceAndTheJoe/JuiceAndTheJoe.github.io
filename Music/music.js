const songs = [
  ["Have I Told You Lately","english","Have I told you lately.mp3",241.61,-1],
  ["Como te olvido","latin","Como te olvido.mp3",281.42,1],
  ["Como te olvido (Instrumental)","latin","Como te olvido fondo.mp3",282.73,7],
  ["Penas de un soldado","latin","Penas de un soldado.mp3",239.17,6],
  ["Realizame mis sueños","latin","Realizame mis sueños.mp3",292.38,0],
  ["Welcome to Dirt / Amor Libre","latin","welcome to dirt - amor libre.mp3",233.93,4],
  ["Vi som älskat förut","swedish","vi som älskat förut.mp3",270,2],
  ["Älskat förut","swedish","alskat forut.mp3",270,8],
  ["Inkomplett","swedish","inkomplett.mp3",64.26,3],
  ["Tillsammans igen","swedish","Tillsammans igen.mp3",212.21,4],
  ["Gasque of It","english","gasque of it.mp3",58,5],
  ["I'm So Lonesome I Could Cry","english","im so lonesome.mp3",188.55,0],
  ["In the Stars","english","in the stars.mp3",217.22,8],
  ["Leif Erikson","english","Leif Erikson.mp3",233.61,2],
  ["Nobody Home","english","Nobody Home.mp3",190.19,3],
  ["Stuck on You","english","Stuck on you.mp3",190,1],
  ["Tomorrow Night","english","tomorrow night.mp3",189.34,6],
  ["In the Stars (Chorus)","fragment","chorus.mp3",42.53,7],
  ["Guitar Experiment 1","fragment","guit_1.mp3",12,0],
  ["Guitar Experiment 2","fragment","guit_2.mp3",12,5],
  ["Guitar Experiment 3","fragment","guit_3.mp3",12,7]
].map(([title,genre,file,time,art],id)=>({title,genre,file,time,art,id}));
const $=id=>document.getElementById(id);
const audio=document.querySelector('audio');
const dialog=document.querySelector('dialog');
const groups={
  all:['Covers',-1,'#844428'],liked:['Liked Songs',-2,'#483696'],
  latin:['Latin',6,'#a24e37'],swedish:['Swedish',2,'#41576b'],
  english:['English',3,'#812f41'],fragment:['Fragments',5,'#59356c']
};
let likes=new Set();
try{likes=new Set(JSON.parse(localStorage.getItem('juice-likes')||'[]'))}catch{}
let originalOrder=songs.map(s=>s.id);
let group='all',current=0,shuffle=false,queue=songs.map(s=>s.id),visible=[];
const icon=name=>`<i class="fas fa-${name}"></i>`;
const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
function art(i){
  if(i===-1)return '<img class="art" src="tracks/covers/lately.png" alt="This Christmas cover artwork">';
  if(i===-2)return '<span class="art heart">♥</span>';
  return `<span class="art sleeve" style="background-position:${i%3*50}% ${Math.floor(i/3)*50}%"></span>`;
}
const matches=(s,g)=>g==='all'||s.genre===g||(g==='liked'&&likes.has(s.file));
const heart=s=>likes.has(s.file)?icon('heart'):'<i class="far fa-heart"></i>';
function rows(){
  const query=$('query').value.toLowerCase().trim();
  visible=songs.filter(s=>matches(s,group)&&s.title.toLowerCase().includes(query));
  if($('sort').value==='title')visible.sort((a,b)=>a.title.localeCompare(b.title));
  if($('sort').value==='time')visible.sort((a,b)=>a.time-b.time);
  $('songs').innerHTML=visible.map((s,i)=>`<div class="row" data-id="${s.id}">
    <button data-song="${s.id}" aria-label="Play ${s.title}"><span class="number">${i+1}</span>${art(s.art)}<span class="names"><strong>${s.title}</strong><small>Jose Velásquez</small></span></button>
    <span class="genre">${groups[s.genre][0]}</span>
    <button class="like" data-like="${s.id}" aria-label="Like ${s.title}" aria-pressed="${likes.has(s.file)}">${heart(s)}</button>
    <span class="length">${clock(s.time)}</span></div>`).join('')||
    `<p>${query?'No tracks found. Try another title.':'Tap a heart to save a song on this device.'}</p>`;
  $('start').disabled=!visible.length;
  sync();
}
function library(){
  for(const id of ['library','filters']){
    $(id).innerHTML=Object.entries(groups).map(([key,[title,num]])=>{
      const count=songs.filter(s=>matches(s,key)).length;
      return `<button data-group="${key}" class="${group===key?'selected':''}">${id==='library'?art(num):''}<span>${title}${id==='library'?`<small>Playlist • ${count} song${count===1?'':'s'}</small>`:''}</span></button>`;
    }).join('');
  }
  const [name,cover,tint]=groups[group];
  const list=songs.filter(s=>matches(s,group));
  const minutes=Math.floor(list.reduce((t,s)=>t+s.time,0)/60);
  $('title').textContent=name;
  $('cover').innerHTML=art(cover);
  $('description').textContent=group==='liked'?'Saved on this device.':'Guitar covers & recordings from my Cakewalk sessions.';
  $('stats').textContent=' • '+list.length+' song'+(list.length===1?'':'s')+' • '+(minutes>=60?Math.floor(minutes/60)+' hr ':'')+minutes%60+' min';
  document.querySelector('main').style.setProperty('--tint',tint);
  rows();
}
function like(id){
  const key=songs[id].file;
  if(likes.has(key))likes.delete(key);else likes.add(key);
  try{localStorage.setItem('juice-likes',JSON.stringify([...likes]))}catch{}
  library();
}
function sync(){
  const s=songs[current],on=!audio.paused;
  for(const id of ['toggle','dialog-play','start']){
    const playing=on&&(id!=='start'||visible.includes(s));
    $(id).innerHTML=icon(playing?'pause':'play');
    $(id).ariaLabel=playing?'Pause':'Play';
  }
  for(const b of document.querySelectorAll('[data-shuffle]'))b.setAttribute('aria-pressed',shuffle);
  $('repeat').setAttribute('aria-pressed',audio.loop);
  for(const id of ['like','save']){
    $(id).innerHTML=heart(s);
    $(id).setAttribute('aria-pressed',likes.has(s.file));
    $(id).title=(likes.has(s.file)?'Unlike ':'Like ')+s.title;
  }
  for(const row of document.querySelectorAll('.row')){
    const active=+row.dataset.id===current&&!!audio.src;
    row.classList.toggle('active',active);
    row.classList.toggle('playing',active&&on);
    row.querySelector('[data-song]').ariaLabel=(active&&on?'Pause ':'Play ')+songs[row.dataset.id].title;
  }
}
function now(){
  const s=songs[current];
  $('current').innerHTML=art(s.art)+`<span class="names"><strong>${s.title}</strong><small>Jose Velásquez</small></span>`;
  $('large').innerHTML=art(s.art);
  $('playing').textContent=s.title;
  $('duration').textContent=clock(s.time);
  $('elapsed').textContent='0:00';
  range($('seek'),0);
  sync();
}
function randomize(list){
  for(let i=list.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [list[i],list[j]]=[list[j],list[i]];
  }
  return list;
}
// The local Python preview server doesn't serve byte ranges. A local
// object URL makes the whole track seekable there, including on replay.
let request=0,blobURL,loading=false;
async function loadTrack(id){
  const token=++request;
  loading=true;
  audio.pause();
  current=id;
  now();
  let src='tracks/'+encodeURIComponent(songs[id].file);
  if(['localhost','127.0.0.1'].includes(location.hostname)){
    const response=await fetch(src);
    const file=await response.blob();
    if(token!==request)return false;
    if(blobURL)URL.revokeObjectURL(blobURL);
    if(response.ok)src=blobURL=URL.createObjectURL(file);
  }
  audio.src=src;
  loading=false;
  return true;
}
async function play(id=current){
  $('error').hidden=true;
  try{
    if((loading||id!==current||!audio.src)&&!await loadTrack(id))return;
    await audio.play();
  }catch(e){
    loading=false;
    if(e.name==='AbortError')return;
    $('error').textContent='Could not play '+songs[id].title+'. Try another track.';
    $('error').hidden=false;
    sync();
  }
}
function toggle(){if(audio.paused)play();else audio.pause()}
function selectSong(id){
  originalOrder=visible.map(s=>s.id);
  queue=[...originalOrder];
  if(shuffle)queue=[id,...randomize(queue.filter(n=>n!==id))];
  if(id===current&&!audio.paused)audio.pause();else play(id);
}
function move(step){
  play(queue[(queue.indexOf(current)+step+queue.length)%queue.length]);
}
function flipShuffle(){
  shuffle=!shuffle;
  if(shuffle)queue=[current,...randomize(queue.filter(n=>n!==current))];
  else queue=[...originalOrder];
  sync();
}
function range(input,n){
  input.value=n;
  input.style.setProperty('--pos',input.value/input.max*100+'%');
}
function volume(){
  range($('volume'),audio.muted?0:audio.volume*100);
  $('mute').innerHTML=icon(audio.muted||!audio.volume?'volume-mute':'volume-up');
  $('mute').ariaLabel=audio.muted?'Unmute':'Mute';
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b?.dataset.group){
    group=b.dataset.group;$('query').value='';
    library();document.querySelector('main').scrollTop=0;return;
  }
  if(b?.hasAttribute('data-shuffle'))flipShuffle();
  if(b?.dataset.like)return like(+b.dataset.like);
  const row=e.target.closest('.row');
  if(row)selectSong(+row.dataset.id);
});
$('query').oninput=()=>{rows();document.querySelector('main').scrollTop=0};
$('sort').onchange=rows;
$('start').onclick=()=>selectSong(audio.src&&visible.includes(songs[current])?current:visible[shuffle?Math.floor(Math.random()*visible.length):0].id);
$('like').onclick=$('save').onclick=()=>like(current);
$('prev').onclick=()=>move(-1);
$('next').onclick=()=>move(1);
$('toggle').onclick=$('dialog-play').onclick=toggle;
$('repeat').onclick=()=>{audio.loop=!audio.loop;sync()};
audio.onplay=audio.onpause=sync;
audio.onended=()=>move(1);
audio.ontimeupdate=()=>{
  $('elapsed').textContent=clock(audio.currentTime);
  range($('seek'),1000*audio.currentTime/(audio.duration||songs[current].time));
};
$('seek').oninput=async e=>{
  const pos=e.target.value;
  if((loading||!audio.src)&&!await loadTrack(current))return;
  e.target.value=pos;
  audio.currentTime=e.target.value/1000*(audio.duration||songs[current].time);
  range(e.target,e.target.value);
};
$('volume').oninput=e=>{audio.muted=false;audio.volume=e.target.value/100;volume()};
$('mute').onclick=()=>{audio.muted=!audio.muted;volume()};
$('current').onclick=$('panel').onclick=()=>dialog.showModal();
$('close').onclick=()=>dialog.close();
$('released').onclick=()=>$('releases').scrollIntoView();
$('load-releases').onclick=()=>{
  audio.pause();
  $('load-releases').hidden=true;
  for(const id of [1680362358,1680371169,1680366543]){
    const frame=document.createElement('iframe');
    frame.title='SoundCloud release '+id;
    frame.src='https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/tracks/'+id+'&color=%231DB954&auto_play=false&hide_related=true&show_user=true';
    $('releases').append(frame);
  }
  $('releases').scrollIntoView();
};
document.addEventListener('keydown',e=>{
  if(e.target.matches('input,select')||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();toggle()}
  if(['ArrowRight','ArrowLeft'].includes(e.code)){
    const direction=e.code==='ArrowRight'?1:-1;
    if(e.shiftKey)move(direction);else if(audio.src)audio.currentTime+=direction*10;
  }
  if(e.code==='KeyS')flipShuffle();
  if(e.code==='KeyR')$('repeat').click();
  if(e.code==='KeyM')$('mute').click();
});
audio.volume=.8;volume();library();now();


