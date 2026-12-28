const library = {
  sus: {
    title:'Sus i Jönköping', year:2023, disc:'01', menu:'gallery.html#sus',
    videos:{film:['Play film','1JqseVskGVhn775tvSXem1LRYqpwl4AQu']}
  },
  bike: {
    title:'Bike', year:2024, disc:'02', menu:'bike.html',
    videos:{film:['Play film','CvW_bPZ44jY'], storyboard:['Storyboard','9scQYSF13AY'], mono:['Black and white','FT3VMcTd0Ck']}
  }
};
const screenEl=document.querySelector('#screen');
const bike=location.pathname.endsWith('bike.html');
let back, current=0;
const caseArt=id=>`<span class="case ${id}"><span class="art"></span></span>`;
function shelf(){
  return `<section class="shelf">
    <div class="eyebrow">Film production</div><h1>Choose a disc</h1>
    <div class="collection">${Object.entries(library).map(([id,f])=>`
      <a class="choice" href="${f.menu}">${caseArt(id)}
      <span class="label"><strong>${f.title}</strong><time>${f.year}</time></span></a>`).join('')}
    </div></section>`;
}
function draw(){
  const hash=location.hash.slice(1);
  const id=bike?'bike':hash.startsWith('sus')?'sus':null;
  const f=library[id];
  const chapter=bike?hash:hash.split('/')[1];
  const video=f?.videos[chapter];
  back='gallery.html';
  document.title=(f?f.title:'Film Production')+' · Jose Velásquez';
  document.body.dataset.disc=id||'';
  if(!f)screenEl.innerHTML=shelf();
  else if(Array.isArray(video)){
    back=chapter==='film'?f.menu:'bike.html#extras';
    const [label,key]=video;
    const external=bike?'https://www.youtube.com/watch?v='+key:'https://drive.google.com/file/d/'+key+'/view';
    const source=bike?'https://www.youtube-nocookie.com/embed/'+key+'?autoplay=1&rel=0':'https://drive.google.com/file/d/'+key+'/preview';
    const title=f.title+(chapter==='film'?'':' · '+label);
    screenEl.innerHTML=`<section class="player">
      <div class="eyebrow">Disc ${f.disc} &nbsp; / &nbsp; ${f.year}</div><h1>${title}</h1>
      <iframe allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="${title}" src="${source}"></iframe>
      <div class="links"><a class="choice" href="${back}">← ${chapter==='film'?'Disc menu':'Special features'}</a>
      <a class="choice" target="_blank" rel="noopener" href="${external}">Open on ${bike?'YouTube':'Google Drive'} ↗</a></div></section>`;
  }else{
    const extras=bike&&chapter==='extras';
    if(extras)back=f.menu;
    const buttons=extras?
      `<a class="choice" href="#storyboard">Storyboard</a><a class="choice" href="#mono">Black and white</a><a class="choice" href="bike.html">Main menu</a>`:
      `<a class="choice" href="${bike?'#film':'#sus/film'}">Play film</a>
      ${bike?'<a class="choice" href="#extras">Special features</a>':''}
      <a class="choice" href="${bike?'gallery.html#sus':'bike.html'}">Switch disc</a>
      <a class="choice" href="gallery.html">Eject disc</a>`;
    screenEl.innerHTML=`<section class="menu"><div class="sleeve"><div class="disc"></div>${caseArt(id)}</div>
      <div><div class="eyebrow">Disc ${f.disc} &nbsp; / &nbsp; ${f.year}</div>
      <h1>${extras?'Special features':f.title}</h1>
      <nav>${buttons}</nav>
      ${extras?`<blockquote>“''''Final'''' version (hopefully we'll redo this, not happy tbh)”<cite>My original release note</cite></blockquote>`:''}</div></section>`;
  }
  current=0;
  const choices=[...screenEl.querySelectorAll('.choice')];
  choices.forEach((a,i)=>{
    a.onpointerenter=()=>select(i);
    a.onfocus=()=>select(i);
  });
  select(current);
}
function select(index){
  const choices=[...screenEl.querySelectorAll('.choice')];
  current=(index+choices.length)%choices.length;
  choices.forEach((el,i)=>el.classList.toggle('picked',i===current));
}
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='Escape'){
    if(document.body.dataset.disc)location.href=back;
    else location.href='/';
  }
  if(e.key==='Enter'&&document.activeElement===document.body)screenEl.querySelector('.picked').click();
  if(['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(e.key)){
    e.preventDefault();
    select(current+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1));
    screenEl.querySelector('.picked').focus();
  }
});
addEventListener('hashchange',draw);
draw();
