// @ts-nocheck
// Legacy drawing engine, ported as-is from the single-file prototype. Typed facade lives in ./index.ts.
export function createEngine(){
const offs=[];const listen=(t,f,o)=>{addEventListener(t,f,o);offs.push(()=>removeEventListener(t,f,o))};

const $=s=>document.querySelector(s),h=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e},cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const BM={normal:'source-over',multiply:'multiply',screen:'screen',overlay:'overlay',add:'lighter',darken:'darken',lighten:'lighten'};
const B={pen:{n:'Pen',spc:10,hard:90,pr:1},pencil:{n:'Pencil',spc:18,hard:60,pr:.5,grain:1,size:6},ink:{n:'Ink pen',spc:6,hard:100,pr:1,vel:1,size:10},marker:{n:'Marker',spc:12,sq:1,size:26,op:70},air:{n:'Airbrush',spc:8,hard:0,flow:.12,size:60},water:{n:'Watercolor',spc:10,hard:10,flow:.1,jit:1,size:50},pixel:{n:'Pixel',spc:25,px:1,size:16},blur:{n:'Blur',spc:15,hard:50,fx:'blur',size:40},smudge:{n:'Smudge',spc:8,hard:50,fx:'smudge',size:40}};
const S={brush:'pen',size:12,op:100,stab:30,spc:10,hard:90,col:'#8b7cff'};
let cur='studio',docs={},W=1200,H=800,layers=[],ai=0,uid=0,undo=[],redo=[],tool='brush',st=null,pan=null,space=false,z=1,px=0,py=0,recent=[],hsv=[250,.45,1],raf=0,timer=0;
const view=$('#view'),vx=view.getContext('2d'),sc=h('canvas'),lc=h('canvas'),work=$('#work'),svc=$('#svc');
const sizes=()=>{view.width=sc.width=lc.width=W;view.height=sc.height=lc.height=H;$('#cw').value=W;$('#ch').value=H};
const mk=n=>{const cv=h('canvas',{width:W,height:H});return{id:++uid,name:n,cv,ctx:cv.getContext('2d',{willReadFrequently:true}),vis:1,op:1,mode:'normal',lock:0}};
const msg=t=>$('#st').textContent=t;
/* ---------- compositing ---------- */
function comp(c,live){layers.forEach((L,i)=>{if(!L.vis)return;let s=L.cv;if(live&&st&&!st.direct&&i==ai){const k=lc.getContext('2d');k.clearRect(0,0,W,H);k.drawImage(L.cv,0,0);k.globalAlpha=S.op/100;k.globalCompositeOperation=tool=='eraser'?'destination-out':'source-over';k.drawImage(sc,0,0);k.globalAlpha=1;k.globalCompositeOperation='source-over';s=lc}c.globalAlpha=L.op;c.globalCompositeOperation=BM[L.mode];c.drawImage(s,0,0)});c.globalAlpha=1;c.globalCompositeOperation='source-over'}
const render=()=>raf||(raf=requestAnimationFrame(()=>{raf=0;vx.clearRect(0,0,W,H);comp(vx,1)}));
const xf=()=>{view.style.transform=`translate(${px}px,${py}px) scale(${z})`;view.style.imageRendering=z>2?'pixelated':'auto'};
function fit(){const r=work.getBoundingClientRect();z=Math.max(.05,Math.min((r.width-40)/W,(r.height-40)/H,1));px=(r.width-W*z)/2;py=(r.height-H*z)/2;xf()}
function zoomAt(f,mx,my){const n=cl(z*f,.1,16);px=mx-(mx-px)*n/z;py=my-(my-py)*n/z;z=n;xf()}
/* ---------- undo / redo ---------- */
function snap(){const L=layers[ai];undo.push({i:L.id,d:L.ctx.getImageData(0,0,W,H)});if(undo.length>20)undo.shift();redo=[]}
function swap(a,b){const e=a.pop();if(!e)return;const L=layers.find(l=>l.id==e.i);if(!L)return;b.push({i:e.i,d:L.ctx.getImageData(0,0,W,H)});L.ctx.putImageData(e.d,0,0);render();persist()}
/* ---------- brush engine ---------- */
function dab(c,x,y,r,b){const col=tool=='eraser'?'#000000':S.col;
 if(b.px){const g=Math.max(1,Math.round(S.size/4));c.fillStyle=col;c.fillRect(Math.floor(x/g)*g,Math.floor(y/g)*g,g,g);return}
 c.save();c.globalAlpha=b.flow||1;c.fillStyle=col;
 if(b.sq){c.translate(x,y);c.rotate(-.8);c.fillRect(-r,-r*.3,r*2,r*.6)}
 else if(b.grain){for(let i=0;i<r*2+2;i++){const t=Math.random()*6.28,d=Math.sqrt(Math.random())*r;c.globalAlpha=.25+Math.random()*.5;c.fillRect(x+Math.cos(t)*d,y+Math.sin(t)*d,1.3,1.3)}}
 else{const k=Math.min(S.hard/100,.98),g=c.createRadialGradient(x,y,r*k,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 c.restore()}
function fx(L,x,y,r,b){const c=L.ctx;c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();
 if(b.fx=='blur'){c.filter='blur(3px)';c.drawImage(L.cv,0,0);c.restore();return}
 if(st.has){c.globalAlpha=.55;c.drawImage(st.pk,x-r,y-r)}c.restore();
 const k=st.pk,kc=k.getContext('2d');kc.clearRect(0,0,k.width,k.height);kc.drawImage(L.cv,x-r,y-r,r*2,r*2,0,0,r*2,r*2);st.has=1}
function place(x,y,p,v){const b=st.b;let r=S.size/2*(b.pr?.2+.8*p:1);if(b.vel)r*=cl(1.2-v*.03,.35,1);if(b.jit){x+=(Math.random()-.5)*r*.8;y+=(Math.random()-.5)*r*.8;r*=.7+Math.random()*.6}
 r=Math.max(.5,r);if(b.fx&&tool=='brush')fx(layers[ai],x,y,r,b);else{dab(sc.getContext('2d'),x,y,r,b);if(S.sym)dab(sc.getContext('2d'),W-x,y,r,b)}}
function seg(x,y,p){const dx=x-st.lx,dy=y-st.ly,d=Math.hypot(dx,dy),step=Math.max(1,S.size*S.spc/100);let t=st.rem;while(t<=d){const f=d?t/d:0;place(st.lx+dx*f,st.ly+dy*f,p,d);t+=step}st.rem=t-d;st.lx=x;st.ly=y}
function shape(q){const c=sc.getContext('2d'),{x0,y0}=st;c.clearRect(0,0,W,H);c.save();c.lineWidth=S.size;c.lineCap='round';c.strokeStyle=S.col;c.beginPath();
 if(tool=='line'){c.moveTo(x0,y0);c.lineTo(q.x,q.y)}else if(tool=='rect')c.rect(x0,y0,q.x-x0,q.y-y0);else c.ellipse((x0+q.x)/2,(y0+q.y)/2,Math.abs(q.x-x0)/2,Math.abs(q.y-y0)/2,0,0,7);c.stroke();c.restore()}
function fill(x,y){x|=0;y|=0;if(x<0||y<0||x>=W||y>=H)return;const L=layers[ai],id=L.ctx.getImageData(0,0,W,H),d=id.data,n=parseInt(S.col.slice(1),16),R=n>>16,G=n>>8&255,Bl=n&255,i0=(y*W+x)*4,t=[d[i0],d[i0+1],d[i0+2],d[i0+3]];
 if(t[0]==R&&t[1]==G&&t[2]==Bl&&t[3]==255)return;const seen=new Uint8Array(W*H),stack=[y*W+x];
 while(stack.length){const p=stack.pop();if(seen[p])continue;seen[p]=1;const i=p*4;if(Math.abs(d[i]-t[0])+Math.abs(d[i+1]-t[1])+Math.abs(d[i+2]-t[2])+Math.abs(d[i+3]-t[3])>48)continue;d[i]=R;d[i+1]=G;d[i+2]=Bl;d[i+3]=255;const cx=p%W;if(cx>0)stack.push(p-1);if(cx<W-1)stack.push(p+1);if(p>=W)stack.push(p-W);if(p<W*H-W)stack.push(p+W)}
 L.ctx.putImageData(id,0,0)}
/* ---------- pointer input ---------- */
const pos=e=>{const r=view.getBoundingClientRect();return{x:(e.clientX-r.left)/z,y:(e.clientY-r.top)/z}},pr=e=>e.pointerType=='mouse'?1:(e.pressure||.5);
work.onpointerdown=e=>{work.setPointerCapture(e.pointerId);
 if(e.button==1||space||tool=='hand'){pan={x:e.clientX-px,y:e.clientY-py};return}
 if(e.button)return;const L=layers[ai],q=pos(e);if(!L.vis||L.lock){msg('That layer is hidden or locked');return}
 if(tool=='eye'){const d=vx.getImageData(q.x|0,q.y|0,1,1).data;if(d[3])setCol('#'+[...d].slice(0,3).map(v=>v.toString(16).padStart(2,'0')).join(''));return}
 snap();if(tool=='fill'){fill(q.x,q.y);render();persist();return}
 const b=tool=='eraser'&&B[S.brush].fx?B.pen:B[S.brush];st={b,sx:q.x,sy:q.y,lx:q.x,ly:q.y,x0:q.x,y0:q.y,rem:0,direct:tool=='brush'&&!!b.fx&&!['line','rect','ell'].includes(tool)};
 if(st.direct&&b.fx=='smudge')st.pk=h('canvas',{width:S.size+2,height:S.size+2});
 if(!['line','rect','ell'].includes(tool)){if(tool=='brush')addRecent(S.col);place(q.x,q.y,pr(e),0)}render()};
work.onpointermove=e=>{const q=pos(e);$('#info').textContent=`${Math.round(z*100)}% · ${W}×${H} · ${q.x|0}, ${q.y|0}`;
 if(pan){px=e.clientX-pan.x;py=e.clientY-pan.y;xf();return}if(!st)return;
 if(['line','rect','ell'].includes(tool)){shape(q);render();return}
 for(const ev of e.getCoalescedEvents?.()||[e]){const p=pos(ev),k=1-S.stab/100*.92;st.sx+=(p.x-st.sx)*k;st.sy+=(p.y-st.sy)*k;seg(st.sx,st.sy,pr(ev))}render()};
work.onpointerup=work.onpointercancel=()=>{pan=null;if(!st)return;if(!st.direct){const c=layers[ai].ctx;c.save();c.globalAlpha=S.op/100;c.globalCompositeOperation=tool=='eraser'?'destination-out':'source-over';c.drawImage(sc,0,0);c.restore();sc.getContext('2d').clearRect(0,0,W,H)}
 if(['line','rect','ell'].includes(tool))addRecent(S.col);st=null;render();persist()};
work.addEventListener('wheel',e=>{e.preventDefault();const r=work.getBoundingClientRect();zoomAt(e.deltaY<0?1.15:1/1.15,e.clientX-r.left,e.clientY-r.top)},{passive:false});
/* ---------- colour ---------- */
const h2x=(H_,s,v)=>{const f=n=>{const k=(n+H_/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return'#'+[f(5),f(3),f(1)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')};
const x2h=x=>{const[r,g,b]=[1,3,5].map(i=>parseInt(x.substr(i,2),16)/255),m=Math.max(r,g,b),d=m-Math.min(r,g,b);let H_=d?m==r?((g-b)/d+6)%6:m==g?(b-r)/d+2:(r-g)/d+4:0;return[H_*60,m?d/m:0,m]};
function drawSV(){const c=svc.getContext('2d'),w=svc.width,hh=svc.height;c.fillStyle=h2x(hsv[0],1,1);c.fillRect(0,0,w,hh);let g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,w,hh);g=c.createLinearGradient(0,0,0,hh);g.addColorStop(0,'#0000');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,w,hh);c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(hsv[1]*w,(1-hsv[2])*hh,5,0,7);c.stroke()}
function setCol(x,fromHsv){S.col=x;if(!fromHsv)hsv=x2h(x);$('#hex').value=x;$('#hue').value=hsv[0];drawSV()}
function addRecent(x){recent=[x,...recent.filter(c=>c!=x)].slice(0,12);const r=$('#rec');r.innerHTML='';recent.forEach(c=>r.append(h('button',{style:'background:'+c,title:c,onclick:()=>setCol(c)})))}
const svPick=e=>{const r=svc.getBoundingClientRect();hsv[1]=cl((e.clientX-r.left)/r.width,0,1);hsv[2]=1-cl((e.clientY-r.top)/r.height,0,1);setCol(h2x(...hsv),1)};
svc.onpointerdown=e=>{svc.setPointerCapture(e.pointerId);svPick(e);svc.onpointermove=svPick};svc.onpointerup=()=>svc.onpointermove=null;
$('#hue').oninput=e=>{hsv[0]=+e.target.value;setCol(h2x(...hsv),1)};
$('#hex').onchange=e=>{const v=e.target.value.trim();/^#[0-9a-f]{6}$/i.test(v)?setCol(v.toLowerCase()):msg('Hex colours look like #8b7cff')};
/* ---------- layers ---------- */
function ui(){const el=$('#lay');el.innerHTML='';layers.map((L,i)=>i).reverse().forEach(i=>{const L=layers[i],nm=h('input',{value:L.name,type:'text',onclick:e=>e.stopPropagation(),onchange:e=>{L.name=e.target.value||'Layer';persist()}});
 el.append(h('div',{className:'row'+(i==ai?' on':''),onclick:()=>{ai=i;ui()}},h('button',{textContent:L.vis?'◉':'○',title:'Show or hide',onclick:e=>{e.stopPropagation();L.vis=!L.vis;ui();render();persist()}}),nm,h('button',{textContent:L.lock?'Locked':'Lock',onclick:e=>{e.stopPropagation();L.lock=!L.lock;ui()}})))});
 const L=layers[ai];$('#lop').value=L.op*100;$('#lov').textContent=Math.round(L.op*100)+'%';$('#lbm').value=L.mode}
$('#lop').oninput=e=>{layers[ai].op=e.target.value/100;$('#lov').textContent=e.target.value+'%';render();persist()};
$('#lbm').onchange=e=>{layers[ai].mode=e.target.value;render();persist()};
$('#ladd').onclick=()=>{layers.splice(ai+1,0,mk('Layer '+(uid+1)));ai++;ui();persist()};
$('#ldup').onclick=()=>{const L=layers[ai],n=mk(L.name+' copy');n.ctx.drawImage(L.cv,0,0);Object.assign(n,{op:L.op,mode:L.mode});layers.splice(ai+1,0,n);ai++;ui();render();persist()};
$('#ldel').onclick=()=>{if(layers.length<2){msg('A canvas needs at least one layer');return}layers.splice(ai,1);ai=Math.min(ai,layers.length-1);ui();render();persist()};
const mv=d=>{const j=ai+d;if(j<0||j>=layers.length)return;[layers[ai],layers[j]]=[layers[j],layers[ai]];ai=j;ui();render();persist()};
$('#lup').onclick=()=>mv(1);$('#ldn').onclick=()=>mv(-1);
Object.keys(BM).forEach(k=>$('#lbm').append(h('option',{value:k,textContent:k[0].toUpperCase()+k.slice(1)})));
/* ---------- tools, brushes, sliders ---------- */
const TL=[['brush','✎','Brush (B)'],['eraser','⌫','Eraser (E)'],['eye','◉','Eyedropper (I)'],['fill','▨','Fill (G)'],['line','╱','Line (L)'],['rect','▭','Rectangle (R)'],['ell','◯','Ellipse (O)'],['hand','✥','Pan (H, or hold Space)']];
const tb={};TL.forEach(([k,g,t])=>$('#tools').append(tb[k]=h('button',{textContent:g,title:t,onclick:()=>setTool(k)})));tb.brush.ariaLabel='Brush';
function setTool(t){tool=t;for(const k in tb)tb[k].setAttribute('aria-pressed',k==t);work.style.cursor=t=='hand'?'grab':'crosshair'}
const bb={},sl={};
Object.entries(B).forEach(([k,b])=>$('#bl').append(bb[k]=h('button',{textContent:b.n,onclick:()=>selB(k)})));
[['size','Size',1,200],['op','Opacity',1,100],['stab','Stabilization',0,95],['spc','Spacing',1,100],['hard','Hardness',0,100]].forEach(([k,n,a,b])=>{const o=h('output'),i=h('input',{type:'range',min:a,max:b,oninput:e=>{S[k]=+e.target.value;o.textContent=S[k]}});sl[k]={i,o};$('#sl').append(h('label',{className:'sl'},n,i,o))});
const sync=()=>{if($('#qs')){$('#qs').value=S.size;$('#qo').value=S.op}for(const k in sl){sl[k].i.value=S[k];sl[k].o.textContent=S[k]}};
function selB(k){const b=B[k];S.brush=k;S.size=b.size||12;S.hard=b.hard??100;S.spc=b.spc;S.op=b.op||100;sync();for(const x in bb)bb[x].classList.toggle('on',x==k);setTool(tool=='eraser'?'eraser':'brush')}
/* ---------- persistence (IndexedDB autosave) ---------- */
const idb=()=>new Promise((res,rej)=>{const r=indexedDB.open('drawspace',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
async function save(){if(cur!='studio')return;try{const d=await idb();d.transaction('p','readwrite').objectStore('p').put({W,H,ai,layers:layers.map(L=>({name:L.name,vis:L.vis,op:L.op,mode:L.mode,lock:L.lock,url:L.cv.toDataURL()}))},'cur');msg('Saved to this browser')}catch(e){msg('Autosave is unavailable here')}}
const persist=()=>{if(cur!='studio')return;clearTimeout(timer);msg('Unsaved changes');timer=setTimeout(save,1200)};
async function load(){try{const d=await idb();return await new Promise(r=>{const q=d.transaction('p').objectStore('p').get('cur');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})}catch(e){return null}}
/* ---------- top bar, keys ---------- */
$('#un').onclick=()=>swap(undo,redo);$('#re').onclick=()=>swap(redo,undo);
const mid=()=>{const r=work.getBoundingClientRect();return[r.width/2,r.height/2]};
$('#zi').onclick=()=>zoomAt(1.25,...mid());$('#zo').onclick=()=>zoomAt(.8,...mid());$('#zf').onclick=fit;
let armed=0;$('#nw').onclick=e=>{const b=e.target;if(!armed){armed=1;b.textContent='Click again to erase everything';setTimeout(()=>{armed=0;b.textContent='New canvas'},3000);return}
 armed=0;b.textContent='New canvas';W=cl(+$('#cw').value||1200,64,4096);H=cl(+$('#ch').value||800,64,4096);sizes();layers=[mk('Layer 1')];ai=0;undo=[];redo=[];ui();fit();render();persist()};
$('#ex').onclick=()=>{const c=h('canvas',{width:W,height:H});comp(c.getContext('2d'));c.toBlob(b=>{const u=URL.createObjectURL(b);$('#mi').src=u;$('#md').href=u;$('#modal').hidden=false})};
$('#mc').onclick=()=>$('#modal').hidden=true;
const KT={b:['brush'],e:['eraser'],i:['eye'],g:['fill'],l:['line'],r:['rect'],o:['ell'],h:['hand']};
listen('keydown',e=>{if(e.target.closest('input,textarea,select,[contenteditable]'))return;const k=e.key.toLowerCase();
 if(e.ctrlKey||e.metaKey){if(k=='z'){e.preventDefault();e.shiftKey?swap(redo,undo):swap(undo,redo)}else if(k=='y'){e.preventDefault();swap(redo,undo)}else if(k=='s'){e.preventDefault();clearTimeout(timer);save()}return}
 if(k==' '){e.preventDefault();space=true;work.style.cursor='grab'}else if(KT[k])setTool(KT[k][0]);else if(k=='['){S.size=Math.max(1,S.size-4);sync()}else if(k==']'){S.size=Math.min(200,S.size+4);sync()}});
listen('keyup',e=>{if(e.key==' '){space=false;setTool(tool)}});
(async()=>{const d=await load();if(d){W=d.W;H=d.H}sizes();
 if(d)for(const o of d.layers){const L=mk(o.name);Object.assign(L,{vis:o.vis,op:o.op,mode:o.mode,lock:o.lock});await new Promise(r=>{const im=new Image();im.onload=()=>{L.ctx.drawImage(im,0,0);r()};im.onerror=r;im.src=o.url});layers.push(L)}
 if(!layers.length)layers.push(mk('Layer 1'));ai=Math.min(d?.ai||0,layers.length-1);
 selB('pen');setCol(S.col);ui();fit();render();msg(d?'Restored your last session':'Ready — start drawing')})();
listen('resize',()=>{if(z==1||true)xf()});

function enter(m,fresh){if(cur==m&&!fresh)return;if(cur!=m)docs[cur]={W,H,layers,ai,undo,redo};cur=m;const d=fresh?null:docs[m];
 if(d)({W,H,layers,ai,undo,redo}=d);else{W=m=='game'?900:1200;H=m=='game'?600:800}
 sizes();if(!d){const a=mk(m=='game'?'Paper':'Layer 1');if(m=='game'){a.ctx.fillStyle='#fff';a.ctx.fillRect(0,0,W,H);a.lock=1;layers=[a,mk('Drawing')];ai=1}else{layers=[a];ai=0}undo=[];redo=[]}ui();render()}

const ed=$('#ed');
$('#adv').onclick=e=>{const on=ed.classList.toggle('adv');e.target.setAttribute('aria-pressed',on);requestAnimationFrame(fit)};
$('#sym').onclick=e=>{S.sym=!S.sym;e.target.setAttribute('aria-pressed',!!S.sym)};
return{root:ed,S,sync,fit,setCol,selB,
 enter:(m,f)=>enter(m,f),
 setGame(on){ed.classList.toggle('game',on);ed.classList.remove('adv');requestAnimationFrame(()=>{fit();render()})},
 canvas(){const c=h('canvas',{width:W,height:H});comp(c.getContext('2d'));return c},
 addImage(src){const im=new Image();im.onload=()=>{const L=mk('Game drawing'),k=Math.min(W/im.width,H/im.height);L.ctx.drawImage(im,(W-im.width*k)/2,(H-im.height*k)/2,im.width*k,im.height*k);layers.splice(ai+1,0,L);ai++;ui();render();persist()};im.src=src},
 dispose(){offs.forEach(f=>f())}}
}
