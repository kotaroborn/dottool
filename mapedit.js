"use strict";
/* マップ編集（真上から）。index.html の P, A, sheet などを使う */
(()=>{
let M=null,tx=null,L=null,ground,tool=2,brush=1,kind='tree',scatter=false,see=false,zoom=12,ox=0,oy=0,hist=[],arts={};
const cv=$('mview'),g=cv.getContext('2d');
const sample=k=>FIELDS.SPEC.field.parts.find(p=>p[0]===k)?.[2]||(k==='water'?FIELDS.water():null);
function art(k){if(arts[k])return arts[k];const a=P.assets.find(a=>a.role==='field_'+k);if(a&&!empty(a))return arts[k]=sheet(a);return arts[k]=sample(k)()}
const pack=()=>{M.raw.mask=M.mask.join('')};
const unpack=raw=>({raw,mask:[...raw.mask].map(Number)});
const put=()=>{pack();save()};
const newMap=name=>{const b=MK.blank();return{id:uid(),name,mask:b.mask.join(''),objects:[],start:b.start}};
window.createMap=()=>{P.maps=P.maps||[];const m=newMap('草原'+(P.maps.length+1));P.maps.push(m);save();openMap(m.id)};
window.openMap=id=>{P.maps=P.maps||[];if(!P.maps.length){P.maps.push(newMap('草原1'));save()}
 const raw=P.maps.find(m=>m.id===id)||P.maps[0];M=unpack(raw);hist=[];arts={};tx=MK.textures(art);L=MK.layers();[ground]=mk(MK.PW,MK.PH);show('map');
 redraw();ui();requestAnimationFrame(()=>{size();zoom=cv.clientWidth/14;ox=cv.clientWidth/2-M.raw.start.x*zoom;oy=cv.clientHeight/2-M.raw.start.z*zoom;draw()})};
function redraw(x0,y0,x1,y1){MK.paint(M.mask,tx,L,x0,y0,x1,y1);const a=Math.max(0,x0|0),b=Math.max(0,y0|0);
 ground.getContext('2d').putImageData(L.ground,0,0,a,b,x1===undefined?MK.PW:Math.ceil(x1)-a,y1===undefined?MK.PH:Math.ceil(y1)-b)}
function size(){const r=$('mstage').getBoundingClientRect(),k=devicePixelRatio||1;cv.width=r.width*k;cv.height=r.height*k;g.setTransform(k,0,0,k,0,0)}
addEventListener('resize',()=>{if($('map').classList.contains('show')){size();draw()}});
function draw(){if(!M)return;const W=cv.clientWidth,H=cv.clientHeight;g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;
 g.drawImage(ground,ox,oy,MK.W*zoom,MK.H*zoom);
 const at=o=>{const k=MK.KINDS[o.t];g.drawImage(art(o.t),ox+(o.x-k.w/2)*zoom,oy+(o.z-(k.flat?k.h/2:k.h))*zoom,k.w*zoom,k.h*zoom)};
 M.raw.objects.filter(o=>MK.KINDS[o.t].flat).forEach(at);g.globalAlpha=see?.35:1;M.raw.objects.filter(o=>!MK.KINDS[o.t].flat).sort((a,b)=>a.z-b.z).forEach(at);g.globalAlpha=1;
 for(const o of M.raw.objects){const k=MK.KINDS[o.t];if(k.solid){g.fillStyle='#ff5a';g.beginPath();g.arc(ox+o.x*zoom,oy+o.z*zoom,2.5,0,7);g.fill()}}
 const s=M.raw.start,x=ox+s.x*zoom,y=oy+s.z*zoom;g.fillStyle='#d8483f';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(x,y,Math.max(6,zoom*.35),0,7);g.fill();g.stroke();g.fillStyle='#fff';g.font='11px sans-serif';g.textAlign='center';g.fillText('開始',x,y-Math.max(9,zoom*.5));
 g.strokeStyle='#fff8';g.setLineDash([6,4]);g.strokeRect(ox+zoom,oy+2*zoom,(MK.W-2)*zoom,(MK.H-3)*zoom);g.setLineDash([])}
const MODES=[['paint','塗る',2],['put','置く','place'],['fix','直す','drag']];
const modeOf=()=>typeof tool==='number'?'paint':tool==='place'?'put':'fix';
function ui(){$('mname').textContent=M.raw.name;
 $('mmodes').replaceChildren(...MODES.map(([id,n,t])=>btn(n,()=>{if(modeOf()!==id)tool=t;ui()},modeOf()===id?'on':'')));
 const pick=(n,v,cur,set)=>btn(n,()=>{set(v);ui();draw()},cur===v?'on':''),grid=(c,...k)=>el('div',{className:'grid g'+c},...k),T=(n,v)=>pick(n,v,tool,x=>tool=x),o=$('mopts');
 if(modeOf()==='paint')o.replaceChildren(grid(4,T('道',2),T('水',3),T('色草',1),T('草',0)),grid(4,...[[.5,'細'],[1,'中'],[2,'太'],[3.5,'特大']].map(([v,n])=>pick(n,v,brush,x=>brush=x))));
 else if(modeOf()==='put')o.replaceChildren(grid(3,...Object.entries(MK.KINDS).map(([id,k])=>pick(k.n,id,kind,x=>kind=x))),grid(2,btn('ばらまく',()=>{scatter=!scatter;ui()},scatter?'on':''),btn('木を半透明',()=>{see=!see;ui();draw()},see?'on':'')));
 else o.replaceChildren(grid(3,T('動かす','drag'),T('消す','del'),T('開始位置','start')),el('small',{style:'text-align:center',textContent:{drag:'物を指でつまんで動かす',del:'消したい物をなぞる',start:'主人公が立つ場所をタップ'}[tool]}))}
const snap=()=>({mask:M.mask.slice(),objects:M.raw.objects.map(o=>({...o})),start:{...M.raw.start}});
function back(){const h=hist.pop();if(!h)return;M.mask=h.mask;M.raw.objects=h.objects;M.raw.start=h.start;redraw();draw();put()}
const inMap=(x,z)=>x>=0&&z>=0&&x<=MK.W&&z<=MK.H;
function brushAt(x,z){const R2=brush/2,S=MK.S;for(let j=Math.floor((z-R2)*S);j<=(z+R2)*S;j++)for(let i=Math.floor((x-R2)*S);i<=(x+R2)*S;i++)if(i>=0&&j>=0&&i<MK.MW&&j<MK.MH&&Math.hypot((i+.5)/S-x,(j+.5)/S-z)<=R2)M.mask[j*MK.MW+i]=tool;
 redraw((x-R2-.6)*32,(z-R2-.6)*32,(x+R2+.6)*32,(z+R2+.6)*32)}
const hit=(x,z)=>{for(let i=M.raw.objects.length-1;i>=0;i--){const o=M.raw.objects[i],k=MK.KINDS[o.t],cy=k.flat?o.z:o.z-k.h*.35;if(Math.abs(x-o.x)<Math.max(.45,k.w*.35)&&Math.abs(z-cy)<Math.max(.45,k.h*.4))return o}return null};
function place(x,z){if(M.raw.objects.length>=500)return;if(scatter){const sp=MK.KINDS[kind].flat?.7:Math.max(1,MK.KINDS[kind].w*.75);x+=(Math.random()-.5)*sp;z+=(Math.random()-.5)*sp;if(!inMap(x,z)||M.raw.objects.some(o=>o.t===kind&&Math.hypot(o.x-x,o.z-z)<sp)||MK.kindAt(M.mask,x,z)===3)return}
 M.raw.objects.push({t:kind,x:+x.toFixed(2),z:+z.toFixed(2)})}
/* 1本指で道具、2本指で拡大と移動 */
const pts=new Map();let st=null,gest=null,multi=false;
const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const world=p=>[(p[0]-ox)/zoom,(p[1]-oy)/zoom];
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);const p=pos(e);pts.set(e.pointerId,p);
 if(pts.size===2){if(st?.before){hist.push(st.before);back()}st=null;multi=true;const[a,b]=[...pts.values()];gest={d:Math.hypot(a[0]-b[0],a[1]-b[1]),m:[(a[0]+b[0])/2,(a[1]+b[1])/2]};return}
 if(multi)return;const[x,z]=world(p);st={p,last:[x,z],start:p};
 if(tool==='pan')return;st.before=snap();
 if(typeof tool==='number')brushAt(x,z);else if(tool==='drag')st.obj=hit(x,z);else if(tool==='del'){const o=hit(x,z);if(o)M.raw.objects.splice(M.raw.objects.indexOf(o),1)}
 else if(tool==='start'&&inMap(x,z))M.raw.start={x:Math.max(1.5,Math.min(MK.W-1.5,x)),z:Math.max(2.5,Math.min(MK.H-1.5,z))};
 else if(tool==='place'&&scatter)place(x,z);draw()};
cv.onpointermove=e=>{if(!pts.has(e.pointerId))return;const p=pos(e);pts.set(e.pointerId,p);
 if(gest&&pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],z=Math.max(6,Math.min(80,zoom*d/(gest.d||1))),k=z/zoom;ox=m[0]-(gest.m[0]-ox)*k;oy=m[1]-(gest.m[1]-oy)*k;zoom=z;gest={d,m};draw();return}
 if(!st)return;const[x,z]=world(p);
 if(tool==='pan'){ox+=p[0]-st.p[0];oy+=p[1]-st.p[1];st.p=p}
 else if(typeof tool==='number'){const[a,b]=st.last,n=Math.max(1,Math.ceil(Math.hypot(x-a,z-b)/(brush/4)));for(let i=1;i<=n;i++)brushAt(a+(x-a)*i/n,b+(z-b)*i/n)}
 else if(tool==='drag'&&st.obj){if(inMap(x,z)){st.obj.x=+(st.obj.x+x-st.last[0]).toFixed(2);st.obj.z=+(st.obj.z+z-st.last[1]).toFixed(2)}}
 else if(tool==='del'){const o=hit(x,z);if(o)M.raw.objects.splice(M.raw.objects.indexOf(o),1)}
 else if(tool==='place'&&scatter)place(x,z);st.last=[x,z];draw()};
cv.onpointerup=cv.onpointercancel=e=>{const p=pts.get(e.pointerId);pts.delete(e.pointerId);if(pts.size<2)gest=null;if(pts.size)return;
 if(st&&st.before){if(tool==='place'&&!scatter&&p&&e.type==='pointerup'&&Math.hypot(p[0]-st.start[0],p[1]-st.start[1])<10){const[x,z]=world(p);if(inMap(x,z))place(x,z)}
  hist.push(st.before);if(hist.length>30)hist.shift();put();draw()}st=null;multi=false};
$('mback').onclick=()=>{flush();tab='maps';show('proj')};
$('mundo').onclick=back;
window.testMap=async raw=>{const d={};try{Object.assign(d,JSON.parse(localStorage.getItem('yoi_art')||'{}'))}catch(e){}
 applyArt(d);try{localStorage.setItem('yoi_art',JSON.stringify(d));localStorage.setItem('yoi_mapdata',JSON.stringify(raw))}catch(e){alert('マップに反映できませんでした');return}await flush();location.href='game.html?map=custom'};
$('mtest').onclick=()=>{pack();testMap(M.raw)};
$('mmenu').onclick=()=>{const name=el('input',{value:M.raw.name});name.onchange=()=>{M.raw.name=name.value||M.raw.name;save();ui()};
 const go=m=>{close();openMap(m.id)};
 modal(field('名前',name),el('b',{textContent:'マップ一覧'}),...P.maps.map(m=>btn(m.name,()=>go(m),m.id===M.raw.id?'on':'')),
  btn('＋新しいマップ',()=>{const m=newMap('草原'+(P.maps.length+1));P.maps.push(m);save();go(m)},'main'),
  btn('このマップを複製',()=>{pack();const m=structuredClone(M.raw);m.id=uid();m.name+=' のコピー';P.maps.push(m);save();go(m)}),
  btn('データを書き出す(JSON)',()=>{pack();ready(new Blob([JSON.stringify({width:MK.W,height:MK.H,cellsPerTile:MK.S,kinds:'0草 1色違いの草 2道 3水',...M.raw})],{type:'application/json'}),safe(M.raw.name)+'.json')}),
  btn('地面を1枚のPNGで出力',()=>{const[c,cg]=mk(MK.PW,MK.PH);cg.drawImage(ground,0,0);MK.decals(cg,M.raw.objects,art);c.toBlob(b=>ready(b,safe(M.raw.name)+'_ground.png'))}),
  btn('このマップを削除',()=>{if(!confirm(`「${M.raw.name}」を削除しますか？`))return;P.maps=P.maps.filter(m=>m!==M.raw);save();close();M=null;show('proj')},'warn'))};
})();
