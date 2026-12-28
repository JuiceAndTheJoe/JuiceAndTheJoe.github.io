const bucketIcon='<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path d="M2 12 11 3l9 9-9 9Z" fill="#abc7dd" stroke="#111" stroke-width="1.5"/><path d="M3 12h16l-8 8Z" fill="#175ae0"/><path d="M10 11 6 3Q6 0 9 2l4 4" stroke="#222" fill="none" stroke-width="1.6"/><path d="M20 14q-6 8 0 8t0-8" fill="#1351c3"/></svg>';
const tools = {'Paint bucket':bucketIcon,Text:'A',Pencil:'✎',Brush:'🖌︎',Eraser:'▱',Spray:'⁙',Line:'╱',Rectangle:'□',Ellipse:'○',Eyedropper:'⚗︎'};
const colors='000000 808080 800000 808000 008000 008080 000080 800080 808040 004040 0080ff 004080 4000ff 804000 ffffff c0c0c0 ff0000 ffff00 00ff00 00ffff 0000ff ff00ff ffff80 00ff80 80ffff 8080ff ff0080 ff8040'.split(' ');
const paintMarkup=`<div class="menubar">
<button id="newArt">New</button><button id="saveArt">${icon('Floppy Disk')}Save PNG</button>
<button id="undo">Undo</button><button id="redo">Redo</button><button data-do="help">Help</button></div>
<div class="paintOptions">
<label>Zoom <select id="zoom"><option value="">Fit</option><option>100%</option><option>200%</option><option>400%</option></select></label>
<label id="shapeOptions" hidden>Shape <select id="shape"><option>Outline</option><option>Solid</option><option>Outline + fill</option></select></label>
<label id="fillOptions" hidden>Tolerance <input id="tolerance" type="range" min="0" max="100" value="12"><output id="level">12</output></label>
<label id="textOptions" hidden><input id="words" maxlength="120" placeholder="Type, then click canvas" aria-label="Text to place"><select id="fontSize" aria-label="Text size"><option>16</option><option selected>32</option><option>48</option><option>72</option></select></label>
</div>
<div class="studio"><div class="tools">${Object.entries(tools).map(([name,symbol])=>`<button data-tool="${name}" title="${name}" aria-label="${name}">${symbol}</button>`).join('')}
<select id="size" aria-label="Brush size">${[1,3,6,12,24,40].map(n=>`<option value="${n}">${n} px</option>`).join('')}</select></div>
<div class="board"><canvas width="960" height="600" aria-label="Drawing area"></canvas></div></div>
<div class="palette"><section class="swatches"><input id="paper" type="color" value="#ffffff" title="Background / right mouse button" aria-label="Background color"><input id="ink" type="color" title="Foreground / left mouse button" aria-label="Foreground color"></section><button id="swap" title="Swap colors" aria-label="Swap colors">⇄</button><div>${colors.map(c=>`<button data-color="#${c}" style="background:#${c}" title="#${c}" aria-label="Color ${c}"></button>`).join('')}</div></div>
<div class="status"><span id="toolName"></span><output id="coords"></output>960 × 600</div>`;

// Mark pixels as they enter the queue so even a full canvas fits in one buffer.
function floodFill(image,x,y,hex,tolerance){
  const {width,height,data}=image;
  const start=Math.floor(y)*width+Math.floor(x);
  const target=data.slice(start*4,start*4+3);
  const rgb=hex.slice(1).match(/../g).map(channel=>parseInt(channel,16));
  if(rgb.every((value,i)=>value===target[i]))return false;
  const queue=new Int32Array(width*height);
  const visited=new Uint8Array(queue.length);
  let head=0,tail=0;
  function enqueue(p){
    if(visited[p])return;
    visited[p]=1;
    const i=p*4;
    for(let k=0;k<3;k++)if(Math.abs(data[i+k]-target[k])>tolerance)return;
    data.set(rgb,i);
    queue[tail++]=p;
  }
  enqueue(start);
  while(head<tail){
    const p=queue[head++];
    if(p%width)enqueue(p-1);
    if(p%width<width-1)enqueue(p+1);
    if(p>=width)enqueue(p-width);
    if(p<queue.length-width)enqueue(p+width);
  }
  return true;
}

function initPaint(win){
  const canvas=win.querySelector('canvas'), ctx=canvas.getContext('2d',{willReadFrequently:true});
  const ink=$('#ink'),size=$('#size');
  const paper=$('#paper');
  let tool,origin,last,before,pointer,stroke,secondary;
  $('#zoom').onchange=e=>{
    canvas.style.width=e.target.value?canvas.width*parseInt(e.target.value)/100+'px':'';
  };
  $('#tolerance').oninput=e=>$('#level').value=e.target.value;
  $('#swap').onclick=()=>{[ink.value,paper.value]=[paper.value,ink.value]};
  win.querySelector('.palette').oncontextmenu=e=>{
    if(e.target.dataset.color){e.preventDefault();paper.value=e.target.dataset.color}
  };
  const undo=[],redo=[];
  const snap=()=>ctx.getImageData(0,0,canvas.width,canvas.height);
  const restore=img=>ctx.putImageData(img,0,0);
  function historyState(){
    $('#undo').disabled=!undo.length;
    $('#redo').disabled=!redo.length;
  }
  function record(img){
    undo.push(img);
    if(undo.length>16)undo.shift();
    redo.length=0;historyState();
  }
  function step(from,to){
    if(!from.length||origin)return;
    to.push(snap());restore(from.pop());historyState();
  }
  function blank(){ctx.fillStyle=paper.value;ctx.fillRect(0,0,960,600)}
  function choose(name){
    tool=name;
    $('#shapeOptions').hidden=!['Rectangle','Ellipse'].includes(tool);
    $('#fillOptions').hidden=tool!=='Paint bucket';
    $('#textOptions').hidden=tool!=='Text';
    if(tool==='Text')$('#words').focus();
    canvas.style.cursor=tool==='Text'?'text':'crosshair';
    for(const b of win.querySelectorAll('[data-tool]'))b.setAttribute('aria-pressed',b.dataset.tool===tool);
    $('#toolName').textContent=name+'  |  '+(name==='Paint bucket'?'Click a connected area':name==='Text'?'Click to place text':'Ctrl+Z to undo');
  }
  blank();historyState();choose('Brush');size.value='6';
  win.addEventListener('click',e=>{
    const b=e.target.closest('[data-tool]');if(b)choose(b.dataset.tool);
    if(e.target.dataset.color){ink.value=e.target.dataset.color;if(tool==='Eraser')choose('Brush')}
  });
  $('#undo').onclick=()=>step(undo,redo);
  $('#redo').onclick=()=>step(redo,undo);
  $('#newArt').onclick=()=>{record(snap());blank()};
  $('#saveArt').onclick=()=>{
    const a=document.createElement('a');
    a.download='Juice Paint.png';a.href=canvas.toDataURL();a.click();
  };
  function point(e){
    const r=canvas.getBoundingClientRect();
    return [(e.clientX-r.left)*960/r.width,(e.clientY-r.top)*600/r.height];
  }
  function draw(e){
    const [x,y]=point(e),[a,b]=origin;
    const n=tool==='Pencil'?1:+size.value;
    ctx.fillStyle=ctx.strokeStyle=tool==='Eraser'?paper.value:stroke;
    ctx.lineWidth=n;ctx.lineCap=ctx.lineJoin='round';
    ctx.beginPath();
    if(tool==='Spray'){
      for(let i=0;i<30;i++){
        const angle=Math.random()*Math.PI*2,r=Math.random()*(n+6);
        ctx.fillRect(x+r*Math.cos(angle),y+r*Math.sin(angle),1.6,1.6);
      }
    }else if(['Rectangle','Line','Ellipse'].includes(tool)){
      restore(before);
      if(tool==='Rectangle')ctx.rect(a,b,x-a,y-b);
      if(tool==='Line'){ctx.moveTo(a,b);ctx.lineTo(x,y)}
      if(tool==='Ellipse')ctx.ellipse((a+x)/2,(b+y)/2,Math.abs(x-a)/2,Math.abs(y-b)/2,0,0,2*Math.PI);
      const style=$('#shape').value;
      if(tool!=='Line'&&style!=='Outline'){
        ctx.fillStyle=style==='Solid'?stroke:secondary;
        ctx.fill();
      }
      if(tool==='Line'||style!=='Solid')ctx.stroke();
    }else{
      ctx.moveTo(...last);ctx.lineTo(x,y);ctx.stroke();
      ctx.beginPath();ctx.arc(x,y,n/2,0,2*Math.PI);ctx.fill();
    }
    last=[x,y];
  }
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onpointerdown=e=>{
    if(origin||![0,2].includes(e.button))return;
    const [x,y]=point(e);
    if(x<0||y<0||x>=canvas.width||y>=canvas.height)return;
    const primary=e.button===2?paper:ink;
    stroke=primary.value;secondary=primary===ink?paper.value:ink.value;
    if(tool==='Paint bucket'){
      const image=snap();
      if(floodFill(image,x,y,stroke,+$('#tolerance').value)){
        record(snap());restore(image);
      }
      return;
    }
    if(tool==='Text'){
      if(!$('#words').value.trim())return $('#words').focus();
      record(snap());
      ctx.font=$('#fontSize').value+'px Tahoma, sans-serif';
      ctx.textBaseline='top';ctx.fillStyle=stroke;
      ctx.fillText($('#words').value,x,y);return;
    }
    if(tool==='Eyedropper'){
      const data=ctx.getImageData(...point(e),1,1).data;
      primary.value='#'+Array.from(data.slice(0,3),v=>v.toString(16).padStart(2,'0')).join('');
      choose('Brush');return;
    }
    pointer=e.pointerId;canvas.setPointerCapture(pointer);
    origin=last=point(e);before=snap();draw(e);
  };
  canvas.onpointermove=e=>{
    $('#coords').textContent=point(e).map(Math.floor).join(', ')+' px';
    if(origin&&e.pointerId===pointer)draw(e);
  };
  canvas.onpointerleave=()=>$('#coords').textContent='';
  canvas.onlostpointercapture=e=>{
    if(origin&&e.pointerId===pointer){record(before);origin=before=null}
  };
  document.addEventListener('keydown',e=>{
    if(active!==win||origin||e.target.matches('select,input')||e.altKey)return;
    const key=e.key.toLowerCase();
    if(e.ctrlKey||e.metaKey){
      if(['z','y','s'].includes(key)){
        e.preventDefault();
        $(key==='s'?'#saveArt':key==='y'||e.shiftKey?'#redo':'#undo').click();
      }
      return;
    }
    const hot={r:'ff0000',g:'008000',b:'0000ff',y:'ffff00',s:'000000'};
    if(Object.hasOwn(hot,key)){ink.value='#'+hot[key];choose('Brush')}
    if(key==='f')choose('Paint bucket');
    if(key==='e')choose('Eraser');
    if(key==='x')$('#newArt').click();
    if(['1','2','3'].includes(key))size.value=['3','12','40'][+key-1];
  });
}
