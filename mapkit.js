"use strict";
/* 自作マップの地面を描く。編集画面とゲームで共通 */
(()=>{
const W=26,H=30,S=4,MW_=W*S,MH_=H*S,PW=W*32,PH=H*32,CELL=32/S;
/* 0草 1色違いの草 2道 3水 */
const KINDS={tree:{n:'木',w:2.3,h:2.9,solid:.5},bush:{n:'茂み',w:1.1,h:.8,solid:.45},stone:{n:'岩',w:1,h:.75,solid:.45},sign:{n:'看板',w:.9,h:1.2,solid:.35},flower:{n:'花',w:.6,h:.6,flat:1},pebble:{n:'小石',w:.6,h:.6,flat:1}};
const hash=(x,y)=>{let n=x*374761393+y*668265263;n=(n^(n>>>13))*1274126177;return((n^(n>>>16))>>>0)/4294967295};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1),u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const px32=(c,ox=0)=>new Uint32Array(c.getContext('2d').getImageData(ox,0,32,32).data.buffer);
function textures(art){const w=art('water'),frames=[0,1,2,3].map(i=>px32(w,i*32)),used=frames.filter(f=>f.some(v=>v>>>24));
 return{t:[px32(art('floor')),px32(art('grass2')),px32(art('path'))],water:used.length?used:[new Uint32Array(1024).fill(0xff83622a)]}}
const shade=(c,k)=>((c&0xff000000)|(((c>>>16&255)*k)<<16)|(((c>>>8&255)*k)<<8)|((c&255)*k))>>>0;
function layers(){return{ground:new ImageData(PW,PH),water:[0,1,2,3].map(()=>new ImageData(PW,PH))}}
/* mask は長さ MW_*MH_ の配列。矩形(ピクセル)だけ描き直せる */
function paint(mask,tx,L,x0=0,y0=0,x1=PW,y1=PH){x0=Math.max(0,x0|0);y0=Math.max(0,y0|0);x1=Math.min(PW,Math.ceil(x1));y1=Math.min(PH,Math.ceil(y1));
 const g=new Uint32Array(L.ground.data.buffer),wa=L.water.map(l=>new Uint32Array(l.data.buffer)),wt=[0,0,0,0];
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
  const u=(x+.5)/CELL-.5+(noise(x/11,y/11)-.5)*1.5+(noise(x/3,y/3)-.5)*.5,v=(y+.5)/CELL-.5+(noise(x/11+40,y/11+7)-.5)*1.5+(noise(x/3+9,y/3)-.5)*.5;
  const i=Math.floor(u),j=Math.floor(v),fx=u-i,fy=v-j;wt[0]=wt[1]=wt[2]=wt[3]=0;
  for(let b=0;b<2;b++)for(let a=0;a<2;a++){const ci=Math.max(0,Math.min(MW_-1,i+a)),cj=Math.max(0,Math.min(MH_-1,j+b));wt[mask[cj*MW_+ci]]+=(a?fx:1-fx)*(b?fy:1-fy)}
  let k=0;for(let n=1;n<4;n++)if(wt[n]>wt[k])k=n;
  const p=(y&31)*32+(x&31),o=y*PW+x;let c;
  if(k===3){const deep=wt[3]>.8;for(let f=0;f<4;f++){const s=tx.water[f%tx.water.length][p];wa[f][o]=deep?s:0}c=deep?tx.water[0][p]:wt[3]>.64?0xff9fc4d0:0xff4a6e86}
  else{c=tx.t[k][p];for(let f=0;f<4;f++)wa[f][o]=0;
   if(k===2&&wt[2]<.66)c=hash(x>>1,y>>1)<.5?tx.t[0][p]:shade(c,.82);
   else if(k===1&&wt[1]<.62&&hash(x>>1,y>>1)<.5)c=tx.t[0][p];}
  g[o]=c>>>24?c:0xff45704f;}}
const blank=()=>({mask:Array(MW_*MH_).fill(0),objects:[],start:{x:13,z:18}});
const kindAt=(mask,x,z)=>mask[Math.max(0,Math.min(MH_-1,z*S|0))*MW_+Math.max(0,Math.min(MW_-1,x*S|0))];
/* 花や小石は地面に貼る */
function decals(g,objects,art){g.imageSmoothingEnabled=false;for(const o of objects){const k=KINDS[o.t];if(k.flat)g.drawImage(art(o.t),Math.round((o.x-k.w/2)*32),Math.round((o.z-k.h/2)*32),k.w*32|0,k.h*32|0)}}
window.MK={W,H,S,MW:MW_,MH:MH_,PW,PH,KINDS,textures,layers,paint,blank,kindAt,decals};
})();
