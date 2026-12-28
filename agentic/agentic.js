const $ = selector => document.querySelector(selector);
const projects = [...document.querySelectorAll('.project')].map(element => ({
  element,
  name:element.querySelector('.proj-name').textContent,
  state:element.querySelector('.badge').textContent,
  summary:element.querySelector('summary')
}));
const cmd = $('#cmd');
const output = $('#output');
const historyList=[];
let position=0;
let selected=projects[0];
let visible=projects;
const filters=[...document.querySelectorAll('[data-filter]')];

function closeResult(){
  output.hidden=true;
}
function showResult(text){
  output.querySelector('pre').textContent=text;
  output.hidden=false;
  output.scrollTop=0;
  output.scrollIntoView({block:"nearest"});
}
function select(project,focus=false){
  closeResult();
  selected=project;
  for(const p of projects)p.element.open=p===project;
  $('#status').textContent=visible.length+' projects / '+project.name;
  if(focus)project.summary.focus();
  if(document.body.classList.contains("ready") && innerWidth<=780){
    project.element.scrollIntoView({block:"nearest"});
  }
}
function filter(key){
  visible=projects.filter(p=>key==='all'||p.state===key);
  for(const p of projects)p.element.hidden=!visible.includes(p);
  for(const b of filters)b.setAttribute('aria-pressed',b.dataset.filter===key);
  select(visible.includes(selected)?selected:visible[0]);
}
for(const b of filters){
  const key=b.dataset.filter;
  b.textContent+=' '+projects.filter(p=>key==='all'||p.state===key).length;
  b.onclick=()=>filter(key);
}
for(const p of projects){
  p.summary.onclick=e=>{e.preventDefault();select(p)};
  p.summary.onkeydown=e=>{
    if(!['ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    const next=visible.indexOf(p)+(e.key==='ArrowDown'?1:-1);
    select(visible[(next+visible.length)%visible.length],true);
  };
}
const help=[
  'Available commands',
  '',
  'ls [live|wip]     Filter projects',
  'open <name>       Read project notes',
  'cat <name>/README.md',
  'random            Surprise me',
  'whoami            Meet Jose',
  'history           Recent commands',
  'clear             Close this output',
  'exit              Back to homepage',
  '',
  'Tab completes a project name. ↑ ↓ recall commands.',
  'This is a simulated shell running in your browser.'
].join('\n');
function run(value){
  const line=value.trim().toLowerCase();
  cmd.value='';
  if(!line)return;
  historyList.push(line);
  position=historyList.length;
  const [verb,arg='']=line.split(/\s+/);
  if(['ls','claude --list-projects','ls all','ls live','ls wip'].includes(line)){
    filter(verb==='ls'&&arg?arg:'all');
  }else if(line==='clear'||line==='reset'){
    filter('all');
  }else if(line==='random'){
    const pool=visible.filter(p=>p!==selected);
    select(pool[Math.floor(Math.random()*pool.length)]||selected);
  }else if(line==='help'||line==='?'){
    showResult(help);
  }else if(line==='history'){
    showResult(historyList.map((item,i)=>(i+1)+'  '+item).slice(-12).join('\n'));
  }else if(line==='whoami'||line==='sudo hire jose'){
    showResult('Jose Velásquez (Juice)\n\nMedia Technology Engineering at KTH.\nCurrently on exchange at UPV.\n\nMy first AI project classified nine pieces of fruit.\nNow I build things with Claude Code, from live streaming tools to a fantasy inn.\n\n');
    const link=document.createElement('a');
    link.href='https://www.linkedin.com/in/jwevc/';
    link.textContent='Find me on LinkedIn ↗';
    output.querySelector('pre').append(link);
  }else if(line==='exit'||line==='cd ..')location.href='/';
  else{
    const name=(['open','cat','cd'].includes(verb)?arg:line).replace(/^\.\//,'').replace(/\/(readme\.md)?$/,'');
    const match=projects.find(p=>p.name===name);
    if(match){
      if(!visible.includes(match))filter('all');
      select(match);
    }else showResult('Command or project not found: '+line+'\n\nTry “help” or “open openevents”.');
  }
}
$('form').onsubmit=e=>{e.preventDefault();run(cmd.value)};
cmd.onkeydown=e=>{
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){
    e.preventDefault();
    position=Math.max(0,Math.min(historyList.length,position+(e.key==='ArrowUp'?-1:1)));
    cmd.value=historyList[position]||'';
  }
  if(e.key==='Tab'&&!e.shiftKey&&cmd.value){
    const words=cmd.value.toLowerCase().split(' ');
    const prefix=words.pop();
    const matches=projects.filter(p=>p.name.startsWith(prefix));
    if(matches.length===1&&prefix!==matches[0].name){
      e.preventDefault();
      cmd.value=[...words,matches[0].name].join(' ');
    }
  }
};
for(const b of document.querySelectorAll('[data-run]'))b.onclick=()=>run(b.dataset.run);
$('#close').onclick=closeResult;
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')closeResult();
  if(e.key==='/'&&e.target!==cmd&&!e.ctrlKey&&!e.metaKey){e.preventDefault();cmd.focus()}
});
$('form').hidden=$('footer').hidden=false;
filter('all');
document.body.classList.add('ready');
