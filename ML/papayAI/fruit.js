const $=id=>document.getElementById(id);
const skin=['hairy','smooth'],color={7:'brown',8:'purple',9:'green'};
let training,tests,model;
function impurity(rows){
  const count={};
  for(const row of rows)count[row[3]]=(count[row[3]]||0)+1;
  return rows.length-Object.values(count).reduce((sum,n)=>sum+n*n,0)/rows.length;
}
function train(rows,order){
  let score=impurity(rows),best;
  for(const key of order){
    const values=[...new Set(rows.map(r=>r[key]))].sort((a,b)=>a-b);
    for(let i=1;i<values.length;i++){
      const cut=(values[i-1]+values[i])/2;
      const left=rows.filter(r=>r[key]<=cut),right=rows.filter(r=>r[key]>cut);
      const next=impurity(left)+impurity(right);
      if(next<score-1e-9){score=next;best={key,cut,left,right}}
    }
  }
  if(!best)return rows[0][3];
  const {key,cut,left,right}=best;
  return {key,cut,left:train(left,order),right:train(right,order)};
}
function question(node){
  if(node.key==='0')return 'Does it weigh '+node.cut+' g or less?';
  if(node.key==='1')return 'Hairy skin?';
  return node.cut===7.5?'Brown skin?':'Brown or purple skin?';
}
function describe(node,pad=''){
  if(typeof node==='string')return node;
  return question(node)+'\n'+pad+'  Yes → '+describe(node.left,pad+'  ')+'\n'+pad+'  No  → '+describe(node.right,pad+'  ');
}
function predict(row,node=model){
  const path=[];
  while(typeof node!=='string'){
    const yes=row[node.key]<=node.cut;
    path.push(question(node)+(yes?' Yes':' No'));
    node=yes?node.left:node.right;
  }
  return {label:node,path:path.join(' → ')};
}
function illustrate(weight,texture,hue){
  const fill={7:'#ae6529',8:'#8346c3',9:'#67af27'}[hue];
  const size=.41+.59*Math.pow(weight/2500,.27);
  let fuzz='';
  if(!texture)for(let i=0;i<56;i++){
    fuzz+=`<path transform="rotate(${i*360/56})" d="M0 -48l-3 -8" stroke="#382326" stroke-width="2"/>`;
  }
  $('fruit').innerHTML=`<g transform="translate(120 ${134-52*size}) scale(${size})">
    <path d="M0 -44Q0 -62 12 -69" stroke="#503315" fill="none" stroke-width="6"/>
    <path d="M4 -57Q-5 -80 -34 -71Q-24 -49 4 -57" fill="#6ba324" stroke="#233d17" stroke-width="3"/>
    <circle r="50" fill="${fill}" stroke="#342932" stroke-width="4"/>${fuzz}
    <path d="M-39 22Q14 53 44 -12Q47 27 16 42Q-19 53 -39 22" fill="#381532" opacity=".22"/>
    <path d="M-34 -21Q-29 -31 -18 -33" stroke="white" opacity=".65" stroke-width="8" fill="none" stroke-linecap="round"/>
    <g fill="#282232"><ellipse cx="-15" rx="4" ry="7"/><ellipse cx="15" rx="4" ry="7"/></g>
    <path d="M-6 10Q0 18 6 10" fill="none" stroke="#282232" stroke-width="3"/></g>`;
}
function update(){
  const row=['weight','skin','color'].map(id=>Number($(id).value));
  if(!$('weight').checkValidity()||!row[0]){
    $('grams').textContent='—';$('result').textContent='ERROR';
    $('path').textContent='Enter a whole number from 1 to 2500 grams.';return;
  }
  $('slider').value=row[0];
  $('grams').textContent=row[0];
  illustrate(...row);
  if(!model)return;
  const answer=predict(row);
  $('result').textContent=answer.label.toUpperCase();
  $('path').textContent=answer.path+' → '+answer.label;
}
function report(){
  $('report').hidden=false;
  $('report').textContent=tests.map(r=>r[0]+' g, '+skin[r[1]]+', '+color[r[2]]+' → '+predict(r).label).join('\n');
}
function fit(){
  model=train(training,$('order').value);
  $('tree').textContent=describe(model);
  $('state').textContent=training.length+' examples · Ready';
  if(!$('report').hidden)report();
  update();
}
async function load(file){
  const res=await fetch(file);
  if(!res.ok)throw Error(file);
  return (await res.text()).trim().split(/\r?\n/);
}
async function start(){
  update();
  const [features,labels,data]=await Promise.all(['features.txt','labels.txt','data.txt'].map(load));
  const parse=line=>line.trim().split(/\s+/).map(Number);
  training=features.map((line,i)=>[...parse(line),labels[i].trim()]);
  tests=data.map(parse);
  const table=$('examples');
  for(const [w,s,c,label] of training){
    const row=table.insertRow();
    for(const value of [w+' g',skin[s],color[c],label])row.insertCell().textContent=value;
  }
  setupExperiments();
  $('order').onchange=fit;
  $('batch').onclick=report;
  fit();
}
$('slider').oninput=()=>{$('weight').value=$('slider').value;update()};
for(const id of ['weight','skin','color'])$(id).oninput=update;
for(const b of document.querySelectorAll('[data-preset]'))b.onclick=()=>{
  [$('weight').value,$('skin').value,$('color').value]=b.dataset.preset.split(',');
  update();
};
start().catch(()=>{$('state').textContent='Data unavailable';$('result').textContent='OFFLINE';$('path').textContent='Open this page through localhost or the portfolio website to load the training files.'});


// Opening an anchor on a closed <details> alone only targets its summary.
function revealLab(){
  const lab=$('lab');
  lab.open=true;
  lab.querySelector('summary').focus({preventScroll:true});
  lab.scrollIntoView({block:'start'});
}
document.querySelector('a[href="#lab"]').addEventListener('click',revealLab);
window.addEventListener('hashchange',()=>{
  if(location.hash==='#lab')revealLab();
});
if(location.hash==='#lab')revealLab();
function setupExperiments(){
  const trees=[['Weight','012'],['Color','210'],['Skin','120']].map(([name,order])=>{
    const tree=train(training,order);
    const score=training.filter(row=>predict(row,tree).label===row[3]).length;
    return {name,tree,score};
  });
  const byWeight=trees[0].tree;
  for(const label of ['grape','kiwi','watermelon']){
    const weights=training.filter(row=>row[3]===label).map(row=>row[0]).sort((a,b)=>a-b);
    const card=document.createElement('div');
    card.textContent=label;
    const values=document.createElement('strong');
    values.textContent=weights.join(' · ')+' g';
    card.append(values);$('cards').append(card);
  }
  function boundary(grams){
    const answer=predict([grams,1,8],byWeight);
    $('boundary').textContent=grams+' g → '+answer.label.toUpperCase()+'\n'+answer.path;
    for(const b of document.querySelectorAll('[data-grams]'))b.setAttribute('aria-pressed',+b.dataset.grams===grams);
  }
  function compare(input){
    const row=input.split(',').map(Number);
    $('caseName').textContent=row[0]+' g · '+skin[row[1]]+' · '+color[row[2]];
    $('votes').replaceChildren();
    const guesses=new Set();
    for(const {name,tree,score} of trees){
      const guess=predict(row,tree).label;
      guesses.add(guess);
      const tr=$('votes').insertRow();
      for(const value of [name,score+' / '+training.length,guess])tr.insertCell().textContent=value;
    }
    $('verdict').textContent=guesses.size===1?
      'Everyone agrees. This exact kiwi was in the training file. Now try Chaos!':
      'Weight says watermelon because it’s heavy. Color says grape because it’s purple. Skin says kiwi because it’s hairy. Each tree found a different shortcut.';
    for(const b of document.querySelectorAll('[data-case]'))b.setAttribute('aria-pressed',b.dataset.case===input);
  }
  for(const b of document.querySelectorAll('[data-grams]'))b.onclick=()=>boundary(+b.dataset.grams);
  for(const b of document.querySelectorAll('[data-case]'))b.onclick=()=>compare(b.dataset.case);
  boundary(36);
  compare('70,0,7');
}
