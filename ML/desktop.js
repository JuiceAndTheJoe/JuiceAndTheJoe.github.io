const $ = s => document.querySelector(s);
const desk = $('#desk'), popup = $('#popup'), menu = $('#startMenu');
const projects = [
  ['PapayAI','Whistler - Performance','High school · 2020 · Decision trees','Can nine pieces of fruit teach a computer to tell a kiwi from a grape? Try Fruktanalizator 3000.','/ML/papayAI/'],
  ['AI-Enhanced Video Compression','WME Convert a File','DM1580 · ConvLSTM','Can a model predict the next frame of a video? This notebook compares entropy and bitrate with H.264 and MPEG-4 compression.','https://colab.research.google.com/drive/1gWHGFNmds57jNgq4L-xXifgeEbRSIefz#scrollTo=XgmXkY_7Opxq'],
  ['Facial Gender Recognition','User Accounts','DM1590 · CelebA','Three experiments with the CelebA dataset cover supervised and unsupervised learning, multiple correspondence analysis and image classification using dataset labels.','https://colab.research.google.com/drive/1CtPcBIbyJnFiUkeNXZW4tNdObfZYP7gq#scrollTo=uvfHrZOaLfH1']
];
const apps = {
  ml:['Machine Learning Projects','Folder Opened'], pc:['My Computer','My Computer'],
  paint:['Juice Paint','Paint'], notes:['Read Me.txt','Notepad'], bin:['Recycle Bin','Recycle Bin (full)'],
  videos:['My Videos','My Videos','/video/gallery.html'],
  home:['Portfolio Home','Internet Explorer 6','/'], music:['My Music','My Music','/Music/music.html'],
  wiki:['WikiQuest','Internet Explorer 6','/wikiquest/'], help:['Help and Support','Help and Support'],
  display:['Display Properties','Display Properties'], clock:['Date and Time','Network Connection'],
  power:['Turn Off Computer','Power'], minAll:['Show Desktop','Desktop'],
  programs:['All Programs','Start Menu Programs'], accessories:['Accessories','Folder Closed'],
  search:['Search','Search'], refresh:['Refresh','Restart']
};
projects.forEach(([title,icon],i)=> apps['p'+i]=[title,'../XP-icons/'+icon]);
const icon = name => `<img draggable="false" alt="" src="icons/${name}.png">`;
function item(id,label) {
  const [name,img,url]=apps[id];
  const body=icon(img)+(label||name);
  return url ? `<a href="${url}">${body}</a>` : `<button data-do="${id}">${body}</button>`;
}
const items = ids => ids.map(id=>item(id)).join('');
$('#shortcuts').innerHTML=items(['pc','ml','paint','notes','bin','home']);
$('#programs').innerHTML=`<div>${items(['home','paint'])}<hr>${items(['p0','p1','p2'])}<hr>
${item('programs','All Programs &nbsp; ▶')}</div>
<div>${items(['ml','pc','music','videos','wiki'])}<hr>${items(['display','notes','help'])}</div>`;

let depth=1, active, selected=-1, view='tiles', folderMode=false;
const windows = new Map();
function activate(w) {
  active?.classList.remove('active');
  active=w;
  if(w) {
    w.hidden=false;fit(w);
    w.classList.add('active');
    w.style.zIndex=++depth;
  }
  for(const entry of windows.values()) entry.task.classList.toggle('current',entry===w);
}
function hide(w,close=false) {
  w.hidden=true;
  if(close){
    w.task.remove();
    windows.delete(w.id);
    // Keep Paint's canvas alive for this visit.
    if(w.id!=='paint') w.remove();
  }
  if(active===w) activate([...windows.values()].filter(x=>!x.hidden).sort((a,b)=>b.style.zIndex-a.style.zIndex)[0]);
}
function fit(w) {
  if(w.classList.contains("full")||innerWidth<660)return;
  const x = Math.max(0,Math.min(w.offsetLeft,desk.clientWidth-w.offsetWidth));
  const y = Math.max(0,Math.min(w.offsetTop,desk.clientHeight-w.offsetHeight));
  w.style.left=x+'px'; w.style.top=y+'px';
}
function maximize(w){
  w.classList.toggle('full');
  const b=w.querySelector('[data-do=max]');
  b.title=b.ariaLabel=w.classList.contains('full')?'Restore Down':'Maximize';
  fit(w);
}
function makeWindow(id,body,width=440,height=290){
  const [title,img]=apps[id];
  let w=document.getElementById(id);
  if(!w){
    w=document.createElement('section');
    w.id=id;
    w.className='window';
    w.setAttribute('aria-label',title);
    w.innerHTML=`<header class="title">${icon(img)}<strong>${title}</strong>
    <button data-do="min" title="Minimize" aria-label="Minimize">_</button>
    <button data-do="max" title="Maximize" aria-label="Maximize">□</button>
    <button data-do="close" title="Close" aria-label="Close">×</button></header>${body}`;
    desk.append(w);
    w.style.width=width+'px';w.style.height=height+'px';
    const offset=(windows.size%4)*19;
    w.style.left=(desk.clientWidth-w.offsetWidth)/2+offset+'px';
    w.style.top=(desk.clientHeight-w.offsetHeight)*.44+offset+'px';
    fit(w);
    w.addEventListener('pointerdown',()=>activate(w));
    w.addEventListener('focusin',()=>{if(active!==w)activate(w)});
    const bar=w.querySelector('header');
    bar.ondblclick=e=>{if(!e.target.closest('button'))maximize(w)};
    bar.onpointerdown=e=>{
      if(e.button||e.target.closest('button')||w.classList.contains('full')||innerWidth<660)return;
      bar.setPointerCapture(e.pointerId);
      const dx=e.clientX-w.offsetLeft,dy=e.clientY-w.offsetTop;
      bar.onpointermove=p=>{
        w.style.left=p.clientX-dx+'px';w.style.top=p.clientY-dy+'px';fit(w);
      };
      bar.onlostpointercapture=()=>bar.onpointermove=null;
    };
  }
  const task=document.createElement('button');
  task.innerHTML=icon(img)+`<span>${title}</span>`;
  task.title=title;
  task.onclick=()=>active===w?hide(w):activate(w);
  $('#tasks').append(task);
  w.task=task;
  windows.set(id,w);
  activate(w);
  return w;
}
window.addEventListener('resize',()=>windows.forEach(w=>{if(!w.hidden&&!w.classList.contains('full'))fit(w)}));

function explorer(){
  makeWindow('ml',`
  <div class="menubar">${['File','Edit','View','Favorites','Tools','Help'].map(t=>`<button data-do="${t}">${t}</button>`).join('')}</div>
  <div class="toolbar">${item('pc', 'Back') .replace('My Computer.png','Back.png')}
  <button data-do="forward" title="Open selected project">${icon('Forward')}</button>
  <button data-do="pc" title="Up to My Computer">${icon('Folder Opened')}</button>
  ${item('search')}<button data-do="folders">${icon('Folder View')}Folders</button>
  <button data-do="View" title="Views">${icon('Folder Closed')} ▾</button></div>
  <div class="address">Address <div>${icon('Folder Closed')}C:\\Documents and Settings\\Juice\\Machine Learning</div><button data-do="refresh">${icon('Forward')}Go</button></div>
  <div class="explore"><aside></aside><div class="files">
  <label hidden id="find">Search <input type="search" placeholder="Project or course code"></label>
  <h1>Machine Learning Projects</h1><div id="list"></div></div></div>
  <div class="status"><span id="count"></span>${icon('My Computer')}My Computer</div>`,780,540);
  $('#find input').oninput=renderFiles;
  renderFiles();
}
function renderFiles(){
  const q=$('#find input').value.toLowerCase();
  const matches=projects.map((p,i)=>p.join(' ').toLowerCase().includes(q)?i:-1).filter(i=>i>=0);
  if(!matches.includes(selected))selected=-1;
  $('#list').className=view;
  $('#list').innerHTML=matches.map(i=>{
    const [name,img,sub,desc]=projects[i];
    return `<button data-do="p${i}" class="${i===selected?'selected':''}">
    ${icon('../XP-icons/'+img)}<span><b>${name}</b><small>${sub}</small><span>${desc}</span></span></button>`;
  }).join('') || '<p>No matching projects.</p>';
  $('#count').textContent=matches.length+' object(s)';
  const group=(title,body)=>`<details open><summary>${title}</summary><div>${body}</div></details>`;
  $('#ml aside').classList.toggle('tree',folderMode);
  $('#ml aside').innerHTML=folderMode?items(['pc','ml','p0','p1','p2','bin']):group('Project Tasks',item('search','Search projects')+item('notes','Read project notes')+item('paint','Draw in Juice Paint'))+
  group('Other Places',items(['pc','home','music','videos']))+
  group('Details',selected<0?'<b>Machine Learning Projects</b><br>File Folder<br><br>Jose Velásquez':`<b>${projects[selected][0]}</b><br>${projects[selected][2]}`);
}

function showMenu(open){
  menu.hidden=!open;
  $('#start').setAttribute('aria-expanded',open);
}
function dismiss(){popup.hidden=true;showMenu(false)}
function options(html,x,y){
  popup.innerHTML=html;popup.hidden=false;
  popup.style.left=Math.max(0,Math.min(x,innerWidth-popup.offsetWidth))+'px';
  popup.style.top=Math.max(0,Math.min(y,desk.clientHeight-popup.offsetHeight))+'px';
}
function command(cmd,b){
  const w=b.closest('.window')||active;
  const r=b.getBoundingClientRect();
  const pick=selected<0?0:selected;
  const menus={
    File:item('p'+pick,'Open project')+'<hr><button data-do="close">Close</button>',
    Edit:item('search','Find…')+item('refresh','Clear search'),
    View:'<button data-do="tiles">Tiles</button><button data-do="list">List</button>'+item('refresh'),
    Favorites:items(['home','wiki','music','videos']),Tools:items(['paint','display']),Help:items(['help','notes']),
    programs:items(['accessories','ml','wiki','music','videos','home']),accessories:items(['paint','notes','display'])
  };
  if(menus[cmd])return options(menus[cmd],r.left,r.bottom);
  dismiss();
  if(windows.has(cmd)){activate(windows.get(cmd));return}
  if(/^p\d$/.test(cmd)){
    selected=+cmd[1];
    if($('#ml'))renderFiles();
    const [title,img,sub,desc,url]=projects[selected];
    makeWindow(cmd,`<div class="dialog"><h2>${icon('../XP-icons/'+img)}${title}</h2><hr>
    <b>${sub}</b><p>${desc}</p><a class="standard" href="${url}" target="_blank" rel="noopener">${selected?'Open in Google Colab':'Open PapayAI'} ↗</a></div>`,450,280);
    return;
  }
  switch(cmd){
    case 'ml': explorer();break;
    case 'min':hide(w);break;
    case 'close':hide(w,true);break;
    case 'max':maximize(w);break;
    case 'minAll':windows.forEach(win=>win.hidden=true);activate();break;
    case 'paint': {
      const win=makeWindow('paint',paintMarkup,810,580);
      if(!win.ready){initPaint(win);win.ready=true}
      break;
    }
    case 'pc':makeWindow(cmd,`<div class="computer"><h1>Files Stored on This Computer</h1>${items(['ml','notes','music','videos'])}<h1>Programs</h1>${items(['paint','wiki','home'])}</div>`,575,360);break;
    case 'bin':makeWindow(cmd,'<div class="computer"><h1>Recycle Bin</h1><p>overfitting_final_FINAL_v7.ipynb</p><p>accuracy_100_percent_on_training_data.png</p><p>my_sleep_schedule.txt</p></div><div class="status">3 imaginary files</div>');break;
    case 'notes':makeWindow(cmd,`<div class="paper">Machine Learning Projects — Jose Velásquez

DM1580 / Video compression
What if we only stored the difference between the frame we predicted and the one we actually got?

DM1590 / CelebA
Three ways of working with the same data, from attribute tables to the pixels themselves.

PapayAI
My 2020 fruit classifier. Nine examples. Three fruits. Zero papayas.

P.S. Start → All Programs → Accessories → Juice Paint.</div>`,510,365);break;
    case 'display':makeWindow(cmd,`<div class="dialog"><h2>Desktop background</h2>${['Hills','Classic blue','Teal'].map((name,i)=>`<button class="standard" data-wall="${i}">${name}</button>`).join('')}</div>`,380,165);break;
    case 'power':makeWindow(cmd,`<div class="dialog"><h2>Leave the computer?</h2><p>Save your drawing first. Leaving this page ends your session.</p><a href="/" class="standard">Return home</a> <button class="standard" data-do="close">Cancel</button></div>`,390,200);break;
    case 'clock':makeWindow(cmd,`<div class="dialog"><h2>${new Date().toLocaleDateString(undefined,{dateStyle:'full'})}</h2>${Intl.DateTimeFormat().resolvedOptions().timeZone}</div>`,370,158);break;
    case 'help':makeWindow(cmd,`<div class="dialog"><h2>${icon('Help and Support')}Help and Support</h2>Click a project to inspect it. Drag a blue title bar to move a window, or double-click it to maximize. Use the taskbar to restore minimized windows.<p>In Paint, try R G B Y S for colors, E for eraser, 1–3 for sizes and X to clear. Ctrl+Z undoes a stroke.</p><a href="/about.html">About this portfolio and icon credits</a></div>`);break;
    case 'forward':command('p'+pick,b);break;
    case 'folders':folderMode=!folderMode;renderFiles();break;
    case 'tiles':case 'list':view=cmd;renderFiles();break;
    case 'search':if(!$('#ml'))explorer();activate($('#ml'));$('#find').hidden=false;$('#find input').focus();break;
    case 'refresh':if($('#ml')){$('#find').hidden=true;$('#find input').value='';selected=-1;renderFiles()}break;
  }
}
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('#popup'))popup.hidden=true;
  if(!e.target.closest('#popup,#startMenu,#start'))showMenu(false);
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.id==='start'){popup.hidden=true;showMenu(menu.hidden)}
  if(b.dataset.do)command(b.dataset.do,b);
  if(b.dataset.wall)desk.style.background=['',' #3a6ea5','#008080'][b.dataset.wall];
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')dismiss();
  if(e.ctrlKey&&e.key==='Escape'){e.preventDefault();showMenu(true)}
});
desk.oncontextmenu=e=>{
  const project=e.target.closest('#list button');
  if(e.target!==desk&&!project)return;
  e.preventDefault();dismiss();
  options(project?item(project.dataset.do,'Open project details'):items(['ml','paint','display']),e.clientX,e.clientY);
};
function tick(){
  const now=new Date();
  $('time').textContent=now.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
  $('#tray').title=now.toDateString();
}
tick();setInterval(tick,10000);
explorer();


