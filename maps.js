"use strict";
/* 草原・山道・森・洞窟の絵と地形。村の絵は art.js */
(()=>{
let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647,pk=a=>a[r()*a.length|0];
const speck=(g,X,Y,base,cols,n,w=2,h=2)=>{R(g,X,Y,32,32,base);for(let i=0;i<n;i++)R(g,X+(r()*(32-w)|0),Y+(r()*(32-h)|0),w,h,pk(cols))};
const blob=(g,cx,cy,rx,ry,c)=>{for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(1-(y/ry)**2));R(g,cx-w,cy+y,w*2,1,c)}};
const art=(w,h,f,line=true)=>()=>{s=w*131+h;const[c,g]=mk(w,h);f(g);return line?outline(c):c};
const tile=f=>()=>{s=77;const[c,g]=mk(32,32);f(g,0,0);return c};
const paint={
 field:{floor:(g,X,Y)=>{speck(g,X,Y,'#6a9c45',['#5b8a3c','#7fb052','#91bf5e'],30,1,3);if(r()<.18){const a=X+4+(r()*22|0),b=Y+4+(r()*22|0),c=pk(['#fff3a8','#f6b1c8','#ffffff','#b9c8ff']);R(g,a-2,b,6,2,c);R(g,a,b-2,2,6,c);R(g,a,b,2,2,'#e8933c')}},
        path:(g,X,Y)=>speck(g,X,Y,'#c3a170',['#d8bb88','#a78556'],22,3,2)},
 mountain:{floor:(g,X,Y)=>speck(g,X,Y,'#77815a',['#69724e','#8b946a','#9a8f72'],30),
        path:(g,X,Y)=>{speck(g,X,Y,'#a2907a',['#b7a58c','#87765f'],20,3,2);for(let i=0;i<3;i++){const a=X+(r()*25|0),b=Y+(r()*27|0);R(g,a,b,6,4,'#8a8387');R(g,a,b,5,2,'#b3adb0')}}},
 forest:{floor:(g,X,Y)=>{speck(g,X,Y,'#35603b',['#2b5033','#477a43','#2f5836'],34,2,2);if(r()<.3)R(g,X+(r()*26|0),Y+(r()*28|0),4,2,pk(['#a06a34','#c08a3e']))},
        path:(g,X,Y)=>speck(g,X,Y,'#7d6444',['#94774f','#604b33','#5c7040'],26,3,2)},
 cave:{floor:(g,X,Y)=>{speck(g,X,Y,'#655a6c',['#574d5e','#776b7e'],24,3,2);if(r()<.2){const a=X+6+(r()*16|0),b=Y+6+(r()*18|0);R(g,a,b,5,3,'#8f8296');R(g,a,b+3,5,1,'#3f3747')}},
        path:(g,X,Y)=>speck(g,X,Y,'#86705f',['#9c8470','#6d594c'],22,3,2)}};
const rockSide=(a,b,c)=>()=>{s=5;const[k,g]=mk(32,48);R(g,0,0,32,48,a);for(let i=0;i<22;i++){const x=r()*26|0,y=r()*42|0,w=5+(r()*8|0),h=3+(r()*5|0);R(g,x,y,w,h,pk([a,b,b]));R(g,x,y+h,w,1,c)}R(g,0,44,32,4,c);return k};
const rockTop=(a,b,c)=>()=>{s=9;const[k,g]=mk(32,32);speck(g,0,0,a,[b,c],18,4,3);return k};
const pine=art(48,80,g=>{R(g,21,62,6,17,'#5a3a26');R(g,21,62,2,17,'#80563a');for(let t=0;t<4;t++){const top=2+t*14,half=10+t*3.5;for(let y=0;y<24;y++){const w=Math.round(half*y/23);R(g,24-w,top+y,w*2+1,1,'#1f4a40');R(g,24-w,top+y,Math.round(w*.9),1,'#2f6a4c')}for(let i=0;i<9;i++)R(g,24-half/2+(r()*half|0),top+10+(r()*12|0),3,1,'#5c9a5a')}});
const bush=art(32,24,g=>{blob(g,16,15,14,8,'#2f6138');blob(g,11,12,8,7,'#478747');blob(g,21,13,8,7,'#3c7740');blob(g,12,9,4,3,'#74ad55');for(let i=0;i<5;i++)R(g,6+(r()*20|0),9+(r()*11|0),2,2,'#d8485a')});
const stone=art(32,24,g=>{blob(g,16,15,14,8,'#7d7886');blob(g,13,11,10,7,'#9c96a4');blob(g,11,8,5,3,'#c2bcc8');R(g,17,13,8,1,'#5c5766');R(g,21,14,1,5,'#5c5766')});
const sign=art(24,32,g=>{R(g,10,14,4,17,'#6a452c');R(g,2,4,20,13,'#b98555');R(g,2,4,20,2,'#d9a470');R(g,2,15,20,2,'#80502f');R(g,6,8,12,1,'#4a2f20');R(g,6,12,9,1,'#4a2f20')});
const mushroom=art(24,24,g=>{R(g,9,12,6,10,'#eadfc4');R(g,13,12,2,10,'#c4b596');blob(g,12,10,10,7,'#c94444');R(g,2,12,21,3,'#a83038');R(g,6,6,3,3,'#fff');R(g,14,5,3,2,'#fff');R(g,17,10,2,2,'#fff')});
const stalag=art(24,40,g=>{for(let y=0;y<36;y++){const w=1+(y/36*10|0);R(g,12-w,3+y,w*2,1,'#6f6478');R(g,12-w,3+y,w,1,'#958aa0')}R(g,8,22,8,1,'#4d4456');R(g,6,31,11,1,'#4d4456')});
const crystal=art(24,32,g=>{const sh=(x,top,w,h,a,b)=>{for(let y=0;y<h;y++){const q=y<w?y+1:w;R(g,x-q/2|0,top+y,q,1,a);R(g,x-q/2|0,top+y,Math.max(1,q/2|0),1,b)}};sh(12,2,9,27,'#58b8d8','#a8ecf4');sh(6,13,6,16,'#7a78d0','#b8b0f0');sh(18,16,6,13,'#4aa0c8','#90dcec');R(g,3,28,18,3,'#514760')});
const torch=art(16,40,g=>{R(g,6,16,4,23,'#6a452c');R(g,5,14,6,4,'#3a3148');blob(g,8,8,5,7,'#ffb040');blob(g,8,10,3,4,'#fffdd0');R(g,7,0,2,3,'#ff8030')});
/* [キー, 名前, 絵] 道と床以外 */
const SPEC={
 field:{name:'草原',parts:[['tree','木',tree],['bush','茂み',bush],['stone','岩',stone],['sign','看板',sign]]},
 mountain:{name:'山道',parts:[['side','岩壁(横)',rockSide('#8a7466','#a08a78','#55463f')],['top','岩壁(上)',rockTop('#b3a488','#cdbf9f','#8c7d66')],['pine','針葉樹',pine],['stone','岩',stone]]},
 forest:{name:'森',parts:[['tree','広葉樹',tree],['pine','針葉樹',pine],['bush','茂み',bush],['mushroom','きのこ',mushroom]]},
 cave:{name:'洞窟',parts:[['side','岩壁(横)',rockSide('#5a4c68','#70607f','#2f2739')],['top','岩壁(上)',rockTop('#3b3247','#4a4058','#2b2435')],['stalag','石筍',stalag],['crystal','水晶',crystal],['torch','たいまつ',torch]]}};
for(const[k,v]of Object.entries(SPEC)){v.paint=paint[k];v.parts=[['floor','地面タイル',tile(paint[k].floor)],['path','道タイル',tile(paint[k].path)],...v.parts];}

/* ---- 地形: . 地面  , 道  ~ 水  = 橋  # 岩壁 ---- */
function build(id,W,H){s=id.length*97+3;const m=Array.from({length:H},()=>Array(W).fill(id==='cave'||id==='mountain'?'#':'.'));
 const rect=(x,z,w,h,c)=>{for(let j=z;j<z+h;j++)for(let i=x;i<x+w;i++)if(m[j]&&i>=0&&i<W)m[j][i]=c};
 const trail=(pts,w,c)=>{for(let k=1;k<pts.length;k++){const[ax,az]=pts[k-1],[bx,bz]=pts[k],n=Math.max(Math.abs(bx-ax),Math.abs(bz-az))*2;for(let i=0;i<=n;i++)rect(Math.round(ax+(bx-ax)*i/n-w/2),Math.round(az+(bz-az)*i/n-w/2),w,w,c)}};
 const o=[],lights=[];let start;
 const add=(key,x,z,w,h,solid)=>o.push({key,x,z,w,h,solid});
 const free=(x,z,gap)=>!o.some(q=>Math.hypot(q.x-x,q.z-z)<gap)&&Math.hypot(x-start.x,z-start.z)>2.2;
 const scatter=(n,ok,key,w,h,solid,gap=1.2)=>{for(let i=0,c=0;i<3000&&c<n;i++){const x=.5+r()*(W-1),z=1+r()*(H-1.5);if(ok(x,z)&&free(x,z,gap)){const k=.85+r()*.3;add(key,x,z,w*k,h*k,solid);c++}}};
 const at=(x,z)=>(m[z|0]||[])[x|0];
 const clear=(x,z,d)=>[[0,0],[d,0],[-d,0],[0,d],[0,-d]].every(([a,b])=>at(x+a,z+b)==='.');
 if(id==='field'){start={x:13,z:18};trail([[13,0],[13,12],[10,18],[13,30]],3,',');trail([[0,15],[12,14],[26,12]],2,',');rect(17,17,6,5,'~');rect(18,16,4,1,'~');rect(18,22,4,1,'~');
  add('sign',15.4,13.6,.9,1.2,.35);scatter(14,(x,z)=>clear(x,z,1),'tree',2.3,2.9,.5,3.2);scatter(30,(x,z)=>clear(x,z,.6),'bush',1.1,.8,.45);scatter(16,(x,z)=>clear(x,z,.6),'stone',1,.75,.45)}
 if(id==='mountain'){start={x:13,z:25};const way=[[13,29],[13,23],[7,19],[8,14],[18,11],[18,7],[11,3],[11,0]];trail(way,5,'.');trail(way,3,',');rect(3,12,6,4,'.');
  scatter(24,(x,z)=>at(x,z)==='.'&&at(x,z-1)!==',','pine',1.7,2.8,.45,1.6);scatter(22,(x,z)=>at(x,z)==='.','stone',1,.75,.45);
  for(let i=0,c=0;i<900&&c<30;i++){const x=r()*W,z=r()*H;if(at(x,z)==='#'){add('pine',x,z,1.7,2.8,0);o[o.length-1].y=1.5;c++}}}
 if(id==='forest'){start={x:13,z:24};const way=[[13,30],[13,22],[8,18],[9,13],[17,10],[16,5],[13,0]];trail(way,3,',');rect(0,15,W,2,'~');for(let i=0;i<W;i++)if(m[15][i]==='~'&&[7,8,9].includes(i)){m[15][i]='=';m[16][i]='='}
  rect(4,19,4,3,'.');const open=(x,z)=>clear(x,z,.7)&&![[1.6,0],[-1.6,0],[0,1.6],[0,-1.2]].some(([a,b])=>at(x+a,z+b)===',')&&!(x>12&&x<16&&z>22&&z<26);
  scatter(75,open,'tree',2.4,3,.5,1.5);scatter(60,open,'pine',1.9,3.2,.45,1.3);scatter(35,(x,z)=>clear(x,z,.5),'bush',1.1,.8,.4);scatter(22,(x,z)=>clear(x,z,.4),'mushroom',.65,.65,.25)}
 if(id==='cave'){start={x:13,z:24};rect(9,20,9,8,'.');rect(3,11,9,6,'.');rect(15,9,9,8,'.');rect(9,2,9,5,'.');
  trail([[13,23],[13,19],[7,18],[7,13]],4,'.');trail([[7,13],[14,13],[19,13]],4,'.');trail([[19,12],[19,6],[13,4]],4,'.');trail([[13,25],[13,19],[7,18],[7,13],[19,13],[19,5],[13,4]],2,',');
  rect(20,14,3,2,'~');rect(3,11,3,2,'~');
  for(const[x,z]of[[10,21.3],[17,21.3],[10,26],[5,11.6],[11,16],[16,9.6],[23,12],[17,6]]){add('torch',x,z,.55,1.4,.25);lights.push([x,1.2,z+.2])}
  for(const[x,z]of[[10.5,3],[16.5,3],[13.5,2.6],[22.5,16],[3.6,15.8]]){add('crystal',x,z,1,1.35,.4);lights.push([x,.8,z+.3])}
  scatter(18,(x,z)=>clear(x,z,.5),'stalag',.75,1.25,.35)}
 return{map:m,objects:o,lights,start};}
/* 水(32×32を横に4コマ)・橋・橋の柱 */
const water=(base='#2a6283')=>()=>{const[c,g]=mk(128,32);for(let f=0;f<4;f++){R(g,f*32,0,32,32,base);
 for(const[x,y,w,col]of[[2,5,9,'#5d9ec0'],[18,11,8,'#a8d8e8'],[8,19,11,'#5d9ec0'],[24,26,7,'#a8d8e8'],[13,29,5,'#5d9ec0']])for(let i=0;i<w;i++){const px=(x+i+f*8)%32,dy=i>1&&i<w-2?0:1;R(g,f*32+px,y+dy,1,1,col)}}return c};
const bridge=tile(g=>{R(g,0,0,32,32,'#8a5d38');for(let j=0;j<32;j+=8){R(g,0,j,32,1,'#b98555');R(g,0,j+7,32,1,'#4c2f1d');R(g,3,j+3,2,2,'#2e1c12');R(g,27,j+3,2,2,'#2e1c12')}});
const post=art(8,24,g=>{R(g,1,3,6,20,'#6a452c');R(g,1,3,2,20,'#8a5f3c');R(g,1,1,6,3,'#b98555')});
for(const id of['field','forest','cave'])SPEC[id].parts.push(['water','水(4コマ)',water(id==='cave'?'#1d3e63':'#2a6283')]);
SPEC.forest.parts.push(['bridge','橋タイル',bridge]);
const grass2=tile(g=>speck(g,0,0,'#8aab45',['#79983c','#a3c156','#b7b95a'],30,1,3));
const flower=art(16,16,g=>{for(const[x,y,c]of[[3,4,'#fff3a8'],[9,2,'#ffffff'],[8,9,'#f6b1c8']]){R(g,x,y+1,5,1,c);R(g,x+2,y-1,1,5,c);R(g,x+2,y+1,1,1,'#e8933c');R(g,x+2,y+4,1,3,'#3f6a30')}},false);
const pebble=art(16,16,g=>{blob(g,5,9,3,2,'#9c96a4');blob(g,11,11,2,1,'#b3adb0');blob(g,10,6,2,2,'#7d7886')});
SPEC.field.parts.push(['grass2','色違いの草',grass2],['flower','花(飾り)',flower],['pebble','小石(飾り)',pebble]);
window.FIELDS={SPEC,build,water,bridge,post};
})();
