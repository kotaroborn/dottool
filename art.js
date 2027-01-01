"use strict";
const MW=26,MH=30;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')];}
const R=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const pick=a=>a[rnd()*a.length|0];

/* ---- マップ: . 草  , 土の道  ~ 川  = 橋 ---- */
const map=[];for(let z=0;z<MH;z++){map.push(Array(MW).fill('.'));}
for(let z=0;z<MH;z++)for(let x=0;x<MW;x++){
  if((x>=12&&x<=13)||(z>=15&&z<=16&&x>=5&&x<=20))map[z][x]=',';
  if(z>=21&&z<=23)map[z][x]=(x>=12&&x<=13)?'=':'~';
}
/* ---- 地面テクスチャ (1マス32px) ---- */
function ground(){const[c,g]=mk(MW*32,MH*32);
 for(let z=0;z<MH;z++)for(let x=0;x<MW;x++){const X=x*32,Y=z*32,t=map[z][x];
  if(t==='.'){R(g,X,Y,32,32,'#4f7a42');for(let i=0;i<26;i++)R(g,X+(rnd()*31|0),Y+(rnd()*30|0),1,2+(rnd()*2|0),pick(['#3f6638','#628f48','#77a352','#46703d']));
   if(rnd()<.12){const a=X+4+(rnd()*22|0),b=Y+4+(rnd()*22|0),col=pick(['#f4e7a1','#f2b7c6','#dfe8ff']);R(g,a-2,b,2,2,col);R(g,a+2,b,2,2,col);R(g,a,b-2,2,2,col);R(g,a,b+2,2,2,col);R(g,a,b,2,2,'#e8933c');}}
  else if(t===','){R(g,X,Y,32,32,'#a8865c');for(let i=0;i<18;i++){const a=X+(rnd()*28|0),b=Y+(rnd()*29|0),w=2+(rnd()*3|0);R(g,a,b,w,2,'#c2a476');R(g,a,b+2,w,1,'#7d6042');}}
  else if(t==='='){R(g,X,Y,32,32,'#8a5d38');for(let j=0;j<32;j+=8){R(g,X,Y+j,32,1,'#b98555');R(g,X,Y+j+7,32,1,'#4c2f1d');R(g,X+(x==12?3:27),Y+j+3,2,2,'#2e1c12');}R(g,X+(x==12?0:29),Y,3,32,'#4c2f1d');}
  else R(g,X,Y,32,32,'#24567a');
 }
 for(let z=0;z<MH;z++)for(let x=0;x<MW;x++){if(map[z][x]!==',')continue;
  [[0,-1],[0,1],[-1,0],[1,0]].forEach(([dx,dz])=>{if((map[z+dz]||[])[x+dx]!=='.')return;
   for(let i=0;i<32;i+=2){const d=2+(rnd()*5|0);const px=x*32+(dx?(dx<0?0:32-d):i),py=z*32+(dz?(dz<0?0:32-d):i);R(g,px,py,dx?d:2,dz?d:2,pick(['#4f7a42','#628f48','#46703d']));}});}
 R(g,0,21*32-5,12*32,5,'#6b5a45');R(g,14*32,21*32-5,12*32,5,'#6b5a45');R(g,0,24*32,12*32,4,'#6b5a45');R(g,14*32,24*32,12*32,4,'#6b5a45');
 return c;}
/* ---- 壁・屋根 ---- */
function wall(door){const[c,g]=mk(96,64);R(g,0,0,96,64,'#d9c39a');for(let i=0;i<220;i++)R(g,rnd()*95|0,rnd()*63|0,2,1,pick(['#cbb285','#e6d3ad']));
 [0,30,62,92].forEach(x=>{R(g,x,0,4,64,'#5a3a26');R(g,x,0,1,64,'#8a5f3c')});R(g,0,0,96,5,'#5a3a26');R(g,0,27,96,3,'#5a3a26');
 for(let x=0;x<96;x+=12){R(g,x,54,11,5,'#8d8796');R(g,x+6,59,11,5,'#76707f');R(g,x,59,5,5,'#8d8796');}
 const win=x=>{R(g,x,33,18,18,'#4a2f20');R(g,x+2,35,14,14,'#fffbe0');R(g,x+2,42,14,7,'#ffffc8');R(g,x+8,35,2,14,'#4a2f20');R(g,x+2,41,14,2,'#4a2f20');R(g,x-2,51,22,3,'#7a5236')};
 win(8);win(70);if(door){R(g,38,32,20,32,'#4a2f20');R(g,40,34,16,30,'#80502f');[44,49].forEach(x=>R(g,x,34,1,30,'#5a3620'));R(g,52,48,2,3,'#f0cc6a');}else win(39);
 return c;}
function roof(a,b,d){const[c,g]=mk(96,64);R(g,0,0,96,64,a);for(let y=0;y<64;y+=8){for(let x=(y/8%2)*-5;x<96;x+=10){R(g,x+1,y+1,8,2,b);R(g,x,y+1,1,7,d);R(g,x+1,y+6,9,1,d);}R(g,0,y+7,96,1,d);}R(g,0,0,96,3,'#3b2a2a');return c;}
/* ---- スプライト ---- */
function outline(c){const g=c.getContext('2d'),{width:w,height:h}=c,d=g.getImageData(0,0,w,h),s=d.data.slice();
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(s[i+3])continue;
  if((x&&s[i-1])||(x<w-1&&s[i+7])||(y&&s[i-w*4+3])||(y<h-1&&s[i+w*4+3])){d.data.set([30,18,34,255],i);}}
 g.putImageData(d,0,0);return c;}
/* dir 0下 1左 2右 3上 / f 0-3 */
function person(p,dir,f){const[c,g]=mk(24,32);const step=f===1?1:f===3?-1:0,bob=step?1:0,y=bob;
 const side=dir===1||dir===2;
 if(!side){const l=step>0?2:0,r=step<0?2:0;R(g,8,24,3,6-l,p.pant);R(g,13,24,3,6-r,p.pant);R(g,7,29-l,4,2,p.boot);R(g,13,29-r,4,2,p.boot);}
 else{const s=step*3;R(g,10-s,24,3,5,p.pant2);R(g,9-s,28,4,2,p.boot);R(g,11+s,24,3,6,p.pant);R(g,10+s,29,4,2,p.boot);}
 const bw=side?8:10,bx=side?8:7;
 R(g,bx,15+y,bw,10,p.body);R(g,bx+bw-3,15+y,3,10,p.shade);R(g,bx,15+y,2,9,p.light);R(g,bx,22+y,bw,2,p.belt);if(dir===0){R(g,11,22+y,2,2,'#ffd96b');R(g,9,15+y,6,2,p.scarf);R(g,11,17+y,2,2,p.scarf);}
 if(!side){R(g,5,16+y+step,2,7,p.shade);R(g,17,16+y-step,2,7,p.shade);R(g,5,22+y+step,2,2,p.skin);R(g,17,22+y-step,2,2,p.skin);}
 else{R(g,11+step*2,16+y,3,7,p.light);R(g,11+step*3,22+y,3,2,p.skin);}
 if(dir===3){R(g,7,15+y,10,3,p.cape);R(g,6,18+y,12,8,p.cape);R(g,7,17+y,2,8,p.capeL);R(g,11,18+y,1,8,p.capeD);R(g,15,18+y,3,8,p.capeD);R(g,7,14+y,10,2,p.scarf);R(g,6,26+y,4,1,p.capeD);R(g,14,26+y,4,1,p.capeD);}
 if(side){const x=dir===1?14:6;R(g,x,15+y,4,10,p.cape);R(g,x+(dir===1?2:0),18+y,2,8,p.capeD);R(g,8,15+y,8,2,p.scarf);}
 R(g,6,5+y,12,10,p.skin);R(g,7,4+y,10,1,p.skin);
 if(dir===3){R(g,6,3+y,12,11,p.hair);R(g,8,4+y,5,3,p.hairL);R(g,7,13+y,10,1,'#3c1d18');R(g,11,10+y,1,3,'#3c1d18');R(g,15,9+y,1,4,'#3c1d18');}
 else{R(g,6,3+y,12,4,p.hair);R(g,8,2+y,8,1,p.hair);R(g,8,3+y,5,2,p.hairL);
  if(dir===0){R(g,5,5+y,2,8,p.hair);R(g,17,5+y,2,8,p.hair);R(g,9,7+y,3,1,p.hair);R(g,14,7+y,2,1,p.hair);R(g,8,9+y,2,3,'#2b1c30');R(g,14,9+y,2,3,'#2b1c30');R(g,8,9+y,1,1,'#fff');R(g,14,9+y,1,1,'#fff');R(g,7,12+y,2,1,'#e98f7d');R(g,15,12+y,2,1,'#e98f7d');}
  else{const L=dir===1;R(g,L?13:5,4+y,6,10,p.hair);R(g,L?7:15,9+y,2,3,'#2b1c30');R(g,L?7:16,9+y,1,1,'#fff');R(g,L?8:14,12+y,2,1,'#e98f7d');}}
 return outline(c);}
const HERO={hair:'#7a3f2a',hairL:'#b3683a',skin:'#f6c9a0',body:'#2f6f8f',shade:'#214f6c',light:'#4a95ad',belt:'#5a3a26',scarf:'#d8483f',cape:'#8e2c40',capeL:'#b8434a',capeD:'#5e1c33',pant:'#4a4266',pant2:'#332d4a',boot:'#5a3826'};
const ELDER=Object.assign({},HERO,{hair:'#cfcbd8',hairL:'#fff',body:'#6c5391',shade:'#4d3a6d',light:'#8c72b0',scarf:'#e9c05a',cape:'#56437a',capeL:'#6c5391',capeD:'#3d2f58'});
const GIRL=Object.assign({},HERO,{hair:'#e0a53c',hairL:'#ffd571',body:'#4f8a55',shade:'#386640',light:'#70aa6c',scarf:'#f4efe2',cape:'#3f7046',capeL:'#4f8a55',capeD:'#2c5034'});
function frames(p){const[c,g]=mk(96,128);for(let d=0;d<4;d++)for(let f=0;f<4;f++)g.drawImage(person(p,d,f),f*24,d*32);return c;}
function tree(){const[c,g]=mk(64,80);R(g,28,52,9,26,'#6a452c');R(g,28,52,3,26,'#8d6240');R(g,22,75,20,3,'#5a3a26');
 const blob=(cx,cy,r,col)=>{for(let y=-r;y<=r;y++){const w=Math.sqrt(r*r-y*y)|0;R(g,cx-w,cy+y,w*2,1,col)}};
 [[32,40,18],[20,44,13],[45,43,14],[32,22,17],[22,30,13],[43,29,13]].forEach(b=>blob(b[0],b[1],b[2],'#2c5a45'));
 [[30,36,15],[19,40,9],[43,38,10],[30,19,13],[21,27,8],[42,25,8]].forEach(b=>blob(b[0],b[1],b[2],'#3d7a4a'));
 [[26,16,7],[18,27,4],[38,23,5],[25,35,5],[41,36,4]].forEach(b=>blob(b[0],b[1],b[2],'#5c9a52'));
 for(let i=0;i<170;i++){const x=10+(rnd()*44|0),y=7+(rnd()*48|0);if(g.getImageData(x,y,1,1).data[3])R(g,x,y,2,1,pick(['#7fb55c','#2c5a45','#a5cc69','#3d7a4a']))}
 return outline(c);}
function lamp(){const[c,g]=mk(16,48);R(g,7,14,3,32,'#3a3148');R(g,5,45,7,3,'#3a3148');R(g,4,3,9,2,'#3a3148');R(g,6,1,5,2,'#3a3148');R(g,4,13,9,2,'#3a3148');R(g,5,5,7,8,'#ffffd0');R(g,8,5,1,8,'#c9a050');return outline(c);}
function dot(){const[c,g]=mk(64,64);const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.35)');r.addColorStop(1,'rgba(255,255,255,0)');R(g,0,0,64,64,r);return c;}
const white=(()=>{const[c,g]=mk(2,2);R(g,0,0,2,2,'#fff');return c})();

